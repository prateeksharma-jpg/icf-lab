/* Session 20: operating and financial leverage in Indian companies. Annual figures for the years to March 2017–2026
   (screener.in, consolidated, ₹ crore). s = sales; e = EBIT before other income (operating profit − depreciation);
   for the year to March 2026: pbt, i = interest, E = book equity, B = borrowings, np = net profit. Gathered 23 Dec 2026. */
(function () {
  'use strict';
  const { h, F, lineChart, slider, seg } = ICF;
  const sg = (x, d = 1) => (x < -1e-9 ? '−' : '') + F.pct(Math.abs(x), d);
  const cr = x => (x < 0 ? '−' : '') + F.big(Math.abs(x));
  const YR = ['FY17', 'FY18', 'FY19', 'FY20', 'FY21', 'FY22', 'FY23', 'FY24', 'FY25', 'FY26'];
  const CO = [
    { tk: 'BRITANNIA', n: 'Britannia', sec: 'Biscuits and dairy', cyc: false, s: [9054, 9914, 11055, 11600, 13136, 14136, 16301, 16769, 17943, 19152], e: [1159, 1359, 1570, 1658, 2311, 2000, 2605, 2867, 2863, 3177], pbt: 3289, i: 113, E: 5106, B: 1380, np: 2537,
      note: 'People buy biscuits in good years and bad. Sales grew in every year shown, even in the pandemic year FY21. Operating profit also rose over the ten years. The one clear fall was in FY22.' },
    { tk: 'DABUR', n: 'Dabur', sec: 'Personal care and foods', cyc: false, s: [7614, 7722, 8515, 8685, 9562, 10889, 11530, 12404, 12563, 13193], e: [1369, 1455, 1563, 1572, 1762, 1999, 1851, 2001, 1870, 1981], pbt: 2420, i: 145, E: 11419, B: 1287, np: 1869,
      note: 'Toothpaste, hair oil and juice are everyday purchases. Sales grew every year. Operating profit never changed by more than about 14% in a year.' },
    { tk: 'CIPLA', n: 'Cipla', sec: 'Medicines', cyc: false, s: [14394, 15156, 16362, 17132, 19160, 21763, 22753, 25774, 27548, 28163], e: [1173, 1503, 1771, 2031, 3184, 3501, 3855, 5240, 6021, 4672], pbt: 5224, i: 54, E: 34432, B: 614, np: 3862,
      note: 'Patients need medicines in every year, so sales are steady. In FY26 operating profit fell although sales rose. A steady business can still have a weak year when its margins fall.' },
    { tk: 'NTPC', n: 'NTPC', sec: 'Power generation', cyc: false, s: [82042, 88083, 100287, 109464, 111531, 132669, 176207, 178525, 188138, 187385], e: [15588, 15025, 14041, 21230, 21594, 26574, 32804, 35265, 36954, 35809], pbt: 24669, i: 13801, E: 203176, B: 271005, np: 27546,
      note: 'Electricity is used in good years and bad. NTPC\'s tariffs are also set by a regulator. So its sales are steady. Operating profit has moved more, with a jump in FY20. NTPC carries a lot of debt. Its borrowings are larger than its equity, and its DFL is the highest among the profitable companies in the table.' },
    { tk: 'MARUTI', n: 'Maruti Suzuki', sec: 'Cars', cyc: true, s: [68085, 79809, 86068, 75660, 70372, 88330, 118410, 141858, 152913, 183316], e: [7817, 9358, 8035, 3827, 2377, 2963, 8276, 13370, 14616, 14788], pbt: 19118, i: 239, E: 107156, B: 102, np: 14680,
      note: 'A new car can be postponed. In FY20 sales fell by 12% and operating profit fell by 52%. In FY21 both fell again. Maruti has almost no debt, so its DFL is close to 1. Its operating risk is not multiplied by financing risk.' },
    { tk: 'ULTRACEMCO', n: 'UltraTech', sec: 'Cement', cyc: true, s: [25375, 30979, 41462, 42430, 44726, 52599, 63240, 70908, 75955, 88512], e: [3864, 4297, 4896, 6523, 8868, 8799, 7732, 9834, 8532, 12360], pbt: 10927, i: 1872, E: 76624, B: 23755, np: 8188,
      note: 'Cement follows construction. UltraTech also grew by buying other cement firms, so sales rose every year. Operating profit did not. It fell a little in FY22 and by more than 12% in both FY23 and FY25. It rose by 45% in FY26 on a 17% rise in sales.' },
    { tk: 'TATASTEEL', n: 'Tata Steel', sec: 'Steel', cyc: true, s: [112299, 123249, 157669, 139817, 156477, 243959, 243353, 229171, 218543, 232140], e: [7471, 15691, 21976, 9022, 21270, 54389, 22965, 12366, 14877, 22397], pbt: 15969, i: 7167, E: 102167, B: 92382, np: 10886,
      note: 'Steel prices rise and fall with the world economy. In FY22 sales rose by 56% and operating profit by 156%. In FY23 sales hardly moved, but costs rose and operating profit dropped by 58%. Tata Steel also has a lot of debt.' },
    { tk: 'INDHOTEL', n: 'Indian Hotels (Taj)', sec: 'Hotels', cyc: true, s: [4021, 4104, 4512, 4463, 1575, 3056, 5810, 6769, 8335, 9689], e: [311, 370, 502, 564, -772, -1, 1389, 1706, 2251, 2591], pbt: 2926, i: 221, E: 13052, B: 2837, np: 2247,
      note: 'Hotels have high fixed costs: buildings, staff and upkeep. In the pandemic year FY21 sales fell by 65% and an operating profit of ₹564 crore became a loss of ₹772 crore. When guests returned, profit rose much faster than sales.' },
    { tk: 'INDIGO', n: 'IndiGo', sec: 'Airline', cyc: true, s: [18580, 23021, 28497, 35756, 14641, 25931, 54446, 68904, 80803, 84962], e: [1762, 2593, -909, 116, -4685, -4494, 1428, 9930, 9422, 1229], pbt: -1960, i: 5944, E: 6971, B: 77749, np: -2394,
      note: 'An airline pays for aircraft and crew even when seats are empty. Travel is also cyclical. Almost all of IndiGo\'s borrowings are leases, mainly of aircraft. Company accounts record long leases as borrowings. In FY26 sales rose by 5%, but costs rose much faster. EBIT was smaller than interest, so IndiGo made a loss before tax. Its equity is small after the losses of FY20 to FY23, so its debt ÷ equity is very high.' }];
  CO.forEach(c => {
    c.g = c.s.slice(1).map((x, i) => x / c.s[i] - 1); c.gmin = Math.min(...c.g); c.gmax = Math.max(...c.g); c.ymin = YR[c.g.indexOf(c.gmin) + 1];
    c.ebit = c.pbt + c.i; c.dfl = c.pbt > 0 ? c.ebit / c.pbt : null; c.de = c.B / c.E;
  });
  const url = c => `https://www.screener.in/company/${c.tk}/consolidated/`;

  window.S20_REAL = function (host) {
    host.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Real-world leverage'),
      h('h2', null, 'Operating and financial leverage in Indian companies'),
      h('p', { class: 'lede', html: 'The notes divide industries into <b>non-cyclical</b> and <b>cyclical</b>. This section shows nine Indian companies. First compare how steady their sales and operating profits are. Then compare how much financing risk each one adds with debt. All figures are for years to 31 March, in ₹ crore.' })));

    /* ---- sales and operating profit ---- */
    let cur = 'INDHOTEL'; const chart = h('div'), info = h('div', { class: 'callout' }), tb = h('div', { class: 'tblwrap' });
    function draw() {
      const c = CO.find(x => x.tk === cur), S = c.s.map((v, i) => [i, v / c.s[0] * 100]), E = c.e.map((v, i) => [i, v / c.e[0] * 100]);
      const all = S.concat(E).map(p => p[1]), lo = Math.min(0, ...all), hi = Math.max(...all);
      lineChart(chart, { height: 320, aria: c.n + ': sales and operating profit, FY17 = 100', x: { min: 0, max: 9, fmt: v => Number.isInteger(v) ? YR[v] : '', label: 'Year to March' }, y: { min: lo * 1.08, max: hi * 1.08, fmt: v => cr(Math.round(v)) },
        series: [{ name: 'Sales', color: 'var(--s1)', data: S, width: 3, label: false }, { name: 'Operating profit', color: 'var(--s2)', data: E, width: 3, label: false }],
        tipFmt: x => `<b>${YR[x]}</b><br>Sales: ₹${cr(c.s[x])} crore<br>Operating profit: ₹${cr(c.e[x])} crore` });
      info.innerHTML = `<b>${c.n} (${c.sec.toLowerCase()}, ${c.cyc ? 'cyclical' : 'non-cyclical'}).</b> ${c.note}`;
      tb.innerHTML = '<table class="tbl"><tr><th>₹ crore</th>' + YR.map(y => `<th>${y}</th>`).join('') + '</tr><tr><td>Sales</td>' + c.s.map(v => `<td>${cr(v)}</td>`).join('') + '</tr><tr><td>Operating profit</td>' + c.e.map(v => `<td${v < 0 ? ' style="color:var(--bad)"' : ''}>${cr(v)}</td>`).join('') + '</tr></table>';
    }
    host.append(h('div', { class: 'card' }, h('h3', null, 'Sales and operating profit over ten years (FY17 = 100)'),
      seg(CO.map(c => ({ v: c.tk, t: c.n.replace(' Suzuki', '').replace(' (Taj)', '') })), cur, v => { cur = v; draw(); }), chart,
      h('p', { class: 'muted', html: '<span style="color:var(--s1);font-weight:700">━ sales</span> · <span style="color:var(--s2);font-weight:700">━ operating profit</span> (EBIT before other income). Both lines start at 100 in FY17, so you can compare how far each one moves.' }), info, tb,
      h('div', { class: 'callout warn', html: '<b>Do not read a DOL from these lines.</b> DOL assumes that prices and the cost structure stay the same and only the quantity sold changes. In real life prices, wages and raw-material costs change every year. Companies also do not publish the split between fixed and variable costs. The lines show the direction of operating leverage. They do not measure it.' })));
    draw();

    /* ---- DFL ---- */
    let drop = 0.10; const tbl = h('div', { class: 'tblwrap' });
    function table() {
      const line = c => `<tr><td style="text-align:left"><b>${c.n}</b><br><span class="muted">${c.sec}</span></td><td>${sg(c.gmin)} (${c.ymin})</td><td>${cr(c.ebit)}</td><td>${cr(c.i)}</td><td>${F.n(c.de, 2)}</td><td><b>${c.dfl ? F.n(c.dfl, 2) : 'not meaningful'}</b></td><td style="color:var(--bad)">${c.dfl ? '−' + F.pct(drop * c.dfl, 1) : 'loss'}</td></tr>`;
      const head = t => `<tr class="hl"><td colspan="7" style="text-align:left">${t}</td></tr>`;
      tbl.innerHTML = `<table class="tbl"><tr><th>Company</th><th>Weakest sales growth, FY18–26</th><th>EBIT, FY26</th><th>Interest, FY26</th><th>Debt ÷ equity</th><th>DFL</th><th>Change in EPS if EBIT falls ${F.pct(drop, 0)}</th></tr>` + head('Non-cyclical') + CO.filter(c => !c.cyc).map(line).join('') + head('Cyclical') + CO.filter(c => c.cyc).map(line).join('') + '</table>';
    }
    host.append(h('div', { class: 'card' }, h('h3', null, 'Financing risk: DFL in the year to March 2026'),
      h('div', { style: { maxWidth: '420px' } }, slider('Fall in EBIT', 0.05, 0.30, 0.01, drop, v => F.pct(v, 0), v => { drop = v; table(); })), tbl,
      h('p', { class: 'muted', html: 'DFL = EBIT ÷ (EBIT − interest). The last column is DFL × the fall in EBIT. It assumes that interest, the tax rate and the number of shares do not change. EBIT here includes other income, such as income from investments. So it is higher than the operating profit in the chart above.' }),
      h('div', { class: 'grid g2' },
        h('div', { class: 'callout', html: '<b>Steadiness of sales and the use of debt.</b> Maruti\'s sales move with the economy, and it adds almost no financing risk. NTPC\'s sales are steady, so it can carry more debt. A firm with cyclical sales and a lot of debt, such as Tata Steel, is exposed to both.' }),
        h('div', { class: 'callout warn', html: '<b>IndiGo: when DFL cannot be used.</b> Its FY26 EBIT was ₹3,984 crore and its interest was ₹5,944 crore. EBIT − interest is negative, so the DFL formula gives a number with no useful meaning. The simple reading is enough: EBIT did not cover the interest.' }))));
    table();

    /* ---- ROI vs r ---- */
    const two = ['TATASTEEL', 'ULTRACEMCO'].map(k => CO.find(c => c.tk === k)).map(c => { const roi = c.ebit / (c.E + c.B), r = c.i / c.B, t = 1 - c.np / c.pbt; return { c, roi, r, t, roe: (roi + (roi - r) * c.de) * (1 - t), no: roi * (1 - t) }; });
    host.append(h('div', { class: 'card' }, h('h3', null, 'Effect of debt on ROE: two companies, year to March 2026'),
      h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th>Step</th>' + two.map(x => `<th>${x.c.n}</th>`).join('') + '</tr>' +
        [['ROI = EBIT ÷ (equity + borrowings)', x => sg(x.roi)], ['Interest rate r = interest ÷ borrowings', x => sg(x.r)], ['ROI − r', x => F.pp(x.roi - x.r, 1) + ' points'], ['D/E', x => F.n(x.c.de, 2)], ['Tax rate', x => sg(x.t)], ['<b>ROE from the formula</b>', x => `<b>${sg(x.roe)}</b>`], ['ROE with the same ROI and no debt = ROI × (1 − t)', x => sg(x.no)]].map(([a, f]) => `<tr><td style="text-align:left">${a}</td>` + two.map(x => `<td>${f(x)}</td>`).join('') + '</tr>').join('') + '</table>' }),
      h('p', { html: `In both companies ROI was above the interest rate, so debt raised ROE. The gain was larger for Tata Steel because its D/E was larger. The same D/E would lower its ROE in a year when ROI falls below ${sg(two[0].r)}. This is a real risk for a steel company.` })));

    host.append(h('div', { class: 'card', html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
      <li><b>Source</b>: screener.in consolidated annual accounts, read on 23 Dec 2026: ${CO.map(c => `<a href="${url(c)}" target="_blank" rel="noopener">${c.n}</a>`).join(', ')}. FY26 is the year to 31 March 2026.</li>
      <li><b>Operating profit</b> in the chart = screener's "Operating Profit" − depreciation. This is EBIT without other income.</li>
      <li><b>EBIT</b> in the tables = profit before tax + interest, so it includes other income. This matters most for IndiGo (₹2,755 crore of other income in FY26) and Maruti (₹4,569 crore).</li>
      <li><b>Interest</b> is screener's "Interest" line (finance costs). <b>Borrowings</b> are at 31 March 2026. Both include leases. This matters for airlines and hotels. Interest is for the whole year and borrowings are for one day, so do not divide one by the other for a firm with very little debt, such as Maruti.</li>
      <li><b>Interest rate</b> in the last table = the year's interest ÷ year-end borrowings. It is an average for the year and only approximate, because borrowings change during the year.</li>
      <li><b>Tax rate</b> in the last table = 1 − net profit ÷ profit before tax. Net profit includes the share of outside owners of subsidiaries.</li>
      <li><b>NTPC</b>: its FY26 tax line is a credit, so its net profit is higher than its profit before tax. DFL uses profit before tax and is not affected by the tax line.</li>
      <li><b>Growth by purchase</b>: some sales growth comes from buying other companies (UltraTech, for example), not from selling more of the old products.</li></ul></details>` }));
    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 23 Dec 2026. They are approximate, and none of this is investment advice.'));
  };
})();
