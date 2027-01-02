/* IndiDesk.in Client-Side Vedic Astronomy & Jyotish Engine
 * Uses Meeus solar/lunar/planetary approximations + Lahiri (Chitra Paksha) Ayanamsa.
 * Provided for traditional, cultural, and informational reading only.
 */
(function (root) {
  'use strict';

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;
  function norm360(x) { var r = x % 360; return r < 0 ? r + 360 : r; }
  function sinD(d) { return Math.sin(d * DEG); }
  function cosD(d) { return Math.cos(d * DEG); }
  function tanD(d) { return Math.tan(d * DEG); }
  function atan2D(y, x) { return norm360(Math.atan2(y, x) * RAD); }

  var RASHIS = [
    { id: 'aries', en: 'Aries', hi: 'मेष', sym: '♈', lord: 2, elemEn: 'Fire', elemHi: 'अग्नि', varna: 1, vashya: 'chatushpada', datesEn: '21 Mar – 19 Apr', datesHi: '21 मार्च – 19 अप्रैल' },
    { id: 'taurus', en: 'Taurus', hi: 'वृषभ', sym: '♉', lord: 5, elemEn: 'Earth', elemHi: 'पृथ्वी', varna: 2, vashya: 'chatushpada', datesEn: '20 Apr – 20 May', datesHi: '20 अप्रैल – 20 मई' },
    { id: 'gemini', en: 'Gemini', hi: 'मिथुन', sym: '♊', lord: 3, elemEn: 'Air', elemHi: 'वायु', varna: 3, vashya: 'nara', datesEn: '21 May – 20 Jun', datesHi: '21 मई – 20 जून' },
    { id: 'cancer', en: 'Cancer', hi: 'कर्क', sym: '♋', lord: 1, elemEn: 'Water', elemHi: 'जल', varna: 0, vashya: 'jalachara', datesEn: '21 Jun – 22 Jul', datesHi: '21 जून – 22 जुलाई' },
    { id: 'leo', en: 'Leo', hi: 'सिंह', sym: '♌', lord: 0, elemEn: 'Fire', elemHi: 'अग्नि', varna: 1, vashya: 'vanachara', datesEn: '23 Jul – 22 Aug', datesHi: '23 जुलाई – 22 अगस्त' },
    { id: 'virgo', en: 'Virgo', hi: 'कन्या', sym: '♍', lord: 3, elemEn: 'Earth', elemHi: 'पृथ्वी', varna: 2, vashya: 'nara', datesEn: '23 Aug – 22 Sep', datesHi: '23 अगस्त – 22 सितंबर' },
    { id: 'libra', en: 'Libra', hi: 'तुला', sym: '♎', lord: 5, elemEn: 'Air', elemHi: 'वायु', varna: 3, vashya: 'nara', datesEn: '23 Sep – 22 Oct', datesHi: '23 सितंबर – 22 अक्टूबर' },
    { id: 'scorpio', en: 'Scorpio', hi: 'वृश्चिक', sym: '♏', lord: 2, elemEn: 'Water', elemHi: 'जल', varna: 0, vashya: 'keeta', datesEn: '23 Oct – 21 Nov', datesHi: '23 अक्टूबर – 21 नवंबर' },
    { id: 'sagittarius', en: 'Sagittarius', hi: 'धनु', sym: '♐', lord: 4, elemEn: 'Fire', elemHi: 'अग्नि', varna: 1, vashya: 'nara', datesEn: '22 Nov – 21 Dec', datesHi: '22 नवंबर – 21 दिसंबर' },
    { id: 'capricorn', en: 'Capricorn', hi: 'मकर', sym: '♑', lord: 6, elemEn: 'Earth', elemHi: 'पृथ्वी', varna: 2, vashya: 'jalachara', datesEn: '22 Dec – 19 Jan', datesHi: '22 दिसंबर – 19 जनवरी' },
    { id: 'aquarius', en: 'Aquarius', hi: 'कुंभ', sym: '♒', lord: 6, elemEn: 'Air', elemHi: 'वायु', varna: 3, vashya: 'nara', datesEn: '20 Jan – 18 Feb', datesHi: '20 जनवरी – 18 फरवरी' },
    { id: 'pisces', en: 'Pisces', hi: 'मीन', sym: '♓', lord: 4, elemEn: 'Water', elemHi: 'जल', varna: 0, vashya: 'jalachara', datesEn: '19 Feb – 20 Mar', datesHi: '19 फरवरी – 20 मार्च' }
  ];

  // Planetary index: 0 Sun, 1 Moon, 2 Mars, 3 Mercury, 4 Jupiter, 5 Venus, 6 Saturn, 7 Rahu, 8 Ketu
  var PLANETS = [
    { key: 'sun', en: 'Sun', hi: 'सूर्य', shortEn: 'Su', shortHi: 'सू' },
    { key: 'moon', en: 'Moon', hi: 'चंद्र', shortEn: 'Mo', shortHi: 'चं' },
    { key: 'mars', en: 'Mars', hi: 'मंगल', shortEn: 'Ma', shortHi: 'मं' },
    { key: 'mercury', en: 'Mercury', hi: 'बुध', shortEn: 'Me', shortHi: 'बु' },
    { key: 'jupiter', en: 'Jupiter', hi: 'गुरु', shortEn: 'Ju', shortHi: 'गु' },
    { key: 'venus', en: 'Venus', hi: 'शुक्र', shortEn: 'Ve', shortHi: 'शु' },
    { key: 'saturn', en: 'Saturn', hi: 'शनि', shortEn: 'Sa', shortHi: 'श' },
    { key: 'rahu', en: 'Rahu', hi: 'राहु', shortEn: 'Ra', shortHi: 'रा' },
    { key: 'ketu', en: 'Ketu', hi: 'केतु', shortEn: 'Ke', shortHi: 'के' }
  ];

  var VARNA_NAMES = {
    en: ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'],
    hi: ['ब्राह्मण', 'क्षत्रिय', 'वैश्य', 'शूद्र']
  };
  var GANA_NAMES = { en: ['Deva', 'Manushya', 'Rakshasa'], hi: ['देव', 'मनुष्य', 'राक्षस'] };
  var NADI_NAMES = { en: ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'], hi: ['आदि (वात)', 'मध्य (पित्त)', 'अंत्य (कफ)'] };
  var YONI_NAMES = [
    ['Horse', 'अश्व'], ['Elephant', 'गज'], ['Sheep', 'मेष'], ['Serpent', 'सर्प'],
    ['Dog', 'श्वान'], ['Cat', 'मार्जार'], ['Rat', 'मूषक'], ['Cow', 'गौ'],
    ['Buffalo', 'महिष'], ['Tiger', 'व्याघ्र'], ['Deer', 'मृग'], ['Monkey', 'वानर'],
    ['Mongoose', 'नकुल'], ['Lion', 'सिंह']
  ];

  // 27 Nakshatras: [en, hi, lordIdx(0-6 or 7=Rahu,8=Ketu), gana(0D/1M/2R), nadi(0Adi/1Mad/2Ant), yoni(0-13), [4 pada syllables en], [4 pada syllables hi]]
  var NAKSHATRAS = [
    ['Ashwini', 'अश्विनी', 8, 0, 0, 0, ['Chu', 'Che', 'Cho', 'La'], ['चु', 'चे', 'चो', 'ला']],
    ['Bharani', 'भरणी', 5, 1, 1, 1, ['Li', 'Lu', 'Le', 'Lo'], ['ली', 'लू', 'ले', 'लो']],
    ['Krittika', 'कृत्तिका', 0, 2, 2, 2, ['A', 'I', 'U', 'E'], ['अ', 'इ', 'उ', 'ए']],
    ['Rohini', 'रोहिणी', 1, 1, 2, 3, ['O', 'Va', 'Vi', 'Vu'], ['ओ', 'वा', 'वी', 'वु']],
    ['Mrigashira', 'मृगशिरा', 2, 0, 1, 3, ['Ve', 'Vo', 'Ka', 'Ki'], ['वे', 'वो', 'का', 'की']],
    ['Ardra', 'आर्द्रा', 7, 1, 0, 4, ['Ku', 'Gha', 'Ng', 'Chha'], ['कु', 'घ', 'ङ', 'छ']],
    ['Punarvasu', 'पुनर्वसु', 4, 0, 0, 5, ['Ke', 'Ko', 'Ha', 'Hi'], ['के', 'को', 'हा', 'ही']],
    ['Pushya', 'पुष्य', 6, 0, 1, 2, ['Hu', 'He', 'Ho', 'Da'], ['हु', 'हे', 'हो', 'डा']],
    ['Ashlesha', 'आश्लेषा', 3, 2, 2, 5, ['Di', 'Du', 'De', 'Do'], ['डी', 'डू', 'डे', 'डो']],
    ['Magha', 'मघा', 8, 2, 2, 6, ['Ma', 'Mi', 'Mu', 'Me'], ['मा', 'मी', 'मू', 'मे']],
    ['Purva Phalguni', 'पूर्वाफाल्गुनी', 5, 1, 1, 6, ['Mo', 'Ta', 'Ti', 'Tu'], ['मो', 'टा', 'टी', 'टू']],
    ['Uttara Phalguni', 'उत्तराफाल्गुनी', 0, 1, 0, 7, ['Te', 'To', 'Pa', 'Pi'], ['टे', 'टो', 'पा', 'पी']],
    ['Hasta', 'हस्त', 1, 0, 0, 8, ['Pu', 'Sha', 'Na', 'Tha'], ['पू', 'ष', 'ण', 'ठ']],
    ['Chitra', 'चित्रा', 2, 2, 1, 9, ['Pe', 'Po', 'Ra', 'Ri'], ['पे', 'पो', 'रा', 'री']],
    ['Swati', 'स्वाति', 7, 0, 2, 8, ['Ru', 'Re', 'Ro', 'Ta'], ['रू', 'रे', 'रो', 'ता']],
    ['Vishakha', 'विशाखा', 4, 2, 2, 9, ['Ti', 'Tu', 'Te', 'To'], ['ती', 'तू', 'ते', 'तो']],
    ['Anuradha', 'अनुराधा', 6, 0, 1, 10, ['Na', 'Ni', 'Nu', 'Ne'], ['ना', 'नी', 'नू', 'ने']],
    ['Jyeshtha', 'ज्येष्ठा', 3, 2, 0, 10, ['No', 'Ya', 'Yi', 'Yu'], ['नो', 'या', 'यी', 'यू']],
    ['Mula', 'मूल', 8, 2, 0, 4, ['Ye', 'Yo', 'Bha', 'Bhi'], ['ये', 'यो', 'भा', 'भी']],
    ['Purva Ashadha', 'पूर्वाषाढ़ा', 5, 1, 1, 11, ['Bhu', 'Dha', 'Pha', 'Dha'], ['भू', 'धा', 'फा', 'ढा']],
    ['Uttara Ashadha', 'उत्तराषाढ़ा', 0, 1, 2, 12, ['Bhe', 'Bho', 'Ja', 'Ji'], ['भे', 'भो', 'जा', 'जी']],
    ['Shravana', 'श्रवण', 1, 0, 2, 11, ['Khi', 'Khu', 'Khe', 'Kho'], ['खी', 'खू', 'खे', 'खो']],
    ['Dhanishta', 'धनिष्ठा', 2, 2, 1, 13, ['Ga', 'Gi', 'Gu', 'Ge'], ['गा', 'गी', 'गू', 'गे']],
    ['Shatabhisha', 'शतभिषा', 7, 2, 0, 0, ['Go', 'Sa', 'Si', 'Su'], ['गो', 'सा', 'सी', 'सू']],
    ['Purva Bhadrapada', 'पूर्वाभाद्रपद', 4, 1, 0, 13, ['Se', 'So', 'Da', 'Di'], ['से', 'सो', 'दा', 'दी']],
    ['Uttara Bhadrapada', 'उत्तराभाद्रपद', 6, 1, 1, 7, ['Du', 'Tha', 'Jha', 'Na'], ['दू', 'थ', 'झ', 'ञ']],
    ['Revati', 'रेवती', 3, 0, 2, 1, ['De', 'Do', 'Cha', 'Chi'], ['दे', 'दो', 'चा', 'ची']]
  ];

  // Major Indian cities: [name, lat, lon, tzOffsetHours]
  var CITIES = [
    ['New Delhi', 28.6139, 77.2090, 5.5], ['Mumbai', 19.0760, 72.8777, 5.5],
    ['Bengaluru', 12.9716, 77.5946, 5.5], ['Kolkata', 22.5726, 88.3639, 5.5],
    ['Chennai', 13.0827, 80.2707, 5.5], ['Hyderabad', 17.3850, 78.4867, 5.5],
    ['Ahmedabad', 23.0225, 72.5714, 5.5], ['Pune', 18.5204, 73.8567, 5.5],
    ['Jaipur', 26.9124, 75.7873, 5.5], ['Lucknow', 26.8467, 80.9462, 5.5],
    ['Bhubaneswar', 20.2961, 85.8245, 5.5], ['Cuttack', 20.4625, 85.8830, 5.5],
    ['Puri', 19.8135, 85.8312, 5.5], ['Rourkela', 22.2604, 84.8536, 5.5],
    ['Sambalpur', 21.4669, 83.9812, 5.5], ['Patna', 25.5941, 85.1376, 5.5],
    ['Ranchi', 23.3441, 85.3096, 5.5], ['Bhopal', 23.2599, 77.4126, 5.5],
    ['Indore', 22.7196, 75.8577, 5.5], ['Surat', 21.1702, 72.8311, 5.5],
    ['Vadodara', 22.3072, 73.1812, 5.5], ['Rajkot', 22.3039, 70.8022, 5.5],
    ['Nagpur', 21.1458, 79.0882, 5.5], ['Nashik', 19.9975, 73.7898, 5.5],
    ['Kanpur', 26.4499, 80.3319, 5.5], ['Varanasi', 25.3176, 82.9739, 5.5],
    ['Prayagraj', 25.4358, 81.8463, 5.5], ['Agra', 27.1767, 78.0081, 5.5],
    ['Noida', 28.5355, 77.3910, 5.5], ['Gurugram', 28.4595, 77.0266, 5.5],
    ['Chandigarh', 30.7333, 76.7794, 5.5], ['Amritsar', 31.6340, 74.8723, 5.5],
    ['Ludhiana', 30.9010, 75.8573, 5.5], ['Dehradun', 30.3165, 78.0322, 5.5],
    ['Shimla', 31.1048, 77.1734, 5.5], ['Srinagar', 34.0837, 74.7973, 5.5],
    ['Jammu', 32.7266, 74.8570, 5.5], ['Jodhpur', 26.2389, 73.0243, 5.5],
    ['Udaipur', 24.5854, 73.7125, 5.5], ['Kota', 25.2138, 75.8648, 5.5],
    ['Raipur', 21.2514, 81.6296, 5.5], ['Gwalior', 26.2183, 78.1828, 5.5],
    ['Jabalpur', 23.1815, 79.9864, 5.5], ['Guwahati', 26.1445, 91.7362, 5.5],
    ['Shillong', 25.5788, 91.8933, 5.5], ['Agartala', 23.8315, 91.2868, 5.5],
    ['Imphal', 24.8170, 93.9368, 5.5], ['Visakhapatnam', 17.6868, 83.2185, 5.5],
    ['Vijayawada', 16.5062, 80.6480, 5.5], ['Tirupati', 13.6288, 79.4192, 5.5],
    ['Coimbatore', 11.0168, 76.9558, 5.5], ['Madurai', 9.9252, 78.1198, 5.5],
    ['Kochi', 9.9312, 76.2673, 5.5], ['Thiruvananthapuram', 8.5241, 76.9366, 5.5],
    ['Kozhikode', 11.2588, 75.7804, 5.5], ['Mysuru', 12.2958, 76.6394, 5.5],
    ['Mangaluru', 12.9141, 74.8560, 5.5], ['Hubballi', 15.3647, 75.1240, 5.5],
    ['Panaji', 15.4909, 73.8278, 5.5], ['Puducherry', 11.9416, 79.8083, 5.5],
    ['Siliguri', 26.7271, 88.3953, 5.5], ['Dhanbad', 23.7957, 86.4304, 5.5],
    ['Jamshedpur', 22.8046, 86.2029, 5.5], ['Gaya', 24.7914, 85.0002, 5.5],
    ['Gorakhpur', 26.7606, 83.3732, 5.5], ['Meerut', 28.9845, 77.7064, 5.5],
    ['Bareilly', 28.3670, 79.4304, 5.5], ['Ujjain', 23.1765, 75.7885, 5.5],
    ['Haridwar', 29.9457, 78.1642, 5.5], ['Ayodhya', 26.7922, 82.1998, 5.5],
    ['Mathura', 27.4924, 77.6737, 5.5], ['Amravati', 20.9374, 77.7796, 5.5],
    ['Aurangabad (Chhatrapati Sambhajinagar)', 19.8762, 75.3433, 5.5],
    ['Thane', 19.2183, 72.9781, 5.5], ['Gandhinagar', 23.2156, 72.6369, 5.5],
    ['Jalandhar', 31.3260, 75.5762, 5.5], ['Faridabad', 28.4089, 77.3178, 5.5],
    ['Ghaziabad', 28.6692, 77.4538, 5.5], ['Gangtok', 27.3389, 88.6065, 5.5],
    ['Itanagar', 27.0844, 93.6053, 5.5], ['Kohima', 25.6751, 94.1086, 5.5],
    ['Aizawl', 23.7271, 92.7176, 5.5], ['Port Blair', 11.6234, 92.7265, 5.5],
    ['Kavaratti', 10.5669, 72.6420, 5.5], ['Leh', 34.1526, 77.5771, 5.5]
  ];

  // Planetary friendship table (0=Sun..6=Saturn): 1=Friend, 0=Neutral, -1=Enemy
  var FRIENDSHIP = [
    [1,  1,  1,  0,  1, -1, -1], // Sun
    [1,  1,  0,  1,  0,  0,  0], // Moon
    [1,  1,  1, -1,  1,  0,  0], // Mars
    [1, -1,  0,  1,  0,  1,  0], // Mercury
    [1,  1,  1, -1,  1, -1,  0], // Jupiter
    [-1,-1,  0,  1,  0,  1,  1], // Venus
    [-1,-1, -1,  1,  0,  1,  1]  // Saturn
  ];

  // Yoni 14x14 compatibility matrix (0..4)
  var YONI_MATRIX = [
    [4,2,2,3,2,2,2,1,0,1,1,3,2,1],
    [2,4,3,3,2,2,2,2,3,1,2,3,2,0],
    [2,3,4,2,1,2,1,3,3,1,2,0,3,1],
    [3,3,2,4,2,1,1,1,1,2,2,2,0,2],
    [2,2,1,2,4,2,1,2,2,1,0,2,1,1],
    [2,2,2,1,2,4,0,2,2,1,3,3,2,1],
    [2,2,1,1,1,0,4,2,2,2,2,2,1,2],
    [1,2,3,1,2,2,2,4,3,0,3,2,2,1],
    [0,3,3,1,2,2,2,3,4,1,2,2,2,1],
    [1,1,1,2,1,1,2,0,1,4,1,1,2,1],
    [1,2,2,2,0,3,2,3,2,1,4,2,2,1],
    [3,3,0,2,2,3,2,2,2,1,2,4,3,2],
    [2,2,3,0,1,2,1,2,2,2,2,3,4,2],
    [1,0,1,2,1,1,2,1,1,1,1,2,2,4]
  ];

  var TITHIS_EN = [
    'Shukla Pratipada','Shukla Dwitiya','Shukla Tritiya','Shukla Chaturthi','Shukla Panchami',
    'Shukla Shashthi','Shukla Saptami','Shukla Ashtami','Shukla Navami','Shukla Dashami',
    'Shukla Ekadashi','Shukla Dwadashi','Shukla Trayodashi','Shukla Chaturdashi','Purnima',
    'Krishna Pratipada','Krishna Dwitiya','Krishna Tritiya','Krishna Chaturthi','Krishna Panchami',
    'Krishna Shashthi','Krishna Saptami','Krishna Ashtami','Krishna Navami','Krishna Dashami',
    'Krishna Ekadashi','Krishna Dwadashi','Krishna Trayodashi','Krishna Chaturdashi','Amavasya'
  ];
  var TITHIS_HI = [
    'शुक्ल प्रतिपदा','शुक्ल द्वितीया','शुक्ल तृतीया','शुक्ल चतुर्थी','शुक्ल पंचमी',
    'शुक्ल षष्ठी','शुक्ल सप्तमी','शुक्ल अष्टमी','शुक्ल नवमी','शुक्ल दशमी',
    'शुक्ल एकादशी','शुक्ल द्वादशी','शुक्ल त्रयोदशी','शुक्ल चतुर्दशी','पूर्णिमा',
    'कृष्ण प्रतिपदा','कृष्ण द्वितीया','कृष्ण तृतीया','कृष्ण चतुर्थी','कृष्ण पंचमी',
    'कृष्ण षष्ठी','कृष्ण सप्तमी','कृष्ण अष्टमी','कृष्ण नवमी','कृष्ण दशमी',
    'कृष्ण एकादशी','कृष्ण द्वादशी','कृष्ण त्रयोदशी','कृष्ण चतुर्दशी','अमावस्या'
  ];
  var YOGAS_EN = [
    'Vishkumbha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula',
    'Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana',
    'Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'
  ];
  var YOGAS_HI = [
    'विष्कुम्भ','प्रीति','आयुष्मान','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल',
    'गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान',
    'परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति'
  ];
  var KARANAS_CYCLE_EN = ['Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti (Bhadra)'];
  var KARANAS_CYCLE_HI = ['बव','बालव','कौलव','तैतिल','गरज','वणिज','विष्टि (भद्रा)'];
  var WEEKDAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var WEEKDAYS_HI = ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];

  function julianDay(year, month, day, hourUT) {
    var y = year, m = month;
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + hourUT / 24 + B - 1524.5;
  }

  // Lahiri (Chitra Paksha) Ayanamsa in degrees
  function lahiriAyanamsa(jd) {
    var t = (jd - 2451545.0) / 36525.0;
    return 23.8530556 + 1.3969713 * t + 0.0003088 * t * t;
  }

  function solveKepler(Mdeg, e) {
    var M = Mdeg * DEG;
    var E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
    for (var i = 0; i < 6; i++) {
      var dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-7) break;
    }
    return E;
  }

  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    var M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M)
          + (0.019993 - 0.000101 * T) * sinD(2 * M)
          + 0.000289 * sinD(3 * M);
    var trueLon = L0 + C;
    var omega = 125.04 - 1934.136 * T;
    return norm360(trueLon - 0.00569 - 0.00478 * sinD(omega));
  }

  function moonLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
    var D  = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
    var M  = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
    var Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
    var F  = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);
    var lon = Lp
      + 6.288774 * sinD(Mp)
      + 1.274027 * sinD(2 * D - Mp)
      + 0.658314 * sinD(2 * D)
      + 0.213618 * sinD(2 * Mp)
      - 0.185116 * sinD(M)
      - 0.114332 * sinD(2 * F)
      + 0.058793 * sinD(2 * D - 2 * Mp)
      + 0.057066 * sinD(2 * D - M - Mp)
      + 0.053322 * sinD(2 * D + Mp)
      + 0.045758 * sinD(2 * D - M)
      - 0.040923 * sinD(M - Mp)
      - 0.034720 * sinD(D)
      - 0.030383 * sinD(M + Mp)
      + 0.015327 * sinD(2 * D - 2 * F)
      - 0.012528 * sinD(Mp + 2 * F)
      + 0.010980 * sinD(Mp - 2 * F);
    return norm360(lon);
  }

  // Heliocentric J2000-style Keplerian elements (Schlyter/JPL mean rates per Julian century)
  var ORB = {
    earth:   { a: 1.0000026, e: 0.01671123, i: 0.0,      O: 0.0,       w: 102.93768, L: 100.46457, dL: 35999.37245, de: -0.00004392, dw: 0.32327, dO: 0 },
    mercury: { a: 0.3870993, e: 0.20563593, i: 7.00498,  O: 48.33077,  w: 77.45779,  L: 252.25032, dL: 149472.67411, de: 0.00001906, dw: 0.16048, dO: -0.12534 },
    venus:   { a: 0.7233357, e: 0.00677672, i: 3.39468,  O: 76.67984,  w: 131.60247, L: 181.97910, dL: 58517.81539, de: -0.00004107, dw: 0.00268, dO: -0.27769 },
    mars:    { a: 1.5237103, e: 0.09339410, i: 1.84969,  O: 49.55954,  w: 336.05637, L: 355.43300, dL: 19140.30268, de: 0.00007882, dw: 0.44441, dO: -0.29257 },
    jupiter: { a: 5.2028870, e: 0.04838624, i: 1.30440,  O: 100.47391, w: 14.72848,  L: 34.39644,  dL: 3034.74613, de: -0.00013253, dw: 0.21253, dO: 0.20469 },
    saturn:  { a: 9.5366759, e: 0.05386179, i: 2.48599,  O: 113.66242, w: 92.59888,  L: 49.95424,  dL: 1222.49362, de: -0.00050991, dw: -0.41897, dO: -0.28868 }
  };

  function helioXY(name, T) {
    var o = ORB[name];
    var e = o.e + o.de * T;
    var O = o.O + o.dO * T;
    var wbar = o.w + o.dw * T;
    var w = wbar - O;
    var L = norm360(o.L + o.dL * T);
    var M = norm360(L - wbar);
    var E = solveKepler(M, e);
    var xp = o.a * (Math.cos(E) - e);
    var yp = o.a * Math.sqrt(1 - e * e) * Math.sin(E);
    var cw = cosD(w), sw = sinD(w), cO = cosD(O), sO = sinD(O), ci = cosD(o.i);
    var x = (cw * cO - sw * sO * ci) * xp + (-sw * cO - cw * sO * ci) * yp;
    var y = (cw * sO + sw * cO * ci) * xp + (-sw * sO + cw * cO * ci) * yp;
    return { x: x, y: y };
  }

  function geocentricPlanetLon(name, jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var p = helioXY(name, T);
    var e = helioXY('earth', T);
    return atan2D(p.y - e.y, p.x - e.x);
  }

  function rahuLon(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
  }

  function ascendantTropical(jd, lat, lon) {
    var T = (jd - 2451545.0) / 36525.0;
    var gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
    var lst = norm360(gmst + lon);
    var eps = 23.439291 - 0.0130042 * T;
    var y = -cosD(lst);
    var x = sinD(lst) * cosD(eps) + tanD(lat) * sinD(eps);
    return norm360(Math.atan2(y, x) * RAD + 180);
  }

  function nakshatraFromSidereal(sidLon) {
    var norm = norm360(sidLon);
    var span = 360 / 27;
    var idx = Math.floor(norm / span) % 27;
    var rem = norm - idx * span;
    var pada = Math.floor(rem / (span / 4)) + 1;
    if (pada > 4) pada = 4;
    return { index: idx, pada: pada, degInNak: rem, data: NAKSHATRAS[idx] };
  }

  function computeChart(opts) {
    // opts: { year, month, day, hour, minute, lat, lon, tz }
    var hourLocal = Number(opts.hour) + Number(opts.minute) / 60;
    var hourUT = hourLocal - Number(opts.tz);
    var jd = julianDay(Number(opts.year), Number(opts.month), Number(opts.day), hourUT);
    var ayan = lahiriAyanamsa(jd);
    var trop = [
      sunLongitude(jd),
      moonLongitude(jd),
      geocentricPlanetLon('mars', jd),
      geocentricPlanetLon('mercury', jd),
      geocentricPlanetLon('jupiter', jd),
      geocentricPlanetLon('venus', jd),
      geocentricPlanetLon('saturn', jd),
      rahuLon(jd),
      norm360(rahuLon(jd) + 180)
    ];
    var lagnaTrop = ascendantTropical(jd, Number(opts.lat), Number(opts.lon));
    var lagnaSid = norm360(lagnaTrop - ayan);
    var lagnaRashi = Math.floor(lagnaSid / 30);

    var planets = trop.map(function (tLon, i) {
      var sid = norm360(tLon - ayan);
      var rashi = Math.floor(sid / 30);
      var house = ((rashi - lagnaRashi + 12) % 12) + 1;
      var nak = nakshatraFromSidereal(sid);
      return {
        idx: i,
        key: PLANETS[i].key,
        en: PLANETS[i].en,
        hi: PLANETS[i].hi,
        shortEn: PLANETS[i].shortEn,
        shortHi: PLANETS[i].shortHi,
        sidLon: sid,
        degInRashi: sid % 30,
        rashi: rashi,
        house: house,
        nakshatra: nak
      };
    });

    return {
      jd: jd,
      ayanamsa: ayan,
      lagna: {
        sidLon: lagnaSid,
        degInRashi: lagnaSid % 30,
        rashi: lagnaRashi,
        nakshatra: nakshatraFromSidereal(lagnaSid)
      },
      moonRashi: planets[1].rashi,
      sunRashi: planets[0].rashi,
      moonNakshatra: planets[1].nakshatra,
      planets: planets
    };
  }

  function mangalDosha(chart) {
    var mars = chart.planets[2];
    var marsHouseLagna = mars.house;
    var marsHouseMoon = ((mars.rashi - chart.moonRashi + 12) % 12) + 1;
    var doshaHouses = [1, 2, 4, 7, 8, 12];
    var fromLagna = doshaHouses.indexOf(marsHouseLagna) !== -1;
    var fromMoon = doshaHouses.indexOf(marsHouseMoon) !== -1;
    var severity = 'none';
    if (fromLagna && fromMoon) severity = 'strong';
    else if (fromLagna || fromMoon) severity = 'partial';
    // Traditional common notes
    var ownOrExalted = (mars.rashi === 0 || mars.rashi === 7 || mars.rashi === 9);
    var notesEn = [];
    var notesHi = [];
    if (ownOrExalted && (fromLagna || fromMoon)) {
      notesEn.push('Mars is in its own or exalted sign (' + RASHIS[mars.rashi].en + '), traditionally viewed as softening the dosha.');
      notesHi.push('मंगल अपनी स्वराशि या उच्च राशि (' + RASHIS[mars.rashi].hi + ') में है, जिसे परंपरागत रूप से प्रभाव कम करने वाला माना जाता है।');
    }
    if (marsHouseLagna === 2 || marsHouseMoon === 2) {
      notesEn.push('Note: Some traditions treat the 2nd house as Manglik while others focus mainly on houses 1, 4, 7, 8, and 12.');
      notesHi.push('नोट: कुछ परंपराएँ दूसरे भाव को मंगल दोष में गिनती हैं जबकि अन्य मुख्यतः 1, 4, 7, 8 और 12वें भाव को देखती हैं।');
    }
    return {
      marsRashi: mars.rashi,
      marsHouseLagna: marsHouseLagna,
      marsHouseMoon: marsHouseMoon,
      fromLagna: fromLagna,
      fromMoon: fromMoon,
      severity: severity,
      notesEn: notesEn,
      notesHi: notesHi
    };
  }

  function matchAshtaKoota(rashiA, nakA, rashiB, nakB) {
    // A = Bride (Stri), B = Groom (Purusha)
    var rA = RASHIS[rashiA], rB = RASHIS[rashiB];
    var nA = NAKSHATRAS[nakA], nB = NAKSHATRAS[nakB];

    // 1. Varna (1 pt): higher spiritual order = smaller index (0 Brahmin .. 3 Shudra)
    var varna = rB.varna <= rA.varna ? 1 : 0;

    // 2. Vashya (2 pts)
    var vashya = 0;
    if (rA.vashya === rB.vashya) vashya = 2;
    else if ((rA.vashya === 'nara' && rB.vashya === 'chatushpada') || (rB.vashya === 'nara' && rA.vashya === 'chatushpada')) vashya = 1;
    else if ((rA.vashya === 'jalachara' && rB.vashya === 'nara') || (rB.vashya === 'jalachara' && rA.vashya === 'nara')) vashya = 1;
    else if (rA.vashya === 'keeta' && rB.vashya === 'jalachara') vashya = 1;
    else if ((rA.vashya === 'vanachara' && rB.vashya === 'chatushpada') || (rB.vashya === 'vanachara' && rA.vashya === 'chatushpada')) vashya = 0.5;
    else vashya = 0.5;

    // 3. Tara (3 pts)
    var d1 = ((nakB - nakA + 27) % 27) + 1;
    var d2 = ((nakA - nakB + 27) % 27) + 1;
    var badTara = [3, 5, 7];
    var ok1 = badTara.indexOf(d1 % 9 === 0 ? 9 : d1 % 9) === -1;
    var ok2 = badTara.indexOf(d2 % 9 === 0 ? 9 : d2 % 9) === -1;
    var tara = (ok1 && ok2) ? 3 : ((ok1 || ok2) ? 1.5 : 0);

    // 4. Yoni (4 pts)
    var yoni = YONI_MATRIX[nA[5]][nB[5]];

    // 5. Graha Maitri (5 pts)
    var f1 = FRIENDSHIP[rA.lord][rB.lord];
    var f2 = FRIENDSHIP[rB.lord][rA.lord];
    var maitri = 0;
    if (f1 === 1 && f2 === 1) maitri = 5;
    else if ((f1 === 1 && f2 === 0) || (f1 === 0 && f2 === 1)) maitri = 4;
    else if (f1 === 0 && f2 === 0) maitri = 3;
    else if ((f1 === 1 && f2 === -1) || (f1 === -1 && f2 === 1)) maitri = 1;
    else if ((f1 === 0 && f2 === -1) || (f1 === -1 && f2 === 0)) maitri = 0.5;
    else maitri = 0;

    // 6. Gana (6 pts)
    var gA = nA[3], gB = nB[3];
    var gana = 0;
    if (gA === gB) gana = 6;
    else if (gA === 0 && gB === 1) gana = 5;
    else if (gA === 1 && gB === 0) gana = 6;
    else if (gA === 1 && gB === 2) gana = 0;
    else if (gA === 2 && gB === 1) gana = 1;
    else gana = 1;

    // 7. Bhakoot (7 pts)
    var diff = ((rB.id === rA.id) ? 1 : ((rashiB - rashiA + 12) % 12) + 1);
    var badBhakoot = (diff === 2 || diff === 12 || diff === 5 || diff === 9 || diff === 6 || diff === 8);
    var bhakoot = badBhakoot ? 0 : 7;

    // 8. Nadi (8 pts)
    var nadi = (nA[4] === nB[4]) ? 0 : 8;

    var items = [
      { key: 'varna', en: 'Varna', hi: 'वर्ण', max: 1, score: varna, a: VARNA_NAMES.en[rA.varna], b: VARNA_NAMES.en[rB.varna], aHi: VARNA_NAMES.hi[rA.varna], bHi: VARNA_NAMES.hi[rB.varna] },
      { key: 'vashya', en: 'Vashya', hi: 'वश्य', max: 2, score: vashya, a: rA.vashya, b: rB.vashya, aHi: rA.vashya, bHi: rB.vashya },
      { key: 'tara', en: 'Tara', hi: 'तारा', max: 3, score: tara, a: 'Count ' + d1, b: 'Count ' + d2, aHi: 'गणना ' + d1, bHi: 'गणना ' + d2 },
      { key: 'yoni', en: 'Yoni', hi: 'योनि', max: 4, score: yoni, a: YONI_NAMES[nA[5]][0], b: YONI_NAMES[nB[5]][0], aHi: YONI_NAMES[nA[5]][1], bHi: YONI_NAMES[nB[5]][1] },
      { key: 'maitri', en: 'Graha Maitri', hi: 'ग्रह मैत्री', max: 5, score: maitri, a: PLANETS[rA.lord].en, b: PLANETS[rB.lord].en, aHi: PLANETS[rA.lord].hi, bHi: PLANETS[rB.lord].hi },
      { key: 'gana', en: 'Gana', hi: 'गण', max: 6, score: gana, a: GANA_NAMES.en[gA], b: GANA_NAMES.en[gB], aHi: GANA_NAMES.hi[gA], bHi: GANA_NAMES.hi[gB] },
      { key: 'bhakoot', en: 'Bhakoot', hi: 'भकूट', max: 7, score: bhakoot, a: rA.en, b: rB.en, aHi: rA.hi, bHi: rB.hi },
      { key: 'nadi', en: 'Nadi', hi: 'नाड़ी', max: 8, score: nadi, a: NADI_NAMES.en[nA[4]], b: NADI_NAMES.en[nB[4]], aHi: NADI_NAMES.hi[nA[4]], bHi: NADI_NAMES.hi[nB[4]] }
    ];
    var total = items.reduce(function (s, x) { return s + x.score; }, 0);
    return {
      total: total,
      items: items,
      nadiDosha: nadi === 0,
      bhakootDosha: bhakoot === 0,
      verdict: total >= 28 ? 'excellent' : (total >= 24 ? 'very_good' : (total >= 18 ? 'acceptable' : 'low'))
    };
  }

  function currentSaturnRashi(dateObj) {
    var d = dateObj || new Date();
    var jd = julianDay(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours() + d.getUTCMinutes() / 60);
    var sid = norm360(geocentricPlanetLon('saturn', jd) - lahiriAyanamsa(jd));
    return { rashi: Math.floor(sid / 30), degInRashi: sid % 30, sidLon: sid };
  }

  function sadeSatiStatus(moonRashi, dateObj) {
    var sat = currentSaturnRashi(dateObj);
    var house = ((sat.rashi - moonRashi + 12) % 12) + 1;
    var phase = 'none';
    if (house === 12) phase = 'rising';
    else if (house === 1) phase = 'peak';
    else if (house === 2) phase = 'setting';
    else if (house === 4 || house === 8) phase = 'dhaiya';
    return { saturnRashi: sat.rashi, saturnDeg: sat.degInRashi, houseFromMoon: house, phase: phase };
  }

  // Sunrise / Sunset (NOAA simplified formula, returns minutes from local midnight)
  function sunTimes(year, month, day, lat, lon, tz) {
    var d = new Date(Date.UTC(year, month - 1, day));
    var start = new Date(Date.UTC(year, 0, 1));
    var doy = Math.floor((d - start) / 86400000) + 1;
    var gamma = (2 * Math.PI / 365) * (doy - 1);
    var eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    var decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    var haArg = (Math.cos(90.833 * DEG) / (Math.cos(lat * DEG) * Math.cos(decl))) - Math.tan(lat * DEG) * Math.tan(decl);
    haArg = Math.max(-1, Math.min(1, haArg));
    var ha = Math.acos(haArg) * RAD;
    var noon = 720 - 4 * lon - eqtime + tz * 60;
    return { sunrise: noon - ha * 4, sunset: noon + ha * 4, noon: noon };
  }

  function fmtMins(m) {
    var total = Math.round(((m % 1440) + 1440) % 1440);
    var hh = Math.floor(total / 60), mm = total % 60;
    var ampm = hh >= 12 ? 'PM' : 'AM';
    var h12 = hh % 12 || 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ampm;
  }

  function computePanchang(year, month, day, lat, lon, tz) {
    var times = sunTimes(year, month, day, lat, lon, tz);
    var sunriseHr = times.sunrise / 60;
    var jd = julianDay(year, month, day, sunriseHr - tz);
    var ayan = lahiriAyanamsa(jd);
    var sLon = norm360(sunLongitude(jd) - ayan);
    var mLon = norm360(moonLongitude(jd) - ayan);
    var diff = norm360(mLon - sLon);
    var tithiIdx = Math.floor(diff / 12) % 30;
    var yogaIdx = Math.floor(norm360(sLon + mLon) / (360 / 27)) % 27;
    var karIdxHalf = Math.floor(diff / 6);
    var karEn, karHi;
    if (karIdxHalf === 0) { karEn = 'Kimstughna'; karHi = 'किंस्तुघ्न'; }
    else if (karIdxHalf === 57) { karEn = 'Shakuni'; karHi = 'शकुनि'; }
    else if (karIdxHalf === 58) { karEn = 'Chatushpada'; karHi = 'चतुष्पद'; }
    else if (karIdxHalf === 59) { karEn = 'Nagava'; karHi = 'नाग'; }
    else { var ci = (karIdxHalf - 1) % 7; karEn = KARANAS_CYCLE_EN[ci]; karHi = KARANAS_CYCLE_HI[ci]; }

    var nak = nakshatraFromSidereal(mLon);
    var wd = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    var seg = (times.sunset - times.sunrise) / 8;
    // Standard 8-part slot index (1-based: 1=sunrise..8=before sunset)
    var rahuSlot = [8, 2, 7, 5, 6, 4, 3][wd];
    var yamaSlot = [5, 4, 3, 2, 1, 7, 6][wd];
    var gulikaSlot = [7, 6, 5, 4, 3, 2, 1][wd];
    var slotRange = function (n) {
      return fmtMins(times.sunrise + (n - 1) * seg) + ' – ' + fmtMins(times.sunrise + n * seg);
    };
    return {
      weekdayEn: WEEKDAYS_EN[wd], weekdayHi: WEEKDAYS_HI[wd],
      sunrise: fmtMins(times.sunrise), sunset: fmtMins(times.sunset),
      tithiEn: TITHIS_EN[tithiIdx], tithiHi: TITHIS_HI[tithiIdx],
      pakshaEn: tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha',
      pakshaHi: tithiIdx < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
      nakshatra: nak,
      yogaEn: YOGAS_EN[yogaIdx], yogaHi: YOGAS_HI[yogaIdx],
      karanaEn: karEn, karanaHi: karHi,
      sunRashi: Math.floor(sLon / 30), moonRashi: Math.floor(mLon / 30),
      rahuKaal: slotRange(rahuSlot),
      yamaganda: slotRange(yamaSlot),
      gulikaKaal: slotRange(gulikaSlot),
      abhijit: fmtMins(times.noon - 24) + ' – ' + fmtMins(times.noon + 24)
    };
  }

  function reduceNum(n) {
    var x = Math.abs(Math.floor(n));
    while (x > 9) {
      var s = 0;
      String(x).split('').forEach(function (c) { s += Number(c); });
      x = s;
    }
    return x;
  }

  var NAME_VAL = { A:1,I:1,J:1,Q:1,Y:1, B:2,K:2,R:2, C:3,G:3,L:3,S:3, D:4,M:4,T:4, E:5,H:5,N:5,X:5, U:6,V:6,W:6, O:7,Z:7, F:8,P:8 };
  function numerology(year, month, day, fullName) {
    var mulank = reduceNum(day);
    var bhagyank = reduceNum(
      String(year).split('').reduce(function (a, b) { return a + Number(b); }, 0) +
      String(month).split('').reduce(function (a, b) { return a + Number(b); }, 0) +
      String(day).split('').reduce(function (a, b) { return a + Number(b); }, 0)
    );
    var nameSum = 0;
    String(fullName || '').toUpperCase().replace(/[^A-Z]/g, '').split('').forEach(function (ch) {
      nameSum += NAME_VAL[ch] || 0;
    });
    return { mulank: mulank, bhagyank: bhagyank, nameCompound: nameSum, nameNumber: nameSum ? reduceNum(nameSum) : 0 };
  }

  // SVG North Indian Diamond Chart renderer (houses 1..12)
  function renderNorthChartSVG(chart, lang) {
    var centers = {
      1:[150,78], 2:[82,42], 3:[42,82], 4:[78,150],
      5:[42,218], 6:[82,258], 7:[150,222], 8:[218,258],
      9:[258,218], 10:[222,150], 11:[258,82], 12:[218,42]
    };
    var rashiPos = {
      1:[150,126], 2:[82,70], 3:[66,88], 4:[122,150],
      5:[66,214], 6:[82,232], 7:[150,178], 8:[218,232],
      9:[234,214], 10:[178,150], 11:[234,88], 12:[218,70]
    };
    var byHouse = {};
    for (var h = 1; h <= 12; h++) byHouse[h] = [];
    chart.planets.forEach(function (p) {
      byHouse[p.house].push(lang === 'hi' ? p.shortHi : p.shortEn);
    });
    var texts = '';
    for (var h2 = 1; h2 <= 12; h2++) {
      var rNum = ((chart.lagna.rashi + h2 - 1) % 12) + 1;
      var rp = rashiPos[h2];
      texts += '<text x="' + rp[0] + '" y="' + rp[1] + '" text-anchor="middle" font-size="11" font-weight="700" fill="#6D28D9">' + rNum + '</text>';
      var list = byHouse[h2];
      if (list.length) {
        var cp = centers[h2];
        var label = list.join(' ');
        texts += '<text x="' + cp[0] + '" y="' + cp[1] + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0F172A">' + label + '</text>';
      }
    }
    return '<svg viewBox="0 0 300 300" class="kundli-svg" role="img" aria-label="North Indian Lagna Kundli Chart">' +
      '<rect x="6" y="6" width="288" height="288" fill="#FFFDF7" stroke="#6D28D9" stroke-width="2"/>' +
      '<line x1="6" y1="6" x2="294" y2="294" stroke="#A78BFA" stroke-width="1.5"/>' +
      '<line x1="294" y1="6" x2="6" y2="294" stroke="#A78BFA" stroke-width="1.5"/>' +
      '<polygon points="150,6 294,150 150,294 6,150" fill="none" stroke="#6D28D9" stroke-width="1.5"/>' +
      texts + '</svg>';
  }

  // SVG South Indian Fixed-Sign Box Chart renderer
  function renderSouthChartSVG(chart, lang) {
    // Sign 0 (Aries) .. 11 (Pisces) mapped to 4x4 perimeter grid [col, row]
    var grid = { 11:[0,0], 0:[1,0], 1:[2,0], 2:[3,0], 3:[3,1], 4:[3,2], 5:[3,3], 6:[2,3], 7:[1,3], 8:[0,3], 9:[0,2], 10:[0,1] };
    var byRashi = {};
    for (var r = 0; r < 12; r++) byRashi[r] = [];
    chart.planets.forEach(function (p) { byRashi[p.rashi].push(lang === 'hi' ? p.shortHi : p.shortEn); });
    var cells = '';
    for (var r2 = 0; r2 < 12; r2++) {
      var xy = grid[r2], x = 6 + xy[0] * 72, y = 6 + xy[1] * 72;
      var isLagna = (r2 === chart.lagna.rashi);
      cells += '<rect x="' + x + '" y="' + y + '" width="72" height="72" fill="' + (isLagna ? '#F5F3FF' : '#FFFDF7') + '" stroke="#6D28D9" stroke-width="1.2"/>';
      cells += '<text x="' + (x + 6) + '" y="' + (y + 15) + '" font-size="10" fill="#6D28D9" font-weight="700">' + (lang === 'hi' ? RASHIS[r2].hi : RASHIS[r2].en.slice(0,3)) + (isLagna ? (lang === 'hi' ? ' (ल)' : ' (As)') : '') + '</text>';
      if (byRashi[r2].length) {
        cells += '<text x="' + (x + 36) + '" y="' + (y + 42) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0F172A">' + byRashi[r2].slice(0, 3).join(' ') + '</text>';
        if (byRashi[r2].length > 3) {
          cells += '<text x="' + (x + 36) + '" y="' + (y + 57) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#0F172A">' + byRashi[r2].slice(3).join(' ') + '</text>';
        }
      }
    }
    return '<svg viewBox="0 0 300 300" class="kundli-svg" role="img" aria-label="South Indian Lagna Kundli Chart">' +
      cells +
      '<text x="150" y="145" text-anchor="middle" font-size="13" font-weight="700" fill="#4C1D95">' + (lang === 'hi' ? 'जन्म कुंडली' : 'Janam Kundli') + '</text>' +
      '<text x="150" y="164" text-anchor="middle" font-size="11" fill="#475569">' + (lang === 'hi' ? 'दक्षिण भारतीय शैली' : 'South Indian Style') + '</text>' +
      '</svg>';
  }

  root.IndiDeskAstro = {
    RASHIS: RASHIS, PLANETS: PLANETS, NAKSHATRAS: NAKSHATRAS, CITIES: CITIES,
    VARNA_NAMES: VARNA_NAMES, GANA_NAMES: GANA_NAMES, NADI_NAMES: NADI_NAMES, YONI_NAMES: YONI_NAMES,
    computeChart: computeChart, mangalDosha: mangalDosha, matchAshtaKoota: matchAshtaKoota,
    currentSaturnRashi: currentSaturnRashi, sadeSatiStatus: sadeSatiStatus,
    computePanchang: computePanchang, numerology: numerology,
    renderNorthChartSVG: renderNorthChartSVG, renderSouthChartSVG: renderSouthChartSVG
  };
})(typeof window !== 'undefined' ? window : globalThis);
