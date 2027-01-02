const assert = require('node:assert/strict');
(async()=>{
  const worker=(await import('../edge/worker.mjs')).default;
  const assets={fetch:async req=>{
    const p=new URL(req.url).pathname;
    const ok=['/article/example-story/','/hi/article/example-story/','/','/404.html','/robots.txt'].includes(p);
    return new Response(req.method==='HEAD'?null:'asset',{status:ok?200:404,headers:{'Content-Type':'text/html'}});
  }};
  const fetch=(path,host='https://indidesk.in',method='GET')=>worker.fetch(new Request(host+path,{method}),{ASSETS:assets});
  for (const [url,dest] of [['/article/?slug=example-story','/article/example-story/'],['/article/index.html?slug=example-story&lang=hi','/hi/article/example-story/']]){
    for (const method of ['GET','HEAD']){
      const res=await fetch(url,'https://indidesk.in',method);assert.equal(res.status,301);assert.equal(res.headers.get('location'),dest);
    }
  }
  for (const path of ['/article/?slug=unknown','/article/?slug=../../escape','/article/?slug=example-story&slug=other','/article/?slug=']){
    const res=await fetch(path);assert.equal(res.status,404);assert.match(res.headers.get('x-robots-tag'),/noindex/);
  }
  assert.equal((await fetch('/article/example-story/')).status,200);
  assert.equal((await fetch('/')).headers.get('x-robots-tag'),null);
  assert.equal((await fetch('/','https://preview.example.org')).headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal((await fetch('/article/?slug=example-story','https://preview.example.org')).headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal((await fetch('/','https://www.indidesk.in')).headers.get('location'),'https://indidesk.in/');
  console.log('Legacy redirect, unknown slug, canonical host and preview noindex tests passed.');
})().catch(e=>{console.error(e);process.exit(1)});
