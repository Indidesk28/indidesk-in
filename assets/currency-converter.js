/* IndiDesk FX reference-rate converter. No amount or personal data is sent to the API. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else api.mount(root.document,root);
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const codes=['INR','USD','EUR','GBP','AED','AUD','CAD','CHF','CNY','JPY','SGD','HKD','NZD','SAR','QAR','KWD','OMR','BHD','NPR','BDT','LKR','PKR','MYR','THB','ZAR','KRW','IDR','PHP'];
  const allowed=new Set(codes), limit=1e12;
  const endpoint='https://api.frankfurter.dev/v2/rate/';
  function amountValue(raw){
    if(typeof raw!=='string'||raw.trim()==='')return null;
    const n=Number(raw);
    return Number.isFinite(n)&&n>=0&&n<=limit?n:null;
  }
  function rateURL(from,to){
    if(!allowed.has(from)||!allowed.has(to))throw Error('Invalid currency');
    return endpoint+from+'/'+to;
  }
  function validateRate(row,from,to){
    if(!row||row.base!==from||row.quote!==to||typeof row.rate!=='number'||!Number.isFinite(row.rate)||row.rate<=0||typeof row.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(row.date))throw Error('Invalid rate');
    const d=new Date(row.date+'T00:00:00Z');
    if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==row.date)throw Error('Invalid date');
    return {base:from,quote:to,rate:row.rate,date:row.date};
  }
  function convert(amount,rate){
    if(typeof amount!=='number'||!Number.isFinite(amount)||amount<0||amount>limit||typeof rate!=='number'||!Number.isFinite(rate)||rate<=0)return null;
    const value=amount*rate;
    return Number.isFinite(value)?value:null;
  }
  const messages={
    en:{loading:'Fetching the latest available reference rate…',invalid:'Enter a valid amount from 0 to 1,000,000,000,000.',unavailable:'Exchange rate unavailable. Check your connection or choose another pair, then refresh.',cached:'Unable to refresh. Showing the last retrieved rate with its original date.',ready:'',identity:'No exchange rate is required for the same currency.',rate:'Exchange rate',date:'Rate date',copied:'Result copied.',copyError:'Could not copy automatically. Select and copy the displayed result.',from:'From currency',to:'To currency',swap:'Swap currencies',stale:'Previously retrieved rate'},
    hi:{loading:'नवीनतम उपलब्ध संदर्भ दर प्राप्त की जा रही है…',invalid:'0 से 10,00,00,00,00,000 के बीच मान्य राशि दर्ज करें।',unavailable:'विनिमय दर उपलब्ध नहीं है। इंटरनेट जाँचें या दूसरी मुद्रा जोड़ी चुनकर दर अपडेट करें।',cached:'दर अपडेट नहीं हो सकी। पिछली प्राप्त दर उसकी मूल तारीख के साथ दिखाई जा रही है।',ready:'',identity:'एक ही मुद्रा के लिए विनिमय दर की आवश्यकता नहीं है।',rate:'विनिमय दर',date:'दर की तारीख',copied:'परिणाम कॉपी किया गया।',copyError:'अपने आप कॉपी नहीं हो सका। दिखाया गया परिणाम चुनकर कॉपी करें।',from:'मूल मुद्रा',to:'इच्छित मुद्रा',swap:'मुद्राएँ बदलें',stale:'पहले प्राप्त दर'}
  };
  function mount(doc,win){
    const tool=doc.getElementById('fx-tool');if(!tool)return;
    const $=id=>doc.getElementById(id), amount=$('fx-amount'),from=$('fx-from'),to=$('fx-to'),output=$('fx-result'),rateLine=$('fx-rate'),dateLine=$('fx-date'),status=$('fx-status'),copy=$('fx-copy'),box=$('fx-result-box'),swap=$('fx-swap');
    let lang=doc.documentElement.getAttribute('data-indidesk-lang')==='hi'?'hi':'en', active=null, request=0, controller=null, state='loading', lastCopy='', cache=new Map();
    const t=key=>messages[lang][key]||'', locale=()=>lang==='hi'?'hi-IN':'en-IN';
    const num=(n,opts)=>new Intl.NumberFormat(locale(),opts).format(n);
    function currencies(){
      let names;try{names=new Intl.DisplayNames([locale()],{type:'currency'});}catch(e){}
      for(const select of [from,to]){
        const current=select.value;
        select.replaceChildren(...codes.map(code=>{
          const option=doc.createElement('option');option.value=code;
          const name=names?names.of(code):code;option.textContent=name!==code?code+' — '+name:code;
          return option;
        }));
        select.value=allowed.has(current)?current:(select===from?'USD':'INR');
      }
    }
    function setStatus(key,error){status.textContent=t(key);status.dataset.error=error?'true':'false';}
    function money(n,code){
      const fmt=new Intl.NumberFormat(locale(),{style:'currency',currency:code,currencyDisplay:'symbol'});
      const digits=fmt.resolvedOptions().maximumFractionDigits;
      return new Intl.NumberFormat(locale(),{style:'currency',currency:code,minimumFractionDigits:digits,maximumFractionDigits:Math.max(digits,6)}).format(n);
    }
    function render(){
      const value=amountValue(amount.value),bad=value===null;
      amount.setAttribute('aria-invalid',bad?'true':'false');
      box.setAttribute('aria-busy',state==='loading'?'true':'false');
      output.textContent='—';rateLine.textContent='';dateLine.textContent='';copy.disabled=true;lastCopy='';
      if(active&&active.base===from.value&&active.quote===to.value){
        rateLine.textContent=t('rate')+': 1 '+active.base+' = '+num(active.rate,{maximumSignificantDigits:10})+' '+active.quote;
        if(active.date)dateLine.textContent=t('date')+': '+active.date+(state==='cached'?' · '+t('stale'):'');
        if(!bad){
          const result=convert(value,active.rate);
          if(result!==null){output.textContent=money(result,active.quote);lastCopy=output.textContent+' '+active.quote+' | '+rateLine.textContent+(active.date?' | '+dateLine.textContent:'');copy.disabled=false;}
        }
      }
      if(bad)setStatus('invalid',true);
      else setStatus(state,state==='unavailable'||state==='cached');
    }
    function setLanguage(next){
      const current=next==='hi'?'hi':'en';lang=current;
      tool.querySelectorAll('[data-en][data-hi]').forEach(el=>{el.textContent=el.getAttribute('data-'+lang);});
      doc.querySelectorAll('.fx-breadcrumb [data-en][data-hi]').forEach(el=>{el.textContent=el.getAttribute('data-'+lang);});
      tool.querySelectorAll('[data-lang-btn]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.getAttribute('data-lang-btn')===lang)));
      from.setAttribute('aria-label',t('from'));to.setAttribute('aria-label',t('to'));swap.setAttribute('aria-label',t('swap'));swap.title=t('swap');
      currencies();render();
    }
    async function loadRate(force){
      if(controller)controller.abort();
      const id=++request,base=from.value,quote=to.value,key=base+'/'+quote;
      active=null;
      if(base===quote){state='identity';active={base,quote,rate:1,date:null};render();return;}
      const old=cache.get(key);
      if(!force&&old&&Date.now()-old.fetchedAt<300000){active=old.row;state='ready';render();return;}
      state='loading';render();
      const ctrl=new AbortController();controller=ctrl;
      const timer=win.setTimeout(()=>ctrl.abort(),12000);
      try{
        const res=await win.fetch(rateURL(base,quote),{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
        if(!res.ok)throw Error('Rate unavailable');
        const row=validateRate(await res.json(),base,quote);
        if(id!==request)return;
        cache.set(key,{row,fetchedAt:Date.now()});active=row;state='ready';
      }catch(e){
        if(id!==request)return;
        if(old){active=old.row;state='cached';}else{active=null;state='unavailable';}
      }finally{
        win.clearTimeout(timer);
        if(id===request){controller=null;render();}
      }
    }
    setLanguage(lang);
    win.addEventListener('indidesk:langchange',e=>setLanguage(e.detail&&e.detail.lang));
    $('fx-form').addEventListener('submit',e=>{e.preventDefault();loadRate(true);});
    amount.addEventListener('input',render);
    from.addEventListener('change',()=>loadRate(false));to.addEventListener('change',()=>loadRate(false));
    swap.addEventListener('click',()=>{const old=from.value;from.value=to.value;to.value=old;loadRate(false);});
    tool.querySelectorAll('[data-fx-pair]').forEach(b=>b.addEventListener('click',()=>{const [a,z]=b.dataset.fxPair.split('-');from.value=a;to.value=z;loadRate(false);}));
    copy.addEventListener('click',async()=>{const text=lastCopy;if(!text)return;try{await win.navigator.clipboard.writeText(text);setStatus('copied',false);}catch(e){setStatus('copyError',true);}});
    loadRate(false);
  }
  return {codes,amountValue,rateURL,validateRate,convert,mount};
});
