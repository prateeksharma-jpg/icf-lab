/* Session 17: NPV under uncertainty (slide 234), working capital, the operating cycle and the cash conversion cycle,
   trade credit terms. UI module. (The uncertainty simulation moved here from Session 16.) */
(function () {
  'use strict';
  const { $, $$, h, F, Store, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const SN = 17;
  const fm = (x, d = 1) => (x == null || !isFinite(x)) ? '–' : (x < -1e-9 ? '−' : '') + F.big(Math.abs(x), d);
  const dd = (x, d = 1) => (x == null || !isFinite(x)) ? '–' : (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const skipCost = (d, gap) => Math.pow(1 + d / (1 - d), 365 / gap) - 1;
  const numIn = (val, on, redraw, w) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: w || '84px' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); redraw(); } }); return i; };

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'uncertainty', t: 'NPV under uncertainty' },
    { id: 'wc', t: 'Working capital' },
    { id: 'cycle', t: 'Operating & cash conversion cycles' },
    { id: 'credit', t: 'Trade credit terms' },
    { id: 'real', t: 'Real-world applications' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderUncertainty($('#panel-uncertainty'));
    renderWC($('#panel-wc'));
    renderCycle($('#panel-cycle'));
    renderCredit($('#panel-credit'));
    renderReal($('#panel-real'));
    renderConcepts($('#panel-concepts'));
    renderCases($('#panel-cases'));
    addNotes();
    go(TABS.some(t => t.id === want) ? want : 'start', true);
  }
  function notesCard(id, n) {
    const card = h('div', { class: 'card notes', id: 'notes-' + id, style: { scrollMarginTop: '120px' } },
      h('div', { class: 'kicker' }, 'Notes'), h('h2', null, n.title));
    n.sections.forEach(([t, html], i) => card.append(h('details', { class: 'note-sec', open: id === 'start' ? i === 0 : true }, h('summary', null, t), h('div', { html }))));
    return card;
  }
  function addNotes() {
    const NOTES = window.S17_NOTES || {};
    Object.keys(NOTES).forEach(id => {
      const panel = $('#panel-' + id); if (!panel) return;
      const card = notesCard(id, NOTES[id]);
      if (id === 'start') {
        if (panel.children[1]) panel.insertBefore(card, panel.children[1]); else panel.append(card);
        card.querySelector('h2').after(h('p', { class: 'muted' }, 'Everything you need for this session, in one place. Click a heading to open or close it.'));
      } else {
        panel.append(card);
        panel.insertBefore(h('p', { class: 'jump' }, h('a', { href: '#notes-' + id, onclick: e => { e.preventDefault(); card.scrollIntoView({ behavior: 'smooth' }); } }, '📘 Read the notes for this section ↓')), panel.firstChild);
      }
    });
  }
  function go(id, noPush) {
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
    if (!noPush) history.replaceState(null, '', '#s' + SN + '/' + id);
    window.scrollTo({ top: 0 });
    const p = $('#panel-' + id); if (p && p._onShow) p._onShow();
  }

  /* =========================================================== START */
  function renderStart(el) {
    el.append(h('div', { class: 'card hero' },
      h('div', { class: 'kicker' }, 'Session 17 · Uncertainty, working capital and trade credit'),
      h('h1', null, 'NPV under uncertainty, working capital and trade credit'),
      h('p', { class: 'lede', html: 'The session begins with <b>NPV under uncertainty</b>: valuing a project whose later stages depend on news that arrives in a year, using expected values. It then turns to working capital. A firm needs money not only for machines but also to run its business from day to day: to hold stock, to wait for customers to pay, and to pay its own suppliers. This money is its <b>working capital</b>. The session measures it in two ways: from the balance sheet (current assets − current liabilities) and in days, with the <b>operating cycle</b> and the <b>cash conversion cycle</b>. It then reads the <b>trade credit terms</b> that suppliers offer, such as "2/20 net 60", and works out what it costs to skip an early-payment discount.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('uncertainty') }, 'NPV under uncertainty →'),
        h('button', { class: 'btn', onclick: () => go('cycle') }, 'Build a cash conversion cycle'),
        h('button', { class: 'btn', onclick: () => go('credit') }, 'Trade credit terms'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · Key results from the class examples'),
      h('div', { class: 'grid g2' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '100 and 80 days'), h('div', { class: 'l' }, 'Class notes: inventory for 60 days, customers pay 40 days after the sale, the supplier is paid on day 20. Operating cycle 60 + 40 = 100; cash conversion cycle 100 − 20 = 80.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '−14 days'), h('div', { class: 'l' }, 'Amazon in 2012 (slide 244): inventory 28.9 days + receivables 10.6 days − payables 54 days. Amazon receives cash from customers before it pays its suppliers.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '−53 vs +77.9 days'), h('div', { class: 'l' }, 'Apple against Samsung in FY2015 (slide 246). Apple collects faster, holds less stock and pays its suppliers much later.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '2.91 million'), h('div', { class: 'l' }, 'Slide 234: NPV of buying oil rights and drilling a test well with a 40% chance of finding oil. The field is developed only if oil is found.')))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · Summary of the session'),
      h('div', { class: 'pipe' },
        ...[['1', 'Uncertainty', 'Value each branch, weight, discount'],
        ['2', 'Working capital', 'Current assets − current liabilities'],
        ['3', 'Positive and negative working capital', 'Liquidity against capital tied up'],
        ['4', 'Operating cycle', 'DIO + DSO'],
        ['5', 'Cash conversion cycle', 'DIO + DSO − DPO'],
        ['6', 'From the accounts', 'Average balances; COGS, revenue, purchases'],
        ['7', 'Trade credit', 'net 45; 2/20 net 60'],
        ['8', 'Skipping a discount', 'An expensive loan from the supplier']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '3 · NPV under uncertainty (slide 234)'),
      h('p', { html: 'An oil firm can buy the rights to a project for 10 million and must drill a test well for 1 million today. The result is known in one year. There is a 40% chance of oil. If oil is found, the firm spends 20 million in year 1 and then earns 9 million a year for ever from year 2. The discount rate is 15% and there are no taxes.' }),
      h('div', { class: 'formula', html: 'Value at year 1 if oil is found = −20 + 9 ÷ 0.15 = −20 + 60 = 40<br>If there is no oil, the firm spends nothing more: value 0<br>NPV = −11 + [0.4 × 40 + 0.6 × 0] ÷ 1.15 = −11 + 13.91 = <b>2.91 million</b>' }),
      h('p', { class: 'muted', html: 'The 20 million is spent only on the branch where oil is found, so it is multiplied by the 40% chance as well. Case 5 in Concept application practice works through a block with three possible results.' }),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => go('uncertainty') }, 'Open the simulation →'))));
  }

  /* =========================================================== UNCERTAINTY */
  const UN_PRESETS = [
    ['Oil well (class, slide 234)', () => ({ c0: 11, p: 0.40, c1: 20, cf: 9, bad: 0, r: 0.15, unit: 'million', lab: ['Rights and test well today', 'Chance of finding oil', 'Development cost at year 1, only if oil is found', 'Oil cash flow a year, for ever from year 2', 'Cash flow a year if there is no oil'] })],
    ['A test market for a new snack', () => ({ c0: 3, p: 0.30, c1: 25, cf: 6, bad: 0.5, r: 0.12, unit: '₹ crore', lab: ['Test launch in one city today', 'Chance that the snack sells well', 'Nationwide launch at year 1, only if it sells well', 'Cash flow a year if it sells well, for ever from year 2', 'Cash flow a year if it sells badly'] })]];

  function renderUncertainty(el) {
    let s = UN_PRESETS[0][1]();
    const ctl = h('div'), kpi = h('div'), tree = h('div'), chart = h('div'), cmp = h('div');
    function buildCtl() {
      ctl.innerHTML = '';
      ctl.append(
        slider(s.lab[0], 0, Math.max(30, s.c0 * 2), 0.5, s.c0, v => F.n(v, 1), v => { s.c0 = v; draw(); }),
        slider(s.lab[1], 0, 1, 0.01, s.p, v => P(v, 0), v => { s.p = v; draw(); }),
        slider(s.lab[2], 0, Math.max(80, s.c1 * 2), 1, s.c1, v => F.n(v, 0), v => { s.c1 = v; draw(); }),
        slider(s.lab[3], 0, Math.max(20, s.cf * 2), 0.5, s.cf, v => F.n(v, 1), v => { s.cf = v; draw(); }),
        slider('Discount rate r', 0.05, 0.25, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); }));
    }
    function draw() {
      const v1 = -s.c1 + s.cf / s.r, go = v1 > 0, v1u = Math.max(v1, 0);
      const npv = -s.c0 + s.p * v1u / (1 + s.r);
      const pStar = v1 > 0 ? s.c0 * (1 + s.r) / v1 : NaN;
      const commit = -s.c0 + (-s.c1 + (s.p * s.cf + (1 - s.p) * s.bad) / s.r) / (1 + s.r);
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${fm(v1, 2)}</div><div class="l">value at year 1 if the news is good: −${F.n(s.c1, 0)} + ${F.n(s.cf, 1)} ÷ ${F.n(s.r, 3)}</div></div>
        <div class="statbox stat"><div class="v" style="color:${npv < 0 ? 'var(--bad)' : 'var(--good)'}">${fm(npv, 2)}</div><div class="l">NPV today (${s.unit})</div></div>
        <div class="statbox stat"><div class="v">${isFinite(pStar) ? (pStar > 1 ? 'over 100%' : P(pStar, 1)) : '–'}</div><div class="l">break-even probability</div></div></div>` +
        `<div class="formula">NPV = −${F.n(s.c0, 1)} + ${F.n(s.p, 2)} × ${fm(v1u, 2)} ÷ ${F.n(1 + s.r, 3)} = <b>${fm(npv, 2)}</b></div>` +
        (!go ? '<div class="callout bad">Even with good news the big investment is not worth making (its value at year 1 is negative), so the firm would never make it, and the first investment is simply lost.</div>' : '');
      const W = 680, H = 210;
      tree.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Decision tree" style="width:100%;height:auto">
        <rect x="10" y="80" width="150" height="50" rx="8" fill="var(--accent-soft)" stroke="var(--border-strong)"/><text x="85" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="var(--text)">Today</text><text x="85" y="120" text-anchor="middle" font-size="12" fill="var(--text-2)">spend ${F.n(s.c0, 1)}</text>
        <line x1="160" y1="95" x2="300" y2="45" stroke="var(--good)" stroke-width="2"/><line x1="160" y1="115" x2="300" y2="165" stroke="var(--bad)" stroke-width="2"/>
        <text x="220" y="58" font-size="12" font-weight="700" fill="var(--good)">${P(s.p, 0)}</text><text x="220" y="162" font-size="12" font-weight="700" fill="var(--bad)">${P(1 - s.p, 0)}</text>
        <rect x="300" y="15" width="370" height="60" rx="8" fill="var(--surface)" stroke="var(--good)"/><text x="312" y="38" font-size="12" font-weight="700" fill="var(--text)">Good news, year 1: ${go ? 'invest ' + F.n(s.c1, 0) : 'not worth investing'}</text><text x="312" y="58" font-size="12" fill="var(--text-2)">${go ? `then ${F.n(s.cf, 1)} a year for ever: worth ${fm(v1, 2)} at year 1` : 'worth 0 at year 1'}</text>
        <rect x="300" y="135" width="370" height="60" rx="8" fill="var(--surface)" stroke="var(--bad)"/><text x="312" y="158" font-size="12" font-weight="700" fill="var(--text)">Bad news, year 1: stop</text><text x="312" y="178" font-size="12" fill="var(--text-2)">spend nothing more: worth 0</text></svg>`;
      const pts = []; for (let i = 0; i <= 100; i++) { const p = i / 100; pts.push([p, -s.c0 + p * v1u / (1 + s.r)]); }
      const ys = pts.map(q => q[1]);
      lineChart(chart, { width: 620, height: 240, aria: 'NPV against the probability of good news', x: { min: 0, max: 1, fmt: v => P(v, 0), label: 'Probability of good news' }, y: { min: Math.min(...ys, 0) * 1.1 - 0.5, max: Math.max(...ys, 0) * 1.1 + 0.5, fmt: v => fm(v, 0) },
        series: [{ name: 'NPV', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [1, 0]] }],
        marks: [{ x: s.p, label: 'p' }], dots: isFinite(pStar) && pStar <= 1 ? [{ x: pStar, y: 0, color: 'var(--s1)', label: 'break-even ' + P(pStar, 0), below: true }] : [],
        tipFmt: x => `<b>p = ${P(x, 0)}</b><br>NPV ${fm(-s.c0 + x * v1u / (1 + s.r), 2)}` });
      cmp.innerHTML = `<div class="formula">If the firm had to spend the ${F.n(s.c1, 0)} at year 1 whatever happens:<br>NPV = −${F.n(s.c0, 1)} + [−${F.n(s.c1, 0)} + (${F.n(s.p, 2)} × ${F.n(s.cf, 1)} + ${F.n(1 - s.p, 2)} × ${F.n(s.bad, 1)}) ÷ ${F.n(s.r, 3)}] ÷ ${F.n(1 + s.r, 3)} = <b>${fm(commit, 2)}</b></div>
        <p class="muted">Being able to stop after bad news is worth ${fm(npv - commit, 2)} here. In the bad branch the firm saves the ${F.n(s.c1, 0)} it would otherwise have sunk into a project that earns ${F.n(s.bad, 1)} a year.</p>`;
    }
    buildCtl();
    const badS = slider('Cash flow a year if the news is bad (only used below)', 0, 5, 0.5, s.bad, v => F.n(v, 1), v => { s.bad = v; draw(); });
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Staged investment and expected NPV'),
      h('p', { class: 'lede', html: 'A small first investment today reveals, by the end of year 1, whether the big investment is worth making. Value each branch, weight it by its probability, and discount (slide 234). The big investment is made <b>only</b> after good news.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...UN_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildCtl(); badS.set(s.bad); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, h('h3', null, 'Inputs'), ctl)),
      h('div', null, h('div', { class: 'card' }, kpi, tree),
        h('div', { class: 'card' }, h('h3', null, 'NPV as a function of the probability of success'), chart),
        h('div', { class: 'card' }, h('h3', null, 'Value of being able to stop'), badS, cmp))));
    draw();
  }

  /* =========================================================== WORKING CAPITAL */
  const WC_ITEMS = {
    ca: [['cash', 'Cash'], ['sti', 'Short-term money market investments'], ['ar', 'Accounts receivable'], ['inv', 'Inventory'], ['pre', 'Prepaid expenses']],
    cl: [['ap', 'Accounts payable'], ['std', 'Short-term debt'], ['acc', 'Accrued expenses']]
  };
  const WC_PRESETS = [
    ['Slide 235 company', () => ({ unit: '$ million', cash: 5, sti: 15, ar: 27.5, inv: 15, pre: 2.5, ap: 15, std: 6, acc: 1.5, fa: 60, ltd: 36.5 })],
    ['A supermarket chain on supplier credit', () => ({ unit: '₹ crore', cash: 3, sti: 0, ar: 1, inv: 20, pre: 1, ap: 38, std: 2, acc: 6, fa: 80, ltd: 15 })],
    ['A firm holding a lot of cash', () => ({ unit: '₹ crore', cash: 45, sti: 30, ar: 20, inv: 15, pre: 2, ap: 10, std: 0, acc: 3, fa: 60, ltd: 10 })]];
  const CA_COL = ['var(--s1)', 'var(--s3)', 'var(--s7)', 'var(--s4)', 'var(--text-3)'], CL_COL = ['var(--s2)', 'var(--bad)', 'var(--text-2)'];

  function renderWC(el) {
    let s = WC_PRESETS[0][1]();
    const grid = h('div'), kpi = h('div'), bars = h('div'), msg = h('div');
    function buildGrid() {
      grid.innerHTML = '';
      const col = (list, title) => h('div', null, h('h3', null, title), h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' },
        ...list.map(([k, t]) => h('tr', null, h('td', { style: { textAlign: 'left' } }, t), h('td', null, numIn(s[k], v => { s[k] = v; }, draw, '72px')))))));
      grid.append(col(WC_ITEMS.ca, 'Current assets'), col(WC_ITEMS.cl, 'Current liabilities'),
        h('p', { class: 'faint' }, `Amounts in ${s.unit}. Type over any number.`));
    }
    function draw() {
      const ca = WC_ITEMS.ca.reduce((a, [k]) => a + s[k], 0), cl = WC_ITEMS.cl.reduce((a, [k]) => a + s[k], 0), wc = ca - cl;
      const ta = ca + s.fa, eq = ta - cl - s.ltd;
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${fm(ca)}</div><div class="l">current assets (${s.unit})</div></div>
        <div class="statbox stat"><div class="v">${fm(cl)}</div><div class="l">current liabilities</div></div>
        <div class="statbox stat"><div class="v" style="color:${wc < 0 ? 'var(--bad)' : 'var(--good)'}">${fm(wc)}</div><div class="l">working capital = current assets − current liabilities</div></div></div>
        <div class="formula">Working capital = ${fm(ca)} − ${fm(cl)} = <b>${fm(wc)}</b> ${s.unit}</div>
        <p class="muted">The rest of the balance sheet: fixed assets ${fm(s.fa)}, long-term borrowings ${fm(s.ltd)}, owners' equity ${fm(eq)} (total assets ${fm(ta)}). These are long-term items and are not part of working capital.${s.unit === '$ million' && s.cash === 5 && s.sti === 15 && s.ar === 27.5 && s.inv === 15 && s.pre === 2.5 && s.ap === 15 && s.std === 6 && s.acc === 1.5 && s.fa === 60 && s.ltd === 36.5 ? ' The slide\'s liabilities and equity add up to 115.2, not 125. If the other figures are right, owners\' equity is 66.0, not the 56.2 printed. The working capital is not affected.' : ''}</p>`;
      const mx = Math.max(ca, cl, 1), W = 760, H = 150, X = v => v / mx * (W - 200);
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Current assets and current liabilities" style="width:100%;height:auto">`;
      [['Current assets', WC_ITEMS.ca, CA_COL, 20], ['Current liabilities', WC_ITEMS.cl, CL_COL, 85]].forEach(([lab, list, cols, y]) => {
        let x = 170;
        svg += `<text x="160" y="${y + 26}" text-anchor="end" font-size="13" font-weight="700" fill="var(--text)">${lab}</text>`;
        list.forEach(([k, t], i) => { const w = X(Math.max(0, s[k])); if (w > 0) svg += `<rect x="${x}" y="${y}" width="${w}" height="40" fill="${cols[i]}" stroke="var(--surface)" stroke-width="1"><title>${t}: ${fm(s[k])}</title></rect>`; x += w; });
      });
      svg += '</svg>';
      bars.innerHTML = svg + '<div class="row" style="flex-wrap:wrap;gap:12px;font-size:.8rem">' + WC_ITEMS.ca.map(([k, t], i) => `<span><span style="display:inline-block;width:10px;height:10px;background:${CA_COL[i]};border-radius:2px"></span> ${t} ${fm(s[k])}</span>`).join('') + '</div><div class="row" style="flex-wrap:wrap;gap:12px;font-size:.8rem;margin-top:4px">' + WC_ITEMS.cl.map(([k, t], i) => `<span><span style="display:inline-block;width:10px;height:10px;background:${CL_COL[i]};border-radius:2px"></span> ${t} ${fm(s[k])}</span>`).join('') + '</div>';
      msg.innerHTML = wc >= 0
        ? `<div class="callout good"><b>Positive working capital (${fm(wc)}).</b> The firm's current assets are enough to meet its operating expenses and the short-term debt that falls due soon. The other side: ${fm(wc)} of capital is tied up in running the business${s.ar + s.inv > ca * 0.5 ? `, mostly in unpaid customer bills (${fm(s.ar)}) and stock (${fm(s.inv)})` : ''}. That capital has a cost.</div>`
        : `<div class="callout bad"><b>Negative working capital (${fm(wc)}).</b> Current liabilities are larger than current assets. This can mean a <b>shortage of liquidity</b>: the firm may be forced to sell assets at "fire sale" prices to pay its bills. For a strong firm it can also mean that it <b>runs its business on other people's money</b>: suppliers' credit (payables ${fm(s.ap)}) and accrued expenses such as wages due pay for its stock. Walmart is the class example (slides 237–238).</div>`;
    }
    buildGrid();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Working capital on the balance sheet'),
      h('p', { class: 'lede', html: 'Working capital is the money a firm keeps in short-term assets (cash, money market investments, receivables, inventory, prepaid expenses) less what it owes in the short term (payables, short-term debt, accrued expenses). Start from the slide 235 company, then change the items and watch working capital turn negative.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...WC_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildGrid(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, grid)),
      h('div', null, h('div', { class: 'card' }, kpi, bars), h('div', { class: 'card' }, msg))));
    draw();
  }

  /* =========================================================== CYCLES */
  const CY_PRESETS = [
    ['Class notes (60, 40, 20)', { dio: 60, dso: 40, dpo: 20 }],
    ['Amazon 2012 (slide 244)', { dio: 28.9, dso: 10.6, dpo: 54 }],
    ['Apple FY2015 (slide 246)', { dio: 5.8, dso: 26.8, dpo: 85.6 }],
    ['Samsung FY2015 (slide 246)', { dio: 53.4, dso: 45.4, dpo: 20.8 }]];

  function timelineSvg(dio, dso, dpo) {
    const oc = dio + dso, ccc = oc - dpo, end = Math.max(oc, dpo, 1) * 1.06;
    const W = 900, x0 = 30, x1 = W - 30, X = v => x0 + v / end * (x1 - x0), Y = 150;
    const anc = v => X(v) < x0 + 70 ? 'start' : X(v) > x1 - 70 ? 'end' : 'middle';
    // labels above the line: buy (0), sale (DIO), customer pays (OC); move one up a level when two would overlap
    const up = [[0, 'Buy raw material', 'var(--text)'], [dio, 'Sale (on credit)', 'var(--text)'], [oc, 'Customer pays', 'var(--s3)']];
    const lvl = [0, 0, 0];
    if (X(dio) - X(0) < 150) lvl[1] = 1;
    if (X(oc) - X(dio) < 150) lvl[2] = lvl[1] ? 0 : 1;
    if (lvl[2] === lvl[0] && X(oc) - X(0) < 150) lvl[2] = 2;
    const label = (v, lab, col, y) => `<text x="${X(v)}" y="${y}" text-anchor="${anc(v)}" font-size="15" font-weight="700" fill="${col}">${lab}</text>
      <text x="${X(v)}" y="${y + 16}" text-anchor="${anc(v)}" font-size="13" fill="var(--text-2)">day ${dd(v, 1)}</text>`;
    const tick = (v, col) => `<line x1="${X(v)}" y1="${Y - 9}" x2="${X(v)}" y2="${Y + 9}" stroke="${col || 'var(--text)'}" stroke-width="2.5"/>`;
    const brace = (a, b, y, lab, col) => b - a < 1e-9 ? '' : `<path d="M${X(a)} ${y} L${X(a)} ${y + (y < Y ? 7 : -7)} L${X(b)} ${y + (y < Y ? 7 : -7)} L${X(b)} ${y}" fill="none" stroke="${col}" stroke-width="2.5"/>
      <text x="${(X(a) + X(b)) / 2}" y="${y + (y < Y ? -5 : 19)}" text-anchor="middle" font-size="14" font-weight="700" fill="${col}">${lab}</text>`;
    const lo = Math.min(dpo, oc), hi = Math.max(dpo, oc), mid = (X(lo) + X(hi)) / 2;
    return `<svg viewBox="0 0 ${W} 300" role="img" aria-label="Timeline of the operating and cash conversion cycles" style="width:100%;height:auto">
      <rect x="${X(lo)}" y="${Y - 7}" width="${Math.max(0, X(hi) - X(lo))}" height="14" fill="${ccc >= 0 ? 'var(--bad)' : 'var(--good)'}" opacity=".35"/>
      <line x1="${x0}" y1="${Y}" x2="${x1}" y2="${Y}" stroke="var(--text-2)" stroke-width="2"/>
      ${brace(0, dio, Y - 24, 'DIO ' + dd(dio), 'var(--s1)')}${brace(dio, oc, Y - 24, 'DSO ' + dd(dso), 'var(--s3)')}
      ${brace(0, dpo, Y + 26, 'DPO ' + dd(dpo), 'var(--s2)')}
      ${tick(0)}${tick(dio)}${tick(oc, 'var(--s3)')}${tick(dpo, 'var(--s2)')}
      ${up.map(([v, lab, col], i) => label(v, lab, col, Y - 62 - lvl[i] * 36)).join('')}
      ${label(dpo, 'Pay supplier', 'var(--s2)', Y + 70)}
      <text x="${Math.min(Math.max(mid, 230), W - 230)}" y="${Y + 128}" text-anchor="middle" font-size="15" font-weight="700" fill="${ccc >= 0 ? 'var(--bad)' : 'var(--good)'}">${ccc >= 0 ? `Cash conversion cycle: ${dd(ccc)} days in which the firm's own money is tied up` : `Cash conversion cycle ${dd(ccc)} days: customers pay ${dd(-ccc)} days before the supplier is paid`}</text></svg>`;
  }

  function renderCycle(el) {
    const s = Object.assign({}, CY_PRESETS[0][1]);
    const tl = h('div'), kpi = h('div'), msg = h('div');
    const sl = {
      dio: slider('Days inventory outstanding (DIO)', 0, 200, 0.1, s.dio, v => dd(v) + ' days', v => { s.dio = v; draw(); }),
      dso: slider('Days sales outstanding (DSO)', 0, 120, 0.1, s.dso, v => dd(v) + ' days', v => { s.dso = v; draw(); }),
      dpo: slider('Days payables outstanding (DPO)', 0, 200, 0.1, s.dpo, v => dd(v) + ' days', v => { s.dpo = v; draw(); })
    };
    function draw() {
      const oc = s.dio + s.dso, ccc = oc - s.dpo;
      tl.innerHTML = timelineSvg(s.dio, s.dso, s.dpo);
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${dd(oc)}</div><div class="l">operating cycle = DIO + DSO (days)</div></div>
        <div class="statbox stat"><div class="v" style="color:${ccc < 0 ? 'var(--good)' : 'var(--text)'}">${dd(ccc)}</div><div class="l">cash conversion cycle = DIO + DSO − DPO (days)</div></div>
        <div class="statbox stat"><div class="v">${s.dio > 0 ? F.n(365 / s.dio, 2) : '–'}</div><div class="l">inventory turnover = 365 ÷ DIO</div></div>
        <div class="statbox stat"><div class="v">${s.dso > 0 ? F.n(365 / s.dso, 2) : '–'}</div><div class="l">receivables turnover = 365 ÷ DSO</div></div>
        <div class="statbox stat"><div class="v">${s.dpo > 0 ? F.n(365 / s.dpo, 2) : '–'}</div><div class="l">payables turnover = 365 ÷ DPO</div></div></div>`;
      msg.innerHTML = ccc >= 0
        ? `<div class="callout">The firm pays its supplier on day ${dd(s.dpo)} but receives cash from its customer only on day ${dd(oc)}. For ${dd(ccc)} days it must fund the stock and the unpaid bill with its own money or a loan. Shorten the cycle by selling stock faster (lower DIO), collecting faster (lower DSO) or paying suppliers later (higher DPO).</div>`
        : `<div class="callout good">A <b>negative</b> cash conversion cycle: the customer pays on day ${dd(oc)}, ${dd(-ccc)} days before the supplier is paid on day ${dd(s.dpo)}. The firm's suppliers fund its stock, and the firm holds its customers' cash for ${dd(-ccc)} days before it has to pay. Amazon and Apple run like this.</div>`;
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'The operating cycle and the cash conversion cycle on a timeline'),
      h('p', { class: 'lede', html: 'The firm buys raw material on day 0, sells the finished goods on credit after DIO days, and is paid DSO days after the sale. That is the <b>operating cycle</b>. If the supplier gives credit, the firm pays on day DPO, so its own money is tied up only for the <b>cash conversion cycle</b>, DIO + DSO − DPO. Move the sliders or load a class example.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...CY_PRESETS.map(([t, v]) => h('button', { class: 'btn small', onclick: () => { Object.assign(s, v); Object.keys(sl).forEach(k => sl[k].set(s[k])); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, h('div', { class: 'grid g3' }, sl.dio, sl.dso, sl.dpo), tl, kpi, msg));
    draw();
    renderFromAccounts(el);
  }

  const AC_PRESETS = [
    ['A sample manufacturer', () => ({ unit: '₹ crore', mode: 'pur', rev: 500, cogs: 350, i0: 40, i1: 50, r0: 60, r1: 70, p0: 30, p1: 36 })],
    ['Apple FY2015 (slide 246)', () => ({ unit: '$ billion', mode: 'cogs', rev: 233.7, cogs: 140.1, i0: 2.2, i1: 2.2, r0: 17.2, r1: 17.2, p0: 32.8, p1: 32.8 })],
    ['Samsung FY2015 (slide 246)', () => ({ unit: '$ billion', mode: 'cogs', rev: 177.4, cogs: 109.2, i0: 16, i1: 16, r0: 22, r1: 22, p0: 6.2, p1: 6.2 })]];

  function renderFromAccounts(el) {
    let s = AC_PRESETS[0][1]();
    const grid = h('div'), out = h('div'), modeBox = h('div');
    function buildGrid() {
      grid.innerHTML = '';
      const row = (t, k) => h('tr', null, h('td', { style: { textAlign: 'left' } }, t), h('td', null, numIn(s[k], v => { s[k] = v; }, draw)));
      const row2 = (t, a, b) => h('tr', null, h('td', { style: { textAlign: 'left' } }, t), h('td', null, numIn(s[a], v => { s[a] = v; }, draw)), h('td', null, numIn(s[b], v => { s[b] = v; }, draw)));
      grid.append(h('div', { class: 'grid g2' },
        h('div', null, h('h3', null, 'Profit and loss (year)'), h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' }, row('Revenue', 'rev'), row('Cost of goods sold (COGS)', 'cogs')))),
        h('div', null, h('h3', null, 'Balance sheet'), h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' }, h('tr', null, h('th', null, ''), h('th', null, 'Start of year'), h('th', null, 'End of year')),
          row2('Inventory', 'i0', 'i1'), row2('Accounts receivable', 'r0', 'r1'), row2('Accounts payable', 'p0', 'p1'))))),
        h('p', { class: 'faint' }, `Amounts in ${s.unit}. For Apple and Samsung the slide gives only the average balances, so the start and end of the year are set equal to them.`));
      modeBox.innerHTML = '';
      modeBox.append(h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Payables are compared with')), seg([{ v: 'pur', t: 'Purchases (class formula)' }, { v: 'cogs', t: 'COGS (when purchases are not known)' }], s.mode, v => { s.mode = v; draw(); })));
    }
    function draw() {
      const aI = (s.i0 + s.i1) / 2, aR = (s.r0 + s.r1) / 2, aP = (s.p0 + s.p1) / 2;
      const cpd = s.cogs / 365, rpd = s.rev / 365, pur = s.cogs + s.i1 - s.i0, base = s.mode === 'pur' ? pur : s.cogs;
      const dio = aI / cpd, dso = aR / rpd, dpo = aP / (base / 365), oc = dio + dso, ccc = oc - dpo;
      const d2 = x => F.n(x, s.unit === '$ billion' ? 1 : 1), n4 = x => F.n(x, 4);
      out.innerHTML = `<div class="tblwrap"><table class="tbl">
        <tr><th style="text-align:left">Step</th><th style="text-align:left">Formula</th><th>Result</th></tr>
        <tr><td style="text-align:left">Days inventory outstanding</td><td style="text-align:left">average inventory ÷ COGS per day = ${d2(aI)} ÷ (${F.n(s.cogs, 1)} ÷ 365) = ${d2(aI)} ÷ ${n4(cpd)}</td><td><b>${dd(dio)} days</b></td></tr>
        <tr><td style="text-align:left">Days sales outstanding</td><td style="text-align:left">average receivables ÷ revenue per day = ${d2(aR)} ÷ (${F.n(s.rev, 1)} ÷ 365) = ${d2(aR)} ÷ ${n4(rpd)}</td><td><b>${dd(dso)} days</b></td></tr>
        ${s.mode === 'pur' ? `<tr><td style="text-align:left">Purchases</td><td style="text-align:left">COGS + ending inventory − beginning inventory = ${F.n(s.cogs, 1)} + ${F.n(s.i1, 1)} − ${F.n(s.i0, 1)}</td><td><b>${fm(pur, 1)}</b></td></tr>` : ''}
        <tr><td style="text-align:left">Days payables outstanding</td><td style="text-align:left">average payables ÷ ${s.mode === 'pur' ? 'purchases' : 'COGS'} per day = ${d2(aP)} ÷ (${F.n(base, 1)} ÷ 365)</td><td><b>${dd(dpo)} days</b></td></tr>
        <tr><td style="text-align:left">Operating cycle</td><td style="text-align:left">DIO + DSO</td><td><b>${dd(oc)} days</b></td></tr>
        <tr class="hl"><td style="text-align:left">Cash conversion cycle</td><td style="text-align:left">DIO + DSO − DPO</td><td><b>${dd(ccc)} days</b></td></tr>
        <tr><td style="text-align:left">Turnovers (times a year)</td><td style="text-align:left">365 ÷ days</td><td>inventory ${F.n(365 / dio, 2)} · receivables ${F.n(365 / dso, 2)} · payables ${F.n(365 / dpo, 2)}</td></tr></table></div>` +
        (s.mode === 'cogs' && s.unit === '$ billion' ? '<p class="muted">The slide reports DSO, DIO and DPO to one decimal place from the rounded inputs shown. Small differences in the last digit (for example 85.5 here against 85.6 on the slide) come from that rounding.</p>' : '') +
        (s.mode === 'pur' && Math.abs(pur - s.cogs) > 1e-9 ? `<p class="muted">Inventory ${s.i1 > s.i0 ? 'rose' : 'fell'} during the year, so purchases (${fm(pur, 1)}) ${s.i1 > s.i0 ? 'exceed' : 'are below'} COGS (${fm(s.cogs, 1)}). Switch to "COGS" above to see how much the DPO would change: ${dd(aP / (s.cogs / 365))} days.</p>` : '');
    }
    buildGrid();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Calculator'),
      h('h2', null, 'Computing the cycle from the financial statements'),
      h('p', { class: 'lede', html: 'In reality the days are not known directly; they are computed from the annual report (slides 241–243). Each balance is averaged over the year, (beginning + ending) ÷ 2, and compared with the flow it belongs to: inventory with <b>COGS</b>, receivables with <b>revenue</b>, payables with <b>purchases</b>.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...AC_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildGrid(); draw(); } }, t))),
      grid, modeBox, out));
    draw();
  }

  /* =========================================================== TRADE CREDIT */
  const TC_PRESETS = [
    ['net 45', { d: 0, disc: 0, net: 45 }],
    ['2/20 net 60 (class)', { d: 0.02, disc: 20, net: 60 }],
    ['3/10 net 20 (class)', { d: 0.03, disc: 10, net: 20 }],
    ['1/10 net 30', { d: 0.01, disc: 10, net: 30 }]];

  function renderCredit(el) {
    const s = { d: 0.02, disc: 20, net: 60, bank: 0.12, bill: 100 };
    const kpi = h('div'), tl = h('div'), chart = h('div'), msg = h('div');
    const sl = {
      d: slider('Discount for early payment', 0, 0.05, 0.0025, s.d, v => P(v, 2), v => { s.d = v; draw(); }),
      disc: slider('Discount period (pay within … days)', 0, 30, 1, s.disc, v => v + ' days', v => { s.disc = v; if (s.net <= v) { s.net = v + 1; sl.net.set(s.net); } draw(); }),
      net: slider('Credit period: the full bill is due on day', 1, 120, 1, s.net, v => v, v => { s.net = Math.max(v, s.disc + 1); sl.net.set(s.net); draw(); }),
      bank: slider('What the buyer pays its bank (a year)', 0.04, 0.24, 0.0025, s.bank, v => P(v, 2), v => { s.bank = v; draw(); })
    };
    function draw() {
      const early = s.bill * (1 - s.d), gap = s.net - s.disc, per = s.d / (1 - s.d), ear = s.d > 0 ? skipCost(s.d, gap) : 0, simple = per * 365 / gap;
      const terms = s.d > 0 ? `${F.n(s.d * 100, s.d * 100 % 1 ? 2 : 0)}/${s.disc} net ${s.net}` : `net ${s.net}`;
      const W = 900, x0 = 40, x1 = W - 40, X = v => x0 + v / Math.max(s.net, 1) * (x1 - x0);
      tl.innerHTML = `<svg viewBox="0 0 ${W} 150" role="img" aria-label="Timeline of the trade credit terms" font-size="15" style="width:100%;height:auto">
        <line x1="${x0}" y1="70" x2="${x1}" y2="70" stroke="var(--text-2)" stroke-width="2"/>
        <line x1="${X(0)}" y1="62" x2="${X(0)}" y2="78" stroke="var(--text)" stroke-width="2"/><text x="${X(0)}" y="50" text-anchor="start" font-size="14" font-weight="700" fill="var(--text)">Purchase, day 0</text>
        ${s.d > 0 ? `<line x1="${X(s.disc)}" y1="62" x2="${X(s.disc)}" y2="78" stroke="var(--good)" stroke-width="3"/><text x="${X(s.disc)}" y="105" text-anchor="middle" font-size="14" font-weight="700" fill="var(--good)">Pay ${F.n(early, 2)} by day ${s.disc}</text>
          <text x="${(X(s.disc) + X(s.net)) / 2}" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent)">← OR →</text>` : ''}
        <line x1="${X(s.net)}" y1="62" x2="${X(s.net)}" y2="78" stroke="var(--bad)" stroke-width="3"/><text x="${X(s.net) - 4}" y="105" text-anchor="end" font-size="14" font-weight="700" fill="var(--bad)">Pay ${F.n(s.bill, 0)} by day ${s.net}</text>
        <text x="${W / 2}" y="138" text-anchor="middle" font-size="14" fill="var(--text-2)">Terms "${terms}" on a bill of ${F.n(s.bill, 0)}</text></svg>`;
      if (s.d <= 0) {
        kpi.innerHTML = `<div class="formula">"net ${s.net}": the customer pays the full ${s.bill} on day ${s.net}. Paying earlier brings no discount.</div>`;
        msg.innerHTML = '<div class="callout">With no discount there is no reason to pay before the due date: the supplier\'s credit is free until day ' + s.net + '. Add a discount with the slider to see what paying late then costs.</div>';
        chart.innerHTML = '';
        return;
      }
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${P(per, 3)}</div><div class="l">cost of waiting ${gap} more days: ${F.n(s.bill - early, 2)} ÷ ${F.n(early, 2)}</div></div>
        <div class="statbox stat"><div class="v" style="color:var(--bad)">${P(ear)}</div><div class="l">effective annual cost of skipping the discount</div></div>
        <div class="statbox stat"><div class="v">${P(s.bank)}</div><div class="l">what the buyer's bank charges</div></div></div>
        <div class="formula">Skip the discount = borrow ${F.n(early, 2)} from the supplier for ${gap} days and pay back ${F.n(s.bill, 0)}<br>
        Rate for ${gap} days = ${F.n(s.bill - early, 2)} ÷ ${F.n(early, 2)} = ${P(per, 4)}<br>
        Effective annual cost = (1 + ${F.n(per, 6)})<sup>365/${gap}</sup> − 1 = <b>${P(ear)}</b></div>
        <p class="muted">There are 365 ÷ ${gap} = ${F.n(365 / gap, 3)} periods of ${gap} days in a year, and the rate compounds over them. Multiplying instead, ${P(per, 3)} × ${F.n(365 / gap, 3)} = ${P(simple)}, ignores the compounding and understates the cost.</p>`;
      msg.innerHTML = ear > s.bank
        ? `<div class="callout good"><b>Take the discount.</b> Paying on day ${s.net} costs ${P(ear)} a year, more than the ${P(s.bank)} the bank charges. A buyer short of cash should borrow from the bank on day ${s.disc} and pay ${F.n(early, 2)}.</div>`
        : `<div class="callout bad"><b>Skip the discount.</b> Paying on day ${s.net} costs ${P(ear)} a year, less than the ${P(s.bank)} the bank charges. The supplier's credit is the cheaper loan, so pay the full bill on day ${s.net}.</div>`;
      // show the curve from the shortest credit period whose cost fits on the chart
      const ymax = Math.min(2.5, Math.max(ear, s.bank, skipCost(s.d, 30)) * 1.25);
      let g0 = 1; while (skipCost(s.d, g0) > ymax && g0 < 100) g0++;
      const xmin = s.disc + g0, xmax = Math.max(150, s.net + 10);
      const pts = []; for (let n = xmin; n <= xmax; n++) pts.push([n, skipCost(s.d, n - s.disc)]);
      lineChart(chart, { width: 900, height: 260, aria: 'Annual cost of skipping the discount against the credit period', x: { min: xmin, max: xmax, fmt: v => 'day ' + v, label: `Day the full bill is due (discount ${P(s.d, 2)} within ${s.disc} days)` }, y: { min: 0, max: ymax, fmt: v => P(v, 0) },
        series: [{ name: 'Cost of skipping', color: 'var(--s1)', width: 3, data: pts }, { name: 'Bank rate', color: 'var(--s3)', width: 2, dash: '5 4', data: [[xmin, s.bank], [xmax, s.bank]] }],
        dots: s.net >= xmin ? [{ x: s.net, y: ear, color: 'var(--s1)', label: P(ear, 1) }] : [],
        tipFmt: x => `<b>net ${x}</b><br>cost of skipping ${P(skipCost(s.d, x - s.disc), 2)} a year<br>bank ${P(s.bank, 2)}` });
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Trade credit terms and the cost of skipping a discount'),
      h('p', { class: 'lede', html: 'Suppliers state their terms in a short code. "<b>net 45</b>": the customer pays the full bill within 45 days. "<b>2/20 net 60</b>": a 2% discount if the customer pays within 20 days, otherwise the full bill by day 60 (slide 251). A customer who skips the discount is in effect borrowing from the supplier for the extra days. The time-value tools of Sessions 1–10 turn that into a yearly rate.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Terms:'), ...TC_PRESETS.map(([t, v]) => h('button', { class: 'btn small', onclick: () => { Object.assign(s, v); Object.keys(v).forEach(k => sl[k] && sl[k].set(s[k])); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, h('div', { class: 'grid g2' }, sl.d, sl.disc, sl.net, sl.bank), tl, kpi),
      h('div', { class: 'card' }, msg, chart));
    draw();
  }

  /* =========================================================== REAL WORLD */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S17_REAL) window.S17_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPTS */
  const QUIZ = [
    { q: 'Rights and a test well cost 11 today. There is a 40% chance of oil. If found, the firm spends 20 at year 1 and then earns 9 a year for ever from year 2. r = 15%. What is the NPV?', opts: ['−11 + 0.4 × 60 ÷ 1.15 = 9.87', '−11 + 0.4 × (−20 + 60) ÷ 1.15 = 2.91', '−11 − 20 ÷ 1.15 + 0.4 × 60 ÷ 1.15 = −7.52', '−11 + 0.4 × (−20 + 60) = 5.00'], a: 1,
      why: 'At year 1, with oil: −20 + 9 ÷ 0.15 = 40. That happens with probability 0.4; otherwise nothing more is spent. NPV = −11 + 0.4 × 40 ÷ 1.15 = 2.91 (slide 234).',
      whyWrong: { 0: 'This forgets the 20 that must be spent to develop the field.', 2: 'This spends the 20 even when there is no oil. The firm develops the field only if it finds oil.', 3: 'The year-1 value must be discounted back to today.' } },
    { q: 'Take the oil example in Q1. Suppose the chance of oil were 50% instead of 40%. Everything else stays the same. What would the NPV be?', opts: ['−11 + 0.5 × 40 ÷ 1.15 = 6.39', '−11 + 0.5 × 60 ÷ 1.15 = 15.09', '−11 + 0.5 × 40 = 9.00', '2.91: the NPV does not depend on the chance'], a: 0,
      why: 'The value at year 1 if oil is found is still −20 + 9 ÷ 0.15 = 40. NPV = −11 + 0.5 × 40 ÷ 1.15 = 6.39. A higher chance of success raises the NPV.',
      whyWrong: { 1: 'This leaves out the 20 that must be spent to develop the field.', 2: 'The year-1 value must be discounted to today.', 3: 'The chance weights the good branch; it changes the NPV.' } },
    { q: 'The slide 235 company has current assets of $65 million and current liabilities of $22.5 million. Its long-term borrowings are $36.5 million. What is its working capital?', opts: ['$42.5 million', '$6.0 million', '$87.5 million', '$28.5 million'], a: 0,
      why: 'Working capital = current assets − current liabilities = 65 − 22.5 = $42.5 million. Long-term borrowings are not current liabilities, so they do not enter working capital.',
      whyWrong: { 1: '6.0 = 65 − 22.5 − 36.5 also subtracts the long-term borrowings, which are not due within the year.', 2: '87.5 adds the two instead of subtracting.', 3: '28.5 = 65 − 36.5 uses the long-term borrowings in place of the current liabilities.' } },
    { q: 'Which of these is <b>not</b> a working capital account?', opts: ['Accrued expenses, such as wages due', 'Short-term money market investments', 'Long-term borrowings', 'Prepaid expenses'], a: 2,
      why: 'Working capital accounts are the current assets (cash, short-term investments, receivables, inventory, prepaid expenses) and the current liabilities (payables, short-term debt, accrued expenses). Long-term borrowings are due after more than a year.',
      whyWrong: { 0: 'Accrued expenses are a current liability: wages and other bills already owed but not yet paid.', 1: 'Short-term money market investments are a current asset, almost as good as cash.', 3: 'Prepaid expenses (for example rent paid in advance) are a current asset.' } },
    { q: 'A firm\'s working capital is negative. Which statement is right?', opts: ['It must be about to fail', 'It could be short of liquidity, or it could be running its business on suppliers\' credit, as Walmart does', 'It has made an accounting error: working capital cannot be negative', 'It holds too much cash'], a: 1,
      why: 'Slide 236: negative working capital can mean a shortage of liquidity (bills it cannot pay, or assets sold at fire-sale prices). For a strong firm it can also mean that suppliers\' credit and accrued expenses pay for its stock: it runs the business on other people\'s money.',
      whyWrong: { 0: 'Walmart has had negative working capital for years without failing.', 2: 'Current liabilities can exceed current assets; nothing is wrong with the accounts.', 3: 'Holding a lot of cash raises current assets and makes working capital more positive.' } },
    { q: 'Walmart pays for its purchases after 45 days, and only if it has sold the goods. It sells the goods in about 10 to 15 days. What does this give Walmart?', opts: ['About a month of interest-free cash from its customers before it pays its suppliers', 'A longer operating cycle', 'Higher inventory', 'A positive cash conversion cycle of 30 days'], a: 0,
      why: 'Walmart collects cash from shoppers within 10–15 days and pays the supplier on day 45: about 30 days in which it holds the cash for free (slide 238). Its treasury can use that cash in the meantime.',
      whyWrong: { 1: 'Selling in 10–15 days makes the operating cycle short, not long.', 2: 'Fast selling means low inventory.', 3: 'Paying on day 45 after collecting by day 15 makes the cycle negative, about −30 days.' } },
    { q: 'A firm holds raw material and goods for 60 days. Its customers pay 40 days after the sale. It pays its supplier on day 20. What are its operating cycle and cash conversion cycle?', opts: ['100 and 80 days', '100 and 120 days', '80 and 100 days', '60 and 40 days'], a: 0,
      why: 'Operating cycle = DIO + DSO = 60 + 40 = 100 days. Cash conversion cycle = DIO + DSO − DPO = 100 − 20 = 80 days (class notes).',
      whyWrong: { 1: '120 adds the DPO. Paying the supplier later shortens the cash cycle, so the DPO is subtracted.', 2: 'The two are the wrong way round: the operating cycle is the longer one.', 3: '60 and 40 are the DIO and the DSO.' } },
    { q: 'Why is days inventory outstanding computed with cost of goods sold (COGS) per day, not revenue per day?', opts: ['Because revenue is not reported', 'Because inventory is recorded at cost, so it is compared with the cost of the goods used up each day', 'Because COGS is always larger than revenue', 'It does not matter which one is used'], a: 1,
      why: 'DIO = average inventory ÷ COGS per day. Inventory sits on the balance sheet at cost, so it is compared with the flow at cost. Receivables are amounts customers owe at selling prices, so DSO uses revenue per day.',
      whyWrong: { 0: 'Revenue is always reported; it is the wrong flow for inventory.', 2: 'COGS is normally smaller than revenue: the difference is the gross profit.', 3: 'Dividing by revenue understates the days whenever the firm makes a gross profit.' } },
    { q: 'COGS for the year is ₹500 crore. Inventory was ₹60 crore at the start of the year and ₹80 crore at the end. What were the purchases?', opts: ['₹520 crore', '₹480 crore', '₹500 crore', '₹640 crore'], a: 0,
      why: 'Purchases = COGS + ending inventory − beginning inventory = 500 + 80 − 60 = ₹520 crore (slide 243). The firm used 500 of goods and added 20 to its stock, so it bought 520.',
      whyWrong: { 1: '480 subtracts the increase in stock. A rise in inventory means the firm bought more than it used.', 2: 'COGS equals purchases only when inventory does not change.', 3: '640 adds both inventory balances.' } },
    { q: 'A firm\'s DIO is 91.25 days. What is its inventory turnover?', opts: ['4 times a year', '0.25 times a year', '91.25 times a year', '5 times a year'], a: 0,
      why: 'Inventory turnover = 365 ÷ DIO = 365 ÷ 91.25 = 4. The stock is sold and replaced four times a year.',
      whyWrong: { 1: '0.25 = 91.25 ÷ 365 is the fraction of a year that stock waits.', 2: '91.25 is the number of days, not the turnover.', 3: '5 = 365 ÷ 73 would need a DIO of 73 days.' } },
    { q: 'In 2012 Amazon held inventory for 28.9 days, collected from customers in 10.6 days and paid its suppliers in 54 days. What does its cash conversion cycle of about −14 days mean?', opts: ['Amazon receives cash from its customers about 14 days before it pays its suppliers', 'Amazon pays its suppliers 14 days before it is paid', 'Amazon\'s inventory is 14 days old', 'Amazon loses money on every sale'], a: 0,
      why: '28.9 + 10.6 − 54 = −14.5 days (the slide says −14). The cash from a sale arrives about two weeks before the supplier must be paid, so suppliers finance Amazon\'s stock.',
      whyWrong: { 1: 'That would be a positive cycle of 14 days.', 2: 'The inventory period is 28.9 days.', 3: 'The cycle measures timing, not profit.' } },
    { q: 'Slide 247 explains why Apple\'s DSO is much lower than Samsung\'s. What is the reason?', opts: ['Apple has a large retail business, so much of its revenue is paid at once, in cash or by card', 'Apple holds more inventory', 'Apple pays its suppliers sooner', 'Apple charges lower prices'], a: 0,
      why: 'Apple sells through its own stores and gets paid at once for a large share of sales. Samsung sells mainly through distributors, and its component business sells to other firms, which expect credit.',
      whyWrong: { 1: 'Apple holds far less inventory (5.8 days against 53.4), and inventory does not affect DSO.', 2: 'Apple pays its suppliers much later (85.6 days against 20.8).', 3: 'Prices do not explain how quickly customers pay.' } },
    { q: 'A supplier\'s terms are "net 45". What do they mean?', opts: ['The customer must pay the full bill within 45 days', 'The customer gets a 45% discount', 'The customer must pay 45% now', 'The customer pays interest after 45 days'], a: 0,
      why: '"net 45": no discount; the full amount is due 45 days after the purchase. A ₹100 purchase today is paid as ₹100 on day 45 (class notes).',
      whyWrong: { 1: 'A discount would be written first, as in "2/10 net 45".', 2: 'Nothing is paid now; the whole bill is due on day 45.', 3: 'The terms say nothing about interest.' } },
    { q: 'The terms are "2/20 net 60". A buyer skips the discount and pays on day 60. What is the effective annual cost of that choice (365-day year)?', opts: ['About 20.2% a year', 'About 2% a year', 'About 18.6% a year', 'About 12.4% a year'], a: 0,
      why: 'The buyer pays 100 on day 60 instead of 98 on day 20: 2 ÷ 98 = 2.04% for 40 days. Annual cost = 1.0204<sup>365/40</sup> − 1 = 20.24%.',
      whyWrong: { 1: '2% is the cost for 40 days, not for a year.', 2: '18.6% = 2.04% × 365 ÷ 40 ignores the compounding over the 9.125 periods in a year.', 3: '12.4% = 2.04% × 365 ÷ 60. It uses the full 60 days, and it also ignores compounding. The extra time bought is only 60 − 20 = 40 days.' } },
    { q: 'A firm\'s supplier offers 1/10 net 40. The firm now skips the discount and pays on day 40. If it starts taking the discount and pays on day 10, what happens to its cash conversion cycle, and is that bad?', opts: ['The cycle rises by 30 days, but that is fine if the bank lends for less than the cost of skipping the discount', 'The cycle falls by 30 days, which is always good', 'The cycle does not change', 'The cycle rises, so the firm should never take the discount'], a: 0,
      why: 'Paying on day 10 cuts the DPO by 30 days, so the CCC rises by 30 days. But the supplier\'s credit was expensive: 1 ÷ 99 for 30 days is about 13.0% a year. If the bank charges less, taking the discount and borrowing makes the firm better off. A shorter cycle is good only if the credit behind it is cheap.',
      whyWrong: { 1: 'A lower DPO makes the cycle longer, not shorter.', 2: 'The DPO is part of the cycle, so the cycle changes.', 3: 'A longer cycle can be worth it when it replaces an expensive loan with a cheaper one.' } }
  ];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s17-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each rule.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's17-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S17_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter amounts without the ₹ sign or commas (a negative amount with a minus sign), days as numbers (73.5), percentages as numbers (12 for 12%) and turnovers as decimals (4.06). Answers close to the exact value count as correct: about ±1% for amounts and days (a little tighter where a common slip lands close), ±0.05 percentage points for rates (tighter where noted) and ±0.01 for a turnover. Rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S17 = { mount, TABS, go };
})();
