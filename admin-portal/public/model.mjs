/* Shared validation and safe rendering; no raw HTML is accepted. */
export const CATEGORIES = ['News','India','Politics','Finance','Tech','Jobs','Govt Schemes','Sports','Entertainment','Astro','Health'];
export const SITE = 'https://indidesk.in';
export const slugify = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100).replace(/-$/,'');
export const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validUrl(s) {
  if (typeof s !== 'string' || /[\u0000-\u0020<>"'\\]/.test(s)) return false;
  if (s.startsWith('/') && !s.startsWith('//')) return true;
  try { const u=new URL(s); return u.protocol==='https:' && !u.username && !u.password; } catch {return false;}
}
const linkPattern = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
function inline(s) {
  let out='',last=0;
  for (const m of String(s).matchAll(linkPattern)) {
    out+=esc(s.slice(last,m.index));
    out+=validUrl(m[2]) ? '<a href="'+esc(m[2])+'">'+esc(m[1])+'</a>' : esc(m[0]);
    last=m.index+m[0].length;
  }
  return out+esc(s.slice(last));
}
export function renderBody(s) {
  const lines=String(s??'').split(/\r?\n/); let result=[], list=[], table=[];
  const flush=()=>{if(list.length){result.push('<ul>'+list.map(v=>'<li>'+inline(v)+'</li>').join('')+'</ul>');list=[];}
    if(table.length){const rows=table.filter(v=>!v.every(c=>/^:?-+:?$/.test(c))); if(rows.length){result.push('<table><thead><tr>'+rows[0].map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');}table=[];}};
  for(const raw of lines){const l=raw.trim(); if(!l){flush();continue;}
    if(l.startsWith('- ')){if(table.length)flush();list.push(l.slice(2));continue;}
    if(l.startsWith('|') && l.endsWith('|')){if(list.length)flush();table.push(l.slice(1,-1).split('|').map(v=>v.trim()));continue;}
    flush(); const h=l.match(/^(#{2,3})\s+(.+)/);result.push(h?'<h'+h[1].length+'>'+inline(h[2])+'</h'+h[1].length+'>':'<p>'+inline(l)+'</p>');
  }flush();return result.join('\n');
}
export function clean(s,max=500){return typeof s==='string'?s.replace(/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,max):'';}
const langFields=['title','excerpt','body','seoTitle','metaDescription','alt'];
export function normalize(raw={}) {
  const d={slug:clean(raw.slug,100),category:clean(raw.category,40),type:raw.type==='news'?'news':'guide',keyword:clean(raw.keyword,160),tags:clean(raw.tags,400),imageKind:clean(raw.imageKind,20),credit:clean(raw.credit,200),licence:clean(raw.licence,100),sourceUrl:clean(raw.sourceUrl,1000),licenceUrl:clean(raw.licenceUrl,1000),image:typeof raw.image==='string'?raw.image:'',approval:raw.approval===true,translationReviewed:raw.translationReviewed===true,sourceVerified:raw.sourceVerified===true,scheduledAt:clean(raw.scheduledAt,40)};
  for(const lang of ['en','hi']){d[lang]={};for(const f of langFields)d[lang][f]=f==='body'&&typeof raw[lang]?.[f]==='string'?raw[lang][f].replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,45000):clean(raw[lang]?.[f],f==='excerpt'?600:300);}
  d.faqs=Array.isArray(raw.faqs)?raw.faqs.slice(0,15).map(f=>({q:clean(f?.q,300),a:clean(f?.a,1500),qHi:clean(f?.qHi,300),aHi:clean(f?.aHi,1500)})).filter(f=>f.q||f.a||f.qHi||f.aHi):[];
  return d;
}
export function check(raw,existing=[]) {
  const d=normalize(raw), results=[];
  const add=(label,ok,required=true)=>results.push({label,ok:!!ok,required});
  add('Valid, unique article slug',/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug)&&!existing.some(p=>p.slug===d.slug));
  add('Existing article categories',CATEGORIES.includes(d.category));
  add('English title, summary and article',d.en.title&&d.en.excerpt&&d.en.body);
  add('Hindi title, summary and article',d.hi.title&&d.hi.excerpt&&d.hi.body&&/[\u0900-\u097f]/.test(d.hi.body));
  add('SEO title (maximum 70 characters)',d.en.seoTitle&&d.en.seoTitle.length<=70);
  add('Meta description (120–165 characters)',d.en.metaDescription.length>=120&&d.en.metaDescription.length<=165);
  add('Hindi SEO title and description',d.hi.seoTitle&&d.hi.metaDescription);
  add('Descriptive image alt text in both languages',d.en.alt&&d.hi.alt);
  add('Optimized WebP image (max 150 KB)',/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(d.image)&&d.image.length<=200025);
  add('Image rights declaration', ['original','ai','licensed'].includes(d.imageKind) && (d.imageKind!=='licensed'||(d.credit&&d.licence&&d.sourceUrl.startsWith('https://')&&d.licenceUrl.startsWith('https://')&&validUrl(d.sourceUrl)&&validUrl(d.licenceUrl))));
  add('Verified source link in both languages', [d.en.body,d.hi.body].every(x=>[...x.matchAll(linkPattern)].some(m=>m[2].startsWith('https://')&&validUrl(m[2]))));
  add('All article links use HTTPS or internal paths',[d.en.body,d.hi.body].every(x=>[...x.matchAll(linkPattern)].every(m=>validUrl(m[2]))));
  add('Bilingual FAQ pairs are complete',d.faqs.every(f=>f.q&&f.a&&f.qHi&&f.aHi));
  add('Headline is not identical to an existing one',!existing.some(p=>p.title?.en?.trim().toLowerCase()===d.en.title.toLowerCase()));
  add('Focus keyword provided',d.keyword,false);
  add('Descriptive section headings',/^## /m.test(d.en.body)&&/^## /m.test(d.hi.body),false);
  add('Relevant internal article or calculator link',[...d.en.body.matchAll(linkPattern)].some(m=>m[2].startsWith('/')||m[2].startsWith(SITE+'/')),false);
  add('Editorial, fact and translation review',d.approval&&d.sourceVerified&&d.translationReviewed);
  return {d,results,ready:results.every(r=>r.ok||!r.required),score:Math.round(100*results.filter(r=>r.ok).length/results.length)};
}
export function makePost(d,id,now=new Date()){
  const time=now.toISOString(),date=new Date(now.getTime()+19800000).toISOString().slice(0,10);
  const faqHi=d.faqs.length?'\n<h2>अक्सर पूछे जाने वाले प्रश्न</h2>'+d.faqs.map(f=>'<h3>'+esc(f.qHi)+'</h3><p>'+esc(f.aHi)+'</p>').join(''):'';
  return {slug:d.slug,date,updated:date,publishedAt:time,modifiedAt:time,category:d.category,labels:[...new Set([d.category,...d.tags.split(',').map(s=>s.trim()).filter(Boolean)])],readTime:Math.max(1,Math.ceil(d.en.body.split(/\s+/).length/200))+' min read',isNews:d.type==='news',thumb:'/assets/thumbs/'+d.slug+'.webp',thumbAlt:d.en.alt,thumbAltHi:d.hi.alt,thumbIsAiGenerated:d.imageKind==='ai',thumbIsLicensedPhoto:d.imageKind==='licensed',...(d.imageKind==='licensed'?{thumbCredit:d.credit,thumbLicense:d.licence,thumbSourceUrl:d.sourceUrl,thumbLicenseUrl:d.licenceUrl}:{}),seoTitle:d.en.seoTitle,metaDescription:d.en.metaDescription,seoTitleHi:d.hi.seoTitle,metaDescriptionHi:d.hi.metaDescription,primaryKeyword:d.keyword,keywords:d.tags.split(',').map(s=>s.trim()).filter(Boolean),title:{en:d.en.title,hi:d.hi.title},excerpt:{en:d.en.excerpt,hi:d.hi.excerpt},body:{en:renderBody(d.en.body)+'<span data-admin-request="'+esc(id)+'" hidden></span>',hi:renderBody(d.hi.body)+faqHi},faqs:d.faqs.map(({q,a})=>({q,a})),editorialApproved:true,adminRequestId:id};
}
