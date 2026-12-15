/* Session 17: real-world working capital. (1) Indian examples (slide 250): the operating and cash conversion cycles of
   seven listed companies for the year to 31 March 2026, computed by us with the class formulas. (2) Apple's cycle over time.
   (3) Staged drug development: expected values with published success rates by clinical phase (moved from Session 16).
   Figures compiled from public sources on 15 Dec 2026. Verify before any real use. */
(function () {
  'use strict';
  const { h, F, lineChart, slider } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const M = (x, d = 1) => (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const SRC = {
    bio: 'https://go.bio.org/rs/490-EHZ-999/images/ClinicalDevelopmentSuccessRates2011_2020.pdf',
    bioPage: 'https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020',
    citeline: 'https://insights.citeline.com/IV154612/Why-Are-Clinical-Development-Success-Rates-Falling/',
    aspe: 'https://aspe.hhs.gov/reports/examination-clinical-trial-costs-barriers-drug-development'
  };
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const dd = (x, d = 1) => (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const scr = t => `https://www.screener.in/company/${t}/consolidated/`;
  const sa = t => `https://stockanalysis.com/quote/nse/${t}/financials/income-statement/`;

  // ₹ crore, consolidated, year to 31 Mar 2026. Balance-sheet items at 31 Mar 2025 and 31 Mar 2026 (screener.in);
  // revenue (screener.in); cost of goods sold = cost of materials + purchases of stock-in-trade + change in inventories (stockanalysis.com).
  const CO = [
    { tk: 'DMART', n: 'Avenue Supermarts (DMart)', sec: 'Supermarkets', rev: 68821, cogs: 58724.3, inv: [5044, 5901], ar: [154, 149], ap: [1071, 1338],
      note: 'DMart sells for cash or card in its own stores, so customers owe it almost nothing (DSO under one day). It also pays its suppliers fast, in about a week. DMart is widely reported to pay vendors early in return for lower buying prices: it gives up supplier credit to cut its costs. Its cycle is therefore positive, unlike Walmart\'s.' },
    { tk: 'TRENT', n: 'Trent (Westside, Zudio)', sec: 'Fashion retail', rev: 20074, cogs: 11566.5, inv: [2045, 2289], ar: [63, 51], ap: [928, 1211],
      note: 'Trent also sells for cash in its own stores (DSO about one day). Clothes stay on the shelves for about two months, and it pays suppliers in about a month, so its own money is tied up for about five weeks.' },
    { tk: 'MARUTI', n: 'Maruti Suzuki', sec: 'Cars', rev: 183316, cogs: 134083, inv: [6913, 11321], ar: [6540, 5342], ap: [16922, 22134],
      note: 'Cars leave the factory quickly, and dealers in India normally pay for cars before or soon after they are dispatched, so DSO is short. Maruti pays its parts suppliers in about 50 days. Its suppliers fund the cycle: the CCC is negative, like Amazon\'s.' },
    { tk: 'HEROMOTOCO', n: 'Hero MotoCorp', sec: 'Two-wheelers', rev: 47411, cogs: 31899.2, inv: [2013, 2650], ar: [3381, 2340], ap: [5700, 7676],
      note: 'The same pattern as Maruti: fast-moving stock, dealers who pay within about three weeks, and about 75 days of credit from parts suppliers. The cycle is negative.' },
    { tk: 'HINDUNILVR', n: 'Hindustan Unilever', sec: 'Consumer goods', rev: 64468, cogs: 31858, inv: [4415, 4789], ar: [3819, 3379], ap: [11315, 13325],
      note: 'HUL is the best-known Indian example of negative working capital. One caution: its trade payables also include bills for advertising and other services, while purchases here count only goods, so the DPO of about 140 days overstates how long it takes to pay for goods. Even if all its running costs, wages included, were counted as purchases, the DPO would be about 90 days and the CCC would still be negative (about −17 days).' },
    { tk: 'ASIANPAINT', n: 'Asian Paints', sec: 'Paints', rev: 35584, cogs: 20174.9, inv: [6719, 5744], ar: [4314, 4462], ap: [3848, 3863],
      note: 'Asian Paints sells through tens of thousands of paint dealers and gives them credit (DSO about 45 days). It keeps a wide range of colours and pack sizes in stock across the country. Its cycle is close to three months. Its cost of goods sold here counts only materials; a full cost of production would be larger, so the true DIO is somewhat lower than shown.' },
    { tk: 'TITAN', n: 'Titan Company', sec: 'Jewellery and watches', rev: 87584, cogs: 70357, inv: [28184, 42743], ar: [1068, 916], ap: [1963, 2864],
      note: 'Jewellery stores must display a large stock of gold, so inventory lasts about six months. Customers pay at the counter (DSO about four days). Titan buys much of its gold through "gold on loan" (gold metal loans) from banks, which is shown as borrowing, not as trade payables, so its DPO is low. Inventory also rose sharply in the year as gold prices rose.' }
  ];
  CO.forEach(c => {
    const aI = (c.inv[0] + c.inv[1]) / 2, aR = (c.ar[0] + c.ar[1]) / 2, aP = (c.ap[0] + c.ap[1]) / 2;
    c.pur = c.cogs + c.inv[1] - c.inv[0];
    c.dio = aI / (c.cogs / 365); c.dso = aR / (c.rev / 365); c.dpo = aP / (c.pur / 365);
    c.oc = c.dio + c.dso; c.ccc = c.oc - c.dpo; c.aI = aI; c.aR = aR; c.aP = aP;
  });

  // Apple, US$ million, fiscal years ending in late September (stockanalysis.com). FY2015 from the class slide (Forbes estimate).
  const AAPL = { rev: { 23: 383285, 24: 391035, 25: 416161, 26: 478834 }, cogs: { 23: 214137, 24: 210352, 25: 220960, 26: 245232 },
    ar: { 22: 28184, 23: 29508, 24: 33410, 25: 39777, 26: 43817 }, inv: { 22: 4946, 23: 6331, 24: 7286, 25: 5718, 26: 14541 }, ap: { 22: 64115, 23: 62611, 24: 68960, 25: 69860, 26: 82252 } };
  const APL = [{ y: 2015, dso: 26.8, dio: 5.8, dpo: 85.6, ccc: -53.0, src: 'slide' }];
  [23, 24, 25, 26].forEach(y => {
    const dso = (AAPL.ar[y] + AAPL.ar[y - 1]) / 2 / (AAPL.rev[y] / 365), dio = (AAPL.inv[y] + AAPL.inv[y - 1]) / 2 / (AAPL.cogs[y] / 365);
    const pur = AAPL.cogs[y] + AAPL.inv[y] - AAPL.inv[y - 1], dpo = (AAPL.ap[y] + AAPL.ap[y - 1]) / 2 / (pur / 365);
    APL.push({ y: 2000 + y, dso, dio, dpo, ccc: dso + dio - dpo, src: 'us' });
  });

  window.S17_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world working capital · as of 15 Dec 2026'),
      h('h2', null, 'The cash conversion cycle of Indian companies'),
      h('p', { class: 'lede', html: 'Slide 250 asks for Indian examples. Below are seven well-known listed companies, for the year to 31 March 2026. We computed every number with the class formulas: average balances over the year, inventory against cost of goods sold, receivables against revenue, payables against purchases. The bars show the operating cycle (DIO + DSO) to the right and the supplier credit (DPO) to the left; the dot is the cash conversion cycle.' })));

    // ---- diverging bar chart ----
    const list = CO.slice().sort((a, b) => a.ccc - b.ccc);
    const detail = h('div');
    const W = 900, rowH = 46, top = 48, left = 190, right = 95;
    const mn = -Math.max(...CO.map(c => c.dpo)) * 1.05, mx = Math.max(...CO.map(c => c.oc)) * 1.05;
    const X = v => left + (v - mn) / (mx - mn) * (W - left - right);
    let svg = `<svg viewBox="0 0 ${W} ${top + rowH * list.length + 30}" role="img" aria-label="Operating cycle, payables period and cash conversion cycle of seven Indian companies" style="width:100%;height:auto">`;
    for (let t = -150; t <= mx; t += 50) if (t >= mn) svg += `<line x1="${X(t)}" y1="${top - 8}" x2="${X(t)}" y2="${top + rowH * list.length}" stroke="var(--border)" stroke-width="1"/><text x="${X(t)}" y="${top + rowH * list.length + 18}" text-anchor="middle" font-size="11" fill="var(--text-2)">${t}</text>`;
    svg += `<line x1="${X(0)}" y1="${top - 8}" x2="${X(0)}" y2="${top + rowH * list.length}" stroke="var(--text)" stroke-width="1.5"/>
      <text x="${X(0) - 6}" y="${top - 22}" text-anchor="end" font-size="12" font-weight="700" fill="var(--s2)">← DPO: days of supplier credit</text>
      <text x="${X(0) + 6}" y="${top - 22}" font-size="12" font-weight="700" fill="var(--s1)">DIO + DSO: operating cycle →</text>`;
    list.forEach((c, i) => {
      const y = top + i * rowH + 8;
      svg += `<g style="cursor:pointer" data-tk="${c.tk}"><rect x="0" y="${y - 6}" width="${W}" height="${rowH - 4}" fill="transparent"/>
        <text x="${left - 10}" y="${y + 17}" text-anchor="end" font-size="13" font-weight="700" fill="var(--text)">${c.n.replace(/ \(.*\)/, '')}</text>
        <rect x="${X(-c.dpo)}" y="${y + 4}" width="${X(0) - X(-c.dpo)}" height="20" fill="var(--s2)" opacity=".8"><title>DPO ${dd(c.dpo)} days</title></rect>
        <rect x="${X(0)}" y="${y + 4}" width="${X(c.dio) - X(0)}" height="20" fill="var(--s1)"><title>DIO ${dd(c.dio)} days</title></rect>
        <rect x="${X(c.dio)}" y="${y + 4}" width="${X(c.oc) - X(c.dio)}" height="20" fill="var(--s3)"><title>DSO ${dd(c.dso)} days</title></rect>
        <circle cx="${X(c.ccc)}" cy="${y + 14}" r="7" fill="var(--text)" stroke="var(--surface)" stroke-width="2"><title>CCC ${dd(c.ccc)} days</title></circle>
        <text x="${Math.max(X(c.oc), X(c.ccc)) + 12}" y="${y + 19}" font-size="12" font-weight="700" fill="var(--text)">CCC ${dd(c.ccc, 0)}</text></g>`;
    });
    svg += '</svg>';
    const chartBox = h('div', { html: svg });
    const legend = h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '14px', fontSize: '.8rem' }, html: '<span><span style="display:inline-block;width:10px;height:10px;background:var(--s1)"></span> DIO (inventory)</span><span><span style="display:inline-block;width:10px;height:10px;background:var(--s3)"></span> DSO (receivables)</span><span><span style="display:inline-block;width:10px;height:10px;background:var(--s2)"></span> DPO (payables)</span><span>● cash conversion cycle = DIO + DSO − DPO</span><span class="faint">Click a company for its working.</span>' });
    const table = h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th style="text-align:left">Company</th><th style="text-align:left">Business</th><th>DIO</th><th>DSO</th><th>DPO</th><th>Operating cycle</th><th>CCC</th><th>Inventory turnover</th></tr>' +
      list.map(c => `<tr><td style="text-align:left"><a href="#" data-tk="${c.tk}">${c.n}</a></td><td style="text-align:left">${c.sec}</td><td>${dd(c.dio)}</td><td>${dd(c.dso)}</td><td>${dd(c.dpo)}</td><td>${dd(c.oc)}</td><td><b>${dd(c.ccc)}</b></td><td>${F.n(365 / c.dio, 2)}</td></tr>`).join('') + '</table>' });
    function show(tk) {
      const c = CO.find(x => x.tk === tk);
      detail.innerHTML = `<div class="callout"><b>${c.n}</b> (₹ crore, year to 31 Mar 2026)
        <div class="formula">Average inventory = (${F.big(c.inv[0])} + ${F.big(c.inv[1])}) ÷ 2 = ${F.big(c.aI, 1)}; COGS per day = ${F.big(c.cogs, 1)} ÷ 365 = ${F.n(c.cogs / 365, 2)}<br>
        DIO = ${F.big(c.aI, 1)} ÷ ${F.n(c.cogs / 365, 2)} = <b>${dd(c.dio)} days</b><br>
        Average receivables = (${F.big(c.ar[0])} + ${F.big(c.ar[1])}) ÷ 2 = ${F.big(c.aR, 1)}; revenue per day = ${F.big(c.rev)} ÷ 365 = ${F.n(c.rev / 365, 2)}<br>
        DSO = ${F.big(c.aR, 1)} ÷ ${F.n(c.rev / 365, 2)} = <b>${dd(c.dso)} days</b><br>
        Purchases = COGS + ending inventory − beginning inventory = ${F.big(c.cogs, 1)} + ${F.big(c.inv[1])} − ${F.big(c.inv[0])} = ${F.big(c.pur, 1)}<br>
        Average payables = (${F.big(c.ap[0])} + ${F.big(c.ap[1])}) ÷ 2 = ${F.big(c.aP, 1)}; purchases per day = ${F.big(c.pur, 1)} ÷ 365 = ${F.n(c.pur / 365, 2)}<br>
        DPO = ${F.big(c.aP, 1)} ÷ ${F.n(c.pur / 365, 2)} = <b>${dd(c.dpo)} days</b><br>
        CCC = DIO + DSO − DPO = ${dd(c.dio)} + ${dd(c.dso)} − ${dd(c.dpo)} = <b>${dd(c.ccc)} days</b></div>
        ${c.note} <span class="faint">Sources: ${A(scr(c.tk), 'screener.in')} (balance sheet and revenue) · ${A(sa(c.tk), 'stockanalysis.com')} (cost of goods sold).</span></div>`;
    }
    const card = h('div', { class: 'card' }, h('h3', null, '1 · Seven Indian companies, year to 31 March 2026 (days)'), chartBox, legend, detail, table,
      h('div', { class: 'callout', html: 'What the ranking shows. Firms that sell quickly and get long credit from suppliers (Maruti, Hero MotoCorp, HUL) have <b>negative</b> cycles: their suppliers fund their stock, as for Amazon and Apple in class. Retailers that sell for cash (DMart, Trent) have almost no receivables, so their cycle is roughly their stock period less the supplier credit. Firms that must hold a lot of stock (Titan\'s gold) or give credit to dealers (Asian Paints) have long cycles and much more capital tied up.' }),
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>Balance sheet and revenue</b>: screener.in, consolidated accounts, year to 31 March 2026: inventories, trade receivables and trade payables at 31 March 2025 and 31 March 2026 (from the "Other assets" and "Other liabilities" breakdowns), and sales for the year. Company pages: ${CO.map(c => A(scr(c.tk), c.n.replace(/ \(.*\)/, ''))).join(', ')}.</li>
        <li><b>Cost of goods sold</b>: Indian companies do not report a single "cost of goods sold" line. We use "cost of revenue" from stockanalysis.com, which for these companies is the cost of materials consumed + purchases of stock-in-trade + the change in inventories (${CO.map(c => A(sa(c.tk), c.tk)).join(', ')}). It leaves out factory wages and overheads, so it is smaller than a full COGS and makes the DIO a little longer than a full COGS would.</li>
        <li><b>Method</b>: exactly the class formulas (slides 241–243), with a 365-day year and averages of the two year-end balances. Computed by us: average balances, purchases, DIO, DSO, DPO, operating cycle, CCC and inventory turnover. Websites that report "debtor days" or "inventory days" often use year-end balances or revenue for every item, so their figures differ from these.</li>
        <li><b>Caveats</b>: year-end balances can differ from the rest of the year (for example Maruti's inventory rose from ₹6,913 crore to ₹11,321 crore over the year). Trade payables include bills for services as well as goods; this matters most for HUL (see its note). Titan's gold on lease is in borrowings, not payables. Data as of 15 Dec 2026.</li></ul></details>` }));
    host.append(card);
    show(list[0].tk);
    card.querySelectorAll('[data-tk]').forEach(e => e.addEventListener('click', ev => { ev.preventDefault(); show(e.getAttribute('data-tk')); }));

    // ---- Apple over time ----
    const ch = h('div');
    lineChart(ch, { width: 900, height: 240, aria: 'Apple cash conversion cycle over time', x: { min: 2014.5, max: 2026.5, fmt: v => String(Math.round(v)), label: 'Fiscal year (ends in September)' }, y: { min: -90, max: 0, fmt: v => v.toFixed(0) },
      series: [{ name: '', label: false, color: 'var(--s1)', width: 2, dash: '4 4', data: APL.map(a => [a.y, a.ccc]) }],
      dots: APL.map(a => ({ x: a.y, y: a.ccc, color: a.src === 'slide' ? 'var(--s2)' : 'var(--s1)', label: dd(a.ccc, 0), below: true })),
      tipFmt: x => { const a = APL.reduce((b, c) => Math.abs(c.y - x) < Math.abs(b.y - x) ? c : b); return `<b>FY${a.y}</b><br>DSO ${dd(a.dso)} · DIO ${dd(a.dio)} · DPO ${dd(a.dpo)}<br>CCC <b>${dd(a.ccc)}</b> days`; } });
    host.append(h('div', { class: 'card' },
      h('h3', null, '2 · How Apple\'s cycle has changed (slide 250)'),
      h('p', { class: 'muted', html: 'Slide 246 put Apple\'s FY2015 cycle at −53 days. We computed FY2023 to FY2026 with the class formulas from Apple\'s annual accounts. The cycle became even more negative, about −70 days, because Apple now pays its suppliers in about 110 days. In FY2026 it rose to about −62 days, because Apple\'s inventory more than doubled at the year end (from $5.7 billion to $14.5 billion).' }),
      ch,
      h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th>Fiscal year</th><th>DSO</th><th>DIO</th><th>DPO</th><th>CCC</th><th style="text-align:left">Source</th></tr>' + APL.map(a => `<tr><td>${a.y}</td><td>${dd(a.dso)}</td><td>${dd(a.dio)}</td><td>${dd(a.dpo)}</td><td><b>${dd(a.ccc)}</b></td><td style="text-align:left">${a.src === 'slide' ? 'Slide 246 (Forbes estimate)' : 'Computed by us'}</td></tr>`).join('') + '</table>' }),
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>FY2015</b>: the class slide (Forbes, 7 June 2016, "Why Is Apple's Cash Conversion Cycle Significantly Shorter Than Samsung's?"), which divides payables by COGS.</li>
        <li><b>FY2023–FY2026</b>: ${A('https://stockanalysis.com/stocks/aapl/financials/', 'stockanalysis.com, Apple financials')} (revenue, cost of revenue, trade accounts receivable, inventory and accounts payable at each fiscal year end, September 2022 to September 2026). Computed by us with averages of the two year-end balances and the purchases formula; with COGS in place of purchases the FY2026 cycle would be about −66 days. Apple's "vendor non-trade receivables" (amounts owed by its contract manufacturers) are left out of receivables, as in the slide.</li></ul></details>` })));

    /* ---------------- staged investment under uncertainty: a new medicine (moved from Session 16) ---------------- */
    const ST = [['Phase I', 0.520, 2.3], ['Phase II', 0.289, 3.6], ['Phase III', 0.578, 3.3], ['Approval review', 0.906, 1.3]];
    const d = { cost: [4, 13, 20, 2], V: 500, r: 0.10 };
    const dOut = h('div'), dCh = h('div');
    function drawDrug() {
      // stage k starts at time T[k]; its cost is paid then; it succeeds with probability p_k; the value V arrives at approval
      const T = [0]; ST.forEach((x, k) => T.push(T[k] + x[2]));
      let reach = 1, ePV = 0, eCost = 0; const rows = [];
      ST.forEach((x, k) => {
        const pv = d.cost[k] / Math.pow(1 + d.r, T[k]);
        rows.push([x[0], P(reach, 1), F.n(d.cost[k], 0), F.n(T[k], 1), F.n(reach * pv, 2)]);
        ePV += reach * pv; eCost += reach * d.cost[k]; reach *= x[1];
      });
      const pvV = reach * d.V / Math.pow(1 + d.r, T[4]);
      const npv = pvV - ePV, allIn = pvV - ST.reduce((a, x, k) => a + d.cost[k] / Math.pow(1 + d.r, T[k]), 0);
      const beV = ePV / reach * Math.pow(1 + d.r, T[4]);
      dOut.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Stage</th><th>Chance of reaching it</th><th>Cost of the stage ($ million)</th><th>Starts in year</th><th>Expected PV of the cost</th></tr>' + rows.map(r => '<tr>' + r.map((c, i) => `<td${i ? '' : ' style="text-align:left"'}>${c}</td>`).join('') + '</tr>').join('') +
        `<tr class="hl"><td style="text-align:left">Approved</td><td>${P(reach, 1)}</td><td colspan="2">value ${F.n(d.V, 0)} in year ${F.n(T[4], 1)}</td><td>${F.n(pvV, 2)}</td></tr></table></div>` +
        `<div class="statrow"><div class="statbox stat"><div class="v" style="color:${npv < 0 ? 'var(--bad)' : 'var(--good)'}">${M(npv)}</div><div class="l">expected NPV, paying for each stage only after success ($ million)</div></div>
          <div class="statbox stat"><div class="v" style="color:${allIn < 0 ? 'var(--bad)' : 'var(--good)'}">${M(allIn)}</div><div class="l">expected NPV if every stage had to be paid for whatever happens</div></div>
          <div class="statbox stat"><div class="v">${F.big(beV, 0)}</div><div class="l">value at approval needed to break even ($ million)</div></div></div>
          <div class="callout">Only ${P(reach, 1)} of drugs that start Phase I are approved. Staging means ${P(1 - ST[0][1], 0)} of projects stop after the first, cheapest stage. Expected spending on a drug that starts Phase I is $${F.n(eCost, 1)} million, against $${F.n(d.cost.reduce((a, b) => a + b, 0), 0)} million if every stage were paid for. Every approved drug also has to pay for the failures: expected spending ÷ chance of approval = $${F.big(eCost / reach, 0)} million per approved drug, before any cost of time. Real estimates are far higher, often over $1 billion, because a programme runs several studies per phase and spends on research before Phase I.</div>`;
      const pts = []; for (let i = 0; i <= 50; i++) { const V = 2000 * i / 50; pts.push([V, reach * V / Math.pow(1 + d.r, T[4]) - ePV]); }
      lineChart(dCh, { width: 900, height: 240, aria: 'Expected NPV against the value at approval', x: { min: 0, max: 2000, fmt: v => F.big(v), label: 'Value of the drug at approval ($ million)' }, y: { min: Math.min(...pts.map(p => p[1])) * 1.1, max: Math.max(...pts.map(p => p[1])) * 1.1, fmt: v => M(v, 0) },
        series: [{ name: 'NPV', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [2000, 0]] }],
        marks: [{ x: d.V, label: 'value' }], tipFmt: x => `<b>value ${F.big(x)}</b><br>expected NPV ${M(reach * x / Math.pow(1 + d.r, T[4]) - ePV)}` });
    }
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'NPV under uncertainty · real-world application'),
      h('h2', null, 'Staged investment in drug development'),
      h('p', { class: 'muted', html: 'A new drug must pass three phases of clinical trials and then a regulator\'s review. A large study of about 9,700 drug programmes (2011–2020) found that only <b>52%</b> pass Phase I, <b>28.9%</b> pass Phase II, <b>57.8%</b> pass Phase III and <b>90.6%</b> of filings are approved: <b>7.9%</b> of drugs that start Phase I reach patients, after about 10.5 years. Each stage is paid for only if the previous one succeeded, just like the class oil well. Set the value of an approved drug and the discount rate.' }),
      h('div', { class: 'grid g2' },
        slider('Value of an approved drug at approval (PV of its future profits, $ million)', 50, 2000, 10, d.V, v => '$' + F.big(v) + ' m', v => { d.V = v; drawDrug(); }),
        slider('Discount rate', 0.06, 0.16, 0.005, d.r, v => P(v, 1), v => { d.r = v; drawDrug(); })),
      dOut, dCh,
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>Success rates and times</b>: ${A(SRC.bio, 'BIO, Informa Pharma Intelligence and QLS, Clinical Development Success Rates 2011–2020')} (Feb 2021; ${A(SRC.bioPage, 'summary page')}): 12,728 phase transitions in 9,704 programmes. Phase I → II 52.0%, II → III 28.9%, III → filing 57.8%, filing → approval 90.6%; 7.9% overall. Average time: Phase I 2.3 years, Phase II 3.6, Phase III 3.3, review 1.3. A ${A(SRC.citeline, 'newer Citeline analysis (May 2024)')} puts the overall rate for 2023 lower, at 6.7%.</li>
        <li><b>Costs</b>: ${A(SRC.aspe, 'a 2014 study for the US Department of Health and Human Services')}: on average about $4 million for one Phase I study, $13 million for Phase II and $20 million for Phase III in the US (ranges $1.4–6.6m, $7–19.6m and $11.5–52.9m), plus about $2 million to file. A real programme often runs several studies per phase, and research before Phase I costs more, so real spending per drug is much higher. These are rough teaching inputs.</li>
        <li><b>Our assumptions</b>: each stage is paid for when it starts; the value at approval (the present value then of the drug's future profits) is a slider, because it differs hugely between drugs. Computed by us: all expected values, NPVs and the break-even value.</li></ul></details>` })));
    drawDrug();

    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 15 Dec 2026. They are approximate, and none of this is investment advice.'));
  };
})();
