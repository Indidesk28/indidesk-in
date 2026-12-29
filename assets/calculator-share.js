/* Share only the canonical public tool URL. Never include inputs or results. */
(function(){
 'use strict';
 const canonical=document.querySelector('link[rel="canonical"]')?.href;
 if(!canonical)return;
 const url=new URL(canonical);
 if(url.origin!=='https://indidesk.in'||!url.pathname.endsWith('/'))return;
 const publicURL=url.origin+url.pathname;
 for(const box of document.querySelectorAll('[data-calculator-share]')){
  const button=box.querySelector('[data-share-link]'),status=box.querySelector('[data-share-status]');
  if(!button||!status)continue;
  const t=(en,hi)=>document.documentElement.lang.startsWith('hi')?hi:en;
  button.addEventListener('click',async()=>{
   status.textContent='';
   if(typeof navigator.share==='function'){
    try{await navigator.share({url:publicURL});return;}
    catch(e){if(e?.name==='AbortError')return;}
   }
   try{await navigator.clipboard.writeText(publicURL);status.textContent=t('Calculator link copied.','कैलकुलेटर का लिंक कॉपी किया गया।');}
   catch(e){status.textContent=t('Copy this calculator link: ','यह लिंक कॉपी करें: ')+publicURL;}
  });
 }
})();
