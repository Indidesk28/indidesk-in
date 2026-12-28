/* IndiDesk: exact, non-negative INR amounts, 0–99,99,99,999.99. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.IndiDeskINR=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX=999999999;
  const english='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const hindi='शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे'.split(' ');
  const scales=[[10000000,'crore','करोड़'],[100000,'lakh','लाख'],[1000,'thousand','हज़ार'],[100,'hundred','सौ']];
  const fail=()=>{throw new RangeError('Invalid INR amount or wording');};
  function digits(s){return String(s).replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966));}
  function check(whole,paise){if(!Number.isSafeInteger(whole)||whole<0||whole>MAX||!Number.isInteger(paise)||paise<0||paise>99)fail();return {whole,paise};}
  function parseAmount(raw){
    const s=digits(raw).trim().replace(/^₹\s*/,'');
    if(!/^(?:\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s))fail();
    const [w,p='']=s.replace(/,/g,'').split('.');
    return check(Number(w),Number(p.padEnd(2,'0')));
  }
  function say(n,lang){
    if(lang==='hi'&&n<100)return hindi[n];
    if(n<20)return english[n];
    if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+english[n%10]:'');
    for(const [v,en,hi] of scales)if(n>=v)return say(Math.floor(n/v),lang)+' '+(lang==='hi'?hi:en)+(n%v?' '+say(n%v,lang):'');
  }
  function formatWords(amount,lang='en'){
    const {whole,paise}=check(amount.whole,amount.paise);
    if(lang==='hi')return say(whole,'hi')+(whole===1?' रुपया':' रुपये')+(paise?' और '+say(paise,'hi')+(paise===1?' पैसा':' पैसे'):'')+' मात्र';
    return ('rupees '+say(whole,'en')+(paise?' and '+say(paise,'en')+' paise':'')+' only').replace(/\b[a-z]/g,c=>c.toUpperCase());
  }
  function formatAmount(amount){
    const {whole,paise}=check(amount.whole,amount.paise);
    return '₹'+whole.toLocaleString('en-IN')+'.'+String(paise).padStart(2,'0');
  }
  const enSmall=new Map(english.map((w,i)=>[w,i]));
  const enTens=new Map(tens.slice(2).map((w,i)=>[w,(i+2)*10]));
  const hiSmall=new Map(hindi.map((w,i)=>[w,i]));
  for(const [alias,value] of Object.entries({'पांच':5,'छः':6,'छ:':6,'पन्द्रह':15,'अठाईस':28,'अट्ठाइस':28,'अठ्ठाईस':28,'चौंसठ':64,'अठ्ठानवे':98}))hiSmall.set(alias,value);
  function group(tokens,hi){
    if(!tokens.length)fail();
    if(hi){if(tokens.length===1&&hiSmall.has(tokens[0]))return hiSmall.get(tokens[0]);fail();}
    if(tokens.length===1){if(enSmall.has(tokens[0]))return enSmall.get(tokens[0]);if(enTens.has(tokens[0]))return enTens.get(tokens[0]);}
    if(tokens.length===2&&enTens.has(tokens[0])&&enSmall.has(tokens[1])&&enSmall.get(tokens[1])>0&&enSmall.get(tokens[1])<10)return enTens.get(tokens[0])+enSmall.get(tokens[1]);
    fail();
  }
  // Ascending or repeated scales, missing coefficients, overlarge groups and fractional paise are rejected.
  function parseNumber(tokens,hi){
    if(!tokens.length)fail();
    const scaleMap=new Map(scales.map(([v,en,h])=>[hi?h:en,v]));
    if(hi){scaleMap.set('हजार',1000);scaleMap.set('करोड',10000000);}
    else {scaleMap.set('lakhs',100000);scaleMap.set('crores',10000000);scaleMap.set('thousands',1000);}
    let total=0,segment=[],last=Infinity,hundred=false,pendingAnd=false;
    for(const t of tokens){
      if(!hi&&t==='and'){if(!hundred||segment.length!==0||pendingAnd)fail();pendingAnd=true;continue;}
      const scale=scaleMap.get(t);
      if(!scale){segment.push(t);pendingAnd=false;continue;}
      if(scale===100){
        if(hundred||pendingAnd)fail();const n=group(segment,hi);if(n<1||n>9)fail();
        hundred=n*100;segment=[];continue;
      }
      if(pendingAnd||scale>=last)fail();
      const n=(hundred||0)+(segment.length?group(segment,hi):0);
      if(n<1||n>99)fail();
      total+=n*scale;last=scale;segment=[];hundred=false;
    }
    if(pendingAnd)fail();
    const end=(hundred||0)+(segment.length?group(segment,hi):0);
    if(total&&segment.length&&end===0)fail();
    if(!total&&!hundred&&!segment.length)fail();
    return total+end;
  }
  function parseWords(raw){
    let s=String(raw).normalize('NFC').toLowerCase().trim().replace(/-/g,' ').replace(/\s+/g,' ');
    if(!s||s.length>400)fail();
    const hi=/[\u0900-\u097f]/.test(s);
    s=s.replace(hi?/\s+मात्र$/:/\s+only$/,'');
    let tokens=s.split(' '),wholeTokens=tokens,paiseTokens=null;
    const r=hi?['रुपये','रुपया','रुपए']:['rupees','rupee','inr'];
    const p=hi?['पैसे','पैसा']:['paise','paisa'];
    const and=hi?'और':'and';
    if(!hi&&r.includes(tokens[0]))tokens=tokens.slice(1);
    const ri=tokens.findIndex(t=>r.includes(t)),pi=tokens.findIndex(t=>p.includes(t));
    if(pi!==-1){
      if(pi!==tokens.length-1)fail();
      if(ri!==-1){wholeTokens=tokens.slice(0,ri);paiseTokens=tokens.slice(ri+1,pi);if(paiseTokens[0]===and)paiseTokens.shift();}
      else {const ai=tokens.lastIndexOf(and);if(ai===-1){wholeTokens=hi?['शून्य']:['zero'];paiseTokens=tokens.slice(0,pi);}else{wholeTokens=tokens.slice(0,ai);paiseTokens=tokens.slice(ai+1,pi);}}
    }else {if(ri!==-1&&ri!==tokens.length-1)fail();wholeTokens=ri!==-1?tokens.slice(0,ri):tokens;}
    return check(parseNumber(wholeTokens,hi),paiseTokens?parseNumber(paiseTokens,hi):0);
  }
  return {parseAmount,parseWords,formatWords,formatAmount};
});
