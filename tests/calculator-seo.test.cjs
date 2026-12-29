'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const exp=require('../assets/calculator-expansion.js'),legacy=require('../assets/calculator-legacy.js');
const base='https://indidesk.in';
const slugs=[...exp.tools,...legacy.tools.filter(t=>!t.hasRootPage)].map(t=>'calculators/'+t.id);
slugs.push(...Object.values(legacy.rootPaths).map(x=>x.replace(/^\/|\/$/g,'')),'inflation-calculator','inr-to-words','words-to-inr');
assert.equal(new Set(slugs).size,257);
const meta=new Set(),titles=new Set();
for(const slug of slugs){
 const html=fs.readFileSync(slug+'/index.html','utf8'),url=base+'/'+slug+'/';
 assert.ok(html.includes('rel="canonical" href="'+url+'"'),slug);
 assert.ok(html.includes('name="viewport"'),slug);
 assert.ok(html.includes('data-calculator-guide'),slug);
 assert.ok(html.includes('<section lang="en-IN">')&&html.includes('<section lang="hi-IN">'),slug);
 assert.ok(html.includes('data-calculator-share')&&html.includes(encodeURIComponent(url)),slug);
 assert.ok(html.includes('/assets/calculator-share.js'),slug);
 const title=html.match(/<title>([^<]*)<\/title>/)[1],desc=html.match(/name="description" content="([^"]*)"/)[1];
 assert.ok(title.length>10&&desc.length>30,slug);
 assert.ok(!titles.has(title),slug+' duplicate title');titles.add(title);
 assert.ok(!meta.has(desc),slug+' duplicate meta description');meta.add(desc);
 const jsonLd=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1]));
 assert.ok(jsonLd.some(x=>x['@type']==='WebApplication'&&x.url===url),slug);
 assert.ok(html.includes('Copy result')||html.includes('/assets/seo-calc.js'),slug);
}
// Share the public canonical only; no inputs, location query, or fragment.
const js=fs.readFileSync('assets/calculator-share.js','utf8');
async function shareMock({native,fail=false,lang='en-IN'}={}){
 let clicked,passed,status={textContent:''},copy;
 const box={querySelector(s){return s==='[data-share-link]'?{addEventListener(_,fn){clicked=fn;}}:status;}};
 const navigator={clipboard:{async writeText(value){copy=value;}}};
 if(native)navigator.share=async value=>{if(fail)throw Error('unsupported');passed=value;};
 vm.runInNewContext(js,{URL,document:{documentElement:{lang},querySelector(){return {href:base+'/calculators/days-between/?private=123#result'};},querySelectorAll(){return [box];}},navigator});
 await clicked();return {passed,copy,status:status.textContent};
}
(async()=>{
 assert.equal((await shareMock({native:true})).passed.url,base+'/calculators/days-between/');
 const fallback=await shareMock({native:true,fail:true,lang:'hi-IN'});
 assert.equal(fallback.copy,base+'/calculators/days-between/');assert.match(fallback.status,/कॉपी/);
 assert.equal((await shareMock()).copy,base+'/calculators/days-between/');
 console.log('Verified 257 calculator SEO pages, canonical URLs, unique metadata, bilingual static guides, share links and private-data-safe share fallback.');
})().catch(e=>{console.error(e);process.exitCode=1;});
