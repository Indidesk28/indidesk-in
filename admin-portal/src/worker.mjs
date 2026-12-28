import { normalize, check, makePost, CATEGORIES } from './model.mjs';
import { githubAuth, oauthRoute, showLogin } from './oauth.mjs';
import { passwordAuth, passwordRoute, showPasswordLogin, cleanPasswordAuth } from './password.mjs';
const REPO='https://api.github.com/repos/Indidesk28/indidesk-in';
const ID=/^[a-f0-9-]{36}$/;
const enc=new TextEncoder(),dec=new TextDecoder();
const security={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
const json=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
const b64decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const readB64=s=>dec.decode(b64decode(s.replace(/\s/g,'')));
const fail=(msg,status=400)=>{const e=new Error(msg);e.status=status;throw e;};
let jwks={url:'',keys:[],expires:0};
export async function authenticate(req,env,fetcher=fetch){
  const issuer=env.ACCESS_TEAM_URL?.replace(/\/$/,'');
  if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/i.test(issuer||'')||!env.ACCESS_AUD||!env.ADMIN_EMAIL)return false;
  const token=req.headers.get('Cf-Access-Jwt-Assertion');
  if(!token)return false;
  try{
    const parts=token.split('.');if(parts.length!==3)return false;
    const header=JSON.parse(readB64(parts[0])),p=JSON.parse(readB64(parts[1]));
    if(header.alg!=='RS256'||typeof header.kid!=='string')return false;
    const now=Date.now()/1000;
    if(p.iss!==issuer||!(Array.isArray(p.aud)?p.aud:[p.aud]).includes(env.ACCESS_AUD)||!Number.isFinite(p.exp)||p.exp<=now|| (p.nbf!==undefined&&(!Number.isFinite(p.nbf)||p.nbf>now+30))||String(p.email).toLowerCase()!==env.ADMIN_EMAIL.toLowerCase())return false;
    if(jwks.url!==issuer||jwks.expires<Date.now()||!jwks.keys.some(k=>k.kid===header.kid)){
      const res=await fetcher(issuer+'/cdn-cgi/access/certs');if(!res.ok)return false;
      const data=await res.json();jwks={url:issuer,keys:data.keys||[],expires:Date.now()+300000};
    }
    const jwk=jwks.keys.find(k=>k.kid===header.kid&&k.kty==='RSA');if(!jwk)return false;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64decode(parts[2]),enc.encode(parts[0]+'.'+parts[1]));
  }catch{return false;}
}
async function readJson(req){
  if(!req.headers.get('content-type')?.startsWith('application/json'))fail('JSON required',415);
  const data=await req.text();if(data.length>600000)fail('Request too large',413);
  try{return JSON.parse(data);}catch{fail('Invalid JSON');}
}
async function gh(env,path,method='GET',body,allow404=false){
  if(!env.GITHUB_TOKEN)fail('GitHub connection is not configured',503);
  const res=await fetch(REPO+path,{method,headers:{Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'IndiDesk-admin',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(allow404&&res.status===404)return null;
  if(!res.ok)fail('GitHub request failed ('+res.status+'). Check repository permissions or retry.',502);
  return res.status===204?null:res.json();
}
export async function posts(env,fetcher=fetch){
  // The production article index is public. Draft-only testing does not need write credentials.
  const headers={Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'IndiDesk-admin'};
  if(env.GITHUB_TOKEN)headers.Authorization='Bearer '+env.GITHUB_TOKEN;
  const r=await fetcher(REPO+'/contents/data/posts.json?ref=main',{headers});
  if(!r.ok)fail('Cannot load the production article index ('+r.status+')',502);
  const text=await r.text();if(text.length>12000000)fail('Article index exceeds current safe processing limit',503);
  return JSON.parse(text);
}
const summary=r=>({id:r.id,state:r.state,revision:r.revision,scheduledAt:r.scheduled_at,error:r.error,updatedAt:r.updated_at,title:JSON.parse(r.payload).en?.title,slug:JSON.parse(r.payload).slug});
async function getDraft(env,id){const r=await env.DB.prepare('SELECT * FROM drafts WHERE id=?').bind(id).first();if(!r)fail('Draft not found',404);return r;}
const now=()=>new Date().toISOString();
async function stage(env,row){
  const id=row.id; const branch='admin-request/'+id;
  // Approved material is staged on a separate public GitHub branch; never touch main here.
  const existing=await gh(env,'/git/ref/heads/'+branch,'GET',undefined,true);
  if(existing)return existing.object.sha;
  const ref=await gh(env,'/git/ref/heads/main'),parent=ref.object.sha;
  const base=await gh(env,'/git/commits/'+parent);
  const d=JSON.parse(row.payload);
  const requested=makePost(d,id,new Date());
  const request=JSON.stringify({id,post:requested,image:d.image});
  const blob=await gh(env,'/git/blobs','POST',{content:request,encoding:'utf-8'});
  const tree=await gh(env,'/git/trees','POST',{base_tree:base.tree.sha,tree:[{path:'admin-portal/requests/'+id+'.json',mode:'100644',type:'blob',sha:blob.sha}]});
  const commit=await gh(env,'/git/commits','POST',{message:'Stage approved manual article '+id,tree:tree.sha,parents:[parent]});
  await gh(env,'/git/refs','POST',{ref:'refs/heads/'+branch,sha:commit.sha});
  return commit.sha;
}
async function processDraft(env,id){
  if(env.PUBLISH_ENABLED!=='true'||!env.GITHUB_TOKEN)return;
  const lock=await env.DB.prepare("UPDATE drafts SET state='dispatching',updated_at=? WHERE id=? AND state IN ('queued','scheduled') AND scheduled_at<=?").bind(now(),id,now()).run();
  if(!lock.meta.changes)return;
  try{
    const row=await getDraft(env,id),d=JSON.parse(row.payload);
    const currentPosts=await posts(env),already=currentPosts.find(p=>p.adminRequestId===id);
    if(already){await env.DB.prepare("UPDATE drafts SET state='deploying',updated_at=? WHERE id=?").bind(now(),id).run();return;}
    const validation=check(d,currentPosts);if(!validation.ready)fail('Preflight checks failed: '+validation.results.filter(r=>r.required&&!r.ok).map(r=>r.label).join('; '));
    const sha=row.commit_sha||await stage(env,row);
    await env.DB.prepare("UPDATE drafts SET commit_sha=?,updated_at=? WHERE id=?").bind(sha,now(),id).run();
    await gh(env,'/actions/workflows/admin-publish.yml/dispatches','POST',{ref:'main',inputs:{request_id:id,request_sha:sha}});
    await env.DB.prepare("UPDATE drafts SET state='building',error=NULL,updated_at=? WHERE id=?").bind(now(),id).run();
  }catch(e){await env.DB.prepare("UPDATE drafts SET state='failed',error=?,updated_at=? WHERE id=?").bind(String(e.message).slice(0,500),now(),id).run();}
}
async function reconcile(env,row){
  // Never infer success from a queued workflow: require the unique post on main and its live marker.
  if(!['building','deploying','dispatching'].includes(row.state))return row;
  if(row.state==='dispatching' && Date.now()-Date.parse(row.updated_at)>15*60000){
    await env.DB.prepare("UPDATE drafts SET state='failed',error=?,updated_at=? WHERE id=? AND state='dispatching'").bind('Dispatch interrupted; retry checks for an existing staged request.',now(),row.id).run();return getDraft(env,row.id);
  }
  if(row.state==='dispatching')return row;
  try{
    const published=(await posts(env)).find(p=>p.adminRequestId===row.id);
    if(published){
      let live=false;
      try{const r=await fetch('https://indidesk.in/article/'+published.slug+'/',{headers:{'Cache-Control':'no-cache'},redirect:'error'});const html=await r.text();live=r.ok&&html.includes('https://indidesk.in/article/'+published.slug+'/')&&html.includes('data-admin-request="'+row.id+'"');}catch{}
      await env.DB.prepare('UPDATE drafts SET state=?,updated_at=? WHERE id=?').bind(live?'published':'deploying',now(),row.id).run();
    }else if(row.state==='building'){
      const runs=await gh(env,'/actions/workflows/admin-publish.yml/runs?event=workflow_dispatch&per_page=100');
      const run=runs.workflow_runs?.find(r=>r.display_title==='Admin publish '+row.id);
      if(run?.status==='completed'&&run.conclusion!=='success')await env.DB.prepare("UPDATE drafts SET state='failed',error=?,updated_at=? WHERE id=?").bind('Build or publication rejected. Review GitHub Actions; retry only after resolving the error.',now(),row.id).run();
      else if(run?.status==='completed'&&run.conclusion==='success')await env.DB.prepare("UPDATE drafts SET state='deploying',updated_at=? WHERE id=?").bind(now(),row.id).run();
    }
  }catch{/* transient errors leave status unchanged */}
  return getDraft(env,row.id);
}
function decodeEntities(s){return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,e)=>{if(e[0]==='#'){const n=e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):Number(e.slice(1));return n<=0x10ffff?String.fromCodePoint(n):'';}return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"})[e.toLowerCase()]||'';});}
export async function translate(env,source,target,texts,fetcher=fetch){
  if(!env.TRANSLATE_API_KEY)fail('Translation API is not configured. Enter both languages manually.',503);
  if(!['en','hi'].includes(source)||!['en','hi'].includes(target)||source===target||!Array.isArray(texts)||texts.length>500||texts.some(x=>typeof x!=='string')||texts.join('').length>60000)fail('Invalid translation request');
  const translated=[];
  // Protect URLs and numbers, and keep editor line structure outside Google.
  for(let i=0;i<texts.length;i+=40){
    const batch=texts.slice(i,i+40),maps=[];
    const q=batch.map((s,n)=>{
      const values=[];maps[n]=values;
      return s.replace(/https?:\/\/[^\s)]+|(?<=\()\/[^\s)]+|\b\d[\d,.:%/-]*(?:\b|%)/g,x=>{const k='ZXQ'+String(values.length).padStart(4,'0')+'QXZ';values.push([k,x]);return k;})||' ';
    });
    const res=await fetcher('https://translation.googleapis.com/language/translate/v2',{method:'POST',headers:{'Content-Type':'application/json','X-goog-api-key':env.TRANSLATE_API_KEY},body:JSON.stringify({q,source,target,format:'text'})});
    if(!res.ok)fail('Translation provider returned an error ('+res.status+').',502);
    const data=await res.json();if(data.data?.translations?.length!==batch.length)fail('Translation response incomplete',502);
    data.data.translations.forEach((entry,n)=>{let t=decodeEntities(entry.translatedText);for(const [marker,value] of maps[n]){if(!t.includes(marker))fail('Translation changed a protected number or link. Translate this field manually.',422);t=t.replaceAll(marker,value);}translated.push(batch[n]?t:'');});
  }return translated;
}
async function api(req,env,ctx,path){
  if(req.method!=='GET'&&req.headers.get('Origin')!==new URL(req.url).origin)fail('Cross-origin request rejected',403);
  if(path==='/api/config'&&req.method==='GET')return json({publishEnabled:env.PUBLISH_ENABLED==='true'&&!!env.GITHUB_TOKEN,translated:!!env.TRANSLATE_API_KEY,db:!!env.DB,categories:CATEGORIES});
  if(!env.DB)fail('Private draft database is not configured',503);
  if(path==='/api/posts'&&req.method==='GET')return json((await posts(env)).map(p=>({slug:p.slug,title:p.title,category:p.category,date:p.date})));
  if(path==='/api/translate'&&req.method==='POST'){const b=await readJson(req);return json({texts:await translate(env,b.source,b.target,b.texts)});}
  if(path==='/api/drafts'&&req.method==='GET'){const {results}=await env.DB.prepare('SELECT * FROM drafts ORDER BY updated_at DESC LIMIT 100').all();return json(results.map(summary));}
  if(path==='/api/drafts'&&req.method==='POST'){
    const d=normalize((await readJson(req)).draft),id=crypto.randomUUID();
    await env.DB.prepare('INSERT INTO drafts(id,payload,updated_at) VALUES(?,?,?)').bind(id,JSON.stringify(d),now()).run();
    return json(summary(await getDraft(env,id)),201);
  }
  const m=path.match(/^\/api\/drafts\/([a-f0-9-]{36})(?:\/(submit|retry|cancel))?$/);
  if(!m||!ID.test(m[1]))fail('Not found',404);
  const id=m[1],action=m[2];let row=await getDraft(env,id);
  if(req.method==='GET'&&!action){row=await reconcile(env,row);return json({...summary(row),draft:JSON.parse(row.payload)});}
  if(req.method==='PUT'&&!action){
    const b=await readJson(req);const d=normalize(b.draft);
    const result=await env.DB.prepare("UPDATE drafts SET payload=?,revision=revision+1,updated_at=? WHERE id=? AND revision=? AND state='draft'").bind(JSON.stringify(d),now(),id,b.revision).run();
    if(!result.meta.changes)fail('Draft changed or is already queued. Reopen it before editing.',409);
    return json(summary(await getDraft(env,id)));
  }
  if(req.method==='DELETE'&&!action){
    const deleted=await env.DB.prepare("DELETE FROM drafts WHERE id=? AND state='draft'").bind(id).run();if(!deleted.meta.changes)fail('Only unpublished drafts may be deleted',409);return json({deleted:true});
  }
  if(req.method==='POST'&&action==='cancel'){const result=await env.DB.prepare("UPDATE drafts SET state='draft',scheduled_at=NULL,revision=revision+1,updated_at=? WHERE id=? AND state='scheduled'").bind(now(),id).run();if(!result.meta.changes)fail('Only scheduled posts not yet dispatched can be cancelled',409);return json(summary(await getDraft(env,id)));}
  if(req.method==='POST'&&['submit','retry'].includes(action)){
    if(env.PUBLISH_ENABLED!=='true'||!env.GITHUB_TOKEN)fail('Publishing is disabled until the owner approves production setup and configures the publishing credential.',403);
    const b=await readJson(req),d=JSON.parse(row.payload),p=await posts(env);
    if(action==='retry'&&p.some(x=>x.adminRequestId===id)){await env.DB.prepare("UPDATE drafts SET state='deploying',updated_at=? WHERE id=?").bind(now(),id).run();return json(summary(await getDraft(env,id)));}
    const ck=check(d,p);if(!ck.ready)return json({error:'Resolve mandatory checks before publishing',checks:ck.results},422);
    const due=b.scheduledAt?new Date(b.scheduledAt):new Date();
    if(!Number.isFinite(due.getTime()))fail('Invalid schedule');
    const state=due>Date.now()?'scheduled':'queued',expected=action==='retry'?'failed':'draft';
    const locked=await env.DB.prepare('UPDATE drafts SET state=?,scheduled_at=?,error=NULL,updated_at=? WHERE id=? AND state=? AND revision=?').bind(state,due.toISOString(),now(),id,expected,b.revision).run();
    if(!locked.meta.changes)fail('Draft changed or already queued',409);
    if(state==='queued')ctx.waitUntil(processDraft(env,id));return json(summary(await getDraft(env,id)),202);
  }
  fail('Method not allowed',405);
}
export default {
  async fetch(req,env,ctx){
    const path=new URL(req.url).pathname;
    try{
      if(env.AUTH_MODE==='password'){
        if(path.startsWith('/auth/'))return await passwordRoute(req,env,security);
        if(!await passwordAuth(req,env)){
          if(path==='/'&&req.method==='GET')return showPasswordLogin(env,security);
          return json({error:'Administrator authentication required.'},403);
        }
      }else if(env.AUTH_MODE==='github'){
        if(path.startsWith('/auth/'))return await oauthRoute(req,env,security);
        if(!await githubAuth(req,env)){
          if(path.startsWith('/api/'))return json({error:'Administrator authentication required. Sign in with GitHub.'},403);
          if(path==='/'&&req.method==='GET')return showLogin(security);
          return json({error:'Administrator authentication required.'},403);
        }
      }else if(env.AUTH_MODE==='access'){
        if(!await authenticate(req,env))return json({error:'Administrator authentication required. Sign in through Cloudflare Access.'},403);
      }else return json({error:'Administrator authentication is not configured.'},503);
      if(path.startsWith('/api/'))return await api(req,env,ctx,path);
      if(!['GET','HEAD'].includes(req.method))fail('Method not allowed',405);
      const r=await env.ASSETS.fetch(req);const h=new Headers(r.headers);for(const [k,v] of Object.entries(security))h.set(k,v);return new Response(r.body,{status:r.status,headers:h});
    }catch(e){return json({error:e.status?e.message:'Unexpected server error. Please retry.'},e.status||500);}
  },
  async scheduled(event,env,ctx){
    if(env.AUTH_MODE==='password'&&env.DB)try{await cleanPasswordAuth(env);}catch{/* fail closed on login, do not interrupt publishing reconciliation */}
    if(!env.DB||env.PUBLISH_ENABLED!=='true'||!env.GITHUB_TOKEN)return;
    const {results}=await env.DB.prepare("SELECT id FROM drafts WHERE state IN ('queued','scheduled') AND scheduled_at<=? ORDER BY scheduled_at LIMIT 3").bind(now()).all();
    for(const r of results)await processDraft(env,r.id);
  }
};
