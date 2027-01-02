/* IndiDesk.in Interactive Health & Wellness Calculators (/health/)
 * Standard formulas: WHO/Asian-Indian BMI, Mifflin-St Jeor BMR/TDEE, Devine IBW,
 * general hydration guideline, and 220-age heart-rate training zones.
 * Informational wellness estimates only — not medical advice.
 */
(function () {
  'use strict';

  function getLang() {
    var attr = document.documentElement.getAttribute('data-indidesk-lang');
    if (attr === 'hi' || attr === 'en') return attr;
    try { return localStorage.getItem('indidesk_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
  }

  function num(id, fallback) {
    var el = document.getElementById(id);
    var v = el ? parseFloat(el.value) : NaN;
    return isFinite(v) && v > 0 ? v : fallback;
  }

  function calcBMI() {
    var lang = getLang();
    var w = num('bmi-weight', 70);
    var hCm = num('bmi-height', 170);
    var h = hCm / 100;
    var bmi = w / (h * h);
    var catWho, catIn, cls;
    if (bmi < 18.5) { catWho = lang === 'hi' ? 'कम वज़न' : 'Underweight'; cls = 'mid'; }
    else if (bmi < 25) { catWho = lang === 'hi' ? 'सामान्य' : 'Normal'; cls = 'ok'; }
    else if (bmi < 30) { catWho = lang === 'hi' ? 'अधिक वज़न' : 'Overweight'; cls = 'mid'; }
    else { catWho = lang === 'hi' ? 'मोटापा' : 'Obese'; cls = 'low'; }

    if (bmi < 18.5) catIn = lang === 'hi' ? 'कम वज़न (<18.5)' : 'Underweight (<18.5)';
    else if (bmi < 23) catIn = lang === 'hi' ? 'सामान्य (18.5–22.9)' : 'Normal (18.5–22.9)';
    else if (bmi < 25) catIn = lang === 'hi' ? 'ओवरवेट जोखिम (23–24.9)' : 'Overweight (23–24.9)';
    else catIn = lang === 'hi' ? 'मोटापा श्रेणी (≥25)' : 'Obese Range (≥25)';

    var minKg = (18.5 * h * h).toFixed(1);
    var maxWho = (24.9 * h * h).toFixed(1);
    var maxIn = (22.9 * h * h).toFixed(1);

    var out = document.getElementById('bmi-out');
    if (out) {
      out.innerHTML =
        '<div class="astro-score-card ' + cls + '">' +
          '<div class="astro-score-num">' + bmi.toFixed(1) + '<span> BMI</span></div>' +
          '<div><h3>WHO: ' + catWho + '</h3>' +
          '<p>' + (lang === 'hi' ? 'एशियाई-भारतीय मानक: ' : 'Asian-Indian cutoff: ') + '<strong>' + catIn + '</strong></p>' +
          '<p>' + (lang === 'hi' ? 'स्वस्थ वज़न सीमा: ' : 'Healthy weight range: ') + minKg + ' – ' + maxIn + ' kg (' + (lang === 'hi' ? 'भारतीय' : 'Indian') + ') / ' + minKg + ' – ' + maxWho + ' kg (WHO)</p></div>' +
        '</div>';
    }
  }

  function calcCalories() {
    var lang = getLang();
    var sex = (document.getElementById('cal-sex') || {}).value || 'male';
    var age = num('cal-age', 30);
    var w = num('cal-weight', 70);
    var h = num('cal-height', 170);
    var act = parseFloat((document.getElementById('cal-act') || {}).value || '1.55');
    // Mifflin-St Jeor Equation
    var bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'male' ? 5 : -161);
    var tdee = bmr * act;
    var out = document.getElementById('cal-out');
    if (out) {
      out.innerHTML =
        '<div class="astro-summary-grid">' +
          '<div><span>' + (lang === 'hi' ? 'BMR (आराम पर)' : 'BMR (Rest)') + '</span><strong>' + Math.round(bmr) + ' kcal</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'वज़न बनाए रखने हेतु' : 'Maintain Weight') + '</span><strong>' + Math.round(tdee) + ' kcal/day</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'हल्की कमी (−0.25–0.5 kg/सप्ताह)' : 'Mild Fat Loss') + '</span><strong>' + Math.round(Math.max(1200, tdee - 400)) + ' kcal/day</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'हल्की वृद्धि' : 'Gradual Gain') + '</span><strong>' + Math.round(tdee + 350) + ' kcal/day</strong></div>' +
        '</div>';
    }
  }

  function calcIBW() {
    var lang = getLang();
    var sex = (document.getElementById('ibw-sex') || {}).value || 'male';
    var hCm = num('ibw-height', 170);
    var inches = hCm / 2.54;
    var over60 = Math.max(0, inches - 60);
    // Devine formula
    var devine = (sex === 'male' ? 50 : 45.5) + 2.3 * over60;
    var low = Math.max(30, devine - 4);
    var high = devine + 4;
    var out = document.getElementById('ibw-out');
    if (out) {
      out.innerHTML =
        '<div class="astro-score-card ok">' +
          '<div class="astro-score-num">' + devine.toFixed(1) + '<span> kg</span></div>' +
          '<div><h3>' + (lang === 'hi' ? 'अनुमानित आदर्श वज़न (Devine सूत्र)' : 'Estimated Ideal Body Weight (Devine)') + '</h3>' +
          '<p>' + (lang === 'hi' ? 'लचीली सीमा: ' : 'Approximate frame range: ') + low.toFixed(1) + ' – ' + high.toFixed(1) + ' kg</p></div>' +
        '</div>';
    }
  }

  function calcWater() {
    var lang = getLang();
    var w = num('wat-weight', 70);
    var mins = parseFloat((document.getElementById('wat-ex') || {}).value || '30');
    var climate = parseFloat((document.getElementById('wat-climate') || {}).value || '0');
    // ~33 ml/kg base + ~350 ml per 30 min exercise + hot climate bonus
    var ml = w * 33 + (mins / 30) * 350 + climate;
    var litres = ml / 1000;
    var glasses = Math.round(ml / 250);
    var out = document.getElementById('wat-out');
    if (out) {
      out.innerHTML =
        '<div class="astro-score-card ok">' +
          '<div class="astro-score-num">' + litres.toFixed(1) + '<span> L</span></div>' +
          '<div><h3>' + (lang === 'hi' ? 'दैनिक पानी की अनुमानित आवश्यकता' : 'Estimated Daily Fluid Intake') + '</h3>' +
          '<p>' + (lang === 'hi' ? 'लगभग ' + glasses + ' गिलास (250 ml प्रति गिलास) · प्यास व मौसम के अनुसार समायोजित करें।' : 'Approx. ' + glasses + ' glasses (250 ml each) · adjust for thirst, heat, and medical needs.') + '</p></div>' +
        '</div>';
    }
  }

  function calcHR() {
    var lang = getLang();
    var age = num('hr-age', 30);
    var maxHR = Math.max(100, Math.round(220 - age));
    var out = document.getElementById('hr-out');
    if (out) {
      out.innerHTML =
        '<div class="astro-table-wrap"><table class="astro-table"><thead><tr>' +
          '<th>' + (lang === 'hi' ? 'ट्रेनिंग ज़ोन' : 'Training Zone') + '</th>' +
          '<th>' + (lang === 'hi' ? 'अधिकतम का %' : '% of Max HR') + '</th>' +
          '<th>BPM</th>' +
        '</tr></thead><tbody>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'वॉर्म-अप / हल्की गति' : 'Warm-Up / Light') + '</strong></td><td>50–60%</td><td>' + Math.round(maxHR * 0.5) + '–' + Math.round(maxHR * 0.6) + ' bpm</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'फैट-बर्न / मध्यम' : 'Fat Burn / Moderate') + '</strong></td><td>60–70%</td><td>' + Math.round(maxHR * 0.6) + '–' + Math.round(maxHR * 0.7) + ' bpm</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'एरोबिक / कार्डियो' : 'Aerobic / Cardio') + '</strong></td><td>70–85%</td><td>' + Math.round(maxHR * 0.7) + '–' + Math.round(maxHR * 0.85) + ' bpm</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'अधिकतम अनुमानित (220 − आयु)' : 'Est. Max HR (220 − age)') + '</strong></td><td>100%</td><td>' + maxHR + ' bpm</td></tr>' +
        '</tbody></table></div>';
    }
  }

  function renderAll() {
    var lang = getLang();
    var map = {
      'health-heading': ['Health & Wellness Tools', 'स्वास्थ्य और कल्याण टूल्स'],
      'health-sub': ['Free browser-based BMI, Calorie/BMR, Ideal Weight, Water Intake, and Heart Rate calculators with verified standard formulas.', 'BMI, कैलोरी/BMR, आदर्श वज़न, पानी की आवश्यकता और हार्ट रेट ज़ोन के लिए निःशुल्क कैलकुलेटर।'],
      'health-articles-heading': ['Health & Wellness Guides', 'स्वास्थ्य और कल्याण लेख'],
      'health-empty-msg': ['No Health articles published yet. Use the interactive health tools above or check back soon.', 'इस अनुभाग में अभी कोई लेख प्रकाशित नहीं हुआ है। ऊपर दिए गए स्वास्थ्य टूल्स का उपयोग करें।'],
      'health-disc-title': ['Medical & Wellness Disclaimer', 'स्वास्थ्य संबंधी महत्वपूर्ण सूचना'],
      'health-disc-body': ['These calculators provide general educational estimates only and do not constitute medical advice, diagnosis, or treatment. Always consult a qualified physician for personalised health, nutrition, or exercise guidance.', 'ये कैलकुलेटर केवल सामान्य जानकारी और शिक्षा के उद्देश्य से अनुमान देते हैं। यह चिकित्सीय सलाह, निदान या उपचार नहीं है। व्यक्तिगत स्वास्थ्य, आहार या व्यायाम निर्णय के लिए योग्य डॉक्टर से परामर्श लें।']
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = lang === 'hi' ? map[id][1] : map[id][0];
    });
    if (document.getElementById('bmi-out')) calcBMI();
    if (document.getElementById('cal-out')) calcCalories();
    if (document.getElementById('ibw-out')) calcIBW();
    if (document.getElementById('wat-out')) calcWater();
    if (document.getElementById('hr-out')) calcHR();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var binds = [
      ['bmi-form', calcBMI],
      ['cal-form', calcCalories],
      ['ibw-form', calcIBW],
      ['wat-form', calcWater],
      ['hr-form', calcHR]
    ];
    binds.forEach(function (pair) {
      var f = document.getElementById(pair[0]);
      if (f) f.addEventListener('submit', function (e) { e.preventDefault(); pair[1](); });
    });
    renderAll();
  });
  window.addEventListener('indidesk:langchange', renderAll);
})();
