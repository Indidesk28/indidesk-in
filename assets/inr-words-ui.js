(function(){
  'use strict';
  const $=id=>document.getElementById(id), api=window.IndiDeskINR;
  const reverse=document.body.dataset.mode==='reverse';
  let lang='en',valid=false;
  const input=$('currency-input'),result=$('currency-result'),status=$('currency-status'),copy=$('currency-copy');
  const t=(en,hi)=>lang==='hi'?hi:en;
  function convert(){
    status.textContent='';valid=false;copy.disabled=true;
    if(!input.value.trim()){result.textContent=t('Enter a value to begin.','गणना के लिए मान दर्ज करें।');return;}
    try{
      const amount=reverse?api.parseWords(input.value):api.parseAmount(input.value);
      result.textContent=reverse?api.formatAmount(amount):api.formatWords(amount,lang);
      valid=true;copy.disabled=false;
    }catch(e){result.textContent=t('Invalid value. Check the format and stated limit.','अमान्य मान। प्रारूप और सीमा जाँचें।');}
  }
  function apply(l){
    lang=l==='hi'?'hi':'en';
    document.querySelectorAll('[data-en][data-hi]').forEach(el=>{el.textContent=el.dataset[lang];});
    document.documentElement.lang=lang==='hi'?'hi-IN':'en-IN';
    $('currency-en').setAttribute('aria-pressed',String(lang==='en'));
    $('currency-hi').setAttribute('aria-pressed',String(lang==='hi'));
    input.placeholder=reverse?t('One lakh twenty five thousand rupees and fifty paise','एक लाख पच्चीस हज़ार रुपये और पचास पैसे'):'1,25,000.50';
    try{localStorage.setItem('indidesk_lang',lang);}catch(e){}
    convert();
  }
  $('currency-en').addEventListener('click',()=>apply('en'));
  $('currency-hi').addEventListener('click',()=>apply('hi'));
  window.addEventListener('indidesk:langchange',e=>{if(e.detail?.lang)apply(e.detail.lang);});
  input.addEventListener('input',convert);
  copy.addEventListener('click',async()=>{
    if(!valid)return;
    try{await navigator.clipboard.writeText(result.textContent);status.textContent=t('Copied.','कॉपी हो गया।');}
    catch(e){status.textContent=t('Select and copy the result manually.','परिणाम चुनकर कॉपी करें।');}
  });
  $('currency-clear').addEventListener('click',()=>{input.value='';convert();input.focus();});
  $('currency-print').addEventListener('click',()=>window.print());
  let start='en';try{start=localStorage.getItem('indidesk_lang')||'en';}catch(e){}
  apply(document.querySelector?.('link[hreflang="hi-IN"]') ? (location.pathname.startsWith('/hi/')?'hi':'en') : start);
})();
