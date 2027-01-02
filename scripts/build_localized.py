"""Render distinct Hindi HTML from the existing bilingual source. Never mutate posts.json."""
import copy
import html
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit
from lxml import html as lh, etree

SITE = "https://indidesk.in"
MARK = re.compile(r'<!-- locale-links:start -->.*?<!-- locale-links:end -->\n?', re.S)
HI_CATS = {'News':'ख़बरें','India':'भारत','Politics':'राजनीति','Finance':'वित्त','Tech':'प्रौद्योगिकी','Jobs':'सरकारी नौकरियाँ','Govt Schemes':'सरकारी योजनाएँ','Sports':'खेल','Entertainment':'मनोरंजन','Astro':'ज्योतिष','Health':'स्वास्थ्य','Calculators':'कैलकुलेटर'}
HI_CATS.update({'Calculators': 'कैलकुलेटर', 'Agriculture': 'कृषि', 'Banking': 'बैंकिंग', 'Business': 'व्यापार', 'Defence': 'रक्षा', 'Disaster Relief': 'आपदा राहत', 'Economy': 'अर्थव्यवस्था', 'Education': 'शिक्षा', 'Employment': 'रोज़गार', 'Exams': 'परीक्षाएँ', 'Fixed Deposit': 'सावधि जमा', 'Football': 'फुटबॉल', 'Government Assets': 'सरकारी संपत्तियाँ', 'Infrastructure': 'बुनियादी ढाँचा', 'International Relations': 'अंतरराष्ट्रीय संबंध', 'Insurance': 'बीमा', 'Medical Education': 'चिकित्सा शिक्षा', 'Parliament': 'संसद', 'Pension': 'पेंशन', 'Post Office': 'डाकघर', 'Railways': 'रेलवे', 'Recruitment': 'भर्ती', 'Results': 'परिणाम', 'Science': 'विज्ञान', 'Social Welfare': 'सामाजिक कल्याण', 'Space': 'अंतरिक्ष', 'Stock Market': 'शेयर बाज़ार', 'Tax': 'कर', 'Television': 'टेलीविज़न', 'Transport': 'परिवहन', 'Weather': 'मौसम', 'West Asia': 'पश्चिम एशिया', 'Women': 'महिलाएँ', 'World': 'विश्व', 'Bollywood': 'बॉलीवुड', 'Cinema': 'सिनेमा', 'Cricket': 'क्रिकेट', 'Gadgets': 'गैजेट', 'Smartphones': 'स्मार्टफ़ोन', 'Health': 'स्वास्थ्य', 'Water Conservation': 'जल संरक्षण', 'Water Resources': 'जल संसाधन', 'Finance': 'वित्त', 'Technology': 'प्रौद्योगिकी', 'Tech': 'प्रौद्योगिकी', 'Aadhaar': 'आधार', 'Odisha': 'ओडिशा', 'Maharashtra': 'महाराष्ट्र', 'Uttar Pradesh': 'उत्तर प्रदेश', 'Delhi': 'दिल्ली', 'Iran': 'ईरान', 'Karnataka': 'कर्नाटक', 'World Blitz Championship': 'विश्व ब्लिट्ज़ चैंपियनशिप', 'World Rapid Championship': 'विश्व रैपिड चैंपियनशिप'})

def hindi_date(value):
    names = ('जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर')
    try:
        year, month, day = value[:10].split('-')
        return f"{int(day)} {names[int(month)-1]} {year}"
    except (ValueError, IndexError, TypeError):
        return value

