/* Session 18: real-world receivables. (1) Eleven Indian companies for the year to 31 March 2026: collection period,
   receivables older than six months and the allowance for doubtful debts (screener.in, consolidated), with the
   class formula for what faster collection is worth. (2) The legal limit on credit taken from micro and small
   suppliers (MSMED Act, 2006, as summarised by MSME Samadhaan) and RBI's Bank Rate. Gathered 16 Dec 2026. */
(function () {
  'use strict';
  const { h, F, slider } = ICF;
  const P = (x, d = 1) => F.pct(x, d);
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const scr = t => `https://www.screener.in/company/${t}/consolidated/`;
  const SRC = {
    samadhaan: 'https://samadhaan.msme.gov.in/',
    act: 'https://samadhaan.msme.gov.in/WriteReadData/DocumentFile/MSMED2006act.pdf',
    odr: 'https://odr.msme.gov.in/',
    rbi: 'https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116'
  };

  // ₹ crore, consolidated, year to 31 Mar 2026 (screener.in). Net trade receivables at 31 Mar 2025 and 31 Mar 2026;
  // at 31 Mar 2026: receivables outstanding more than six months (gross), less than six months (gross), allowance for doubtful debts.
  const CO = [
    { tk: 'DMART', n: 'Avenue Supermarts (DMart)', sec: 'Supermarkets', sales: 68821, ar: [154, 149], o6: 0, u6: 149, prov: 0,
      note: 'Shoppers pay at the till by cash, card or UPI. DMart gives almost no credit, so it has almost nothing tied up in receivables and no bad debts.' },
    { tk: 'MARUTI', n: 'Maruti Suzuki', sec: 'Cars', sales: 183316, ar: [6540, 5342], o6: 16, u6: 5329, prov: 3,
      note: 'Dealers normally pay for cars before or soon after they leave the factory, so the collection period is short and almost nothing is lost.' },
    { tk: 'BHARTIARTL', n: 'Bharti Airtel', sec: 'Telecom', sales: 210973, ar: [7456, 7978], o6: 5707, u6: 7736, prov: 5466,
      note: 'Most mobile users pay in advance (prepaid), so the collection period is short. The receivables come from postpaid, business and other-operator bills. Old unpaid bills have mostly been written down: the allowance is large compared with receivables, but only about 2.6% of a year\'s sales.' },
    { tk: 'HINDUNILVR', n: 'Hindustan Unilever', sec: 'Consumer goods', sales: 64468, ar: [3819, 3379], o6: 339, u6: 3117, prov: 77,
      note: 'HUL sells to distributors who pay within a few weeks. Tight credit and fast-selling products keep bad debts very low.' },
    { tk: 'ULTRACEMCO', n: 'UltraTech Cement', sec: 'Cement', sales: 88512, ar: [5890, 6029], o6: 377, u6: 5904, prov: 252,
      note: 'Cement dealers get short credit, a little over three weeks on average. Margins in cement are thin, so long credit and bad debts would be costly.' },
    { tk: 'TATAPOWER', n: 'Tata Power', sec: 'Electricity', sales: 62429, ar: [5710, 4424], o6: 3380, u6: 3116, prov: 2072,
      note: 'Much of Tata Power\'s revenue comes from its own power distribution businesses, which bill households and firms every month, so the average collection period is short. But many of its old bills are owed by state electricity distribution companies, which are often slow to pay. More than half of the gross receivables are over six months old, and almost a third are provided for as doubtful.' },
    { tk: 'ASIANPAINT', n: 'Asian Paints', sec: 'Paints', sales: 35584, ar: [4314, 4462], o6: 706, u6: 4436, prov: 680,
      note: 'Asian Paints gives credit to a very large number of paint dealers. About a seventh of receivables are over six months old, and a similar share is provided for.' },
    { tk: 'VOLTAS', n: 'Voltas', sec: 'Air conditioners and projects', sales: 14244, ar: [2232, 3035], o6: 1350, u6: 2570, prov: 885,
      note: 'Besides air conditioners, Voltas builds cooling and electrical systems for large projects. Project bills are paid slowly and some are disputed: a third of receivables are over six months old, and almost a quarter are provided for.' },
    { tk: 'LT', n: 'Larsen & Toubro', sec: 'Engineering and construction', sales: 285874, ar: [53714, 60461], o6: 12760, u6: 52662, prov: 4962,
      note: 'L&T builds roads, metros, plants and factories. Customers pay in stages as work is certified, so money is tied up for more than two months on average.' },
    { tk: 'SUNPHARMA', n: 'Sun Pharmaceutical', sec: 'Medicines', sales: 58462, ar: [13046, 15510], o6: 478, u6: 15324, prov: 292,
      note: 'Sun sells medicines through large distributors, many of them abroad, on long credit. The credit is long (about three months) but safe: very few bills are old or doubtful.' },
    { tk: 'BEL', n: 'Bharat Electronics', sec: 'Defence electronics', sales: 27610, ar: [9116, 12876], o6: 3328, u6: 9548, prov: 0,
      note: 'BEL\'s main customer is the Indian armed forces. Payments are slow (almost five months on average, and a quarter of receivables are over six months old). Screener shows no allowance for doubtful debts: the company does not report expecting large losses on these bills.' }
  ];
  CO.forEach(c => {
    c.avg = (c.ar[0] + c.ar[1]) / 2; c.dso = c.avg / (c.sales / 360);
    c.gross = c.o6 + c.u6; c.oldSh = c.gross ? c.o6 / c.gross : 0; c.provSh = c.gross ? c.prov / c.gross : 0; c.provSales = c.prov / c.sales;
  });

  window.S18_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world receivables · as of 16 Dec 2026'),
      h('h2', null, 'Credit periods and bad debts of Indian companies'),
      h('p', { class: 'lede', html: 'Eleven well-known listed companies, for the year to 31 March 2026. For each one: the <b>collection period</b> (how long customers take to pay), the share of receivables <b>more than six months old</b> (slow payers), and the <b>allowance for doubtful debts</b> (bills the company does not expect to collect, a sign of defaults). The class formula then shows what collecting faster would be worth.' })));

    /* ---- chart: collection period, with old and doubtful shares ---- */
    const sorted = CO.slice().sort((a, b) => a.dso - b.dso);
    const W = 900, rowH = 40, top = 58, left = 220, mid = 560, right = 800;
    const X1 = v => left + v / 160 * (mid - 40 - left), X2 = v => mid + v / 0.6 * (right - mid);
    let svg = `<svg viewBox="0 0 ${W} ${top + rowH * sorted.length + 40}" role="img" aria-label="Collection period and old or doubtful receivables of eleven Indian companies" style="width:100%;height:auto" font-size="13">
      <text x="${left}" y="22" font-weight="700" fill="var(--s1)">Collection period (days, 360-day year)</text>
      <text x="${mid}" y="22" font-weight="700" fill="var(--text)">Share of gross receivables</text>
      <text x="${mid}" y="40" font-weight="600"><tspan fill="var(--s3)">■ over 6 months old</tspan><tspan fill="var(--text-2)"> · </tspan><tspan fill="var(--bad)">■ provided for</tspan></text>`;
    sorted.forEach((c, i) => {
      const y = top + i * rowH;
      svg += `<g class="s18row" data-tk="${c.tk}" style="cursor:pointer"><rect x="0" y="${y - 6}" width="${W}" height="${rowH}" fill="transparent"/>
        <text x="${left - 10}" y="${y + 15}" text-anchor="end" font-weight="600" fill="var(--text)">${c.n.replace(/ \(.*\)/, '')}</text>
        <rect x="${left}" y="${y + 3}" width="${Math.max(1, X1(c.dso) - left)}" height="18" rx="3" fill="var(--s1)"/>
        <text x="${X1(c.dso) + 6}" y="${y + 16}" fill="var(--text)">${F.n(c.dso, 0)}</text>
        <rect x="${mid}" y="${y + 1}" width="${Math.max(0, X2(c.oldSh) - mid)}" height="10" rx="2" fill="var(--s3)"/>
        <rect x="${mid}" y="${y + 13}" width="${Math.max(0, X2(c.provSh) - mid)}" height="10" rx="2" fill="var(--bad)"/>
        <text x="${Math.max(X2(c.oldSh), X2(c.provSh)) + 6}" y="${y + 16}" fill="var(--text-2)">${P(c.oldSh, 0)} · ${P(c.provSh, 0)}</text></g>`;
    });
    svg += `<line x1="${mid - 20}" y1="${top - 8}" x2="${mid - 20}" y2="${top + rowH * sorted.length}" stroke="var(--border)"/></svg>`;
    const detail = h('div');
    const showCo = c => {
      detail.innerHTML = `<div class="callout"><b>${c.n}</b> (${c.sec}; ₹ crore, year to 31 Mar 2026)
        <div class="formula">Average receivables = (${F.big(c.ar[0])} + ${F.big(c.ar[1])}) ÷ 2 = ${F.big(c.avg, 1)}; sales per day = ${F.big(c.sales)} ÷ 360 = ${F.n(c.sales / 360, 2)}<br>
        Collection period = ${F.big(c.avg, 1)} ÷ ${F.n(c.sales / 360, 2)} = <b>${F.n(c.dso, 1)} days</b><br>
        At 31 Mar 2026: gross receivables ${F.big(c.gross)} = ${F.big(c.o6)} over six months + ${F.big(c.u6)} under six months; allowance for doubtful debts ${F.big(c.prov)} (${P(c.provSh)} of gross, ${P(c.provSales, 2)} of a year's sales)</div>
        ${c.note} ${A(scr(c.tk), 'screener.in page')}</div>`;
    };
    const chartBox = h('div', { html: svg });
    chartBox.addEventListener('click', e => { const g = e.target.closest('.s18row'); if (g) showCo(CO.find(c => c.tk === g.dataset.tk)); });
    showCo(CO.find(c => c.tk === 'ASIANPAINT'));
    host.append(h('div', { class: 'card' }, chartBox, h('p', { class: 'muted' }, 'Click a company for its working.'), detail));

    /* ---- what faster collection is worth ---- */
    const s = { days: 10, r: 0.09 };
    const out = h('div');
    function draw() {
      const rows = sorted.map(c => { const freed = c.sales * s.days / 360; return `<tr><td style="text-align:left">${c.n}</td><td>${F.n(c.dso, 1)}</td><td>${P(c.oldSh, 0)}</td><td>${P(c.provSh, 0)}</td><td>${F.big(freed, 0)}</td><td>${F.big(freed * s.r, 0)}</td></tr>`; }).join('');
      out.innerHTML = `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Company</th><th>Collection period (days)</th><th>Receivables over 6 months</th><th>Provided for</th><th>Cash freed by collecting ${s.days} days sooner (₹ crore)</th><th>Saving a year at ${P(s.r, 1)} (₹ crore)</th></tr>${rows}</table></div>
        <div class="formula">Cash freed = sales × ${s.days} ÷ 360 &nbsp;·&nbsp; saving at the end of each year = cash freed × r &nbsp;·&nbsp; NPV of a permanent change = saving ÷ r = the cash freed</div>
        <p class="muted">The last line is the class result for a permanent change: the yearly saving lasts for ever, so its NPV is saving ÷ r, which is just the cash released. Collecting faster also has costs that this table leaves out, such as sales lost when credit is cut (slide 255) or the cost of a collections team (slide 256).</p>`;
    }
    host.append(h('div', { class: 'card' },
      h('h3', null, 'What collecting faster would be worth'),
      h('div', { class: 'grid g2' },
        slider('Collect this many days sooner', 1, 30, 1, s.days, v => v + ' days', v => { s.days = v; draw(); }),
        slider('Cost of working-capital finance (our assumption)', 0.06, 0.15, 0.0025, s.r, v => P(v, 2), v => { s.r = v; draw(); })),
      out));
    draw();

    /* ---- the 45-day rule for micro and small suppliers ---- */
    const bankRate = 0.0625, lateR = 3 * bankRate, mR = lateR / 12;
    const m = { bill: 10, months: 3 };
    const mOut = h('div');
    function drawM() {
      const intr = m.bill * (Math.pow(1 + mR, m.months) - 1);
      mOut.innerHTML = `<div class="formula">Interest rate = 3 × Bank Rate = 3 × ${P(bankRate, 2)} = ${P(lateR, 2)} a year, compounded monthly: ${P(mR, 4)} a month<br>
        Interest on a ₹${m.bill} lakh bill paid ${m.months} month${m.months > 1 ? 's' : ''} late = ${m.bill} × (${F.n(1 + mR, 6)}<sup>${m.months}</sup> − 1) = <b>₹${F.n(intr, 3)} lakh</b><br>
        Effective annual rate = (1 + ${F.n(mR, 6)})<sup>12</sup> − 1 = ${P(Math.pow(1 + mR, 12) - 1, 2)}</div>`;
    }
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'A legal limit on the credit period'),
      h('h3', null, 'Payments to micro and small suppliers: the 45-day rule'),
      h('p', { html: `India's Micro, Small and Medium Enterprises Development Act, 2006 limits how long a buyer may take to pay a <b>micro or small</b> supplier. Payment is due within <b>45 days</b> of accepting the goods or service. If the buyer pays later, it owes <b>compound interest with monthly rests at three times the Bank Rate</b> notified by RBI (Section 16). RBI's Bank Rate has been <b>6.25%</b> since 4 December 2026 (repo rate 6.00%).` }),
      h('p', { html: `So a small firm that sells on credit cannot be made to wait longer than 45 days without the law on its side. The rule protects its receivables. Small suppliers that are not paid can file a case online. As shown on the MSME Samadhaan portal on 16 Dec 2026, <b>1,22,476</b> delayed-payment cases had been filed with the state councils, involving <b>₹33,452 crore</b>.` }),
      h('div', { class: 'grid g2' },
        slider('Bill from a small supplier (₹ lakh)', 1, 50, 1, m.bill, v => '₹' + v + ' lakh', v => { m.bill = v; drawM(); }),
        slider('Months paid late, after day 45', 1, 12, 1, m.months, v => v + (v > 1 ? ' months' : ' month'), v => { m.months = v; drawM(); })),
      mOut,
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>The rule</b>: ${A(SRC.samadhaan, 'MSME Samadhaan, Delayed Payment Monitoring System (Ministry of MSME)')}, which summarises Sections 15–24 of the Act: payment within 45 days of acceptance; compound interest with monthly rests at three times the Bank Rate notified by RBI; each case to be decided by the state Micro and Small Enterprise Facilitation Council within 90 days. ${A(SRC.act, 'Text of the Act (PDF)')}. New cases are now filed on the ${A(SRC.odr, 'MSME ODR portal')}.</li>
        <li><b>Case figures</b>: the Samadhaan home page shows them without a date; we read them on 16 Dec 2026. "Amount payable" is what suppliers claim, not what the councils awarded.</li>
        <li><b>Bank Rate</b>: ${A(SRC.rbi, 'RBI Monetary Policy Statement, 4 Dec 2026')}: repo 6.00%; MSF rate and Bank Rate 6.25%.</li>
        <li><b>Simplified</b>: the Act has more detail (for example on written agreements and on medium enterprises), and the law also limits the buyer's tax deduction for late payments. We show only the 45-day limit and the interest.</li></ul></details>` })));
    drawM();

    host.append(h('div', { class: 'card', html: `<details class="srcbox"><summary>Company data: sources, method and caveats</summary><ul class="muted">
      <li><b>Source</b>: screener.in consolidated accounts for the year to 31 March 2026 (balance-sheet schedule "Trade receivables"): ${CO.map(c => A(scr(c.tk), c.n.replace(/ \(.*\)/, ''))).join(', ')}.</li>
      <li><b>Collection period</b> = average net trade receivables (31 Mar 2025 and 31 Mar 2026) ÷ (sales ÷ 360), computed by us. We use a 360-day year, as in the class examples; Session 17 used 365 days, so those figures are about 1.4% higher.</li>
      <li><b>Over six months</b> = receivables outstanding for more than six months from the due date, as a share of gross receivables (before the allowance) at 31 Mar 2026. <b>Provided for</b> = allowance for doubtful debts ÷ gross receivables.</li>
      <li><b>Caveats</b>: the allowance is the total of old doubtful bills built up over the years, not one year's default rate. Receivables include GST, while sales do not, which makes every collection period look longer than the true credit given. Year-end balances can differ from the rest of the year. The 9% finance cost in the calculator is our assumption for a large company; set your own.</li></ul></details>` }));
    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 16 Dec 2026. They are approximate, and none of this is investment or legal advice.'));
  };
})();
