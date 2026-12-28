const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../calculators/index.html'),'utf8');
const expansion=require('../assets/calculator-expansion.js');
const script=html.match(/<script type="text\/javascript">([\s\S]*?)<\/script>/)[1];
let checks=0;const test=fn=>{fn();checks++;};
class El {
  constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.style={};this.value='';this.textContent='';this.listeners={};this.classes=new Set;this.classList={add:x=>this.classes.add(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x)};}
  set value(x){this._value=String(x);} get value(){return this._value||'';}
  set innerHTML(x){this._html=x;this.children=[];} get innerHTML(){return this._html||'';}
  setAttribute(k,v){this.attrs[k]=v;} getAttribute(k){return this.attrs[k];}
  appendChild(x){this.children.push(x);if(this.tag==='select'&&(x.selected||this.children.length===1))this.value=x.value;return x;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  scrollIntoView(){}
  querySelectorAll(s){let out=[];for(const c of this.children){if(s==='.ich-tool-btn'&&(c.className||'').includes('ich-tool-btn'))out.push(c);out.push(...c.querySelectorAll(s));}return out;}
}
const ids=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
const root=ids.get('indidesk-calcs');root.appendChild(ids.get('ich-directory'));
const document={getElementById(id){if(id.startsWith('ich-f-'))return ids.get('ich-inputs').children.flatMap(x=>x.children).find(x=>x.id===id)||null;return ids.get(id);},createElement(tag){return new El(tag);},querySelectorAll(){return [];},documentElement:{getAttribute(){return 'en';}}};
const events={},win={IndiDeskLegacy:require('../assets/calculator-legacy.js'),IndiDeskExpansion:expansion,location:{hash:'',href:'https://indidesk.in/calculators/',replace(h){this.replaced=h;},assign(h){this.assigned=h;}},addEventListener(k,fn){events[k]=fn;}};
const context={document,window:win,localStorage:{getItem(){return 'en';}},history:{replaceState(a,b,c){win.location.hash=c;}},navigator:{},console,setTimeout,Date};
vm.runInNewContext(script.replace('    var startHash =','    window.__test = {TOOLS,CATS,openTool,readVals,renderDirectory,applyLang};\n    var startHash ='),context);
const h=win.__test;
test(()=>assert.equal(h.TOOLS.length,256));test(()=>assert.equal(h.CATS.length,17));test(()=>assert.equal(new Set(h.TOOLS.map(t=>t.id)).size,256));
const legacy=fs.readFileSync(path.join(__dirname,'../docs/calculator-upgrade-inventory.md'),'utf8').match(/^- [a-z][a-z0-9-]*$/gm).map(s=>s.slice(2));
test(()=>assert.equal(legacy.length,109));test(()=>assert.ok(legacy.every(id=>h.TOOLS.some(t=>t.id===id))));
test(()=>assert.equal(root.querySelectorAll('.ich-tool-btn').length,256));
test(()=>assert.equal(ids.get('ich-search-status').textContent,'256 calculators · 17 categories'));
let exceptions=[],empty=[];
for(const tool of h.TOOLS.filter(t=>!t.href)){
  try{h.openTool(tool.id,false);const res=ids.get('ich-res-val').textContent;if(!res||res==='—'||String(res).includes('NaN')||String(res).includes('Infinity'))empty.push([tool.id,res]);}catch(e){exceptions.push([tool.id,String(e)]);}
}
test(()=>assert.deepEqual(exceptions,[]));test(()=>assert.deepEqual(empty,[]));
test(()=>{h.openTool('rectangle-area',false);assert.equal(ids.get('ich-res-val').textContent,'40 m²');assert.equal(win.location.hash,'#rectangle-area');});
test(()=>{document.getElementById('ich-f-l').value='12';document.getElementById('ich-f-l').listeners.input();assert.equal(ids.get('ich-res-val').textContent,'60 m²');});
test(()=>{h.applyLang('hi');assert.equal(ids.get('ich-res-lbl').textContent,'परिणाम');assert.equal(document.getElementById('ich-f-l').value,'12');assert.equal(ids.get('ich-res-val').textContent,'60 m²');});
test(()=>{document.getElementById('ich-f-l').value='';document.getElementById('ich-f-l').listeners.input();assert.equal(ids.get('ich-res-val').textContent,'—');});
test(()=>{ids.get('ich-reset-tool').listeners.click();assert.equal(ids.get('ich-res-val').textContent,'40 m²');});
test(()=>{h.applyLang('en');h.openTool('days-between',false);document.getElementById('ich-f-a').value='2024-01-01';document.getElementById('ich-f-b').value='2025-01-01';document.getElementById('ich-f-b').listeners.input();assert.equal(ids.get('ich-res-val').textContent,'366 days');assert.deepEqual(ids.get('ich-stats').children.map(row=>row.children.map(x=>x.textContent)),[['Total weeks','52 weeks, 2 days'],['Calendar months','12 months, 0 days'],['Calendar years','1 year, 0 months, 0 days']]);h.applyLang('hi');assert.equal(ids.get('ich-res-val').textContent,'366 दिन');});
test(()=>{let s=ids.get('ich-search');s.value='वर्गमूल';s.listeners.input.call(s);let links=root.querySelectorAll('.ich-tool-btn');assert.ok(links.some(x=>x.attrs['data-tid']==='square-root'));assert.ok(links.length<256);});
test(()=>{h.openTool('inr-to-words',false);assert.equal(win.location.assigned,'/inr-to-words/');});
test(()=>{h.openTool('words-to-inr',false);assert.equal(win.location.assigned,'/words-to-inr/');});
test(()=>{win.location.hash='#inflation';events.hashchange();assert.equal(win.location.replaced,'/inflation-calculator/');});
console.log(checks+' directory integration assertions passed; all '+h.TOOLS.filter(t=>!t.href).length+' in-directory tools opened at defaults; '+legacy.length+' legacy IDs preserved.');
