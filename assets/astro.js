/* IndiDesk.in bilingual Astrology & Rashifal hub (/astro/) */
(function () {
  var SIGNS = [
    {
      id: 'aries', symbol: '\u2648',
      en: 'Aries', hi: '\u092e\u0947\u0937 (Mesh)',
      datesEn: '21 Mar – 19 Apr', datesHi: '21 मार्च – 19 अप्रैल',
      elementEn: 'Fire', elementHi: 'अग्नि',
      planetEn: 'Mars (Mangal)', planetHi: 'मंगल',
      colorEn: 'Coral Red', colorHi: 'लाल',
      number: '9',
      dailyEn: 'Focus energy on one clear priority rather than rushing multiple tasks. Calm communication helps keep workplace discussions constructive.',
      dailyHi: 'एक साथ कई कामों की जल्दबाज़ी के बजाय एक स्पष्ट प्राथमिकता पर ध्यान दें। शांत संवाद से कार्यस्थल पर सहयोग बना रहेगा।',
      weeklyEn: 'A steady week for starting organised routines and clearing pending paperwork. Avoid impulsive spending toward the weekend.',
      weeklyHi: 'व्यक्तिगत दिनचर्या व्यवस्थित करने और लंबित कागज़ी काम निपटाने के लिए संतुलित सप्ताह है। सप्ताहांत में बिना सोचे खर्च से बचें।',
      monthlyEn: 'Patience and consistent follow-through bring better results than quick leaps. Review personal goals and keep health habits grounded.',
      monthlyHi: 'जल्दबाज़ी के बजाय धैर्य और निरंतर प्रयास बेहतर परिणाम देंगे। अपने लक्ष्यों की समीक्षा करें और स्वास्थ्य संबंधी आदतें नियमित रखें।'
    },
    {
      id: 'taurus', symbol: '\u2649',
      en: 'Taurus', hi: '\u0935\u0943\u0937\u092d (Vrishabha)',
      datesEn: '20 Apr – 20 May', datesHi: '20 अप्रैल – 20 मई',
      elementEn: 'Earth', elementHi: 'पृथ्वी',
      planetEn: 'Venus (Shukra)', planetHi: 'शुक्र',
      colorEn: 'Ivory White', colorHi: 'सफ़ेद',
      number: '6',
      dailyEn: 'Practical planning works in your favour. Take time to check details in budgets, bills, or family commitments before confirming.',
      dailyHi: 'व्यावहारिक योजना आपके पक्ष में रहेगी। बजट, बिल या पारिवारिक ज़िम्मेदारियों से पहले सभी विवरण ध्यान से जाँच लें।',
      weeklyEn: 'Steady progress at work pairs well with quiet time at home. Reconnecting with close friends can refresh your outlook.',
      weeklyHi: 'काम में स्थिर प्रगति के साथ घर पर शांत समय अच्छा रहेगा। करीबी मित्रों से बातचीत मानसिक ताज़गी दे सकती है।',
      monthlyEn: 'Focus on long-term stability—saving habits, skill building, and measured decisions serve you better than short-term noise.',
      monthlyHi: 'दीर्घकालिक स्थिरता पर ध्यान दें—बचत की आदत, कौशल विकास और संतुलित निर्णय अधिक उपयोगी रहेंगे।'
    },
    {
      id: 'gemini', symbol: '\u264a',
      en: 'Gemini', hi: '\u092e\u093f\u0925\u0941\u0928 (Mithuna)',
      datesEn: '21 May – 20 Jun', datesHi: '21 मई – 20 जून',
      elementEn: 'Air', elementHi: 'वायु',
      planetEn: 'Mercury (Budh)', planetHi: 'बुध',
      colorEn: 'Mint Green', colorHi: 'हरा',
      number: '5',
      dailyEn: 'Conversations and writing tasks flow easily today. Double-check messages and schedules to avoid small misunderstandings.',
      dailyHi: 'आज बातचीत और लेखन से जुड़े कार्य सहज रहेंगे। छोटी गलतफहमी से बचने के लिए संदेश और समय-सारणी दोबारा जाँच लें।',
      weeklyEn: 'Curiosity opens useful learning opportunities. Keep a short written checklist so promising ideas turn into finished work.',
      weeklyHi: 'जिज्ञासा से सीखने के अच्छे अवसर मिल सकते हैं। अच्छे विचारों को पूरा करने के लिए छोटी कार्यसूची बनाकर चलें।',
      monthlyEn: 'Strong communication supports teamwork and study plans. Balance busy social commitments with restful offline hours.',
      monthlyHi: 'प्रभावी संवाद टीमवर्क और पढ़ाई की योजनाओं को सहारा देगा। व्यस्त दिनचर्या के साथ आराम का समय भी ज़रूर रखें।'
    },
    {
      id: 'cancer', symbol: '\u264b',
      en: 'Cancer', hi: '\u0915\u0930\u094d\u0915 (Karka)',
      datesEn: '21 Jun – 22 Jul', datesHi: '21 जून – 22 जुलाई',
      elementEn: 'Water', elementHi: 'जल',
      planetEn: 'Moon (Chandra)', planetHi: 'चंद्र',
      colorEn: 'Pearl Silver', colorHi: 'चाँदी / सफ़ेद',
      number: '2',
      dailyEn: 'Trust steady reflection over snap reactions. Home and family matters benefit from patient listening today.',
      dailyHi: 'तुरंत प्रतिक्रिया देने के बजाय शांत चिंतन करें। घर और परिवार से जुड़े विषयों में धैर्य से सुनना सहायक रहेगा।',
      weeklyEn: 'Emotional balance helps you handle changing plans smoothly. Setting gentle boundaries preserves your energy.',
      weeklyHi: 'संतुलित दृष्टिकोण बदलती योजनाओं को आसानी से संभालने में मदद करेगा। अनावश्यक थकान से बचने के लिए समय की सीमा तय करें।',
      monthlyEn: 'A supportive month for nurturing home routines, financial discipline, and meaningful conversations with loved ones.',
      monthlyHi: 'घरेलू दिनचर्या, वित्तीय अनुशासन और अपनों के साथ सार्थक बातचीत के लिए यह संतुलित महीना है।'
    },
    {
      id: 'leo', symbol: '\u264c',
      en: 'Leo', hi: '\u0938\u093f\u0902\u0939 (Simha)',
      datesEn: '23 Jul – 22 Aug', datesHi: '23 जुलाई – 22 अगस्त',
      elementEn: 'Fire', elementHi: 'अग्नि',
      planetEn: 'Sun (Surya)', planetHi: 'सूर्य',
      colorEn: 'Amber Gold', colorHi: 'सुनहरा',
      number: '1',
      dailyEn: 'Confidence shines best when paired with openness to feedback. Give credit generously in group efforts.',
      dailyHi: 'आत्मविश्वास के साथ दूसरों के सुझाव सुनने से बेहतर परिणाम मिलेंगे। सामूहिक काम में सहयोगियों की सराहना करें।',
      weeklyEn: 'Creative projects and presentations gain positive momentum. Keep schedules realistic so promises remain easy to meet.',
      weeklyHi: 'रचनात्मक कार्यों और प्रस्तुतियों में अच्छी गति रहेगी। वादे पूरे करना आसान रहे, इसके लिए समय-सारणी व्यावहारिक रखें।',
      monthlyEn: 'Leadership opportunities come from steady consistency rather than loud gestures. Prioritise sleep and hydration alongside ambition.',
      monthlyHi: 'निरंतर प्रयास और विश्वसनीयता से नेतृत्व के अवसर बढ़ेंगे। महत्वाकांक्षा के साथ पर्याप्त नींद और स्वास्थ्य का भी ध्यान रखें।'
    },
    {
      id: 'virgo', symbol: '\u264d',
      en: 'Virgo', hi: '\u0915\u0928\u094d\u092f\u093e (Kanya)',
      datesEn: '23 Aug – 22 Sep', datesHi: '23 अगस्त – 22 सितंबर',
      elementEn: 'Earth', elementHi: 'पृथ्वी',
      planetEn: 'Mercury (Budh)', planetHi: 'बुध',
      colorEn: 'Olive Green', colorHi: 'हल्का हरा',
      number: '5',
      dailyEn: 'Attention to detail helps resolve a lingering task cleanly. Avoid over-editing minor flaws once work is ready.',
      dailyHi: 'बारीकियों पर ध्यान देने से कोई लंबित काम सफ़ाई से पूरा हो सकता है। तैयार काम में अनावश्यक बदलाव करने से बचें।',
      weeklyEn: 'A productive window for organising files, reviewing monthly expenses, and refining everyday habits.',
      weeklyHi: 'दस्तावेज़ व्यवस्थित करने, मासिक खर्च की समीक्षा करने और रोज़मर्रा की आदतें सुधारने के लिए अच्छा सप्ताह है।',
      monthlyEn: 'Methodical effort pays off steadily. Celebrate small milestones instead of holding yourself to perfection every day.',
      monthlyHi: 'योजनाबद्ध मेहनत से निरंतर प्रगति मिलेगी। हर काम को पूर्ण मानने के दबाव के बजाय छोटे लक्ष्यों की सफलता भी सराहें।'
    },
    {
      id: 'libra', symbol: '\u264e',
      en: 'Libra', hi: '\u0924\u0941\u0932\u093e (Tula)',
      datesEn: '23 Sep – 22 Oct', datesHi: '23 सितंबर – 22 अक्टूबर',
      elementEn: 'Air', elementHi: 'वायु',
      planetEn: 'Venus (Shukra)', planetHi: 'शुक्र',
      colorEn: 'Sky Blue', colorHi: 'आसमानी',
      number: '6',
      dailyEn: 'Balanced judgment helps smooth out differing viewpoints. Pick a clear decision deadline rather than hesitating too long.',
      dailyHi: 'संतुलित सोच से अलग-अलग विचारों के बीच तालमेल बैठाना आसान होगा। अधिक सोचने के बजाय निर्णय की एक तय समय-सीमा रखें।',
      weeklyEn: 'Partnerships and collaborative tasks thrive on honest, polite check-ins. Make room for hobbies that restore calm.',
      weeklyHi: 'साझेदारी और टीमवर्क में स्पष्ट एवं विनम्र संवाद लाभ देगा। मानसिक सुकून के लिए अपनी पसंदीदा गतिविधियों को भी समय दें।',
      monthlyEn: 'Focus on fairness across work and personal life. Reviewing recurring commitments helps free up valuable time.',
      monthlyHi: 'कार्य और व्यक्तिगत जीवन में संतुलन बनाए रखें। अनावश्यक ज़िम्मेदारियों की समीक्षा करने से उपयोगी समय बचेगा।'
    },
    {
      id: 'scorpio', symbol: '\u264f',
      en: 'Scorpio', hi: '\u0935\u0943\u0936\u094d\u091a\u093f\u0915 (Vrishchika)',
      datesEn: '23 Oct – 21 Nov', datesHi: '23 अक्टूबर – 21 नवंबर',
      elementEn: 'Water', elementHi: 'जल',
      planetEn: 'Mars (Mangal)', planetHi: 'मंगल',
      colorEn: 'Deep Maroon', colorHi: 'गहरा लाल / मैरून',
      number: '9',
      dailyEn: 'Quiet concentration brings breakthroughs on complex problems. Share expectations clearly instead of keeping assumptions unspoken.',
      dailyHi: 'शांत एकाग्रता से जटिल समस्याओं का हल मिल सकता है। बातों को मन में रखने के बजाय अपनी अपेक्षाएँ स्पष्ट रूप से साझा करें।',
      weeklyEn: 'Research, deep study, and careful financial planning are favoured. Let go of minor frustrations that drain focus.',
      weeklyHi: 'शोध, गहन अध्ययन और सावधानीपूर्ण वित्तीय योजना के लिए अनुकूल समय है। ध्यान भटकाने वाली छोटी बातों को जाने दें।',
      monthlyEn: 'Steady transformation comes from shedding outdated habits one step at a time. Trust verified facts over rumours.',
      monthlyHi: 'पुरानी आदतों को धीरे-धीरे बदलने से सकारात्मक सुधार आएगा। अफ़वाहों के बजाय पुष्ट तथ्यों पर भरोसा करें।'
    },
    {
      id: 'sagittarius', symbol: '\u2650',
      en: 'Sagittarius', hi: '\u0927\u0928\u0941 (Dhanu)',
      datesEn: '22 Nov – 21 Dec', datesHi: '22 नवंबर – 21 दिसंबर',
      elementEn: 'Fire', elementHi: 'अग्नि',
      planetEn: 'Jupiter (Guru)', planetHi: 'गुरु',
      colorEn: 'Saffron Yellow', colorHi: 'पीला / केसरिया',
      number: '3',
      dailyEn: 'Optimism encourages fresh ideas, while a quick reality check keeps timelines realistic. Travel or reading sparks perspective.',
      dailyHi: 'सकारात्मक दृष्टिकोण नए विचारों को प्रेरित करेगा, वहीं व्यावहारिक जाँच से समय-सीमा संतुलित रहेगी। पढ़ाई या यात्रा से नया नजरिया मिल सकता है।',
      weeklyEn: 'Good momentum for learning, mentoring, or planning upcoming trips. Confirm practical bookings and details early.',
      weeklyHi: 'सीखने, मार्गदर्शन करने या आगामी यात्रा की योजना बनाने के लिए अच्छा समय है। बुकिंग व जरूरी विवरण समय पर पक्के करें।',
      monthlyEn: 'Aim high while keeping weekly action steps measurable. Thoughtful pacing helps you finish what you start.',
      monthlyHi: 'बड़े लक्ष्य रखें, लेकिन साप्ताहिक कदम छोटे और मापने योग्य रखें। संतुलित गति से शुरुआत किए गए काम पूरे होंगे।'
    },
    {
      id: 'capricorn', symbol: '\u2651',
      en: 'Capricorn', hi: '\u092e\u0915\u0930 (Makara)',
      datesEn: '22 Dec – 19 Jan', datesHi: '22 दिसंबर – 19 जनवरी',
      elementEn: 'Earth', elementHi: 'पृथ्वी',
      planetEn: 'Saturn (Shani)', planetHi: 'शनि',
      colorEn: 'Slate Navy', colorHi: 'गहरा नीला / स्लेटी',
      number: '8',
      dailyEn: 'Disciplined effort clears high-priority tasks steadily. Step away briefly during the day to recharge your focus.',
      dailyHi: 'अनुशासित मेहनत से जरूरी काम लगातार आगे बढ़ेंगे। एकाग्रता बनाए रखने के लिए दिन के बीच थोड़ा विश्राम लें।',
      weeklyEn: 'Career structure, documentation, and prudent planning take centre stage. Reliable follow-up builds lasting trust.',
      weeklyHi: 'करियर योजना, दस्तावेज़ और सावधानीपूर्ण तैयारी महत्वपूर्ण रहेगी। समय पर कार्य पूरा करने से भरोसा बढ़ता है।',
      monthlyEn: 'Long-term thinking pays dividends. Balance responsibility with warmth toward family and moments of genuine rest.',
      monthlyHi: 'दीर्घकालिक सोच से लाभ होगा। ज़िम्मेदारियों के साथ परिवार के प्रति स्नेह और वास्तविक विश्राम के बीच संतुलन रखें।'
    },
    {
      id: 'aquarius', symbol: '\u2652',
      en: 'Aquarius', hi: '\u0915\u0941\u0902\u092d (Kumbha)',
      datesEn: '20 Jan – 18 Feb', datesHi: '20 जनवरी – 18 फरवरी',
      elementEn: 'Air', elementHi: 'वायु',
      planetEn: 'Saturn (Shani)', planetHi: 'शनि',
      colorEn: 'Electric Teal', colorHi: 'फ़िरोज़ी / नीला',
      number: '8',
      dailyEn: 'Independent thinking helps spot smart shortcuts. Test new ideas on a small scale before rolling them out widely.',
      dailyHi: 'स्वतंत्र सोच से उपयोगी समाधान मिल सकते हैं। नए विचारों को बड़े स्तर पर लागू करने से पहले छोटे स्तर पर परखें।',
      weeklyEn: 'Community initiatives, technology projects, and group brainstorming go well. Keep agreements clear and documented.',
      weeklyHi: 'सामुदायिक पहल, तकनीक से जुड़े कार्य और समूह चर्चा अच्छी रहेगी। समझौतों और बातों को स्पष्ट एवं लिखित रखें।',
      monthlyEn: 'Original ideas thrive when paired with consistent execution. Stay connected with friends who challenge and support you.',
      monthlyHi: 'मौलिक विचार तभी सफल होते हैं जब उन पर लगातार काम किया जाए। ऐसे मित्रों से जुड़े रहें जो सकारात्मक सहयोग दें।'
    },
    {
      id: 'pisces', symbol: '\u2653',
      en: 'Pisces', hi: '\u092e\u0940\u0928 (Meena)',
      datesEn: '19 Feb – 20 Mar', datesHi: '19 फरवरी – 20 मार्च',
      elementEn: 'Water', elementHi: 'जल',
      planetEn: 'Jupiter (Guru)', planetHi: 'गुरु',
      colorEn: 'Sea Green', colorHi: 'समुद्री हरा / हल्का पीला',
      number: '3',
      dailyEn: 'Empathy strengthens conversations today. Ground creative inspiration with one simple, concrete next step.',
      dailyHi: 'सहानुभूतिपूर्ण व्यवहार आज संवाद को मजबूत बनाएगा। रचनात्मक विचारों को आगे बढ़ाने के लिए एक सरल और ठोस कदम चुनें।',
      weeklyEn: 'Reflection, artistic focus, and calm routines bring clarity. Double-check deadlines so nothing important slips through.',
      weeklyHi: 'चिंतन, कलात्मक कार्य और शांत दिनचर्या से स्पष्टता मिलेगी। जरूरी अंतिम तिथियों की दोबारा जाँच करना न भूलें।',
      monthlyEn: 'A gentle month for steady learning, kindness, and simplifying clutter—both digital and financial.',
      monthlyHi: 'लगातार सीखने, सौम्यता और अनावश्यक डिजिटल या वित्तीय उलझनों को सरल बनाने के लिए अच्छा महीना है।'
    }
  ];

  var UI = {
    en: {
      h1: 'Astrology & Horoscope (Rashifal)',
      sub: 'Traditional zodiac profiles and general daily, weekly, and monthly themes in English and Hindi.',
      daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly',
      element: 'Element', planet: 'Ruling Planet', color: 'Theme Colour', luckyNum: 'Lucky Number',
      articlesHead: 'Astro & Rashifal Guides',
      empty: 'No Astro articles published yet. Explore the 12 zodiac signs above or check back soon.',
      disclaimerTitle: 'Informational & Cultural Note',
      disclaimerBody: 'Astrology and rashifal themes on IndiDesk.in are provided purely for traditional, cultural, and general entertainment reading. They are not scientific predictions and should not be treated as financial, medical, legal, or career advice.'
    },
    hi: {
      h1: 'ज्योतिष और राशिफल (Astro & Rashifal)',
      sub: 'अंग्रेज़ी और हिंदी में 12 राशियों का पारंपरिक परिचय तथा सामान्य दैनिक, साप्ताहिक और मासिक संकेत।',
      daily: 'दैनिक', weekly: 'साप्ताहिक', monthly: 'मासिक',
      element: 'तत्व', planet: 'स्वामी ग्रह', color: 'थीम रंग', luckyNum: 'शुभ अंक',
      articlesHead: 'ज्योतिष और राशिफल लेख',
      empty: 'इस अनुभाग में अभी कोई लेख प्रकाशित नहीं हुआ है। ऊपर दी गई 12 राशियों का विवरण पढ़ें।',
      disclaimerTitle: 'सूचनात्मक एवं सांस्कृतिक नोट',
      disclaimerBody: 'IndiDesk.in पर ज्योतिष और राशिफल से जुड़ी सामग्री केवल पारंपरिक, सांस्कृतिक और सामान्य पठन/मनोरंजन के उद्देश्य से दी जाती है। इसे वैज्ञानिक भविष्यवाणी अथवा वित्तीय, चिकित्सीय, कानूनी या करियर सलाह न मानें।'
    }
  };

  var selectedId = 'aries';
  var period = 'daily';

  function getLang() {
    var attr = document.documentElement.getAttribute('data-indidesk-lang');
    if (attr === 'hi' || attr === 'en') return attr;
    try { return localStorage.getItem('indidesk_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
  }

  function render() {
    var lang = getLang();
    var u = UI[lang];
    var h1 = document.getElementById('astro-heading');
    var sub = document.getElementById('astro-sub');
    var artH = document.getElementById('astro-articles-heading');
    var empty = document.getElementById('astro-empty-msg');
    var dTitle = document.getElementById('astro-disc-title');
    var dBody = document.getElementById('astro-disc-body');
    if (h1) h1.textContent = u.h1;
    if (sub) sub.textContent = u.sub;
    if (artH) artH.textContent = u.articlesHead;
    if (empty) empty.textContent = u.empty;
    if (dTitle) dTitle.textContent = u.disclaimerTitle;
    if (dBody) dBody.textContent = u.disclaimerBody;

    document.querySelectorAll('[data-astro-period]').forEach(function (btn) {
      var p = btn.getAttribute('data-astro-period');
      btn.textContent = u[p];
      btn.classList.toggle('active', p === period);
      btn.setAttribute('aria-pressed', p === period ? 'true' : 'false');
    });

    var grid = document.getElementById('astro-grid');
    if (grid) {
      grid.innerHTML = SIGNS.map(function (s) {
        var active = s.id === selectedId ? ' active' : '';
        var name = lang === 'hi' ? s.hi : s.en;
        var dates = lang === 'hi' ? s.datesHi : s.datesEn;
        var elem = lang === 'hi' ? s.elementHi : s.elementEn;
        return '<button type="button" class="astro-sign-card' + active + '" data-astro-sign="' + s.id + '">' +
          '<span class="astro-symbol" aria-hidden="true">' + s.symbol + '</span>' +
          '<span class="astro-sign-name">' + name + '</span>' +
          '<span class="astro-sign-dates">' + dates + '</span>' +
          '<span class="astro-sign-elem">' + elem + '</span>' +
        '</button>';
      }).join('');
      grid.querySelectorAll('[data-astro-sign]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedId = btn.getAttribute('data-astro-sign');
          render();
          var detail = document.getElementById('astro-detail');
          if (detail && window.innerWidth < 768) {
            detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });
      });
    }

    var detail = document.getElementById('astro-detail');
    var s = SIGNS.filter(function (x) { return x.id === selectedId; })[0] || SIGNS[0];
    if (detail) {
      var key = period + (lang === 'hi' ? 'Hi' : 'En');
      detail.innerHTML =
        '<div class="astro-detail-head">' +
          '<span class="astro-detail-symbol" aria-hidden="true">' + s.symbol + '</span>' +
          '<div>' +
            '<h2>' + (lang === 'hi' ? s.hi : s.en) + ' — ' + u[period] + '</h2>' +
            '<p class="astro-detail-dates">' + (lang === 'hi' ? s.datesHi : s.datesEn) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="astro-detail-text">' + s[key] + '</p>' +
        '<div class="astro-meta-grid">' +
          '<div><span>' + u.element + '</span><strong>' + (lang === 'hi' ? s.elementHi : s.elementEn) + '</strong></div>' +
          '<div><span>' + u.planet + '</span><strong>' + (lang === 'hi' ? s.planetHi : s.planetEn) + '</strong></div>' +
          '<div><span>' + u.color + '</span><strong>' + (lang === 'hi' ? s.colorHi : s.colorEn) + '</strong></div>' +
          '<div><span>' + u.luckyNum + '</span><strong>' + s.number + '</strong></div>' +
        '</div>' +
        '<div class="astro-report-actions astro-detail-actions" style="margin:14px 0 0;">' +
          '<div class="astro-report-btns">' +
            '<button type="button" id="rashifal-pdf-btn" class="astro-btn astro-pdf-btn">' + (lang === 'hi' ? '↓ PDF डाउनलोड करें' : '↓ Download / Save PDF') + '</button>' +
            '<button type="button" id="rashifal-copy-btn" class="astro-btn-sec">' + (lang === 'hi' ? 'कॉपी करें' : 'Copy') + '</button>' +
          '</div>' +
        '</div>';
      var pdfBtn = document.getElementById('rashifal-pdf-btn');
      if (pdfBtn) {
        pdfBtn.addEventListener('click', function () {
          var ph = document.getElementById('astro-print-header');
          if (!ph) {
            ph = document.createElement('div');
            ph.id = 'astro-print-header';
            ph.className = 'astro-print-header';
            var hero = document.querySelector('.astro-hero');
            if (hero && hero.parentNode) hero.parentNode.insertBefore(ph, hero);
          }
          var nowIst = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
          ph.innerHTML =
            '<div class="astro-ph-top"><strong>IndiDesk<span>.in</span></strong><span>' + nowIst + '</span></div>' +
            '<div class="astro-ph-title">' + (lang === 'hi' ? s.hi : s.en) + ' — ' + u[period] + ' Rashifal</div>' +
            '<div class="astro-ph-meta">' + (lang === 'hi' ? s.datesHi : s.datesEn) + '</div>';
          var orig = document.title;
          document.title = 'IndiDesk-Rashifal-' + s.id + '-' + period;
          var restore = function () { document.title = orig; window.removeEventListener('afterprint', restore); };
          window.addEventListener('afterprint', restore);
          window.print();
          setTimeout(restore, 1500);
        });
      }
      var copyBtn = document.getElementById('rashifal-copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var txt = (lang === 'hi' ? s.hi : s.en) + ' — ' + u[period] + ' (' + (lang === 'hi' ? s.datesHi : s.datesEn) + ')\n' + s[key] + '\n' + u.element + ': ' + (lang === 'hi' ? s.elementHi : s.elementEn) + ' | ' + u.planet + ': ' + (lang === 'hi' ? s.planetHi : s.planetEn) + ' | ' + u.luckyNum + ': ' + s.number + '\nIndiDesk.in/astro/';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(function () {
              copyBtn.textContent = lang === 'hi' ? 'कॉपी ✓' : 'Copied ✓';
              setTimeout(function () { copyBtn.textContent = lang === 'hi' ? 'कॉपी करें' : 'Copy'; }, 1500);
            });
          }
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-astro-period]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        period = btn.getAttribute('data-astro-period');
        render();
      });
    });
    render();
  });
  window.addEventListener('indidesk:langchange', render);
})();
