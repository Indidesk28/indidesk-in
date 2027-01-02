/* Original canonical calculator pages: shared computation, existing input IDs and URLs. */
(function(){
 'use strict';
 const mount=document.getElementById('seo-calc-mount');
 if(!mount)return;
 const kind=mount.dataset.calcKind;
 const $=id=>document.getElementById(id);
 let lang='en';try{lang=localStorage.getItem('indidesk_lang')==='hi'?'hi':'en';}catch(e){}
 if(document.querySelector('link[hreflang="hi-IN"]'))lang=location.pathname.startsWith('/hi/')?'hi':'en';
 const legacy=window.IndiDeskLegacy, i18n=window.IndiDeskLegacyI18n;
 const tool=legacy.tools.find(t=>t.id===kind);
 const heading=document.querySelector('h1.article-title'), originalTitle=heading?.textContent;
 // Preserve original root defaults and control order; NSC's root page always uses 5 years.
 const defaults={'compound-interest':{amt:100000,rate:8.5,yrs:10},'in-hand-salary':{ctc:1200000}};
 let fields=tool?tool.fields.filter(f=>kind!=='nsc'||f.k!=='yrs').map(f=>({...f,v:defaults[kind]?.[f.k]??f.v})):[
  {k:'p',l:'Current Cost / Amount (₹)',lHi:'वर्तमान लागत / राशि (₹)',v:100000,step:5000,min:0,max:1e13},
  {k:'r',l:'Expected Inflation Rate (% p.a.)',lHi:'अनुमानित मुद्रास्फीति दर (% वार्षिक)',v:6,step:.5,min:-99.99,max:1000},
  {k:'t',l:'Time Period (Years)',lHi:'समय अवधि (वर्ष)',v:10,step:1,min:0,max:120,full:true}
 ];
 if(!tool&&kind!=='inflation')return;
 const tr=(en,hi)=>lang==='hi'?hi:en;
 const el=(tag,attrs={},text)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
 const grid=el('div',{class:'sc-grid'}),inputs=el('div',{class:'sc-inputs'}),result=el('div',{class:'sc-result'});
 const labels=[],controls=[];
 fields.forEach((f,i)=>{
  const id='f'+(i+1),box=el('div',{class:'sc-field'+(f.full?' full':'')}),label=el('label',{for:id},f.l);labels.push(label);box.append(label);
  let input;
  if(f.type==='select'){
   input=el('select',{id});for(const opt of f.opts){const option=el('option',{value:opt[0]},opt[1]);input.append(option);}
  }else{
   input=el('input',{id,type:f.type||'number',...(f.type==='date'?{min:'0001-01-01',max:'9999-12-31'}:{min:f.min,max:f.max,step:f.integer?1:f.step||'any'})});
  }
  input.value=f.v;controls.push(input);box.append(input);inputs.append(box);
  input.addEventListener('input',render);input.addEventListener('change',render);
 });
 const lbl=el('div',{class:'sc-res-lbl',id:'sc-lbl'}),val=el('output',{class:'sc-res-val',id:'sc-val','aria-live':'polite'}),stats=el('div',{id:'sc-stats'}),bar=el('div',{class:'sc-bar',id:'sc-bar'}),ba=el('div',{class:'sc-bar-a',id:'sc-ba'}),bb=el('div',{class:'sc-bar-b',id:'sc-bb'}),leg=el('div',{class:'sc-leg',id:'sc-leg'}),note=el('p',{id:'sc-note'}),actions=el('div',{class:'currency-actions'}),reset=el('button',{type:'button',id:'sc-reset'}),copy=el('button',{type:'button',id:'sc-copy'}),status=el('p',{role:'status'});
 bar.append(ba,bb);actions.append(copy,reset);result.append(lbl,val,stats,bar,leg,note,actions,status);grid.append(inputs,result);mount.replaceChildren(grid);
 function inflation(v){
  if(fields.some(f=>!Number.isFinite(v[f.k])||v[f.k]<f.min||v[f.k]>f.max))return {mainLbl:tr('Invalid input','अमान्य मान'),mainVal:'—',stats:[],note:tr('Check input ranges.','मानों की सीमा जाँचें।')};
  const change=Math.pow(1+v.r/100,v.t),fv=v.p*change,power=v.p/change,fmt=n=>'₹'+Math.round(n).toLocaleString('en-IN');
  return {mainLbl:tr('Future cost','भविष्य की लागत'),mainVal:fmt(fv),stats:[[tr('Current cost','वर्तमान लागत'),fmt(v.p)],[tr('Price change','मूल्य परिवर्तन'),fmt(fv-v.p)],[tr('Purchasing power','क्रय शक्ति'),fmt(power)]],note:tr('Constant annual inflation assumption; actual prices vary.','स्थिर वार्षिक मुद्रास्फीति का अनुमान; वास्तविक कीमतें बदलती हैं।')};
 }
 function render(){
  const values=Object.fromEntries(fields.map((f,i)=>[f.k,f.type==='select'||f.type==='date'?controls[i].value:controls[i].value.trim()===''?NaN:Number(controls[i].value)]));
  if(kind==='nsc')values.yrs=5;
  const r=tool?tool.calc(values,lang):inflation(values);
  lbl.textContent=r.mainLbl;val.textContent=r.mainVal;note.textContent=r.note;copy.disabled=r.mainVal==='—';stats.replaceChildren();status.textContent='';
  for(const [k,v] of r.stats||[]){const row=el('div',{class:'sc-stat'});row.append(el('span',{},k),el('strong',{},v));stats.append(row);}
  const show=Boolean(r.bar&&r.bar[0]>=0&&r.bar[1]>=0&&r.bar[0]+r.bar[1]>0);
  bar.style.display=leg.style.display=show?'flex':'none';leg.replaceChildren();
  if(show){const a=100*r.bar[0]/(r.bar[0]+r.bar[1]);ba.style.width=a+'%';bb.style.width=(100-a)+'%';for(const [index,color] of [[2,'#0F766E'],[3,'#C81E1E']]){const sp=el('span'),dot=el('i',{class:'sc-dot'});dot.style.background=color;sp.append(dot,document.createTextNode(r.bar[index]));leg.append(sp);}}
 }
 function apply(next){
  lang=next==='hi'?'hi':'en';
  if(heading)heading.textContent=lang==='hi'?(tool?.hi||'मुद्रास्फीति कैलकुलेटर'):originalTitle;
  fields.forEach((f,i)=>{labels[i].textContent=tr(f.l,f.lHi||i18n.label(f.l));if(f.type==='select')f.opts.forEach((o,j)=>controls[i].options[j].textContent=tr(o[1],o[2]||i18n.label(o[1])));});
  copy.textContent=tr('Copy result','परिणाम कॉपी करें');reset.textContent=tr('Reset','रीसेट');render();
 }
 reset.addEventListener('click',()=>{fields.forEach((f,i)=>controls[i].value=f.v);render();});
 copy.addEventListener('click',async()=>{if(copy.disabled)return;try{await navigator.clipboard.writeText(val.textContent);status.textContent=tr('Copied.','कॉपी हो गया।');}catch(e){status.textContent=tr('Select the result and copy manually.','परिणाम चुनकर कॉपी करें।');}});
 window.addEventListener('indidesk:langchange',e=>apply(e.detail?.lang));
 apply(lang);
})();