HUBS = {'':'भारत की ख़बरें, वित्त और उपयोगी जानकारी','article':'सभी लेख','news':'ताज़ा ख़बरें','india':'भारत की ख़बरें','politics':'राजनीति और चुनाव','finance':'वित्त और व्यापार','technology':'प्रौद्योगिकी','jobs':'सरकारी नौकरियाँ','government-schemes':'सरकारी योजनाएँ','sports':'खेल','entertainment':'मनोरंजन','astro':'ज्योतिष और राशिफल','health':'स्वास्थ्य और कल्याण'}
TRUST = ['about','author','editor','ownership','contact','editorial-policy','fact-checking-policy','corrections-policy','advertise','privacy-policy','disclaimer','terms']
ROOT_NAMES={'inflation-calculator':'मुद्रास्फीति कैलकुलेटर','inr-to-words':'रुपये से शब्द','words-to-inr':'शब्दों से रुपये','currency-converter':'मुद्रा कन्वर्टर'}
NAV = [('','होम'),('news','ख़बरें'),('india','भारत'),('finance','वित्त'),('jobs','नौकरियाँ'),('government-schemes','योजनाएँ'),('calculators','कैलकुलेटर'),('article','सभी लेख')]
def route(slug): return '/' + (slug.strip('/')+'/' if slug.strip('/') else '')
def hi_route(slug): return '/hi' + route(slug)
def load_tool_names(root):
    code = '''const l=require('./assets/calculator-legacy.js'),e=require('./assets/calculator-expansion.js');
console.log(JSON.stringify([...l.tools,...e.tools].map(t=>({href:t.pageHref||'/calculators/'+t.id+'/',en:t.en,hi:t.hi,descHi:t.descHi,cat:t.cat}))))'''
    return {x['href'].strip('/'):x for x in json.loads(subprocess.check_output(['node','-e',code],cwd=root,text=True))}
def locale_markup(slug, which):
    en=SITE+route(slug); hi=SITE+hi_route(slug)
    return ('<!-- locale-links:start -->\n'
            f'<link rel="alternate" hreflang="en-IN" href="{en}"/>\n'
            f'<link rel="alternate" hreflang="hi-IN" href="{hi}"/>\n'
            f'<link rel="alternate" hreflang="x-default" href="{en}"/>\n'
            '<!-- locale-links:end -->')
def set_alts(text, slug):
    text=MARK.sub('', text)
    return text.replace('</head>',locale_markup(slug,'en')+'\n</head>',1)
def write(path, text):
    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists() or path.read_text(encoding='utf-8')!=text:
        path.write_text(text,encoding='utf-8')
def read(path): return path.read_text(encoding='utf-8')
def serialize(doc): return '<!DOCTYPE html>\n'+lh.tostring(doc,encoding='unicode',method='html')+'\n'
def first(node, path):
    hits=node.xpath(path)
    return hits[0] if hits else None
def settext(el, value):
    if el is None:return
    for child in list(el):el.remove(child)
    el.text=value
def remove(el):
    if el.getparent() is not None:el.drop_tree()
def getdict(root):
    # The site uses a static JS object for chrome; extract only that literal.
    code="""const fs=require('fs'),vm=require('vm');const s=fs.readFileSync('assets/site.js','utf8');const start=s.indexOf('var dict = ')+11;const end=s.indexOf('\\n  };',start)+4;console.log(JSON.stringify(vm.runInNewContext('('+s.slice(start,end)+')').hi));"""
    return json.loads(subprocess.check_output(['node','-e',code],cwd=root,text=True))
def localized_links(doc, variants):
    for a in doc.xpath('//a[@href]'):
        href=a.get('href')
        u=urlsplit(href)
        if u.netloc and u.netloc not in ('indidesk.in','www.indidesk.in'):continue
        if u.scheme and u.scheme not in ('https','http'):continue
        if not u.path.startswith('/'):continue
        slug=u.path.strip('/')
        if slug in variants and not u.fragment and a.get('hreflang') is None:
            a.set('href',urlunsplit(('', '',hi_route(slug),u.query,u.fragment)))
def inject_switch(doc,slug,lang):
    # A link remains usable before scripts execute; header mount is replaced by site.js.
    main=first(doc,'//main')
    if main is None:return
    nav=lh.fragment_fromstring(f'<nav class="locale-page-switch" aria-label="Language"><a hreflang="en-IN" href="{route(slug)}">English</a> · <a hreflang="hi-IN" href="{hi_route(slug)}">हिंदी</a></nav>')
    main.insert(0,nav)
