/* Session 14: real-world inputs for project evaluation in India (tax rate, tax depreciation rates, inflation, R_f).
   Figures compiled from public sources on 2 Dec 2026; verify before any real use. */
(function () {
  'use strict';
  const { h, F, slider, seg } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const SRC = {
    pwcTax: 'https://taxsummaries.pwc.com/india/corporate/taxes-on-corporate-income',
    pwcDed: 'https://taxsummaries.pwc.com/india/corporate/deductions',
    itd: 'https://incometaxindia.gov.in/w/depreciation-rates',
    cpi: 'https://www.mospi.gov.in/uploads/latestreleasesfiles/1794480048335-Press%20Release%20of%20CPI%20for%20October%202026%20.pdf',
    rbi: 'https://www.rbi.org.in/Scripts/FS_Overview.aspx?fn=2752',
    rf: 'https://tradingeconomics.com/india/government-bond-yield'
  };
  const BLOCKS = [
    ['Residential buildings', 0.05], ['Other buildings (factories, offices)', 0.10], ['Furniture and fittings', 0.10],
    ['Plant and machinery (general rate)', 0.15], ['Motor cars (not used for hire)', 0.15], ['Buses, lorries and taxis used for hire', 0.30], ['Computers, including software', 0.40]];

  window.S14_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world inputs · as of 2 Dec 2026'),
      h('h2', null, 'Current Indian inputs: tax rate, tax depreciation and inflation'),
      h('p', { class: 'lede', html: 'Every project needs a tax rate, a depreciation rule for tax, and a discount rate that is consistent with inflation. Here are the current Indian figures, what each one means for a project, and where each comes from.' })));

    /* ---------- 1. tax rate ---------- */
    const r1 = (a, b, c, d) => `<tr><td style="text-align:left">${a}</td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`;
    host.append(h('div', { class: 'card' },
      h('h3', null, '1 · The corporate tax rate: 25.17% for most large companies'),
      h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th style="text-align:left">Step</th><th>Concessional regime</th><th>Older regime (income above ₹10 crore)</th><th>How</th></tr>' +
        r1('Basic rate', '22%', '30%', 'set by the tax law') +
        r1('Surcharge', '10% of the tax', '12% of the tax', `22% × 1.10 = 24.2%; 30% × 1.12 = 33.6%`) +
        r1('Health and education cess', '4% of tax + surcharge', '4% of tax + surcharge', '× 1.04') +
        '<tr class="hl"><td style="text-align:left">All-in rate</td><td>25.17%</td><td>34.94%</td><td>22% × 1.10 × 1.04; 30% × 1.12 × 1.04</td></tr></table>' }),
      h('p', { class: 'muted', html: 'Since 2019, Indian companies can choose the <b>concessional rate</b> of 22% if they give up most special deductions and incentives. Most large companies have moved to it, so <b>25.17%</b> is the rate to use for a typical large company\'s new project (it is also the rate used for Indian companies in Session 11). A company that still uses the older regime pays 34.94% at the top. The same rate applies to the project\'s extra profit, to the depreciation tax saving, and to the gain (or loss) when an asset is sold.' }),
      h('div', { html: `<details class="srcbox"><summary>Sources and method</summary><ul class="muted">
        <li>Rates, surcharges and cess: ${A(SRC.pwcTax, 'PwC Worldwide Tax Summaries: India, taxes on corporate income')} (last reviewed 11 May 2026, tax year 2025/26). Domestic companies under the concessional regime: 22% basic, 10% surcharge whatever the income, 4% cess. Older regime: 30% basic (for companies with turnover above ₹400 crore), surcharge 7% for income between ₹1 crore and ₹10 crore and 12% above ₹10 crore, 4% cess.</li>
        <li>The all-in rates are computed by us: 0.22 × 1.10 × 1.04 = 25.168%; 0.30 × 1.12 × 1.04 = 34.944%.</li>
        <li>Caveat: this is the rate on extra profit for a company that already pays tax. A company with losses may not save tax in the year a deduction arises; the class and this lab assume the company has other profits to absorb every saving.</li></ul></details>` })));

    /* ---------- 2. depreciation ---------- */
    const st = { I: 100, T: 0.2517, r: 0.12 };
    const out = h('div');
    const draw = () => {
      const rows = BLOCKS.map(([n, d]) => {
        let B = st.I; const dep = [], dts = [];
        for (let t = 0; t < 3; t++) { dep.push(B * d); dts.push(st.T * B * d); B -= B * d; }
        const pv = dts.reduce((a, x, t) => a + x / Math.pow(1 + st.r, t + 1), 0);
        let Ball = st.I, pvAll = 0; for (let t = 1; t <= 200; t++) { pvAll += st.T * Ball * d / Math.pow(1 + st.r, t); Ball -= Ball * d; }
        return { n, d, dep, dts, pv, pvAll, B };
      });
      const mx = Math.max(...rows.map(x => x.pvAll));
      out.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Kind of asset</th><th>WDV rate</th><th>Tax saving yr 1</th><th>yr 2</th><th>yr 3</th><th>PV of yrs 1–3 at ' + P(st.r, 1) + '</th><th>Book value left after yr 3</th><th>PV of all future savings</th></tr>' +
        rows.map(x => `<tr><td style="text-align:left">${x.n}</td><td>${P(x.d, 0)}</td>${x.dts.map(v => `<td>${F.n(v, 2)}</td>`).join('')}<td>${F.n(x.pv, 2)}</td><td>${F.n(x.B, 2)}</td><td><div style="display:flex;align-items:center;gap:6px;justify-content:flex-end"><span style="display:inline-block;height:10px;width:${Math.round(x.pvAll / mx * 60)}px;background:var(--s1);border-radius:3px"></span><b>${F.n(x.pvAll, 2)}</b></div></td></tr>`).join('') + '</table></div>' +
        `<p class="muted">For an asset costing ₹${F.n(st.I, 0)} crore and a tax rate of ${P(st.T)}. Year 1 tax saving = ${P(st.T)} × rate × ₹${F.n(st.I, 0)} crore; each later year uses the book value left at the start of the year. Over many years, every block saves close to the same total tax, ${P(st.T)} × ₹${F.n(st.I, 0)} crore = ₹${F.n(st.T * st.I, 2)} crore, because WDV eventually writes off almost the whole cost. But a computer block (40%) saves it sooner: its present value is ₹${F.n(rows[6].pvAll, 2)} crore, against ₹${F.n(rows[3].pvAll, 2)} crore for general machinery (15%) and ₹${F.n(rows[0].pvAll, 2)} crore for a residential building (5%). Sooner is worth more. (The last column adds up every future year's saving for you; it is not a formula you need.)</p>`;
    };
    host.append(h('div', { class: 'card' },
      h('h3', null, '2 · Depreciation for tax: written-down value, a fixed rate for each kind of asset'),
      h('p', { class: 'muted' }, 'Indian tax law uses written-down value for almost all assets. Each kind of asset has a written-down-value (WDV) rate: each year\'s depreciation is that rate times the book value at the start of the year. The table shows the tax saving this gives in the first three years.'),
      h('div', { class: 'grid g3' },
        slider('Cost of the asset (₹ crore)', 10, 500, 10, st.I, v => '₹' + v + ' cr', v => { st.I = v; draw(); }),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Tax rate')), seg([{ v: 0.2517, t: '25.17%' }, { v: 0.34944, t: '34.94%' }], st.T, v => { st.T = v; draw(); })),
        slider('Discount rate r', 0.06, 0.20, 0.005, st.r, v => P(v, 1), v => { st.r = v; draw(); })),
      out,
      h('div', { html: `<details class="srcbox"><summary>Sources and method</summary><ul class="muted">
        <li>Rates: ${A(SRC.itd, 'Income Tax Department, depreciation rates')} (rates for assessment year 2018-19 onward, as amended by the Finance Act, 2026). Residential buildings 5%, other buildings 10%, furniture and fittings 10%, general plant and machinery 15%, motor cars other than those used for hire 15%, buses, lorries and taxis used in a hire business 30%, computers including software 40%.</li>
        <li>How the system works: ${A(SRC.pwcDed, 'PwC Worldwide Tax Summaries: India, deductions')} (assets are grouped into blocks; WDV rates range from 0% to 45%).</li>
        <li>Computed by us: year-by-year WDV depreciation × tax rate, discounted at the chosen r. We assume a full year of use in year 1. (The law allows only half the rate in the first year for an asset used for less than 180 days of that year.)</li>
        <li>Simplification used in class and in this lab: when an asset is sold, tax is charged on the difference between the price and the asset's own book value. Under the tax law the price is subtracted from the block of similar assets instead, and a gain is taxed only if the block is used up. The idea (a sale above book value creates tax to pay, below it a tax saving) is the same.</li></ul></details>` })));
    draw();

    /* ---------- 3. inflation ---------- */
    const q = { i: 0.04 };
    const qo = h('div');
    const RF = 0.0734;
    const drawQ = () => { const rr = (1 + RF) / (1 + q.i) - 1; qo.innerHTML = `<div class="formula">Real R<sub>f</sub> = (1 + ${P(RF)}) ÷ (1 + ${P(q.i)}) − 1 = <b>${P(rr)}</b></div>`; };
    const iS = slider('Expected inflation over the next 10 years', 0.02, 0.08, 0.0001, q.i, v => P(v, 2), v => { q.i = v; drawQ(); });
    host.append(h('div', { class: 'card' },
      h('h3', null, '3 · Inflation and the real rate'),
      h('div', { class: 'grid g3' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '6.09%'), h('div', { class: 'l' }, 'CPI inflation, October 2026 (provisional); September 5.54%')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '4%'), h('div', { class: 'l' }, 'RBI inflation target, with a band of 2% to 6%')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '7.34%'), h('div', { class: 'l' }, '10-year government bond yield (R_f, nominal)'))),
      h('p', { class: 'muted', style: { marginTop: '10px' }, html: 'Inflation in October 2026 was <b>6.09%</b>, just above the top of the RBI\'s band, pushed up by food prices (food inflation 8.94%; rural 6.63%, urban 5.41%). Market interest rates such as the 7.34% bond yield, and the WACCs built on them, are <b>nominal</b>: they include expected inflation. A project forecast in nominal rupees should be discounted at a nominal rate; a forecast in today\'s prices needs a real rate.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Try:'),
        h('button', { class: 'btn small', onclick: () => { q.i = 0.04; iS.set(q.i); drawQ(); } }, 'RBI target 4%'),
        h('button', { class: 'btn small', onclick: () => { q.i = 0.0609; iS.set(q.i); drawQ(); } }, 'October CPI 6.09%')),
      iS, qo,
      h('p', { class: 'muted' }, 'Which inflation figure? The one investors expect over the life of the bond or project, not the latest month. The RBI\'s 4% target is a sensible central guess; one month at 6.09% says little about the next ten years.'),
      h('div', { html: `<details class="srcbox"><summary>Sources and method</summary><ul class="muted">
        <li>CPI: ${A(SRC.cpi, 'MoSPI press release, CPI for October 2026')} (12 Nov 2026, base 2024 = 100). All-India year-on-year inflation 6.09% (provisional), rural 6.63%, urban 5.41%, food (CFPI) 8.94%; September 5.54% (final).</li>
        <li>Target: ${A(SRC.rbi, 'RBI, monetary policy framework')}. The government sets the target every five years with the RBI: 4% CPI inflation, lower and upper limits 2% and 6%, kept for April 2026 to March 2031.</li>
        <li>R<sub>f</sub>: ${A(SRC.rf, 'India 10-year government bond yield')}, about 7.34% on 17 Nov 2026, the same figure used in Sessions 11 to 13.</li>
        <li>Computed by us: real rate = (1 + nominal) ÷ (1 + expected inflation) − 1.</li></ul></details>` })));
    drawQ();

    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 2 Dec 2026. They are approximate and are not tax or investment advice.'));
  };
})();
