(function () {
  var dict = {
    en: {
      edition: 'English & Hindi',
      tagline: 'FAST. VERIFIED. FEARLESS NEWS.',
      nav_home: 'Home', nav_india: 'India', nav_news: 'News',
      nav_fin: 'Business & Finance', nav_fin_short: 'Finance',
      nav_tech: 'Tech', nav_jobs: 'Jobs', nav_sch: 'Schemes', nav_calc: 'Calculators',
      nav_sports: 'Sports', nav_ent: 'Entertainment',
      search_ph: 'Search news, jobs...', go_btn: 'Go',
      lang_title: 'Language', footer_info: 'Trust & Legal', footer_sections: 'Sections',
      ticker_badge: 'Breaking / Latest',
      top_headlines: 'Top Headlines', more_link: 'More →', all_link: 'All',
      home_calc_title: 'Popular Financial Calculators',
      side_calc_title: 'Popular Calculators', side_jobs_title: 'Jobs & Schemes Desk', side_cat_title: 'Browse Sections',
      side_about_title: 'About IndiDesk',
      side_about_text: 'IndiDesk.in delivers fast, verified, fearless news alongside practical finance guides, job alerts, govt scheme explainers, and 109 free calculators in English and Hindi.',
      c_emi: 'EMI', c_sip: 'SIP', c_tax: 'Tax 26-27', c_gst: 'GST', c_fd: 'FD / RD', c_sal: 'Salary',
      rail_jobs_title: 'Jobs & Government Schemes Desk',
      band_news: 'India & News', band_fin: 'Business & Finance',
      band_jobs: 'Job Vacancies', band_sch: 'Govt Schemes',
      infocus_lbl: 'In Focus:',
      latest_updates: 'Latest Updates', updated_daily: 'Updated regularly',
      about_us: 'About Us', contact_us: 'Contact Us', editorial_pol: 'Editorial Policy',
      corrections_pol: 'Corrections Policy', advertise_us: 'Advertise With Us',
      privacy: 'Privacy Policy', disclaimer: 'Disclaimer', terms: 'Terms & Conditions',
      read_more: 'Read →', by_team: 'By IndiDesk Editorial', share_lbl: 'Share:',
      copy_link: 'Copy Link', copied: 'Copied!', related_title: 'Related Updates',
      verify_note: 'Always verify final job, exam, tax, and scheme details on official .gov.in portals before applying or making financial decisions.',
      calc_emi: 'EMI Loan Calculator', calc_sip: 'SIP Return Calculator',
      calc_tax: 'Income Tax FY 26-27', calc_gst: 'GST Calculator',
      calc_ppf: 'PPF Calculator', calc_sal: 'In-Hand Salary Calculator',
      qd_title: 'Quick Desk — Everyday India Utilities',
      qd_gold: 'Finance & Tax Guides', qd_tax: 'Income Tax FY 26-27', qd_ppf: 'PPF Calculator (7.1%)',
      qd_ssy: 'SSY Calculator (8.2%)', qd_scss: 'SCSS Calculator (8.2%)', qd_nsc: 'NSC Calculator (7.7%)',
      qd_kvp: 'KVP Calculator (7.5%)', qd_hra: 'HRA Calculator', qd_grat: 'Gratuity Calculator',
      qd_emi: 'Home Loan EMI', qd_jobs: 'Official Job Portals Hub', qd_pmk: 'PM-KISAN Guide',
      footer_desc: 'Fast. Verified. Fearless News. Independent Indian portal for news, business & finance, tech, verified job portals, government schemes, and 109 free financial calculators.',
      rights: 'All rights reserved.',
      verify_short: 'Not a government website · Always verify deadlines on official .gov.in portals.'
    },
    hi: {
      edition: 'अंग्रेज़ी और हिंदी',
      tagline: 'तेज़। सत्यापित। निष्पक्ष ख़बरें।',
      nav_home: 'होम', nav_india: 'भारत', nav_news: 'ख़बरें',
      nav_fin: 'बिज़नेस व फ़ाइनेंस', nav_fin_short: 'फ़ाइनेंस',
      nav_tech: 'टेक', nav_jobs: 'नौकरियाँ', nav_sch: 'योजनाएँ', nav_calc: 'कैलकुलेटर',
      nav_sports: 'खेल', nav_ent: 'मनोरंजन',
      search_ph: 'ख़बरें, नौकरी खोजें...', go_btn: 'खोजें',
      lang_title: 'भाषा चुनें', footer_info: 'विश्वसनीयता व नीतियाँ', footer_sections: 'विभाग',
      ticker_badge: 'ब्रेकिंग / ताज़ा',
      top_headlines: 'प्रमुख ख़बरें', more_link: 'और देखें →', all_link: 'सभी',
      home_calc_title: 'लोकप्रिय वित्तीय कैलकुलेटर',
      side_calc_title: 'लोकप्रिय कैलकुलेटर', side_jobs_title: 'नौकरी और योजना डेस्क', side_cat_title: 'विभाग देखें',
      side_about_title: 'IndiDesk के बारे में',
      side_about_text: 'IndiDesk.in अंग्रेज़ी और हिंदी में तेज़, सत्यापित व निष्पक्ष ख़बरें, फ़ाइनेंस गाइड, नौकरी अलर्ट, सरकारी योजनाएँ और 109 मुफ़्त कैलकुलेटर देता है।',
      c_emi: 'EMI', c_sip: 'SIP', c_tax: 'टैक्स 26-27', c_gst: 'GST', c_fd: 'FD / RD', c_sal: 'सैलरी',
      rail_jobs_title: 'नौकरी और सरकारी योजना डेस्क',
      band_news: 'भारत और ख़बरें', band_fin: 'बिज़नेस व फ़ाइनेंस',
      band_jobs: 'नई नौकरियाँ', band_sch: 'सरकारी योजनाएँ',
      infocus_lbl: 'चर्चा में:',
      latest_updates: 'ताज़ा अपडेट', updated_daily: 'नियमित अपडेट',
      about_us: 'हमारे बारे में', contact_us: 'संपर्क करें', editorial_pol: 'संपादकीय नीति',
      corrections_pol: 'सुधार नीति', advertise_us: 'विज्ञापन दें',
      privacy: 'प्राइवेसी पॉलिसी', disclaimer: 'अस्वीकरण (Disclaimer)', terms: 'नियम एवं शर्तें',
      read_more: 'पढ़ें →', by_team: 'IndiDesk संपादकीय टीम', share_lbl: 'शेयर करें:',
      copy_link: 'लिंक कॉपी करें', copied: 'कॉपी हो गया!', related_title: 'संबंधित ख़बरें',
      verify_note: 'आवेदन या आर्थिक निर्णय लेने से पहले अंतिम तिथि व नियम हमेशा आधिकारिक .gov.in वेबसाइट पर जाँचें।',
      calc_emi: 'EMI लोन कैलकुलेटर', calc_sip: 'SIP रिटर्न कैलकुलेटर',
      calc_tax: 'इनकम टैक्स FY 26-27', calc_gst: 'GST कैलकुलेटर',
      calc_ppf: 'PPF कैलकुलेटर', calc_sal: 'इन-हैंड सैलरी कैलकुलेटर',
      qd_title: 'क्विक डेस्क — रोज़मर्रा के उपयोगी लिंक',
      qd_gold: 'फ़ाइनेंस और टैक्स गाइड', qd_tax: 'इनकम टैक्स FY 26-27', qd_ppf: 'PPF कैलकुलेटर (7.1%)',
      qd_ssy: 'SSY कैलकुलेटर (8.2%)', qd_scss: 'SCSS कैलकुलेटर (8.2%)', qd_nsc: 'NSC कैलकुलेटर (7.7%)',
      qd_kvp: 'KVP कैलकुलेटर (7.5%)', qd_hra: 'HRA कैलकुलेटर', qd_grat: 'ग्रेच्युटी कैलकुलेटर',
      qd_emi: 'होम लोन EMI', qd_jobs: 'आधिकारिक नौकरी पोर्टल हब', qd_pmk: 'पीएम-किसान गाइड',
      footer_desc: 'तेज़। सत्यापित। निष्पक्ष ख़बरें। भारत के समाचार, फ़ाइनेंस, टेक, नौकरियाँ, सरकारी योजनाएँ और 109 मुफ़्त कैलकुलेटर का स्वतंत्र मंच।',
      rights: 'सर्वाधिकार सुरक्षित।',
      verify_short: 'यह सरकारी वेबसाइट नहीं है · अंतिम तिथि आधिकारिक .gov.in वेबसाइट पर जाँचें।'
    }
  };

  var logoSvg = function (size, bg) {
    return '<svg aria-hidden="true" class="' + (size === 56 ? 'brand-emblem' : '') + '" height="' + size + '" width="' + size + '" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
      '<rect fill="#F97316" height="21.4" width="6" x="0" y="0"/>' +
      '<rect fill="#FFFFFF" height="21.2" width="6" x="0" y="21.4"/>' +
      '<rect fill="#15803D" height="21.4" width="6" x="0" y="42.6"/>' +
      '<rect fill="' + bg + '" height="64" width="58" x="6" y="0"/>' +
      '<path d="M25 14h20v6h-6v24h6v6H25v-6h6V20h-6v-6z" fill="#FFFFFF"/>' +
      '</svg>';
  };

  var headerMount = document.getElementById('site-header-mount');
  var footerMount = document.getElementById('site-footer-mount');
  var isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';

  if (headerMount) {
    headerMount.innerHTML =
      '<div class="utility-bar"><div class="container utility-inner">' +
        '<div class="utility-left"><span class="utility-date" id="id-live-date">India Edition</span><span class="utility-time" id="id-live-time"></span><span class="utility-meta" data-i18n="edition">English &amp; Hindi</span></div>' +
        '<div class="utility-right"><a class="utility-email" href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>' +
          '<div class="lang-switcher" role="group" aria-label="Language switcher">' +
            '<button class="lang-btn active" data-lang-btn="en" type="button">EN</button>' +
            '<button class="lang-btn" data-lang-btn="hi" type="button">हिंदी</button>' +
          '</div>' +
        '</div>' +
      '</div></div>' +
      '<header class="masthead"><div class="container masthead-inner">' +
        '<button class="mobile-menu-btn" id="id-menu-open" type="button" aria-label="Open menu"><svg fill="none" height="20" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 24 24" width="20"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/></svg></button>' +
        '<a class="brand-lockup" href="/">' + logoSvg(56, '#101D35') +
          '<div class="brand-wordmark-wrap">' +
            (isHome ? '<h1 class="brand-wordmark">Indi<span class="w-desk">Desk</span><span class="w-in">.in</span></h1>' : '<span class="brand-wordmark">Indi<span class="w-desk">Desk</span><span class="w-in">.in</span></span>') +
            '<span class="brand-rule"></span>' +
            '<span class="brand-tagline" data-i18n="tagline">FAST. VERIFIED. FEARLESS NEWS.</span>' +
          '</div>' +
        '</a>' +
        '<button class="mobile-search-btn" id="id-mob-search" type="button" aria-label="Search"><svg fill="none" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 24 24" width="18"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></button>' +
      '</div></header>' +
      '<div class="nav-bar"><div class="container nav-inner">' +
        '<nav class="primary-nav" aria-label="Primary navigation">' +
          '<a href="/" data-i18n="nav_home">Home</a>' +
          '<div class="nav-item"><a href="/category/?label=News"><span data-i18n="nav_news">News</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/category/?label=News">Latest News</a><a href="/category/?label=India">India &amp; National</a><a href="/article/">All Articles Archive</a></div></div>' +
          '<a href="/category/?label=Politics">Politics</a>' +
          '<a href="/category/?label=Finance">Business</a>' +
          '<div class="nav-item"><a href="/category/?label=Finance">Finance<span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/article/rbi-100-daily-compensation-failed-upi-payments/">RBI ₹100/Day UPI Rule</a><a href="/article/income-tax-fy-2026-27-new-vs-old-regime/">Income Tax FY 26-27</a><a href="/article/small-savings-rates-q3-fy-2026-27/">Small Savings Rates Q3</a><a href="/article/step-up-sip-vs-regular-sip-guide/">SIP &amp; Step-Up Guide</a><a href="/article/how-to-reduce-home-loan-interest-prepayment/">Home Loan Prepayment</a></div></div>' +
          '<div class="nav-item"><a href="/jobs/">Government Jobs<span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/jobs/">All Official Portals</a><a href="/jobs/#ssc">SSC Recruitment</a><a href="/jobs/#upsc">UPSC Recruitment</a><a href="/jobs/#railway">Railway (RRB) Jobs</a><a href="/jobs/#banking">Banking (IBPS / SBI)</a><a href="/jobs/#odisha">Odisha Govt Jobs</a></div></div>' +
          '<div class="nav-item"><a href="/category/?label=Govt%20Schemes">Government Schemes<span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/category/?label=Govt%20Schemes">All Schemes</a><a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/">PM-KISAN Guide</a><a href="/article/small-savings-rates-q3-fy-2026-27/">Small Savings Rates</a><a href="/article/india-public-digital-platforms-citizens/">myScheme &amp; UMANG</a><a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer">Scholarships (NSP) ↗</a></div></div>' +
          '<a href="/category/?label=Tech">Technology</a>' +
          '<div class="nav-item"><a href="/jobs/#admit-cards">Education<span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/jobs/#admit-cards">Admit Cards</a><a href="/jobs/#results">Exam Results &amp; Keys</a><a href="/jobs/#scholarships">Scholarships (NSP)</a><a href="/age-calculator/">Exam Age Calculator</a></div></div>' +
          '<div class="nav-item"><a href="/calculators/" class="nav-calc"><span data-i18n="nav_calc">Calculators</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/calculators/">All 109 Calculators</a><a href="/emi-calculator/">EMI Calculator</a><a href="/sip-calculator/">SIP Calculator</a><a href="/fd-calculator/">FD Calculator</a><a href="/rd-calculator/">RD Calculator</a><a href="/ppf-calculator/">PPF Calculator</a><a href="/income-tax-calculator/">Income Tax FY 26-27</a><a href="/in-hand-salary-calculator/">Salary Calculator</a><a href="/gst-calculator/">GST Calculator</a><a href="/compound-interest-calculator/">Compound Interest</a><a href="/inflation-calculator/">Inflation Calculator</a></div></div>' +
        '</nav>' +
        '<form action="/category/" class="nav-search" method="get" role="search">' +
          '<input data-i18n-placeholder="search_ph" name="q" placeholder="Search news, jobs..." type="search"/>' +
          '<button type="submit" aria-label="Search"><svg fill="none" height="15" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" viewBox="0 0 24 24" width="15"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></button>' +
        '</form>' +
      '</div></div>' +
      '<div class="ticker-bar" id="id-ticker-bar"><div class="container ticker-inner">' +
        '<span class="ticker-badge" data-i18n="ticker_badge">Breaking / Latest</span>' +
        '<div class="ticker-track"><a class="ticker-link" href="#" id="id-ticker-link"></a></div>' +
        '<div class="ticker-controls"><button class="ticker-btn" id="id-ticker-prev" type="button" aria-label="Previous">&#8249;</button><button class="ticker-btn" id="id-ticker-next" type="button" aria-label="Next">&#8250;</button></div>' +
      '</div></div>' +
      '<div class="drawer-backdrop" id="id-drawer-backdrop"></div>' +
      '<aside class="mobile-drawer" id="mobile-drawer" aria-hidden="true">' +
        '<div class="drawer-header"><span class="drawer-brand">Indi<span>Desk</span>.in</span><button class="drawer-close" id="id-menu-close" type="button" aria-label="Close"><svg fill="none" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 24 24" width="18"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg></button></div>' +
        '<div class="drawer-body">' +
          '<form action="/category/" class="drawer-search" method="get"><input data-i18n-placeholder="search_ph" id="drawer-search-input" name="q" placeholder="Search news, jobs..." type="search"/><button data-i18n="go_btn" type="submit">Go</button></form>' +
          '<nav class="drawer-nav">' +
            '<a href="/" data-i18n="nav_home">Home</a><a href="/category/?label=News" data-i18n="nav_news">News</a><a href="/category/?label=India" data-i18n="nav_india">India</a>' +
            '<a href="/category/?label=Politics">Politics &amp; Elections</a><a href="/category/?label=Finance">Business &amp; Finance</a><a href="/category/?label=Tech">Technology</a>' +
            '<a href="/jobs/">Government Jobs</a><a href="/category/?label=Govt%20Schemes">Government Schemes</a><a href="/jobs/#admit-cards">Education &amp; Results</a>' +
            '<a href="/calculators/" data-i18n="nav_calc">Calculators (109)</a><a href="/category/?label=Sports" data-i18n="nav_sports">Sports</a><a href="/category/?label=Entertainment" data-i18n="nav_ent">Entertainment</a>' +
          '</nav>' +
          '<div class="drawer-label" data-i18n="lang_title">Language</div>' +
          '<div class="drawer-lang-row"><button class="lang-btn active" data-lang-btn="en" type="button">English</button><button class="lang-btn" data-lang-btn="hi" type="button">हिंदी</button></div>' +
          '<div class="drawer-label" data-i18n="footer_info">Trust &amp; Legal</div>' +
          '<nav class="drawer-nav">' +
            '<a href="/about/" data-i18n="about_us">About Us</a><a href="/contact/" data-i18n="contact_us">Contact Us</a><a href="/editorial-policy/" data-i18n="editorial_pol">Editorial Policy</a>' +
            '<a href="/fact-checking-policy/">Fact-Checking Policy</a><a href="/corrections-policy/" data-i18n="corrections_pol">Corrections Policy</a><a href="/advertise/" data-i18n="advertise_us">Advertise With Us</a>' +
            '<a href="/privacy-policy/" data-i18n="privacy">Privacy Policy</a><a href="/disclaimer/" data-i18n="disclaimer">Disclaimer</a><a href="/terms/" data-i18n="terms">Terms &amp; Conditions</a>' +
          '</nav>' +
        '</div>' +
      '</aside>';
  }

  if (footerMount) {
    footerMount.innerHTML =
      '<section class="quick-desk-wrap"><div class="container"><div class="quick-desk-card">' +
        '<div class="col-head"><h2 data-i18n="qd_title">Quick Desk — Everyday India Utilities</h2></div>' +
        '<div class="quick-desk-grid">' +
          '<a href="/income-tax-calculator/" data-i18n="qd_tax">Income Tax FY 26-27</a>' +
          '<a href="/ppf-calculator/" data-i18n="qd_ppf">PPF Calculator (7.1%)</a>' +
          '<a href="/ssy-calculator/" data-i18n="qd_ssy">SSY Calculator (8.2%)</a>' +
          '<a href="/scss-calculator/" data-i18n="qd_scss">SCSS Calculator (8.2%)</a>' +
          '<a href="/nsc-calculator/" data-i18n="qd_nsc">NSC Calculator (7.7%)</a>' +
          '<a href="/compound-interest-calculator/">Compound Interest Calculator</a>' +
          '<a href="/inflation-calculator/">Inflation Calculator</a>' +
          '<a href="/hra-calculator/" data-i18n="qd_hra">HRA Calculator</a>' +
          '<a href="/gratuity-calculator/" data-i18n="qd_grat">Gratuity Calculator</a>' +
          '<a href="/home-loan-emi-calculator/" data-i18n="qd_emi">Home Loan EMI</a>' +
          '<a href="/jobs/" data-i18n="qd_jobs">Official Job Portals Hub</a>' +
          '<a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/" data-i18n="qd_pmk">PM-KISAN Guide</a>' +
        '</div>' +
      '</div></div></section>' +
      '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
        '<div><div class="footer-logo-row">' + logoSvg(36, '#192B4D') + '<span class="footer-logo-text">Indi<span>Desk</span>.in</span></div>' +
          '<p class="footer-desc" data-i18n="footer_desc">Fast. Verified. Fearless News. Indian News, Finance &amp; Information Portal with 109 free financial calculators in English and Hindi.</p>' +
          '<a class="footer-email" href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>' +
          '<div class="footer-social-row">' +
            '<a class="footer-pill" href="/feed.xml">RSS Feed</a>' +
            '<a class="footer-pill" href="/sitemap.xml">Sitemap</a>' +
            '<a class="footer-pill" href="/news-sitemap.xml">News Sitemap</a>' +
            '<a class="footer-pill" href="/jobs/">Jobs Hub</a>' +
          '</div>' +
        '</div>' +
        '<div class="footer-col"><h4 data-i18n="footer_sections">Sections</h4><ul class="footer-links">' +
          '<li><a href="/category/?label=India" data-i18n="nav_india">India</a></li><li><a href="/category/?label=News" data-i18n="nav_news">News</a></li>' +
          '<li><a href="/category/?label=Politics">Politics &amp; Elections</a></li><li><a href="/category/?label=Finance">Business &amp; Finance</a></li>' +
          '<li><a href="/category/?label=Tech">Technology</a></li><li><a href="/jobs/">Government Jobs</a></li>' +
          '<li><a href="/category/?label=Govt%20Schemes">Government Schemes</a></li><li><a href="/jobs/#admit-cards">Education &amp; Results</a></li>' +
          '<li><a href="/category/?label=Sports" data-i18n="nav_sports">Sports</a></li><li><a href="/category/?label=Entertainment" data-i18n="nav_ent">Entertainment</a></li>' +
        '</ul></div>' +
        '<div class="footer-col"><h4 data-i18n="nav_calc">Calculators</h4><ul class="footer-links">' +
          '<li><a href="/emi-calculator/" data-i18n="calc_emi">EMI Calculator</a></li><li><a href="/sip-calculator/" data-i18n="calc_sip">SIP Calculator</a></li>' +
          '<li><a href="/fd-calculator/">FD Calculator</a></li><li><a href="/rd-calculator/">RD Calculator</a></li>' +
          '<li><a href="/ppf-calculator/" data-i18n="calc_ppf">PPF Calculator</a></li><li><a href="/income-tax-calculator/" data-i18n="calc_tax">Income Tax FY 26-27</a></li>' +
          '<li><a href="/compound-interest-calculator/">Compound Interest</a></li><li><a href="/inflation-calculator/">Inflation Calculator</a></li>' +
        '</ul></div>' +
        '<div class="footer-col"><h4 data-i18n="footer_info">Trust &amp; Legal</h4><ul class="footer-links">' +
          '<li><a href="/about/" data-i18n="about_us">About Us</a></li><li><a href="/contact/" data-i18n="contact_us">Contact Us</a></li>' +
          '<li><a href="/editorial-policy/" data-i18n="editorial_pol">Editorial Policy</a></li><li><a href="/fact-checking-policy/">Fact-Checking Policy</a></li>' +
          '<li><a href="/corrections-policy/" data-i18n="corrections_pol">Corrections Policy</a></li><li><a href="/advertise/" data-i18n="advertise_us">Advertise With Us</a></li>' +
          '<li><a href="/privacy-policy/" data-i18n="privacy">Privacy Policy</a></li><li><a href="/disclaimer/" data-i18n="disclaimer">Disclaimer</a></li>' +
          '<li><a href="/terms/" data-i18n="terms">Terms &amp; Conditions</a></li>' +
        '</ul></div>' +
      '</div><div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' IndiDesk.in. <span data-i18n="rights">All rights reserved.</span></span><span data-i18n="verify_short">Not a government website · Always verify deadlines on official .gov.in portals.</span></div></div></footer>';
  }

  function catClass(cat) {
    if (cat === 'Finance') return 'c-fin';
    if (cat === 'Tech') return 'c-tech';
    if (cat === 'Jobs') return 'c-job';
    if (cat === 'Govt Schemes') return 'c-sch';
    return '';
  }

  function formatDate(dStr, lang) {
    try {
      return new Date(dStr + 'T00:00:00').toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return dStr; }
  }

  function formatLiveDate(lang) {
    var el = document.getElementById('id-live-date');
    var tEl = document.getElementById('id-live-time');
    var now = new Date();
    if (el) {
      try {
        el.textContent = now.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
      } catch (e) { el.textContent = 'India Edition'; }
    }
    if (tEl) {
      try {
        tEl.textContent = '· ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) + ' IST';
      } catch (e) { tEl.textContent = ''; }
    }
  }
  setInterval(function () { formatLiveDate(curLang); }, 60000);

  var postsCache = null;
  var curLang = 'en';
  try { curLang = localStorage.getItem('indidesk_lang') || 'en'; } catch (e) {}

  function applyLang(lang) {
    curLang = lang === 'hi' ? 'hi' : 'en';
    var t = dict[curLang];
    document.documentElement.setAttribute('data-indidesk-lang', curLang);
    document.documentElement.setAttribute('lang', curLang);
    try { localStorage.setItem('indidesk_lang', curLang); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var pk = el.getAttribute('data-i18n-placeholder');
      if (t[pk]) el.setAttribute('placeholder', t[pk]);
    });
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang-btn') === curLang);
    });
    formatLiveDate(curLang);
    if (postsCache) renderPostsUI(postsCache);
    try { window.dispatchEvent(new CustomEvent('indidesk:langchange', { detail: { lang: curLang } })); } catch (e) {}
  }

  var calcIndex = [
    { name: 'PPF Calculator (7.1%)', nameHi: 'PPF कैलकुलेटर (7.1%)', url: '/ppf-calculator/', kw: 'ppf public provident fund 80c savings post office' },
    { name: 'SIP Return Calculator', nameHi: 'SIP रिटर्न कैलकुलेटर', url: '/sip-calculator/', kw: 'sip mutual fund step up wealth crore return' },
    { name: 'EMI Loan Calculator', nameHi: 'EMI लोन कैलकुलेटर', url: '/emi-calculator/', kw: 'emi loan car personal interest monthly' },
    { name: 'Home Loan EMI Calculator', nameHi: 'होम लोन EMI कैलकुलेटर', url: '/home-loan-emi-calculator/', kw: 'home loan emi housing mortgage prepayment interest' },
    { name: 'Income Tax FY 2026-27 Calculator', nameHi: 'इनकम टैक्स FY 2026-27 कैलकुलेटर', url: '/income-tax-calculator/', kw: 'income tax slab new old regime itr 12.75' },
    { name: 'GST Calculator', nameHi: 'GST कैलकुलेटर', url: '/gst-calculator/', kw: 'gst tax cgst sgst invoice' },
    { name: 'FD Calculator', nameHi: 'FD कैलकुलेटर', url: '/fd-calculator/', kw: 'fd fixed deposit bank interest' },
    { name: 'RD Calculator', nameHi: 'RD कैलकुलेटर', url: '/rd-calculator/', kw: 'rd recurring deposit post office bank' },
    { name: 'SSY Calculator (8.2%)', nameHi: 'सुकन्या समृद्धि (SSY) कैलकुलेटर', url: '/ssy-calculator/', kw: 'ssy sukanya samriddhi girl child 8.2' },
    { name: 'SCSS Calculator (8.2%)', nameHi: 'SCSS कैलकुलेटर (8.2%)', url: '/scss-calculator/', kw: 'scss senior citizen savings scheme 8.2 retirement' },
    { name: 'NSC Calculator (7.7%)', nameHi: 'NSC कैलकुलेटर (7.7%)', url: '/nsc-calculator/', kw: 'nsc national savings certificate 7.7 post office' },
    { name: 'HRA Calculator', nameHi: 'HRA कैलकुलेटर', url: '/hra-calculator/', kw: 'hra house rent allowance exemption salary' },
    { name: 'Gratuity Calculator', nameHi: 'ग्रेच्युटी कैलकुलेटर', url: '/gratuity-calculator/', kw: 'gratuity salary retirement job' },
    { name: 'In-Hand Salary Calculator', nameHi: 'इन-हैंड सैलरी कैलकुलेटर', url: '/in-hand-salary-calculator/', kw: 'salary ctc in hand take home pay pf' },
    { name: 'Age Calculator', nameHi: 'आयु कैलकुलेटर', url: '/age-calculator/', kw: 'age dob exam eligibility ssc upsc railway' },
    { name: 'Compound Interest Calculator', nameHi: 'चक्रवृद्धि ब्याज कैलकुलेटर', url: '/compound-interest-calculator/', kw: 'compound interest ci yearly quarterly monthly' },
    { name: 'Inflation Calculator', nameHi: 'महंगाई (Inflation) कैलकुलेटर', url: '/inflation-calculator/', kw: 'inflation future cost price value purchasing power' },
    { name: 'Percentage Calculator', nameHi: 'प्रतिशत (Percentage) कैलकुलेटर', url: '/calculators/#percentage', kw: 'percentage percent marks discount' }
  ];

  function artUrl(slug) {
    return '/article/' + encodeURIComponent(slug) + '/';
  }

  function makeCard(p) {
    var cls = catClass(p.category);
    var thumb = p.thumb || '/assets/indidesk-og.jpg';
    var alt = p.thumbAlt || (p.title[curLang] + ' — IndiDesk.in');
    return '<article class="post-card">' +
      '<a class="post-card-thumb" href="' + artUrl(p.slug) + '"><img src="' + thumb + '" alt="' + alt.replace(/"/g, '&quot;') + '" width="640" height="360" loading="lazy" decoding="async"/></a>' +
      '<div class="post-card-bar ' + cls + '"></div>' +
      '<div class="post-card-body">' +
        '<div class="post-labels">' + p.labels.slice(0, 2).map(function (l) {
          return '<a class="label-tag ' + catClass(l) + '" href="/category/?label=' + encodeURIComponent(l) + '">' + l + '</a>';
        }).join('') + '</div>' +
        '<h3 class="post-card-title"><a href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a></h3>' +
        '<p class="post-card-snippet">' + p.excerpt[curLang] + '</p>' +
        '<div class="post-card-footer"><time>' + formatDate(p.date, curLang) + '</time><a class="read-more" href="' + artUrl(p.slug) + '">' + (curLang === 'hi' ? 'और पढ़ें →' : 'Read More →') + '</a></div>' +
      '</div></article>';
  }

  function renderTicker(posts) {
    var bar = document.getElementById('id-ticker-bar');
    var linkEl = document.getElementById('id-ticker-link');
    if (!bar || !linkEl || !posts.length) return;
    var idx = 0;
    function show(n) {
      idx = (n + posts.length) % posts.length;
      linkEl.textContent = posts[idx].title[curLang];
      linkEl.href = artUrl(posts[idx].slug);
    }
    show(0);
    bar.classList.add('active');
    if (!bar.dataset.bound) {
      bar.dataset.bound = '1';
      var timer = setInterval(function () { show(idx + 1); }, 4500);
      document.getElementById('id-ticker-prev').addEventListener('click', function () { clearInterval(timer); show(idx - 1); });
      document.getElementById('id-ticker-next').addEventListener('click', function () { clearInterval(timer); show(idx + 1); });
    }
  }

  function renderPostsUI(posts) {
    renderTicker(posts);

    var leadBox = document.getElementById('id-lead-container');
    if (leadBox && posts.length) {
      var first = posts[0];
      var fThumb = first.thumb || '/assets/indidesk-og.jpg';
      var fAlt = first.thumbAlt || (first.title[curLang] + ' — IndiDesk.in');
      leadBox.innerHTML =
        '<a class="lead-media-card" href="' + artUrl(first.slug) + '">' +
          '<div class="lead-media-wrap"><img src="' + fThumb + '" alt="' + fAlt.replace(/"/g, '&quot;') + '" width="640" height="360" decoding="async"/></div>' +
          '<div class="lead-media-body">' +
            '<div class="lead-media-kicker"><span class="lead-badge" style="margin:0;">' + first.category + '</span>' +
            '<span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">' + (curLang === 'hi' ? 'प्रमुख ख़बर' : 'Featured Story') + '</span></div>' +
            '<h2 class="lead-media-title">' + first.title[curLang] + '</h2>' +
            '<p class="lead-media-excerpt">' + first.excerpt[curLang] + '</p>' +
            '<div class="lead-media-meta"><span>' + formatDate(first.date, curLang) + ' · ' + first.readTime + '</span>' +
            '<span class="lead-media-cta">' + (curLang === 'hi' ? 'पूरी ख़बर पढ़ें →' : 'Read Full Story →') + '</span></div>' +
          '</div></a>';
    }

    var hlList = document.getElementById('id-top-headlines');
    if (hlList) {
      if (hlList.classList.contains('numbered-headlines')) {
        hlList.innerHTML = posts.slice(1, 6).map(function (p, idx) {
          var num = (idx + 1 < 10 ? '0' : '') + (idx + 1);
          return '<li><span class="hl-num">' + num + '</span>' +
            '<div class="hl-content">' +
              '<div class="hl-meta"><span class="hl-cat ' + catClass(p.category) + '">' + p.category + '</span>' +
              '<span>' + formatDate(p.date, curLang) + '</span><span>· ' + p.readTime + '</span></div>' +
              '<a class="hl-title" href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a>' +
            '</div></li>';
        }).join('');
      } else {
        hlList.innerHTML = posts.slice(1, 6).map(function (p) {
          return '<li><a href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a></li>';
        }).join('');
      }
    }

    function fillEdCard(id, label, colorCls, emptyMsg) {
      var box = document.getElementById(id);
      if (!box) return;
      var items = posts.filter(function (p) { return p.labels.indexOf(label) >= 0 || p.category === label; });
      if (!items.length) {
        box.innerHTML = '<p class="ed-mini-empty">' + emptyMsg + '</p>';
        return;
      }
      var feat = items[0];
      var ulCls = colorCls === 'blue' ? 'headline-list blue' : (colorCls === 'amber' ? 'headline-list amber' : (colorCls === 'teal' ? 'headline-list teal' : 'headline-list'));
      var rest = items.slice(1, 4).map(function (p) {
        return '<li><a href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a></li>';
      }).join('');
      box.innerHTML =
        '<a class="ed-feat-link" href="' + artUrl(feat.slug) + '">' +
          '<h4 class="ed-feat-title">' + feat.title[curLang] + '</h4>' +
          '<p class="ed-feat-excerpt">' + feat.excerpt[curLang] + '</p>' +
          '<span class="ed-feat-meta">' + formatDate(feat.date, curLang) + ' · ' + feat.readTime + '</span>' +
        '</a>' + (rest ? '<ul class="' + ulCls + '">' + rest + '</ul>' : '');
    }
    fillEdCard('ed-cat-india', 'India', 'crimson', 'Latest verified India reports will appear here as published.');
    fillEdCard('ed-cat-politics', 'Politics', 'politics', 'Verified election schedules, candidate lists, and political explainers appear here.');
    fillEdCard('ed-cat-finance', 'Finance', 'blue', 'RBI circulars, tax rules, SIP math, and personal finance guides appear here.');
    fillEdCard('ed-cat-tech', 'Tech', 'indigo', 'Digital safety, public tech platforms, and UPI explainers appear here.');

    var latestGrid = document.getElementById('id-latest-grid');
    if (latestGrid) latestGrid.innerHTML = (posts.length >= 11 ? posts.slice(5, 11) : posts.slice(0, 6)).map(makeCard).join('');

    var allArtGrid = document.getElementById('id-all-articles');
    if (allArtGrid) allArtGrid.innerHTML = posts.map(makeCard).join('');

    /* Category / Search Page */
    var catGrid = document.getElementById('id-cat-results');
    if (catGrid) {
      var params = new URLSearchParams(window.location.search);
      var lbl = params.get('label') || '';
      var q = (params.get('q') || '').trim().toLowerCase();
      var titleEl = document.getElementById('id-cat-heading');
      var filtered = posts.filter(function (p) {
        var okL = !lbl || p.labels.indexOf(lbl) >= 0 || p.category === lbl;
        var okQ = !q || (p.title.en + ' ' + p.title.hi + ' ' + p.excerpt.en + ' ' + p.excerpt.hi + ' ' + p.labels.join(' ')).toLowerCase().indexOf(q) >= 0;
        return okL && okQ;
      });
      var calcMatches = q ? calcIndex.filter(function (c) {
        return (c.name + ' ' + c.nameHi + ' ' + c.kw).toLowerCase().indexOf(q) >= 0;
      }) : [];
      if (titleEl) titleEl.textContent = q ? ('Search: ' + params.get('q')) : (lbl || dict[curLang].latest_updates);
      var calcCardsHtml = calcMatches.map(function (c) {
        return '<article class="post-card">' +
          '<div class="post-card-bar c-sch"></div>' +
          '<div class="post-card-body">' +
            '<div class="post-labels"><span class="label-tag c-sch">' + (curLang === 'hi' ? 'कैलकुलेटर' : 'Calculator') + '</span></div>' +
            '<h3 class="post-card-title"><a href="' + c.url + '">' + (curLang === 'hi' ? c.nameHi : c.name) + '</a></h3>' +
            '<p class="post-card-snippet">' + (curLang === 'hi' ? 'मुफ़्त ऑनलाइन भारतीय वित्तीय कैलकुलेटर — तुरंत सटीक गणना।' : 'Free browser-based Indian calculator with instant results.') + '</p>' +
            '<div class="post-card-footer"><span>' + (curLang === 'hi' ? 'टूल' : 'Tool') + '</span><a class="read-more" href="' + c.url + '">' + (curLang === 'hi' ? 'खोलें →' : 'Open →') + '</a></div>' +
          '</div></article>';
      }).join('');
      var combined = calcCardsHtml + filtered.map(makeCard).join('');
      var emptyHtml = (lbl === 'Sports' || lbl === 'Entertainment')
        ? '<div class="empty-state" style="grid-column:1/-1;"><h2>' + lbl + ' desk launching soon</h2><p>We only publish verified reporting — no unverified rumors or filler posts. Meanwhile, explore our latest verified India news, finance guides, job portals, and 109 free calculators.</p><div class="empty-actions"><a class="btn-primary" href="/">Back to Home</a><a class="btn-secondary" href="/jobs/">Jobs Portals Hub</a><a class="btn-secondary" href="/calculators/">109 Calculators</a></div></div>'
        : '<div class="empty-state" style="grid-column:1/-1;"><h2>No articles found</h2><p>Try another keyword or explore our 109 financial calculators.</p><div class="empty-actions"><a class="btn-primary" href="/calculators/">Open Calculators</a><a class="btn-secondary" href="/">Back Home</a></div></div>';
      catGrid.innerHTML = combined || emptyHtml;
    }

    /* Static / Dynamic Article Reader Page */
    var artRoot = document.getElementById('id-article-view');
    if (artRoot) {
      var ap = new URLSearchParams(window.location.search);
      var slug = artRoot.getAttribute('data-article-slug') || ap.get('slug') || '';
      var post = posts.find(function (p) { return p.slug === slug; }) || posts[0];
      document.title = post.title[curLang] + ' – IndiDesk.in';
      document.getElementById('id-art-bc-cat').textContent = post.category;
      document.getElementById('id-art-bc-cat').href = '/category/?label=' + encodeURIComponent(post.category);
      document.getElementById('id-art-bc-title').textContent = post.title[curLang];
      document.getElementById('id-art-labels').innerHTML = post.labels.map(function (l) {
        return '<a class="label-tag ' + catClass(l) + '" href="/category/?label=' + encodeURIComponent(l) + '">' + l + '</a>';
      }).join('');
      document.getElementById('id-art-title').textContent = post.title[curLang];
      var sfEl = document.getElementById('id-art-standfirst');
      if (sfEl) sfEl.textContent = post.excerpt[curLang];
      document.getElementById('id-art-date').textContent = formatDate(post.date, curLang);
      document.getElementById('id-art-read').textContent = post.readTime;
      var bodyEl = document.getElementById('id-art-body');
      var tocBox = artRoot.querySelector('.toc-box');
      if (!artRoot.dataset.origEn && bodyEl) {
        artRoot.dataset.origEn = bodyEl.innerHTML;
      }
      if (curLang === 'en' && artRoot.dataset.origEn && artRoot.getAttribute('data-article-slug')) {
        bodyEl.innerHTML = artRoot.dataset.origEn;
        if (tocBox) tocBox.style.display = '';
      } else {
        bodyEl.innerHTML = post.body[curLang];
        if (tocBox) tocBox.style.display = 'none';
      }

      var sUrl = encodeURIComponent(window.location.href);
      var sTitle = encodeURIComponent(post.title[curLang]);
      var wa = document.querySelector('[data-share="whatsapp"]');
      var tg = document.querySelector('[data-share="telegram"]');
      var tw = document.querySelector('[data-share="twitter"]');
      if (wa) wa.href = 'https://wa.me/?text=' + sTitle + '%20' + sUrl;
      if (tg) tg.href = 'https://t.me/share/url?url=' + sUrl + '&text=' + sTitle;
      if (tw) tw.href = 'https://twitter.com/intent/tweet?url=' + sUrl + '&text=' + sTitle;

      var relGrid = document.getElementById('id-related-grid');
      if (relGrid) {
        relGrid.innerHTML = posts.filter(function (x) { return x.slug !== post.slug; }).slice(0, 3).map(function (x) {
          return '<a class="related-item" href="' + artUrl(x.slug) + '">' + x.title[curLang] + '</a>';
        }).join('');
      }
    }
  }

  /* Bind lang buttons & drawer */
  document.addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lang-btn]');
    if (lb) applyLang(lb.getAttribute('data-lang-btn'));
  });
  var openBtn = document.getElementById('id-menu-open');
  var mobSearch = document.getElementById('id-mob-search');
  var closeBtn = document.getElementById('id-menu-close');
  var drawer = document.getElementById('mobile-drawer');
  var backdrop = document.getElementById('id-drawer-backdrop');
  function setDrawer(open, focusSearch) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && focusSearch) setTimeout(function () { var i = document.getElementById('drawer-search-input'); if (i) i.focus(); }, 200);
  }
  if (openBtn) openBtn.addEventListener('click', function () { setDrawer(true, false); });
  if (mobSearch) mobSearch.addEventListener('click', function () { setDrawer(true, true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false, false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false, false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false, false); });

  var copyBtn = document.getElementById('id-copy-link');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          copyBtn.textContent = dict[curLang].copied;
          setTimeout(function () { copyBtn.textContent = dict[curLang].copy_link; }, 1600);
        });
      }
    });
  }

  applyLang(curLang);

  fetch('/data/posts.json')
    .then(function (r) { return r.json(); })
    .then(function (data) { postsCache = data; renderPostsUI(data); })
    .catch(function () {});
})();
