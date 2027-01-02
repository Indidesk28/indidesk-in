(function () {
  /* Ensure HTTPS + apex domain so OneSignal Web Push & Service Worker always work */
  if (window.location.hostname === 'www.indidesk.in' || (window.location.protocol === 'http:' && window.location.hostname === 'indidesk.in')) {
    window.location.replace('https://indidesk.in' + window.location.pathname + window.location.search + window.location.hash);
    return;
  }

  var dict = {
    en: {
      edition: 'English & Hindi',
      tagline: 'FAST. VERIFIED. FEARLESS NEWS.',
      nav_home: 'Home', nav_india: 'India', nav_news: 'News',
      nav_politics: 'Politics', nav_politics_full: 'Politics & Elections',
      nav_business: 'Business',
      nav_fin: 'Business & Finance', nav_fin_short: 'Finance',
      nav_tech: 'Tech', nav_tech_full: 'Technology',
      nav_jobs: 'Jobs', nav_jobs_full: 'Government Jobs',
      nav_sch: 'Schemes', nav_sch_full: 'Government Schemes',
      nav_edu: 'Education', nav_edu_full: 'Education & Results',
      nav_calc: 'Calculators', nav_calc_109: 'Calculators',
      nav_sports: 'Sports', nav_ent: 'Entertainment',
      nav_astro: 'Astro', nav_astro_full: 'Astro & Rashifal',
      nav_health: 'Health', nav_health_full: 'Health & Wellness',
      nav_tools: 'Tools',
      /* Dropdown items */
      dd_latest_news: 'Latest News', dd_india_nat: 'India & National', dd_all_articles: 'All Articles Archive',
      dd_rbi_upi: 'RBI ₹100/Day UPI Rule', dd_inc_tax: 'Income Tax FY 26-27', dd_ssr_q3: 'Small Savings Rates (Jan–Mar 2027) ↗',
      dd_sip_stepup: 'SIP & Step-Up Guide', dd_hl_prepay: 'Home Loan Prepayment',
      dd_all_portals: 'All Official Portals', dd_ssc: 'SSC Recruitment', dd_upsc: 'UPSC Recruitment',
      dd_rrb: 'Railway (RRB) Jobs', dd_bank: 'Banking (IBPS / SBI)', dd_odisha: 'Odisha Govt Jobs',
      dd_all_schemes: 'All Schemes', dd_pmk: 'PM-KISAN Guide', dd_ssr: 'Small Savings Rates (Jan–Mar 2027) ↗',
      dd_myscheme: 'myScheme & UMANG', dd_nsp: 'Scholarships (NSP) ↗',
      dd_admit: 'Admit Cards', dd_results: 'Exam Results & Keys', dd_nsp_short: 'Scholarships (NSP)',
      dd_age: 'Exam Age Calculator',
      dd_all_109: 'All Calculators', dd_emi: 'EMI Calculator', dd_sip: 'SIP Calculator',
      dd_fd: 'FD Calculator', dd_rd: 'RD Calculator', dd_ppf: 'PPF Calculator',
      dd_sal: 'Salary Calculator', dd_gst: 'GST Calculator', dd_ci: 'Compound Interest',
      dd_inf: 'Inflation Calculator',
      search_ph: 'Search news, jobs...', go_btn: 'Go',
      lang_title: 'Language', footer_info: 'Trust & Legal', footer_sections: 'Sections',
      ticker_badge: 'Breaking / Latest',
      top_headlines: 'Top Headlines', more_link: 'More →', all_link: 'All', view_all: 'View All →',
      latest_news_guides: 'Latest News & Guides', all_articles_cta: 'All Articles →',
      home_calc_title: 'Financial Calculators', all_109_cta: 'All Calculator Tools →', calc_cta: 'Calculate →',
      open_jobs_hub: 'Open Jobs Hub →', latest_jobs_title: 'Latest Jobs & Recruitment Updates', news_desks_title: 'News Desks', full_archive_cta: 'Full Archive →',
      edu_section_title: 'Education, Results & Admit Cards', official_links_cta: 'Official Links →',
      desk_india: 'India & National News', desk_politics: 'Politics & Elections',
      desk_finance: 'Business & Finance', desk_tech: 'Technology',
      /* Homepage 10 calculator cards */
      hc_emi_n: 'EMI Calculator', hc_emi_s: 'Loan monthly EMI',
      hc_sip_n: 'SIP Calculator', hc_sip_s: 'Mutual fund wealth',
      hc_fd_n: 'FD Calculator', hc_fd_s: 'Bank fixed deposit',
      hc_rd_n: 'RD Calculator', hc_rd_s: 'Recurring deposit',
      hc_ppf_n: 'PPF Calculator', hc_ppf_s: 'Savings maturity estimate',
      hc_tax_n: 'Income Tax 26-27', hc_tax_s: 'New vs Old Regime',
      hc_sal_n: 'Salary Calculator', hc_sal_s: 'CTC to in-hand pay',
      hc_gst_n: 'GST Calculator', hc_gst_s: 'Add or remove GST',
      hc_ci_n: 'Compound Interest', hc_ci_s: 'Yearly / quarterly',
      hc_inf_n: 'Inflation Tool', hc_inf_s: 'Future cost impact',
      /* Homepage Jobs & Schemes cards */
      gj_ssc: 'SSC Recruitment (ssc.gov.in)', gj_upsc: 'UPSC Civil Services & NDA',
      gj_rrb: 'Railway Jobs (RRB Apply)', gj_bank: 'Banking (IBPS & SBI Careers)',
      gj_odisha: 'Odisha Govt Jobs (OPSC/OSSC/OSSSC)', gj_verify: 'How to Verify Job Notices Safely',
      gs_pmk: 'PM-KISAN Eligibility & e-KYC', gs_ssr: 'Small Savings Rates (Jan–Mar 2027) ↗',
      gs_myscheme: 'myScheme, UMANG & DigiLocker', gs_ssy: 'Sukanya Samriddhi (8.2%)',
      gs_scss: 'SCSS Senior Citizens (8.2%)', gs_nsc: 'NSC 5-Year Scheme (7.7%)',
      /* Homepage Education cards */
      edu_admit_t: 'Admit Cards & Hall Tickets',
      edu_admit_p: 'Download e-call letters only from official recruiting board websites (SSC, UPSC, RRB, OSSC, OSSSC) to stay safe from fake links.',
      edu_admit_cta: 'Check Official Admit Card Guide →',
      edu_res_t: 'Exam Results & Answer Keys',
      edu_res_p: "Verify merit lists, official cut-offs, and objection windows directly via the issuing commission's login portal.",
      edu_res_cta: 'View Results Checklist →',
      edu_sch_t: 'Scholarships (NSP OTR)',
      edu_sch_p: 'Central & State student scholarship applications require One-Time Registration (OTR) on the official National Scholarship Portal.',
      edu_sch_cta: 'Open scholarships.gov.in ↗',
      /* Sidebar & Quick Desk */
      side_calc_title: 'Popular Calculators', side_jobs_title: 'Jobs & Schemes Desk', side_cat_title: 'Browse Sections',
      side_job_portals: 'Official Recruitment Portals', side_job_odisha: 'Odisha Govt Job Portals',
      side_job_pmk: 'PM-KISAN Status & e-KYC', side_job_age: 'Exam Age Eligibility',
      side_about_title: 'About IndiDesk',
      side_about_text: 'IndiDesk.in delivers fast, verified, fearless news alongside practical finance guides, job alerts, govt scheme explainers, and free calculators in English and Hindi.',
      c_emi: 'EMI', c_sip: 'SIP', c_tax: 'Tax 26-27', c_gst: 'GST', c_fd: 'FD / RD', c_sal: 'Salary',
      rail_jobs_title: 'Jobs & Government Schemes Desk',
      band_news: 'India & News', band_fin: 'Business & Finance',
      band_jobs: 'Job Vacancies', band_sch: 'Govt Schemes',
      infocus_lbl: 'In Focus:',
      latest_updates: 'Latest Updates', updated_daily: 'Updated regularly',
      about_us: 'About Us', contact_us: 'Contact Us', editorial_pol: 'Editorial Policy',
      fact_pol: 'Fact-Checking Policy',
      author_profile: 'Team IndiDesk', editor_profile: 'Editor-in-Chief', ownership_disc: 'Ownership & Funding',
      side_trust_title: 'Editorial Standards',
      corrections_pol: 'Corrections Policy', advertise_us: 'Advertise With Us',
      privacy: 'Privacy Policy', disclaimer: 'Disclaimer', terms: 'Terms & Conditions',
      /* Article chrome */
      read_more: 'Read →', by_team: 'By Team IndiDesk',
      pub_lbl: 'Published:', upd_lbl: 'Updated:', toc_title: 'In This Article',
      author_desk_title: 'Team IndiDesk',
      author_desk_text: 'Independent, self-funded bilingual reporting & citizen guides overseen by Founder and Editor-in-Chief Mr. Nayak. Review our',
      author_flag_text: 'or flag a correction via',
      prev_story: '← Previous Story', next_story: 'Next Story →',
      browse_archive: 'Browse Archive', view_all_articles: 'View All Articles →',
      tools_hub: 'Tools Hub', open_109_calcs: 'Open Free Calculators →',
      share_lbl: 'Share:',
      copy_link: 'Copy Link', copied: 'Copied!', related_title: 'Related Updates',
      verify_note: 'Always verify final job, exam, tax, and scheme details on official .gov.in portals before applying or making financial decisions.',
      calc_emi: 'EMI Loan Calculator', calc_sip: 'SIP Return Calculator',
      calc_tax: 'Income Tax FY 26-27', calc_gst: 'GST Calculator',
      calc_ppf: 'PPF Calculator', calc_sal: 'In-Hand Salary Calculator',
      calc_fd: 'FD Calculator', calc_rd: 'RD Calculator',
      calc_ci: 'Compound Interest Calculator', calc_ci_short: 'Compound Interest',
      calc_inf: 'Inflation Calculator',
      qd_title: 'Quick Desk — Everyday India Utilities',
      qd_gold: 'Finance & Tax Guides', qd_tax: 'Income Tax FY 26-27', qd_ppf: 'PPF Calculator (7.1%)',
      qd_ssy: 'SSY Calculator (8.2%)', qd_scss: 'SCSS Calculator (8.2%)', qd_nsc: 'NSC Calculator (7.7%)',
      qd_kvp: 'KVP Calculator (7.5%)', qd_hra: 'HRA Calculator', qd_grat: 'Gratuity Calculator',
      qd_emi: 'Home Loan EMI', qd_jobs: 'Official Job Portals Hub', qd_pmk: 'PM-KISAN Guide',
      /* Footer pills */
      pill_jobs_hub: 'Jobs Hub',
      footer_desc: 'Fast. Verified. Fearless News. Your independent Indian source for news, finance guides, govt jobs, schemes, and free calculators.',
      rights: 'All rights reserved.',
      verify_short: 'Independent news & information portal — verify official notices and deadlines on government websites.'
    },
    hi: {
      edition: 'अंग्रेज़ी और हिंदी',
      tagline: 'तेज़। सत्यापित। निष्पक्ष ख़बरें।',
      nav_home: 'होम', nav_india: 'भारत', nav_news: 'ख़बरें',
      nav_politics: 'राजनीति', nav_politics_full: 'राजनीति और चुनाव',
      nav_business: 'बिज़नेस',
      nav_fin: 'बिज़नेस व फ़ाइनेंस', nav_fin_short: 'फ़ाइनेंस',
      nav_tech: 'टेक', nav_tech_full: 'टेक्नोलॉजी',
      nav_jobs: 'नौकरियाँ', nav_jobs_full: 'सरकारी नौकरियाँ',
      nav_sch: 'योजनाएँ', nav_sch_full: 'सरकारी योजनाएँ',
      nav_edu: 'शिक्षा', nav_edu_full: 'शिक्षा और परिणाम',
      nav_calc: 'कैलकुलेटर', nav_calc_109: 'कैलकुलेटर',
      nav_sports: 'खेल', nav_ent: 'मनोरंजन',
      nav_astro: 'ज्योतिष', nav_astro_full: 'ज्योतिष और राशिफल',
      nav_health: 'स्वास्थ्य', nav_health_full: 'स्वास्थ्य और कल्याण',
      nav_tools: 'टूल्स',
      /* Dropdown items */
      dd_latest_news: 'ताज़ा ख़बरें', dd_india_nat: 'भारत और राष्ट्रीय', dd_all_articles: 'सभी लेख संग्रह',
      dd_rbi_upi: 'RBI ₹100/दिन UPI नियम', dd_inc_tax: 'इनकम टैक्स FY 26-27', dd_ssr_q3: 'लघु बचत दरें (जनवरी–मार्च 2027) ↗',
      dd_sip_stepup: 'SIP और स्टेप-अप गाइड', dd_hl_prepay: 'होम लोन प्रीपेमेंट',
      dd_all_portals: 'सभी आधिकारिक पोर्टल', dd_ssc: 'SSC भर्ती', dd_upsc: 'UPSC भर्ती',
      dd_rrb: 'रेलवे (RRB) नौकरियाँ', dd_bank: 'बैंकिंग (IBPS / SBI)', dd_odisha: 'ओडिशा सरकारी नौकरियाँ',
      dd_all_schemes: 'सभी योजनाएँ', dd_pmk: 'पीएम-किसान गाइड', dd_ssr: 'लघु बचत दरें (जनवरी–मार्च 2027) ↗',
      dd_myscheme: 'myScheme और UMANG', dd_nsp: 'छात्रवृत्ति (NSP) ↗',
      dd_admit: 'एडमिट कार्ड', dd_results: 'परीक्षा परिणाम और उत्तर कुंजी', dd_nsp_short: 'छात्रवृत्ति (NSP)',
      dd_age: 'परीक्षा आयु कैलकुलेटर',
      dd_all_109: 'सभी कैलकुलेटर', dd_emi: 'EMI कैलकुलेटर', dd_sip: 'SIP कैलकुलेटर',
      dd_fd: 'FD कैलकुलेटर', dd_rd: 'RD कैलकुलेटर', dd_ppf: 'PPF कैलकुलेटर',
      dd_sal: 'सैलरी कैलकुलेटर', dd_gst: 'GST कैलकुलेटर', dd_ci: 'चक्रवृद्धि ब्याज',
      dd_inf: 'महंगाई कैलकुलेटर',
      search_ph: 'ख़बरें, नौकरी खोजें...', go_btn: 'खोजें',
      lang_title: 'भाषा चुनें', footer_info: 'विश्वसनीयता व नीतियाँ', footer_sections: 'विभाग',
      ticker_badge: 'ब्रेकिंग / ताज़ा',
      top_headlines: 'प्रमुख ख़बरें', more_link: 'और देखें →', all_link: 'सभी', view_all: 'सभी देखें →',
      latest_news_guides: 'ताज़ा ख़बरें और गाइड', all_articles_cta: 'सभी लेख →',
      home_calc_title: 'वित्तीय कैलकुलेटर', all_109_cta: 'सभी टूल →', calc_cta: 'गणना करें →',
      open_jobs_hub: 'नौकरी हब खोलें →', latest_jobs_title: 'ताज़ा नौकरी और भर्ती अपडेट', news_desks_title: 'न्यूज़ डेस्क', full_archive_cta: 'पूरा संग्रह →',
      edu_section_title: 'शिक्षा, परिणाम और एडमिट कार्ड', official_links_cta: 'आधिकारिक लिंक →',
      desk_india: 'भारत और राष्ट्रीय ख़बरें', desk_politics: 'राजनीति और चुनाव',
      desk_finance: 'बिज़नेस और फ़ाइनेंस', desk_tech: 'टेक्नोलॉजी',
      /* Homepage 10 calculator cards */
      hc_emi_n: 'EMI कैलकुलेटर', hc_emi_s: 'मासिक लोन किस्त',
      hc_sip_n: 'SIP कैलकुलेटर', hc_sip_s: 'म्यूचुअल फंड रिटर्न',
      hc_fd_n: 'FD कैलकुलेटर', hc_fd_s: 'बैंक फिक्स्ड डिपॉज़िट',
      hc_rd_n: 'RD कैलकुलेटर', hc_rd_s: 'आवर्ती जमा योजना',
      hc_ppf_n: 'PPF कैलकुलेटर', hc_ppf_s: 'बचत परिपक्वता बचत',
      hc_tax_n: 'इनकम टैक्स 26-27', hc_tax_s: 'नया बनाम पुराना स्लैब',
      hc_sal_n: 'सैलरी कैलकुलेटर', hc_sal_s: 'CTC से इन-हैंड वेतन',
      hc_gst_n: 'GST कैलकुलेटर', hc_gst_s: 'GST जोड़ें या हटाएँ',
      hc_ci_n: 'चक्रवृद्धि ब्याज', hc_ci_s: 'वार्षिक / त्रैमासिक',
      hc_inf_n: 'महंगाई कैलकुलेटर', hc_inf_s: 'भविष्य की कीमत का असर',
      /* Homepage Jobs & Schemes cards */
      gj_ssc: 'SSC भर्ती (ssc.gov.in)', gj_upsc: 'UPSC सिविल सेवा और NDA',
      gj_rrb: 'रेलवे नौकरियाँ (RRB Apply)', gj_bank: 'बैंकिंग (IBPS और SBI करियर)',
      gj_odisha: 'ओडिशा सरकारी नौकरियाँ (OPSC/OSSC/OSSSC)', gj_verify: 'सरकारी नौकरी सूचना की जाँच कैसे करें',
      gs_pmk: 'पीएम-किसान पात्रता और e-KYC', gs_ssr: 'लघु बचत दरें (जनवरी–मार्च 2027) ↗',
      gs_myscheme: 'myScheme, UMANG और DigiLocker', gs_ssy: 'सुकन्या समृद्धि (8.2%)',
      gs_scss: 'SCSS वरिष्ठ नागरिक (8.2%)', gs_nsc: 'NSC 5-वर्षीय योजना (7.7%)',
      /* Homepage Education cards */
      edu_admit_t: 'एडमिट कार्ड और हॉल टिकट',
      edu_admit_p: 'फ़र्ज़ी लिंक से बचने के लिए ई-कॉल लेटर हमेशा आधिकारिक भर्ती बोर्ड की वेबसाइट (SSC, UPSC, RRB, OSSC, OSSSC) से ही डाउनलोड करें।',
      edu_admit_cta: 'आधिकारिक एडमिट कार्ड गाइड देखें →',
      edu_res_t: 'परीक्षा परिणाम और उत्तर कुंजी',
      edu_res_p: 'मेरिट लिस्ट, आधिकारिक कट-ऑफ़ और आपत्ति की तारीख़ सीधे संबंधित आयोग के लॉगिन पोर्टल पर जाँचें।',
      edu_res_cta: 'परिणाम चेकलिस्ट देखें →',
      edu_sch_t: 'छात्रवृत्ति (NSP OTR)',
      edu_sch_p: 'केंद्र और राज्य छात्रवृत्ति आवेदनों के लिए आधिकारिक नेशनल स्कॉलरशिप पोर्टल (NSP) पर वन-टाइम रजिस्ट्रेशन (OTR) ज़रूरी है।',
      edu_sch_cta: 'scholarships.gov.in खोलें ↗',
      /* Sidebar & Quick Desk */
      side_calc_title: 'लोकप्रिय कैलकुलेटर', side_jobs_title: 'नौकरी और योजना डेस्क', side_cat_title: 'विभाग देखें',
      side_job_portals: 'आधिकारिक भर्ती पोर्टल', side_job_odisha: 'ओडिशा सरकारी नौकरी पोर्टल',
      side_job_pmk: 'पीएम-किसान स्थिति व e-KYC', side_job_age: 'परीक्षा आयु पात्रता',
      side_about_title: 'IndiDesk के बारे में',
      side_about_text: 'IndiDesk.in अंग्रेज़ी और हिंदी में तेज़, सत्यापित व निष्पक्ष ख़बरें, फ़ाइनेंस गाइड, नौकरी अलर्ट, सरकारी योजनाएँ और मुफ़्त कैलकुलेटर देता है।',
      c_emi: 'EMI', c_sip: 'SIP', c_tax: 'टैक्स 26-27', c_gst: 'GST', c_fd: 'FD / RD', c_sal: 'सैलरी',
      rail_jobs_title: 'नौकरी और सरकारी योजना डेस्क',
      band_news: 'भारत और ख़बरें', band_fin: 'बिज़नेस व फ़ाइनेंस',
      band_jobs: 'नई नौकरियाँ', band_sch: 'सरकारी योजनाएँ',
      infocus_lbl: 'चर्चा में:',
      latest_updates: 'ताज़ा अपडेट', updated_daily: 'नियमित अपडेट',
      about_us: 'हमारे बारे में', contact_us: 'संपर्क करें', editorial_pol: 'संपादकीय नीति',
      fact_pol: 'फ़ैक्ट-चेकिंग नीति',
      author_profile: 'Team IndiDesk', editor_profile: 'प्रधान संपादक', ownership_disc: 'स्वामित्व व वित्तपोषण',
      side_trust_title: 'संपादकीय मानक',
      corrections_pol: 'सुधार नीति', advertise_us: 'विज्ञापन दें',
      privacy: 'प्राइवेसी पॉलिसी', disclaimer: 'अस्वीकरण (Disclaimer)', terms: 'नियम एवं शर्तें',
      /* Article chrome */
      read_more: 'पढ़ें →', by_team: 'लेखक: Team IndiDesk',
      pub_lbl: 'प्रकाशित:', upd_lbl: 'अपडेट:', toc_title: 'इस लेख में',
      author_desk_title: 'Team IndiDesk',
      author_desk_text: 'संस्थापक व प्रधान संपादक श्री नायक की देखरेख में स्वतंत्र, स्व-वित्तपोषित द्विभाषी रिपोर्टिंग व नागरिक गाइड। पढ़ें हमारी',
      author_flag_text: 'या सुधार सुझाएँ:',
      prev_story: '← पिछली ख़बर', next_story: 'अगली ख़बर →',
      browse_archive: 'संग्रह देखें', view_all_articles: 'सभी लेख देखें →',
      tools_hub: 'टूल्स हब', open_109_calcs: 'सभी मुफ़्त कैलकुलेटर खोलें →',
      share_lbl: 'शेयर करें:',
      copy_link: 'लिंक कॉपी करें', copied: 'कॉपी हो गया!', related_title: 'संबंधित ख़बरें',
      verify_note: 'आवेदन या आर्थिक निर्णय लेने से पहले अंतिम तिथि व नियम हमेशा आधिकारिक .gov.in वेबसाइट पर जाँचें।',
      calc_emi: 'EMI लोन कैलकुलेटर', calc_sip: 'SIP रिटर्न कैलकुलेटर',
      calc_tax: 'इनकम टैक्स FY 26-27', calc_gst: 'GST कैलकुलेटर',
      calc_ppf: 'PPF कैलकुलेटर', calc_sal: 'इन-हैंड सैलरी कैलकुलेटर',
      calc_fd: 'FD कैलकुलेटर', calc_rd: 'RD कैलकुलेटर',
      calc_ci: 'चक्रवृद्धि ब्याज कैलकुलेटर', calc_ci_short: 'चक्रवृद्धि ब्याज',
      calc_inf: 'महंगाई कैलकुलेटर',
      qd_title: 'क्विक डेस्क — रोज़मर्रा के उपयोगी लिंक',
      qd_gold: 'फ़ाइनेंस और टैक्स गाइड', qd_tax: 'इनकम टैक्स FY 26-27', qd_ppf: 'PPF कैलकुलेटर (7.1%)',
      qd_ssy: 'SSY कैलकुलेटर (8.2%)', qd_scss: 'SCSS कैलकुलेटर (8.2%)', qd_nsc: 'NSC कैलकुलेटर (7.7%)',
      qd_kvp: 'KVP कैलकुलेटर (7.5%)', qd_hra: 'HRA कैलकुलेटर', qd_grat: 'ग्रेच्युटी कैलकुलेटर',
      qd_emi: 'होम लोन EMI', qd_jobs: 'आधिकारिक नौकरी पोर्टल हब', qd_pmk: 'पीएम-किसान गाइड',
      /* Footer pills */
      pill_jobs_hub: 'जॉब्स हब',
      footer_desc: 'तेज़। सत्यापित। निष्पक्ष ख़बरें। समाचार, फ़ाइनेंस गाइड, सरकारी नौकरियों, योजनाओं और मुफ़्त कैलकुलेटर का आपका स्वतंत्र भारतीय स्रोत।',
      rights: 'सर्वाधिकार सुरक्षित।',
      verify_short: 'स्वतंत्र समाचार और सूचना पोर्टल — आधिकारिक सूचनाएँ व अंतिम तिथियाँ हमेशा सरकारी वेबसाइट पर जाँचें।'
    }
  };

  var catNamesHi = {
    'News': 'ख़बरें',
    'India': 'भारत',
    'Politics': 'राजनीति',
    'Business': 'बिज़नेस',
    'Finance': 'फ़ाइनेंस',
    'Tech': 'टेक',
    'Technology': 'टेक्नोलॉजी',
    'Jobs': 'नौकरियाँ',
    'Govt Schemes': 'सरकारी योजनाएँ',
    'Education': 'शिक्षा',
    'Sports': 'खेल',
    'Entertainment': 'मनोरंजन',
    'Astro': 'ज्योतिष',
    'Health': 'स्वास्थ्य',
    "Calculators": "कैलकुलेटर",
    "Agriculture": "कृषि",
    "Banking": "बैंकिंग",
    "Defence": "रक्षा",
    "Disaster Relief": "आपदा राहत",
    "Economy": "अर्थव्यवस्था",
    "Employment": "रोज़गार",
    "Exams": "परीक्षाएँ",
    "Fixed Deposit": "सावधि जमा",
    "Football": "फुटबॉल",
    "Government Assets": "सरकारी संपत्तियाँ",
    "Infrastructure": "बुनियादी ढाँचा",
    "International Relations": "अंतरराष्ट्रीय संबंध",
    "Insurance": "बीमा",
    "Medical Education": "चिकित्सा शिक्षा",
    "Parliament": "संसद",
    "Pension": "पेंशन",
    "Post Office": "डाकघर",
    "Railways": "रेलवे",
    "Recruitment": "भर्ती",
    "Results": "परिणाम",
    "Science": "विज्ञान",
    "Social Welfare": "सामाजिक कल्याण",
    "Space": "अंतरिक्ष",
    "Stock Market": "शेयर बाज़ार",
    "Tax": "कर",
    "Television": "टेलीविज़न",
    "Transport": "परिवहन",
    "Weather": "मौसम",
    "West Asia": "पश्चिम एशिया",
    "Women": "महिलाएँ",
    "World": "विश्व",
    "Bollywood": "बॉलीवुड",
    "Cinema": "सिनेमा",
    "Cricket": "क्रिकेट",
    "Gadgets": "गैजेट",
    "Smartphones": "स्मार्टफ़ोन",
    "Water Conservation": "जल संरक्षण",
    "Water Resources": "जल संसाधन",
    "Aadhaar": "आधार",
    "Odisha": "ओडिशा",
    "Maharashtra": "महाराष्ट्र",
    "Uttar Pradesh": "उत्तर प्रदेश",
    "Delhi": "दिल्ली",
    "Iran": "ईरान",
    "Karnataka": "कर्नाटक",
    "World Blitz Championship": "विश्व ब्लिट्ज़ चैंपियनशिप",
    "World Rapid Championship": "विश्व रैपिड चैंपियनशिप"
  };

  var categoryRoutes = {
    'Finance': '/finance/', 'News': '/news/', 'Politics': '/politics/',
    'Tech': '/technology/', 'Govt Schemes': '/government-schemes/',
    'India': '/india/', 'Sports': '/sports/', 'Entertainment': '/entertainment/',
    'Astro': '/astro/', 'Health': '/health/', 'Jobs': '/jobs/'
  };

  function categoryHref(label) {
    return Object.prototype.hasOwnProperty.call(categoryRoutes, label)
      ? categoryRoutes[label] : '/category/?label=' + encodeURIComponent(label);
  }

  function catLabel(cat) {
    return (curLang === 'hi' && catNamesHi[cat]) ? catNamesHi[cat] : cat;
  }

  function readTimeLabel(rt) {
    if (!rt) return '';
    if (curLang === 'hi') {
      return String(rt).replace(/min read/i, 'मिनट पढ़ें');
    }
    return rt;
  }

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
  var isHome = window.location.pathname === '/' || window.location.pathname === '/index.html' || window.location.pathname === '/hi/';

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
            '<span class="brand-wordmark">Indi<span class="w-desk">Desk</span><span class="w-in">.in</span></span>' +
            '<span class="brand-rule"></span>' +
            '<span class="brand-tagline" data-i18n="tagline">FAST. VERIFIED. FEARLESS NEWS.</span>' +
          '</div>' +
        '</a>' +
        '<button class="mobile-search-btn" id="id-mob-search" type="button" aria-label="Search"><svg fill="none" height="18" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" viewBox="0 0 24 24" width="18"><circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/></svg></button>' +
      '</div></header>' +
      '<div class="nav-bar"><div class="container nav-inner">' +
        '<nav class="primary-nav" aria-label="Primary navigation">' +
          '<a href="/" data-i18n="nav_home">Home</a>' +
          '<div class="nav-item"><a href="/news/"><span data-i18n="nav_news">News</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/news/" data-i18n="dd_latest_news">Latest News</a><a href="/india/" data-i18n="dd_india_nat">India &amp; National</a><a href="/politics/" data-i18n="nav_politics">Politics</a><a href="/technology/" data-i18n="nav_tech_full">Technology</a><a href="/sports/" data-i18n="nav_sports">Sports</a><a href="/entertainment/" data-i18n="nav_ent">Entertainment</a><a href="/article/" data-i18n="dd_all_articles">All Articles Archive</a></div></div>' +
          '<div class="nav-item"><a href="/finance/"><span data-i18n="nav_fin_short">Finance</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/finance/" data-i18n="nav_fin">Business &amp; Finance</a><a href="/article/rbi-100-daily-compensation-failed-upi-payments/" data-i18n="dd_rbi_upi">RBI ₹100/Day UPI Rule</a><a href="/article/income-tax-fy-2026-27-new-vs-old-regime/" data-i18n="dd_inc_tax">Income Tax FY 26-27</a><a href="https://dea.gov.in/budget-division/revision-interest-rates-small-savings-schemes-q4-2026-27" data-i18n="dd_ssr_q3">Small Savings Rates (Jan–Mar 2027) ↗</a><a href="/article/step-up-sip-vs-regular-sip-guide/" data-i18n="dd_sip_stepup">SIP &amp; Step-Up Guide</a><a href="/article/how-to-reduce-home-loan-interest-prepayment/" data-i18n="dd_hl_prepay">Home Loan Prepayment</a></div></div>' +
          '<div class="nav-item"><a href="/jobs/"><span data-i18n="nav_jobs">Jobs</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/jobs/" data-i18n="dd_all_portals">All Official Portals</a><a href="/jobs/#ssc" data-i18n="dd_ssc">SSC Recruitment</a><a href="/jobs/#upsc" data-i18n="dd_upsc">UPSC Recruitment</a><a href="/jobs/#railway" data-i18n="dd_rrb">Railway (RRB) Jobs</a><a href="/jobs/#banking" data-i18n="dd_bank">Banking (IBPS / SBI)</a><a href="/jobs/#odisha" data-i18n="dd_odisha">Odisha Govt Jobs</a><a href="/jobs/#admit-cards" data-i18n="dd_admit">Admit Cards</a><a href="/jobs/#results" data-i18n="dd_results">Exam Results &amp; Keys</a><a href="/jobs/#scholarships" data-i18n="dd_nsp_short">Scholarships (NSP)</a><a href="/age-calculator/" data-i18n="dd_age">Exam Age Calculator</a></div></div>' +
          '<div class="nav-item"><a href="/government-schemes/"><span data-i18n="nav_sch">Schemes</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/government-schemes/" data-i18n="dd_all_schemes">All Schemes</a><a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/" data-i18n="dd_pmk">PM-KISAN Guide</a><a href="https://dea.gov.in/budget-division/revision-interest-rates-small-savings-schemes-q4-2026-27" data-i18n="dd_ssr">Small Savings Rates (Jan–Mar 2027) ↗</a><a href="/article/india-public-digital-platforms-citizens/" data-i18n="dd_myscheme">myScheme &amp; UMANG</a><a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer" data-i18n="dd_nsp">Scholarships (NSP) ↗</a></div></div>' +
          '<div class="nav-item"><a href="/health/" class="nav-health"><span data-i18n="nav_health">Health</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/health/">Health Hub &amp; Calculators</a><a href="/health/#bmi">BMI Calculator</a><a href="/health/#calorie">Calorie &amp; BMR</a><a href="/health/#ibw">Ideal Body Weight</a><a href="/health/#water">Daily Water Intake</a><a href="/health/#heart-rate">Target Heart Rate</a></div></div>' +
          '<div class="nav-item"><a href="/astro/" class="nav-astro"><span data-i18n="nav_astro">Astro</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/astro/">12 Zodiac Rashifal</a><a href="/astro/kundli/">Janam Kundli Maker</a><a href="/astro/kundli-matching/">Kundli Matching (36 Gunas)</a><a href="/astro/rashi-nakshatra/">Rashi &amp; Baby Name Letters</a><a href="/astro/panchang/">Daily Panchang &amp; Rahu Kaal</a><a href="/astro/mangal-dosha/">Mangal Dosha Checker</a><a href="/astro/sade-sati/">Sade Sati Checker</a><a href="/astro/numerology/">Numerology Calculator</a></div></div>' +
          '<div class="nav-item"><a href="/calculators/" class="nav-calc"><span data-i18n="nav_tools">Tools</span><span class="nav-caret">▾</span></a>' +
            '<div class="nav-dd-menu"><a href="/calculators/" data-i18n="dd_all_109">All Tools &amp; Calculators</a><a href="/emi-calculator/" data-i18n="dd_emi">EMI Calculator</a><a href="/sip-calculator/" data-i18n="dd_sip">SIP Calculator</a><a href="/fd-calculator/" data-i18n="dd_fd">FD Calculator</a><a href="/rd-calculator/" data-i18n="dd_rd">RD Calculator</a><a href="/ppf-calculator/" data-i18n="dd_ppf">PPF Calculator</a><a href="/income-tax-calculator/" data-i18n="dd_inc_tax">Income Tax FY 26-27</a><a href="/in-hand-salary-calculator/" data-i18n="dd_sal">Salary Calculator</a><a href="/gst-calculator/" data-i18n="dd_gst">GST Calculator</a><a href="/compound-interest-calculator/" data-i18n="dd_ci">Compound Interest</a><a href="/inflation-calculator/" data-i18n="dd_inf">Inflation Calculator</a></div></div>' +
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
            '<a href="/" data-i18n="nav_home">Home</a><a href="/news/" data-i18n="nav_news">News</a><a href="/india/" data-i18n="nav_india">India</a>' +
            '<a href="/politics/" data-i18n="nav_politics_full">Politics &amp; Elections</a><a href="/finance/" data-i18n="nav_fin">Business &amp; Finance</a><a href="/technology/" data-i18n="nav_tech_full">Technology</a>' +
            '<a href="/jobs/" data-i18n="nav_jobs_full">Government Jobs</a><a href="/government-schemes/" data-i18n="nav_sch_full">Government Schemes</a><a href="/jobs/#admit-cards" data-i18n="nav_edu_full">Education &amp; Results</a>' +
            '<a href="/calculators/" data-i18n="nav_tools">Tools</a><a href="/sports/" data-i18n="nav_sports">Sports</a><a href="/entertainment/" data-i18n="nav_ent">Entertainment</a><a href="/health/" data-i18n="nav_health_full">Health &amp; Wellness</a><a href="/astro/" data-i18n="nav_astro_full">Astro &amp; Rashifal</a>' +
          '</nav>' +
          '<div class="drawer-label" data-i18n="lang_title">Language</div>' +
          '<div class="drawer-lang-row"><button class="lang-btn active" data-lang-btn="en" type="button">English</button><button class="lang-btn" data-lang-btn="hi" type="button">हिंदी</button></div>' +
          '<div class="drawer-label" data-i18n="footer_info">Trust &amp; Legal</div>' +
          '<nav class="drawer-nav">' +
            '<a href="/about/" data-i18n="about_us">About Us</a><a href="/author/" data-i18n="author_profile">Team IndiDesk</a><a href="/editor/" data-i18n="editor_profile">Editor-in-Chief</a>' +
            '<a href="/ownership/" data-i18n="ownership_disc">Ownership &amp; Funding</a><a href="/contact/" data-i18n="contact_us">Contact Us</a><a href="/editorial-policy/" data-i18n="editorial_pol">Editorial Policy</a>' +
            '<a href="/fact-checking-policy/" data-i18n="fact_pol">Fact-Checking Policy</a><a href="/corrections-policy/" data-i18n="corrections_pol">Corrections Policy</a><a href="/advertise/" data-i18n="advertise_us">Advertise With Us</a>' +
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
          '<a href="/compound-interest-calculator/" data-i18n="calc_ci">Compound Interest Calculator</a>' +
          '<a href="/inflation-calculator/" data-i18n="calc_inf">Inflation Calculator</a>' +
          '<a href="/hra-calculator/" data-i18n="qd_hra">HRA Calculator</a>' +
          '<a href="/gratuity-calculator/" data-i18n="qd_grat">Gratuity Calculator</a>' +
          '<a href="/home-loan-emi-calculator/" data-i18n="qd_emi">Home Loan EMI</a>' +
          '<a href="/jobs/" data-i18n="qd_jobs">Official Job Portals Hub</a>' +
          '<a href="/article/pm-kisan-samman-nidhi-eligibility-status-guide/" data-i18n="qd_pmk">PM-KISAN Guide</a>' +
        '</div>' +
      '</div></div></section>' +
      '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
        '<div><div class="footer-logo-row">' + logoSvg(36, '#192B4D') + '<span class="footer-logo-text">Indi<span>Desk</span>.in</span></div>' +
          '<p class="footer-desc" data-i18n="footer_desc">Fast. Verified. Fearless News. Your independent Indian source for news, finance guides, govt jobs, schemes, and free calculators.</p>' +
          '<a class="footer-email" href="mailto:indidesk28@gmail.com">indidesk28@gmail.com</a>' +
          '<div class="footer-social-row">' +
            '<a class="footer-pill" href="/jobs/" data-i18n="pill_jobs_hub">Jobs Hub</a>' +
          '</div>' +
        '</div>' +
        '<div class="footer-col"><h4 data-i18n="footer_sections">Sections</h4><ul class="footer-links">' +
          '<li><a href="/india/" data-i18n="nav_india">India</a></li><li><a href="/news/" data-i18n="nav_news">News</a></li>' +
          '<li><a href="/politics/" data-i18n="nav_politics_full">Politics &amp; Elections</a></li><li><a href="/finance/" data-i18n="nav_fin">Business &amp; Finance</a></li>' +
          '<li><a href="/technology/" data-i18n="nav_tech_full">Technology</a></li><li><a href="/jobs/" data-i18n="nav_jobs_full">Government Jobs</a></li>' +
          '<li><a href="/government-schemes/" data-i18n="nav_sch_full">Government Schemes</a></li><li><a href="/jobs/#admit-cards" data-i18n="nav_edu_full">Education &amp; Results</a></li>' +
          '<li><a href="/sports/" data-i18n="nav_sports">Sports</a></li><li><a href="/entertainment/" data-i18n="nav_ent">Entertainment</a></li>' +
          '<li><a href="/health/" data-i18n="nav_health_full">Health &amp; Wellness</a></li><li><a href="/astro/" data-i18n="nav_astro_full">Astro &amp; Rashifal</a></li>' +
        '</ul></div>' +
        '<div class="footer-col"><h4 data-i18n="nav_calc">Calculators</h4><ul class="footer-links">' +
          '<li><a href="/emi-calculator/" data-i18n="calc_emi">EMI Calculator</a></li><li><a href="/sip-calculator/" data-i18n="calc_sip">SIP Calculator</a></li>' +
          '<li><a href="/fd-calculator/" data-i18n="calc_fd">FD Calculator</a></li><li><a href="/rd-calculator/" data-i18n="calc_rd">RD Calculator</a></li>' +
          '<li><a href="/ppf-calculator/" data-i18n="calc_ppf">PPF Calculator</a></li><li><a href="/income-tax-calculator/" data-i18n="calc_tax">Income Tax FY 26-27</a></li>' +
          '<li><a href="/compound-interest-calculator/" data-i18n="calc_ci_short">Compound Interest</a></li><li><a href="/inflation-calculator/" data-i18n="calc_inf">Inflation Calculator</a></li>' +
        '</ul></div>' +
        '<div class="footer-col"><h4 data-i18n="footer_info">Trust &amp; Legal</h4><ul class="footer-links">' +
          '<li><a href="/about/" data-i18n="about_us">About Us</a></li><li><a href="/author/" data-i18n="author_profile">Team IndiDesk</a></li>' +
          '<li><a href="/editor/" data-i18n="editor_profile">Editor-in-Chief</a></li><li><a href="/ownership/" data-i18n="ownership_disc">Ownership &amp; Funding</a></li>' +
          '<li><a href="/contact/" data-i18n="contact_us">Contact Us</a></li><li><a href="/editorial-policy/" data-i18n="editorial_pol">Editorial Policy</a></li>' +
          '<li><a href="/fact-checking-policy/" data-i18n="fact_pol">Fact-Checking Policy</a></li><li><a href="/corrections-policy/" data-i18n="corrections_pol">Corrections Policy</a></li>' +
          '<li><a href="/advertise/" data-i18n="advertise_us">Advertise With Us</a></li><li><a href="/privacy-policy/" data-i18n="privacy">Privacy Policy</a></li>' +
          '<li><a href="/disclaimer/" data-i18n="disclaimer">Disclaimer</a></li><li><a href="/terms/" data-i18n="terms">Terms &amp; Conditions</a></li>' +
        '</ul></div>' +
      '</div><div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' IndiDesk.in. <span data-i18n="rights">All rights reserved.</span></span><span data-i18n="verify_short">Independent news &amp; information portal — verify official notices and deadlines on government websites.</span></div></div></footer>';
  }

  function catClass(cat) {
    if (cat === 'Finance') return 'c-fin';
    if (cat === 'Tech') return 'c-tech';
    if (cat === 'Jobs') return 'c-job';
    if (cat === 'Govt Schemes') return 'c-sch';
    if (cat === 'Health') return 'c-health';
    if (cat === 'Astro') return 'c-astro';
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
        if (lang === 'hi') {
          tEl.textContent = '· ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }) + ' बजे IST';
        } else {
          tEl.textContent = '· ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) + ' IST';
        }
      } catch (e) { tEl.textContent = ''; }
    }
  }
  setInterval(function () { formatLiveDate(curLang); }, 60000);

  var postsCache = null;
  var localeAlternates = {};
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (link) {
    var lang = link.getAttribute('hreflang');
    if (lang === 'en-IN' || lang === 'hi-IN') localeAlternates[lang.slice(0,2)] = new URL(link.href).pathname;
  });
  var routeLang = localeAlternates.en && localeAlternates.hi ? (location.pathname.startsWith('/hi/') ? 'hi' : 'en') : null;
  var curLang = 'en';
  try { curLang = localStorage.getItem('indidesk_lang') || 'en'; } catch (e) {}
  if (routeLang) curLang = routeLang;

  function applyLang(lang) {
    curLang = lang === 'hi' ? 'hi' : 'en';
    var t = dict[curLang];
    document.documentElement.setAttribute('data-indidesk-lang', curLang);
    document.documentElement.setAttribute('lang', curLang + '-IN');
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
    document.querySelectorAll('[data-i18n="gs_ssr"]').forEach(function (el) {
      var link = el.closest('a');
      if (link) link.href = 'https://dea.gov.in/budget-division/revision-interest-rates-small-savings-schemes-q4-2026-27';
    });
    if (postsCache) renderPostsUI(postsCache);
    try { window.dispatchEvent(new CustomEvent('indidesk:langchange', { detail: { lang: curLang } })); } catch (e) {}
  }

  var calcIndex = [
    { name: 'Currency Converter', nameHi: 'मुद्रा कन्वर्टर', url: '/currency-converter/', kw: 'currency converter exchange rate convert foreign money forex INR USD EUR GBP AED dollar rupee' },
    { name: 'INR to Words', nameHi: 'रुपये से शब्द', url: '/inr-to-words/', kw: 'rupees amount cheque lakh crore paise number words' },
    { name: 'Words to INR', nameHi: 'शब्दों से रुपये', url: '/words-to-inr/', kw: 'rupees cheque lakh crore paise words numbers' },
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
    return (curLang === 'hi' && routeLang ? '/hi' : '') + '/article/' + encodeURIComponent(slug) + '/';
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
          return '<a class="label-tag ' + catClass(l) + '" href="' + categoryHref(l) + '">' + catLabel(l) + '</a>';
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

  // Editorial policy shared with scripts/build_site.py. A calculator guide
  // is not breaking/current-affairs news even when tagged India or Finance.
  function isCalculatorGuide(post) {
    return (post.labels || []).some(function (label) {
      return String(label).toLowerCase() === 'calculators';
    });
  }

  function matchesDesk(post, label) {
    if (!label) return true;
    if ((label === 'India' || label === 'News' || label === 'Politics') && isCalculatorGuide(post)) return false;
    return (post.labels || []).indexOf(label) >= 0 || post.category === label;
  }

  function editorialSelection(posts) {
    var news = posts.filter(function (p) { return !isCalculatorGuide(p); });
    if (!news.length) return {lead: null, headlines: [], latest: posts.slice(0, 6)};
    var newest = news[0].date;
    var priority = ['News', 'India', 'Politics'];
    // Give today's national/current-affairs reporting the lead; retain
    // chronological order elsewhere and never promote yesterday's news over today's.
    var lead = news.find(function (p) { return p.date === newest && priority.indexOf(p.category) >= 0; }) || news[0];
    var remaining = news.filter(function (p) { return p.slug !== lead.slug; });
    var national = remaining.filter(function(p){return p.date === newest && priority.indexOf(p.category) >= 0;}).slice(0,2);
    var headlineIds = new Set(national.map(function(p){return p.slug;}));
    var headlines = national.concat(remaining.filter(function(p){return !headlineIds.has(p.slug);})).slice(0,5);
    var used = new Set([lead.slug].concat(headlines.map(function (p) { return p.slug; })));
    return {lead: lead, headlines: headlines, latest: posts.filter(function (p) { return !used.has(p.slug); }).slice(0, 6)};
  }

  var generalTopicLabels = new Set(['news', 'india', 'politics', 'finance', 'business', 'tech', 'technology', 'jobs', 'govt schemes', 'sports', 'entertainment', 'health', 'astro', 'world', 'calculators', 'education', '2027']);
  function relatedPosts(post, posts, limit) {
    var specific = new Set((post.labels || []).map(function (v) { return String(v).toLowerCase(); }).filter(function (v) { return !generalTopicLabels.has(v); }));
    var guide = isCalculatorGuide(post);
    return posts.map(function (p, idx) {
      if (p.slug === post.slug || (guide && !isCalculatorGuide(p))) return null;
      var sameGuide = isCalculatorGuide(p) === guide;
      var overlap = (p.labels || []).map(function (v) { return String(v).toLowerCase(); }).filter(function (v) { return specific.has(v); }).length;
      // A guide is related to another guide or to a genuinely matching topic.
      // The generic India/news category alone is not sufficient relevance.
      var score = overlap * 10 + (sameGuide && guide ? 25 : 0) +
        (sameGuide && p.category === post.category && ['News', 'India'].indexOf(post.category) < 0 ? 2 : 0);
      if (!sameGuide && !overlap) score = 0;
      return score ? {post:p, score:score, idx:idx} : null;
    }).filter(Boolean).sort(function (a,b) { return b.score - a.score || a.idx - b.idx; }).slice(0, limit || 3).map(function (x) { return x.post; });
  }

  function cleanDuplicateFaqs(body) {
    if (!body) return;
    function normalize(text) { return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
    var generated = Array.from(body.querySelectorAll('details.seo-faq'));
    if (!generated.length) return;
    // Compare only the original prose, not other generated FAQ entries.
    var prose = Array.from(body.querySelectorAll('p,h2,h3,h4,h5,li,dt,dd')).filter(function (el) {
      return !el.closest('details.seo-faq');
    }).map(function (el) { return normalize(el.textContent); }).join(' ');
    var heading = generated[0].previousElementSibling;
    generated.forEach(function (el) {
      var q = normalize(el.querySelector('summary') && el.querySelector('summary').textContent);
      var a = normalize(el.querySelector('p') && el.querySelector('p').textContent);
      if (q && a && prose.indexOf(q) >= 0 && prose.indexOf(a) >= 0) el.remove();
    });
    if (heading && /^H[2-6]$/.test(heading.tagName) && /frequently asked questions/i.test(heading.textContent) &&
        (!heading.nextElementSibling || !heading.nextElementSibling.matches('details.seo-faq'))) heading.remove();
  }

  function renderRelated(post, posts) {
    var grid = document.getElementById('id-related-grid');
    if (!grid) return;
    grid.replaceChildren();
    relatedPosts(post, posts, 3).forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'related-item';
      a.dataset.slug = p.slug;
      a.href = artUrl(p.slug);
      a.textContent = p.title[curLang];
      grid.appendChild(a);
    });
    var box = grid.closest('.related-box');
    if (box) box.hidden = !grid.children.length;
  }

  function adjustStaticArticle(posts) {
    var root = document.getElementById('id-article-view');
    if (!root) return;
    cleanDuplicateFaqs(document.getElementById('id-art-body'));
    var post = posts.find(function(p){ return p.slug === root.getAttribute('data-article-slug'); });
    if (!post || !post.labels) return;
    renderRelated(post, posts);
    if (curLang === 'hi') {
      ['id-art-date','id-art-updated'].forEach(function(id){
        var el = document.getElementById(id);
        if (el && el.getAttribute('datetime')) el.textContent = formatDate(el.getAttribute('datetime').slice(0,10), 'hi');
      });
      document.querySelectorAll('#id-art-labels a').forEach(function(el){ el.textContent = catLabel(el.textContent.trim()); });
    }
  }

  function adjustHindiHub(posts, editorial) {
    if (routeLang !== 'hi') return;
    var route = location.pathname;
    if (['/hi/','/hi/news/','/hi/india/','/hi/politics/'].indexOf(route) < 0) return;
    var grid = document.querySelector('main .posts-grid');
    if (!grid || grid.id) return;
    var cards = new Map();
    Array.from(grid.children).forEach(function(card) {
      var a = card.querySelector('a[href*="/article/"]');
      if (a) cards.set(new URL(a.href, location.href).pathname.split('/').filter(Boolean).pop(), card);
    });
    if (!cards.size) return;
    var order = route === '/hi/' && editorial.lead
      ? [editorial.lead].concat(editorial.headlines, posts.filter(function(p){return p.slug !== editorial.lead.slug && !editorial.headlines.some(function(h){return h.slug === p.slug;});}))
      : posts.filter(function(p){return matchesDesk(p, route === '/hi/news/' ? 'News' : route === '/hi/politics/' ? 'Politics' : 'India');});
    grid.replaceChildren();
    order.forEach(function(p){ if (cards.has(p.slug)) grid.appendChild(cards.get(p.slug)); });
  }

  function renderPostsUI(posts) {
    var editorial = editorialSelection(posts);
    renderTicker(isHome && editorial.lead ? [editorial.lead].concat(editorial.headlines) : posts);
    adjustHindiHub(posts, editorial);
    adjustStaticArticle(posts);

    var leadBox = document.getElementById('id-lead-container');
    if (leadBox && (editorial.lead || posts[0])) {
      var first = editorial.lead || posts[0];
      var fThumb = first.thumb || '/assets/indidesk-og.jpg';
      var fAlt = first.thumbAlt || (first.title[curLang] + ' — IndiDesk.in');
      leadBox.innerHTML =
        '<a class="lead-media-card" href="' + artUrl(first.slug) + '">' +
          '<div class="lead-media-wrap"><img src="' + fThumb + '" alt="' + fAlt.replace(/"/g, '&quot;') + '" width="640" height="360" decoding="async"/></div>' +
          '<div class="lead-media-body">' +
            '<div class="lead-media-kicker"><span class="lead-badge" style="margin:0;">' + catLabel(first.category) + '</span>' +
            '<span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">' + (curLang === 'hi' ? 'प्रमुख ख़बर' : 'Featured Story') + '</span></div>' +
            '<h1 class="lead-media-title">' + first.title[curLang] + '</h1>' +
            '<p class="lead-media-excerpt">' + first.excerpt[curLang] + '</p>' +
            '<div class="lead-media-meta"><span>' + formatDate(first.date, curLang) + ' · ' + readTimeLabel(first.readTime) + '</span>' +
            '<span class="lead-media-cta">' + (curLang === 'hi' ? 'पूरी ख़बर पढ़ें →' : 'Read Full Story →') + '</span></div>' +
          '</div></a>';
    }

    var hlList = document.getElementById('id-top-headlines');
    if (hlList) {
      if (hlList.classList.contains('numbered-headlines')) {
        hlList.innerHTML = editorial.headlines.map(function (p, idx) {
          var num = (idx + 1 < 10 ? '0' : '') + (idx + 1);
          return '<li><span class="hl-num">' + num + '</span>' +
            '<div class="hl-content">' +
              '<div class="hl-meta"><span class="hl-cat ' + catClass(p.category) + '">' + catLabel(p.category) + '</span>' +
              '<span>' + formatDate(p.date, curLang) + '</span><span>· ' + readTimeLabel(p.readTime) + '</span></div>' +
              '<a class="hl-title" href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a>' +
            '</div></li>';
        }).join('');
      } else {
        hlList.innerHTML = editorial.headlines.map(function (p) {
          return '<li><a href="' + artUrl(p.slug) + '">' + p.title[curLang] + '</a></li>';
        }).join('');
      }
    }

    function fillEdCard(id, label, colorCls, emptyEn, emptyHi) {
      var box = document.getElementById(id);
      if (!box) return;
      var items = posts.filter(function (p) { return matchesDesk(p, label); });
      if (!items.length) {
        box.innerHTML = '<p class="ed-mini-empty">' + (curLang === 'hi' ? emptyHi : emptyEn) + '</p>';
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
          '<span class="ed-feat-meta">' + formatDate(feat.date, curLang) + ' · ' + readTimeLabel(feat.readTime) + '</span>' +
        '</a>' + (rest ? '<ul class="' + ulCls + '">' + rest + '</ul>' : '');
    }
    fillEdCard('ed-cat-india', 'India', 'crimson', 'Latest verified India reports will appear here as published.', 'भारत की सत्यापित रिपोर्ट यहाँ दिखाई देंगी।');
    fillEdCard('ed-cat-politics', 'Politics', 'politics', 'Verified election schedules, candidate lists, and political explainers appear here.', 'सत्यापित चुनावी कार्यक्रम और राजनीतिक विश्लेषण यहाँ दिखाई देंगे।');
    fillEdCard('ed-cat-finance', 'Finance', 'blue', 'RBI circulars, tax rules, SIP math, and personal finance guides appear here.', 'RBI परिपत्र, टैक्स नियम और SIP गाइड यहाँ दिखाई देंगे।');
    fillEdCard('ed-cat-tech', 'Tech', 'indigo', 'Digital safety, public tech platforms, and UPI explainers appear here.', 'डिजिटल सुरक्षा और सार्वजनिक टेक गाइड यहाँ दिखाई देंगे।');

    var latestGrid = document.getElementById('id-latest-grid');
    if (latestGrid) latestGrid.innerHTML = editorial.latest.map(makeCard).join('');

    var jobsList = posts.filter(function (p) { return p.category === 'Jobs' || (p.labels && p.labels.indexOf('Jobs') >= 0); });
    var homeJobsGrid = document.getElementById('id-home-jobs-grid');
    if (homeJobsGrid && jobsList.length) homeJobsGrid.innerHTML = jobsList.slice(0, 3).map(makeCard).join('');
    var jobsPageGrid = document.getElementById('id-jobs-latest');
    if (jobsPageGrid && jobsList.length) jobsPageGrid.innerHTML = jobsList.map(makeCard).join('');

    var allArtGrid = document.getElementById('id-all-articles');
    if (allArtGrid) allArtGrid.innerHTML = posts.map(makeCard).join('');

    /* Category / Search Page */
    var catGrid = document.getElementById('id-cat-results');
    if (catGrid) {
      var params = new URLSearchParams(window.location.search);
      var deskLabel = catGrid.getAttribute('data-category');
      var lbl = deskLabel || params.get('label') || '';
      var q = deskLabel ? '' : (params.get('q') || '').trim().toLowerCase();
      var breadcrumb = document.getElementById('id-cat-breadcrumb');
      if (breadcrumb) breadcrumb.textContent = catLabel(lbl);
      var titleEl = document.getElementById('id-cat-heading');
      var filtered = posts.filter(function (p) {
        var okL = matchesDesk(p, lbl);
        var okQ = !q || (p.title.en + ' ' + p.title.hi + ' ' + p.excerpt.en + ' ' + p.excerpt.hi + ' ' + p.labels.join(' ')).toLowerCase().indexOf(q) >= 0;
        return okL && okQ;
      });
      var calcMatches = q ? calcIndex.filter(function (c) {
        return (c.name + ' ' + c.nameHi + ' ' + c.kw).toLowerCase().indexOf(q) >= 0;
      }) : [];
      if (titleEl) {
        titleEl.textContent = q ? ((curLang === 'hi' ? 'खोज: ' : 'Search: ') + params.get('q')) : (lbl ? catLabel(lbl) : dict[curLang].latest_updates);
      }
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
        ? '<div class="empty-state" style="grid-column:1/-1;"><h2>' + catLabel(lbl) + (curLang === 'hi' ? ' डेस्क जल्द शुरू हो रहा है' : ' desk launching soon') + '</h2><p>' + (curLang === 'hi' ? 'हम केवल सत्यापित रिपोर्टिंग प्रकाशित करते हैं। तब तक हमारी ताज़ा ख़बरें, फ़ाइनेंस गाइड, नौकरी पोर्टल और मुफ़्त कैलकुलेटर देखें।' : 'We only publish verified reporting — no unverified rumors or filler posts. Meanwhile, explore our latest verified India news, finance guides, job portals, and free calculators.') + '</p><div class="empty-actions"><a class="btn-primary" href="/">' + (curLang === 'hi' ? 'होम पेज' : 'Back to Home') + '</a><a class="btn-secondary" href="/jobs/">' + (curLang === 'hi' ? 'नौकरी पोर्टल हब' : 'Jobs Portals Hub') + '</a><a class="btn-secondary" href="/calculators/">' + (curLang === 'hi' ? 'कैलकुलेटर' : 'Calculators') + '</a></div></div>'
        : '<div class="empty-state" style="grid-column:1/-1;"><h2>' + (curLang === 'hi' ? 'कोई लेख नहीं मिला' : 'No articles found') + '</h2><p>' + (curLang === 'hi' ? 'दूसरा शब्द खोजें या हमारे कैलकुलेटर देखें।' : 'Try another keyword or explore our financial and general calculators.') + '</p><div class="empty-actions"><a class="btn-primary" href="/calculators/">' + (curLang === 'hi' ? 'कैलकुलेटर खोलें' : 'Open Calculators') + '</a><a class="btn-secondary" href="/">' + (curLang === 'hi' ? 'होम पेज' : 'Back Home') + '</a></div></div>';
      catGrid.innerHTML = combined || emptyHtml;
    }

    /* Static / Dynamic Article Reader Page */
    var artRoot = document.getElementById('id-article-view');
    if (artRoot && !routeLang) {
      var ap = new URLSearchParams(window.location.search);
      var slug = artRoot.getAttribute('data-article-slug') || ap.get('slug') || '';
      var post = posts.find(function (p) { return p.slug === slug; }) || posts[0];
      if (!routeLang) document.title = post.title[curLang] + ' – IndiDesk.in';
      document.getElementById('id-art-bc-cat').textContent = catLabel(post.category);
      document.getElementById('id-art-bc-cat').href = categoryHref(post.category);
      document.getElementById('id-art-bc-title').textContent = post.title[curLang];
      document.getElementById('id-art-labels').innerHTML = post.labels.map(function (l) {
        return '<a class="label-tag ' + catClass(l) + '" href="' + categoryHref(l) + '">' + catLabel(l) + '</a>';
      }).join('');
      document.getElementById('id-art-title').textContent = post.title[curLang];
      var sfEl = document.getElementById('id-art-standfirst');
      if (sfEl) sfEl.textContent = post.excerpt[curLang];
      document.getElementById('id-art-date').textContent = formatDate(post.date, curLang);
      var updEl = document.getElementById('id-art-updated');
      if (updEl) updEl.textContent = formatDate(post.updated || post.date, curLang);
      document.getElementById('id-art-read').textContent = readTimeLabel(post.readTime);
      var bodyEl = document.getElementById('id-art-body');
      var tocBox = artRoot.querySelector('.toc-box');
      if (!artRoot.dataset.origEn && bodyEl) {
        artRoot.dataset.origEn = bodyEl.innerHTML;
      }
      if ((routeLang || 'en') === curLang && artRoot.dataset.origEn && artRoot.getAttribute('data-article-slug')) {
        bodyEl.innerHTML = artRoot.dataset.origEn;
        if (tocBox) tocBox.style.display = '';
      } else {
        bodyEl.innerHTML = post.body[curLang];
        if (tocBox) tocBox.style.display = 'none';
      }

      // English has static reference styling; apply the same presentation when
      // switching to Hindi or loading a legacy dynamic article. Never remove links.
      var referenceHeadings = new Set([
        'sources', 'sources and further reading', 'verified sources and official links',
        'sources & official references', 'official and verified sources',
        'official & verified sources', 'verified sources & references',
        'official sources & references', 'sources & match records',
        'sources & reporting notes', 'official parliamentary documents & sources',
        'sources and references', 'references', 'reporting sources',
        'स्रोत', 'सत्यापित स्रोत', 'सत्यापित स्रोत और आधिकारिक लिंक',
        'स्रोत और आधिकारिक लिंक', 'आधिकारिक एवं सत्यापित स्रोत',
        'स्रोत एवं संदर्भ', 'आधिकारिक स्रोत', 'संदर्भ'
      ]);
      if (bodyEl) bodyEl.querySelectorAll('h2, h3').forEach(function (heading) {
        var list = heading.nextElementSibling;
        if (list && /^(UL|OL)$/.test(list.tagName) &&
            referenceHeadings.has(heading.textContent.trim().toLowerCase())) {
          heading.classList.add('reference-heading');
        }
      });

      /* Translate Prev/Next cards */
      artRoot.querySelectorAll('.pn-link[data-pn-slug]').forEach(function (link) {
        var pnSlug = link.getAttribute('data-pn-slug');
        var pnPost = posts.find(function (x) { return x.slug === pnSlug; });
        var titleSpan = link.querySelector('.pn-title');
        if (pnPost && titleSpan) titleSpan.textContent = pnPost.title[curLang];
      });

      var sUrl = encodeURIComponent(window.location.href);
      var sTitle = encodeURIComponent(post.title[curLang]);
      var wa = document.querySelector('[data-share="whatsapp"]');
      var tg = document.querySelector('[data-share="telegram"]');
      var tw = document.querySelector('[data-share="twitter"]');
      if (wa) wa.href = 'https://wa.me/?text=' + sTitle + '%20' + sUrl;
      if (tg) tg.href = 'https://t.me/share/url?url=' + sUrl + '&text=' + sTitle;
      if (tw) tw.href = 'https://twitter.com/intent/tweet?url=' + sUrl + '&text=' + sTitle;

      cleanDuplicateFaqs(bodyEl);
      renderRelated(post, posts);
    }
  }

  /* Bind lang buttons & drawer */
  // Preserve in-progress calculator values across intentional language navigation.
  // Values stay in this tab's sessionStorage and are removed immediately after restoration.
  var transferKey = 'indidesk_lang_transfer';
  function switchLocale(to) {
    var values={};
    document.querySelectorAll('#seo-calc-mount input[id],#seo-calc-mount select[id],#fx-tool input[id],#fx-tool select[id],#currency-input,.general-fields input[id],.general-fields select[id],#indidesk-calcs input[id],#indidesk-calcs select[id]').forEach(function(el){ values[el.id]=el.value; });
    try { sessionStorage.setItem(transferKey, JSON.stringify({path:localeAlternates[to],values:values})); } catch(e) {}
    location.assign(localeAlternates[to] + location.hash);
  }
  document.addEventListener('DOMContentLoaded',function(){
    try {
      var transfer=JSON.parse(sessionStorage.getItem(transferKey)||'null');
      sessionStorage.removeItem(transferKey);
      if(transfer && transfer.path===location.pathname) Object.keys(transfer.values).forEach(function(id){
        var el=document.getElementById(id);if(el){el.value=transfer.values[id];el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
      });
    } catch(e) {}
  });
  document.addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lang-btn]');
    if (lb) {
      var requested = lb.getAttribute('data-lang-btn');
      if (routeLang && localeAlternates[requested]) {
        e.preventDefault(); if(requested !== routeLang) switchLocale(requested); return;
      }
      applyLang(requested);
    }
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

  cleanDuplicateFaqs(document.getElementById('id-art-body'));
  applyLang(curLang);
  if (routeLang) {
    document.querySelectorAll('#site-header-mount [data-lang-btn]').forEach(function (button) {
      var lang = button.getAttribute('data-lang-btn'), anchor = document.createElement('a');
      anchor.className = button.className; anchor.textContent = button.textContent;
      anchor.href = localeAlternates[lang]; anchor.setAttribute('data-lang-btn',lang); anchor.hreflang = lang + '-IN';
      if (lang === routeLang) anchor.setAttribute('aria-current','page');
      button.replaceWith(anchor);
    });
    if (routeLang === 'hi') {
      fetch('/assets/locale-routes.json').then(function(r){return r.json();}).then(function(paths){
        var known = new Set(paths);
        document.querySelectorAll('#site-header-mount a[href],#site-footer-mount a[href]').forEach(function(a){
          var u = new URL(a.href,location.href);
          var slug = u.pathname.replace(/^\/|\/$/g,'');
          if (u.origin===location.origin && known.has(slug) && !u.hash && !a.hreflang) a.href='/hi'+u.pathname+u.search+u.hash;
        });
      }).catch(function(){});
    }
  }

  /* Fetch only the data this page needs. The full publishing source remains
     available for legacy readers or a temporarily incomplete deployment. */
  function fetchJSON(path) {
    return fetch(path).then(function (response) {
      if (!response.ok) throw new Error('Could not load ' + path);
      return response.json();
    });
  }
  function requireIndex(data) {
    if (!Array.isArray(data) || !data.every(function (p) { return p && p.slug && p.title; })) {
      throw new Error('Invalid article index');
    }
    return data;
  }
  function loadPostsForPage() {
    var article = document.getElementById('id-article-view');
    var listing = document.querySelector('#id-lead-container, #id-top-headlines, #ed-cat-india, #ed-cat-politics, #ed-cat-finance, #ed-cat-tech, #id-latest-grid, #id-home-jobs-grid, #id-jobs-latest, #id-all-articles, #id-cat-results');
    if (article) {
      var slug = article.getAttribute('data-article-slug');
      if (!slug) return fetchJSON('/data/posts.json').then(requireIndex);
      return Promise.all([
        fetchJSON('/article/posts-index.json').then(requireIndex),
        fetchJSON('/article/' + encodeURIComponent(slug) + '/post-data.json')
      ]).then(function (results) {
        var index = results[0], detail = results[1];
        if (!detail || detail.slug !== slug || !detail.body || !detail.labels ||
            !index.some(function (p) { return p.slug === slug; })) {
          throw new Error('Missing article detail');
        }
        return index.map(function (p) { return p.slug === slug ? detail : p; });
      });
    }
    if (listing || (routeLang === 'hi' && ['/hi/','/hi/news/','/hi/india/','/hi/politics/'].indexOf(location.pathname) >= 0)) return fetchJSON('/article/posts-index.json').then(requireIndex);
    return fetchJSON('/article/ticker-index.json').then(requireIndex);
  }

  loadPostsForPage()
    .catch(function () { return fetchJSON('/data/posts.json').then(requireIndex); })
    .then(function (data) { postsCache = data; renderPostsUI(data); })
    .catch(function () {});

  /* Branded bilingual push alert prompt wired directly to OneSignal v16 */
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(function (OneSignal) {
    try {
      if (typeof Notification === 'undefined') return;
      if (OneSignal.Notifications && OneSignal.Notifications.isPushSupported && !OneSignal.Notifications.isPushSupported()) return;

      var COOLDOWN_MS = 24 * 60 * 60 * 1000;
      var LATER_KEY = 'indidesk_push_later_at';
      var promptText = {
        en: {
          title: 'Breaking News & Job Alerts',
          msg: 'Get instant verified updates from IndiDesk.in for news, govt jobs, schemes & tax rules.',
          allow: 'Allow Alerts',
          later: 'Later',
          close: 'Close',
          loading: 'Enabling...',
          ok: 'Subscribed! You will receive instant updates from IndiDesk.in.',
          denied: 'Blocked in browser settings. Tap the icon in the address bar → Notifications → Allow.'
        },
        hi: {
          title: 'ताज़ा ख़बरें और नौकरी अलर्ट',
          msg: 'IndiDesk.in से समाचार, सरकारी नौकरी, योजनाओं और टैक्स नियमों के तुरंत सत्यापित अपडेट पाएँ।',
          allow: 'अलर्ट चालू करें',
          later: 'बाद में',
          close: 'बंद करें',
          loading: 'चालू हो रहा है...',
          ok: 'अलर्ट चालू हो गए! अब आपको IndiDesk.in से तुरंत अपडेट मिलेंगे।',
          denied: 'ब्राउज़र सेटिंग में नोटिफ़िकेशन ब्लॉक हैं। एड्रेस बार आइकन → Notifications → Allow करें।'
        }
      };

      var box = null;
      var statusState = 'idle';

      function getLangText() {
        return promptText[curLang === 'hi' ? 'hi' : 'en'];
      }

      function hidePrompt() {
        if (!box) return;
        box.classList.remove('show');
        setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }, 260);
      }

      function syncPromptCopy() {
        if (!box) return;
        var pt = getLangText();
        var tEl = box.querySelector('.id-push-title');
        var mEl = box.querySelector('.id-push-msg');
        var aEl = box.querySelector('.id-push-btn-allow');
        var lEl = box.querySelector('.id-push-btn-later');
        if (tEl) tEl.textContent = pt.title;
        if (mEl) {
          mEl.textContent = statusState === 'ok' ? pt.ok : (statusState === 'denied' ? pt.denied : pt.msg);
        }
        if (aEl) aEl.textContent = aEl.disabled ? pt.loading : pt.allow;
        if (lEl) lEl.textContent = statusState === 'denied' ? pt.close : pt.later;
      }

      function showPrompt() {
        if (box) return;
        if (Notification.permission !== 'default') return;
        if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn) return;
        try {
          var lastLater = parseInt(localStorage.getItem(LATER_KEY) || '0', 10);
          if (lastLater && (Date.now() - lastLater) < COOLDOWN_MS) return;
        } catch (e) {}

        var pt = getLangText();
        box = document.createElement('div');
        box.className = 'id-push-prompt';
        box.id = 'id-push-prompt';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-live', 'polite');
        box.innerHTML =
          '<div class="id-push-row">' +
            '<span class="id-push-ico">' + logoSvg(36, '#101D35') + '</span>' +
            '<div class="id-push-copy">' +
              '<p class="id-push-title">' + pt.title + '</p>' +
              '<p class="id-push-msg">' + pt.msg + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="id-push-actions">' +
            '<button class="id-push-btn-later" type="button">' + pt.later + '</button>' +
            '<button class="id-push-btn-allow" type="button">' + pt.allow + '</button>' +
          '</div>';
        document.body.appendChild(box);
        requestAnimationFrame(function () { if (box) box.classList.add('show'); });

        var laterBtn = box.querySelector('.id-push-btn-later');
        var allowBtn = box.querySelector('.id-push-btn-allow');
        var msgEl = box.querySelector('.id-push-msg');

        laterBtn.addEventListener('click', function () {
          try { localStorage.setItem(LATER_KEY, String(Date.now())); } catch (e) {}
          hidePrompt();
        });

        allowBtn.addEventListener('click', async function () {
          var cur = getLangText();
          allowBtn.disabled = true;
          allowBtn.textContent = cur.loading;
          try {
            if (OneSignal.Notifications && OneSignal.Notifications.requestPermission) {
              await OneSignal.Notifications.requestPermission();
            } else {
              await Notification.requestPermission();
            }
            if (Notification.permission === 'granted') {
              try {
                if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optIn) {
                  await OneSignal.User.PushSubscription.optIn();
                }
              } catch (e) {}
              statusState = 'ok';
              msgEl.className = 'id-push-msg ok';
              msgEl.textContent = getLangText().ok;
              var act = box.querySelector('.id-push-actions');
              if (act) act.style.display = 'none';
              setTimeout(hidePrompt, 2200);
            } else if (Notification.permission === 'denied') {
              statusState = 'denied';
              msgEl.className = 'id-push-msg err';
              msgEl.textContent = getLangText().denied;
              allowBtn.style.display = 'none';
              laterBtn.textContent = getLangText().close;
            } else {
              allowBtn.disabled = false;
              allowBtn.textContent = getLangText().allow;
            }
          } catch (err) {
            allowBtn.disabled = false;
            allowBtn.textContent = getLangText().allow;
            if (Notification.permission === 'denied') {
              statusState = 'denied';
              msgEl.className = 'id-push-msg err';
              msgEl.textContent = getLangText().denied;
              allowBtn.style.display = 'none';
              laterBtn.textContent = getLangText().close;
            }
          }
        });
      }

      window.addEventListener('indidesk:langchange', syncPromptCopy);
      if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.addEventListener) {
        OneSignal.User.PushSubscription.addEventListener('change', function (ev) {
          if (ev && ev.current && ev.current.optedIn) hidePrompt();
        });
      }

      if (Notification.permission === 'default') {
        var readyAt = Date.now() + 15000;
        var pending = false;
        function analyticsChoiceComplete() {
          var consent = document.getElementById('id-analytics-consent');
          return consent && consent.hidden && /^(granted|denied)$/.test(consent.getAttribute('data-indidesk-analytics-choice') || '');
        }
        function maybeShowPrompt() {
          if (pending || box || Notification.permission !== 'default') return;
          if (!analyticsChoiceComplete()) return;
          var delay = Math.max(0, readyAt - Date.now());
          pending = true;
          setTimeout(function () {
            pending = false;
            if (analyticsChoiceComplete() && document.visibilityState === 'visible') showPrompt();
          }, delay);
        }
        setTimeout(maybeShowPrompt, 15000);
        document.addEventListener('click', function (event) {
          if (event.target.closest && event.target.closest('#id-analytics-accept, #id-analytics-decline')) {
            // Choice is processed in analytics.js before this deferred check.
            setTimeout(maybeShowPrompt, 0);
          }
        });
        document.addEventListener('visibilitychange', maybeShowPrompt);
      }
    } catch (e) {}
  });
})();



/* Load independent consent UI without changing the existing navigation or calculators. */
(function () {
  if (window.location.origin !== 'https://indidesk.in') return;
  var script = document.createElement('script');
  script.async = true;
  script.src = '/assets/analytics.js';
  document.head.appendChild(script);
})();
