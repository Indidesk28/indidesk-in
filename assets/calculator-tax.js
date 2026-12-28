/* Resident individual, tax year 2026-27, normal-rate taxable income only.
 * Official Budget 2026 FAQs: https://www.incometaxindia.gov.in/documents/20117/15766092/FAQs-Budget-2026.pdf
 * No special-rate income, exemptions, credits or individual filing determination. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IndiDeskTax=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function baseTax(income,regime,age){
  if(income<=0)return 0;
  const isNew=regime==='new',ex=age==='80+'?500000:age==='60-79'?300000:250000;
  const slabs=isNew?[[400000,0],[800000,.05],[1200000,.1],[1600000,.15],[2000000,.2],[2400000,.25],[Infinity,.3]]:[[ex,0],[500000,.05],[1000000,.2],[Infinity,.3]];
  let prev=0,total=0;
  for(const [cap,rate] of slabs){total+=Math.max(0,Math.min(income,cap)-prev)*rate;prev=cap;if(income<=cap)break;}
  if(isNew){if(income<=1200000)total=Math.max(0,total-60000);else total=Math.min(total,income-1200000);}
  else if(income<=500000)total=Math.max(0,total-12500);
  return total;
 }
 function normalTax(income,regime,age='<60'){
  if(!Number.isFinite(income)||income<0||!['new','old'].includes(regime))throw new RangeError('Invalid taxable income');
  const thresholds=regime==='new'?[[5000000,.1],[10000000,.15],[20000000,.25]]:[[5000000,.1],[10000000,.15],[20000000,.25],[50000000,.37]];
  let rate=0,amount=baseTax(income,regime,age);
  for(const [limit,next] of thresholds){
   if(income<=limit)break;
   const cap=baseTax(limit,regime,age)*(1+rate)+(income-limit);
   amount=Math.min(baseTax(income,regime,age)*(1+next),cap);
   rate=next;
  }
  return Math.round(amount*1.04);
 }
 return {normalTax,baseTax};
});
