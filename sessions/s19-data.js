/* Session 19: seasonal businesses in India. Quarterly sales for the eight quarters to September 2026, and stock,
   trade receivables and short-term borrowings at 31 March 2026 and 30 September 2026 (screener.in, ₹ crore).
   Consolidated figures, except Symphony (standalone, the India business). Gathered 21 Dec 2026. */
(function () {
  'use strict';
  const { h, F, seg } = ICF;
  const P = (x, d = 0) => F.pct(x, d);
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const scr = (t, cons) => `https://www.screener.in/company/${t}/${cons ? 'consolidated/' : ''}`;
  const QL = ['Oct–Dec 24', 'Jan–Mar 25', 'Apr–Jun 25', 'Jul–Sep 25', 'Oct–Dec 25', 'Jan–Mar 26', 'Apr–Jun 26', 'Jul–Sep 26'];

  const CO = [
    { tk: 'KSCL', cons: true, n: 'Kaveri Seed', sec: 'Seeds', kind: 'Seasonal sales',
      q: [174.05, 90.25, 858.53, 218.90, 210.21, 107.11, 742.50, 244.14], inv: [1210, 1222], ar: [112, 334], stb: [0, 0],
      note: 'Farmers buy seed before the kharif sowing, so the April–June quarter is the season. In the year to March 2026 it brought 62% of sales: a pattern as sharp as Toy World\'s. Stock was about the same at both dates, while receivables tripled after the season\'s sales. Kaveri had almost no borrowings at either date.' },
    { tk: 'SYMPHONY', cons: false, n: 'Symphony', sec: 'Air coolers', kind: 'Seasonal sales',
      q: [182, 368, 229, 155, 182, 199, 241, 170], inv: [97, 58], ar: [83, 4], stb: [0, 0],
      note: 'Air coolers sell before and during the summer, so sales are highest from January to June. Between March and September the summer stock was sold and paid for: stock fell from 97 to 58 and receivables from 83 to 4. Symphony had no short-term bank loans. Standalone figures (the India business), because its foreign subsidiaries have their summers at other times of the year.' },
    { tk: 'COROMANDEL', cons: true, n: 'Coromandel International', sec: 'Fertilisers', kind: 'Seasonal sales',
      q: [6935, 4988, 7042, 9654, 8779, 6004, 8165, 10294], inv: [7204, 8798], ar: [2076, 6402], stb: [787, 951],
      note: 'Fertiliser use peaks in the kharif season, so July–September is the biggest quarter and January–March the smallest. From March to September stock rose and receivables tripled, and short-term loans rose with them. Fertiliser makers also wait for subsidy payments from the government, which add to receivables.' },
    { tk: 'BALRAMCHIN', cons: true, n: 'Balrampur Chini Mills', sec: 'Sugar', kind: 'Seasonal production',
      q: [1192, 1504, 1542, 1671, 1454, 1604, 1637, 1876], inv: [3135, 713], ar: [179, 30], stb: [2261, 303],
      note: 'The mills in Uttar Pradesh crush cane from about November to April, but sugar sells through the year: quarterly sales are fairly even. On 31 March, near the end of crushing, the season\'s sugar is still in stock and financed by the bank. By 30 September most of it had been sold: stock fell by over three-quarters and short-term loans by almost nine-tenths. Its long-term loans rose over the same months; they are a separate matter and are not shown.' },
    { tk: 'TRIVENI', cons: true, n: 'Triveni Engineering', sec: 'Sugar and engineering', kind: 'Seasonal production',
      q: [1268, 1629, 1548, 1597, 1478, 1408, 1581, 1731], inv: [2994, 780], ar: [559, 339], stb: [1826, 202],
      note: 'Another Uttar Pradesh sugar maker, with the same pattern: sales are fairly even, while stock and short-term loans are high in March and low in September. Triveni also has engineering businesses, so not every rupee of its stock is sugar.' }];
  CO.forEach(c => {
    const last4 = c.q.slice(4); c.ratio = Math.max(...last4) / Math.min(...last4);
    c.dInv = c.inv[1] - c.inv[0]; c.dAr = c.ar[1] - c.ar[0]; c.dStb = c.stb[1] - c.stb[0];
  });
  const cr = x => F.big(x, x % 1 ? 1 : 0);
  const chg = x => (x < 0 ? '−' : '+') + F.big(Math.abs(x), 0);

  window.S19_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world applications · as of 21 Dec 2026'),
      h('h2', null, 'Seasonal businesses in India: sales, stock and short-term borrowing'),
      h('p', { class: 'lede', html: 'Toy World is not unusual. Many Indian companies sell, or produce, mostly in one season. Five listed companies show the two patterns of the case: <b>seasonal sales</b> (seeds, air coolers, fertilisers), where receivables rise in the season; and <b>seasonal production with sales spread over the year</b> (sugar), where stock and bank loans pile up in the crushing season and fall as the sugar is sold, as under Toy World\'s level plan.' })));

    /* ---- quarterly sales chart ---- */
    let cur = 'KSCL';
    const chart = h('div'), info = h('div');
    function drawChart() {
      const c = CO.find(x => x.tk === cur), W = 900, H = 300, l = 70, r = 20, t = 24, b = 46, mx = Math.max(...c.q) * 1.12;
      const bw = (W - l - r) / 8, Y = v => H - b - v / mx * (H - t - b);
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quarterly sales of ${c.n}" style="width:100%;height:auto" font-size="13">`;
      for (let k = 0; k <= 4; k++) { const v = mx / 1.12 * k / 4, y = Y(v); svg += `<line x1="${l}" x2="${W - r}" y1="${y}" y2="${y}" stroke="var(--border)"/><text x="${l - 8}" y="${y + 4}" text-anchor="end" fill="var(--text-2)">${F.big(v, 0)}</text>`; }
      c.q.forEach((v, i) => {
        const x = l + i * bw + bw * 0.15, y = Y(v), peak = i >= 4 && v === Math.max(...c.q.slice(4));
        svg += `<rect x="${x}" y="${y}" width="${bw * 0.7}" height="${H - b - y}" rx="3" fill="${i < 4 ? 'var(--text-3)' : peak ? 'var(--s2)' : 'var(--s1)'}"/>
          <text x="${x + bw * 0.35}" y="${y - 6}" text-anchor="middle" fill="var(--text)">${F.big(v, 0)}</text>
          <text x="${x + bw * 0.35}" y="${H - b + 18}" text-anchor="middle" fill="var(--text-2)">${QL[i]}</text>`;
      });
      svg += `<text x="${l}" y="${H - 6}" fill="var(--text-2)">Sales, ₹ crore. Grey: the year before. Orange: the biggest of the last four quarters.</text></svg>`;
      chart.innerHTML = svg;
      info.innerHTML = `<div class="callout"><b>${c.n}</b> (${c.sec}; ${c.kind.toLowerCase()}). Biggest ÷ smallest of the last four quarters = <b>${F.n(c.ratio, 2)}×</b>. ${c.note} ${A(scr(c.tk, c.cons), 'screener.in page')}</div>`;
    }
    const segBox = h('div'); segBox.append(seg(CO.map(c => ({ v: c.tk, t: c.n.replace(' International', '').replace(' Mills', '').replace(' Engineering', '') })), cur, v => { cur = v; drawChart(); }));
    host.append(h('div', { class: 'card' }, h('h3', null, 'Quarterly sales, October 2024 to September 2026'), segBox, chart, info));
    drawChart();

    /* ---- balance-sheet swing ---- */
    const rows = CO.map(c => `<tr><td style="text-align:left">${c.n}</td><td style="text-align:left">${c.kind}</td>
      <td>${cr(c.inv[0])}</td><td>${cr(c.inv[1])}</td><td style="color:${c.dInv < 0 ? 'var(--good)' : 'var(--bad)'}">${chg(c.dInv)}</td>
      <td>${cr(c.ar[0])}</td><td>${cr(c.ar[1])}</td><td>${chg(c.dAr)}</td>
      <td>${cr(c.stb[0])}</td><td>${cr(c.stb[1])}</td><td>${c.dStb ? chg(c.dStb) : '0'}</td></tr>`).join('');
    host.append(h('div', { class: 'card' },
      h('h3', null, 'The seasonal swing in the balance sheet (₹ crore)'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th rowspan="2" style="text-align:left">Company</th><th rowspan="2" style="text-align:left">Pattern</th><th colspan="3">Stock (inventories)</th><th colspan="3">Trade receivables</th><th colspan="3">Short-term borrowings</th></tr>
        <tr><th>31 Mar 26</th><th>30 Sep 26</th><th>Change</th><th>31 Mar 26</th><th>30 Sep 26</th><th>Change</th><th>31 Mar 26</th><th>30 Sep 26</th><th>Change</th></tr>${rows}</table>` }),
      h('div', { class: 'grid g2' },
        h('div', { class: 'callout', html: '<b>Sugar mills: Toy World\'s level plan turned around.</b> Output is bunched into the crushing season and sales are spread over the year. Balrampur Chini\'s stock fell from ₹3,135 crore to ₹713 crore between March and September, and its short-term loans from ₹2,261 crore to ₹303 crore. The bank financed the season\'s stock and was repaid as it was sold, as City Trust would be under level production.' }),
        h('div', { class: 'callout', html: '<b>Seasonal sellers: receivables follow the season.</b> Coromandel\'s receivables tripled into its kharif season, as Toy World\'s do into Christmas. Kaveri and Symphony finance their seasons without bank loans. Their receivables move with the season, as in the case.' }))));

    host.append(h('div', { class: 'card', html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
      <li><b>Source</b>: screener.in company pages, read on 21 Dec 2026: ${CO.map(c => A(scr(c.tk, c.cons), c.n)).join(', ')}. Quarterly "Sales" from the quarterly results; inventories, trade receivables and short-term borrowings from the balance-sheet schedules at 31 March 2026 and 30 September 2026.</li>
      <li><b>Consolidated</b> figures for every company except <b>Symphony</b>, which is shown <b>standalone</b> (the India business): its consolidated accounts include foreign subsidiaries whose seasons fall at other times of the year.</li>
      <li><b>Caveats</b>: the 30 September figures are half-year accounts, which are reviewed but not audited. Two dates show the direction of the seasonal swing, not its full size: the peak and the low point may fall between them. Changes in loans also reflect other things, such as profits, dividends and new plants. Sales include other businesses where a company has them (Triveni's engineering, the sugar mills' distilleries).</li></ul></details>` }));
    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 21 Dec 2026. They are approximate, and none of this is investment advice.'));
  };
})();
