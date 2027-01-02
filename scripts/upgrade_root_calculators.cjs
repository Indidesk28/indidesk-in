/* Refresh only calculator SEO blocks on the existing root routes. Does not
 * modify their control IDs, calculation logic, article builder or URLs. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),seo=require('./calculator-seo-content.cjs');
const legacy=require('../assets/calculator-legacy.js');
const {esc,share,guide}=seo,root=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
const titles={
 'age':'Age Calculator – Years, Months & Days',
 'compound-interest':'Compound Interest Calculator – Growth & Interest',
 'emi':'EMI Calculator – Loan EMI & Interest',
 'fd':'FD Calculator – Fixed Deposit Maturity',
 'gratuity':'Gratuity Calculator – Estimate Gratuity',
 'gst':'GST Calculator – Add or Remove GST',
 'home-loan-emi':'Home Loan EMI Calculator – Monthly Repayment',
 'hra':'HRA Calculator – Rent Allowance Exemption',
 'in-hand-salary':'In-Hand Salary Calculator – Take-Home Pay',
 'income-tax':'Income Tax Calculator FY 2026–27 – Old vs New',
 'inflation':'Inflation Calculator – Future Cost & Value',
 'nsc':'NSC Calculator – Savings Certificate Maturity',
 'ppf':'PPF Calculator – Public Provident Fund',
 'rd':'RD Calculator – Recurring Deposit Maturity',
 'scss':'SCSS Calculator – Quarterly Interest',
 'sip':'SIP Calculator – Mutual Fund Return Estimate',
 'ssy':'SSY Calculator – Sukanya Samriddhi Savings',
 'inr-to-words':'INR to Words Converter – Rupees in Words',
 'words-to-inr':'Words to INR Converter – Rupees & Paise'
};
const descriptions={
 'inr-to-words':'Convert rupees and paise into English or Hindi words for cheques and invoices, including lakh and crore. Free tool with copy and examples.',
 'words-to-inr':'Convert Indian currency words in English or Hindi into rupees and paise. Free lakh and crore converter with examples and a copy button.',
 'in-hand-salary':'Estimate monthly in-hand salary from annual pay, bonus, modeled TDS, employee PF and professional tax. Includes examples and assumptions.',
 'income-tax':'Compare estimated normal-income tax under the old and new regimes for FY 2026–27, with deductions, examples and limitations.',
 'gst':'Add or remove GST at the entered rate. Calculate the base price, total invoice and modeled CGST/SGST split; includes formula and examples.',
 'ppf':'Estimate annual Public Provident Fund deposits, maturity value and interest at the entered rate. View assumptions and worked examples.',
 'nsc':'Estimate National Savings Certificate maturity and interest for a five-year term at the entered annual rate. Includes formula and examples.',
 'scss':'Estimate Senior Citizens Savings Scheme quarterly payouts, monthly equivalent and total modeled interest at the entered rate.',
 'ssy':'Estimate Sukanya Samriddhi savings with annual deposits and interest. See the modeled maturity value, contributions and calculation assumptions.',
 'rd':'Estimate recurring deposit maturity and interest from monthly deposits, annual interest and tenure. Includes worked examples.',
 'gratuity':'Estimate gratuity from entered monthly basic pay plus DA and years of service using the modeled 15/26 formula. Check applicable eligibility.',
 'hra':'Estimate House Rent Allowance exemption using annual rent, salary and city type. Includes formula and example under modeled old-regime rules.',
 'home-loan-emi':'Estimate home loan monthly EMI, total interest and repayment from loan principal, annual rate and tenure. Free tool with examples.'
};
const inflation={
 id:'inflation',en:'Inflation Calculator',hi:'मुद्रास्फीति कैलकुलेटर',legacyTool:true,
 desc:'Estimate future price and purchasing power with constant annual inflation.',descHi:'स्थिर वार्षिक मुद्रास्फीति पर भविष्य की कीमत और क्रय शक्ति का अनुमान।',
 fields:[{k:'p',l:'Current cost (₹)',lHi:'वर्तमान लागत (₹)',v:100000,step:5000},{k:'r',l:'Annual inflation (%)',lHi:'वार्षिक मुद्रास्फीति (%)',v:6,step:0.5},{k:'t',l:'Time (years)',lHi:'अवधि (वर्ष)',v:10,step:1}],
 calc(v,lang){const h=lang==='hi',factor=(1+v.r/100)**v.t,fmt=x=>'₹'+Math.round(x).toLocaleString('en-IN');return {mainLbl:h?'भविष्य की लागत':'Future cost',mainVal:fmt(v.p*factor),stats:[[h?'क्रय शक्ति':'Purchasing power',fmt(v.p/factor)]],note:h?'स्थिर वार्षिक मुद्रास्फीति का अनुमान; वास्तविक कीमतें बदलती हैं।':'Constant annual inflation assumption; actual prices vary.'};}
};
const wrap=(b)=>'<div class="calculator-guide" data-calculator-guide>'+b+'</div>';
function currencyGuide(reverse){
 const en=reverse?[
 'How words are converted into INR','The parser groups Indian number words into crore, lakh, thousand, hundred and smaller numbers, and handles paise as hundredths of a rupee. It accepts one language at a time.',
 'What is “two lakh ten thousand rupees and fifty paise” in figures?','The result is ₹2,10,000.50. The two lakh and ten thousand groups give 210,000 rupees; fifty paise adds 0.50.',
 'Can I enter words in Hindi?','Yes. For example, “दो लाख दस हज़ार रुपये और पचास पैसे” returns ₹2,10,000.50. Use a supported spelling and do not mix number digits with words.',
 'Does formatting change the amount?','No. The Indian grouping puts commas after the final three digits and then every two digits. The converter does not change the rupee value.']:
 ['How INR is written in words','The converter separates whole rupees and paise, then groups the whole part into crore, lakh, thousand, hundred and the remaining number. One rupee contains 100 paise.',
 'How do I write ₹2,10,000.50 in words?','Rupees Two Lakh Ten Thousand And Fifty Paise Only. Use the same amount in numbers on the cheque or invoice and check any bank-specific wording.',
 'Can I convert amounts like ₹1,00,00,000?','Yes. ₹1,00,00,000 is one crore rupees in the Indian numbering system. Enter the amount with or without correct comma grouping.',
 'How is the decimal part handled?','It represents paise, not a separate whole rupee value. For example ₹12.05 has twelve rupees and five paise.'];
 const hi=reverse?[
 'शब्दों से INR कैसे निकलता है?','उपकरण भारतीय संख्या शब्दों को करोड़, लाख, हज़ार, सौ और छोटी संख्याओं में बाँटकर जोड़ता है। पैसे रुपये के सौवें भाग हैं। एक बार में एक भाषा लिखें।',
 'दो लाख दस हज़ार रुपये और पचास पैसे कितने हैं?','परिणाम ₹2,10,000.50 है। दो लाख और दस हज़ार से 210000 रुपये तथा पचास पैसे से 0.50 रुपये जुड़ते हैं।',
 'क्या हिंदी शब्द लिख सकते हैं?','हाँ, जैसे “दो लाख दस हज़ार रुपये और पचास पैसे”। समर्थित वर्तनी का उपयोग करें; अंक और शब्द न मिलाएँ।',
 'क्या कॉमा से राशि बदलती है?','नहीं। भारतीय समूह में अंतिम तीन अंकों के बाद हर दो अंकों पर कॉमा लगता है।']:
 ['INR को शब्दों में कैसे बदलें?','पहले पूरे रुपये और पैसे अलग होते हैं। फिर पूरे रुपये को करोड़, लाख, हज़ार, सौ और शेष संख्या में बाँटकर शब्द बनाए जाते हैं। एक रुपये में 100 पैसे हैं।',
 '₹2,10,000.50 शब्दों में कैसे लिखें?','दो लाख दस हज़ार रुपये और पचास पैसे मात्र। चेक या बिल में अंकों वाली राशि से मिलान करें।',
 '₹1,00,00,000 को क्या कहते हैं?','भारतीय संख्या पद्धति में यह एक करोड़ रुपये है। सही कॉमा के साथ या बिना राशि दर्ज करें।',
 'दशमलव भाग का अर्थ क्या है?','वह पैसे दर्शाता है। जैसे ₹12.05 में बारह रुपये और पाँच पैसे हैं।'];
 const sec=(a,lang)=>'<section lang="'+lang+'">'+a.map((v,i)=>'<'+(i===0?'h2':i%2===0?'h3':'p')+'>'+esc(v)+'</'+(i===0?'h2':i%2===0?'h3':'p')+'>').join('')+'</section>';
 return wrap(sec(en,'en-IN')+sec(hi,'hi-IN'));
}
function refresh(slug,tool){
 const file=path.join(root,slug,'index.html'),before=fs.readFileSync(file,'utf8'),url='https://indidesk.in/'+slug+'/';
 let s=before.replace(/^[ \t]*<!-- calculator-seo:start -->[\s\S]*?<!-- calculator-seo:end -->\n?/gm,'')
 .replace(/^[ \t]*<!-- calculator-share:start -->[\s\S]*?<!-- calculator-share:end -->\n?/gm,'')
 .replace(/<link rel="stylesheet" href="\/assets\/calculator-seo.css">\n?/g,'')
 .replace(/<script src="\/assets\/calculator-share.js" defer><\/script>\n?/g,'')
 .replace(/<!-- calculator-schema:start -->[\s\S]*?<!-- calculator-schema:end -->\n?/g,'');
 const id=tool?.id||slug,title=titles[id]+' | IndiDesk.in';
 const desc=descriptions[id]||seo.meta(tool,title);
 if(title.length>62||desc.length>156)throw Error('Review metadata length '+slug+' '+title.length+' '+desc.length);
 s=s.replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(title)+'</title>')
 .replace(/(<meta property="og:title" content=")[^"]*(")/,'$1'+esc(title)+'$2')
 .replace(/(<meta name="description" content=")[^"]*(")/,'$1'+esc(desc)+'$2')
 .replace(/(<meta property="og:description" content=")[^"]*(")/,'$1'+esc(desc)+'$2');
 const style='<link rel="stylesheet" href="/assets/calculator-seo.css">';
 const headEnd=s.includes('<!-- locale-links:start -->')?'<!-- locale-links:start -->':'</head>';
 s=s.replace(headEnd,style+'\n'+headEnd);
 const shareHtml='<!-- calculator-share:start -->'+share(url)+'<!-- calculator-share:end -->';
 let g;
 if(tool){
  const defaults=Object.fromEntries(tool.fields.map(f=>[f.k,f.v]));
  if(id==='age'){defaults.dob='2000-01-01';defaults.on='2026-12-31';}
  g=guide(tool,defaults);
  if(!s.includes('class="seo-calc-box"'))throw Error('Missing calc mount '+slug);
  s=s.replace(/(<div class="seo-calc-box" id="seo-calc-mount"[^>]*><\/div>)/,'$1\n'+shareHtml);
  const rel='<h2>Related Calculators</h2>';
  if(!s.includes(rel))throw Error('Missing related heading '+slug);
  s=s.replace(rel,'<!-- calculator-seo:start -->'+g+'<!-- calculator-seo:end -->\n            '+rel);
 }else{
  g=currencyGuide(slug==='words-to-inr');
  s=s.replace(/(<p id="currency-status" role="status"><\/p>)/,'$1\n'+shareHtml);
  const rel='<p><a href="/'+(slug==='words-to-inr'?'inr-to-words':'words-to-inr')+'/">';
  if(!s.includes(rel))throw Error('Missing converter related link');
  s=s.replace(rel,'<!-- calculator-seo:start -->'+g+'<!-- calculator-seo:end -->\n'+rel);
  const app={'@context':'https://schema.org','@type':'WebApplication',name:titles[id].split(' – ')[0],url,description:desc,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',inLanguage:['en-IN','hi-IN'],offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}};
  s=s.replace(headEnd,'<!-- calculator-schema:start --><script type="application/ld+json">'+JSON.stringify(app)+'</script><!-- calculator-schema:end -->\n'+headEnd);
 }
 s=s.replace('</body>','<script src="/assets/calculator-share.js" defer></script>\n</body>');
 // Remove blank lines introduced by replacing our own managed blocks.
 s=s.replace(/\n\n(?=<!-- calculator-(?:share|seo):start -->)/g,'\n');
 if(check){if(s!==before)throw Error('Stale root calculator '+slug);}
 else fs.writeFileSync(file,s);
}
for(const t of legacy.tools.filter(t=>t.hasRootPage))refresh(t.pageHref.replace(/^\/|\/$/g,''),t);
refresh('inflation-calculator',inflation);
refresh('inr-to-words');
refresh('words-to-inr');
console.log((check?'Verified':'Updated')+' 19 canonical root calculator and converter pages.');