def localize_chrome(doc, translations):
    for el in doc.xpath('//*[@data-lang-block="en"] | //section[@lang="en-IN"]'):remove(el)
    for el in doc.xpath('//*[@data-lang-block="hi"]'):el.attrib.pop('data-lang-block',None)
    for el in doc.xpath('//*[@data-hi]'):settext(el,el.get('data-hi'))
    for el in doc.xpath('//*[@data-i18n]'):
        if el.get('data-i18n') in translations:settext(el,translations[el.get('data-i18n')])
    for el in doc.xpath('//*[@data-i18n-placeholder]'):
        if el.get('data-i18n-placeholder') in translations:el.set('placeholder',translations[el.get('data-i18n-placeholder')])
    doc.set('lang','hi-IN');doc.set('data-indidesk-lang','hi')
def metadata(doc,slug,title,desc,post=None):
    url=SITE+hi_route(slug)
    settext(first(doc,'//head/title'),title+' – IndiDesk.in')
    head=first(doc,'//head')
    for key,val in [('description',desc),('og:title',title),('og:description',desc),('og:url',url),('og:locale','hi_IN'),('twitter:title',title),('twitter:description',desc)]:
        k='property' if key.startswith('og:') else 'name'
        el=first(doc,f'//head/meta[@{k}="{key}"]')
        if el is None:el=etree.SubElement(head,'meta',{k:key})
        el.set('content',val)
    first(doc,'//head/link[@rel="canonical"]').set('href',url)
    for block in doc.xpath('//script[@type="application/ld+json"]'):
        d=json.loads(block.text or '{}')
        typ=d.get('@type')
        if typ=='FAQPage': # Existing FAQ JSON-LD is English, not a valid Hindi claim.
            remove(block);continue
        if typ in ('Article','NewsArticle'):
            d.update({'@id':url+'#article','headline':post['title']['hi'],'description':desc,'inLanguage':'hi-IN','wordCount':len(lh.fragment_fromstring(post['body']['hi'],create_parent=True).text_content().split()),'mainEntityOfPage':{'@type':'WebPage','@id':url}})
        elif typ=='BreadcrumbList':
            for it in d.get('itemListElement',[]):
                if it.get('position')==1:it.update(name='होम',item=SITE+'/hi/')
                elif it.get('item')==SITE+route(slug):it.update(name=title,item=url)
                elif it.get('name') in HI_CATS:it['name']=HI_CATS[it['name']]
        elif typ in ('WebApplication','CollectionPage','WebPage','AboutPage','ContactPage'):
            d.update(url=url,name=title,description=desc,inLanguage='hi-IN')
            if d.get('@id','').startswith(SITE+route(slug)):d['@id']=d['@id'].replace(SITE+route(slug),url,1)
        elif typ=='WebSite':d.update(name='IndiDesk.in',url=SITE+'/',inLanguage=['en-IN','hi-IN'])
        elif typ=='Organization' and d.get('@id')==SITE+'/#organization':d['name']='IndiDesk.in'
        block.text=json.dumps(d,ensure_ascii=False).replace('</','<\\/')
    # JSON-LD on articles retains truthful author, original timestamps and image.
