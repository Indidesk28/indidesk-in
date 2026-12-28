const assert=require('node:assert/strict');
const {tools,cats,examples}=require('../assets/calculator-expansion.js');
let runs=0;
const test=fn=>{fn();runs++;};
const get=id=>tools.find(t=>t.id===id);
const values=t=>Object.fromEntries(t.fields.map(f=>[f.k,f.v]));
const calc=(id,overrides)=>{const t=get(id);return t.calculate({...values(t),...overrides}).value;};
const reject=(id,overrides)=>test(()=>assert.throws(()=>calc(id,overrides),undefined,id));
test(()=>assert.equal(new Set(tools.map(t=>t.id)).size,tools.length));
test(()=>assert.equal(tools.length,145));
test(()=>assert.equal(cats.length,6));
for(const t of tools){
  test(()=>{const actual=t.calculate(values(t)).value,exp=examples.find(e=>e.id===t.id).expected;
    if(typeof exp==='number')assert.ok(Math.abs(actual-exp)<=1e-10*Math.max(1,Math.abs(exp)),t.id+' expected '+exp+' got '+actual);else assert.equal(actual,exp,t.id);});
  test(()=>{for(const lang of ['en','hi']){const out=t.calc(values(t),lang);assert.notEqual(out.mainVal,'—',t.id);assert.equal(out.mainLbl,t.id==='days-between'?(lang==='hi'?'कुल दिन':'Total days'):(lang==='hi'?'परिणाम':'Result'));assert.ok(out.note);}});
  test(()=>{assert.ok(t.hi&&t.descHi&&cats.some(c=>c.id===t.cat));for(const f of t.fields)assert.ok(f.lHi);});
  for(const f of t.fields){
    test(()=>assert.throws(()=>t.calculate({...values(t),[f.k]:f.type==='date'?'2024-02-30':f.type==='select'?'bogus':f.type==='text'?'':NaN}),undefined,t.id));
  }
}
for(const [id,over] of [
 ['division',{b:0}],['square-root',{x:-1}],['natural-log',{x:0}],['factorial',{x:171}],['factorial',{x:2.5}],['combinations',{a:3,b:4}],['sample-standard-deviation',{x:'1'}],['mean',{x:'1,'}],['mean',{x:'0x12'}],['geometric-mean',{x:'0,2'}],['tangent',{x:90}],['linear-equation',{a:0}],['fraction-simplifier',{b:0}],['fraction-add',{d:0}],['weighted-average',{b:0,d:0}],['ratio',{a:0,b:0}],['triangle-heron',{a:1,b:2,c:3}],['annulus-area',{a:1,b:2}],['temperature-converter',{x:-274}],['fuel-economy-converter',{x:0}],['days-between',{a:'2023-02-29'}],['workdays-between',{a:'2024-03-03'}],['add-days',{a:'9999-12-31',n:1}],['attendance',{a:61}],['bill-split',{n:0}],['fuel-cost',{e:0}],['tile-quantity',{l:0}],['exam-required-marks',{p:100}],['wave-period',{f:0}],['parallel-resistance',{a:0}]
])reject(id,over);
for(const [id,over,expected] of [
 ['least-common-multiple',{a:0},0],['factorial',{x:0},1],['fraction-simplifier',{a:6,b:-9},'-2/3'],['weekday',{a:'2000-01-01'},'Sat / शनिवार'],['leap-year',{y:1900},'No / नहीं'],['leap-year',{y:2000},'Yes / हाँ'],['days-between',{a:'2024-03-02',b:'2024-02-28'},-3],['workdays-between',{a:'2024-03-01',b:'2024-03-08'},5],['clock-duration',{a:12,b:0,c:12,d:0},0],['temperature-converter',{x:32,from:'F',to:'C'},0],['length-converter',{x:1,from:'in',to:'cm'},2.54],['volume-converter',{x:1,from:'gal US',to:'L'},3.785411784],['digital-storage-converter',{x:1,from:'GB',to:'MB'},1000],['digital-storage-converter',{x:1,from:'GiB',to:'MiB'},1024],['tile-quantity',{a:0,p:0},0]
])test(()=>{const r=calc(id,over);typeof expected==='number'?assert.ok(Math.abs(r-expected)<1e-10,id):assert.equal(r,expected,id);});

// Calendar duration: signed day count (UTC), exact full weeks, and clamped
// month/year anniversaries, including leap days and the supported date limits.
const dayTool=tools.find(t=>t.id==='days-between');
for(const [a,b,expected] of [
  ['2024-01-01','2025-01-01',[366,52,2,12,0,1,0]],
  ['2023-01-01','2024-01-01',[365,52,1,12,0,1,0]],
  ['2024-01-31','2024-02-29',[29,4,1,1,0,0,1]],
  ['2023-01-31','2023-02-28',[28,4,0,1,0,0,1]],
  ['2024-02-29','2025-02-28',[365,52,1,12,0,1,0]],
  ['2024-01-31','2024-03-01',[30,4,2,1,1,0,1]],
  ['2024-01-31','2024-03-30',[59,8,3,1,30,0,1]],
  ['2025-01-01','2024-01-01',[-366,52,2,12,0,1,0]],
  ['2025-01-01','2025-01-01',[0,0,0,0,0,0,0]],
  ['2024-03-09','2024-03-11',[2,0,2,0,2,0,0]],
  ['0001-01-01','0002-01-01',[365,52,1,12,0,1,0]],
  ['9999-11-30','9999-12-31',[31,4,3,1,1,0,1]]
]){
  test(()=>{const out=dayTool.calculate({a,b}),c=out.calendar;assert.deepEqual([out.value,c.weeks,c.weekDays,c.months,c.remainingDays,c.years,c.yearMonths],expected,a+' to '+b);});
}
test(()=>{const v={a:'2024-01-01',b:'2025-01-01'},en=dayTool.calc(v),hi=dayTool.calc(v,'hi');
  assert.equal(en.mainVal,'366 days');assert.deepEqual(en.stats,[['Total weeks','52 weeks, 2 days'],['Calendar months','12 months, 0 days'],['Calendar years','1 year, 0 months, 0 days']]);
  assert.equal(hi.mainVal,'366 दिन');assert.deepEqual(hi.stats,[['कुल सप्ताह','52 सप्ताह, 2 दिन'],['कैलेंडर महीने','12 महीने, 0 दिन'],['कैलेंडर वर्ष','1 वर्ष, 0 महीने, 0 दिन']]);
  assert.equal(en.copyText.split('\n').length,4);assert.ok(hi.copyText.includes('कैलेंडर वर्ष'));});
test(()=>{const out=dayTool.calc({a:'2025-01-01',b:'2024-01-01'});assert.equal(out.mainVal,'−366 days');assert.ok(out.stats.every(([,v])=>v.startsWith('−(')));assert.match(out.note,/negative/);});
test(()=>{const out=dayTool.calc({a:'2024-02-30',b:'2024-03-01'});assert.equal(out.mainVal,'—');assert.deepEqual(out.stats,[]);});

console.log(runs+' general calculator assertions passed ('+tools.length+' tools)');
