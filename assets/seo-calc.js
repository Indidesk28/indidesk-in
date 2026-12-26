(function () {
  var mount = document.getElementById('seo-calc-mount');
  if (!mount) return;
  var kind = mount.getAttribute('data-calc-kind');
  var lang = 'en';
  try { lang = localStorage.getItem('indidesk_lang') || 'en'; } catch (e) {}

  function inr(n) { if (!isFinite(n)) n = 0; return '₹' + Math.round(n).toLocaleString('en-IN'); }
  function num(id) { var el = document.getElementById(id); var v = el ? parseFloat(el.value) : 0; return isFinite(v) ? v : 0; }
  function fEmi(p, r, yrs) {
    var rm = Math.max(0, r) / 1200, n = Math.max(1, yrs * 12);
    var emi = rm === 0 ? p / n : (p * rm * Math.pow(1 + rm, n)) / (Math.pow(1 + rm, n) - 1);
    return { emi: emi, total: emi * n, interest: Math.max(0, emi * n - p) };
  }
  function fSip(m, r, yrs) {
    var rm = Math.max(0, r) / 1200, n = Math.max(1, yrs * 12), inv = m * n;
    var fv = rm === 0 ? inv : m * ((Math.pow(1 + rm, n) - 1) / rm) * (1 + rm);
    return { inv: inv, fv: fv, gain: Math.max(0, fv - inv) };
  }
  function fYearly(y, r, yrs, contrib) {
    var bal = 0, inv = 0, rate = Math.max(0, r) / 100, c = contrib || yrs;
    for (var i = 1; i <= yrs; i++) { var add = i <= c ? y : 0; bal = (bal + add) * (1 + rate); inv += add; }
    return { inv: inv, fv: bal, gain: Math.max(0, bal - inv) };
  }
  function fNewTax(ti) {
    if (ti <= 0) return 0;
    var slabs = [[400000,0],[800000,0.05],[1200000,0.10],[1600000,0.15],[2000000,0.20],[2400000,0.25],[Infinity,0.30]];
    var tax = 0, prev = 0;
    for (var i = 0; i < slabs.length; i++) { if (ti > prev) { tax += (Math.min(ti, slabs[i][0]) - prev) * slabs[i][1]; prev = slabs[i][0]; } }
    if (ti <= 1200000) tax = Math.max(0, tax - 60000);
    else if (tax > (ti - 1200000)) tax = ti - 1200000;
    var sur = ti > 20000000 ? 0.25 : (ti > 10000000 ? 0.15 : (ti > 5000000 ? 0.10 : 0));
    return Math.round(tax * (1 + sur) * 1.04);
  }
  function fOldTax(ti, age) {
    if (ti <= 0) return 0;
    var ex = age === '80+' ? 500000 : (age === '60-79' ? 300000 : 250000);
    var tax = 0;
    if (ti > ex) tax += (Math.min(ti, 500000) - ex) * 0.05;
    if (ti > 500000) tax += (Math.min(ti, 1000000) - 500000) * 0.20;
    if (ti > 1000000) tax += (ti - 1000000) * 0.30;
    if (ti <= 500000) tax = Math.max(0, tax - 12500);
    var sur = ti > 50000000 ? 0.37 : (ti > 20000000 ? 0.25 : (ti > 10000000 ? 0.15 : (ti > 5000000 ? 0.10 : 0)));
    return Math.round(tax * (1 + sur) * 1.04);
  }

  var DEFS = {
    ppf: {
      fields: [
        { id: 'f1', l: 'Yearly Deposit (₹, max 1,50,000)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 7.1, step: 0.1 },
        { id: 'f3', l: 'Tenure (Years, min 15)', v: 15, step: 1, full: true }
      ],
      run: function () {
        var r = fYearly(Math.min(150000, Math.max(500, num('f1'))), num('f2'), Math.max(15, Math.round(num('f3'))));
        return { lbl: 'Tax-Free Maturity Value', val: inr(r.fv), stats: [['Total Invested', inr(r.inv)], ['Tax-Free Interest Earned', inr(r.gain)]], bar: [r.inv, r.gain, 'Invested', 'Interest'] };
      }
    },
    sip: {
      fields: [
        { id: 'f1', l: 'Monthly SIP Investment (₹)', v: 5000, step: 500 },
        { id: 'f2', l: 'Expected Return (% p.a.)', v: 12, step: 0.5 },
        { id: 'f3', l: 'Time Period (Years)', v: 15, step: 1, full: true }
      ],
      run: function () {
        var r = fSip(Math.max(0, num('f1')), num('f2'), Math.max(1, num('f3')));
        return { lbl: 'Estimated Maturity Value', val: inr(r.fv), stats: [['Total Invested', inr(r.inv)], ['Estimated Wealth Gain', inr(r.gain)], ['Wealth Multiple', (r.inv > 0 ? (r.fv / r.inv).toFixed(2) : '0') + 'x']], bar: [r.inv, r.gain, 'Invested', 'Returns'] };
      }
    },
    emi: {
      fields: [
        { id: 'f1', l: 'Loan Amount (₹)', v: 1000000, step: 10000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 8.75, step: 0.1 },
        { id: 'f3', l: 'Loan Tenure (Years)', v: 10, step: 1, full: true }
      ],
      run: function () {
        var p = Math.max(0, num('f1')), r = fEmi(p, num('f2'), Math.max(1, num('f3')));
        return { lbl: 'Monthly EMI', val: inr(r.emi), stats: [['Principal Amount', inr(p)], ['Total Interest Payable', inr(r.interest)], ['Total Payment', inr(r.total)]], bar: [p, r.interest, 'Principal', 'Interest'] };
      }
    },
    'home-loan-emi': {
      fields: [
        { id: 'f1', l: 'Home Loan Amount (₹)', v: 4000000, step: 50000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 8.5, step: 0.1 },
        { id: 'f3', l: 'Loan Tenure (Years)', v: 20, step: 1, full: true }
      ],
      run: function () {
        var p = Math.max(0, num('f1')), r = fEmi(p, num('f2'), Math.max(1, num('f3')));
        return { lbl: 'Monthly Home Loan EMI', val: inr(r.emi), stats: [['Principal Amount', inr(p)], ['Total Interest Payable', inr(r.interest)], ['Total Payment', inr(r.total)]], bar: [p, r.interest, 'Principal', 'Interest'] };
      }
    },
    'income-tax': {
      fields: [
        { id: 'f1', l: 'Annual Gross Income (₹)', v: 1400000, step: 10000 },
        { id: 'f2', l: 'Employment Type', type: 'select', v: 'sal', opts: [['sal','Salaried / Pensioner'],['oth','Self-Employed / Business']] },
        { id: 'f3', l: 'Old Regime Deductions (80C/80D/HRA ₹)', v: 200000, step: 5000 },
        { id: 'f4', l: 'Age Group (Old Regime)', type: 'select', v: '<60', opts: [['<60','Below 60 yrs'],['60-79','Senior (60–79)'],['80+','Super Senior (80+)']] }
      ],
      run: function () {
        var g = Math.max(0, num('f1')), sal = document.getElementById('f2').value === 'sal';
        var nti = Math.max(0, g - (sal ? 75000 : 0)), oti = Math.max(0, g - (sal ? 50000 : 0) - Math.max(0, num('f3')));
        var nt = fNewTax(nti), ot = fOldTax(oti, document.getElementById('f4').value);
        var msg = nt < ot ? 'New Regime saves ' + inr(ot - nt) : (ot < nt ? 'Old Regime saves ' + inr(nt - ot) : 'Both regimes equal');
        return { lbl: 'New Regime Tax (incl. 4% Cess)', val: inr(nt), stats: [['New Taxable Income', inr(nti)], ['Old Regime Tax (incl. 4% Cess)', inr(ot)], ['Old Taxable Income', inr(oti)], ['Better Option', msg]], bar: [nt, ot, 'New Tax', 'Old Tax'] };
      }
    },
    gst: {
      fields: [
        { id: 'f1', l: 'Calculation Mode', type: 'select', v: 'add', opts: [['add','Add GST (Exclusive Price)'],['rem','Remove GST (Inclusive MRP)']] },
        { id: 'f2', l: 'GST Rate (%)', v: 18, step: 1 },
        { id: 'f3', l: 'Amount (₹)', v: 10000, step: 100, full: true }
      ],
      run: function () {
        var mode = document.getElementById('f1').value, amt = Math.max(0, num('f3')), rate = Math.max(0, num('f2')) / 100;
        var net = mode === 'add' ? amt : amt / (1 + rate);
        var tax = mode === 'add' ? amt * rate : amt - net;
        return { lbl: 'Total Amount', val: inr(net + tax), stats: [['Net / Base Price', inr(net)], ['Total GST', inr(tax)], ['CGST (50%) / SGST (50%)', inr(tax / 2) + ' each']], bar: [net, tax, 'Base Price', 'GST'] };
      }
    },
    fd: {
      fields: [
        { id: 'f1', l: 'Fixed Deposit Amount (₹)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 7.0, step: 0.1 },
        { id: 'f3', l: 'Tenure (Years)', v: 5, step: 0.5, full: true }
      ],
      run: function () {
        var p = Math.max(0, num('f1')), fv = p * Math.pow(1 + num('f2') / 400, 4 * Math.max(0, num('f3')));
        return { lbl: 'FD Maturity Value', val: inr(fv), stats: [['Deposited Amount', inr(p)], ['Total Interest Earned', inr(Math.max(0, fv - p))]], bar: [p, Math.max(0, fv - p), 'Principal', 'Interest'] };
      }
    },
    rd: {
      fields: [
        { id: 'f1', l: 'Monthly Deposit (₹)', v: 3000, step: 500 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 6.7, step: 0.1 },
        { id: 'f3', l: 'Tenure (Years)', v: 5, step: 1, full: true }
      ],
      run: function () {
        var m = Math.max(0, num('f1')), r = num('f2') / 100, months = Math.max(1, Math.round(num('f3') * 12)), fv = 0;
        for (var k = 0; k < months; k++) fv += m * Math.pow(1 + r / 4, 4 * ((months - k) / 12));
        var inv = m * months;
        return { lbl: 'RD Maturity Value', val: inr(fv), stats: [['Total Deposited', inr(inv)], ['Total Interest Earned', inr(Math.max(0, fv - inv))]], bar: [inv, Math.max(0, fv - inv), 'Deposited', 'Interest'] };
      }
    },
    ssy: {
      fields: [
        { id: 'f1', l: 'Yearly Deposit (₹, max 1,50,000)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 8.2, step: 0.1 }
      ],
      run: function () {
        var r = fYearly(Math.min(150000, Math.max(250, num('f1'))), num('f2'), 21, 15);
        return { lbl: '21-Year Maturity Value', val: inr(r.fv), stats: [['Total Invested (15 yrs)', inr(r.inv)], ['Tax-Free Interest', inr(r.gain)]], bar: [r.inv, r.gain, 'Invested', 'Interest'] };
      }
    },
    scss: {
      fields: [
        { id: 'f1', l: 'Deposit Amount (₹, max 30,00,000)', v: 1500000, step: 50000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 8.2, step: 0.1 },
        { id: 'f3', l: 'Tenure (Years)', v: 5, step: 1, full: true }
      ],
      run: function () {
        var p = Math.min(3000000, Math.max(0, num('f1'))), q = (p * (num('f2') / 100)) / 4;
        return { lbl: 'Quarterly Interest Payout', val: inr(q), stats: [['Monthly Equivalent', inr(q / 3)], ['Total Interest Earned', inr(q * 4 * num('f3'))], ['Principal Returned at Maturity', inr(p)]] };
      }
    },
    nsc: {
      fields: [
        { id: 'f1', l: 'NSC Investment Amount (₹)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Interest Rate (% p.a.)', v: 7.7, step: 0.1 }
      ],
      run: function () {
        var p = Math.max(0, num('f1')), fv = p * Math.pow(1 + num('f2') / 100, 5);
        return { lbl: '5-Year Maturity Value', val: inr(fv), stats: [['Principal Invested', inr(p)], ['Total Interest Earned', inr(Math.max(0, fv - p))]], bar: [p, Math.max(0, fv - p), 'Principal', 'Interest'] };
      }
    },
    hra: {
      fields: [
        { id: 'f1', l: 'Annual Basic + DA (₹)', v: 600000, step: 10000 },
        { id: 'f2', l: 'Annual HRA Received (₹)', v: 240000, step: 5000 },
        { id: 'f3', l: 'Annual Rent Paid (₹)', v: 216000, step: 5000 },
        { id: 'f4', l: 'City Category', type: 'select', v: 'metro', opts: [['metro','Metro City (50%)'],['non','Non-Metro City (40%)']] }
      ],
      run: function () {
        var basic = Math.max(0, num('f1')), hra = Math.max(0, num('f2')), rent = Math.max(0, num('f3'));
        var b = Math.max(0, rent - 0.1 * basic), c = (document.getElementById('f4').value === 'metro' ? 0.5 : 0.4) * basic;
        var ex = Math.min(hra, b, c);
        return { lbl: 'Annual Exempt HRA', val: inr(ex), stats: [['Taxable HRA', inr(Math.max(0, hra - ex))], ['Rent minus 10% Basic', inr(b)], ['Metro / Non-Metro Limit', inr(c)]], bar: [ex, Math.max(0, hra - ex), 'Exempt', 'Taxable'] };
      }
    },
    gratuity: {
      fields: [
        { id: 'f1', l: 'Last Monthly Basic + DA (₹)', v: 50000, step: 1000 },
        { id: 'f2', l: 'Completed Years of Service', v: 7, step: 1 }
      ],
      run: function () {
        var yrs = Math.max(0, num('f2')), g = (15 * Math.max(0, num('f1')) * yrs) / 26;
        return { lbl: 'Estimated Gratuity Amount', val: inr(g), stats: [['Eligibility (≥5 yrs)', yrs >= 5 ? 'Eligible' : 'Normally after 5 yrs'], ['Private Tax-Exempt Cap', '₹20,00,000']] };
      }
    },
    'in-hand-salary': {
      fields: [
        { id: 'f1', l: 'Annual CTC (₹)', v: 1200000, step: 10000 },
        { id: 'f2', l: 'Annual Variable / Bonus (₹)', v: 0, step: 5000 },
        { id: 'f3', l: 'Monthly Employee PF (₹)', v: 1800, step: 100 },
        { id: 'f4', l: 'Monthly Professional Tax (₹)', v: 200, step: 50 }
      ],
      run: function () {
        var ctc = Math.max(0, num('f1')), tax = fNewTax(Math.max(0, ctc - 75000));
        var mg = Math.max(0, ctc - num('f2')) / 12, ded = num('f3') + num('f4'), mTds = tax / 12;
        var take = Math.max(0, mg - mTds - ded);
        return { lbl: 'Est. Monthly In-Hand Salary', val: inr(take), stats: [['Monthly Gross', inr(mg)], ['Est. Monthly TDS (New Regime)', inr(mTds)], ['Monthly PF + Prof. Tax', inr(ded)], ['Annual Take-Home', inr(Math.max(0, ctc - tax - ded * 12))]] };
      }
    },
    age: {
      fields: [
        { id: 'f1', l: 'Date of Birth', type: 'date', v: '2000-01-01' },
        { id: 'f2', l: 'Calculate Age As On', type: 'date', v: new Date().toISOString().slice(0, 10) }
      ],
      run: function () {
        var d1v = document.getElementById('f1').value, d2v = document.getElementById('f2').value;
        if (!d1v || !d2v) return { lbl: 'Exact Age', val: 'Select dates', stats: [] };
        var d1 = new Date(d1v + 'T00:00:00'), d2 = new Date(d2v + 'T00:00:00');
        if (d2 < d1) return { lbl: 'Exact Age', val: 'Invalid dates', stats: [] };
        var y = d2.getFullYear() - d1.getFullYear(), m = d2.getMonth() - d1.getMonth(), d = d2.getDate() - d1.getDate();
        if (d < 0) { m--; d += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate(); }
        if (m < 0) { y--; m += 12; }
        var days = Math.floor((d2 - d1) / 86400000);
        var nb = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
        if (nb <= d2) nb.setFullYear(d2.getFullYear() + 1);
        return { lbl: 'Exact Age', val: y + ' yrs, ' + m + ' mo, ' + d + ' d', stats: [['Total Days Lived', days.toLocaleString('en-IN') + ' days'], ['Next Birthday In', Math.ceil((nb - d2) / 86400000) + ' days']] };
      }
    },
    'compound-interest': {
      fields: [
        { id: 'f1', l: 'Principal Amount (₹)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Annual Interest Rate (% p.a.)', v: 8.5, step: 0.1 },
        { id: 'f3', l: 'Time Period (Years)', v: 10, step: 1 },
        { id: 'f4', l: 'Compounding Frequency', type: 'select', v: '4', opts: [['1','Yearly (1×)'],['2','Half-Yearly (2×)'],['4','Quarterly (4×)'],['12','Monthly (12×)']] }
      ],
      run: function () {
        var p = Math.max(0, num('f1'));
        var r = Math.max(0, num('f2')) / 100;
        var t = Math.max(0, num('f3'));
        var n = Math.max(1, parseInt(document.getElementById('f4').value, 10) || 4);
        var fv = p * Math.pow(1 + r / n, n * t);
        var ci = Math.max(0, fv - p);
        var si = p * r * t;
        return {
          lbl: 'Maturity Amount (Compound)',
          val: inr(fv),
          stats: [
            ['Principal Invested', inr(p)],
            ['Compound Interest Earned', inr(ci)],
            ['Simple Interest (for comparison)', inr(si)],
            ['Extra Gain from Compounding', inr(Math.max(0, ci - si))]
          ],
          bar: [p, ci, 'Principal', 'Interest']
        };
      }
    },
    inflation: {
      fields: [
        { id: 'f1', l: 'Current Cost / Amount (₹)', v: 100000, step: 5000 },
        { id: 'f2', l: 'Expected Inflation Rate (% p.a.)', v: 6, step: 0.5 },
        { id: 'f3', l: 'Time Period (Years)', v: 10, step: 1, full: true }
      ],
      run: function () {
        var pv = Math.max(0, num('f1'));
        var r = Math.max(0, num('f2')) / 100;
        var t = Math.max(0, num('f3'));
        var fv = pv * Math.pow(1 + r, t);
        var power = r === 0 ? pv : pv / Math.pow(1 + r, t);
        var inc = Math.max(0, fv - pv);
        return {
          lbl: 'Future Cost After ' + t + ' Years',
          val: inr(fv),
          stats: [
            ['Current Cost Today', inr(pv)],
            ['Total Price Increase', inr(inc)],
            ['Cumulative Inflation', (pv > 0 ? ((inc / pv) * 100).toFixed(1) : '0.0') + '%'],
            ['Purchasing Power of ' + inr(pv), inr(power)]
          ],
          bar: [pv, inc, "Today's Cost", 'Inflation Impact']
        };
      }
    }
  };

  var def = DEFS[kind];
  if (!def) return;

  var html = '<div class="sc-grid"><div class="sc-inputs">';
  for (var i = 0; i < def.fields.length; i++) {
    var f = def.fields[i];
    html += '<div class="sc-field' + (f.full ? ' full' : '') + '"><label for="' + f.id + '">' + f.l + '</label>';
    if (f.type === 'select') {
      html += '<select id="' + f.id + '">';
      for (var o = 0; o < f.opts.length; o++) html += '<option value="' + f.opts[o][0] + '"' + (f.opts[o][0] === f.v ? ' selected' : '') + '>' + f.opts[o][1] + '</option>';
      html += '</select>';
    } else {
      html += '<input id="' + f.id + '" type="' + (f.type || 'number') + '" value="' + f.v + '"' + (f.step ? ' step="' + f.step + '"' : '') + '/>';
    }
    html += '</div>';
  }
  html += '</div><div class="sc-result"><div class="sc-res-lbl" id="sc-lbl"></div><div class="sc-res-val" id="sc-val"></div><div id="sc-stats"></div><div class="sc-bar" id="sc-bar" style="display:none"><div class="sc-bar-a" id="sc-ba"></div><div class="sc-bar-b" id="sc-bb"></div></div><div class="sc-leg" id="sc-leg" style="display:none"></div></div></div>';
  mount.innerHTML = html;

  function update() {
    var r = def.run();
    document.getElementById('sc-lbl').textContent = r.lbl;
    document.getElementById('sc-val').textContent = r.val;
    var sb = document.getElementById('sc-stats');
    sb.innerHTML = (r.stats || []).map(function (s) {
      return '<div class="sc-stat"><span>' + s[0] + '</span><strong>' + s[1] + '</strong></div>';
    }).join('');
    var bar = document.getElementById('sc-bar'), leg = document.getElementById('sc-leg');
    if (r.bar && (r.bar[0] + r.bar[1]) > 0) {
      var pa = Math.max(0, Math.min(100, (r.bar[0] / (r.bar[0] + r.bar[1])) * 100));
      document.getElementById('sc-ba').style.width = pa.toFixed(1) + '%';
      document.getElementById('sc-bb').style.width = (100 - pa).toFixed(1) + '%';
      bar.style.display = 'flex';
      leg.style.display = 'flex';
      leg.innerHTML = '<span><i class="sc-dot" style="background:#0F766E"></i>' + r.bar[2] + '</span><span><i class="sc-dot" style="background:#C81E1E"></i>' + r.bar[3] + '</span>';
    } else { bar.style.display = 'none'; leg.style.display = 'none'; }
  }

  mount.querySelectorAll('input, select').forEach(function (el) {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });
  update();
})();