def article_doc(en, p, posts_by_slug, translations, variants, builder):
    slug='article/'+p['slug'];doc=lh.document_fromstring(en)
    localize_chrome(doc,translations)
    title=p['title']['hi'];seo=p.get('seoTitleHi') or title;desc=p.get('metaDescriptionHi') or p['excerpt']['hi']
    metadata(doc,slug,seo,desc,p)
    for id,value in [('id-art-title',title),('id-art-bc-title',title),('id-art-bc-cat',HI_CATS.get(p['category'],p['category'])),('id-art-standfirst',p['excerpt']['hi']),('id-art-read',re.sub('min read|mins read|minutes read','मिनट पढ़ें',p['readTime'],flags=re.I))]:
        settext(first(doc,f'//*[@id="{id}"]'),value)
    for id in ('id-art-date','id-art-updated'):
        el=first(doc,f'//*[@id="{id}"]')
        if el is not None and el.get('datetime'):settext(el,hindi_date(el.get('datetime')))
    body=first(doc,'//*[@id="id-art-body"]')
    newbody,toc=builder.add_toc_to_body(p['body']['hi'])
    # Preserve every source paragraph and link; never fabricate translations of English-only FAQs.
    newbody=builder.compact_reference_lists(newbody)
    for child in list(body):body.remove(child)
    body.text=None
    for child in lh.fragments_fromstring(newbody):
        if isinstance(child,str):body.text=(body.text or '')+child
        else:body.append(child)
    for el in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," toc-box ")]'):remove(el)
    if toc:
        box=lh.fragment_fromstring(toc)
        body.addprevious(box)
        for x in box.xpath('.//*[@data-i18n="toc_title"]'):settext(x,'इस लेख में')
    img=first(doc,'//figure[contains(@class,"article-hero-fig")]/img')
    if img is not None:img.set('alt',p.get('thumbAltHi') or title)
    for link in doc.xpath('//a[@data-slug] | //a[@data-pn-slug]'):
        x=posts_by_slug.get(link.get('data-slug') or link.get('data-pn-slug'))
        if x:settext(first(link,'.//*[contains(@class,"pn-title")]') if link.get('data-pn-slug') else link,x['title']['hi'])
    for link in doc.xpath('//*[@id="id-art-labels"]/a'):settext(link,HI_CATS.get(link.text_content(),link.text_content()))
    for link in doc.xpath('//a[@data-share]'):
        u=quote(SITE+hi_route(slug),safe='');t=quote(title,safe='')
        link.set('href',{'whatsapp':'https://wa.me/?text='+t+'%20'+u,'telegram':'https://t.me/share/url?url='+u+'&text='+t,'twitter':'https://twitter.com/intent/tweet?url='+u+'&text='+t}[link.get('data-share')])
    localized_links(doc,variants);inject_switch(doc,slug,'hi')
    return serialize(doc)
