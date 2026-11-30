/* Session 13: real-company data for the relative valuation lab (NSE close, 30 Nov 2026).
   Source: screener.in company pages (consolidated; Colgate-Palmolive India standalone, see notes) and NSE index data.
   Fields: p price (₹); eps trailing-12-month EPS (₹); bv book value per share (₹, latest); mcap market cap (₹ cr);
   sales trailing-12-month sales (₹ cr, null for banks); roe latest-year ROE; pg5 5-year compounded profit growth (null if not comparable);
   po latest full-year (FY2026) dividend payout. */
(function () {
  'use strict';
  const { h, s, F, tip } = ICF;
  const P = (x, d = 1) => F.pct(x, d);
  const A = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
  const AS_OF = '30 Nov 2026';

  const SECTORS = {
    fmcg: { n: 'FMCG (packaged consumer goods)', idx: 'NIFTY FMCG', ipe: 34.85 },
    it: { n: 'IT services', idx: 'NIFTY IT', ipe: 20.41 },
    bank: { n: 'Banks', idx: 'NIFTY BANK', ipe: 14.32 }
  };
  const CO = [
    { id: 'nestle', tk: 'NESTLEIND', sec: 'fmcg', n: 'Nestlé India', p: 1324, eps: 21.15, bv: 30.0, mcap: 255270, sales: 25581, roe: 0.742, pg5: null, po: 0.66,
      note: 'Maggi, Nescafé, KitKat. The highest P/E in the group. Its brands earn an ROE of about 74%, so the market pays a lot for each rupee of earnings. (It changed its financial year in 2024, so a 5-year growth figure is not comparable.)' },
    { id: 'brit', tk: 'BRITANNIA', sec: 'fmcg', n: 'Britannia', p: 4995, eps: 110.87, bv: 176, mcap: 120190, sales: 20286, roe: 0.535, pg5: 0.06, po: 0.86,
      note: 'Biscuits, bread and dairy. A high ROE (54%) lets it pay out 86% of its earnings and still grow: the efficiency driver of P/E.' },
    { id: 'dabur', tk: 'DABUR', sec: 'fmcg', n: 'Dabur', p: 406, eps: 11.42, bv: 64.8, mcap: 72210, sales: 13924, roe: 0.17, pg5: 0.02, po: 0.77,
      note: 'Ayurvedic health care, juices and oral care. The lowest P/E in the group, and also the slowest profit growth (2% a year over five years) and one of the lowest ROEs. A lower P/E is what the drivers predict, so it is not automatically a bargain.' },
    { id: 'marico', tk: 'MARICO', sec: 'fmcg', n: 'Marico', p: 916, eps: 15.53, bv: 36.4, mcap: 119479, sales: 14692, roe: 0.429, pg5: 0.09, po: 0.30,
      note: 'Parachute and Saffola. Profit grew 21% in the last twelve months and 9% a year over five years, the fastest in the group, and the market gives it one of the highest P/Es: the growth driver. (Its FY2026 payout of 30% is unusually low; it paid out about 83% in each of the two years before.)' },
    { id: 'colgate', tk: 'COLPAL', sec: 'fmcg', n: 'Colgate-Palmolive (India)', p: 1819, eps: 50.07, bv: 59.5, mcap: 49481, sales: 6391, roe: 0.827, pg5: 0.05, po: 0.99, standalone: true,
      note: 'Toothpaste. It pays out almost everything it earns (99%) because its very high ROE (83%) means it needs to keep back very little to grow. Growth has been modest (5% a year), which keeps its P/E below the leaders.' },
    { id: 'godrej', tk: 'GODREJCP', sec: 'fmcg', n: 'Godrej Consumer', p: 916, eps: 19.33, bv: 123, mcap: 93536, sales: 16537, roe: 0.161, pg5: 0.03, po: 1.10,
      note: 'Household insecticides, soaps and hair colour, in India and abroad. Its profit has barely grown in five years (3% a year), and it made a loss in FY2024 because of a large write-off. Its P/E of about 47 shows investors expect earnings to keep recovering.' },
    { id: 'tcs', tk: 'TCS', sec: 'it', n: 'TCS', p: 2600, eps: 142.64, bv: 329, mcap: 939862, sales: 283248, roe: 0.518, pg5: 0.09, po: 0.81,
      note: 'India\'s largest IT services firm. A very high ROE (52%) and a high payout. Its P/E (18.2) sits between HCL\'s and Infosys\'s.' },
    { id: 'infy', tk: 'INFY', sec: 'it', n: 'Infosys', p: 1184, eps: 75.80, bv: 244, mcap: 480372, sales: 189336, roe: 0.319, pg5: 0.09, po: 0.66,
      note: 'Second-largest IT firm. Similar 5-year profit growth to TCS (9%) but a lower ROE, and a lower P/E.' },
    { id: 'hcl', tk: 'HCLTECH', sec: 'it', n: 'HCL Technologies', p: 1435, eps: 67.51, bv: 280, mcap: 389439, sales: 138052, roe: 0.238, pg5: 0.09, po: 0.88,
      note: 'Its quarterly profit has risen in each of the last three quarters, from ₹4,082 cr to ₹5,132 cr, and the market gives it the highest P/E in the group, above TCS and Infosys.' },
    { id: 'wipro', tk: 'WIPRO', sec: 'it', n: 'Wipro', p: 194, eps: 12.92, bv: 79.7, mcap: 191640, sales: 97023, roe: 0.155, pg5: 0.04, po: 0.87,
      note: 'Profit up only 4% a year over five years (the slowest in the group) and down 2% in the last twelve months, with the lowest ROE in the group (15.5%). The lowest P/E in the group fits.' },
    { id: 'hdfc', tk: 'HDFCBANK', sec: 'bank', n: 'HDFC Bank', p: 874, eps: 52.02, bv: 391, mcap: 1349379, sales: null, roe: 0.136, pg5: 0.19, po: 0.31,
      note: 'India\'s largest private bank. A P/E near the middle of the group.' },
    { id: 'icici', tk: 'ICICIBANK', sec: 'bank', n: 'ICICI Bank', p: 1685, eps: 82.41, bv: 540, mcap: 1209523, sales: null, roe: 0.159, pg5: 0.24, po: 0.16,
      note: 'The highest ROE in the group (15.9%) and the highest price-to-book ratio (3.1). Its profit has grown 24% a year over five years.' },
    { id: 'sbi', tk: 'SBIN', sec: 'bank', n: 'State Bank of India', p: 1164, eps: 97.96, bv: 728, mcap: 1072918, sales: null, roe: 0.154, pg5: 0.30, po: 0.19,
      note: 'The largest public-sector bank. Its ROE is close to ICICI\'s, yet its P/E and price-to-book are much lower. Government-owned banks trade at lower multiples (Nifty PSU Bank P/E 8.35 against 18.21 for Nifty Private Bank).' },
    { id: 'kotak', tk: 'KOTAKBANK', sec: 'bank', n: 'Kotak Mahindra Bank', p: 512, eps: 21.58, bv: 196, mcap: 508885, sales: null, roe: 0.114, pg5: 0.14, po: 0.03,
      note: 'The highest P/E in the group even though its latest ROE (11.4%) is the lowest. Investors are paying for the growth they expect, not for last year\'s profits.' },
    { id: 'axis', tk: 'AXISBANK', sec: 'bank', n: 'Axis Bank', p: 1391, eps: 96.32, bv: 738, mcap: 433310, sales: null, roe: 0.131, pg5: 0.30, po: 0.01,
      note: 'Pays almost no dividend (payout about 1%), keeping its earnings to grow its loan book.' },
    { id: 'bob', tk: 'BANKBARODA', sec: 'bank', n: 'Bank of Baroda', p: 283, eps: 38.23, bv: 338, mcap: 146350, sales: null, roe: 0.127, pg5: null, po: 0.22,
      note: 'A public-sector bank trading below its book value (price ÷ book about 0.84) and at a single-digit P/E. Its profit five years ago was very low, so its 5-year growth figure is not meaningful.' }
  ];
  const NIFTY = { last: 26150.55, pe: 21.3, pb: 3.21 };
  const IDX = [['Nifty Pharma', 47.8], ['Nifty Realty', 41.38], ['Nifty FMCG', 34.85], ['Nifty Auto', 31.38], ['Nifty 50', 21.3], ['Nifty IT', 20.41], ['Nifty Private Bank', 18.21], ['Nifty Bank', 14.32], ['Nifty Metal', 14.18], ['Nifty Energy', 13.46], ['Nifty Oil & Gas', 10.04], ['Nifty PSU Bank', 8.35]];

  const mult = (c, m) => m === 'pe' ? c.p / c.eps : m === 'pb' ? c.p / c.bv : (c.sales ? c.mcap / c.sales : NaN);
  const fund = (c, m) => m === 'pe' ? c.eps : m === 'pb' ? c.bv : (c.sales ? c.p / (c.mcap / c.sales) : NaN); // per-share fundamental: EPS, BVPS, sales per share
  const MN = { pe: 'P/E', pb: 'Price ÷ book (P/B)', ps: 'Price ÷ sales (P/S)' }, FN = { pe: 'EPS (₹, last 12 months)', pb: 'book value per share (₹)', ps: 'sales per share (₹)' };
  const median = xs => { const a = xs.slice().sort((x, y) => x - y), n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; };
  const mean = xs => xs.reduce((a, x) => a + x, 0) / xs.length;

  const SRC = {
    scr: c => `https://www.screener.in/company/${c.tk}/${c.standalone ? '' : 'consolidated/'}`,
    nse: 'https://www.nseindia.com/market-data/live-market-indices',
    nifty: 'https://www.niftyindices.com/reports/historical-data'
  };

  function notesCard() {
    return h('div', { class: 'card notes' },
      h('h3', null, 'How every number is built, and where it comes from'),
      h('p', { class: 'muted' }, `All market data are as of the NSE close on ${AS_OF}. Links open the original source in a new tab.`),
      h('div', { html: `
      <h4>1. Share price, EPS, book value, sales</h4>
      <p>From each company's ${A('https://www.screener.in/', 'screener.in')} page (consolidated accounts, so subsidiaries are included). EPS and sales are for the <b>last twelve months</b> (the four quarters to September 2026), so the P/E here is a <b>trailing P/E</b>: price ÷ EPS<sub>0</sub>. Book value per share is the latest reported. Colgate-Palmolive (India) has no subsidiaries and its consolidated page on screener.in is out of date, so its standalone figures are used.</p>
      <h4>2. The multiples</h4>
      <p>P/E = share price ÷ trailing EPS. Price ÷ book = share price ÷ book value per share. Price ÷ sales = market capitalisation ÷ trailing sales (the same as price ÷ sales per share). We compute every multiple ourselves from these inputs, so it can differ slightly from the P/E printed on a website.</p>
      <p>For banks, price ÷ sales is not shown: a bank's "sales" is mostly interest income, which is not comparable with a manufacturer's sales.</p>
      <h4>3. Index P/Es</h4>
      <p>The Nifty 50 and sector index P/Es are as published by ${A(SRC.nse, 'NSE (live market indices)')} at the close on ${AS_OF}. An index P/E is the P/E of the index as a whole, so large members count for more.</p>
      <h4>4. Other figures</h4>
      <p>ROE is the latest full year, as reported by screener.in. 5-year profit growth is screener.in's compounded growth of net profit. Payout is FY2026 dividends ÷ FY2026 earnings; it can exceed 100% when a company pays more than it earned that year.</p>
      <h4>5. Who is left out, and why</h4>
      <p><b>Hindustan Unilever</b> is left out of the FMCG group. Its EPS for the last twelve months includes a large one-time gain in the December 2025 quarter (profit ₹6,603 cr against about ₹2,700–3,000 cr in a normal quarter), which makes its trailing P/E look much lower than it would be on normal earnings. A multiple is only as good as the earnings under it.</p>
      <p><b>Tech Mahindra</b> is left out of the IT group. It issued one bonus share for every share held, with a record date of 30 Nov 2026, the date of these data, and its per-share figures (price, EPS, number of shares) had not yet been consistently adjusted for the bonus.</p>
      <p class="callout warn">These figures were gathered from public sources on ${AS_OF}. They are approximate and are not investment advice.</p>` }));
  }

  window.S13_REAL = function (host) {
    const o = { sec: 'fmcg', tgt: 'dabur', m: 'pe', avg: 'median' };
    const ctl = h('div'), tableBox = h('div'), res = h('div'), chart = h('div'), insight = h('div');
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, `Real world · data as of ${AS_OF}`),
      h('h2', null, 'Relative valuation lab: value a company from its peers'),
      h('p', { class: 'lede', html: 'Pick a sector and a target company. The lab uses the other companies in that sector as comparables, computes their multiple, takes the average or median, and applies it to the target\'s own EPS (or book value, or sales). Compare the result with the actual share price, then read why the market may be paying more or less.' })));
    host.append(h('div', { class: 'grid side' }, h('div', { class: 'card' }, ctl), h('div', null, h('div', { class: 'card' }, res, insight), h('div', { class: 'card' }, h('h3', null, 'The comparables'), tableBox, chart))));

    // sector P/E card (the naive rule)
    const idxBox = h('div');
    host.append(h('div', { class: 'card' }, h('h3', null, 'Why you cannot compare every P/E with the market\'s'),
      h('p', { class: 'muted', html: `The whole Nifty 50 trades at a P/E of <b>${NIFTY.pe}</b> (index level ${F.big(NIFTY.last, 0)}, so the index's earnings per index point, its \"EPS\", are about ${F.big(NIFTY.last / NIFTY.pe, 0)}). Calling every share with a P/E above ${NIFTY.pe} "overpriced" would condemn almost every FMCG company and clear almost every bank. Sectors differ in growth, risk and efficiency, so compare within a sector.` }),
      idxBox, h('p', { class: 'faint', style: { fontSize: '.8rem' }, html: `Source: ${A(SRC.nse, 'NSE live market indices')}, close of ${AS_OF}.` })));
    host.append(notesCard());

    // index bars
    (function () {
      const W = 760, rowH = 26, H = IDX.length * rowH + 30, l = 150, max = 50;
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'P/E of the Nifty 50 and sector indices' });
      const X = v => l + v / max * (W - l - 60);
      IDX.forEach(([n, v], i) => {
        const y = 10 + i * rowH, me = n === 'Nifty 50';
        svg.append(s('text', { x: l - 8, y: y + 15, 'text-anchor': 'end', style: `font-size:12px;fill:var(--text);${me ? 'font-weight:700' : ''}` }, n));
        const r = s('rect', { x: l, y: y + 3, width: X(v) - l, height: rowH - 8, rx: 3, fill: me ? 'var(--s2)' : 'var(--s1)', opacity: me ? 1 : 0.85 });
        r.addEventListener('pointermove', ev => tip(`<b>${n}</b><br>P/E ${v}`, ev)); r.addEventListener('pointerleave', () => tip(null));
        svg.append(r, s('text', { x: X(v) + 6, y: y + 15, style: 'font-size:12px;font-weight:600;fill:var(--text)' }, String(v)));
      });
      svg.append(s('line', { x1: X(NIFTY.pe), x2: X(NIFTY.pe), y1: 4, y2: H - 18, stroke: 'var(--s2)', 'stroke-dasharray': '4 4' }));
      svg.append(s('text', { x: X(NIFTY.pe) + 4, y: H - 6, style: 'font-size:11px;fill:var(--text-2)' }, 'Nifty 50 = ' + NIFTY.pe));
      idxBox.append(svg);
    })();

    function buildCtl() {
      ctl.innerHTML = '';
      const secSel = h('select', { 'aria-label': 'Sector', onchange: e => { o.sec = e.target.value; o.tgt = CO.find(c => c.sec === o.sec).id; if (o.sec === 'bank' && o.m === 'ps') o.m = 'pe'; buildCtl(); draw(); } },
        ...Object.keys(SECTORS).map(k => h('option', { value: k, selected: k === o.sec ? true : null }, SECTORS[k].n)));
      const tgtSel = h('select', { 'aria-label': 'Target company', onchange: e => { o.tgt = e.target.value; draw(); } },
        ...CO.filter(c => c.sec === o.sec).map(c => h('option', { value: c.id, selected: c.id === o.tgt ? true : null }, c.n)));
      const ms = [{ v: 'pe', t: 'P/E' }, { v: 'pb', t: 'P/B' }].concat(o.sec === 'bank' ? [] : [{ v: 'ps', t: 'P/S' }]);
      ctl.append(h('h3', null, 'Set up'),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Step 1 · Sector (the comparable firms)')), secSel),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Target company')), tgtSel),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Steps 2–3 · Fundamental and multiple')), ICF.seg(ms, o.m, v => { o.m = v; draw(); })),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Step 4 · Peer multiple')), ICF.seg([{ v: 'median', t: 'Median' }, { v: 'mean', t: 'Average' }], o.avg, v => { o.avg = v; draw(); })),
        h('p', { class: 'faint', style: { fontSize: '.8rem' } }, o.sec === 'bank' ? 'Price ÷ sales is not used for banks (see the notes).' : 'P/E is the most common choice. P/B and P/S are useful when earnings are unusual.'));
    }

    function draw() {
      const peers = CO.filter(c => c.sec === o.sec && c.id !== o.tgt), t = CO.find(c => c.id === o.tgt);
      const vals = peers.map(c => mult(c, o.m)), pm = o.avg === 'median' ? median(vals) : mean(vals), other = o.avg === 'median' ? mean(vals) : median(vals);
      const fv = fund(t, o.m), implied = pm * fv, tm = mult(t, o.m), gap = t.p / implied - 1;
      res.innerHTML = '';
      res.append(h('h3', { style: { marginTop: 0 } }, `${t.n}: value from its peers' ${MN[o.m]}`),
        h('div', { class: 'statrow' },
          ...[[`Peer ${o.avg} ${o.m === 'pe' ? 'P/E' : o.m === 'pb' ? 'P/B' : 'P/S'}`, F.n(pm, 2) + '×'], [`${t.n}'s own`, F.n(tm, 2) + '×'], ['Value from peers', '₹' + F.big(implied, 0)], ['Actual price', '₹' + F.big(t.p, 0)],
            [gap >= 0 ? 'Price above peer value' : 'Price below peer value', (gap >= 0 ? '+' : '−') + P(Math.abs(gap), 0), Math.abs(gap) > 0.25 ? 'var(--bad)' : null]]
            .map(([l, v, col]) => h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: col || null } }, v), h('div', { class: 'l', html: l })))),
        h('div', { class: 'formula', html: `Value = (${MN[o.m]})<sub>${o.avg}</sub> × ${t.n}'s ${FN[o.m]} = ${F.n(pm, 2)} × ${F.big(fv, 2)} = <b>₹${F.big(implied, 0)}</b>` }),
        h('p', { class: 'muted', html: `Using the peer ${o.avg === 'median' ? 'average' : 'median'} (${F.n(other, 2)}×) instead would give ₹${F.big(other * fv, 0)}. The two differ when one peer's multiple is far from the rest.` }));
      insight.innerHTML = '';
      insight.append(h('div', { class: 'callout', html: `<b>Why ${t.n}'s multiple differs.</b> ${t.note}` }),
        o.sec === 'fmcg' && o.m === 'pb' ? h('div', { class: 'callout warn', html: '<b>Careful with price ÷ book for FMCG companies.</b> Their most valuable assets, their brands, are not on the balance sheet, so book value says little about what they are worth and P/B varies hugely across the group. P/E is the better multiple here.' }) : null,
        h('p', { class: 'muted', html: `A price ${gap >= 0 ? 'above' : 'below'} the peer value does not prove the share is ${gap >= 0 ? 'overvalued' : 'undervalued'}. Relative valuation assumes the target is like its peers. Check the drivers of the multiple (growth, risk, ROE) before concluding. It also says nothing about whether the whole sector is fairly priced.` }),
        h('div', { html: `<details class="srcbox"><summary>Sources for ${t.n}</summary><ul class="muted"><li>Price, EPS, book value, sales, ROE, profit growth and payout: ${A(SRC.scr(t), 'screener.in: ' + t.tk)} (${t.standalone ? 'standalone' : 'consolidated'}), NSE close on ${AS_OF}.</li></ul></details>` }));
      // table
      const rows = CO.filter(c => c.sec === o.sec);
      tableBox.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Company</th><th>Price ₹</th><th>EPS ₹</th><th>P/E</th><th>P/B</th>' + (o.sec === 'bank' ? '' : '<th>P/S</th>') + '<th>ROE</th><th>Profit growth, 5 yrs</th><th>Payout</th></tr>' +
        rows.map(c => `<tr class="${c.id === o.tgt ? 'hl' : ''}"><td style="text-align:left">${c.n}${c.id === o.tgt ? ' <span class="pill">target</span>' : ''}</td><td>${F.big(c.p, 0)}</td><td>${F.n(c.eps, 2)}</td><td>${F.n(mult(c, 'pe'), 1)}</td><td>${F.n(mult(c, 'pb'), 2)}</td>${o.sec === 'bank' ? '' : `<td>${F.n(mult(c, 'ps'), 2)}</td>`}<td>${P(c.roe, 1)}</td><td>${c.pg5 == null ? 'n.a.' : P(c.pg5, 0)}</td><td>${P(c.po, 0)}</td></tr>`).join('') +
        `<tr><td style="text-align:left"><b>Peers' median</b></td><td></td><td></td><td>${F.n(median(peers.map(c => mult(c, 'pe'))), 1)}</td><td>${F.n(median(peers.map(c => mult(c, 'pb'))), 2)}</td>${o.sec === 'bank' ? '' : `<td>${F.n(median(peers.map(c => mult(c, 'ps'))), 2)}</td>`}<td colspan="3"></td></tr>` +
        `<tr><td style="text-align:left"><b>Peers' average</b></td><td></td><td></td><td>${F.n(mean(peers.map(c => mult(c, 'pe'))), 1)}</td><td>${F.n(mean(peers.map(c => mult(c, 'pb'))), 2)}</td>${o.sec === 'bank' ? '' : `<td>${F.n(mean(peers.map(c => mult(c, 'ps'))), 2)}</td>`}<td colspan="3"></td></tr></table></div>` +
        `<p class="faint" style="font-size:.8rem">The peers exclude the target. Sector index P/E (${SECTORS[o.sec].idx}): ${SECTORS[o.sec].ipe}.${o.sec === 'fmcg' ? ' The index P/E is below every company here because the index is dominated by ITC and Hindustan Unilever, whose P/Es are lower.' : ''} Click a bar below to make that company the target.</p>`;
      // bars of the chosen multiple
      chart.innerHTML = '';
      const W = 760, rowH = 28, H = rows.length * rowH + 34, l = 190, sorted = rows.slice().sort((a, b) => mult(b, o.m) - mult(a, o.m)), mx = Math.max(...sorted.map(c => mult(c, o.m))) * 1.12;
      const X = v => l + v / mx * (W - l - 60);
      const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': MN[o.m] + ' by company' });
      sorted.forEach((c, i) => {
        const y = 8 + i * rowH, v = mult(c, o.m), me = c.id === o.tgt;
        svg.append(s('text', { x: l - 8, y: y + 16, 'text-anchor': 'end', style: `font-size:12px;fill:var(--text);${me ? 'font-weight:700' : ''}` }, c.n));
        const r = s('rect', { x: l, y: y + 4, width: Math.max(1, X(v) - l), height: rowH - 9, rx: 3, fill: me ? 'var(--s2)' : 'var(--s1)', style: 'cursor:pointer' });
        r.addEventListener('pointermove', ev => tip(`<b>${c.n}</b><br>${MN[o.m]} ${F.n(v, 2)}<br>Click to make it the target`, ev)); r.addEventListener('pointerleave', () => tip(null));
        r.addEventListener('click', () => { o.tgt = c.id; buildCtl(); draw(); });
        svg.append(r, s('text', { x: X(v) + 6, y: y + 16, style: 'font-size:12px;font-weight:600;fill:var(--text)' }, F.n(v, o.m === 'pe' ? 1 : 2)));
      });
      svg.append(s('line', { x1: X(pm), x2: X(pm), y1: 4, y2: H - 20, stroke: 'var(--s3)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
      svg.append(s('text', { x: X(pm) + 4, y: H - 6, style: 'font-size:11px;fill:var(--text-2)' }, `peer ${o.avg} = ${F.n(pm, 2)}`));
      chart.append(svg);
    }
    buildCtl(); draw();
  };
  window.S13_CO = CO;
})();
