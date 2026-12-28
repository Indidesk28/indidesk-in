const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {tools,rootPaths}=require('../assets/calculator-legacy.js'),tax=require('../assets/calculator-tax.js');
let count=0;const eq=(a,b,msg)=>{assert.equal(a,b,msg);count++;},ok=(a,msg)=>{assert.ok(a,msg);count++;};
const defaults=t=>Object.fromEntries(t.fields.map(f=>[f.k,f.v]));
const calc=(id,v,lang='en')=>{const t=tools.find(t=>t.id===id);return t.calc({...defaults(t),...v},lang)};
const n=(id,v,expected)=>eq(calc(id,v).mainVal,expected,id);
eq(tools.length,109);eq(new Set(tools.map(t=>t.id)).size,109);eq(Object.keys(rootPaths).length,16);
const directory=fs.readFileSync(path.join(__dirname,'../calculators/index.html'),'utf8');
for(const t of tools){
 const vals=defaults(t),r=t.calc(vals),hi=t.calc(vals,'hi');
 ok(r.mainVal!=='—'&&!/NaN|Infinity/.test(r.mainVal),t.id);
 ok(hi.mainVal!=='—'&&/[\u0900-\u097F]/.test(hi.note),t.id);
 ok(r.note&&r.stats.every(s=>s.every(v=>! /NaN|Infinity/.test(String(v)))),t.id);
 ok(directory.includes('href="'+t.pageHref+'"'),t.id);
 const html=fs.readFileSync(path.join(__dirname,'..',t.pageHref,'index.html'),'utf8');
 ok(html.includes('href="https://indidesk.in'+t.pageHref+'"')&&html.includes('/assets/calculator-legacy.js'),t.id);
 for(const f of t.fields){
  ok(f.lHi&&/[\u0900-\u097F]/.test(f.lHi),t.id+':'+f.k+' missing Hindi label');
  for(const invalid of [undefined,null,'',NaN,Infinity])eq(t.calc({...vals,[f.k]:invalid}).mainVal,'—',t.id+':'+f.k);
  if(f.type!=='date'&&f.type!=='select'){
   eq(t.calc({...vals,[f.k]:f.min-1}).mainVal,'—',t.id+':'+f.k);
   eq(t.calc({...vals,[f.k]:f.max+1}).mainVal,'—',t.id+':'+f.k);
  }
 }
}
n('simple-interest',{p:10000,r:5,t:2},'₹1,000');
n('compound-interest',{amt:10000,rate:10,yrs:2,freq:'1'},'₹12,100');
n('compound-interest',{amt:10000,rate:-10,yrs:2,freq:'1'},'₹8,100');
n('sip',{amt:1000,rate:0,yrs:1},'₹12,000');
ok(Number(calc('sip',{amt:1000,rate:-10,yrs:1}).mainVal.replace(/[^0-9]/g,''))<12000);
n('emi',{amt:120000,rate:0,yrs:1},'₹10,000');
n('loan-tenure',{p:100000,r:12,emi:1000},'Increase EMI');
n('loan-balance',{p:120000,r:0,yrs:1,paid:6},'₹60,000');
n('part-payment',{p:100000,part:100001},'—');
n('cagr',{start:100,end:121,yrs:2},'10%');
n('capital-gains',{buy:100000,sell:80000},'₹-20,000');
n('break-even',{fixed:5000,price:50,varc:30},'250 units');
n('break-even',{price:10,varc:10},'—');
n('increment',{old:0},'—');
n('percentage',{x:25,y:100},'25%');
n('percentage',{y:0},'—');
n('age',{dob:'2000-02-29',on:'2024-02-29'},'24y 0m 0d');
n('age',{dob:'2024-01-31',on:'2024-02-29'},'0y 1m 0d');
n('age',{dob:'2023-02-29',on:'2024-02-29'},'—');
n('age',{dob:'2024-03-01',on:'2024-02-29'},'—');
n('mis',{amt:1000000,account:'single'},'—');
n('mis',{amt:1200000,rate:6,account:'joint'},'₹6,000');
n('ppf',{y:150001},'—');
n('gst',{amt:11800,rate:18,mode:'rem'},'₹10,000');
n('gst',{amt:10000,rate:18,mode:'add'},'₹11,800');
n('business-profit',{rev:100000,cogs:50000,opex:60000},'₹-10,000');
n('retirement-age',{cur:0,m:0,target:100000},'—');
n('in-hand-salary',{ctc:1200000,bonus:120000,pf:1800,pt:200},'₹88,000');
eq(tax.normalTax(1200000,'new'),0);eq(tax.normalTax(1201000,'new'),1040);eq(tax.normalTax(1325000,'new'),81900);
eq(tax.normalTax(500000,'old'),0);eq(tax.normalTax(500001,'old'),13000);
eq(tax.normalTax(5000001,'new')-tax.normalTax(5000000,'new'),1);
eq(tax.normalTax(10000001,'old')-tax.normalTax(10000000,'old'),1);
console.log(count+' legacy catalogue, validation, numerical reference, Hindi and canonical route assertions passed.');
