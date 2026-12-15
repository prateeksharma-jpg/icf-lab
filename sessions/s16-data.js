/* Session 16: real-world decisions. An MBA education loan seen from the student's side: a "borrowing" project,
   whose IRR is its cost and whose NPV rises with the discount rate. (Staged drug development moved to Session 17,
   where NPV under uncertainty is taught.)
   Figures compiled from public sources on 9 Dec 2026; assumptions are flagged. Verify before any real use. */
(function () {
  'use strict';
  const { h, F, slider, seg, lineChart } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const M = (x, d = 1) => (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const L = x => (x < -1e-9 ? '−₹' : '₹') + F.n(Math.abs(x), 2) + ' lakh';
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const npvOf = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  function irrOf(cf) { let lo = -0.5, hi = 1; const f = r => npvOf(cf, r); if (f(lo) * f(hi) > 0) return NaN; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? (hi = m) : (lo = m); } return (lo + hi) / 2; }
  const SRC = {
    fee: 'https://mba.iimu.ac.in/mba-2026-28-batch-fee-structure-regular-and-international/',
    sch: 'https://sbi.bank.in/web/personal-banking/loans/education-loans/scholar-loan-scheme',
    rates: 'https://sbi.bank.in/web/interest-rates/interest-rates/loan-schemes-interest-rates/education-loan-scheme',
    list: 'https://sbi.bank.in/documents/16012/76857/130524-Updated+264+Scholar+Institutes.pdf/81f0d421-394e-6e0b-e278-51e2b36ebbb7?t=1715600474006',
    repay: 'https://sbi.bank.in/web/student-platform/repayment',
    fd: 'https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits',
    rbi: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116',
    pmvl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2071134'
  };

  window.S16_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world decisions · as of 9 Dec 2026'),
      h('h2', null, 'Application: an education loan as a borrowing project'),
      h('p', { class: 'lede', html: 'For the student, an education loan is a project in which the cash comes <b>first</b> and the payments come later. It is a <b>borrowing</b> project, so the IRR rule is reversed. Every figure has its source below, and our own assumptions are marked.' })));

    /* ---------------- 1. education loan ---------------- */
    const s = { loan: 20, rate: 0.07, years: 10, mode: 'add', alt: 0.064 };
    const kpi = h('div'), tbl = h('div'), chart = h('div'), msg = h('div');
    function flows(m) {
      // t=0 loan received (simplification: the whole loan at the start); course 2 years + 1 year before repayment
      const cf = [s.loan];
      if (m === 'add') {
        const p3 = s.loan * (1 + 3 * s.rate);
        const pay = p3 * s.rate / (1 - Math.pow(1 + s.rate, -s.years));
        cf.push(0, 0, 0); for (let t = 1; t <= s.years; t++) cf.push(-pay);
        return { cf, p3, pay, i: s.rate };
      }
      const i = s.rate - 0.01, pay = s.loan * i / (1 - Math.pow(1 + i, -s.years));
      cf.push(-s.loan * s.rate, -s.loan * s.rate, -s.loan * s.rate); for (let t = 1; t <= s.years; t++) cf.push(-pay);
      return { cf, p3: s.loan, pay, i };
    }
    function drawLoan() {
      const a = flows(s.mode), b = flows(s.mode === 'add' ? 'pay' : 'add');
      const irr = irrOf(a.cf), irrB = irrOf(b.cf), npv = npvOf(a.cf, s.alt), npvB = npvOf(b.cf, s.alt);
      const totalPaid = -a.cf.slice(1).reduce((x, y) => x + y, 0);
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${L(s.loan)}</div><div class="l">received today (t=0)</div></div>
        <div class="statbox stat"><div class="v">${L(totalPaid)}</div><div class="l">paid back in all, over ${3 + s.years} years</div></div>
        <div class="statbox stat"><div class="v">${P(irr)}</div><div class="l">IRR of these cash flows = the loan's effective yearly cost</div></div>
        <div class="statbox stat"><div class="v" style="color:${npv < 0 ? 'var(--bad)' : 'var(--good)'}">${L(npv)}</div><div class="l">NPV of the loan at ${P(s.alt, 2)}, the rate the family's savings earn</div></div></div>`;
      const show = a.cf.map((c, t) => [t, c]).filter(([t]) => t <= 4 || t === a.cf.length - 1);
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Year</th>' + show.map(([t]) => `<th>${t === a.cf.length - 1 && t > 5 ? '… ' + t : t}</th>`).join('') + '</tr>' +
        `<tr><td style="text-align:left">Cash flow for the student (₹ lakh)</td>${show.map(([, c]) => `<td>${Math.abs(c) < 1e-9 ? '0' : (c < 0 ? '−' : '+') + F.n(Math.abs(c), 2)}</td>`).join('')}</tr></table></div>` +
        `<p class="muted">${s.mode === 'add' ? `Interest at ${P(s.rate, 2)} for the 2 years of the course and the year before repayment starts is added to the loan (simple interest: ${F.n(s.loan, 2)} × (1 + 3 × ${F.n(s.rate, 4)}) = ${L(a.p3)}). That amount is then repaid in ${s.years} equal yearly instalments of ${L(a.pay)}. The IRR is a little below ${P(s.rate, 2)} because the interest added in those 3 years is simple, not compounded. Compounded, the IRR would be exactly ${P(s.rate, 2)}.` : `The student pays the interest (${P(s.rate, 2)}, ${L(s.loan * s.rate)} a year) while studying and in the year before repayment. That earns a 1% lower rate (${P(a.i, 2)}) once repayment starts. Then ${s.years} equal yearly instalments of ${L(a.pay)} repay the ₹${F.n(s.loan, 0)} lakh.`}</p>`;
      msg.innerHTML = `<div class="callout ${npv < 0 ? 'bad' : 'good'}">For the student this is a <b>borrowing</b> project: money in first, payments later. Its IRR (${P(irr)}) is what the money costs, so the rule flips: borrowing is worth it if the IRR is <b>below</b> the rate the money could earn elsewhere. ${irr > s.alt ? `Here ${P(irr)} &gt; ${P(s.alt, 2)}, so the NPV at ${P(s.alt, 2)} is negative: a family that has the savings would do better to use them than to borrow at this rate (before taxes; see the sources below).` : `Here ${P(irr)} &lt; ${P(s.alt, 2)}, so the NPV is positive: borrowing is cheaper than using savings that earn ${P(s.alt, 2)}.`}</div>
        <div class="callout">The other choice, ${s.mode === 'add' ? 'paying the interest while studying (1% lower rate once repayment starts)' : 'adding the interest to the loan'}, has an IRR of ${P(irrB)} and an NPV of ${L(npvB)} at ${P(s.alt, 2)}. For borrowing, the lower IRR is the cheaper loan.</div>`;
      const pts = []; for (let i = 0; i <= 60; i++) { const r = 0.02 + i * 0.1 / 60; pts.push([r, npvOf(a.cf, r)]); }
      const ys = pts.map(p => p[1]);
      lineChart(chart, { width: 900, height: 260, aria: 'NPV of the loan at different rates', x: { min: 0.02, max: 0.12, fmt: v => P(v, 0), label: 'The rate the money could earn elsewhere' }, y: { min: Math.min(...ys, 0) * 1.1, max: Math.max(...ys, 0) * 1.1 + 0.1, fmt: v => M(v, 1) },
        series: [{ name: 'NPV', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0.02, 0], [0.12, 0]] }],
        marks: [{ x: s.alt, label: 'savings rate' }], dots: isFinite(irr) ? [{ x: irr, y: 0, color: 'var(--s1)', label: 'IRR ' + P(irr, 2), below: true }] : [],
        tipFmt: x => `<b>${P(x, 1)}</b><br>NPV ${L(npvOf(a.cf, x))}` });
    }
    host.append(h('div', { class: 'card' },
      h('p', { class: 'muted', html: 'The two-year MBA at IIM Udaipur (2026-28 batch) costs about <b>₹22.5 lakh</b> in fees, hostel and mess. IIM Udaipur is on SBI\'s top list of institutions for its <b>Scholar Loan</b>: up to ₹50 lakh without collateral, no processing fee, and up to 15 years to repay. Repayment starts a year after the course ends. Until 31 December 2026 SBI offers IIM students a special rate of <b>7.00%</b>, a floating rate linked to the RBI repo rate, which the RBI raised to <b>6.00%</b> on 4 December 2026. Change the figures below; the chart shows the loan\'s NPV <b>rising</b> with the rate, the mark of a borrowing project.' }),
      h('div', { class: 'grid g3' },
        slider('Loan amount', 5, 30, 0.5, s.loan, v => '₹' + F.n(v, 1) + ' lakh', v => { s.loan = v; drawLoan(); }),
        slider('Interest rate on the loan', 0.06, 0.10, 0.0005, s.rate, v => P(v, 2), v => { s.rate = v; drawLoan(); }),
        slider('Years of repayment', 5, 15, 1, s.years, v => v + ' years', v => { s.years = v; drawLoan(); }),
        slider('What the family\'s savings earn (fixed deposit)', 0.04, 0.10, 0.0005, s.alt, v => P(v, 2), v => { s.alt = v; drawLoan(); }),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Interest while studying')), seg([{ v: 'add', t: 'Added to the loan' }, { v: 'pay', t: 'Paid while studying (1% lower rate once repayment starts)' }], s.mode, v => { s.mode = v; drawLoan(); }))),
      kpi, msg, tbl, chart,
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>Fee</b>: ${A(SRC.fee, 'IIM Udaipur, MBA 2026-28 fee structure')}: ₹1,00,000 on accepting the offer, then six term payments of ₹3,29,955, ₹3,83,298, ₹3,79,255, ₹3,56,250, ₹3,51,250 and ₹3,51,250. The total, ₹22,51,258, is our sum; it includes a refundable ₹20,000 caution deposit. Our default loan of ₹20 lakh is an assumption.</li>
        <li><b>Loan terms</b>: ${A(SRC.sch, 'SBI Scholar Loan scheme')}: List AA institutions up to ₹50 lakh with no collateral (only a parent as co-borrower), no processing fee, up to 15 years (180 monthly instalments), repayment from 12 months after the course ends (the scheme page; SBI's repayment page says 6 months, so check with the branch); interest during the course and that year is added to the loan. IIM Udaipur is on ${A(SRC.list, 'SBI\'s List AA')} (13 May 2024). ${A(SRC.repay, 'SBI\'s repayment page')} gives a 1% lower rate for the whole repayment period to students who pay all the interest during the course and the year after it, and notes that the interest qualifies for the Section 80E tax deduction.</li>
        <li><b>Rate</b>: ${A(SRC.rates, 'SBI education-loan rates')} (effective 15 Oct 2026): a special rate of 7.00% for all IIMs and some other institutes until 31 Dec 2026; Scholar Loans otherwise 7.15% to 7.90%; all floating, linked to SBI's external benchmark rate (repo + 2.65%, shown as 8.15% with the repo at 5.50%). ${A(SRC.rbi, 'The RBI raised the repo rate to 6.00% on 4 Dec 2026')}, so SBI's loan rates may rise soon; move the slider to see the effect.</li>
        <li><b>Savings rate</b>: ${A(SRC.fd, 'SBI fixed deposits')}: 6.25% for 1–2 years, 6.40% for 2–3 years, 6.30% for 3–5 years (general public). These may also rise after the repo increase.</li>
        <li><b>Government help</b>: under ${A(SRC.pmvl, 'PM-Vidyalaxmi')} (Nov 2024), students from families earning up to ₹8 lakh a year can get a 3 percentage-point interest subsidy on loans up to ₹10 lakh during the moratorium. That would lower the IRR (the cost) of the loan; it is not included above.</li>
        <li><b>Our simplifications</b>: the whole loan is received today (in reality it is paid out term by term); interest added during the 3 years before repayment is simple interest (as in SBI's older published terms; the current pages do not say); instalments are yearly, not monthly; taxes are ignored (the 80E deduction would lower the loan's cost after tax, and tax on fixed-deposit interest would lower what savings earn). Computed by us: every instalment, IRR and NPV.</li></ul></details>` })));
    drawLoan();

    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 9 Dec 2026. They are approximate, some are our own assumptions (marked), and none of this is financial advice.'));
  };
})();
