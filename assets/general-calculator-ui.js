(function(){
  'use strict';
  const tool=[...(window.IndiDeskExpansion?.tools||[]),...(window.IndiDeskLegacy?.tools||[])].find(t=>t.id===document.body.dataset.calcId);
  if(!tool)return;
  const $=id=>document.getElementById(id), result=$('general-result'),label=$('general-result-label'),status=$('general-status'),copy=$('general-copy');
  let lang='en',valid=false,copyText='';
  const t=(en,hi)=>lang==='hi'?hi:en;
  function values(){
    return Object.fromEntries(tool.fields.map(f=>{const val=$('general-'+f.k).value;return [f.k,f.type==='select'||f.type==='date'||f.type==='text'?val:val.trim()===''?NaN:Number(val)];}));
  }
  function render(){
    const out=tool.calc(values(),lang);label.textContent=out.mainLbl;result.textContent=out.mainVal;valid=out.mainVal!=='—';copy.disabled=!valid;copyText=valid?(out.copyText||out.mainVal):'';status.textContent=valid?'':out.note;
    const stats=$('general-stats'),note=$('general-note');
    if(stats){stats.replaceChildren();for(const [key,val] of out.stats||[]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=val;stats.append(dt,dd);}stats.parentElement.hidden=!valid;}
    if(note)note.textContent=valid?out.note:'';
  }
  function apply(l){
    lang=l==='hi'?'hi':'en';
    document.querySelectorAll('[data-en][data-hi]').forEach(el=>{el.textContent=el.dataset[lang];});
    document.documentElement.lang=lang==='hi'?'hi-IN':'en-IN';
    $('general-en').setAttribute('aria-pressed',String(lang==='en'));
    $('general-hi').setAttribute('aria-pressed',String(lang==='hi'));
    try{localStorage.setItem('indidesk_lang',lang);}catch(e){}
    render();
  }
  for(const f of tool.fields){$('general-'+f.k).addEventListener('input',render);$('general-'+f.k).addEventListener('change',render);}
  function choose(l){const alt=document.querySelector?.('link[hreflang="'+l+'-IN"]');if(alt)return;apply(l);}
  $('general-en').addEventListener('click',()=>choose('en'));
  $('general-hi').addEventListener('click',()=>choose('hi'));
  window.addEventListener('indidesk:langchange',e=>{if(e.detail?.lang)apply(e.detail.lang);});
  $('general-reset').addEventListener('click',()=>{for(const f of tool.fields)$('general-'+f.k).value=f.v;render();});
  $('general-print').addEventListener('click',()=>window.print());
  copy.addEventListener('click',async()=>{if(!valid)return;try{await navigator.clipboard.writeText(copyText);status.textContent=t('Copied.','कॉपी हो गया।');}catch(e){status.textContent=t('Select the result and copy manually.','परिणाम चुनकर कॉपी करें।');}});
  let start='en';try{start=localStorage.getItem('indidesk_lang')||'en';}catch(e){}
  apply(document.querySelector?.('link[hreflang="hi-IN"]') ? (location.pathname.startsWith('/hi/')?'hi':'en') : start);
})();