def simple_hub(slug,title,desc,posts,tools=None):
    links=''.join(f'<a href="{hi_route(s)}">{html.escape(t)}</a> · ' for s,t in NAV)
    cards=''.join(f'<article class="post-card"><div class="post-card-body"><h2 class="post-card-title"><a href="{hi_route("article/"+p["slug"])}">{html.escape(p["title"]["hi"])}</a></h2><p class="post-card-snippet">{html.escape(p["excerpt"]["hi"])}</p><time datetime="{p["date"]}">{hindi_date(p["date"])}</time></div></article>' for p in posts)
    if tools is not None:
        cards=''.join(f'<article class="post-card"><div class="post-card-body"><h2 class="post-card-title"><a href="{hi_route(s)}">{html.escape(t["hi"])}</a></h2><p>{html.escape(t.get("descHi") or "")}</p></div></article>' for s,t in tools.items())
    official=''
    if slug=='jobs':
        official='<h2>आधिकारिक भर्ती वेबसाइटें</h2><ul><li><a href="https://ssc.gov.in/">SSC</a></li><li><a href="https://upsc.gov.in/">UPSC</a></li><li><a href="https://www.rrbapply.gov.in/">रेलवे भर्ती</a></li><li><a href="https://www.ibps.in/">IBPS</a></li><li><a href="/jobs/">अन्य आधिकारिक नौकरी पोर्टल (English)</a></li></ul>'
    if slug=='astro': official='<p><a href="/astro/">जन्म कुंडली, पंचांग और संबंधित ज्योतिष उपकरण (English)</a></p>'
    if slug=='health': official='<p><a href="/health/">स्वास्थ्य के गणना उपकरण (English)</a></p>'
    ld={'@context':'https://schema.org','@type':'CollectionPage','name':title,'description':desc,'url':SITE+hi_route(slug),'inLanguage':'hi-IN','isPartOf':{'@id':SITE+'/#website'}}
    if not slug:ld={'@context':'https://schema.org','@type':'WebSite','@id':SITE+'/#website','name':'IndiDesk.in','url':SITE+'/','inLanguage':['en-IN','hi-IN'],'publisher':{'@type':'Organization','@id':SITE+'/#organization','name':'IndiDesk.in','url':SITE+'/','logo':SITE+'/assets/indidesk-og.jpg'}}
    return f'''<!DOCTYPE html>
<html lang="hi-IN" data-indidesk-lang="hi"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{html.escape(title)} – IndiDesk.in</title><meta name="description" content="{html.escape(desc)}"/><meta name="robots" content="index,follow,max-image-preview:large"/>
<link rel="canonical" href="{SITE+hi_route(slug)}"/>{locale_markup(slug,'hi')}
<meta property="og:type" content="website"/><meta property="og:title" content="{html.escape(title)}"/><meta property="og:description" content="{html.escape(desc)}"/><meta property="og:url" content="{SITE+hi_route(slug)}"/><meta property="og:image" content="{SITE}/assets/indidesk-og.jpg"/><meta property="og:locale" content="hi_IN"/>
<link rel="icon" href="/favicon.ico"/><link rel="stylesheet" href="/assets/styles.css"/><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script></head>
<body><div id="site-header-mount"></div><main class="page-shell"><div class="container"><nav class="locale-page-switch" aria-label="Language"><a hreflang="en-IN" href="{route(slug)}">English</a> · <a href="{hi_route(slug)}" hreflang="hi-IN">हिंदी</a></nav><nav class="breadcrumb">{links}</nav><h1 class="article-title">{html.escape(title)}</h1><p>{html.escape(desc)}</p>{official}<div class="posts-grid">{cards}</div></div></main><div id="site-footer-mount"></div><script src="/assets/site.js"></script></body></html>
'''
def calculator_doc(en,slug,tool,translations,variants):
    doc=lh.document_fromstring(en)
    localize_chrome(doc,translations)
    title=tool['hi'];desc=tool.get('descHi') or (title+' — सूत्र, गणना के उदाहरण और उपयोगी जानकारी।')
    metadata(doc,slug,title,desc)
    settext(first(doc,'//h1'),title)
    main=first(doc,'//main')
    for el in doc.xpath('//noscript'):settext(first(el,'.//p'),'अपने मानों से गणना करने के लिए JavaScript चालू करें। नीचे उदाहरण उपलब्ध है।')
    # Root tools have a complete translated guide alongside an older English-only intro.
    body=first(doc,'//div[contains(concat(" ",normalize-space(@class)," ")," article-body ")]')
    mount=first(doc,'//*[@id="seo-calc-mount"]')
    if body is not None and mount is not None:
        guide=first(body,'.//*[@data-calculator-guide]')
        share=first(body,'.//*[@data-calculator-share]')
        rel=first(body,'.//*[contains(@class,"seo-rel-grid")]')
        keep=[x for x in [mount,share,guide,rel] if x is not None]
        for child in list(body):
            if child not in keep:body.remove(child)
        body.text=None
        if rel is not None:
            for a in rel.xpath('.//a'):
                target=a.get('href','').strip('/')
                if target in variants and target in TOOL_NAMES:settext(a,TOOL_NAMES[target]['hi']+' →')
        body.append(lh.fragment_fromstring('<p><a href="/hi/calculators/">सभी कैलकुलेटर देखें</a></p>'))
    for a in doc.xpath('//a[@href="/calculators/"]'):settext(a,'सभी कैलकुलेटर')
    for share in doc.xpath('//*[@data-calculator-share]//a[contains(@href,"wa.me")]'):share.set('href','https://wa.me/?text='+quote(SITE+hi_route(slug),safe=''))
    localized_links(doc,variants);inject_switch(doc,slug,'hi');return serialize(doc)
