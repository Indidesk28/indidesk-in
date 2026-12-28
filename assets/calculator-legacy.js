/* Legacy IndiDesk catalogue; extracted without changing calculator IDs or URLs. */
(function(root,factory){
 var api=factory(typeof module==='object'&&module.exports?require('./calculator-tax.js'):root.IndiDeskTax, typeof module==='object'&&module.exports?require('./calculator-legacy-i18n.js'):root.IndiDeskLegacyI18n);
 if(typeof module==='object'&&module.exports)module.exports=api;else root.IndiDeskLegacy=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(tax,i18n){
 'use strict';
    var CATS = [
      { id: 'invest', num: 1, color: '#2563EB', en: 'Investment Calculators', hi: 'निवेश कैलकुलेटर' },
      { id: 'loan', num: 2, color: '#16A34A', en: 'Loan & EMI Calculators', hi: 'लोन और EMI कैलकुलेटर' },
      { id: 'bank', num: 3, color: '#EA580C', en: 'Banking & Savings', hi: 'बैंकिंग और बचत' },
      { id: 'salary', num: 4, color: '#0D9488', en: 'Salary & Income', hi: 'सैलरी और आय' },
      { id: 'tax', num: 5, color: '#7C3AED', en: 'Tax Calculators', hi: 'टैक्स कैलकुलेटर' },
      { id: 'retire', num: 6, color: '#65A30D', en: 'Retirement & Pension', hi: 'रिटायरमेंट और पेंशन' },
      { id: 'credit', num: 7, color: '#0284C7', en: 'Credit & Debt', hi: 'क्रेडिट और कर्ज़' },
      { id: 'biz', num: 8, color: '#CA8A04', en: 'Business & Profit', hi: 'बिज़नेस और लाभ' },
      { id: 'prop', num: 9, color: '#15803D', en: 'Property & Real Estate', hi: 'प्रॉपर्टी व रियल एस्टेट' },
      { id: 'plan', num: 10, color: '#E11D48', en: 'Financial Planning & Budget', hi: 'बजट व वित्तीय योजना' }
    ];

    function inr(n) {
      if (!Number.isFinite(n)) throw new RangeError("Non-finite result");
      return '₹' + Math.round(n).toLocaleString('en-IN');
    }
    function pct(n) {
      if (!Number.isFinite(n)) throw new RangeError("Non-finite result");
      return (Math.round(n * 100) / 100).toLocaleString('en-IN') + '%';
    }
    function numFmt(n) {
      if (!Number.isFinite(n)) throw new RangeError("Non-finite result");
      return (Math.round(n * 100) / 100).toLocaleString('en-IN');
    }

    function fEmi(p, rate, yrs) {
      var r = Math.max(0, rate) / 1200;
      var n = Math.max(1, Math.round(yrs * 12));
      var emi = r === 0 ? p / n : p * r / -Math.expm1(-n * Math.log1p(r));
      var total = emi * n;
      return { emi: emi, total: total, interest: Math.max(0, total - p), months: n };
    }
    function fSip(m, rate, yrs) {
      var r = rate / 1200;
      var n = Math.max(1, Math.round(yrs * 12));
      var inv = m * n;
      var fv = r === 0 ? inv : m * Math.expm1(n * Math.log1p(r)) / r * (1 + r);
      return { inv: inv, fv: fv, gain: fv - inv };
    }
    function fStepSip(m, stepPct, rate, yrs) {
      var r = rate / 1200;
      var bal = 0, inv = 0, cur = m;
      var totalM = Math.max(1, Math.round(yrs * 12));
      for (var i = 1; i <= totalM; i++) {
        bal = (bal + cur) * (1 + r);
        inv += cur;
        if (i % 12 === 0) cur = cur * (1 + stepPct / 100);
      }
      return { inv: inv, fv: bal, gain: bal - inv };
    }
    function fCompound(p, rate, yrs, freq) {
      var f = freq || 4;
      var fv = p * Math.pow(1 + (rate / 100) / f, f * yrs);
      return { inv: p, fv: fv, gain: fv - p };
    }
    function fRd(m, rate, yrs) {
      var r = Math.max(0, rate) / 100;
      var months = Math.max(1, Math.round(yrs * 12));
      var total = 0;
      for (var k = 0; k < months; k++) total += m * Math.pow(1 + r / 4, 4 * ((months - k) / 12));
      var inv = m * months;
      return { inv: inv, fv: total, gain: Math.max(0, total - inv) };
    }
    function fYearlyComp(y, rate, yrs, contribYrs) {
      var r = Math.max(0, rate) / 100;
      var bal = 0, inv = 0;
      var cY = contribYrs || yrs;
      for (var i = 1; i <= yrs; i++) {
        var add = i <= cY ? y : 0;
        bal = (bal + add) * (1 + r);
        inv += add;
      }
      return { inv: inv, fv: bal, gain: Math.max(0, bal - inv) };
    }
    function fNewTax(ti) { return tax.normalTax(ti,'new','<60'); }
    function fOldTax(ti, age) { return tax.normalTax(ti,'old',age); }
    function fGoalSip(target, rate, yrs) {
      var r = rate / 1200;
      var n = Math.max(1, Math.round(yrs * 12));
      var m = r === 0 ? target / n : target * r / (Math.expm1(n * Math.log1p(r)) * (1 + r));
      return { sip: m, inv: m * n, gain: target - m * n };
    }
    function fBalMonths(p, rate, pay) {
      var r = rate / 1200;
      if (p === 0) return { months: 0, interest: 0 };
      if (pay <= p * r || pay <= 0) return { months: Infinity, interest: Infinity };
      var bal = p, m = 0, totInt = 0;
      while (bal > 0.000001 && m < 1440) {
        var interest = bal * r;
        totInt += interest;
        bal = Math.max(0, bal + interest - pay);
        m++;
      }
      if (bal > 0.000001) return { months: Infinity, interest: Infinity };
      return { months: m, interest: totInt };
    }

    function sipTool(id, cat, en, hi, desc, dAmt, dRate, dYrs) {
      return {
        id: id, cat: cat, en: en, hi: hi, desc: desc,
        fields: [
          { k: 'amt', l: 'Monthly Investment (₹)', lHi: 'मासिक निवेश (₹)', v: dAmt || 5000, step: 500 },
          { k: 'rate', l: 'Expected Return (% p.a.)', lHi: 'अपेक्षित रिटर्न (% वार्षिक)', v: dRate || 12, step: 0.5 },
          { k: 'yrs', l: 'Time Period (Years)', lHi: 'समय अवधि (वर्ष)', v: dYrs || 15, step: 1, full: true }
        ],
        calc: function (v) {
          var res = fSip(v.amt, v.rate, v.yrs);
          return {
            mainLbl: 'Estimated Value', mainVal: inr(res.fv),
            stats: [['Invested Amount', inr(res.inv)], ['Estimated Returns', inr(res.gain)], ['Wealth Multiple', (res.inv > 0 ? (res.fv / res.inv).toFixed(2) : '0') + 'x']],
            bar: [res.inv, res.gain, 'Invested', 'Returns'],
            note: 'Assumes monthly compounding at the entered annual return rate. Market returns vary.'
          };
        }
      };
    }

    function loanTool(id, en, hi, desc, dAmt, dRate, dYrs) {
      return {
        id: id, cat: 'loan', en: en, hi: hi, desc: desc,
        fields: [
          { k: 'amt', l: 'Loan Amount (₹)', lHi: 'लोन राशि (₹)', v: dAmt, step: 10000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', lHi: 'ब्याज दर (% वार्षिक)', v: dRate, step: 0.1 },
          { k: 'yrs', l: 'Loan Tenure (Years)', lHi: 'लोन अवधि (वर्ष)', v: dYrs, step: 1, full: true }
        ],
        calc: function (v) {
          var r = fEmi(v.amt, v.rate, v.yrs);
          return {
            mainLbl: 'Monthly EMI', mainVal: inr(r.emi),
            stats: [['Principal Amount', inr(v.amt)], ['Total Interest', inr(r.interest)], ['Total Payable', inr(r.total)], ['Total Months', numFmt(r.months)]],
            bar: [v.amt, r.interest, 'Principal', 'Interest'],
            note: 'Standard reducing-balance EMI calculation used by Indian banks.'
          };
        }
      };
    }

    function lumpsumTool(id, cat, en, hi, desc, dAmt, dRate, dYrs, freq) {
      return {
        id: id, cat: cat, en: en, hi: hi, desc: desc,
        fields: [
          { k: 'amt', l: 'Principal / Deposit (₹)', lHi: 'निवेश / जमा राशि (₹)', v: dAmt, step: 1000 },
          { k: 'rate', l: 'Interest / Return (% p.a.)', lHi: 'ब्याज / रिटर्न (% वार्षिक)', v: dRate, step: 0.1 },
          { k: 'yrs', l: 'Time Period (Years)', lHi: 'समय अवधि (वर्ष)', v: dYrs, step: 0.5, full: true }
        ],
        calc: function (v) {
          var effectiveFreq = v.freq ? Number(v.freq) : (freq || 1);
          var r = fCompound(v.amt, v.rate, v.yrs, effectiveFreq);
          return {
            mainLbl: 'Maturity Value', mainVal: inr(r.fv),
            stats: [['Invested Amount', inr(r.inv)], ['Total Interest / Gain', inr(r.gain)], ['Compounding', (effectiveFreq === 4 ? 'Quarterly' : (effectiveFreq === 12 ? 'Monthly' : effectiveFreq === 2 ? 'Half-Yearly' : 'Annual'))]],
            bar: [r.inv, r.gain, 'Principal', 'Interest/Gain'],
            note: 'Illustrative estimate based on fixed rate compounding.'
          };
        }
      };
    }

    var TOOLS = [
      /* 1. INVESTMENT (16) */
      sipTool('sip', 'invest', 'SIP Calculator', 'SIP कैलकुलेटर', 'Monthly mutual fund SIP maturity & wealth estimator.', 5000, 12, 15),
      lumpsumTool('mutual-fund', 'invest', 'Mutual Fund Returns Calculator', 'म्यूचुअल फ़ंड रिटर्न', 'Lumpsum mutual fund future value estimator.', 100000, 12, 10, 1),
      lumpsumTool('compound-interest', 'invest', 'Compound Interest Calculator', 'चक्रवृद्धि ब्याज कैलकुलेटर', 'Calculate compound interest growth over time.', 50000, 8, 5, 4),
      {
        id: 'simple-interest', cat: 'invest', en: 'Simple Interest Calculator', hi: 'साधारण ब्याज कैलकुलेटर', desc: 'SI = (P × R × T) / 100 quick calculation.',
        fields: [
          { k: 'p', l: 'Principal (₹)', v: 50000, step: 1000 },
          { k: 'r', l: 'Rate (% p.a.)', v: 7.5, step: 0.1 },
          { k: 't', l: 'Time (Years)', v: 3, step: 0.5, full: true }
        ],
        calc: function (v) {
          var si = (v.p * v.r * v.t) / 100;
          return { mainLbl: 'Simple Interest', mainVal: inr(si), stats: [['Principal', inr(v.p)], ['Total Amount', inr(v.p + si)]], bar: [v.p, si, 'Principal', 'Interest'], note: 'Linear simple interest without compounding.' };
        }
      },
      {
        id: 'cagr', cat: 'invest', en: 'CAGR Calculator', hi: 'CAGR कैलकुलेटर', desc: 'Compound Annual Growth Rate between start and end value.',
        fields: [
          { k: 'start', l: 'Initial Value (₹)', v: 100000, step: 5000 },
          { k: 'end', l: 'Final Value (₹)', v: 250000, step: 5000 },
          { k: 'yrs', l: 'Duration (Years)', v: 5, step: 0.5, full: true }
        ],
        calc: function (v) {
          var cagr = (v.start > 0 && v.yrs > 0) ? (Math.pow(v.end / v.start, 1 / v.yrs) - 1) * 100 : 0;
          var absRet = v.start > 0 ? ((v.end - v.start) / v.start) * 100 : 0;
          return { mainLbl: 'Annualized CAGR', mainVal: pct(cagr), stats: [['Absolute Return', pct(absRet)], ['Total Gain', inr(v.end - v.start)]], note: 'CAGR shows steady annual compounded return rate.' };
        }
      },
      {
        id: 'xirr', cat: 'invest', en: 'XIRR Calculator (SIP Approx)', hi: 'XIRR कैलकुलेटर', desc: 'Estimate annualized return on regular monthly SIP investments.',
        fields: [
          { k: 'm', l: 'Monthly Investment (₹)', v: 10000, step: 500 },
          { k: 'yrs', l: 'Years Invested', v: 5, step: 0.5 },
          { k: 'fv', l: 'Current Portfolio Value (₹)', v: 850000, step: 5000, full: true }
        ],
        calc: function (v) {
          var n = Math.max(1, Math.round(v.yrs * 12));
          var inv = v.m * n;
          var lo = -0.999999, hi = 1e6, mid = 0.1;
          for (var iter = 0; iter < 50; iter++) {
            mid = (lo + hi) / 2;
            var rm = Math.pow(1 + mid, 1 / 12) - 1;
            var val = Math.abs(rm) < 1e-7 ? inv : v.m * ((Math.pow(1 + rm, n) - 1) / rm) * (1 + rm);
            if (val > v.fv) hi = mid; else lo = mid;
          }
          return { mainLbl: 'Approx. Annual XIRR', mainVal: pct(mid * 100), stats: [['Total Invested', inr(inv)], ['Profit / Loss', inr(v.fv - inv)], ['Absolute Return', pct(inv > 0 ? ((v.fv - inv) / inv) * 100 : 0)]], note: 'Uses annualized internal rate for equal monthly cash flows.' };
        }
      },
      {
        id: 'roi', cat: 'invest', en: 'ROI Calculator', hi: 'ROI कैलकुलेटर', desc: 'Return on Investment percentage and net profit.',
        fields: [
          { k: 'inv', l: 'Amount Invested (₹)', v: 200000, step: 5000 },
          { k: 'ret', l: 'Amount Returned (₹)', v: 280000, step: 5000 }
        ],
        calc: function (v) {
          var profit = v.ret - v.inv;
          var roi = v.inv > 0 ? (profit / v.inv) * 100 : 0;
          return { mainLbl: 'Return on Investment', mainVal: pct(roi), stats: [['Net Profit / Loss', inr(profit)], ['Invested Capital', inr(v.inv)]], bar: [Math.max(0, v.inv), Math.max(0, profit), 'Invested', 'Profit'], note: 'ROI = (Final Value - Cost) / Cost × 100.' };
        }
      },
      {
        id: 'stock-returns', cat: 'invest', en: 'Stock Returns Calculator', hi: 'शेयर रिटर्न कैलकुलेटर', desc: 'Total stock profit including buy/sell prices and quantity.',
        fields: [
          { k: 'qty', l: 'Number of Shares', v: 100, step: 1 },
          { k: 'buy', l: 'Buy Price / Share (₹)', v: 450, step: 1 },
          { k: 'sell', l: 'Sell Price / Share (₹)', v: 620, step: 1 },
          { k: 'chg', l: 'Brokerage & Taxes (₹)', v: 120, step: 10 }
        ],
        calc: function (v) {
          var cost = v.qty * v.buy, rev = v.qty * v.sell;
          var net = rev - cost - v.chg;
          return { mainLbl: 'Net Profit / Loss', mainVal: inr(net), stats: [['Buy Value', inr(cost)], ['Sell Value', inr(rev)], ['Net Return %', pct(cost > 0 ? (net / cost) * 100 : 0)]], note: 'Includes entered brokerage, STT, and charges.' };
        }
      },
      {
        id: 'dividend-yield', cat: 'invest', en: 'Dividend Yield Calculator', hi: 'डिविडेंड यील्ड कैलकुलेटर', desc: 'Check annual dividend income and yield %.',
        fields: [
          { k: 'price', l: 'Share Price (₹)', v: 1200, step: 10 },
          { k: 'div', l: 'Annual Dividend / Share (₹)', v: 42, step: 1 },
          { k: 'qty', l: 'Shares Held', v: 200, step: 10, full: true }
        ],
        calc: function (v) {
          var yld = v.price > 0 ? (v.div / v.price) * 100 : 0;
          return { mainLbl: 'Dividend Yield', mainVal: pct(yld), stats: [['Annual Dividend Income', inr(v.div * v.qty)], ['Portfolio Value', inr(v.price * v.qty)]], note: 'Dividends are taxed at slab rates in India.' };
        }
      },
      {
        id: 'stock-pnl', cat: 'invest', en: 'Stock Profit & Loss Calculator', hi: 'स्टॉक लाभ-हानि कैलकुलेटर', desc: 'Quick buy/sell P&L and breakeven price check.',
        fields: [
          { k: 'qty', l: 'Quantity', v: 50, step: 1 },
          { k: 'buy', l: 'Avg Buy Price (₹)', v: 800, step: 1 },
          { k: 'sell', l: 'Target / Exit Price (₹)', v: 920, step: 1, full: true }
        ],
        calc: function (v) {
          var pnl = (v.sell - v.buy) * v.qty;
          var pctG = v.buy > 0 ? ((v.sell - v.buy) / v.buy) * 100 : 0;
          return { mainLbl: 'Gross P&L', mainVal: inr(pnl), stats: [['Capital Used', inr(v.buy * v.qty)], ['Return %', pct(pctG)]], note: 'Excludes brokerage, STT, stamp duty, and capital gains tax.' };
        }
      },
      {
        id: 'capital-gains', cat: 'invest', en: 'Capital Gains Calculator', hi: 'कैपिटल गेन कैलकुलेटर', desc: 'Estimate gross and net equity/asset gain.',
        fields: [
          { k: 'buy', l: 'Purchase Value (₹)', v: 300000, step: 5000 },
          { k: 'sell', l: 'Sale Value (₹)', v: 550000, step: 5000 },
          { k: 'type', l: 'Holding Type', type: 'select', v: 'ltcg', opts: [['ltcg','Equity LTCG (>1 yr, 12.5% above ₹1.25L)'],['stcg','Equity STCG (≤1 yr, 20%)']], full: true }
        ],
        calc: function (v) {
          var gain = v.sell - v.buy;
          var tax = v.type === 'ltcg' ? Math.max(0, gain - 125000) * 0.125 : Math.max(0,gain) * 0.20;
          tax = tax * 1.04;
          return { mainLbl: 'Net Gain After Tax', mainVal: inr(gain - tax), stats: [['Gross Capital Gain', inr(gain)], ['Est. Tax (incl. 4% Cess)', inr(tax)]], note: 'Equity listed rules: 12.5% LTCG above ₹1.25L exemption; 20% STCG. Verify latest Budget rules.' };
        }
      },
      lumpsumTool('investment-growth', 'invest', 'Investment Growth Calculator', 'निवेश वृद्धि कैलकुलेटर', 'Project future corpus of a lumpsum investment.', 200000, 11, 12, 1),
      {
        id: 'wealth-creation', cat: 'invest', en: 'Wealth Creation (Lumpsum + SIP)', hi: 'वेल्थ क्रिएशन कैलकुलेटर', desc: 'Combine existing savings plus monthly SIP.',
        fields: [
          { k: 'lum', l: 'Existing Lumpsum (₹)', v: 200000, step: 10000 },
          { k: 'sip', l: 'Monthly SIP (₹)', v: 10000, step: 500 },
          { k: 'rate', l: 'Expected Return (% p.a.)', v: 12, step: 0.5 },
          { k: 'yrs', l: 'Years', v: 15, step: 1 }
        ],
        calc: function (v) {
          var a = fCompound(v.lum, v.rate, v.yrs, 1);
          var b = fSip(v.sip, v.rate, v.yrs);
          var inv = a.inv + b.inv, fv = a.fv + b.fv;
          return { mainLbl: 'Total Projected Wealth', mainVal: inr(fv), stats: [['Total Invested', inr(inv)], ['Total Gains', inr(fv - inv)]], bar: [inv, fv - inv, 'Invested', 'Returns'], note: 'Combines compounded lumpsum + monthly SIP.' };
        }
      },
      {
        id: 'one-crore', cat: 'invest', en: '₹1 Crore Investment Calculator', hi: '₹1 करोड़ लक्ष्य कैलकुलेटर', desc: 'Monthly SIP needed to reach ₹1 Crore (or custom target).',
        fields: [
          { k: 'target', l: 'Target Corpus (₹)', v: 10000000, step: 100000 },
          { k: 'rate', l: 'Expected Return (% p.a.)', v: 12, step: 0.5 },
          { k: 'yrs', l: 'Time Horizon (Years)', v: 15, step: 1, full: true }
        ],
        calc: function (v) {
          var g = fGoalSip(v.target, v.rate, v.yrs);
          return { mainLbl: 'Monthly SIP Required', mainVal: inr(g.sip), stats: [['Total You Invest', inr(g.inv)], ['Est. Wealth Gain', inr(g.gain)]], bar: [g.inv, g.gain, 'Invested', 'Returns'], note: 'Shows consistent monthly SIP required to reach your target.' };
        }
      },
      sipTool('monthly-investment', 'invest', 'Monthly Investment Calculator', 'मासिक निवेश कैलकुलेटर', 'See what steady monthly saving grows into.', 10000, 10, 10),
      {
        id: 'step-up-sip', cat: 'invest', en: 'Step-Up SIP Calculator', hi: 'स्टेप-अप SIP कैलकुलेटर', desc: 'Increase your SIP every year as salary grows.',
        fields: [
          { k: 'm', l: 'Starting Monthly SIP (₹)', v: 10000, step: 500 },
          { k: 'step', l: 'Annual Step-Up (%)', v: 10, step: 1 },
          { k: 'rate', l: 'Expected Return (% p.a.)', v: 12, step: 0.5 },
          { k: 'yrs', l: 'Tenure (Years)', v: 15, step: 1 }
        ],
        calc: function (v) {
          var r = fStepSip(v.m, v.step, v.rate, v.yrs);
          return { mainLbl: 'Step-Up Maturity Value', mainVal: inr(r.fv), stats: [['Total Invested', inr(r.inv)], ['Estimated Returns', inr(r.gain)]], bar: [r.inv, r.gain, 'Invested', 'Returns'], note: 'Each year your monthly SIP increases by the chosen percentage.' };
        }
      },

      /* 2. LOAN & EMI (14) */
      loanTool('emi', 'EMI Calculator', 'EMI कैलकुलेटर', 'Monthly loan installment for any Indian bank loan.', 1000000, 8.75, 10),
      loanTool('home-loan-emi', 'Home Loan EMI Calculator', 'होम लोन EMI', 'Calculate housing loan EMI, interest & total payout.', 4000000, 8.5, 20),
      loanTool('personal-loan-emi', 'Personal Loan EMI Calculator', 'पर्सनल लोन EMI', 'Estimate personal loan monthly repayment.', 500000, 11.5, 5),
      loanTool('car-loan-emi', 'Car Loan EMI Calculator', 'कार लोन EMI', 'Plan your new or used car loan EMI.', 800000, 9.2, 5),
      loanTool('bike-loan-emi', 'Bike Loan EMI Calculator', 'बाइक लोन EMI', 'Two-wheeler loan monthly EMI estimator.', 120000, 10.5, 3),
      loanTool('education-loan', 'Education Loan Calculator', 'एजुकेशन लोन कैलकुलेटर', 'Higher studies loan EMI & interest estimate.', 1000000, 9.5, 7),
      loanTool('gold-loan', 'Gold Loan Calculator', 'गोल्ड लोन कैलकुलेटर', 'Quick gold loan repayment estimate.', 200000, 9.0, 2),
      loanTool('business-loan-emi', 'Business Loan EMI Calculator', 'बिज़नेस लोन EMI', 'SME/MSME term loan monthly installment.', 1500000, 12.0, 5),
      {
        id: 'loan-eligibility', cat: 'loan', en: 'Loan Eligibility Calculator', hi: 'लोन पात्रता कैलकुलेटर', desc: 'Max loan you may qualify for based on income & existing EMIs.',
        fields: [
          { k: 'inc', l: 'Monthly Net Income (₹)', v: 80000, step: 5000 },
          { k: 'exist', l: 'Existing Monthly EMIs (₹)', v: 10000, step: 1000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 8.5, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years)', v: 20, step: 1 }
        ],
        calc: function (v) {
          var maxEmi = Math.max(0, v.inc * 0.50 - v.exist);
          var r = v.rate / 1200, n = Math.max(1, v.yrs * 12);
          var elig = r === 0 ? maxEmi * n : maxEmi * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
          return { mainLbl: 'Est. Eligible Loan', mainVal: inr(elig), stats: [['Max Affordable EMI (50% FOIR)', inr(maxEmi)], ['Tenure', v.yrs + ' yrs']], note: 'Banks typically cap total EMIs at 45–55% of net monthly income.' };
        }
      },
      {
        id: 'loan-tenure', cat: 'loan', en: 'Loan Tenure Calculator', hi: 'लोन अवधि कैलकुलेटर', desc: 'Find how many months/years it takes to clear a loan.',
        fields: [
          { k: 'p', l: 'Loan Balance (₹)', v: 1000000, step: 10000 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 9, step: 0.1 },
          { k: 'emi', l: 'Monthly Payment (₹)', v: 15000, step: 500, full: true }
        ],
        calc: function (v) {
          var res = fBalMonths(v.p, v.r, v.emi);
          if (!isFinite(res.months)) return { mainLbl: 'Payment Too Low', mainVal: 'Increase EMI', stats: [['Min Monthly Interest', inr(v.p * v.r / 1200)]], note: 'EMI must exceed monthly interest to reduce loan principal.' };
          return { mainLbl: (res.months / 12).toFixed(1) + ' Years', mainVal: res.months + ' Months', stats: [['Total Interest', inr(res.interest)], ['Total Paid', inr(v.p + res.interest)]], note: 'Pay slightly above minimum EMI to finish years earlier.' };
        }
      },
      loanTool('loan-interest', 'Loan Interest Calculator', 'लोन ब्याज कैलकुलेटर', 'Check total interest cost over your loan life.', 1500000, 9.5, 10),
      {
        id: 'loan-prepayment', cat: 'loan', en: 'Loan Prepayment Calculator', hi: 'लोन प्रीपेमेंट कैलकुलेटर', desc: 'See interest & time saved by paying extra every month.',
        fields: [
          { k: 'p', l: 'Loan Amount (₹)', v: 3000000, step: 50000 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 8.5, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years)', v: 20, step: 1 },
          { k: 'extra', l: 'Extra Monthly Payment (₹)', v: 5000, step: 500 }
        ],
        calc: function (v) {
          var base = fEmi(v.p, v.r, v.yrs);
          var faster = fBalMonths(v.p, v.r, base.emi + v.extra);
          var saved = Math.max(0, base.interest - faster.interest);
          var mSaved = Math.max(0, base.months - faster.months);
          return { mainLbl: 'Interest Saved', mainVal: inr(saved), stats: [['Time Saved', mSaved + ' months (' + (mSaved / 12).toFixed(1) + ' yrs)'], ['Regular EMI', inr(base.emi)], ['New Monthly Pay', inr(base.emi + v.extra)]], bar: [faster.interest, saved, 'New Interest', 'Saved'], note: 'Even small extra monthly payments drastically cut long home-loan interest.' };
        }
      },
      {
        id: 'part-payment', cat: 'loan', en: 'Part Payment Calculator', hi: 'पार्ट पेमेंट कैलकुलेटर', desc: 'Impact of a one-time lumpsum prepayment on your loan.',
        fields: [
          { k: 'p', l: 'Current Loan Balance (₹)', v: 2500000, step: 50000 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 8.6, step: 0.1 },
          { k: 'yrs', l: 'Remaining Years', v: 15, step: 1 },
          { k: 'part', l: 'One-Time Part Payment (₹)', v: 300000, step: 10000 }
        ],
        calc: function (v) {
          var base = fEmi(v.p, v.r, v.yrs);
          var after = fBalMonths(Math.max(0, v.p - v.part), v.r, base.emi);
          var saved = Math.max(0, base.interest - after.interest);
          return { mainLbl: 'Interest Saved', mainVal: inr(saved), stats: [['New Balance', inr(Math.max(0, v.p - v.part))], ['Tenure Reduced By', Math.max(0, base.months - after.months) + ' months']], note: 'Assumes EMI stays constant and part payment reduces tenure.' };
        }
      },
      {
        id: 'loan-balance', cat: 'loan', en: 'Loan Balance Calculator', hi: 'बकाया लोन कैलकुलेटर', desc: 'Check remaining principal after paying X months.',
        fields: [
          { k: 'p', l: 'Original Loan (₹)', v: 2000000, step: 50000 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 8.75, step: 0.1 },
          { k: 'yrs', l: 'Original Tenure (Years)', v: 15, step: 1 },
          { k: 'paid', l: 'Months Already Paid', v: 36, step: 1 }
        ],
        calc: function (v) {
          var e = fEmi(v.p, v.r, v.yrs);
          var rm = v.r / 1200, bal = v.p;
          for (var i = 0; i < Math.min(v.paid, e.months); i++) bal = Math.max(0, bal * (1 + rm) - e.emi);
          return { mainLbl: 'Remaining Principal', mainVal: inr(bal), stats: [['Principal Repaid', inr(v.p - bal)], ['Monthly EMI', inr(e.emi)]], bar: [v.p - bal, bal, 'Repaid', 'Remaining'], note: 'Early loan years pay mostly interest; principal drops faster later.' };
        }
      },

      /* 3. BANKING & SAVINGS (14 — verified Q3 FY 2026-27 rates) */
      lumpsumTool('fd', 'bank', 'FD Calculator', 'FD कैलकुलेटर', 'Bank Fixed Deposit maturity (quarterly compounding).', 100000, 7.0, 5, 4),
      {
        id: 'rd', cat: 'bank', en: 'RD Calculator', hi: 'RD कैलकुलेटर', desc: 'Post Office / Bank RD maturity (Q3 FY 26-27 PO rate: 6.7%).',
        fields: [
          { k: 'm', l: 'Monthly Deposit (₹)', v: 3000, step: 500 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 6.7, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years)', v: 5, step: 1, full: true }
        ],
        calc: function (v) {
          var res = fRd(v.m, v.r, v.yrs);
          return { mainLbl: 'Maturity Value', mainVal: inr(res.fv), stats: [['Total Deposited', inr(res.inv)], ['Interest Earned', inr(res.gain)]], bar: [res.inv, res.gain, 'Deposited', 'Interest'], note: 'Quarterly compounding standard used by Indian banks & India Post.' };
        }
      },
      {
        id: 'ppf', cat: 'bank', en: 'PPF Calculator', hi: 'PPF कैलकुलेटर', desc: 'Public Provident Fund (Q3 FY 26-27: 7.1% p.a., EEE tax-free).',
        fields: [
          { k: 'y', l: 'Yearly Deposit (₹, max 1.5L)', v: 100000, step: 5000 },
          { k: 'r', l: 'Interest Rate (% p.a.)', v: 7.1, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years, min 15)', v: 15, step: 1, full: true }
        ],
        calc: function (v) {
          var dep = Math.min(150000, Math.max(500, v.y));
          var res = fYearlyComp(dep, v.r, Math.max(15, Math.round(v.yrs)));
          return { mainLbl: 'Tax-Free Maturity', mainVal: inr(res.fv), stats: [['Total Invested', inr(res.inv)], ['Tax-Free Interest', inr(res.gain)]], bar: [res.inv, res.gain, 'Invested', 'Interest'], note: 'Q3 FY 2026-27 notified PPF rate is 7.1% p.a., compounded annually.' };
        }
      },
      {
        id: 'epf', cat: 'bank', en: 'EPF Calculator', hi: 'EPF कैलकुलेटर', desc: 'Employees Provident Fund corpus projection.',
        fields: [
          { k: 'basic', l: 'Monthly Basic + DA (₹)', v: 35000, step: 1000 },
          { k: 'empPct', l: 'Your Contribution (%)', v: 12, step: 1 },
          { k: 'rate', l: 'EPF Rate (% p.a.)', v: 8.25, step: 0.05 },
          { k: 'yrs', l: 'Years to Retire', v: 25, step: 1 }
        ],
        calc: function (v) {
          var mTotal = v.basic * ((v.empPct + 3.67) / 100);
          var res = fSip(mTotal, v.rate, v.yrs);
          return { mainLbl: 'Projected EPF Corpus', mainVal: inr(res.fv), stats: [['Monthly EPF (You + Emp 3.67%)', inr(mTotal)], ['Total Contribution', inr(res.inv)], ['Interest Earned', inr(res.gain)]], bar: [res.inv, res.gain, 'Contribution', 'Interest'], note: 'Includes employee share + employer 3.67% EPF portion (excl. 8.33% EPS).' };
        }
      },
      {
        id: 'nps', cat: 'bank', en: 'NPS Calculator', hi: 'NPS कैलकुलेटर', desc: 'National Pension System wealth & estimated monthly pension.',
        fields: [
          { k: 'm', l: 'Monthly Contribution (₹)', v: 5000, step: 500 },
          { k: 'rate', l: 'Expected Return (% p.a.)', v: 10, step: 0.5 },
          { k: 'yrs', l: 'Investment Years', v: 25, step: 1 },
          { k: 'annPct', l: 'Annuity Share (%)', v: 40, step: 5 }
        ],
        calc: function (v) {
          var res = fSip(v.m, v.rate, v.yrs);
          var annCorpus = res.fv * (v.annPct / 100);
          var lump = res.fv - annCorpus;
          var monthlyPen = (annCorpus * 0.06) / 12;
          return { mainLbl: 'Total NPS Corpus', mainVal: inr(res.fv), stats: [['Lumpsum Withdrawal', inr(lump)], ['Annuity Purchase', inr(annCorpus)], ['Est. Monthly Pension (@6%)', inr(monthlyPen)]], bar: [res.inv, res.gain, 'Invested', 'Returns'], note: 'Illustrative NPS corpus; actual annuity rates depend on provider.' };
        }
      },
      lumpsumTool('savings-interest', 'bank', 'Savings Account Interest', 'बचत खाता ब्याज', 'Estimate interest earned on your bank balance.', 100000, 3.5, 1, 4),
      lumpsumTool('bank-interest', 'bank', 'Bank Interest Calculator', 'बैंक ब्याज कैलकुलेटर', 'General bank deposit interest calculator.', 200000, 6.8, 3, 4),
      lumpsumTool('post-office-savings', 'bank', 'Post Office Savings (TD)', 'पोस्ट ऑफ़िस बचत (TD)', 'India Post 5-yr Time Deposit (Q3 FY 26-27: 7.5%).', 100000, 7.5, 5, 4),
      lumpsumTool('nsc', 'bank', 'NSC Calculator', 'NSC कैलकुलेटर', 'National Savings Certificate 5-yr (Q3 FY 26-27: 7.7%).', 100000, 7.7, 5, 1),
      {
        id: 'kvp', cat: 'bank', en: 'KVP Calculator', hi: 'KVP कैलकुलेटर', desc: 'Kisan Vikas Patra (Q3 FY 26-27: 7.5%, doubles in 115 mo).',
        fields: [
          { k: 'amt', l: 'Investment Amount (₹)', v: 100000, step: 5000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 7.5, step: 0.1 }
        ],
        calc: function (v) {
          var months = v.rate > 0 ? Math.round((Math.log(2) / Math.log(1 + v.rate / 100)) * 12) : 0;
          return { mainLbl: 'Doubled Maturity Value', mainVal: inr(v.amt * 2), stats: [['Doubles In', months + ' months (' + (months / 12).toFixed(1) + ' yrs)'], ['Interest Earned', inr(v.amt)]], bar: [v.amt, v.amt, 'Principal', 'Interest'], note: 'Official Q3 FY 2026-27 KVP rate is 7.5% (doubles in 115 months).' };
        }
      },
      {
        id: 'scss', cat: 'bank', en: 'SCSS Calculator', hi: 'SCSS कैलकुलेटर', desc: 'Senior Citizens Savings Scheme (Q3 FY 26-27: 8.2% p.a.).',
        fields: [
          { k: 'amt', l: 'Deposit (₹, max 30L)', v: 1500000, step: 50000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 8.2, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years)', v: 5, step: 1, full: true }
        ],
        calc: function (v) {
          var p = Math.min(3000000, v.amt);
          var qInt = (p * (v.rate / 100)) / 4;
          var totInt = qInt * 4 * v.yrs;
          return { mainLbl: 'Quarterly Payout', mainVal: inr(qInt), stats: [['Monthly Equivalent', inr(qInt / 3)], ['Total Interest (' + v.yrs + ' yrs)', inr(totInt)], ['Maturity Principal Return', inr(p)]], note: 'Official Q3 FY 2026-27 SCSS rate: 8.2% paid quarterly.' };
        }
      },
      {
        id: 'ssy', cat: 'bank', en: 'SSY (Sukanya Samriddhi)', hi: 'सुकन्या समृद्धि योजना (SSY)', desc: 'Girl child savings (Q3 FY 26-27: 8.2% p.a., 15 yr deposit / 21 yr maturity).',
        fields: [
          { k: 'y', l: 'Yearly Deposit (₹, max 1.5L)', v: 100000, step: 5000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 8.2, step: 0.1 }
        ],
        calc: function (v) {
          var p = Math.min(150000, Math.max(250, v.y));
          var res = fYearlyComp(p, v.rate, 21, 15);
          return { mainLbl: '21-Year Maturity Value', mainVal: inr(res.fv), stats: [['Total Invested (15 yrs)', inr(res.inv)], ['Tax-Free Interest', inr(res.gain)]], bar: [res.inv, res.gain, 'Invested', 'Interest'], note: 'Official Q3 FY 2026-27 SSY rate: 8.2% p.a., EEE tax-free.' };
        }
      },
      {
        id: 'mis', cat: 'bank', en: 'Post Office MIS Calculator', hi: 'पोस्ट ऑफ़िस MIS कैलकुलेटर', desc: 'Monthly Income Scheme (Q3 FY 26-27: 7.4% p.a.).',
        fields: [
          { k: 'amt', l: 'Deposit (₹, max 9L single / 15L joint)', v: 900000, step: 50000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 7.4, step: 0.1 }
        ],
        calc: function (v) {
          var m = (v.amt * (v.rate / 100)) / 12;
          return { mainLbl: 'Monthly Payout', mainVal: inr(m), stats: [['Annual Income', inr(m * 12)], ['5-Year Total Interest', inr(m * 60)]], note: 'Official Q3 FY 2026-27 Post Office MIS rate: 7.4% paid monthly.' };
        }
      },
      lumpsumTool('deposit-returns', 'bank', 'Deposit Returns Calculator', 'डिपॉज़िट रिटर्न कैलकुलेटर', 'Compare deposit returns across tenures.', 250000, 7.25, 3, 4),

      /* 4. SALARY & INCOME (11) */
      {
        id: 'salary', cat: 'salary', en: 'Salary Calculator', hi: 'सैलरी कैलकुलेटर', desc: 'Estimate monthly & annual take-home from CTC (FY 26-27).',
        fields: [
          { k: 'ctc', l: 'Annual CTC (₹)', v: 1200000, step: 10000 },
          { k: 'bonus', l: 'Annual Bonus / Variable (₹)', v: 0, step: 5000 },
          { k: 'pf', l: 'Monthly Employee PF (₹)', v: 1800, step: 100 },
          { k: 'pt', l: 'Monthly Prof. Tax (₹)', v: 200, step: 50 }
        ],
        calc: function (v) {
          var tax = fNewTax(Math.max(0, v.ctc - 75000));
          var mg = Math.max(0, v.ctc - v.bonus) / 12;
          var mTds = tax / 12;
          var take = Math.max(0, mg - mTds - v.pf - v.pt);
          return { mainLbl: 'Est. Monthly In-Hand', mainVal: inr(take), stats: [['Monthly Gross', inr(mg)], ['Monthly TDS (New Regime)', inr(mTds)], ['PF + Prof. Tax', inr(v.pf + v.pt)], ['Annual Take-Home', inr(Math.max(0, v.ctc - tax - (v.pf + v.pt) * 12))]], note: 'FY 2026-27 New Regime with ₹75,000 standard deduction.' };
        }
      },
      {
        id: 'in-hand-salary', cat: 'salary', en: 'In-Hand Salary Calculator', hi: 'इन-हैंड सैलरी कैलकुलेटर', desc: 'Illustrative monthly take-home assuming entered gross pay and deductions.',
        fields: [
          { k: 'ctc', l: 'Annual CTC (₹)', v: 1500000, step: 25000 },
          { k: 'pf', l: 'Monthly PF Deduction (₹)', v: 1800, step: 100 },
          { k: 'pt', l: 'Monthly Prof. Tax (₹)', v: 200, step: 50, full: true }
        ],
        calc: function (v) {
          var tax = fNewTax(Math.max(0, v.ctc - 75000));
          var take = Math.max(0, (v.ctc-v.bonus) / 12 - tax / 12 - v.pf - v.pt);
          return { mainLbl: 'Monthly Take-Home', mainVal: inr(take), stats: [['Annual Tax (New Regime)', inr(tax)], ['Annual PF + PT', inr((v.pf + v.pt) * 12)]], note: 'Does not deduct employer PF separately if already part of CTC.' };
        }
      },
      {
        id: 'gross-salary', cat: 'salary', en: 'Gross Salary Calculator', hi: 'ग्रॉस सैलरी कैलकुलेटर', desc: 'Calculate monthly gross salary before deductions.',
        fields: [
          { k: 'basic', l: 'Basic Pay (₹)', v: 40000, step: 1000 },
          { k: 'hra', l: 'HRA (₹)', v: 16000, step: 500 },
          { k: 'da', l: 'DA (₹)', v: 4000, step: 500 },
          { k: 'allow', l: 'Special / Other Allowances (₹)', v: 10000, step: 500 }
        ],
        calc: function (v) {
          var g = v.basic + v.hra + v.da + v.allow;
          return { mainLbl: 'Monthly Gross Salary', mainVal: inr(g), stats: [['Annual Gross Salary', inr(g * 12)], ['Basic % of Gross', pct(g > 0 ? (v.basic / g) * 100 : 0)]], note: 'Gross salary = Basic + HRA + DA + Allowances.' };
        }
      },
      {
        id: 'salary-hike', cat: 'salary', en: 'Salary Hike Calculator', hi: 'सैलरी हाइक कैलकुलेटर', desc: 'New salary after % appraisal or job switch hike.',
        fields: [
          { k: 'cur', l: 'Current Annual Salary (₹)', v: 800000, step: 10000 },
          { k: 'hike', l: 'Hike Percentage (%)', v: 25, step: 1 }
        ],
        calc: function (v) {
          var inc = v.cur * (v.hike / 100);
          var ns = v.cur + inc;
          return { mainLbl: 'New Annual Salary', mainVal: inr(ns), stats: [['Annual Increase', inr(inc)], ['Monthly Increase', inr(inc / 12)], ['New Monthly Gross', inr(ns / 12)]], note: 'Quickly compare appraisal or new job offers.' };
        }
      },
      {
        id: 'increment', cat: 'salary', en: 'Increment Calculator', hi: 'इंक्रीमेंट कैलकुलेटर', desc: 'Find % increment between old and new salary.',
        fields: [
          { k: 'old', l: 'Previous Salary (₹)', v: 60000, step: 1000 },
          { k: 'nw', l: 'New Salary (₹)', v: 72000, step: 1000 }
        ],
        calc: function (v) {
          var diff = v.nw - v.old;
          return { mainLbl: 'Increment %', mainVal: pct(v.old > 0 ? (diff / v.old) * 100 : 0), stats: [['Difference', inr(diff)], ['Annualized Jump', inr(diff * 12)]], note: 'Works for both monthly and annual figures.' };
        }
      },
      {
        id: 'da', cat: 'salary', en: 'DA (Dearness Allowance) Calculator', hi: 'महंगाई भत्ता (DA) कैलकुलेटर', desc: 'Calculate govt employee DA and updated Basic+DA.',
        fields: [
          { k: 'basic', l: 'Monthly Basic Pay (₹)', v: 44900, step: 500 },
          { k: 'daPct', l: 'DA Rate (%)', v: 58, step: 1 }
        ],
        calc: function (v) {
          var da = v.basic * (v.daPct / 100);
          return { mainLbl: 'Monthly DA Amount', mainVal: inr(da), stats: [['Basic + DA', inr(v.basic + da)], ['Annual DA', inr(da * 12)]], note: 'Enter latest Central/State DA % announced by the government.' };
        }
      },
      {
        id: 'hra', cat: 'salary', en: 'HRA Exemption Calculator', hi: 'HRA छूट कैलकुलेटर', desc: 'House Rent Allowance tax exemption (Old Regime).',
        fields: [
          { k: 'basic', l: 'Annual Basic + DA (₹)', v: 600000, step: 10000 },
          { k: 'hra', l: 'Annual HRA Received (₹)', v: 240000, step: 5000 },
          { k: 'rent', l: 'Annual Rent Paid (₹)', v: 216000, step: 5000 },
          { k: 'city', l: 'City Type', type: 'select', v: 'metro', opts: [['metro','Metro (50%)'],['non','Non-Metro (40%)']] }
        ],
        calc: function (v) {
          var a = v.hra;
          var b = Math.max(0, v.rent - 0.1 * v.basic);
          var c = (v.city === 'metro' ? 0.5 : 0.4) * v.basic;
          var ex = Math.min(a, b, c);
          return { mainLbl: 'Exempt HRA / Year', mainVal: inr(ex), stats: [['Taxable HRA', inr(Math.max(0, v.hra - ex))], ['Rent - 10% Basic', inr(b)], ['Metro/Non-Metro Cap', inr(c)]], note: 'HRA exemption applies under the Old Tax Regime only.' };
        }
      },
      {
        id: 'bonus', cat: 'salary', en: 'Bonus Calculator', hi: 'बोनस कैलकुलेटर', desc: 'Calculate annual festival/performance bonus amount.',
        fields: [
          { k: 'base', l: 'Annual Salary / Basic (₹)', v: 600000, step: 10000 },
          { k: 'pct', l: 'Bonus Rate (%)', v: 12, step: 0.5 }
        ],
        calc: function (v) {
          var b = v.base * (v.pct / 100);
          return { mainLbl: 'Gross Bonus', mainVal: inr(b), stats: [['Est. After 20% TDS', inr(b * 0.8)], ['Monthly Avg Value', inr(b / 12)]], note: 'Actual bonus TDS depends on your total tax slab.' };
        }
      },
      {
        id: 'commission', cat: 'salary', en: 'Commission Calculator', hi: 'कमीशन कैलकुलेटर', desc: 'Sales earnings from fixed base + commission %.',
        fields: [
          { k: 'sales', l: 'Total Sales (₹)', v: 500000, step: 10000 },
          { k: 'pct', l: 'Commission Rate (%)', v: 5, step: 0.25 },
          { k: 'base', l: 'Fixed Base Pay (₹)', v: 25000, step: 1000, full: true }
        ],
        calc: function (v) {
          var c = v.sales * (v.pct / 100);
          return { mainLbl: 'Commission Earned', mainVal: inr(c), stats: [['Total Payout (Base + Comm)', inr(c + v.base)]], note: 'Helpful for sales, real estate, and agency commissions.' };
        }
      },
      {
        id: 'gratuity', cat: 'salary', en: 'Gratuity Calculator', hi: 'ग्रेच्युटी कैलकुलेटर', desc: 'Indian Payment of Gratuity Act: (15 × Last Basic+DA × Years) / 26.',
        fields: [
          { k: 'basic', l: 'Last Monthly Basic + DA (₹)', v: 50000, step: 1000 },
          { k: 'yrs', l: 'Years of Service', v: 7, step: 1 }
        ],
        calc: function (v) {
          var g = (15 * v.basic * v.yrs) / 26;
          return { mainLbl: 'Estimated Gratuity', mainVal: inr(g), stats: [['Eligible (≥5 yrs)?', v.yrs >= 5 ? 'Yes' : 'Normally No'], ['Tax-Free Cap (Pvt)', '₹20,00,000']], note: 'Formula covers employees under the Payment of Gratuity Act, 1972.' };
        }
      },
      {
        id: 'pf-deduction', cat: 'salary', en: 'PF Deduction Calculator', hi: 'PF कटौती कैलकुलेटर', desc: 'Monthly Employee PF + Employer EPF/EPS split.',
        fields: [
          { k: 'basic', l: 'Monthly Basic + DA (₹)', v: 25000, step: 500 },
          { k: 'cap', l: 'Wage Cap', type: 'select', v: 'full', opts: [['full','12% on Full Basic'],['cap','Capped at ₹15,000 Basic']], full: true }
        ],
        calc: function (v) {
          var base = v.cap === 'cap' ? Math.min(15000, v.basic) : v.basic;
          var emp = base * 0.12;
          var eps = Math.min(1250, base * 0.0833);
          var erEpf = emp - eps;
          return { mainLbl: 'Monthly Employee PF', mainVal: inr(emp), stats: [['Employer EPF', inr(erEpf)], ['Employer EPS (Pension)', inr(eps)], ['Total Monthly Deposit', inr(emp * 2)]], note: 'Standard 12% employee and 12% employer contribution rule.' };
        }
      },

      /* 5. TAX (13 — verified FY 2026-27) */
      {
        id: 'income-tax', cat: 'tax', en: 'Income Tax Calculator (FY 26-27)', hi: 'इनकम टैक्स कैलकुलेटर (FY 26-27)', desc: 'Compare New Regime (default) vs Old Regime with 4% cess.',
        fields: [
          { k: 'g', l: 'Annual Gross Income (₹)', v: 1400000, step: 10000 },
          { k: 'sal', l: 'Type', type: 'select', v: 'sal', opts: [['sal','Salaried / Pensioner'],['oth','Self-Employed']] },
          { k: 'ded', l: 'Old Regime Deductions (₹)', v: 200000, step: 5000 },
          { k: 'age', l: 'Age Group (Old)', type: 'select', v: '<60', opts: [['<60','Below 60'],['60-79','60–79'],['80+','80+']] }
        ],
        calc: function (v) {
          var nti = Math.max(0, v.g - (v.sal === 'sal' ? 75000 : 0));
          var oti = Math.max(0, v.g - (v.sal === 'sal' ? 50000 : 0) - v.ded);
          var nt = fNewTax(nti), ot = fOldTax(oti, v.age);
          var diff = Math.abs(nt - ot);
          var msg = nt < ot ? 'New Regime saves ' + inr(diff) : (ot < nt ? 'Old Regime saves ' + inr(diff) : 'Both regimes equal');
          return { mainLbl: 'New Regime Tax', mainVal: inr(nt), stats: [['New Taxable Income', inr(nti)], ['Old Regime Tax', inr(ot)], ['Old Taxable Income', inr(oti)], ['Best Choice', msg]], note: 'FY 2026-27 New Regime: ₹75,000 std deduction + rebate up to ₹12L taxable income + marginal relief + 4% cess.' };
        }
      },
      {
        id: 'old-tax-regime', cat: 'tax', en: 'Old Tax Regime Calculator', hi: 'पुराना टैक्स रिजीम कैलकुलेटर', desc: 'Tax under Old Regime with 80C/80D/HRA deductions.',
        fields: [
          { k: 'g', l: 'Annual Gross Income (₹)', v: 1200000, step: 10000 },
          { k: 'ded', l: 'Total Deductions (₹)', v: 250000, step: 5000 },
          { k: 'age', l: 'Age Group', type: 'select', v: '<60', opts: [['<60','Below 60'],['60-79','60–79'],['80+','80+']], full: true }
        ],
        calc: function (v) {
          var ti = Math.max(0, v.g - 50000 - v.ded);
          var t = fOldTax(ti, v.age);
          return { mainLbl: 'Old Regime Total Tax', mainVal: inr(t), stats: [['Taxable Income', inr(ti)], ['Effective Tax Rate', pct(v.g > 0 ? (t / v.g) * 100 : 0)]], note: 'Includes ₹50,000 salaried standard deduction + 4% cess.' };
        }
      },
      {
        id: 'new-tax-regime', cat: 'tax', en: 'New Tax Regime Calculator', hi: 'नया टैक्स रिजीम कैलकुलेटर', desc: 'FY 2026-27 default New Regime slabs & rebate.',
        fields: [
          { k: 'g', l: 'Annual Gross Income (₹)', v: 1275000, step: 10000 },
          { k: 'sal', l: 'Salaried?', type: 'select', v: 'sal', opts: [['sal','Yes (₹75K Std Ded)'],['no','No']], full: true }
        ],
        calc: function (v) {
          var ti = Math.max(0, v.g - (v.sal === 'sal' ? 75000 : 0));
          var t = fNewTax(ti);
          return { mainLbl: 'New Regime Total Tax', mainVal: inr(t), stats: [['Taxable Income', inr(ti)], ['Monthly TDS', inr(t / 12)], ['Effective Rate', pct(v.g > 0 ? (t / v.g) * 100 : 0)]], note: 'Zero tax for salaried income up to ₹12,75,000 under FY 2026-27 New Regime.' };
        }
      },
      {
        id: 'old-vs-new-tax', cat: 'tax', en: 'Old vs New Tax Calculator', hi: 'पुराना बनाम नया टैक्स', desc: 'Break-even deduction check between Old and New Regime.',
        fields: [
          { k: 'g', l: 'Gross Annual Income (₹)', v: 1600000, step: 10000 },
          { k: 'ded', l: 'Your Deductions (₹)', v: 300000, step: 10000 }
        ],
        calc: function (v) {
          var nt = fNewTax(Math.max(0, v.g - 75000));
          var ot = fOldTax(Math.max(0, v.g - 50000 - v.ded), '<60');
          return { mainLbl: nt <= ot ? 'Pick New Regime' : 'Pick Old Regime', mainVal: 'Save ' + inr(Math.abs(nt - ot)), stats: [['New Regime Tax', inr(nt)], ['Old Regime Tax', inr(ot)]], bar: [nt, ot, 'New Tax', 'Old Tax'], note: 'Compares salaried FY 2026-27 tax liabilities side by side.' };
        }
      },
      {
        id: 'gst', cat: 'tax', en: 'GST Calculator', hi: 'GST कैलकुलेटर', desc: 'Add or remove GST (5%, 12%, 18%, 28%) with CGST/SGST split.',
        fields: [
          { k: 'mode', l: 'Mode', type: 'select', v: 'add', opts: [['add','Add GST (Exclusive)'],['rem','Remove GST (Inclusive)']] },
          { k: 'rate', l: 'GST Rate (%)', v: 18, step: 1 },
          { k: 'amt', l: 'Amount (₹)', v: 10000, step: 100, full: true }
        ],
        calc: function (v) {
          var net = v.mode === 'add' ? v.amt : v.amt / (1 + v.rate / 100);
          var tax = v.mode === 'add' ? v.amt * (v.rate / 100) : v.amt - net;
          return { mainLbl: 'Final Amount', mainVal: inr(net + tax), stats: [['Base Price', inr(net)], ['Total GST', inr(tax)], ['CGST / SGST Split', inr(tax / 2) + ' each']], bar: [net, tax, 'Base', 'GST'], note: 'Works for intra-state (CGST+SGST) and inter-state (IGST).' };
        }
      },
      {
        id: 'gst-inclusive', cat: 'tax', en: 'GST Inclusive Calculator', hi: 'GST सहित कीमत कैलकुलेटर', desc: 'Extract base price and GST from an MRP / inclusive bill.',
        fields: [
          { k: 'amt', l: 'GST-Inclusive Price (₹)', v: 11800, step: 100 },
          { k: 'rate', l: 'GST Rate (%)', v: 18, step: 1 }
        ],
        calc: function (v) {
          var net = v.amt / (1 + v.rate / 100);
          var tax = v.amt - net;
          return { mainLbl: 'Base Price (Excl. GST)', mainVal: inr(net), stats: [['Total GST Extracted', inr(tax)], ['CGST / SGST', inr(tax / 2) + ' each']], note: 'Formula: Base = Total / (1 + GST%/100).' };
        }
      },
      {
        id: 'gst-exclusive', cat: 'tax', en: 'GST Exclusive Calculator', hi: 'GST जोड़ें कैलकुलेटर', desc: 'Add GST onto a net invoice or quote amount.',
        fields: [
          { k: 'amt', l: 'Net Amount (₹)', v: 25000, step: 500 },
          { k: 'rate', l: 'GST Rate (%)', v: 18, step: 1 }
        ],
        calc: function (v) {
          var tax = v.amt * (v.rate / 100);
          return { mainLbl: 'Invoice Total', mainVal: inr(v.amt + tax), stats: [['GST Added', inr(tax)], ['CGST / SGST', inr(tax / 2) + ' each']], note: 'Useful for generating GST invoices and quotes.' };
        }
      },
      {
        id: 'tds', cat: 'tax', en: 'TDS Calculator', hi: 'TDS कैलकुलेटर', desc: 'Quick Tax Deducted at Source check on payments.',
        fields: [
          { k: 'amt', l: 'Gross Payment (₹)', v: 100000, step: 1000 },
          { k: 'rate', l: 'TDS Rate (%)', type: 'select', v: '10', opts: [['1','1% (Contractor Ind.)'],['2','2% (Contractor Co.)'],['5','5% (Commission/Rent)'],['10','10% (Prof. Fees / Interest)'],['20','20% (No PAN)']], full: true }
        ],
        calc: function (v) {
          var r = parseFloat(v.rate) || 0;
          var tds = v.amt * (r / 100);
          return { mainLbl: 'TDS Deducted', mainVal: inr(tds), stats: [['Net Payable Amount', inr(v.amt - tds)], ['TDS Rate', r + '%']], note: 'Check threshold limits on incometax.gov.in before deducting.' };
        }
      },
      {
        id: 'capital-gains-tax', cat: 'tax', en: 'Capital Gains Tax Calculator', hi: 'कैपिटल गेन टैक्स', desc: 'Quick tax check on equity profits.',
        fields: [
          { k: 'gain', l: 'Total Capital Gain (₹)', v: 300000, step: 10000 },
          { k: 'kind', l: 'Gain Type', type: 'select', v: 'ltcg', opts: [['ltcg','Equity LTCG (12.5% > ₹1.25L)'],['stcg','Equity STCG (20%)']], full: true }
        ],
        calc: function (v) {
          var t = (v.kind === 'ltcg' ? Math.max(0, v.gain - 125000) * 0.125 : v.gain * 0.20) * 1.04;
          return { mainLbl: 'Est. Tax Payable', mainVal: inr(t), stats: [['Net Gain Kept', inr(Math.max(0, v.gain - t))]], note: 'Includes 4% Health & Education Cess.' };
        }
      },
      {
        id: 'ltcg', cat: 'tax', en: 'LTCG Tax Calculator', hi: 'LTCG टैक्स कैलकुलेटर', desc: 'Long-Term Capital Gains tax on listed equity/MFs.',
        fields: [
          { k: 'buy', l: 'Buy Value (₹)', v: 500000, step: 10000 },
          { k: 'sell', l: 'Sell Value (₹)', v: 900000, step: 10000 }
        ],
        calc: function (v) {
          var gain = v.sell - v.buy;
          var taxable = Math.max(0, gain - 125000);
          var tax = taxable * 0.125 * 1.04;
          return { mainLbl: 'LTCG Tax (incl. Cess)', mainVal: inr(tax), stats: [['Gross Gain', inr(gain)], ['Exemption Used', inr(Math.min(gain, 125000))], ['Taxable Gain', inr(taxable)]], note: '₹1,25,000 annual exemption on listed equity/equity MF LTCG.' };
        }
      },
      {
        id: 'stcg', cat: 'tax', en: 'STCG Tax Calculator', hi: 'STCG टैक्स कैलकुलेटर', desc: 'Short-Term Capital Gains tax on equity held ≤12 months.',
        fields: [
          { k: 'buy', l: 'Buy Value (₹)', v: 200000, step: 5000 },
          { k: 'sell', l: 'Sell Value (₹)', v: 280000, step: 5000 }
        ],
        calc: function (v) {
          var gain = v.sell - v.buy;
          var tax = Math.max(0,gain) * 0.20 * 1.04;
          return { mainLbl: 'STCG Tax (incl. Cess)', mainVal: inr(tax), stats: [['Short-Term Gain', inr(gain)], ['Post-Tax Profit', inr(gain - tax)]], note: 'Listed equity STCG taxed at 20% + 4% cess.' };
        }
      },
      {
        id: 'tax-saving', cat: 'tax', en: 'Tax Saving (80C/80D) Estimator', hi: 'टैक्स बचत कैलकुलेटर', desc: 'Estimate Old Regime tax saved by investing in 80C/80D.',
        fields: [
          { k: 'c80', l: '80C Investments (max ₹1.5L)', v: 150000, step: 10000 },
          { k: 'd80', l: '80D Health Insurance (₹)', v: 25000, step: 5000 },
          { k: 'slab', l: 'Your Tax Slab', type: 'select', v: '30', opts: [['5','5%'],['20','20%'],['30','30%']], full: true }
        ],
        calc: function (v) {
          var totalDed = Math.min(150000, v.c80) + v.d80;
          var saved = totalDed * (parseFloat(v.slab) / 100) * 1.04;
          return { mainLbl: 'Est. Tax Saved', mainVal: inr(saved), stats: [['Eligible Deduction', inr(totalDed)]], note: 'Applies only if you opt for the Old Tax Regime.' };
        }
      },
      {
        id: 'advance-tax', cat: 'tax', en: 'Advance Tax Calculator', hi: 'एडवांस टैक्स कैलकुलेटर', desc: 'Quarterly advance tax schedule (15/45/75/100%).',
        fields: [
          { k: 'tax', l: 'Total Annual Tax Liability (₹)', v: 80000, step: 5000 },
          { k: 'tds', l: 'TDS Already Deducted (₹)', v: 20000, step: 5000 }
        ],
        calc: function (v) {
          var bal = Math.max(0, v.tax - v.tds);
          return { mainLbl: 'Net Advance Tax Due', mainVal: inr(bal), stats: [['By 15 Jun (15%)', inr(bal * 0.15)], ['By 15 Sep (45% cum.)', inr(bal * 0.45)], ['By 15 Dec (75% cum.)', inr(bal * 0.75)], ['By 15 Mar (100%)', inr(bal)]], note: 'Illustrative instalments for general taxpayers; check statutory exceptions and applicable thresholds.' };
        }
      },

      /* 6. RETIREMENT & PENSION (9) */
      {
        id: 'retirement', cat: 'retire', en: 'Retirement Calculator', hi: 'रिटायरमेंट कैलकुलेटर', desc: 'Estimate retirement corpus adjusted for inflation.',
        fields: [
          { k: 'age', l: 'Current Age', v: 30, step: 1 },
          { k: 'retAge', l: 'Retirement Age', v: 60, step: 1 },
          { k: 'exp', l: 'Current Monthly Expense (₹)', v: 50000, step: 2500 },
          { k: 'inf', l: 'Expected Inflation (%)', v: 6, step: 0.5 }
        ],
        calc: function (v) {
          var yrs = Math.max(1, v.retAge - v.age);
          var futM = v.exp * Math.pow(1 + v.inf / 100, yrs);
          var corpus = futM * 12 * 25;
          var sip = fGoalSip(corpus, 11, yrs).sip;
          return { mainLbl: 'Target Corpus (25x)', mainVal: inr(corpus), stats: [['Monthly Expense at ' + v.retAge, inr(futM)], ['Monthly SIP Needed (@11%)', inr(sip)]], note: 'Uses standard 25× annual retirement expenses rule.' };
        }
      },
      {
        id: 'retirement-corpus', cat: 'retire', en: 'Retirement Corpus Calculator', hi: 'रिटायरमेंट फंड कैलकुलेटर', desc: 'Lumpsum needed to fund monthly post-retirement withdrawals.',
        fields: [
          { k: 'm', l: 'Monthly Income Needed (₹)', v: 60000, step: 5000 },
          { k: 'yrs', l: 'Years in Retirement', v: 25, step: 1 },
          { k: 'realR', l: 'Real Return After Inflation (%)', v: 2.5, step: 0.5, full: true }
        ],
        calc: function (v) {
          var r = v.realR / 1200, n = v.yrs * 12;
          var pv = r === 0 ? v.m * n : v.m * ((1 - Math.pow(1 + r, -n)) / r);
          return { mainLbl: 'Corpus Needed Today', mainVal: inr(pv), stats: [['Total Payout Over ' + v.yrs + ' yrs', inr(v.m * n)]], note: 'Present value formula adjusted for real return.' };
        }
      },
      {
        id: 'monthly-pension', cat: 'retire', en: 'Monthly Pension Calculator', hi: 'मासिक पेंशन कैलकुलेटर', desc: 'Estimate monthly pension generated from a corpus.',
        fields: [
          { k: 'corpus', l: 'Retirement Corpus (₹)', v: 10000000, step: 100000 },
          { k: 'rate', l: 'Annual Payout / Annuity Rate (%)', v: 6.5, step: 0.25 }
        ],
        calc: function (v) {
          var m = (v.corpus * (v.rate / 100)) / 12;
          return { mainLbl: 'Est. Monthly Pension', mainVal: inr(m), stats: [['Annual Pension', inr(m * 12)]], note: 'Capital remains intact under perpetual yield estimate.' };
        }
      },
      sipTool('epf-retirement', 'retire', 'EPF Retirement Calculator', 'EPF रिटायरमेंट कैलकुलेटर', 'Long-term provident fund balance estimator.', 8000, 8.25, 25),
      {
        id: 'nps-pension', cat: 'retire', en: 'NPS Pension Calculator', hi: 'NPS पेंशन कैलकुलेटर', desc: 'Estimate NPS lump sum + monthly pension at 60.',
        fields: [
          { k: 'm', l: 'Monthly NPS (₹)', v: 8000, step: 500 },
          { k: 'yrs', l: 'Years Remaining', v: 25, step: 1 },
          { k: 'r', l: 'Expected Return (%)', v: 10, step: 0.5, full: true }
        ],
        calc: function (v) {
          var res = fSip(v.m, v.r, v.yrs);
          var ann = res.fv * 0.4;
          return { mainLbl: 'Est. Monthly Pension', mainVal: inr((ann * 0.06) / 12), stats: [['Total Corpus', inr(res.fv)], ['Tax-Free Lump Sum (60%)', inr(res.fv * 0.6)], ['Annuity Fund (40%)', inr(ann)]], note: 'Based on 40% minimum annuity allocation at ~6% rate.' };
        }
      },
      {
        id: 'fire', cat: 'retire', en: 'FIRE Calculator', hi: 'FIRE कैलकुलेटर', desc: 'Financial Independence, Retire Early target number (25x).',
        fields: [
          { k: 'exp', l: 'Annual Expenses (₹)', v: 720000, step: 20000 },
          { k: 'mult', l: 'Multiplier (25x = 4% rule)', v: 25, step: 1 },
          { k: 'save', l: 'Current Savings (₹)', v: 1500000, step: 50000, full: true }
        ],
        calc: function (v) {
          var target = v.exp * v.mult;
          var gap = Math.max(0, target - v.save);
          return { mainLbl: 'Your FIRE Number', mainVal: inr(target), stats: [['Already Saved', pct(target > 0 ? (v.save / target) * 100 : 0)], ['Remaining Gap', inr(gap)]], bar: [v.save, gap, 'Saved', 'Gap'], note: 'Many Indian planners prefer 28–33× for longer retirements.' };
        }
      },
      {
        id: 'retirement-age', cat: 'retire', en: 'Retirement Age Estimator', hi: 'रिटायरमेंट उम्र कैलकुलेटर', desc: 'Estimate how many years until your savings hit your goal.',
        fields: [
          { k: 'age', l: 'Current Age', v: 30, step: 1 },
          { k: 'cur', l: 'Current Savings (₹)', v: 1000000, step: 50000 },
          { k: 'm', l: 'Monthly Investment (₹)', v: 25000, step: 1000 },
          { k: 'target', l: 'Target Corpus (₹)', v: 30000000, step: 500000 }
        ],
        calc: function (v) {
          var r = 0.11 / 12, bal = v.cur, mo = 0;
          while (bal < v.target && mo < 600) { bal = (bal + v.m) * (1 + r); mo++; }
          if(bal<v.target) throw new RangeError('Target not reached within 50 years');
          return { mainLbl: 'Age ' + Math.round(v.age + mo / 12), mainVal: (mo / 12).toFixed(1) + ' Years', stats: [['Assumed Return', '11% p.a.'], ['Target Corpus', inr(v.target)]], note: 'Higher monthly savings dramatically lowers retirement age.' };
        }
      },
      {
        id: 'post-retirement-expenses', cat: 'retire', en: 'Post-Retirement Expenses', hi: 'रिटायरमेंट के बाद खर्च', desc: 'See future cost of your lifestyle due to inflation.',
        fields: [
          { k: 'exp', l: 'Today Monthly Expense (₹)', v: 40000, step: 2000 },
          { k: 'inf', l: 'Inflation Rate (%)', v: 6, step: 0.5 },
          { k: 'yrs', l: 'Years Ahead', v: 20, step: 1, full: true }
        ],
        calc: function (v) {
          var f = v.exp * Math.pow(1 + v.inf / 100, v.yrs);
          return { mainLbl: 'Future Monthly Expense', mainVal: inr(f), stats: [['Annual Cost Then', inr(f * 12)], ['Cost Multiplier', (v.exp > 0 ? (f / v.exp).toFixed(2) : '1') + 'x']], note: 'At 6% inflation, expenses roughly double every 12 years.' };
        }
      },
      {
        id: 'annuity', cat: 'retire', en: 'Annuity Calculator', hi: 'एन्युइटी कैलकुलेटर', desc: 'Illustrative monthly/yearly payout at an entered annuity rate.',
        fields: [
          { k: 'cap', l: 'Annuity Investment (₹)', v: 2500000, step: 50000 },
          { k: 'rate', l: 'Annuity Rate (% p.a.)', v: 6.5, step: 0.25 }
        ],
        calc: function (v) {
          var y = v.cap * (v.rate / 100);
          return { mainLbl: 'Monthly Payout', mainVal: inr(y / 12), stats: [['Quarterly Payout', inr(y / 4)], ['Yearly Payout', inr(y)]], note: 'Annuity income is taxable as per your income slab.' };
        }
      },

      /* 7. CREDIT & DEBT (7) */
      {
        id: 'credit-card-interest', cat: 'credit', en: 'Credit Card Interest Calculator', hi: 'क्रेडिट कार्ड ब्याज कैलकुलेटर', desc: 'Illustrative declining balance interest at the entered APR, excluding taxes and fees.',
        fields: [
          { k: 'bal', l: 'Unpaid Card Balance (₹)', v: 50000, step: 1000 },
          { k: 'apr', l: 'Annual Interest APR (%)', v: 42, step: 1 },
          { k: 'pay', l: 'Monthly Payment (₹)', v: 5000, step: 500, full: true }
        ],
        calc: function (v) {
          var res = fBalMonths(v.bal, v.apr, v.pay);
          if (!isFinite(res.months)) return { mainLbl: 'Never Paid Off', mainVal: 'Pay More', stats: [['First Month Interest', inr(v.bal * v.apr / 1200)]], note: 'Your payment must exceed monthly interest charges.' };
          return { mainLbl: 'Total Interest Paid', mainVal: inr(res.interest), stats: [['Months to Clear', res.months + ' months'], ['Total Outflow', inr(v.bal + res.interest)]], bar: [v.bal, res.interest, 'Principal', 'Interest'], note: 'Interest only; card taxes, fees and new purchases are excluded.' };
        }
      },
      {
        id: 'credit-score', cat: 'credit', en: 'Credit Score Health Estimator', hi: 'क्रेडिट स्कोर अनुमान', desc: 'Estimate CIBIL band based on key credit habits.',
        fields: [
          { k: 'util', l: 'Card Utilization (%)', v: 25, step: 5 },
          { k: 'late', l: 'Late Payments (last 12 mo)', v: 0, step: 1 },
          { k: 'age', l: 'Oldest Account Age (Yrs)', v: 4, step: 1, full: true }
        ],
        calc: function (v) {
          var s = 760 - Math.max(0, v.util - 30) * 1.4 - v.late * 65 + Math.min(40, v.age * 5);
          s = Math.max(300, Math.min(900, Math.round(s)));
          var band = s >= 750 ? 'Excellent' : (s >= 700 ? 'Good' : (s >= 650 ? 'Fair' : 'Needs Improvement'));
          return { mainLbl: 'Illustrative Credit Health Score', mainVal: s + ' (' + band + ')', stats: [['Ideal Utilization', 'Below 30%'], ['On-Time History Weight', 'High (~35%)']], note: 'Illustrative heuristic only; not a CIBIL/Experian score or a lending decision.' };
        }
      },
      {
        id: 'debt-payoff', cat: 'credit', en: 'Debt Payoff Calculator', hi: 'कर्ज़ मुक्ति कैलकुलेटर', desc: 'See exact payoff timeline and total interest cost.',
        fields: [
          { k: 'bal', l: 'Total Debt Balance (₹)', v: 400000, step: 10000 },
          { k: 'r', l: 'Average Interest (% p.a.)', v: 14, step: 0.5 },
          { k: 'pay', l: 'Monthly Repayment (₹)', v: 15000, step: 1000, full: true }
        ],
        calc: function (v) {
          var res = fBalMonths(v.bal, v.r, v.pay);
          if (!isFinite(res.months)) return { mainLbl: 'Increase Payment', mainVal: 'Too Low', stats: [['Min Interest/Mo', inr(v.bal * v.r / 1200)]], note: 'Pay above monthly interest to clear debt.' };
          return { mainLbl: res.months + ' Months', mainVal: (res.months / 12).toFixed(1) + ' Years', stats: [['Total Interest', inr(res.interest)], ['Total Paid', inr(v.bal + res.interest)]], note: 'Accelerate payoff by redirecting bonuses directly to principal.' };
        }
      },
      {
        id: 'debt-snowball', cat: 'credit', en: 'Debt Snowball Estimator', hi: 'डेब्ट स्नोबॉल कैलकुलेटर', desc: 'Combine two loans and roll payments after clearing the smaller one.',
        fields: [
          { k: 'd1', l: 'Smaller Debt (₹)', v: 80000, step: 5000 },
          { k: 'd2', l: 'Larger Debt (₹)', v: 250000, step: 10000 },
          { k: 'budget', l: 'Total Monthly Budget (₹)', v: 18000, step: 1000, full: true }
        ],
        calc: function (v) {
          var tot = v.d1 + v.d2;
          var res = fBalMonths(tot, 14, v.budget);
          return { mainLbl: 'Est. Debt-Free Time', mainVal: isFinite(res.months) ? res.months + ' Months' : 'Raise Budget', stats: [['Combined Debt', inr(tot)], ['Est. Interest (@14%)', isFinite(res.interest) ? inr(res.interest) : '—']], note: 'Snowball focuses extra money on smallest debt first for quick wins.' };
        }
      },
      {
        id: 'debt-to-income', cat: 'credit', en: 'Debt-to-Income (DTI) Ratio', hi: 'DTI अनुपात कैलकुलेटर', desc: 'Check how much of your monthly income goes to EMIs.',
        fields: [
          { k: 'inc', l: 'Monthly Gross Income (₹)', v: 90000, step: 5000 },
          { k: 'emi', l: 'All Monthly EMIs / Debt (₹)', v: 27000, step: 1000 }
        ],
        calc: function (v) {
          var dti = v.inc > 0 ? (v.emi / v.inc) * 100 : 0;
          var st = dti <= 35 ? 'Healthy' : (dti <= 50 ? 'Moderate' : 'High Risk');
          return { mainLbl: 'DTI Ratio', mainVal: pct(dti) + ' (' + st + ')', stats: [['Free Monthly Income', inr(Math.max(0, v.inc - v.emi))]], bar: [v.emi, Math.max(0, v.inc - v.emi), 'Debt/EMIs', 'Free Income'], note: 'Banks prefer DTI under 40–45% for smooth loan approval.' };
        }
      },
      {
        id: 'balance-transfer', cat: 'credit', en: 'Balance Transfer Savings', hi: 'बैलेंस ट्रांसफर बचत', desc: 'Compare interest savings from refinancing to a lower rate.',
        fields: [
          { k: 'p', l: 'Loan Balance (₹)', v: 2000000, step: 50000 },
          { k: 'r1', l: 'Current Rate (%)', v: 9.6, step: 0.1 },
          { k: 'r2', l: 'New Rate (%)', v: 8.5, step: 0.1 },
          { k: 'yrs', l: 'Remaining Years', v: 12, step: 1 }
        ],
        calc: function (v) {
          var a = fEmi(v.p, v.r1, v.yrs), b = fEmi(v.p, v.r2, v.yrs);
          return { mainLbl: 'Net Interest Saved', mainVal: inr(a.interest - b.interest), stats: [['Old EMI', inr(a.emi)], ['New EMI', inr(b.emi)], ['Monthly EMI Drop', inr(a.emi - b.emi)]], note: 'Factor in processing/transfer fees (~0.25–1%) before switching.' };
        }
      },
      {
        id: 'total-debt', cat: 'credit', en: 'Total Debt Calculator', hi: 'कुल कर्ज़ कैलकुलेटर', desc: 'Add up all loans and card balances at once.',
        fields: [
          { k: 'home', l: 'Home Loan Balance (₹)', v: 2500000, step: 50000 },
          { k: 'car', l: 'Car / Bike Loan (₹)', v: 350000, step: 10000 },
          { k: 'pers', l: 'Personal Loan (₹)', v: 150000, step: 10000 },
          { k: 'card', l: 'Credit Card Dues (₹)', v: 25000, step: 5000 }
        ],
        calc: function (v) {
          var t = v.home + v.car + v.pers + v.card;
          return { mainLbl: 'Total Outstanding Debt', mainVal: inr(t), stats: [['High-Cost Debt (Card+Pers)', inr(v.pers + v.card)], ['Secured Debt (Home+Car)', inr(v.home + v.car)]], note: 'Prioritize clearing high-interest unsecured debt first.' };
        }
      },

      /* 8. BUSINESS & PROFIT (8) */
      {
        id: 'business-profit', cat: 'biz', en: 'Business Profit Calculator', hi: 'बिज़नेस लाभ कैलकुलेटर', desc: 'Net profit after COGS and operating expenses.',
        fields: [
          { k: 'rev', l: 'Total Revenue (₹)', v: 500000, step: 10000 },
          { k: 'cogs', l: 'Cost of Goods Sold (₹)', v: 280000, step: 10000 },
          { k: 'opex', l: 'Rent, Staff & Other Costs (₹)', v: 120000, step: 5000, full: true }
        ],
        calc: function (v) {
          var gross = v.rev - v.cogs, net = gross - v.opex;
          return { mainLbl: 'Net Profit', mainVal: inr(net), stats: [['Gross Profit', inr(gross)], ['Net Margin %', pct(v.rev > 0 ? (net / v.rev) * 100 : 0)]], note: 'Positive cash margin sustains day-to-day growth.' };
        }
      },
      {
        id: 'profit-margin', cat: 'biz', en: 'Profit Margin Calculator', hi: 'प्रॉफ़िट मार्जिन कैलकुलेटर', desc: 'Check gross margin % and markup % on a product.',
        fields: [
          { k: 'cost', l: 'Product Cost (₹)', v: 650, step: 10 },
          { k: 'sell', l: 'Selling Price (₹)', v: 1000, step: 10 }
        ],
        calc: function (v) {
          var p = v.sell - v.cost;
          return { mainLbl: 'Profit Margin', mainVal: pct(v.sell > 0 ? (p / v.sell) * 100 : 0), stats: [['Profit / Unit', inr(p)], ['Markup %', pct(v.cost > 0 ? (p / v.cost) * 100 : 0)]], bar: [v.cost, Math.max(0, p), 'Cost', 'Profit'], note: 'Margin divides profit by selling price; markup divides by cost.' };
        }
      },
      {
        id: 'break-even', cat: 'biz', en: 'Break-Even Calculator', hi: 'ब्रेक-ईवन कैलकुलेटर', desc: 'Units needed to cover all fixed business costs.',
        fields: [
          { k: 'fixed', l: 'Monthly Fixed Costs (₹)', v: 150000, step: 5000 },
          { k: 'price', l: 'Selling Price / Unit (₹)', v: 500, step: 10 },
          { k: 'varc', l: 'Variable Cost / Unit (₹)', v: 300, step: 10, full: true }
        ],
        calc: function (v) {
          var cm = v.price - v.varc;
          if (cm <= 0) throw new RangeError('Selling price must exceed variable cost');
          var units = Math.ceil(v.fixed / cm);
          return { mainLbl: 'Break-Even Units', mainVal: units.toLocaleString('en-IN') + ' units', stats: [['Break-Even Revenue', inr(units * v.price)], ['Contribution / Unit', inr(cm)]], note: 'Profit begins right after selling past break-even units.' };
        }
      },
      {
        id: 'business-roi', cat: 'biz', en: 'Business ROI Calculator', hi: 'बिज़नेस ROI कैलकुलेटर', desc: 'Measure return generated from a campaign or project.',
        fields: [
          { k: 'inv', l: 'Project / Ad Cost (₹)', v: 100000, step: 5000 },
          { k: 'gain', l: 'Revenue Generated (₹)', v: 175000, step: 5000 }
        ],
        calc: function (v) {
          var net = v.gain - v.inv;
          return { mainLbl: 'Business ROI', mainVal: pct(v.inv > 0 ? (net / v.inv) * 100 : 0), stats: [['Net Profit', inr(net)], ['ROAS Multiple', (v.inv > 0 ? (v.gain / v.inv).toFixed(2) : '0') + 'x']], note: 'Useful for marketing ads, inventory, and equipment spend.' };
        }
      },
      {
        id: 'revenue', cat: 'biz', en: 'Revenue Calculator', hi: 'रेवेन्यू कैलकुलेटर', desc: 'Project monthly & annual sales revenue.',
        fields: [
          { k: 'orders', l: 'Orders / Customers per Month', v: 350, step: 10 },
          { k: 'aov', l: 'Avg Order Value (₹)', v: 1200, step: 50 }
        ],
        calc: function (v) {
          var m = v.orders * v.aov;
          return { mainLbl: 'Monthly Revenue', mainVal: inr(m), stats: [['Annual Run Rate', inr(m * 12)]], note: 'Gross revenue before returns, GST, and expenses.' };
        }
      },
      {
        id: 'cash-flow', cat: 'biz', en: 'Cash Flow Calculator', hi: 'कैश फ़्लो कैलकुलेटर', desc: 'Check monthly net cash inflow vs outflow.',
        fields: [
          { k: 'inflow', l: 'Monthly Cash Inflow (₹)', v: 450000, step: 10000 },
          { k: 'outflow', l: 'Monthly Cash Outflow (₹)', v: 360000, step: 10000 }
        ],
        calc: function (v) {
          var net = v.inflow - v.outflow;
          return { mainLbl: 'Net Monthly Cash Flow', mainVal: inr(net), stats: [['Status', net >= 0 ? 'Positive Surplus' : 'Cash Deficit'], ['Annualized', inr(net * 12)]], note: 'Healthy businesses keep 3–6 months of outflow in reserve.' };
        }
      },
      {
        id: 'business-loan', cat: 'biz', en: 'Business Loan Calculator', hi: 'बिज़नेस लोन कैलकुलेटर', desc: 'Estimate EMI & interest for working capital or MSME loans.',
        fields: [
          { k: 'amt', l: 'Loan Amount (₹)', v: 1000000, step: 25000 },
          { k: 'rate', l: 'Interest Rate (% p.a.)', v: 12.5, step: 0.25 },
          { k: 'yrs', l: 'Tenure (Years)', v: 5, step: 1, full: true }
        ],
        calc: function (v) {
          var r = fEmi(v.amt, v.rate, v.yrs);
          return { mainLbl: 'Monthly EMI', mainVal: inr(r.emi), stats: [['Total Interest', inr(r.interest)], ['Total Repayment', inr(r.total)]], bar: [v.amt, r.interest, 'Principal', 'Interest'], note: 'Compare MUDRA / CGTMSE schemes before choosing commercial rates.' };
        }
      },
      {
        id: 'startup-cost', cat: 'biz', en: 'Startup Cost Calculator', hi: 'स्टार्टअप लागत कैलकुलेटर', desc: 'Plan initial setup cost + 6-month operating runway.',
        fields: [
          { k: 'setup', l: 'One-Time Setup / Equipment (₹)', v: 250000, step: 10000 },
          { k: 'reg', l: 'Licenses / Branding / Tech (₹)', v: 50000, step: 5000 },
          { k: 'burn', l: 'Monthly Operating Cost (₹)', v: 60000, step: 5000 },
          { k: 'mo', l: 'Runway Months Buffer', v: 6, step: 1 }
        ],
        calc: function (v) {
          var run = v.burn * v.mo;
          var tot = v.setup + v.reg + run;
          return { mainLbl: 'Total Launch Capital', mainVal: inr(tot), stats: [['One-Time Costs', inr(v.setup + v.reg)], ['Operating Runway (' + v.mo + ' mo)', inr(run)]], bar: [v.setup + v.reg, run, 'Setup', 'Runway'], note: 'Keeping runway cash prevents early cash-flow shutdowns.' };
        }
      },

      /* 9. PROPERTY & REAL ESTATE (7) */
      {
        id: 'home-affordability', cat: 'prop', en: 'Home Affordability Calculator', hi: 'घर ख़रीदने की क्षमता', desc: 'Max home price you can afford from income & down payment.',
        fields: [
          { k: 'inc', l: 'Monthly Net Income (₹)', v: 120000, step: 5000 },
          { k: 'down', l: 'Down Payment Ready (₹)', v: 1200000, step: 50000 },
          { k: 'rate', l: 'Home Loan Rate (%)', v: 8.5, step: 0.1 },
          { k: 'yrs', l: 'Loan Tenure (Years)', v: 20, step: 1 }
        ],
        calc: function (v) {
          var emiCap = v.inc * 0.45;
          var r = v.rate / 1200, n = v.yrs * 12;
          var loan = r === 0 ? emiCap * n : emiCap * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)));
          return { mainLbl: 'Est. Affordable Home Price', mainVal: inr(loan + v.down), stats: [['Max Loan (45% EMI)', inr(loan)], ['Down Payment', inr(v.down)], ['Est. Monthly EMI', inr(emiCap)]], note: 'Remember to budget extra 6–10% for stamp duty & registration.' };
        }
      },
      {
        id: 'home-loan-prop', cat: 'prop', en: 'Home Loan Calculator', hi: 'होम लोन कैलकुलेटर', desc: 'Property purchase EMI with down payment breakdown.',
        fields: [
          { k: 'price', l: 'Property Value (₹)', v: 6000000, step: 100000 },
          { k: 'downPct', l: 'Down Payment (%)', v: 20, step: 5 },
          { k: 'rate', l: 'Interest Rate (%)', v: 8.5, step: 0.1 },
          { k: 'yrs', l: 'Tenure (Years)', v: 20, step: 1 }
        ],
        calc: function (v) {
          var down = v.price * (v.downPct / 100), loan = Math.max(0, v.price - down);
          var r = fEmi(loan, v.rate, v.yrs);
          return { mainLbl: 'Monthly EMI', mainVal: inr(r.emi), stats: [['Loan Amount', inr(loan)], ['Down Payment', inr(down)], ['Total Interest', inr(r.interest)]], bar: [loan, r.interest, 'Principal', 'Interest'], note: 'Higher down payment significantly lowers lifetime interest.' };
        }
      },
      {
        id: 'house-construction', cat: 'prop', en: 'House Construction Cost', hi: 'मकान निर्माण खर्च कैलकुलेटर', desc: 'Estimate construction cost by built-up area & grade.',
        fields: [
          { k: 'sqft', l: 'Built-Up Area (sq.ft.)', v: 1500, step: 50 },
          { k: 'rate', l: 'Rate per sq.ft. (₹)', type: 'select', v: '1850', opts: [['1450','Basic (₹1,450/sq.ft.)'],['1850','Standard (₹1,850/sq.ft.)'],['2400','Premium (₹2,400/sq.ft.)']], full: true }
        ],
        calc: function (v) {
          var cost = v.sqft * parseFloat(v.rate);
          return { mainLbl: 'Est. Construction Cost', mainVal: inr(cost), stats: [['Materials (~65%)', inr(cost * 0.65)], ['Labour (~25%)', inr(cost * 0.25)], ['Buffer / Approvals (~10%)', inr(cost * 0.1)]], note: 'Rates vary by Indian city, soil condition, and finishing quality.' };
        }
      },
      {
        id: 'rental-yield', cat: 'prop', en: 'Rental Yield Calculator', hi: 'रेंटल यील्ड कैलकुलेटर', desc: 'Check gross and net annual rental return %.',
        fields: [
          { k: 'val', l: 'Property Value (₹)', v: 5000000, step: 100000 },
          { k: 'rent', l: 'Monthly Rent (₹)', v: 18000, step: 1000 },
          { k: 'maint', l: 'Annual Maintenance & Tax (₹)', v: 24000, step: 2000, full: true }
        ],
        calc: function (v) {
          var ann = v.rent * 12;
          var gross = v.val > 0 ? (ann / v.val) * 100 : 0;
          var net = v.val > 0 ? ((ann - v.maint) / v.val) * 100 : 0;
          return { mainLbl: 'Net Rental Yield', mainVal: pct(net), stats: [['Gross Yield', pct(gross)], ['Net Annual Rent', inr(ann - v.maint)]], note: 'Residential rental yields in India typically range 2.5–4%.' };
        }
      },
      lumpsumTool('property-investment', 'prop', 'Property Investment Growth', 'प्रॉपर्टी निवेश वृद्धि', 'Estimate property appreciation over holding period.', 5000000, 8, 10, 1),
      {
        id: 'stamp-duty', cat: 'prop', en: 'Stamp Duty Calculator', hi: 'स्टाम्प ड्यूटी कैलकुलेटर', desc: 'Estimate registration & stamp duty fees on property purchase.',
        fields: [
          { k: 'val', l: 'Property Value (₹)', v: 5000000, step: 100000 },
          { k: 'sd', l: 'Stamp Duty Rate (%)', v: 6, step: 0.5 },
          { k: 'reg', l: 'Registration Fee (%)', v: 1, step: 0.25, full: true }
        ],
        calc: function (v) {
          var sd = v.val * (v.sd / 100), reg = v.val * (v.reg / 100);
          return { mainLbl: 'Total Govt Charges', mainVal: inr(sd + reg), stats: [['Stamp Duty', inr(sd)], ['Registration Fee', inr(reg)], ['All-In Cost', inr(v.val + sd + reg)]], note: 'Rates vary by State & gender concession (typically 4–8% in India).' };
        }
      },
      {
        id: 'property-tax', cat: 'prop', en: 'Property Tax Estimator', hi: 'प्रॉपर्टी टैक्स अनुमान', desc: 'Quick annual municipal property tax estimate.',
        fields: [
          { k: 'arv', l: 'Annual Rental Value (₹)', v: 180000, step: 5000 },
          { k: 'rate', l: 'Municipal Tax Rate (%)', v: 10, step: 0.5 }
        ],
        calc: function (v) {
          var t = v.arv * (v.rate / 100);
          return { mainLbl: 'Est. Annual Property Tax', mainVal: inr(t), stats: [['Half-Yearly Estimate', inr(t / 2)]], note: 'Exact calculation depends on your municipal corporation rules.' };
        }
      },

      /* 10. FINANCIAL PLANNING & BUDGET (8) + EVERYDAY (2) */
      {
        id: 'monthly-budget', cat: 'plan', en: 'Monthly Budget (50/30/20)', hi: 'मासिक बजट (50/30/20)', desc: 'Split monthly income into Needs, Wants, and Savings.',
        fields: [
          { k: 'inc', l: 'Monthly Take-Home Income (₹)', v: 75000, step: 2500, full: true }
        ],
        calc: function (v) {
          return { mainLbl: 'Recommended Monthly Savings (20%)', mainVal: inr(v.inc * 0.2), stats: [['Needs — Rent/Bills/Food (50%)', inr(v.inc * 0.5)], ['Wants — Lifestyle (30%)', inr(v.inc * 0.3)], ['Annual Savings', inr(v.inc * 2.4)]], bar: [v.inc * 0.8, v.inc * 0.2, 'Needs+Wants', 'Savings'], note: 'Simple, proven 50/30/20 budgeting framework.' };
        }
      },
      sipTool('savings-goal', 'plan', 'Savings Calculator', 'बचत कैलकुलेटर', 'Estimate how much your monthly savings grow.', 10000, 7, 10),
      {
        id: 'financial-goal', cat: 'plan', en: 'Financial Goal Calculator', hi: 'वित्तीय लक्ष्य कैलकुलेटर', desc: 'Monthly investment needed for education, wedding, or car.',
        fields: [
          { k: 'goal', l: 'Goal Cost Today (₹)', v: 1500000, step: 50000 },
          { k: 'inf', l: 'Inflation (%)', v: 6, step: 0.5 },
          { k: 'yrs', l: 'Years to Goal', v: 8, step: 1 },
          { k: 'ret', l: 'Expected Return (%)', v: 11, step: 0.5 }
        ],
        calc: function (v) {
          var fut = v.goal * Math.pow(1 + v.inf / 100, v.yrs);
          var g = fGoalSip(fut, v.ret, v.yrs);
          return { mainLbl: 'Monthly SIP Needed', mainVal: inr(g.sip), stats: [['Inflation-Adjusted Goal', inr(fut)], ['Total Invested', inr(g.inv)]], bar: [g.inv, g.gain, 'Invested', 'Returns'], note: 'Accounts for rising prices so your goal stays fully funded.' };
        }
      },
      {
        id: 'emergency-fund', cat: 'plan', en: 'Emergency Fund Calculator', hi: 'इमरजेंसी फंड कैलकुलेटर', desc: 'Safe cash buffer for job loss or medical emergencies.',
        fields: [
          { k: 'exp', l: 'Essential Monthly Expenses (₹)', v: 40000, step: 2000 },
          { k: 'mo', l: 'Months of Cover (6 rec.)', v: 6, step: 1 },
          { k: 'cur', l: 'Saved So Far (₹)', v: 100000, step: 10000, full: true }
        ],
        calc: function (v) {
          var need = v.exp * v.mo;
          var gap = Math.max(0, need - v.cur);
          return { mainLbl: 'Emergency Fund Target', mainVal: inr(need), stats: [['Already Ready', pct(need > 0 ? (v.cur / need) * 100 : 100)], ['Still Needed', inr(gap)]], bar: [Math.min(v.cur, need), gap, 'Ready', 'Gap'], note: 'Keep emergency cash in liquid FD or savings account, not stocks.' };
        }
      },
      {
        id: 'net-worth', cat: 'plan', en: 'Net Worth Calculator', hi: 'नेट वर्थ कैलकुलेटर', desc: 'Total Assets minus Total Liabilities snapshot.',
        fields: [
          { k: 'cash', l: 'Cash / FD / Bank (₹)', v: 500000, step: 25000 },
          { k: 'inv', l: 'MF / Stocks / PF / Gold (₹)', v: 1800000, step: 50000 },
          { k: 'prop', l: 'Property / Assets (₹)', v: 4000000, step: 100000 },
          { k: 'debt', l: 'Total Loans & Debt (₹)', v: 2000000, step: 50000 }
        ],
        calc: function (v) {
          var assets = v.cash + v.inv + v.prop;
          var nw = assets - v.debt;
          return { mainLbl: 'Your Net Worth', mainVal: inr(nw), stats: [['Total Assets', inr(assets)], ['Total Liabilities', inr(v.debt)]], bar: [Math.max(0, nw), v.debt, 'Net Worth', 'Debt'], note: 'Track your net worth once every quarter.' };
        }
      },
      {
        id: 'family-budget', cat: 'plan', en: 'Family Budget Calculator', hi: 'परिवार बजट कैलकुलेटर', desc: 'Plan household income vs essentials, kids & savings.',
        fields: [
          { k: 'inc', l: 'Combined Household Income (₹)', v: 110000, step: 5000 },
          { k: 'fix', l: 'Rent / EMI / Bills / School (₹)', v: 55000, step: 2500 },
          { k: 'var', l: 'Groceries / Travel / Misc (₹)', v: 28000, step: 1000, full: true }
        ],
        calc: function (v) {
          var save = v.inc - v.fix - v.var;
          return { mainLbl: 'Monthly Family Surplus', mainVal: inr(save), stats: [['Savings Rate', pct(v.inc > 0 ? (save / v.inc) * 100 : 0)], ['Total Expenses', inr(v.fix + v.var)]], bar: [v.fix + v.var, Math.max(0, save), 'Expenses', 'Savings'], note: 'Target at least 20% combined household savings.' };
        }
      },
      {
        id: 'travel-budget', cat: 'plan', en: 'Travel Budget Calculator', hi: 'यात्रा बजट कैलकुलेटर', desc: 'Estimate complete trip cost including buffer.',
        fields: [
          { k: 'tr', l: 'Flights / Train / Fuel (₹)', v: 18000, step: 1000 },
          { k: 'ht', l: 'Hotel / Stay Total (₹)', v: 20000, step: 1000 },
          { k: 'fd', l: 'Food & Local Activities (₹)', v: 14000, step: 1000 },
          { k: 'buf', l: 'Contingency Buffer (%)', v: 10, step: 5 }
        ],
        calc: function (v) {
          var base = v.tr + v.ht + v.fd;
          var tot = base * (1 + v.buf / 100);
          return { mainLbl: 'Total Trip Budget', mainVal: inr(tot), stats: [['Base Estimate', inr(base)], ['Buffer Amount', inr(tot - base)]], note: 'Adding 10–15% buffer keeps trips stress-free.' };
        }
      },
      {
        id: 'financial-health', cat: 'plan', en: 'Financial Health Score', hi: 'वित्तीय स्वास्थ्य स्कोर', desc: 'Quick 0–100 score across savings, debt & emergency cover.',
        fields: [
          { k: 'sr', l: 'Savings Rate (%)', v: 22, step: 1 },
          { k: 'dti', l: 'EMI / Debt Ratio (%)', v: 25, step: 1 },
          { k: 'ef', l: 'Emergency Fund (Months)', v: 5, step: 1, full: true }
        ],
        calc: function (v) {
          var sc = Math.min(40, v.sr * 1.6) + Math.max(0, 35 - v.dti * 0.7) + Math.min(25, v.ef * 4.2);
          sc = Math.round(Math.min(100, Math.max(0, sc)));
          var lbl = sc >= 80 ? 'Strong' : (sc >= 60 ? 'Good' : (sc >= 40 ? 'Average' : 'Needs Focus'));
          return { mainLbl: 'Financial Health Score', mainVal: sc + ' / 100 (' + lbl + ')', stats: [['Savings Score', Math.round(Math.min(40, v.sr * 1.6)) + '/40'], ['Debt Score', Math.round(Math.max(0, 35 - v.dti * 0.7)) + '/35'], ['Emergency Score', Math.round(Math.min(25, v.ef * 4.2)) + '/25']], note: 'Target: ≥20% savings, ≤35% EMIs, and 6+ months emergency cash.' };
        }
      },
      {
        id: 'age', cat: 'plan', en: 'Age Calculator (Exams & Jobs)', hi: 'आयु कैलकुलेटर (परीक्षा/नौकरी)', desc: 'Exact age in years, months, days for govt job forms.',
        fields: [
          { k: 'dob', l: 'Date of Birth', type: 'date', v: '2000-01-01' },
          { k: 'on', l: 'Age As On Date', type: 'date', v: new Date().toISOString().slice(0, 10) }
        ],
        calc: function (v) {
          if (!v.dob || !v.on) return { mainLbl: 'Select Dates', mainVal: '—', stats: [], note: 'Pick DOB and cut-off date.' };
          var d1 = new Date(v.dob + 'T00:00:00Z'), d2 = new Date(v.on + 'T00:00:00Z');
          if (d2 < d1) throw new RangeError('As-on date must follow DOB');
          var totalMonths=(d2.getUTCFullYear()-d1.getUTCFullYear())*12+d2.getUTCMonth()-d1.getUTCMonth();
          function anchor(months) {
            var a=new Date(d1); a.setUTCDate(1); a.setUTCMonth(a.getUTCMonth()+months);
            var end=new Date(a); end.setUTCMonth(end.getUTCMonth()+1,0);
            a.setUTCDate(Math.min(d1.getUTCDate(),end.getUTCDate()));return a;
          }
          if(anchor(totalMonths)>d2)totalMonths--;
          var y=Math.floor(totalMonths/12),m=totalMonths%12,d=Math.floor((d2-anchor(totalMonths))/86400000);
          var days=Math.floor((d2-d1)/86400000);
          return { mainLbl: 'Exact Age', mainVal: y + 'y ' + m + 'm ' + d + 'd', stats: [['Total Days Lived', days.toLocaleString('en-IN') + ' days']], note: 'Check exact cut-off date mentioned in official SSC/UPSC/State job notifications.' };
        }
      },
      {
        id: 'percentage', cat: 'plan', en: 'Percentage Calculator', hi: 'प्रतिशत कैलकुलेटर', desc: 'Exam marks %, discounts, and % change.',
        fields: [
          { k: 'x', l: 'Obtained / Part Value (X)', v: 425, step: 1 },
          { k: 'y', l: 'Total / Base Value (Y)', v: 500, step: 1 },
          { k: 'p', l: 'Percent (%)', v: 18, step: 0.5 },
          { k: 'n', l: 'Of Number (N)', v: 2500, step: 100 }
        ],
        calc: function (v) {
          return { mainLbl: 'X is what % of Y?', mainVal: pct(v.y !== 0 ? (v.x / v.y) * 100 : 0), stats: [['P% of N', numFmt((v.p / 100) * v.n)], ['% Change (Y → X)', pct(v.y !== 0 ? ((v.x - v.y) / v.y) * 100 : 0)]], note: 'Instant exam score, GST, and discount check.' };
        }
      }
    ];

    // Reuse existing canonical calculator routes; add independent pages only where absent.
    var rootPaths={
      sip:'/sip-calculator/', 'compound-interest':'/compound-interest-calculator/', emi:'/emi-calculator/', 'home-loan-emi':'/home-loan-emi-calculator/', fd:'/fd-calculator/', rd:'/rd-calculator/', ppf:'/ppf-calculator/', nsc:'/nsc-calculator/', scss:'/scss-calculator/', ssy:'/ssy-calculator/', 'income-tax':'/income-tax-calculator/', gst:'/gst-calculator/', hra:'/hra-calculator/', gratuity:'/gratuity-calculator/', 'in-hand-salary':'/in-hand-salary-calculator/', age:'/age-calculator/'
    };
    var negativeRateIds=new Set(['sip','mutual-fund','compound-interest','simple-interest','investment-growth','wealth-creation','one-crore','monthly-investment','step-up-sip','property-investment','savings-goal','financial-goal','retirement-corpus']);
    var positiveFields={
      cagr:['start','yrs'],xirr:['m','yrs','fv'],roi:['inv'],'stock-returns':['buy'],'dividend-yield':['price'],'stock-pnl':['buy'],'increment':['old'],'debt-to-income':['inc'],'business-roi':['inv'],'profit-margin':['sell','cost'],'rental-yield':['val'], 'family-budget':['inc'],'kvp':['rate'],'retirement-corpus':['yrs']
    };
    var limits={ppf:{y:[500,150000],yrs:[15,100]},ssy:{y:[250,150000]},scss:{amt:[1000,3000000],yrs:[1,100]},mis:{amt:[1000,1500000]},'financial-health':{dti:[0,100]},'credit-score':{util:[0,100]},nps:{annPct:[0,100]},'home-loan-prop':{downPct:[0,100]},'pf-deduction':{basic:[0,1e12]},'tax-saving':{c80:[0,150000]}};
    function invalid(lang,why){
      return {mainLbl:lang==='hi'?'अमान्य मान':'Invalid input',mainVal:'—',stats:[],note:lang==='hi'?'मान और उनकी स्वीकृत सीमाएँ जाँचें।':why||'Check the entered values and ranges.'};
    }
    function strictDate(v){return /^\d{4}-\d{2}-\d{2}$/.test(v)&&!v.startsWith('0000-')&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
    function fieldRange(tool,f){
      if(f.type==='select'||f.type==='date')return;
      var l=f.l, min=0,max=1e13;
      if(/%/.test(l)){max=1000;if(negativeRateIds.has(tool.id)&&/Rate|Return|Inflation|Real Return/.test(l))min=-99.99;}
      if(/Age|Years|Tenure|Duration|Horizon/.test(l)&&!/%|₹/.test(l)){max=120;if(/Years|Tenure|Duration|Horizon/.test(l)&&!/Paid|Ahead|Remaining/.test(l))min=1/12;}
      if(/Months|\bmo\b/.test(l)&&!/%|₹/.test(l))max=1200;
      if(/Quantity|Number of Shares|Shares Held|Orders|Months Already Paid|Late Payments/.test(l))f.integer=true;
      if(tool.id==='percentage'){min=-1e13;max=1e13;}
      if(tool.id==='salary-hike'&&f.k==='pct')min=-100;
      if((positiveFields[tool.id]||[]).includes(f.k))min=0.000001;
      if(limits[tool.id]&&limits[tool.id][f.k])[min,max]=limits[tool.id][f.k];
      if(/Annual Step-Up/.test(l))min=-100;
      if(tool.id==='ppf'&&f.k==='yrs')f.integer=true;
      if(tool.id==='nsc'&&f.k==='yrs'){min=5;max=5;}
      if(tool.id==='part-payment'&&f.k==='yrs')min=1/12;
      f.min=min;f.max=max;
    }
    var compound=TOOLS.find(t=>t.id==='compound-interest');
    compound.fields.push({k:'freq',l:'Compounding frequency',lHi:'चक्रवृद्धि की आवृत्ति',type:'select',v:'4',opts:[['1','Annual','वार्षिक'],['2','Half-Yearly','अर्धवार्षिक'],['4','Quarterly','तिमाही'],['12','Monthly','मासिक']]});
    var inHand=TOOLS.find(t=>t.id==='in-hand-salary');
    inHand.fields.splice(1,0,{k:'bonus',l:'Annual Bonus / Variable (₹)',v:0,step:5000});
    var mis=TOOLS.find(t=>t.id==='mis');
    mis.fields.push({k:'account',l:'Account type',lHi:'खाते का प्रकार',type:'select',v:'single',opts:[['single','Single account','एकल खाता'],['joint','Joint account','संयुक्त खाता']]});
    var dynamicDescriptions={
      'credit-score':'Educational credit-health heuristic from utilization, late payments and account age; not an official bureau score.',
      'salary':'Illustrative monthly take-home from entered gross income and deductions.',
      'capital-gains':'Estimate listed-equity gain or loss after modeled tax; not all asset types.',
      'loan-eligibility':'Illustrative loan size using 50% of net income minus existing instalments.',
      'home-affordability':'Illustrative property budget with EMI capped at an assumed 45% of income.',
      'mis':'Illustrative monthly interest payout for a selected account type and deposit rate.',
      'annuity':'Illustrative payout at an entered annual rate, not a guarantee.',
      'debt-snowball':'Approximate combined debt payoff at assumed 14% annual interest.',
      'tax-saving':'Marginal-rate estimate on entered eligible old-regime deductions.',
      'retirement-age':'Estimate time to reach a goal with a fixed 11% nominal annual return.',
      'credit-card-interest':'Calculate declining-balance interest at an entered annual APR; fees and taxes excluded.',
      'in-hand-salary':'Illustrative monthly take-home from entered gross income and deductions.'
    };
    var descriptionsHi={
      'credit-score':'कार्ड उपयोग, विलंबित भुगतान और खाते की आयु से शैक्षिक अनुमान; आधिकारिक ब्यूरो स्कोर नहीं।',
      'capital-gains':'सूचीबद्ध इक्विटी लाभ या हानि और अनुमानित कर की गणना।',
      'percentage':'प्राप्त मान का प्रतिशत, दी गई संख्या का प्रतिशत और प्रतिशत परिवर्तन।',
      'age':'जन्म तिथि और निर्धारित तिथि से कैलेंडर आयु की गणना।',
      'simple-interest':'मूलधन, ब्याज दर और अवधि से साधारण ब्याज।',
      'cagr':'शुरुआती और अंतिम मूल्य तथा अवधि से वार्षिक चक्रवृद्धि वृद्धि दर।',
      'xirr':'समान अंतराल के मासिक निवेश से वार्षिक प्रतिफल का अनुमान।',
      'roi':'निवेश और प्राप्त राशि से लाभ या हानि प्रतिशत।',
      'stock-returns':'खरीद, बिक्री, शेयरों की संख्या और शुल्क से शुद्ध लाभ या हानि।',
      'dividend-yield':'शेयर मूल्य और वार्षिक लाभांश से लाभांश प्रतिफल।',
      'stock-pnl':'खरीद और बिक्री मूल्य से सकल शेयर लाभ या हानि।',
      'loan-tenure':'बकाया ऋण, मासिक भुगतान और ब्याज दर से चुकौती अवधि।',
      'loan-prepayment':'अतिरिक्त मासिक भुगतान से अनुमानित ब्याज और समय की बचत।',
      'part-payment':'एकमुश्त अतिरिक्त भुगतान से बचने वाला ब्याज और अवधि।',
      'loan-balance':'चुकाई गई किस्तों के बाद बचा हुआ मूलधन।',
      'loan-eligibility':'शुद्ध मासिक आय और मौजूदा किस्तों से अनुमानित ऋण राशि।',
      'gst':'दर्ज दर से GST जोड़ें या हटाएँ।',
      'gst-inclusive':'GST सहित राशि से मूल मूल्य और GST निकालें।',
      'gst-exclusive':'मूल राशि पर दर्ज दर से GST और कुल बिल।',
      'tds':'दर्ज दर से स्रोत पर कर कटौती का अनुमान।',
      'income-tax':'पुरानी और नई कर व्यवस्था में सामान्य दर वाले अनुमानित आयकर की तुलना।',
      'retirement-corpus':'दर्ज वास्तविक प्रतिफल और निकासी अवधि से आवश्यक कोष।',
      'retirement-age':'निश्चित मान्य प्रतिफल पर सेवानिवृत्ति लक्ष्य तक समय।',
      'home-affordability':'मासिक आय, अग्रिम भुगतान और ब्याज दर से अनुमानित घर बजट।',
      'debt-snowball':'दो कर्ज़ों को मान्य ब्याज दर पर जोड़कर चुकौती का अनुमान।',
      'financial-health':'बचत, कर्ज़ और आपात निधि के अनुसार शैक्षिक स्कोर।',
      'net-worth':'संपत्तियों में से कुल देनदारियाँ घटाकर शुद्ध संपत्ति।',
      'break-even':'स्थिर लागत और प्रति इकाई योगदान से लागत-वसूली की मात्रा।',
      'profit-margin':'बिक्री मूल्य और लागत से लाभ मार्जिन।',
      'kvp':'दर्ज वार्षिक ब्याज दर पर राशि दोगुनी होने की अनुमानित अवधि।',
      'mis':'दर्ज जमा राशि और ब्याज दर से मासिक ब्याज का अनुमान।'
    };
    // Apply shared validation and localize metadata/outputs without altering tool IDs.
    for (var tool of TOOLS){
      tool.legacyTool=true;
      tool.pageHref=rootPaths[tool.id] || '/calculators/'+tool.id+'/';
      tool.hasRootPage=Boolean(rootPaths[tool.id]);
      if(dynamicDescriptions[tool.id])tool.desc=dynamicDescriptions[tool.id];
      tool.descHi=descriptionsHi[tool.id] || tool.hi+' — नीचे दिए गए मानों के आधार पर अनुमान और विस्तृत परिणाम देखें।';
      for(var f of tool.fields){
        f.lHi=f.lHi||i18n.label(f.l);
        if(f.type==='select')f.opts=f.opts.map(o=>[o[0],o[1],o[2]||i18n.label(o[1])]);
        fieldRange(tool,f);
      }
      (function(t,raw){
        t.calc=function(v,lang='en'){
          try{
            for(const f of t.fields){
              const x=v[f.k];
              if(f.type==='select'){if(!f.opts.some(o=>o[0]===x))throw Error('Invalid selection');}
              else if(f.type==='date'){if(!strictDate(x))throw Error('Invalid calendar date');}
              else if(!Number.isFinite(x)||x<f.min||x>f.max||(f.integer&&!Number.isSafeInteger(x)))throw Error('Invalid '+f.l);
            }
            if(t.id==='mis'&&v.account==='single'&&v.amt>900000)throw Error('Single account maximum is ₹9,00,000');
            if(t.id==='retirement'&&v.retAge<=v.age)throw Error('Retirement age must exceed current age');
            if(['salary','in-hand-salary'].includes(t.id)&&v.bonus>v.ctc)throw Error('Bonus cannot exceed entered annual pay');
            if(t.id==='part-payment'&&v.part>v.p)throw Error('Part payment exceeds loan balance');
            if(t.id==='loan-balance'&&v.paid>Math.round(v.yrs*12))throw Error('Paid months exceed tenure');
            if(t.id==='nsc'&&v.yrs!==5)throw Error('NSC standard term is five years');
            if(t.id==='percentage'&&v.y===0)throw Error('Base value must not be zero');
            // zero denominators and undefined ratios must not silently become a zero result.
            if(t.id==='increment'&&v.old===0)throw Error('Previous salary must be positive');
            const r=raw(v);
            if(!r||r.mainVal===undefined||/NaN|Infinity/.test(String(r.mainVal)))throw Error('Result out of range');
            if(t.id==='gst'&&v.mode==='rem'){r.mainLbl='Base Price (Excl. GST)';r.mainVal=inr(v.amt/(1+v.rate/100));}
            if(t.id==='kvp'&&v.rate>0){r.stats[0][1]=(Math.log(2)/Math.log1p(v.rate/100)*12).toFixed(1)+' months (estimate)';}
            if(t.id==='credit-score'){r.mainLbl='Illustrative Credit Health Score';r.stats=[];}
            if(t.id==='business-profit'&&v.rev===0)r.stats=r.stats.filter(x=>x[0]!=='Net Margin %');
            if(t.id==='stock-returns'&&v.qty===0)r.stats=r.stats.filter(x=>x[0]!=='Net Return %');
            if(r.bar&&r.bar.slice(0,2).some(x=>!Number.isFinite(x)||x<0))delete r.bar;
            let notes=i18n.notes(t);
            if(t.id==='loan-tenure'&&r.mainVal==='Increase EMI')notes=['Payment does not repay the balance within 120 years; increase the payment or review the loan terms.','भुगतान से 120 वर्षों में शेष ऋण नहीं चुकता; किस्त बढ़ाएँ या ऋण की शर्तें जाँचें।'];
            r.note=lang==='hi'?notes[1]:notes[0];
            if(lang==='hi'){
              r.mainLbl=i18n.label(r.mainLbl);r.mainVal=i18n.resultText(r.mainVal);
              r.stats=(r.stats||[]).map(([a,b])=>[i18n.label(a),i18n.resultText(b)]);
              if(r.bar){r.bar[2]=i18n.label(r.bar[2]);r.bar[3]=i18n.label(r.bar[3]);}
            }
            return r;
          }catch(e){return invalid(lang,e.message);}
        };
      })(tool,tool.calc);
    }
    return {cats:CATS,tools:TOOLS,rootPaths};
});
