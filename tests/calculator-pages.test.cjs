const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const moduleApi=require('../assets/calculator-expansion.js');
const ui=fs.readFileSync(path.join(__dirname,'../assets/general-calculator-ui.js'),'utf8');
const dir=fs.readFileSync(path.join(__dirname,'../calculators/index.html'),'utf8');
let tests=0;
const test=fn=>{fn();tests++;};
const decode=s=>s.replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
for(const tool of moduleApi.tools){
 const page=fs.readFileSync(path.join(__dirname,'../calculators',tool.id,'index.html'),'utf8'),url='https://indidesk.in/calculators/'+tool.id+'/';
 const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 test(()=>assert.equal(new Set(ids).size,ids.length,tool.id));
 test(()=>assert.ok(page.includes('rel="canonical" href="'+url+'"')&&page.includes('property="og:image"')&&page.includes('data-calc-id="'+tool.id+'"')));
 test(()=>assert.ok(dir.includes('href="/calculators/'+tool.id+'/"')));
 const defaultValues=Object.fromEntries(tool.fields.map(f=>[f.k,f.v]));
 const expected=tool.calc(defaultValues,'en'),expectedHi=tool.calc(defaultValues,'hi');
 test(()=>assert.equal(decode(page.match(/<output id="general-result"[^>]*>(.*?)<\/output>/)[1]),expected.mainVal,tool.id));
 const element=()=>({textContent:'',listeners:{},attrs:{},children:[],parentElement:{},replaceChildren(){this.children=[];},append(...nodes){this.children.push(...nodes);},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.listeners[k]=v;},set value(v){this._value=String(v);},get value(){return this._value||'';}});
 const els=Object.fromEntries(ids.map(id=>[id,element()]));
 for(const f of tool.fields)els['general-'+f.k].value=f.v;
 const document={body:{dataset:{calcId:tool.id}},documentElement:{},getElementById:id=>els[id],querySelectorAll:()=>[],createElement:()=>element()};
 const window={IndiDeskExpansion:moduleApi,addEventListener(){},print(){}};
 vm.runInNewContext(ui,{window,document,localStorage:{getItem:()=> 'en',setItem(){}},navigator:{}});
 test(()=>assert.equal(els['general-result'].textContent,expected.mainVal,tool.id));
 test(()=>{els['general-hi'].listeners.click();assert.equal(els['general-result-label'].textContent,expectedHi.mainLbl);assert.equal(els['general-result'].textContent,expectedHi.mainVal);});
 test(()=>{const f=tool.fields[0],el=els['general-'+f.k];el.value='';el.listeners.input();assert.equal(els['general-result'].textContent,'—',tool.id);assert.equal(els['general-copy'].disabled,true);els['general-reset'].listeners.click();assert.equal(els['general-result'].textContent,expectedHi.mainVal,tool.id);});
 if(tool.id==='days-between')test(()=>{
  const stats=els['general-stats'];assert.deepEqual(stats.children.map(x=>x.textContent),expectedHi.stats.flat());
  els['general-a'].value='2024-01-01';els['general-b'].value='2025-01-01';els['general-b'].listeners.input();
  assert.equal(els['general-result'].textContent,'366 दिन');assert.ok(stats.children.some(x=>x.textContent==='52 सप्ताह, 2 दिन'));
  els['general-a'].value='';els['general-a'].listeners.input();assert.equal(stats.parentElement.hidden,true);assert.equal(stats.children.length,0);
  els['general-en'].listeners.click();els['general-reset'].listeners.click();assert.equal(stats.parentElement.hidden,false);assert.equal(els['general-result'].textContent,'3 days');});
 for(const m of page.matchAll(/href="(\/calculators\/[^"#]+\/?)"/g))test(()=>assert.ok(fs.existsSync(path.join(__dirname,'..',m[1],'index.html')),m[1]));
}
console.log(tests+' standalone metadata and simulated UI assertions passed ('+moduleApi.tools.length+' pages).');
