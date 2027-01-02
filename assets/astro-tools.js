/* IndiDesk.in Interactive Vedic Astro Tools UI Controller
 * Supports: kundli, matching, rashi, numerology, mangal, sade-sati, panchang
 */
(function () {
  'use strict';
  var A = window.IndiDeskAstro;
  if (!A) return;

  function getLang() {
    var attr = document.documentElement.getAttribute('data-indidesk-lang');
    if (attr === 'hi' || attr === 'en') return attr;
    try { return localStorage.getItem('indidesk_lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtDeg(d) {
    var deg = Math.floor(d);
    var min = Math.round((d - deg) * 60);
    if (min === 60) { deg += 1; min = 0; }
    return deg + '° ' + (min < 10 ? '0' : '') + min + "'";
  }
  function cityOptions(selected) {
    return A.CITIES.map(function (c, i) {
      return '<option value="' + i + '"' + (c[0] === selected ? ' selected' : '') + '>' + esc(c[0]) + '</option>';
    }).join('') + '<option value="custom">Custom (Lat / Lon)</option>';
  }
  function rashiOptions(selectedIdx, lang) {
    return A.RASHIS.map(function (r, i) {
      return '<option value="' + i + '"' + (i === selectedIdx ? ' selected' : '') + '>' + r.sym + ' ' + esc(lang === 'hi' ? r.hi : r.en) + '</option>';
    }).join('');
  }
  function nakOptions(selectedIdx, lang) {
    return A.NAKSHATRAS.map(function (n, i) {
      return '<option value="' + i + '"' + (i === selectedIdx ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(lang === 'hi' ? n[1] : n[0]) + '</option>';
    }).join('');
  }
  function readBirthInputs(prefix) {
    var dVal = (document.getElementById(prefix + '-date') || {}).value || '1995-08-15';
    var tVal = (document.getElementById(prefix + '-time') || {}).value || '09:30';
    var cVal = (document.getElementById(prefix + '-city') || {}).value;
    var dp = dVal.split('-').map(Number);
    var tp = tVal.split(':').map(Number);
    var lat = 28.6139, lon = 77.2090, tz = 5.5, cityName = 'New Delhi';
    if (cVal === 'custom') {
      lat = Number((document.getElementById(prefix + '-lat') || {}).value || 28.6139);
      lon = Number((document.getElementById(prefix + '-lon') || {}).value || 77.2090);
      tz = Number((document.getElementById(prefix + '-tz') || {}).value || 5.5);
      cityName = 'Custom (' + lat.toFixed(2) + ', ' + lon.toFixed(2) + ')';
    } else {
      var c = A.CITIES[Number(cVal)] || A.CITIES[0];
      cityName = c[0]; lat = c[1]; lon = c[2]; tz = c[3];
    }
    return { year: dp[0] || 1995, month: dp[1] || 8, day: dp[2] || 15, hour: tp[0] || 9, minute: tp[1] || 30, lat: lat, lon: lon, tz: tz, cityName: cityName };
  }
  function bindCityToggle(prefix) {
    var sel = document.getElementById(prefix + '-city');
    var box = document.getElementById(prefix + '-custom');
    if (!sel || !box) return;
    sel.addEventListener('change', function () {
      box.hidden = (sel.value !== 'custom');
    });
  }

  var NUM_TRAITS = {
    1: { en: 'Ruled by Sun — independence, leadership, initiative, and self-belief.', hi: 'सूर्य से संचालित — स्वतंत्रता, नेतृत्व क्षमता, पहल और आत्मविश्वास।' },
    2: { en: 'Ruled by Moon — diplomacy, empathy, creativity, and cooperative balance.', hi: 'चंद्रमा से संचालित — संवेदनशीलता, सौम्यता, रचनात्मकता और सहयोग।' },
    3: { en: 'Ruled by Jupiter — optimism, expression, teaching, and curiosity.', hi: 'गुरु से संचालित — आशावाद, अभिव्यक्ति, मार्गदर्शन और ज्ञान की रुचि।' },
    4: { en: 'Ruled by Rahu — practicality, discipline, unconventional thinking, and persistence.', hi: 'राहु से संचालित — व्यावहारिकता, अनुशासन, नवीन सोच और दृढ़ता।' },
    5: { en: 'Ruled by Mercury — adaptability, quick communication, travel, and commerce.', hi: 'बुध से संचालित — अनुकूलनशीलता, तेज संवाद, यात्रा और व्यापारिक समझ।' },
    6: { en: 'Ruled by Venus — harmony, family responsibility, aesthetics, and care.', hi: 'शुक्र से संचालित — सामंजस्य, पारिवारिक ज़िम्मेदारी, कला और देखभाल।' },
    7: { en: 'Ruled by Ketu — introspection, research, spiritual depth, and intuition.', hi: 'केतु से संचालित — आत्मचिंतन, शोध प्रवृत्ति, आध्यात्मिक गहराई और अंतर्दृष्टि।' },
    8: { en: 'Ruled by Saturn — resilience, structure, patience, and long-term ambition.', hi: 'शनि से संचालित — धैर्य, संगठन, मेहनत और दीर्घकालिक लक्ष्य।' },
    9: { en: 'Ruled by Mars — courage, compassion, energy, and service-minded focus.', hi: 'मंगल से संचालित — साहस, करुणा, ऊर्जा और सेवा की भावना।' }
  };

  function todayISO() {
    var d = new Date(Date.now() + 5.5 * 3600000);
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  /* ---- 1. JANAM KUNDLI ---- */
  function initKundli(root) {
    var style = 'north';
    var lastChart = null;
    var lastCity = 'New Delhi';
    function renderForm() {
      var lang = getLang();
      root.innerHTML =
        '<form id="k-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="k-date" type="date" value="1995-08-15" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म समय' : 'Time of Birth') + '<input id="k-time" type="time" value="09:30" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म स्थान' : 'Place of Birth') + '<select id="k-city">' + cityOptions('New Delhi') + '</select></label>' +
          '</div>' +
          '<div id="k-custom" class="astro-form-grid" hidden>' +
            '<label>Latitude<input id="k-lat" type="number" step="0.01" value="28.61"></label>' +
            '<label>Longitude<input id="k-lon" type="number" step="0.01" value="77.21"></label>' +
            '<label>TZ (UTC±)<input id="k-tz" type="number" step="0.5" value="5.5"></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'जन्म कुंडली बनाएँ' : 'Generate Janam Kundli') + '</button>' +
        '</form>' +
        '<div id="k-out" class="astro-result"></div>';
      bindCityToggle('k');
      document.getElementById('k-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = readBirthInputs('k');
        lastCity = inp.cityName;
        lastChart = A.computeChart(inp);
        renderOut();
      });
      var initInp = readBirthInputs('k');
      lastCity = initInp.cityName;
      lastChart = A.computeChart(initInp);
      renderOut();
    }
    function renderOut() {
      var out = document.getElementById('k-out');
      if (!out || !lastChart) return;
      var lang = getLang();
      var c = lastChart;
      var md = A.mangalDosha(c);
      var rows = c.planets.map(function (p) {
        var r = A.RASHIS[p.rashi];
        var n = p.nakshatra;
        return '<tr><td><strong>' + (lang === 'hi' ? p.hi : p.en) + '</strong></td>' +
          '<td>' + r.sym + ' ' + (lang === 'hi' ? r.hi : r.en) + '</td>' +
          '<td>' + fmtDeg(p.degInRashi) + '</td>' +
          '<td>' + p.house + '</td>' +
          '<td>' + (lang === 'hi' ? n.data[1] : n.data[0]) + ' (' + n.pada + ')</td></tr>';
      }).join('');
      var mdLabel = md.severity === 'none'
        ? (lang === 'hi' ? 'नहीं (गैर-मांगलिक)' : 'Not Detected')
        : (md.severity === 'strong'
          ? (lang === 'hi' ? 'प्रबल (लग्न व चंद्र से)' : 'Strong (Lagna & Moon)')
          : (lang === 'hi' ? 'आंशिक' : 'Partial'));
      out.innerHTML =
        '<div class="astro-summary-grid">' +
          '<div><span>' + (lang === 'hi' ? 'लग्न (Ascendant)' : 'Lagna (Ascendant)') + '</span><strong>' + A.RASHIS[c.lagna.rashi].sym + ' ' + (lang === 'hi' ? A.RASHIS[c.lagna.rashi].hi : A.RASHIS[c.lagna.rashi].en) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'चंद्र राशि (Rashi)' : 'Moon Sign (Rashi)') + '</span><strong>' + A.RASHIS[c.moonRashi].sym + ' ' + (lang === 'hi' ? A.RASHIS[c.moonRashi].hi : A.RASHIS[c.moonRashi].en) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'जन्म नक्षत्र (पद)' : 'Nakshatra (Pada)') + '</span><strong>' + (lang === 'hi' ? c.moonNakshatra.data[1] : c.moonNakshatra.data[0]) + ' (' + c.moonNakshatra.pada + ')</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'मंगल दोष' : 'Mangal Dosha') + '</span><strong>' + mdLabel + '</strong></div>' +
        '</div>' +
        '<div class="astro-chart-wrap">' +
          '<div class="astro-chart-head">' +
            '<h3>' + (lang === 'hi' ? 'लग्न कुंडली चक्र' : 'Lagna Kundli Chart') + ' <small>(' + esc(lastCity) + ' · Lahiri ' + c.ayanamsa.toFixed(2) + '°)</small></h3>' +
            '<div class="astro-tabs">' +
              '<button type="button" class="astro-tab-btn' + (style === 'north' ? ' active' : '') + '" data-cs="north">' + (lang === 'hi' ? 'उत्तर भारतीय' : 'North Indian') + '</button>' +
              '<button type="button" class="astro-tab-btn' + (style === 'south' ? ' active' : '') + '" data-cs="south">' + (lang === 'hi' ? 'दक्षिण भारतीय' : 'South Indian') + '</button>' +
            '</div>' +
          '</div>' +
          (style === 'north' ? A.renderNorthChartSVG(c, lang) : A.renderSouthChartSVG(c, lang)) +
        '</div>' +
        '<div class="astro-table-wrap"><table class="astro-table"><thead><tr>' +
          '<th>' + (lang === 'hi' ? 'ग्रह' : 'Planet') + '</th>' +
          '<th>' + (lang === 'hi' ? 'राशि' : 'Sign') + '</th>' +
          '<th>' + (lang === 'hi' ? 'अंश' : 'Degree') + '</th>' +
          '<th>' + (lang === 'hi' ? 'भाव' : 'House') + '</th>' +
          '<th>' + (lang === 'hi' ? 'नक्षत्र (पद)' : 'Nakshatra (Pada)') + '</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';
      out.querySelectorAll('[data-cs]').forEach(function (b) {
        b.addEventListener('click', function () { style = b.getAttribute('data-cs'); renderOut(); });
      });
    }
    renderForm();
    window.addEventListener('indidesk:langchange', function () {
      var prev = lastChart;
      renderForm();
      if (prev) { lastChart = prev; renderOut(); }
    });
  }

  /* ---- 2. KUNDLI MATCHING (36-GUNA) ---- */
  function initMatching(root) {
    var mode = 'rashi';
    var state = { rA: 3, nA: 7, rB: 0, nB: 0, mdA: null, mdB: null };
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<div class="astro-tabs" role="group">' +
          '<button type="button" class="astro-tab-btn' + (mode === 'rashi' ? ' active' : '') + '" data-mm="rashi">' + (lang === 'hi' ? 'राशि व नक्षत्र से' : 'By Rashi & Nakshatra') + '</button>' +
          '<button type="button" class="astro-tab-btn' + (mode === 'birth' ? ' active' : '') + '" data-mm="birth">' + (lang === 'hi' ? 'जन्म विवरण से' : 'By Birth Details') + '</button>' +
        '</div>' +
        '<form id="m-form" class="astro-form">' +
          (mode === 'rashi'
            ? '<div class="astro-match-cols">' +
                '<div class="astro-match-box"><h3>' + (lang === 'hi' ? 'वधू (कन्या)' : 'Bride (Girl)') + '</h3>' +
                  '<label>' + (lang === 'hi' ? 'चंद्र राशि' : 'Moon Sign (Rashi)') + '<select id="m-rA">' + rashiOptions(state.rA, lang) + '</select></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म नक्षत्र' : 'Nakshatra') + '<select id="m-nA">' + nakOptions(state.nA, lang) + '</select></label>' +
                '</div>' +
                '<div class="astro-match-box"><h3>' + (lang === 'hi' ? 'वर (लड़का)' : 'Groom (Boy)') + '</h3>' +
                  '<label>' + (lang === 'hi' ? 'चंद्र राशि' : 'Moon Sign (Rashi)') + '<select id="m-rB">' + rashiOptions(state.rB, lang) + '</select></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म नक्षत्र' : 'Nakshatra') + '<select id="m-nB">' + nakOptions(state.nB, lang) + '</select></label>' +
                '</div>' +
              '</div>'
            : '<div class="astro-match-cols">' +
                '<div class="astro-match-box"><h3>' + (lang === 'hi' ? 'वधू का जन्म विवरण' : 'Bride Birth Details') + '</h3>' +
                  '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="mb-date" type="date" value="1997-04-12" required></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म समय' : 'Time of Birth') + '<input id="mb-time" type="time" value="08:15" required></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म स्थान' : 'Place of Birth') + '<select id="mb-city">' + cityOptions('New Delhi') + '</select></label>' +
                '</div>' +
                '<div class="astro-match-box"><h3>' + (lang === 'hi' ? 'वर का जन्म विवरण' : 'Groom Birth Details') + '</h3>' +
                  '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="mg-date" type="date" value="1995-08-15" required></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म समय' : 'Time of Birth') + '<input id="mg-time" type="time" value="10:30" required></label>' +
                  '<label>' + (lang === 'hi' ? 'जन्म स्थान' : 'Place of Birth') + '<select id="mg-city">' + cityOptions('Mumbai') + '</select></label>' +
                '</div>' +
              '</div>') +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'गुण मिलान करें (36 अंक)' : 'Match Kundli (36 Gunas)') + '</button>' +
        '</form>' +
        '<div id="m-out" class="astro-result"></div>';
      root.querySelectorAll('[data-mm]').forEach(function (b) {
        b.addEventListener('click', function () { mode = b.getAttribute('data-mm'); state.mdA = null; state.mdB = null; renderUI(); });
      });
      document.getElementById('m-form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (mode === 'rashi') {
          state.rA = Number(document.getElementById('m-rA').value);
          state.nA = Number(document.getElementById('m-nA').value);
          state.rB = Number(document.getElementById('m-rB').value);
          state.nB = Number(document.getElementById('m-nB').value);
          state.mdA = null; state.mdB = null;
        } else {
          var cA = A.computeChart(readBirthInputs('mb'));
          var cB = A.computeChart(readBirthInputs('mg'));
          state.rA = cA.moonRashi; state.nA = cA.moonNakshatra.index;
          state.rB = cB.moonRashi; state.nB = cB.moonNakshatra.index;
          state.mdA = A.mangalDosha(cA); state.mdB = A.mangalDosha(cB);
        }
        renderResult();
      });
      renderResult();
    }
    function renderResult() {
      var out = document.getElementById('m-out');
      if (!out) return;
      var lang = getLang();
      var res = A.matchAshtaKoota(state.rA, state.nA, state.rB, state.nB);
      var pct = Math.round((res.total / 36) * 100);
      var verdicts = {
        excellent: { en: 'Excellent Traditional Match (28–36)', hi: 'उत्तम मिलान (28–36)', cls: 'ok' },
        very_good: { en: 'Very Good Match (24–27.5)', hi: 'बहुत अच्छा मिलान (24–27.5)', cls: 'ok' },
        acceptable: { en: 'Moderate / Acceptable Match (18–23.5)', hi: 'मध्यम / स्वीकार्य मिलान (18–23.5)', cls: 'mid' },
        low: { en: 'Below Traditional 18-Guna Threshold', hi: '18 गुणों से कम स्कोर', cls: 'low' }
      };
      var v = verdicts[res.verdict];
      var rows = res.items.map(function (it) {
        return '<tr><td><strong>' + (lang === 'hi' ? it.hi : it.en) + '</strong></td>' +
          '<td>' + esc(lang === 'hi' ? it.aHi : it.a) + '</td>' +
          '<td>' + esc(lang === 'hi' ? it.bHi : it.b) + '</td>' +
          '<td><strong>' + it.score + ' / ' + it.max + '</strong></td></tr>';
      }).join('');
      var notes = [];
      if (res.nadiDosha) notes.push(lang === 'hi' ? 'नाड़ी दोष: दोनों की नाड़ी समान है — पारंपरिक मिलान में विस्तार से जांचें।' : 'Nadi Dosha: Same Nadi (0/8) — traditionally reviewed closely with full charts for exceptions.');
      if (res.bhakootDosha) notes.push(lang === 'hi' ? 'भकूट दोष: राशि अंतर के कारण 0/7 अंक — ग्रह मैत्री व अन्य पक्ष देखें।' : 'Bhakoot Dosha: 0/7 due to Rashi spacing — check planetary friendship and full chart exceptions.');
      if (state.mdA && state.mdB) {
        notes.push((lang === 'hi' ? 'मंगल दोष स्थिति: वधू (' : 'Mangal Dosha Check: Bride (') + state.mdA.severity + ') · ' + (lang === 'hi' ? 'वर (' : 'Groom (') + state.mdB.severity + ').');
      }
      out.innerHTML =
        '<div class="astro-score-card ' + v.cls + '">' +
          '<div class="astro-score-num">' + res.total + '<span> / 36</span></div>' +
          '<div><h3>' + v[lang] + '</h3>' +
          '<p>' + (lang === 'hi' ? A.RASHIS[state.rA].hi + ' · ' + A.NAKSHATRAS[state.nA][1] : A.RASHIS[state.rA].en + ' · ' + A.NAKSHATRAS[state.nA][0]) +
          ' &nbsp;+&nbsp; ' +
          (lang === 'hi' ? A.RASHIS[state.rB].hi + ' · ' + A.NAKSHATRAS[state.nB][1] : A.RASHIS[state.rB].en + ' · ' + A.NAKSHATRAS[state.nB][0]) + '</p>' +
          '<div class="astro-bar"><div style="width:' + pct + '%"></div></div></div>' +
        '</div>' +
        (notes.length ? '<div class="astro-dosha-note">' + notes.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' : '') +
        '<div class="astro-table-wrap"><table class="astro-table"><thead><tr>' +
          '<th>' + (lang === 'hi' ? 'कूट (Koota)' : 'Koota') + '</th>' +
          '<th>' + (lang === 'hi' ? 'वधू' : 'Bride') + '</th>' +
          '<th>' + (lang === 'hi' ? 'वर' : 'Groom') + '</th>' +
          '<th>' + (lang === 'hi' ? 'अंक' : 'Points') + '</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  /* ---- 3. RASHI, NAKSHATRA & BABY NAME AKSHARA ---- */
  function initRashi(root) {
    var last = null;
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<form id="r-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="r-date" type="date" value="2026-06-15" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म समय' : 'Time of Birth') + '<input id="r-time" type="time" value="10:30" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म स्थान' : 'Place of Birth') + '<select id="r-city">' + cityOptions('New Delhi') + '</select></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'राशि, नक्षत्र व नामाक्षर जानें' : 'Find Rashi, Nakshatra & Name Letters') + '</button>' +
        '</form>' +
        '<div id="r-out" class="astro-result"></div>' +
        '<h3 class="astro-subhead">' + (lang === 'hi' ? 'सभी 27 नक्षत्र और 108 नामाक्षर (अक्षर तालिका)' : 'All 27 Nakshatras & 108 Name Syllables (Akshara)') + '</h3>' +
        '<input id="r-filter" class="astro-search" type="search" placeholder="' + (lang === 'hi' ? 'नक्षत्र या अक्षर खोजें...' : 'Filter by nakshatra or syllable (e.g. A, Ku, Rohini)...') + '">' +
        '<div class="astro-table-wrap"><table class="astro-table"><thead><tr>' +
          '<th>#</th><th>' + (lang === 'hi' ? 'नक्षत्र' : 'Nakshatra') + '</th><th>' + (lang === 'hi' ? 'पद 1–4 अक्षर' : 'Pada 1–4 Syllables') + '</th><th>' + (lang === 'hi' ? 'गण / नाड़ी' : 'Gana / Nadi') + '</th>' +
        '</tr></thead><tbody id="r-table"></tbody></table></div>';
      document.getElementById('r-form').addEventListener('submit', function (e) {
        e.preventDefault();
        last = A.computeChart(readBirthInputs('r'));
        renderOut();
      });
      document.getElementById('r-filter').addEventListener('input', renderTable);
      last = A.computeChart(readBirthInputs('r'));
      renderOut();
      renderTable();
    }
    function renderOut() {
      var out = document.getElementById('r-out');
      if (!out || !last) return;
      var lang = getLang();
      var nk = last.moonNakshatra;
      var syll = (lang === 'hi' ? nk.data[7] : nk.data[6])[nk.pada - 1];
      out.innerHTML =
        '<div class="astro-summary-grid">' +
          '<div><span>' + (lang === 'hi' ? 'चंद्र राशि (Rashi)' : 'Moon Sign (Rashi)') + '</span><strong>' + A.RASHIS[last.moonRashi].sym + ' ' + (lang === 'hi' ? A.RASHIS[last.moonRashi].hi : A.RASHIS[last.moonRashi].en) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'नक्षत्र व पद' : 'Nakshatra & Pada') + '</span><strong>' + (lang === 'hi' ? nk.data[1] : nk.data[0]) + ' (Pada ' + nk.pada + ')</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'शुभ नामाक्षर (Starting Syllable)' : 'Traditional Name Syllable') + '</span><strong class="astro-akshara">' + esc(syll) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'सूर्य राशि' : 'Sun Sign (Sidereal)') + '</span><strong>' + A.RASHIS[last.sunRashi].sym + ' ' + (lang === 'hi' ? A.RASHIS[last.sunRashi].hi : A.RASHIS[last.sunRashi].en) + '</strong></div>' +
        '</div>';
    }
    function renderTable() {
      var tb = document.getElementById('r-table');
      if (!tb) return;
      var lang = getLang();
      var q = ((document.getElementById('r-filter') || {}).value || '').trim().toLowerCase();
      tb.innerHTML = A.NAKSHATRAS.map(function (n, i) {
        var text = (n[0] + ' ' + n[1] + ' ' + n[6].join(' ') + ' ' + n[7].join(' ')).toLowerCase();
        if (q && text.indexOf(q) === -1) return '';
        return '<tr><td>' + (i + 1) + '</td><td><strong>' + (lang === 'hi' ? n[1] : n[0]) + '</strong></td>' +
          '<td>' + (lang === 'hi' ? n[7] : n[6]).join(', ') + '</td>' +
          '<td>' + A.GANA_NAMES[lang][n[3]] + ' / ' + A.NADI_NAMES[lang][n[4]] + '</td></tr>';
      }).join('');
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  /* ---- 4. NUMEROLOGY ---- */
  function initNumerology(root) {
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<form id="n-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="n-date" type="date" value="1995-08-15" required></label>' +
            '<label>' + (lang === 'hi' ? 'पूरा नाम (अंग्रेज़ी अक्षरों में, वैकल्पिक)' : 'Full Name (optional, Chaldean)') + '<input id="n-name" type="text" placeholder="e.g. Aarav Sharma" value="Aarav Sharma"></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'अंक ज्योतिष देखें' : 'Calculate Numerology') + '</button>' +
        '</form>' +
        '<div id="n-out" class="astro-result"></div>';
      document.getElementById('n-form').addEventListener('submit', function (e) { e.preventDefault(); renderOut(); });
      renderOut();
    }
    function renderOut() {
      var out = document.getElementById('n-out');
      var dv = ((document.getElementById('n-date') || {}).value || '1995-08-15').split('-').map(Number);
      var nm = (document.getElementById('n-name') || {}).value || '';
      var r = A.numerology(dv[0], dv[1], dv[2], nm);
      var lang = getLang();
      out.innerHTML =
        '<div class="astro-summary-grid">' +
          '<div><span>' + (lang === 'hi' ? 'मूलांक (Birth Number)' : 'Mulank (Birth Number)') + '</span><strong class="astro-akshara">' + r.mulank + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'भाग्यांक (Destiny Number)' : 'Bhagyank (Destiny Number)') + '</span><strong class="astro-akshara">' + r.bhagyank + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'नामांक (Chaldean Name No.)' : 'Name Number (Chaldean)') + '</span><strong class="astro-akshara">' + (r.nameNumber ? r.nameNumber + ' (' + r.nameCompound + ')' : '—') + '</strong></div>' +
        '</div>' +
        '<div class="astro-detail" style="margin-top:14px;margin-bottom:0;">' +
          '<p class="astro-detail-text"><strong>' + (lang === 'hi' ? 'मूलांक ' : 'Mulank ') + r.mulank + ':</strong> ' + NUM_TRAITS[r.mulank][lang] + '</p>' +
          '<p class="astro-detail-text" style="margin-bottom:0;"><strong>' + (lang === 'hi' ? 'भाग्यांक ' : 'Bhagyank ') + r.bhagyank + ':</strong> ' + NUM_TRAITS[r.bhagyank][lang] + '</p>' +
        '</div>';
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  /* ---- 5. MANGAL DOSHA ---- */
  function initMangal(root) {
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<form id="mg-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth') + '<input id="mgd-date" type="date" value="1995-08-15" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म समय' : 'Time of Birth') + '<input id="mgd-time" type="time" value="09:30" required></label>' +
            '<label>' + (lang === 'hi' ? 'जन्म स्थान' : 'Place of Birth') + '<select id="mgd-city">' + cityOptions('New Delhi') + '</select></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'मंगल दोष जांचें' : 'Check Mangal Dosha') + '</button>' +
        '</form>' +
        '<div id="mg-out" class="astro-result"></div>';
      document.getElementById('mg-form').addEventListener('submit', function (e) { e.preventDefault(); renderOut(); });
      renderOut();
    }
    function renderOut() {
      var out = document.getElementById('mg-out');
      var c = A.computeChart(readBirthInputs('mgd'));
      var md = A.mangalDosha(c);
      var lang = getLang();
      var title = md.severity === 'none'
        ? (lang === 'hi' ? 'मंगल दोष नहीं पाया गया' : 'No Mangal Dosha Detected')
        : (md.severity === 'strong'
          ? (lang === 'hi' ? 'लग्न व चंद्र दोनों से मंगल दोष' : 'Mangal Dosha from Both Lagna & Moon')
          : (lang === 'hi' ? 'आंशिक मंगल दोष' : 'Partial Mangal Dosha Detected'));
      var cls = md.severity === 'none' ? 'ok' : (md.severity === 'partial' ? 'mid' : 'low');
      var notes = lang === 'hi' ? md.notesHi : md.notesEn;
      out.innerHTML =
        '<div class="astro-score-card ' + cls + '">' +
          '<div><h3>' + title + '</h3>' +
          '<p>' + (lang === 'hi'
            ? 'मंगल राशि: ' + A.RASHIS[md.marsRashi].hi + ' · लग्न से भाव: ' + md.marsHouseLagna + ' · चंद्र से भाव: ' + md.marsHouseMoon
            : 'Mars Sign: ' + A.RASHIS[md.marsRashi].en + ' · House from Lagna: ' + md.marsHouseLagna + ' · House from Moon: ' + md.marsHouseMoon) + '</p></div>' +
        '</div>' +
        (notes.length ? '<div class="astro-dosha-note">' + notes.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' : '');
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  /* ---- 6. SADE SATI ---- */
  function initSadeSati(root) {
    var selectedRashi = 10;
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<form id="ss-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'अपनी चंद्र राशि चुनें' : 'Select Your Moon Sign (Rashi)') + '<select id="ss-rashi">' + rashiOptions(selectedRashi, lang) + '</select></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'साढ़ेसाती / ढैय्या स्थिति जांचें' : 'Check Sade Sati Status') + '</button>' +
        '</form>' +
        '<div id="ss-out" class="astro-result"></div>';
      document.getElementById('ss-form').addEventListener('submit', function (e) {
        e.preventDefault();
        selectedRashi = Number(document.getElementById('ss-rashi').value);
        renderOut();
      });
      renderOut();
    }
    function renderOut() {
      var out = document.getElementById('ss-out');
      var lang = getLang();
      var st = A.sadeSatiStatus(selectedRashi, new Date());
      var map = {
        rising: { en: 'Sade Sati — Rising Phase (12th from Moon)', hi: 'शनि साढ़ेसाती — उदय चरण (चंद्र से 12वां भाव)', cls: 'mid' },
        peak: { en: 'Sade Sati — Peak Phase (1st / Moon Sign)', hi: 'शनि साढ़ेसाती — शिखर चरण (जन्म राशि पर शनि)', cls: 'low' },
        setting: { en: 'Sade Sati — Setting Phase (2nd from Moon)', hi: 'शनि साढ़ेसाती — अस्त चरण (चंद्र से दूसरा भाव)', cls: 'mid' },
        dhaiya: { en: 'Shani Dhaiya (Panoti) Active', hi: 'शनि ढैय्या सक्रिय', cls: 'mid' },
        none: { en: 'No Active Sade Sati or Dhaiya', hi: 'वर्तमान में साढ़ेसाती या ढैय्या नहीं है', cls: 'ok' }
      };
      var p = map[st.phase];
      var sr = A.RASHIS[st.saturnRashi];
      out.innerHTML =
        '<div class="astro-score-card ' + p.cls + '">' +
          '<div><h3>' + p[lang] + '</h3>' +
          '<p>' + (lang === 'hi'
            ? 'वर्तमान शनि स्थिति (लाहड़ी): ' + sr.sym + ' ' + sr.hi + ' (' + fmtDeg(st.saturnDeg) + ') · आपकी राशि से ' + st.houseFromMoon + 'वां भाव'
            : 'Current Sidereal Saturn (Lahiri): ' + sr.sym + ' ' + sr.en + ' (' + fmtDeg(st.saturnDeg) + ') · ' + st.houseFromMoon + 'th house from your Moon sign') + '</p></div>' +
        '</div>';
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  /* ---- 7. DAILY PANCHANG ---- */
  function initPanchang(root) {
    var today = todayISO();
    function renderUI() {
      var lang = getLang();
      root.innerHTML =
        '<form id="p-form" class="astro-form">' +
          '<div class="astro-form-grid">' +
            '<label>' + (lang === 'hi' ? 'तिथि (Date)' : 'Date') + '<input id="p-date" type="date" value="' + today + '" required></label>' +
            '<label>' + (lang === 'hi' ? 'शहर (City)' : 'City') + '<select id="p-city">' + cityOptions('New Delhi') + '</select></label>' +
          '</div>' +
          '<button type="submit" class="astro-btn">' + (lang === 'hi' ? 'पंचांग देखें' : 'Show Panchang') + '</button>' +
        '</form>' +
        '<div id="p-out" class="astro-result"></div>';
      document.getElementById('p-form').addEventListener('submit', function (e) { e.preventDefault(); renderOut(); });
      renderOut();
    }
    function renderOut() {
      var out = document.getElementById('p-out');
      var lang = getLang();
      var dv = ((document.getElementById('p-date') || {}).value || today).split('-').map(Number);
      var c = A.CITIES[Number((document.getElementById('p-city') || {}).value || 0)] || A.CITIES[0];
      var p = A.computePanchang(dv[0], dv[1], dv[2], c[1], c[2], c[3]);
      out.innerHTML =
        '<div class="astro-summary-grid">' +
          '<div><span>' + (lang === 'hi' ? 'वार' : 'Day') + '</span><strong>' + (lang === 'hi' ? p.weekdayHi : p.weekdayEn) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'सूर्योदय / सूर्यास्त' : 'Sunrise / Sunset') + '</span><strong>' + p.sunrise + ' / ' + p.sunset + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'तिथि (सूर्योदय पर)' : 'Tithi (at Sunrise)') + '</span><strong>' + (lang === 'hi' ? p.tithiHi : p.tithiEn) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'पक्ष' : 'Paksha') + '</span><strong>' + (lang === 'hi' ? p.pakshaHi : p.pakshaEn) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'नक्षत्र (पद)' : 'Nakshatra (Pada)') + '</span><strong>' + (lang === 'hi' ? p.nakshatra.data[1] : p.nakshatra.data[0]) + ' (' + p.nakshatra.pada + ')</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'योग' : 'Yoga') + '</span><strong>' + (lang === 'hi' ? p.yogaHi : p.yogaEn) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'करण' : 'Karana') + '</span><strong>' + (lang === 'hi' ? p.karanaHi : p.karanaEn) + '</strong></div>' +
          '<div><span>' + (lang === 'hi' ? 'चंद्र राशि' : 'Moon Sign') + '</span><strong>' + A.RASHIS[p.moonRashi].sym + ' ' + (lang === 'hi' ? A.RASHIS[p.moonRashi].hi : A.RASHIS[p.moonRashi].en) + '</strong></div>' +
        '</div>' +
        '<div class="astro-table-wrap"><table class="astro-table"><thead><tr>' +
          '<th>' + (lang === 'hi' ? 'मुहूर्त / काल' : 'Period') + '</th><th>' + (lang === 'hi' ? 'समय (' + esc(c[0]) + ')' : 'Local Time (' + esc(c[0]) + ')') + '</th>' +
        '</tr></thead><tbody>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'राहु काल' : 'Rahu Kaal') + '</strong></td><td>' + p.rahuKaal + '</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'यमगण्ड काल' : 'Yamaganda Kaal') + '</strong></td><td>' + p.yamaganda + '</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'गुलिक काल' : 'Gulika Kaal') + '</strong></td><td>' + p.gulikaKaal + '</td></tr>' +
          '<tr><td><strong>' + (lang === 'hi' ? 'अभिजित मुहूर्त' : 'Abhijit Muhurat') + '</strong></td><td>' + p.abhijit + '</td></tr>' +
        '</tbody></table></div>';
    }
    renderUI();
    window.addEventListener('indidesk:langchange', renderUI);
  }

  function collectInputSummary(root) {
    var parts = [];
    root.querySelectorAll('.astro-form label').forEach(function (lbl) {
      var ctrl = lbl.querySelector('input, select');
      if (!ctrl) return;
      var box = ctrl.closest('[hidden]');
      if (box) return;
      var labelText = lbl.firstChild ? lbl.firstChild.textContent.trim() : '';
      var val = ctrl.tagName === 'SELECT'
        ? (ctrl.options[ctrl.selectedIndex] ? ctrl.options[ctrl.selectedIndex].text : ctrl.value)
        : ctrl.value;
      if (labelText && val) parts.push(labelText + ': ' + val);
    });
    return parts.join('  ·  ');
  }

  function buildPlainReport(root, headerMeta) {
    var h1 = document.querySelector('.astro-hero h1');
    var title = h1 ? h1.textContent.trim() : 'IndiDesk Astro Report';
    var lines = [title, 'IndiDesk.in (' + window.location.href + ')'];
    if (headerMeta) lines.push(headerMeta);
    lines.push('---');
    var res = root.querySelector('.astro-result');
    if (res) {
      res.querySelectorAll('.astro-summary-grid > div').forEach(function (card) {
        var k = card.querySelector('span'), v = card.querySelector('strong');
        if (k && v) lines.push(k.textContent.trim() + ': ' + v.textContent.trim());
      });
      res.querySelectorAll('.astro-score-card').forEach(function (sc) {
        var txt = sc.innerText.replace(/\s+/g, ' ').trim();
        if (txt) lines.push(txt);
      });
      res.querySelectorAll('.astro-dosha-note p').forEach(function (p) {
        lines.push('- ' + p.textContent.trim());
      });
      res.querySelectorAll('.astro-table tr').forEach(function (tr) {
        var cells = [];
        tr.querySelectorAll('th, td').forEach(function (c) { cells.push(c.textContent.trim()); });
        if (cells.length) lines.push(cells.join(' | '));
      });
      res.querySelectorAll('.astro-detail-text').forEach(function (p) {
        lines.push(p.textContent.trim());
      });
    }
    lines.push('---');
    lines.push('Note: Traditional, cultural, and informational reading only — not financial, medical, legal, or career advice.');
    return lines.join('\n');
  }

  function mountReportActions(root) {
    if (document.getElementById('astro-report-actions')) return;
    var printHead = document.createElement('div');
    printHead.id = 'astro-print-header';
    printHead.className = 'astro-print-header';
    var hero = document.querySelector('.astro-hero');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(printHead, hero);

    var bar = document.createElement('div');
    bar.id = 'astro-report-actions';
    bar.className = 'astro-report-actions';
    root.parentNode.insertBefore(bar, root.nextSibling);

    function syncBarText() {
      var lang = getLang();
      bar.innerHTML =
        '<div class="astro-report-btns">' +
          '<button type="button" id="astro-pdf-btn" class="astro-btn astro-pdf-btn">' +
            (lang === 'hi' ? '↓ PDF डाउनलोड / प्रिंट करें' : '↓ Download / Save PDF') +
          '</button>' +
          '<button type="button" id="astro-copy-btn" class="astro-btn-sec">' +
            (lang === 'hi' ? 'रिपोर्ट कॉपी करें' : 'Copy Report') +
          '</button>' +
        '</div>' +
        '<p class="astro-report-hint">' +
          (lang === 'hi'
            ? "साफ़ द्विभाषी PDF के लिए प्रिंट विकल्प में 'Save as PDF' चुनें।"
            : "Choose 'Save as PDF' in the print dialog for a crisp vector PDF (EN/HI).") +
        '</p>';

      document.getElementById('astro-pdf-btn').addEventListener('click', function () {
        var meta = collectInputSummary(root);
        var nowIst = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST';
        var h1 = document.querySelector('.astro-hero h1');
        printHead.innerHTML =
          '<div class="astro-ph-top"><strong>IndiDesk<span>.in</span></strong><span>' + esc(nowIst) + '</span></div>' +
          '<div class="astro-ph-title">' + esc(h1 ? h1.textContent.trim() : 'Vedic Astro Report') + '</div>' +
          (meta ? '<div class="astro-ph-meta">' + esc(meta) + '</div>' : '');
        var origTitle = document.title;
        var slug = (root.getAttribute('data-astro-tool') || 'report');
        var d = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
        document.title = 'IndiDesk-' + slug + '-' + d;
        var restore = function () {
          document.title = origTitle;
          window.removeEventListener('afterprint', restore);
        };
        window.addEventListener('afterprint', restore);
        window.print();
        setTimeout(restore, 1500);
      });

      document.getElementById('astro-copy-btn').addEventListener('click', function () {
        var btn = this;
        var meta = collectInputSummary(root);
        var txt = buildPlainReport(root, meta);
        var okLabel = getLang() === 'hi' ? 'कॉपी हो गया ✓' : 'Copied ✓';
        var origLabel = getLang() === 'hi' ? 'रिपोर्ट कॉपी करें' : 'Copy Report';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            btn.textContent = okLabel;
            setTimeout(function () { btn.textContent = origLabel; }, 1600);
          }).catch(function () { window.prompt('Copy report text:', txt); });
        } else {
          window.prompt('Copy report text:', txt);
        }
      });
    }
    syncBarText();
    window.addEventListener('indidesk:langchange', syncBarText);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('astro-tool-root');
    if (!root) return;
    var kind = root.getAttribute('data-astro-tool');
    if (kind === 'kundli') initKundli(root);
    else if (kind === 'matching') initMatching(root);
    else if (kind === 'rashi') initRashi(root);
    else if (kind === 'numerology') initNumerology(root);
    else if (kind === 'mangal') initMangal(root);
    else if (kind === 'sade-sati') initSadeSati(root);
    else if (kind === 'panchang') initPanchang(root);
    mountReportActions(root);
  });
})();
