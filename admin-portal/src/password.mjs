// Single-owner password fallback: the password is a locally generated 256-bit key.
// Store only its SHA-256 verifier as an encrypted Worker secret, never the key itself.
const origin='https://admin.indidesk.in',session='__Host-indidesk_password_session';
const enc=new TextEncoder();
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hash=async s=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))));
const ownerFor=env=>hash('password-owner-v1|'+env.ADMIN_ACCESS_KEY_HASH);
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s);
const configured=env=>env.AUTH_MODE==='password'&&env.AUTH_ORIGIN===origin&&valid(env.ADMIN_ACCESS_KEY_HASH)&&!!env.DB;
const cookie=(v,age)=>session+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
const sidFrom=req=>{const m=(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(session+'='));return m.length===1?m[0].slice(session.length+1):'';};
const eq=(a,b)=>{if(!valid(a)||!valid(b))return false;let n=0;for(let i=0;i<43;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;};
function html(content,security,status=200){return new Response(content,{status,headers:{...security,'Content-Type':'text/html; charset=utf-8'}});}
function plain(content,status,security,extra={}){return new Response(content,{status,headers:{...security,'Content-Type':'text/plain; charset=utf-8',...extra}});}
function redirect(security,v,age){return new Response(null,{status:303,headers:{...security,Location:origin+'/','Set-Cookie':cookie(v,age)}});}
const base=(title,body,script='')=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>'+title+'</title><link rel="stylesheet" href="/auth/style.css">'+script+'</head><body><main><div class="brand">IndiDesk <span>Editorial desk</span></div>'+body+'</main></body></html>';
const css=':root{color-scheme:light;--accent:#216347}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f8f7;color:#142a22;font-family:system-ui,sans-serif;padding:20px}main{width:min(100%,460px);background:#fff;border:1px solid #d9e4de;border-radius:16px;box-shadow:0 16px 50px #173a2820;padding:28px}.brand{font-weight:800;font-size:23px;letter-spacing:-.5px;color:var(--accent)}.brand span{display:block;font-size:12px;font-weight:500;letter-spacing:0;color:#60736a;margin-top:4px}h1{font-size:25px;line-height:1.2;margin:28px 0 8px}p{line-height:1.6;color:#53665c}label{display:block;font-size:14px;font-weight:650;margin:20px 0 7px}input{font-size:16px;padding:12px;border:1px solid #b7cbc0;border-radius:8px;width:100%;margin-bottom:8px}button{font:inherit;font-weight:650;border-radius:8px;padding:12px;background:var(--accent);color:white;cursor:pointer;border:1px solid var(--accent);width:100%;margin:8px 0}button:disabled{opacity:.5;cursor:not-allowed}a{color:#216347}button.secondary{background:white;color:var(--accent)}.error{color:#a83428;font-weight:600}.notice{border:1px solid #dde7e2;border-radius:8px;padding:12px;background:#f8faf9;font-size:13px}.status{min-height:25px;font-size:13px}';
const generator=base('Create owner password — IndiDesk Admin','<h1>Create your private password</h1><p>This generator works in your browser. The password is not transmitted or stored by the generator.</p><button id="generate" type="button">Generate secure password</button><label for="key">Your private login password</label><input id="key" type="password" readonly autocomplete="new-password" spellcheck="false"><button class="secondary" id="show" type="button" disabled>Show password</button><button class="secondary" id="copy-key" type="button" disabled>Copy password to save privately</button><label for="verifier">Cloudflare setup verifier</label><input id="verifier" type="text" readonly autocomplete="off" spellcheck="false"><button class="secondary" id="copy-verifier" type="button" disabled>Copy setup verifier</button><p class="notice">Save the password in your password manager before leaving. The long setup verifier is not the login password. The verifier is the only value to enter as ADMIN_ACCESS_KEY_HASH in the private Worker settings.</p><p class="status" id="status" aria-live="polite"></p><a href="/">Return to sign in</a>','<script type="module" src="/auth/key-generator.mjs"></script>');
const generatorJs=`const id=s=>document.getElementById(s),key=id('key'),verifier=id('verifier'),status=id('status');
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
id('generate').addEventListener('click',async()=>{if(key.value&&!confirm('Replace this password? Save the existing one first if you configured it.'))return;key.type='password';id('show').textContent='Show password';key.value=b64(crypto.getRandomValues(new Uint8Array(32)));verifier.value=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key.value))));for(const x of ['show','copy-key','copy-verifier'])id(x).disabled=false;status.textContent='Password generated locally. Save it before leaving this page.';});
id('show').addEventListener('click',()=>{key.type=key.type==='password'?'text':'password';id('show').textContent=key.type==='password'?'Show password':'Hide password';});
for(const [button,field] of [['copy-key',key],['copy-verifier',verifier]])id(button).addEventListener('click',async()=>{try{await navigator.clipboard.writeText(field.value);status.textContent=button==='copy-key'?'Private password copied. Save it in your password manager.':'Setup verifier copied.';}catch{field.type='text';field.select();status.textContent='Select and copy the value manually.';}});
`;
export function showPasswordLogin(env,security,message='',status=200){
  if(!configured(env))return html(base('IndiDesk Admin — setup','<h1>Owner login setup</h1><p>The private admin password needs to be configured. The article editor remains locked.</p><a href="/auth/key-generator">Create a secure owner password</a>'),security,503);
  const safeMessage=message?'<p class="error" role="alert">'+message+'</p>':'';
  return html(base('IndiDesk Admin — sign in','<h1>Sign in</h1><p>Private editorial portal for the authorized IndiDesk owner.</p>'+safeMessage+'<form action="/auth/login" method="post"><label for="password">Private owner password</label><input id="password" type="password" name="password" autocomplete="current-password" required minlength="43" maxlength="43" spellcheck="false"><button type="submit">Sign in</button></form><p class="notice">Only the authorized owner may enter. Keep the generated password private.</p>'),security,status);
}
export async function passwordAuth(req,env){
  if(!configured(env)||new URL(req.url).origin!==origin)return false;
  const sid=sidFrom(req);if(!valid(sid))return false;
  try{const row=await env.DB.prepare('SELECT owner_id, expires_at FROM admin_sessions WHERE session_hash=?').bind(await hash(sid)).first();return !!row&&row.owner_id===await ownerFor(env)&&row.expires_at>Math.floor(Date.now()/1000);}catch{return false;}
}
async function attempt(env,bucket,minute,limit){
  const r=await env.DB.prepare('INSERT INTO admin_login_limits(bucket,minute,attempts) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN minute=excluded.minute THEN attempts+1 ELSE 1 END, minute=excluded.minute RETURNING attempts').bind(bucket,minute).first();
  return !!r&&r.attempts<=limit;
}
async function allowed(env,req){
  const minute=Math.floor(Date.now()/60000);
  if(!await attempt(env,'global',minute,40))return false;
  const ip=(req.headers.get('CF-Connecting-IP')||'unknown').slice(0,64);
  return attempt(env,'ip-'+await hash(env.ADMIN_ACCESS_KEY_HASH+'|'+ip),minute,5);
}
export async function passwordRoute(req,env,security){
  const url=new URL(req.url),path=url.pathname;
  if(env.AUTH_MODE!=='password'||env.AUTH_ORIGIN!==origin||url.origin!==origin)return plain('Not authorized.',403,security);
  if(req.method==='GET'&&path==='/auth/style.css')return new Response(css,{headers:{...security,'Content-Type':'text/css; charset=utf-8'}});
  if(req.method==='GET'&&path==='/auth/key-generator')return html(generator,security);
  if(req.method==='GET'&&path==='/auth/key-generator.mjs')return new Response(generatorJs,{headers:{...security,'Content-Type':'text/javascript; charset=utf-8'}});
  if(req.method==='GET'&&path==='/auth/login')return showPasswordLogin(env,security);
  if(!configured(env))return plain('Owner password is not configured.',503,security);
  if(req.method==='POST'&&req.headers.get('Origin')!==origin)return plain('Cross-origin request rejected.',403,security);
  if(req.method==='POST'&&path==='/auth/login'){
    if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return plain('Unsupported login request.',415,security);
    try{
      if(!await allowed(env,req))return showPasswordLogin(env,security,'Too many sign-in attempts. Wait one minute and try again.',429);
      if(Number(req.headers.get('Content-Length')||0)>2048)return plain('Invalid login request.',400,security);
      const raw=await req.text();if(raw.length>2048)return plain('Invalid login request.',400,security);
      const params=new URLSearchParams(raw),password=params.get('password');
      if(params.getAll('password').length!==1||!valid(password)||!eq(await hash(password),env.ADMIN_ACCESS_KEY_HASH))return showPasswordLogin(env,security,'Incorrect password.',403);
      const sid=random(),expiry=Math.floor(Date.now()/1000)+8*3600;
      await env.DB.prepare('INSERT INTO admin_sessions(session_hash,owner_id,expires_at) VALUES(?,?,?)').bind(await hash(sid),await ownerFor(env),expiry).run();
      const previous=sidFrom(req);if(valid(previous))await env.DB.prepare('DELETE FROM admin_sessions WHERE session_hash=?').bind(await hash(previous)).run();
      return redirect(security,sid,8*3600);
    }catch{return plain('Private login service unavailable. Retry shortly.',503,security);}
  }
  if(req.method==='POST'&&path==='/auth/logout'){
    const sid=sidFrom(req);if(valid(sid))await env.DB.prepare('DELETE FROM admin_sessions WHERE session_hash=?').bind(await hash(sid)).run();
    return redirect(security,'',0);
  }
  return plain('Not found',404,security);
}
export async function cleanPasswordAuth(env){
  if(!env.DB)return;
  await env.DB.prepare('DELETE FROM admin_login_limits WHERE minute<?').bind(Math.floor(Date.now()/60000)-15).run();
  await env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at<=?').bind(Math.floor(Date.now()/1000)).run();
}
