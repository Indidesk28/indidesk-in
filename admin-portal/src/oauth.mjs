// GitHub OAuth is identity only: the OAuth token is never stored or used to publish.
const enc=new TextEncoder();
const OWNER='373588471';
const SESSION='__Host-indidesk_session', FLOW='__Host-indidesk_oauth';
const token=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hash=async s=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))));
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s);
const cookie=(name,value,age)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
function cookieValue(req,name){const pieces=(req.headers.get('cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'='));return pieces.length===1?pieces[0].slice(name.length+1):'';}
function configured(env){return env.AUTH_ORIGIN==='https://admin.indidesk.in'&&env.ADMIN_GITHUB_ID===OWNER&&!!env.GITHUB_OAUTH_CLIENT_ID&&!!env.GITHUB_OAUTH_CLIENT_SECRET&&!!env.DB;}
export async function githubAuth(req,env){
  if(!configured(env)||new URL(req.url).origin!==env.AUTH_ORIGIN)return false;
  const sid=cookieValue(req,SESSION);if(!valid(sid))return false;
  try{
    const digest=await hash(sid);
    const record=await env.DB.prepare('SELECT owner_id, expires_at FROM admin_sessions WHERE session_hash=?').bind(digest).first();
    return !!record&&String(record.owner_id)===OWNER&&record.expires_at>Math.floor(Date.now()/1000);
  }catch{return false;}
}
const loginPage='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>IndiDesk Admin — sign in</title></head><body><main><h1>IndiDesk Admin</h1><p>Private editorial portal for the IndiDesk owner.</p><p><a href="/auth/login">Sign in with GitHub</a></p><p>Only the authorized IndiDesk owner account may enter.</p></main></body></html>';
function response(body,status,security,extra={}){return new Response(body,{status,headers:{...security,...extra}});}
function redirect(location,security,cookies=[]){const headers=new Headers({...security,Location:location});for(const c of cookies)headers.append('Set-Cookie',c);return new Response(null,{status:303,headers});}
export function showLogin(security){return response(loginPage,200,security,{'Content-Type':'text/html; charset=utf-8'});}
export async function oauthRoute(req,env,security,fetcher=fetch){
  const url=new URL(req.url),path=url.pathname;
  if(!configured(env)||url.origin!==env.AUTH_ORIGIN)return response('Administrator authentication is not configured.',503,security,{'Content-Type':'text/plain; charset=utf-8'});
  if(path==='/auth/login'&&req.method==='GET'){
    const state=token(),verifier=token(),challenge=await hash(verifier);
    const authorize=new URL('https://github.com/login/oauth/authorize');
    authorize.search=new URLSearchParams({client_id:env.GITHUB_OAUTH_CLIENT_ID,redirect_uri:env.AUTH_ORIGIN+'/auth/callback',state,code_challenge:challenge,code_challenge_method:'S256',scope:'',allow_signup:'false',prompt:'select_account'}).toString();
    return redirect(authorize.href,security,[cookie(FLOW,state+'.'+verifier,600)]);
  }
  if(path==='/auth/callback'&&req.method==='GET'){
    const [state,verifier,...rest]=cookieValue(req,FLOW).split('.');
    const code=url.searchParams.get('code'),returnedState=url.searchParams.get('state');
    if(rest.length||!valid(state)||!valid(verifier)||state!==returnedState||!code||code.length>500||url.searchParams.get('error'))return response('Sign-in was not completed. Start again from the admin home page.',403,security,{'Set-Cookie':cookie(FLOW,'',0)});
    let stage='token request transport';
    const failed=reason=>response('GitHub sign-in failed ('+reason+'). Start again from the admin home page.',502,security,{'Set-Cookie':cookie(FLOW,'',0)});
    try{
      const exchange=await fetcher('https://github.com/login/oauth/access_token',{method:'POST',redirect:'error',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded','User-Agent':'IndiDesk-admin'},body:new URLSearchParams({client_id:env.GITHUB_OAUTH_CLIENT_ID,client_secret:env.GITHUB_OAUTH_CLIENT_SECRET,code,redirect_uri:env.AUTH_ORIGIN+'/auth/callback',code_verifier:verifier}).toString()});
      if(!exchange.ok)return failed('token exchange HTTP '+exchange.status);
      stage='token response format';
      const raw=await exchange.text();
      let result;
      try{result=JSON.parse(raw);}catch{
        // GitHub documents a URL-encoded response as the default format.
        if(!/^(?:access_token|error)=/.test(raw)||raw.length>20000)return failed('unexpected token response');
        result=Object.fromEntries(new URLSearchParams(raw));
      }
      if(!result||typeof result!=='object')return failed('unexpected token response');
      if(!result.access_token||result.error){
        const known=['incorrect_client_credentials','redirect_uri_mismatch','bad_verification_code','unverified_user_email','invalid_grant'];
        return failed(known.includes(result.error)?result.error:'token not issued');
      }
      if(typeof result.access_token!=='string'||(result.scope&&result.scope.trim()!==''))return failed('unexpected token permissions');
      stage='profile verification';
      // No repository scope is requested. The authenticated public profile returns immutable user id.
      const user=await fetcher('https://api.github.com/user',{redirect:'error',headers:{Authorization:'Bearer '+result.access_token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'IndiDesk-admin'}});
      if(!user.ok)return failed('profile verification HTTP '+user.status);
      const profile=await user.json();
      if(String(profile.id)!==OWNER)return response('This GitHub account is not authorized to enter the IndiDesk admin portal.',403,security,{'Set-Cookie':cookie(FLOW,'',0)});
      stage='private session storage';
      const sid=token(),digest=await hash(sid),expiry=Math.floor(Date.now()/1000)+8*3600;
      await env.DB.prepare('INSERT INTO admin_sessions(session_hash,owner_id,expires_at) VALUES(?,?,?)').bind(digest,OWNER,expiry).run();
      const previous=cookieValue(req,SESSION);if(valid(previous))await env.DB.prepare('DELETE FROM admin_sessions WHERE session_hash=?').bind(await hash(previous)).run();
      await env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at<=?').bind(Math.floor(Date.now()/1000)).run();
      return redirect(env.AUTH_ORIGIN+'/',security,[cookie(FLOW,'',0),cookie(SESSION,sid,8*3600)]);
    }catch{return failed(stage);}
  }
  if(path==='/auth/logout'&&req.method==='POST'){
    if(req.headers.get('Origin')!==env.AUTH_ORIGIN)return response('Cross-origin request rejected.',403,security);
    const sid=cookieValue(req,SESSION);
    if(valid(sid))await env.DB.prepare('DELETE FROM admin_sessions WHERE session_hash=?').bind(await hash(sid)).run();
    return redirect(env.AUTH_ORIGIN+'/',security,[cookie(SESSION,'',0),cookie(FLOW,'',0)]);
  }
  return response('Not found',404,security);
}
