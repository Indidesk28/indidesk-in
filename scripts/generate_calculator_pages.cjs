/* Generate deterministic static pages; run manually during calculator development.
 * Does not publish, write news content or invoke the article builder. */
const fs=require('node:fs'),path=require('node:path');
const seo=require('./calculator-seo-content.cjs');
const expansion=require('../assets/calculator-expansion.js'),legacy=require('../assets/calculator-legacy.js');
const tools=[...expansion.tools,...legacy.tools.filter(t=>!t.hasRootPage)];
const cats=[...expansion.cats,...legacy.cats];
const root=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tr=(tag,en,hi,attrs='')=>`<${tag} ${attrs} data-en="${esc(en)}" data-hi="${esc(hi)}">${esc(en)}</${tag}>`;
const base='https://indidesk.in';
function render(tool){
 const cat=cats.find(c=>c.id===tool.cat),url=`${base}/calculators/${tool.id}/`,title=/\b(converter|calculator)\b/i.test(tool.en)?tool.en:tool.en+' calculator';
 const desc=seo.meta(tool,title);
 const ld=JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:base+'/'},{'@type':'ListItem',position:2,name:'Calculators',item:base+'/calculators/'},{'@type':'ListItem',position:3,name:tool.en,item:url}]});
 const defaults=Object.fromEntries(tool.fields.map(f=>[f.k,f.v]));
 const output=tool.calc(defaults,'en'),hindi=tool.calc(defaults,'hi'),result=output.mainVal;
 if (result==='—') throw Error('Invalid default '+tool.id);
 const hasDetails=tool.legacyTool||output.stats.length>0;
 const legacyDetail=hasDetails?'<div class="general-example"><dl id="general-stats">'+output.stats.map(([k,v],i)=>tr('dt',k,hindi.stats[i][0])+tr('dd',v,hindi.stats[i][1])).join('')+'</dl></div><p id="general-note" class="general-note">'+esc(output.note)+'</p>':'';
 const exampleResult=tool.legacyTool||!output.stats.length?esc(result):tr('span',result,hindi.mainVal);
 const exampleDetail=!tool.legacyTool&&output.stats.length?'<dl>'+output.stats.map(([k,v],i)=>tr('dt',k,hindi.stats[i][0])+tr('dd',v,hindi.stats[i][1])).join('')+'</dl>':'';
 const legacyScripts=tool.legacyTool?'<script src="/assets/calculator-tax.js"></script><script src="/assets/calculator-legacy-i18n.js"></script><script src="/assets/calculator-legacy.js"></script>':'';
 const fields=tool.fields.map(f=>{
  let input;
  if(f.type==='select')input=`<select id="general-${f.k}">${f.opts.map(o=>tr('option',o[1],o[2]||o[1],`value="${esc(o[0])}"${o[0]===f.v?' selected':''}`)).join('')}</select>`;
  else input=`<input id="general-${f.k}" type="${f.type||'number'}" value="${esc(f.v)}" ${f.type==='text'?'maxlength="10000"':f.type==='date'?'min="0001-01-01" max="9999-12-31"':`step="${f.step}"${f.min!==undefined?` min="${f.min}"`:''}${f.max!==undefined?` max="${f.max}"`:''}`}>`;
  return `<div${f.full?' class="full"':''}>${tr('label',f.l,f.lHi,`for="general-${f.k}"`)}${input}</div>`;
 }).join('\n');
 const example=tool.fields.map(f=>{const o=f.type==='select'&&f.opts.find(x=>x[0]===f.v);return tr('dt',f.l,f.lHi)+(o?tr('dd',o[1],o[2]||o[1]):'<dd>'+esc(f.v)+'</dd>');}).join('');
 const related=tools.filter(t=>t.cat===tool.cat&&t.id!==tool.id).slice(0,4).map(t=>`<li>${tr('a',t.en,t.hi,`href="${t.pageHref||`/calculators/${t.id}/`}"`)}</li>`).join('');
 const limit=tool.cat==='science'?tr('p','For education and idealized calculations only; not for equipment design or safety-critical decisions.','केवल शैक्षिक और आदर्श गणना के लिए; उपकरण डिज़ाइन या सुरक्षा निर्णय के लिए नहीं।'):tool.cat==='everyday'?tr('p','Estimates depend on the values you enter; check product labels and real-world conditions where relevant.','अनुमान दर्ज मानों पर निर्भर हैं; जहाँ आवश्यक हो उत्पाद लेबल और वास्तविक परिस्थितियाँ जाँचें।'):'';
 return `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | IndiDesk.in</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} | IndiDesk.in"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}/assets/indidesk-og.jpg"><meta name="theme-color" content="#101D35">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/assets/styles.css"><link rel="stylesheet" href="/assets/inr-words.css"><link rel="stylesheet" href="/assets/general-calculator.css"><link rel="stylesheet" href="/assets/calculator-seo.css"><script type="application/ld+json">${ld}</script><script type="application/ld+json">${JSON.stringify(seo.schema(tool,url,desc)).replace(/</g,"\\u003c")}</script></head>
<body data-calc-id="${tool.id}"><div id="site-header-mount"></div><main class="currency-wrap"><nav aria-label="Breadcrumb"><a href="/">IndiDesk.in</a> / <a href="/calculators/">Calculators</a></nav>
<article class="currency-tool">${tr('p',cat.en,cat.hi)}${tr('h1',tool.en,tool.hi)}${tr('p',tool.desc,tool.descHi)}
<div class="currency-switch" aria-label="Language"><button id="general-en" data-lang-btn="en" type="button" aria-pressed="true">English</button><button id="general-hi" data-lang-btn="hi" type="button" aria-pressed="false">हिंदी</button></div>
<div class="general-fields">${fields}</div>
<p id="general-result-label">${hasDetails?esc(output.mainLbl):"Result"}</p><output id="general-result" aria-live="polite">${esc(result)}</output>${legacyDetail}
<div class="currency-actions">${tr('button','Copy result','परिणाम कॉपी करें','type="button" id="general-copy"')}${tr('button','Reset','रीसेट','type="button" id="general-reset"')}${tr('button','Print','प्रिंट','type="button" id="general-print"')}</div><p id="general-status" role="status"></p>
<noscript><p>Enable JavaScript to calculate with your own values. The worked example below remains available.</p></noscript>
${tr('h2','Worked example','उदाहरण')}<div class="general-example"><dl>${example}</dl><p><strong>${tr('span','Result','परिणाम')}: ${exampleResult}</strong></p>${exampleDetail}</div>
${limit}
${seo.share(url)}
${seo.guide(tool,defaults)}
${tr('h2','Related calculators','संबंधित कैलकुलेटर')}<ul class="general-related">${related}</ul><p><a href="/calculators/">All calculators</a></p>
</article></main><div id="site-footer-mount"></div><script src="/assets/site.js"></script><script src="/assets/calculator-expansion.js"></script>${legacyScripts}<script src="/assets/general-calculator-ui.js"></script><script src="/assets/calculator-share.js" defer></script></body></html>
`;
}
function write(rel,content){
 const p=path.join(root,rel);
 if(check){if(!fs.existsSync(p)||fs.readFileSync(p,'utf8').replace(/<!-- locale-links:start -->[\s\S]*?<!-- locale-links:end -->\n?/g,'')!==content)throw Error('Stale file '+rel);}
 else{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,content);}
}
for(const tool of tools)write('calculators/'+tool.id+'/index.html',render(tool));
write('calculators/standalone-slugs.json',JSON.stringify(tools.map(t=>t.id),null,2)+'\n');
console.log((check?'Verified ':'Generated ')+tools.length+' standalone calculator pages.');