TOOL_NAMES={}
def build(root,posts,calc_slugs,builder):
    global TOOL_NAMES
    root=Path(root);translations=getdict(root)
    names=load_tool_names(root)
    for slug,hi in ROOT_NAMES.items():names.setdefault(slug,{'hi':hi,'descHi':hi+' — उदाहरण के साथ गणना करें।'})
    TOOL_NAMES={s:names[s] for s in calc_slugs if s in names}
    if len(TOOL_NAMES)!=len(calc_slugs):raise ValueError('Calculator registry mismatch: '+str(set(calc_slugs)-set(TOOL_NAMES)))
    byslug={p['slug']:p for p in posts}
    article_pairs={'article/'+p['slug'] for p in posts if p.get('body',{}).get('hi','').strip() and p.get('title',{}).get('hi')}
    # Do not advertise unavailable translations. Trust pages already contain substantive Hindi blocks.
    trusts={s for s in TRUST if 'data-lang-block="hi"' in read(root/s/'index.html')}
    hubs={s for s in HUBS if s in ('','article','jobs') or builder.category_posts(posts,next((k for k,v in builder.CATEGORY_PAGES.items() if v[0]==s),''))}
    variants=article_pairs|trusts|hubs|set(TOOL_NAMES)|{'calculators'}
    # Write English annotations to the source-generated page; only localized copies are transformed.
    for slug in sorted(variants):
        p=root/slug/'index.html';en=read(p);write(p,set_alts(en,slug))
        en=read(p)
        if slug in article_pairs:
            hi=article_doc(en,byslug[slug.split('/')[-1]],byslug,translations,variants,builder)
        elif slug in TOOL_NAMES:
            hi=calculator_doc(en,slug,TOOL_NAMES[slug],translations,variants)
        elif slug=='calculators':
            doc=lh.document_fromstring(en);localize_chrome(doc,translations)
            title=f'कैलकुलेटर और कन्वर्टर ({len(calc_slugs)} मुफ़्त टूल)'
            metadata(doc,slug,title,f'{len(calc_slugs)} मुफ़्त कैलकुलेटर और कन्वर्टर। सूत्र, उदाहरण और गणना हिंदी में देखें।')
            settext(first(doc,'//h1'),title)
            for a in doc.xpath('//a[contains(@class,"ich-tool-btn")]'):
                t=TOOL_NAMES.get(urlsplit(a.get('href','')).path.strip('/'))
                if t:settext(a,t['hi'])
            for key,text in {'ich-heading':'IndiDesk.in कैलकुलेटर हब','ich-badge':f'17 श्रेणियाँ · {len(calc_slugs)} टूल','ich-page-title':title,'ich-quick-forward':'रुपये से शब्द','ich-quick-reverse':'शब्दों से रुपये','ich-quick-fx':'मुद्रा कन्वर्टर'}.items():
                settext(first(doc,f'//*[@id="{key}"]'),text)
            localized_links(doc,variants);inject_switch(doc,slug,'hi');hi=serialize(doc)
        elif slug in hubs:
            title=HUBS[slug];matching=posts
            if slug=='':
                lead, headlines, _=builder.editorial_selection(posts)
                if lead:
                    priority=[lead]+headlines
                    used={p['slug'] for p in priority}
                    matching=priority+[p for p in posts if p['slug'] not in used]
            if slug not in ('','article'):
                label='Jobs' if slug=='jobs' else next(k for k,v in builder.CATEGORY_PAGES.items() if v[0]==slug)
                matching=builder.category_posts(posts,label)
            hi=simple_hub(slug,title,title+' — IndiDesk.in की हिंदी में प्रकाशित जानकारी और संबंधित लेख।',matching[:40] if slug=='' else matching)
        else:
            doc=lh.document_fromstring(en);localize_chrome(doc,translations)
            h1=first(doc,'//h1');title=h1.text_content().strip()
            desc=title+' — IndiDesk.in की हिंदी में आधिकारिक जानकारी।'
            metadata(doc,slug,title,desc);localized_links(doc,variants);inject_switch(doc,slug,'hi')
            hi=serialize(doc)
        write(root/'hi'/slug/'index.html',hi)
    write(root/'assets/locale-routes.json',json.dumps(sorted(variants),ensure_ascii=False,separators=(',',':'))+'\n')
    return variants
