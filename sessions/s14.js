/* Session 14: evaluating investments with incremental cash flows. UI module. */
(function () {
  'use strict';
  const { $, $$, h, F, Store, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const SN = 14;
  const npvOf = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const fm = (x, big) => (x == null || !isFinite(x)) ? '–' : (x < -1e-9 ? '−' : '') + (big ? F.big(Math.abs(x), 2) : F.n(Math.abs(x), 2 + (Math.abs(x) < 10 && Math.abs(x) % 1 ? 2 : 0)));

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'incremental', t: 'Incremental or not?' },
    { id: 'builder', t: 'Project cash-flow builder' },
    { id: 'timing', t: 'Timing & inflation' },
    { id: 'real', t: 'Real-world inputs' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderIncremental($('#panel-incremental'));
    renderBuilder($('#panel-builder'));
    renderTiming($('#panel-timing'));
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
    const NOTES = window.S14_NOTES || {};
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
  const openCase = id => { go('cases'); setTimeout(() => { const t = $('#prob-' + id); if (t) { t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); } }, 50); };

  /* =========================================================== START */
  function renderStart(el) {
    el.append(h('div', { class: 'card hero' },
      h('div', { class: 'kicker' }, 'Session 14 · Evaluating investments'),
      h('h1', null, 'Incremental cash flows in project evaluation'),
      h('p', { class: 'lede', html: 'A project is worth the present value of the cash flows it adds to the company, discounted at a rate that matches their risk. This session is about getting those cash flows right: only <b>incremental</b> cash flows count, always <b>after tax</b>, including <b>working capital</b> and the <b>sale of assets</b> at the end, with inflation and financing handled consistently. It ends with a question that a positive NPV does not answer: <b>when</b> to invest.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('incremental') }, 'Sort the cash flows →'),
        h('button', { class: 'btn', onclick: () => go('builder') }, 'Build a project NPV'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · Current Indian inputs for project evaluation'),
      h('div', { class: 'grid g3' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '25.17%'), h('div', { class: 'l' }, 'corporate tax rate most large companies pay (22% + surcharge + cess)')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '15%'), h('div', { class: 'l' }, 'tax depreciation on most plant and machinery, written-down value')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '6.09%'), h('div', { class: 'l' }, 'CPI inflation, October 2026 (RBI target 4%)'))),
      h('p', { class: 'muted', style: { marginTop: '10px' } }, 'Every rupee of depreciation saves 25 paise of tax for most large Indian companies. A 15% written-down-value rate means a machine is written off fastest in its first years, which is when that saving is worth most. And with inflation running at 6%, mixing real and nominal numbers can change a decision. The Real-world inputs tab explains each figure and its source.')));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · Summary of the session'),
      h('div', { class: 'pipe' },
        ...[['1', 'With minus without', 'Only incremental cash flows count'],
        ['2', 'Leave out', 'Sunk costs, allocated overheads, interest'],
        ['3', 'Put in', 'Opportunity costs, side effects'],
        ['4', 'After tax', 'Profit × (1 − T) + T × depreciation'],
        ['5', 'Working capital', 'Outflow as it builds, inflow at the end'],
        ['6', 'The end', 'Sale value after tax, clean-up costs'],
        ['7', 'Discount', 'Inflation: real and nominal cash flows and rates'],
        ['8', 'Timing', 'Best start date = highest value today']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));
  }

  /* =========================================================== INCREMENTAL OR NOT */
  const ITEMS = [
    ['₹20 lakh paid last year for a market survey of ice-cream demand', false, 'Sunk. It has been paid and will not come back whatever Mewar Dairy decides, so it is the same with or without the project.'],
    ['A cold store Mewar Dairy owns, which it could rent out for ₹6 lakh a year', true, 'Opportunity cost. Using the cold store means giving up ₹6 lakh of rent a year: a real cost of the project, even though no bill arrives.'],
    ['Its kulfi sales will fall, cutting the kulfi cash flow by ₹4 lakh a year', true, 'Cannibalisation. The company as a whole loses this cash flow only because of the project.'],
    ['Ice-cream buyers will also buy more milkshakes, worth ₹1.5 lakh a year', true, 'A complementary (positive) side effect, caused by the project.'],
    ['Head office will charge the new line ₹3 lakh a year as its share of existing head-office costs', false, 'An allocated overhead. Total head-office costs do not change, so nothing extra is spent.'],
    ['A new supervisor hired only for the ice-cream line, ₹5 lakh a year', true, 'A real extra cost: this salary is paid only if the project goes ahead. Overheads that the project actually adds do count.'],
    ['Interest on the bank loan taken to buy the freezers', false, 'Financing. The cost of debt is already in the WACC used as the discount rate. Subtracting interest too would count it twice.'],
    ['Depreciation of the freezers, as a cash outflow', false, 'Depreciation is not paid to anyone, so it is not a cash outflow. (Its tax saving is a cash flow: see the next item.)'],
    ['The tax saved because the freezers are depreciated', true, 'Depreciation lowers taxable profit, so tax falls by tax rate × depreciation. That saving is real cash.'],
    ['Extra stock of milk and sugar, and money owed by shops (working capital)', true, 'Cash tied up in working capital is an outflow when it builds up, and an inflow when it is released at the end.'],
    ['The price the freezers fetch when the line closes, after tax on any gain', true, 'The sale value at the end, net of tax on the gain (or plus the tax saved on a loss), is a cash inflow.'],
    ['Dividends Mewar Dairy will pay its shareholders out of the line\'s profits', false, 'Paying dividends is a financing decision: how the cash is handed back to the owners. It is not a cash flow of the project.']];

  function renderIncremental(el) {
    const ans = {};
    const list = h('div'), tally = h('span', { class: 'muted' });
    const upd = () => { const done = Object.keys(ans).length, right = ITEMS.filter((it, i) => ans[i] === it[1]).length; tally.textContent = done ? `${right} of ${done} sorted correctly (${ITEMS.length} items)` : `${ITEMS.length} items to sort`; };
    function drawList() {
      list.innerHTML = '';
      ITEMS.forEach(([t, inc, why], i) => {
        const fb = h('div');
        const row = h('div', { class: 'card tight', style: { margin: '8px 0' } },
          h('div', { style: { fontWeight: 600, marginBottom: '6px' }, html: `${i + 1}. ${t}` }));
        const pick = v => { ans[i] = v; show(); upd(); };
        const bIn = h('button', { class: 'btn small', onclick: () => pick(true) }, 'Include'), bOut = h('button', { class: 'btn small', onclick: () => pick(false) }, 'Leave out');
        function show() {
          bIn.classList.toggle('primary', ans[i] === true); bOut.classList.toggle('primary', ans[i] === false);
          fb.innerHTML = '';
          if (ans[i] == null) return;
          const ok = ans[i] === inc;
          fb.append(h('div', { class: 'callout ' + (ok ? 'good' : 'bad'), html: (ok ? '<b>✓ Right: ' : '<b>✗ Not quite: ') + (inc ? 'include.</b> ' : 'leave out.</b> ') + why }));
        }
        row.append(h('div', { class: 'row' }, bIn, bOut), fb);
        list.append(row); show();
      });
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Sorting exercise'),
      h('h2', null, 'Mewar Dairy ice-cream launch: identifying incremental cash flows'),
      h('p', { class: 'lede', html: 'For each item, ask one question: <b>would the company\'s cash flow be different without the project?</b> Press Include or Leave out to see the explanation.' }),
      h('div', { class: 'row' }, tally, h('button', { class: 'btn small', onclick: () => { Object.keys(ans).forEach(k => delete ans[k]); drawList(); upd(); } }, 'Start again'))));
    el.append(list);
    drawList(); upd();
    renderClassExamples(el);
  }

  function renderClassExamples(el) {
    const ann = (c, r, n) => c * (1 - Math.pow(1 + r, -n)) / r;
    const EX = [
      { k: 'ex1', t: 'Example 1: sunk cost', unit: 'million', lede: 'A half-built project has already taken 5 million. Finishing it costs 3 million today; it could instead be sold for scrap for 4.5 million today. Finished, it pays 10.5 million in one year. r = 12%. (The 5 million already spent is sunk and plays no part.)',
        opts: [['scrap', 'Count the 4.5 million scrap value given up', true]],
        calc: o => { const I = 3 + (o.scrap ? 4.5 : 0); return { v: -I + 10.5 / 1.12, f: `NPV = −(3${o.scrap ? ' + 4.5' : ''}) + 10.5 ÷ 1.12 = −${F.n(I, 1)} + 9.375` }; } },
      { k: 'ex2', t: 'Example 2: side effects', unit: 'million', lede: 'A new Pepsi flavour (all figures after tax). Investment 5 million; it earns 3 million a year for four years. 1 million a year of that comes from customers who would have bought regular Pepsi; buyers also spend 0.25 million a year more on Lays in years 1 and 2. r = 12%.',
        opts: [['can', 'Subtract the 1 million a year of lost Pepsi sales (cannibalisation)', true], ['lays', 'Add the extra Lays sales (complementary)', true]],
        calc: o => { const cf = [0, 1, 2, 3, 4].map(t => t === 0 ? -5 : 3 - (o.can ? 1 : 0) + (o.lays && t <= 2 ? 0.25 : 0)); return { v: npvOf(cf, 0.12), f: `Cash flows: ${cf.map(c => F.n(c, 2)).join(', ')}` }; } },
      { k: 'ex3', t: 'Example 3: opportunity cost', unit: 'million', lede: 'A new Maruti assembly line on land that could otherwise be rented out for 15 million a year. It makes 120 cars a year at ₹3,00,000 after-tax profit each (36 million), and the new cars add 10 million a year of after-tax cash flow to Maruti\'s service stations. Investment 100 million, five years, r = 10%.',
        opts: [['rent', 'Subtract the 15 million a year of rent given up', true]],
        calc: o => { const c = 36 + 10 - (o.rent ? 15 : 0); return { v: -100 + ann(c, 0.10, 5), f: `Cash flow = 36 + 10${o.rent ? ' − 15' : ''} = ${c} a year; NPV = −100 + ${c} × 3.7908` }; } },
      { k: 'ex4', t: 'Example 4: allocated overheads', unit: 'million', lede: 'A project earns 2 million a year forever and has its own costs of 1.6 million a year. Accounting will charge it 0.3 million a year of existing overheads, which do not change. r = 10%.',
        opts: [['ovh', 'Subtract the 0.3 million of allocated overheads', false]],
        calc: o => { const c = 2 - 1.6 - (o.ovh ? 0.3 : 0); return { v: c / 0.10, f: `Cash flow = 2 − 1.6${o.ovh ? ' − 0.3' : ''} = ${F.n(c, 1)} a year forever; value = ${F.n(c, 1)} ÷ 0.10` }; } }];
    let cur = EX[0];
    const st = {};
    const body = h('div');
    function draw() {
      body.innerHTML = '';
      cur.opts.forEach(([k]) => { if (st[cur.k + k] == null) st[cur.k + k] = false; });
      const o = {}; cur.opts.forEach(([k]) => o[k] = st[cur.k + k]);
      const right = cur.opts.every(([k, , want]) => o[k] === want);
      const out = cur.calc(o), best = cur.calc(Object.fromEntries(cur.opts.map(([k, , w]) => [k, w])));
      body.append(h('p', { class: 'muted' }, cur.lede));
      cur.opts.forEach(([k, label]) => {
        const cb = h('input', { type: 'checkbox' }); cb.checked = o[k];
        cb.addEventListener('change', () => { st[cur.k + k] = cb.checked; draw(); });
        body.append(h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', margin: '6px 0' } }, cb, h('span', null, label)));
      });
      body.append(h('div', { class: 'formula', html: `${out.f} = <b>${fm(out.v)} ${cur.unit}</b>` }),
        h('div', { class: 'callout ' + (right ? 'good' : 'bad'), html: right ? `<b>This is the class answer: ${F.n(best.v, 3)} ${cur.unit}.</b>` : `<b>A mistake is switched on.</b> The class answer is ${F.n(best.v, 3)} ${cur.unit}; this choice is off by ${F.n(Math.abs(out.v - best.v), 3)}.` }));
    }
    const pick = seg(EX.map(e => ({ v: e.k, t: e.t })), cur.k, v => { cur = EX.find(e => e.k === v); draw(); });
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Class examples'), h('h2', null, 'Effect of each item on the NPV'),
      h('p', { class: 'muted' }, 'Tick or untick each item to see how getting it wrong changes the answer. All boxes start unticked: set them the way the class did.'), pick, body));
    draw();
  }

  /* =========================================================== BUILDER */
  function bhimsen() {
    const units = [5000, 8000, 12000, 10000, 6000], eb = [], sales = [];
    for (let t = 1; t <= 5; t++) { const p = 20 * Math.pow(1.02, t - 1), c = 10 * Math.pow(1.10, t - 1); eb.push((p - c) * units[t - 1]); sales.push(p * units[t - 1]); }
    return { I: 100000, life: 5, method: 'sl', bookEnd: 20000, rate: 0.15, sale: 30000, T: 0.34, r: 0.10, eb, wc: [10000, ...sales.slice(0, 4).map(s => 0.1 * s)], other: [-150000, 0, 0, 0, 0, 150000], unit: '₹', big: true };
  }
  const PRESETS = [
    ['Class example 7 (₹4.63 cr)', () => ({ I: 8, life: 5, method: 'wdv', bookEnd: 0, rate: 0.25, sale: 3, T: 0.30, r: 0.10, eb: [4, 4, 4, 4, 4], wc: [2, 2.5, 3, 3.5, 4], other: [0, 0, 0, 0, 0, 0], unit: '₹ crore', big: false })],
    ['Bhimsen (₹50,032.86)', bhimsen],
    ['Lakme, example 5 (12.75 mn)', () => ({ I: 150, life: 10, method: 'sl', bookEnd: 10, rate: 0.15, sale: 25, T: 0.30, r: 0.10, eb: Array(10).fill(30), wc: Array(10).fill(0), other: Array(11).fill(0), unit: '₹ million', big: false })],
    ['A machine on India\'s tax rules', () => ({ I: 100, life: 5, method: 'wdv', bookEnd: 0, rate: 0.15, sale: 30, T: 0.2517, r: 0.12, eb: [30, 32, 34, 34, 30], wc: [10, 10, 10, 10, 10], other: [0, 0, 0, 0, 0, 0], unit: '₹ crore', big: false })]];
  const MIST = [
    ['depOut', 'Treat depreciation as a cash outflow'],
    ['noDTS', 'Forget the depreciation tax saving'],
    ['noWC', 'Forget to recover working capital at the end'],
    ['noCG', 'Ignore tax on the sale of the asset'],
    ['noOther', 'Leave out the other cash flows (e.g. opportunity cost)'],
    ['int', 'Subtract interest (loan of half the investment at 10%)']];

  function project(s, m) {
    m = m || {};
    const N = s.life, B = [s.I], dep = [0];
    for (let t = 1; t <= N; t++) { const d = s.method === 'sl' ? (s.I - s.bookEnd) / N : B[t - 1] * s.rate; dep.push(d); B.push(B[t - 1] - d); }
    const L = s.wc.slice(0, N).concat([m.noWC ? s.wc[N - 1] : 0]);
    const rows = { inv: [], op: [], dts: [], wc: [], oth: [], sale: [], int: [] };
    for (let t = 0; t <= N; t++) {
      rows.inv.push(t === 0 ? -s.I : 0);
      const e = t === 0 ? 0 : s.eb[t - 1];
      rows.op.push(t === 0 ? 0 : (m.depOut ? (e - dep[t]) * (1 - s.T) : e * (1 - s.T)));
      rows.dts.push(t === 0 || m.noDTS || m.depOut ? 0 : s.T * dep[t]);
      if (m.depOut && !m.noDTS && t > 0) rows.op[t] = (e - dep[t]) * (1 - s.T);
      rows.wc.push(t === 0 ? -L[0] : -(L[t] - L[t - 1]));
      rows.oth.push(m.noOther ? 0 : s.other[t] || 0);
      rows.sale.push(t === N ? (m.noCG ? s.sale : s.sale - s.T * (s.sale - B[N])) : 0);
      rows.int.push(m.int && t > 0 ? -0.5 * s.I * 0.10 * (1 - s.T) : 0);
    }
    const cf = []; for (let t = 0; t <= N; t++) cf.push(Object.values(rows).reduce((a, r) => a + r[t], 0));
    const pv = {}; Object.keys(rows).forEach(k => pv[k] = npvOf(rows[k], s.r));
    return { B, dep, L, rows, cf, npv: npvOf(cf, s.r), pv };
  }

  function renderBuilder(el) {
    let s = PRESETS[0][1]();
    const mist = {};
    const ctl = h('div'), grid = h('div'), kpi = h('div'), tbl = h('div'), chart = h('div'), brk = h('div'), mistBox = h('div');
    const fmtA = x => fm(x, s.big);
    const numIn = (val, on, w) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(+(+val).toFixed(4)), style: { width: w || '100%' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); draw(); } }); return i; };
    const field = (label, inp) => h('div', { class: 'ctl' }, h('label', null, h('span', { html: label })), inp);
    function resize(n) {
      const pad = (a, len, fill) => { a = a.slice(0, len); while (a.length < len) a.push(fill(a)); return a; };
      s.eb = pad(s.eb, n, a => a.length ? a[a.length - 1] : 0);
      s.wc = pad(s.wc, n, a => a.length ? a[a.length - 1] : 0);
      s.other = pad(s.other, n + 1, () => 0);
      s.life = n;
    }
    function buildCtl() {
      ctl.innerHTML = '';
      const life = h('select', { 'aria-label': 'Life in years' }, ...Array.from({ length: 10 }, (_, i) => h('option', { value: i + 1 }, (i + 1) + (i ? ' years' : ' year'))));
      life.value = s.life; life.addEventListener('change', () => { resize(+life.value); buildCtl(); draw(); });
      ctl.append(h('h3', null, 'Inputs'),
        field(`Investment today (${s.unit})`, numIn(s.I, v => s.I = v)),
        field('Life', life),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Depreciation')), seg([{ v: 'sl', t: 'Straight line' }, { v: 'wdv', t: 'WDV' }], s.method, v => { s.method = v; buildCtl(); draw(); })),
        s.method === 'sl' ? field(`Book value at the end of the life (${s.unit})`, numIn(s.bookEnd, v => s.bookEnd = v)) : field('WDV rate (%)', numIn(s.rate * 100, v => s.rate = v / 100)),
        field(`Selling price of the asset at the end (${s.unit})`, numIn(s.sale, v => s.sale = v)),
        field('Tax rate (%)', numIn(s.T * 100, v => s.T = v / 100)),
        field('Discount rate r (%)', numIn(s.r * 100, v => s.r = v / 100)));
      grid.innerHTML = '';
      const N = s.life, yrs = Array.from({ length: N + 1 }, (_, t) => t);
      const t = h('table', { class: 'tbl' });
      t.append(h('tr', null, h('th', null, 'Year'), ...yrs.map(y => h('th', null, String(y)))));
      t.append(h('tr', null, h('td', { style: { minWidth: '150px' } }, 'Profit before depreciation and tax'), h('td', null, ''), ...s.eb.map((v, i) => h('td', null, numIn(v, x => s.eb[i] = x, '84px')))));
      t.append(h('tr', null, h('td', { style: { minWidth: '150px' } }, 'Working capital needed (end of year)'), ...s.wc.map((v, i) => h('td', null, numIn(v, x => s.wc[i] = x, '84px'))), h('td', { class: 'faint' }, '0 (released)')));
      t.append(h('tr', null, h('td', { style: { minWidth: '150px' } }, 'Other cash flows, after tax'), ...s.other.map((v, i) => h('td', null, numIn(v, x => s.other[i] = x, '84px')))));
      grid.append(h('div', { class: 'tblwrap' }, t), h('p', { class: 'faint', style: { fontSize: '.8rem' } }, 'Type over any figure. "Other cash flows" are after-tax amounts such as an opportunity cost: rent given up (negative each year), or the sale value of a building given up today (negative in year 0) and recovered at the end (positive in the last year).'));
    }
    function draw() {
      const R = project(s), W = project(s, mist), any = Object.values(mist).some(Boolean);
      kpi.innerHTML = '';
      kpi.append(h('div', { class: 'statrow' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: R.npv < 0 ? 'var(--bad)' : 'var(--good)' } }, fmtA(R.npv)), h('div', { class: 'l' }, `NPV at ${P(s.r, 1)} (${s.unit})`)),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, fmtA(R.B[s.life])), h('div', { class: 'l' }, 'book value at the end')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, fmtA(R.rows.sale[s.life])), h('div', { class: 'l' }, `sale value after tax (${s.sale >= R.B[s.life] ? 'gain taxed' : 'loss saves tax'})`)),
        any ? h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: 'var(--bad)' } }, fmtA(W.npv)), h('div', { class: 'l' }, `NPV with the mistakes ticked (off by ${fmtA(W.npv - R.npv)})`)) : null));
      const yrs = R.cf.map((_, t) => t), lab = [['inv', 'Investment'], ['op', 'Profit before dep. × (1 − T)'], ['dts', 'Depreciation tax saving'], ['wc', 'Working capital'], ['oth', 'Other cash flows'], ['sale', 'Sale of asset, after tax']];
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th>Year</th>' + yrs.map(t => `<th>${t}</th>`).join('') + '<th>PV</th></tr>' +
        `<tr><td class="faint">Depreciation (not a cash flow)</td>${yrs.map(t => `<td class="faint">${t ? fmtA(R.dep[t]) : ''}</td>`).join('')}<td></td></tr>` +
        lab.map(([k, n]) => `<tr><td>${n}</td>${R.rows[k].map(v => `<td>${Math.abs(v) < 1e-12 ? '' : fmtA(v)}</td>`).join('')}<td>${fmtA(R.pv[k])}</td></tr>`).join('') +
        `<tr class="hl"><td>Net cash flow</td>${R.cf.map(v => `<td>${fmtA(v)}</td>`).join('')}<td>${fmtA(R.npv)}</td></tr>` +
        (any ? `<tr><td style="color:var(--bad)">With the mistakes</td>${W.cf.map(v => `<td style="color:var(--bad)">${fmtA(v)}</td>`).join('')}<td style="color:var(--bad)">${fmtA(W.npv)}</td></tr>` : '') + '</table></div>';
      // NPV breakdown bars
      brk.innerHTML = '';
      const mx = Math.max(...lab.map(([k]) => Math.abs(R.pv[k])), 1e-9);
      lab.forEach(([k, n]) => {
        const v = R.pv[k]; if (Math.abs(v) < 1e-9) return;
        brk.append(h('div', { class: 'sbar-row' }, h('span', null, n), h('div', { class: 'sbar', style: { height: '18px', background: 'transparent' } }, h('div', { style: { flexBasis: (Math.abs(v) / mx * 100) + '%', background: v < 0 ? 'var(--bad)' : 'var(--s1)' } })), h('span', { class: 'val' }, fmtA(v))));
      });
      brk.append(h('div', { class: 'sbar-row', style: { fontWeight: 700 } }, h('span', null, 'NPV'), h('span'), h('span', { class: 'val' }, fmtA(R.npv))));
      drawBars(chart, R.cf, any ? W.cf : null);
    }
    function drawBars(box, cf, wrong) {
      const W = 560, H = 220, pad = 34, n = cf.length, all = cf.concat(wrong || []);
      const mx = Math.max(...all, 0), mn = Math.min(...all, 0), sp = (mx - mn) || 1;
      const y = v => 10 + (mx - v) / sp * (H - 40), bw = (W - pad - 10) / n;
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net cash flow by year" style="width:100%;height:auto"><line x1="${pad}" x2="${W - 5}" y1="${y(0)}" y2="${y(0)}" stroke="var(--border-strong)"/>`;
      cf.forEach((v, t) => {
        const x = pad + t * bw + bw * 0.15, w = bw * (wrong ? 0.35 : 0.7);
        svg += `<rect x="${x}" y="${Math.min(y(v), y(0))}" width="${w}" height="${Math.abs(y(v) - y(0))}" fill="${v < 0 ? 'var(--bad)' : 'var(--s1)'}" rx="2"><title>Year ${t}: ${fmtA(v)}</title></rect>`;
        if (wrong) { const wv = wrong[t]; svg += `<rect x="${x + w + 2}" y="${Math.min(y(wv), y(0))}" width="${w}" height="${Math.abs(y(wv) - y(0))}" fill="var(--s4)" opacity=".8" rx="2"><title>Year ${t}, with mistakes: ${fmtA(wv)}</title></rect>`; }
        svg += `<text x="${pad + t * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--text-2)">Y${t}</text>`;
      });
      svg += '</svg>';
      box.innerHTML = svg + `<p class="faint" style="font-size:.8rem">Net cash flow each year${wrong ? ' (blue/red) and with the mistakes ticked (orange)' : ''}. Hover a bar for its value.</p>`;
    }
    MIST.forEach(([k, t]) => { const cb = h('input', { type: 'checkbox' }); cb.addEventListener('change', () => { mist[k] = cb.checked; draw(); }); mistBox.append(h('label', { style: { display: 'flex', gap: '8px', alignItems: 'center', margin: '5px 0', fontSize: '.9rem' } }, cb, h('span', null, t))); });
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Project cash-flow builder'),
      h('p', { class: 'lede', html: 'Build a project\'s cash flows line by line: operating profit after tax, the depreciation tax saving, working capital, other cash flows such as opportunity costs, and the after-tax sale of the asset at the end. Start from a class example, change any input, then tick a common mistake to see how much it moves the NPV.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildCtl(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, ctl), h('div', { class: 'card' }, h('h3', null, 'Switch on a mistake'), mistBox)),
      h('div', null, h('div', { class: 'card' }, kpi, h('h3', null, 'Year-by-year inputs'), grid),
        h('div', { class: 'card' }, h('h3', null, 'Cash flows and their present values'), tbl, chart),
        h('div', { class: 'card' }, h('h3', null, 'Where the NPV comes from (present values)'), brk))));
    draw();
  }

  /* =========================================================== TIMING & INFLATION */
  function renderTiming(el) {
    const V = [50, 64.4, 77.5, 89.4, 100, 109.4];
    const st = { r: 0.10 };
    const out = h('div'), chart = h('div');
    const rs = slider('Discount rate r', 0.01, 0.30, 0.005, st.r, v => P(v, 1), v => { st.r = v; draw(); });
    function draw() {
      const pv = V.map((v, t) => v / Math.pow(1 + st.r, t)), best = pv.indexOf(Math.max(...pv));
      const g = V.map((v, t) => t ? v / V[t - 1] - 1 : null);
      out.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th>Cut in year</th>' + V.map((_, t) => `<th>${t}</th>`).join('') + '</tr>' +
        `<tr><td>Net future value</td>${V.map(v => `<td>${v}</td>`).join('')}</tr>` +
        `<tr><td>Growth on the year before</td>${g.map(x => `<td>${x == null ? '–' : `<span style="color:${x > st.r ? 'var(--good)' : 'var(--bad)'}">${P(x, 1)}</span>`}</td>`).join('')}</tr>` +
        `<tr><td>Value today at ${P(st.r, 1)}</td>${pv.map((x, t) => `<td${t === best ? ' style="background:var(--accent-soft);font-weight:700"' : ''}>${F.n(x, 2)}</td>`).join('')}</tr></table></div>` +
        `<div class="callout good"><b>Cut in year ${best}</b>, worth ${F.n(pv[best], 2)} today. ` + (best < V.length - 1 ? `Growth from year ${best} to ${best + 1} is only ${P(g[best + 1], 1)}, below r = ${P(st.r, 1)}, so waiting longer loses value.` : `Even the last year's growth (${P(g[V.length - 1], 1)}) is above r = ${P(st.r, 1)}, so wait as long as possible.`) + ' Green growth figures beat r (worth waiting); red ones do not.</div>';
      lineChart(chart, { width: 560, height: 220, aria: 'Value today of cutting in each year', x: { min: 0, max: 5, fmt: v => 'Y' + v, label: 'Year of cutting' }, y: { min: 0, max: 115, fmt: v => F.n(v, 0) },
        series: [{ name: 'Net future value', color: 'var(--s3)', data: V.map((v, t) => [t, v]) }, { name: 'Value today', color: 'var(--s1)', width: 3, data: pv.map((v, t) => [t, v]) }],
        marks: [{ x: best, label: 'best' }],
        tipFmt: x => `<b>Cut in year ${x}</b><br>future value ${V[x]}<br>value today ${F.n(pv[x], 2)}` });
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation · class example 6'),
      h('h2', null, 'Optimal timing of investment: the timber example'),
      h('p', { class: 'lede', html: 'The trees grow every year, so cutting later brings more money, but later money is worth less today. Find the year with the highest value <b>today</b>. Move r and watch the best year change.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Class cases:'), ...[0.10, 0.18, 0.20, 0.05].map(r => h('button', { class: 'btn small', onclick: () => { st.r = r; rs.set(r); draw(); } }, 'r = ' + P(r, 0)))),
      rs, out, chart));
    draw();

    // real vs nominal
    const q = { I: 100, c: 40, n: 0.12, i: 0.05 };
    const qo = h('div');
    const drawQ = () => {
      const rr = (1 + q.n) / (1 + q.i) - 1, yrs = [1, 2, 3];
      const nom = yrs.map(t => q.c * Math.pow(1 + q.i, t));
      const a = -q.I + yrs.reduce((s, t) => s + q.c / Math.pow(1 + rr, t), 0);
      const b = -q.I + yrs.reduce((s, t) => s + nom[t - 1] / Math.pow(1 + q.n, t), 0);
      const w1 = -q.I + yrs.reduce((s, t) => s + q.c / Math.pow(1 + q.n, t), 0);
      const w2 = -q.I + yrs.reduce((s, t) => s + nom[t - 1] / Math.pow(1 + rr, t), 0);
      qo.innerHTML = `<div class="formula">Real rate = ${F.n(1 + q.n, 4)} ÷ ${F.n(1 + q.i, 4)} − 1 = <b>${P(rr)}</b> (the quick estimate ${P(q.n)} − ${P(q.i)} = ${P(q.n - q.i)} is close but not exact)</div>` +
        '<div class="tblwrap"><table class="tbl"><tr><th>Year</th><th>0</th><th>1</th><th>2</th><th>3</th></tr>' +
        `<tr><td>Real cash flows (today's prices)</td><td>−${q.I}</td>${yrs.map(() => `<td>${F.n(q.c, 2)}</td>`).join('')}</tr>` +
        `<tr><td>Nominal cash flows = real × (1 + inflation)<sup>t</sup></td><td>−${q.I}</td>${nom.map(x => `<td>${F.n(x, 2)}</td>`).join('')}</tr></table></div>` +
        '<div class="tblwrap"><table class="tbl"><tr><th>Method</th><th>NPV</th><th></th></tr>' +
        `<tr><td>Real cash flows at the real rate</td><td><b>${F.n(a, 2)}</b></td><td style="color:var(--good)">✓ consistent</td></tr>` +
        `<tr><td>Nominal cash flows at the nominal rate</td><td><b>${F.n(b, 2)}</b></td><td style="color:var(--good)">✓ consistent (same answer)</td></tr>` +
        `<tr><td>Real cash flows at the nominal rate</td><td>${F.n(w1, 2)}</td><td style="color:var(--bad)">✗ too low: inflation removed from the cash flows but left in the rate</td></tr>` +
        `<tr><td>Nominal cash flows at the real rate</td><td>${F.n(w2, 2)}</td><td style="color:var(--bad)">✗ too high: inflation left in the cash flows but removed from the rate</td></tr></table></div>` +
        (Math.sign(a) !== Math.sign(w1) ? '<div class="callout bad"><b>The mistake flips the decision:</b> discounting real cash flows at the nominal rate rejects a project that is worth taking.</div>' : '');
    };
    const iS = slider('Expected inflation', 0, 0.12, 0.0001, q.i, v => P(v, 2), v => { q.i = v; drawQ(); });
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Inflation: real and nominal cash flows and rates'),
      h('p', { class: 'lede' }, 'A project costs 100 today and earns 40 a year for three years in today\'s prices. Market rates are nominal. Compare the two consistent methods with the two mistakes.'),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Inflation:'),
        h('button', { class: 'btn small', onclick: () => { q.i = 0.0609; iS.set(q.i); drawQ(); } }, 'CPI, Oct 2026: 6.09%'),
        h('button', { class: 'btn small', onclick: () => { q.i = 0.04; iS.set(q.i); drawQ(); } }, 'RBI target: 4%'),
        h('button', { class: 'btn small', onclick: () => { q.i = 0.05; iS.set(q.i); drawQ(); } }, '5%')),
      h('div', { class: 'grid g2' },
        slider('Nominal discount rate', 0.04, 0.20, 0.005, q.n, v => P(v, 1), v => { q.n = v; drawQ(); }), iS,
        slider('Real cash flow a year', 20, 60, 1, q.c, v => F.n(v, 0), v => { q.c = v; drawQ(); })),
      qo));
    drawQ();
  }

  /* =========================================================== REAL-WORLD INPUTS */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S14_REAL) window.S14_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPTS */
  const QUIZ = [
    { q: 'A drug company has already spent ₹50 crore developing a medicine. Finishing it needs ₹30 crore more today, and the finished medicine is worth ₹60 crore today (present value of its cash flows). Should it finish?', opts: ['No: total cost ₹80 crore is more than ₹60 crore', 'Yes: the NPV of finishing is 60 − 30 = ₹30 crore', 'No: it should recover the ₹50 crore first', 'It cannot decide without knowing who spent the ₹50 crore'], a: 1,
      why: 'The ₹50 crore is sunk: it is spent whether or not the medicine is finished. The decision today is to spend ₹30 crore to get something worth ₹60 crore, an NPV of ₹30 crore.',
      whyWrong: { 0: 'Adding the sunk ₹50 crore is the classic mistake. It is the same whatever the company decides.', 2: 'Money already spent cannot be "recovered" by finishing or not finishing. Only future cash flows matter.', 3: 'Who spent it does not matter: it is gone either way.' } },
    { q: 'A project will use a plot of land the company bought 15 years ago for ₹2 crore. The plot could be sold today for ₹12 crore. Ignoring taxes, what cost of the land should go into the NPV?', opts: ['Nothing, because the company already owns it', '₹2 crore, what was paid', '₹12 crore, the price it could be sold for today', '₹10 crore, the gain since purchase'], a: 2,
      why: 'Using the land means giving up the ₹12 crore it could fetch today. That is the opportunity cost, and it belongs in year 0 as an outflow.',
      whyWrong: { 0: 'Owning an asset does not make it free to use: the company gives up what it could get for it.', 1: 'The ₹2 crore paid 15 years ago is sunk.', 3: 'The gain is not the cost; the whole ₹12 crore is given up.' } },
    { q: 'A phone maker launches a new model whose cash flow is ₹50 crore a year. Some of its buyers would otherwise have bought the company\'s older model, which will lose ₹12 crore a year of cash flow. What is the incremental cash flow?', opts: ['₹50 crore', '₹38 crore', '₹62 crore', '₹12 crore'], a: 1,
      why: 'With the new model the company earns 50 more but loses 12 on the older model: 50 − 12 = ₹38 crore. This is cannibalisation.',
      whyWrong: { 0: 'This ignores the cash flow taken from the company\'s own older model.', 2: 'The lost sales are a cost, not a benefit.', 3: '₹12 crore is the loss on the older model, not the project\'s incremental cash flow.' } },
    { q: 'Head office allocates ₹4 crore a year of its existing costs to a new project. Total head-office costs will not change. How should the ₹4 crore be treated?', opts: ['Subtract it every year', 'Ignore it: it is not incremental', 'Subtract it only in the first year', 'Add it back as a tax saving'], a: 1,
      why: 'The company pays the same head-office costs with or without the project. Only overheads the project actually adds are incremental.',
      whyWrong: { 0: 'Charging it makes the project look worse than it is, and could lead the company to reject a good project.', 2: 'It is not incremental in any year.', 3: 'Nothing changes in the company\'s tax bill either, since the total cost is the same.' } },
    { q: 'A project earns ₹40 crore a year before depreciation and tax. Depreciation is ₹10 crore a year and the tax rate is 25%. What is its operating cash flow?', opts: ['₹22.5 crore', '₹32.5 crore', '₹30 crore', '₹40 crore'], a: 1,
      why: 'Cash flow = 40 × (1 − 0.25) + 0.25 × 10 = 30 + 2.5 = ₹32.5 crore. Equivalently, profit after tax (40 − 10) × 0.75 = 22.5, plus depreciation 10 added back = 32.5.',
      whyWrong: { 0: '₹22.5 crore is profit after tax. Depreciation is not a cash outflow, so it must be added back.', 2: '₹30 crore forgets the tax saved by depreciation (0.25 × 10 = 2.5).', 3: '₹40 crore ignores tax altogether.' } },
    { q: 'At the end of a project a machine with a book value of ₹5 crore is sold for ₹3 crore. The tax rate is 30%. How much cash does the company keep from the sale?', opts: ['₹3.6 crore', '₹2.4 crore', '₹3 crore', '₹5 crore'], a: 0,
      why: 'Selling below book value is a loss of ₹2 crore, which lowers taxable profit and saves 0.30 × 2 = ₹0.6 crore of tax. Cash = 3 + 0.6 = ₹3.6 crore.',
      whyWrong: { 1: '₹2.4 crore treats the loss as if it were taxed (3 − 0.6). A loss saves tax.', 2: '₹3 crore ignores the tax saved on the loss.', 3: 'The book value is an accounting figure; the cash received is the price plus the tax saved.' } },
    { q: 'A project needs inventory of ₹2 crore at the start, rising to ₹5 crore by the end of year 1, and all of it is sold off at the end of year 3. What are the working-capital cash flows?', opts: ['−2 in year 0, −3 in year 1, +5 in year 3', '−5 in year 1 only', '−2, −5, and +7 in year 3', 'None: inventory is not a cash flow'], a: 0,
      why: 'Working-capital cash flow = −(change in the level). The level goes 2 → 5 → 5 → 0: flows of −2, −3, 0 and +5. All the cash tied up comes back at the end.',
      whyWrong: { 1: 'The first ₹2 crore is needed at the start (year 0).', 2: 'Use the change in the level each year, not the level itself.', 3: 'Money tied up in inventory is cash the company cannot use, so it is a cash flow.' } },
    { q: 'A project is half-financed with a 9% bank loan, and its cash flows are discounted at the project\'s WACC. Should the interest be subtracted from the cash flows?', opts: ['Yes, the interest is a real payment', 'No: the WACC already includes the after-tax cost of debt, so subtracting interest would count it twice', 'Yes, but only after tax', 'Only if the loan is from a bank'], a: 1,
      why: 'Keep the investment decision separate from the financing decision. Financing affects value through the discount rate; the cash flows are those of the project as a whole, before any payments to lenders or shareholders.',
      whyWrong: { 0: 'It is real, but it is already charged through the WACC.', 2: 'Even after tax, subtracting it double-counts the cost of debt already in the WACC.', 3: 'The source of the loan makes no difference.' } },
    { q: 'The nominal discount rate is 10% and expected inflation is 4%. Using (1 + nominal) = (1 + real) × (1 + inflation), what is the real discount rate?', opts: ['6.00%', '5.77%', '14.40%', '2.50%'], a: 1,
      why: 'Real rate = 1.10 ÷ 1.04 − 1 = 5.77%.',
      whyWrong: { 0: '10% − 4% = 6% is only an approximation.', 2: '14.4% (1.10 × 1.04 − 1) adds inflation instead of removing it.', 3: '2.5% = 10 ÷ 4 has no meaning here.' } },
    { q: 'An analyst forecasts a project\'s cash flows in today\'s prices (real) but discounts them at the company\'s nominal WACC. What happens?', opts: ['Nothing: the NPV is the same', 'The NPV is too low: inflation is taken out of the cash flows but left in the rate', 'The NPV is too high', 'The NPV is right only if inflation is above 4%'], a: 1,
      why: 'The nominal rate includes inflation; real cash flows do not. Dividing un-inflated cash flows by an inflated rate understates their value, and can lead to rejecting a good project.',
      whyWrong: { 0: 'Only consistent methods (real/real or nominal/nominal) give the same NPV.', 2: 'Too high would be the reverse mistake: nominal cash flows at a real rate.', 3: 'Any positive inflation makes this mistake matter.' } },
    { q: 'A vineyard\'s wine gains value by 8% if it is kept one more year. The discount rate is 10%. What should the owner do?', opts: ['Keep it, because its value is still rising', 'Sell now: waiting earns 8%, less than the 10% the money could earn', 'Keep it until the growth falls to zero', 'It makes no difference'], a: 1,
      why: 'Waiting pays only if the value grows faster than r. Growth of 8% is below 10%, so the value today of selling next year is lower than selling now.',
      whyWrong: { 0: 'Rising value is not enough; it must rise faster than r.', 2: 'Waiting until growth is zero means years of growth below r, each of which loses value.', 3: 'It does: selling now is worth more today.' } },
    { q: 'With the project the company\'s cash flows are −10, 15 and 15 (years 0–2). Without it they would be 0, 3 and 3. What are the incremental cash flows?', opts: ['−10, 15, 15', '−10, 12, 12', '−10, 18, 18', '0, 12, 12'], a: 1,
      why: 'Incremental = with − without: −10 − 0, 15 − 3, 15 − 3 = −10, 12, 12 (the class example).',
      whyWrong: { 0: 'These are the "with" cash flows; the company would earn 3 a year anyway.', 2: 'The "without" cash flows must be subtracted, not added.', 3: 'The investment of 10 happens only with the project, so it is incremental.' } },
    { q: 'A steel company with a WACC of 11% is evaluating a much riskier venture into electric-vehicle batteries. Which rate should it use?', opts: ['11%, the company\'s WACC', 'A higher rate reflecting the risk of the battery venture', 'The interest rate on the loan for the project', 'The risk-free rate, since the cash flows are forecasts'], a: 1,
      why: 'The discount rate must match the risk of the project\'s own cash flows. A riskier project needs a higher rate than the firm\'s average (firm WACC &lt; division WACC &lt; project WACC for such a venture). In the Marriott case, too, each division got the rate of its own risk: the riskier restaurants and contract services above the firm\'s rate, lodging below it.',
      whyWrong: { 0: 'Using the firm\'s average rate for a riskier project makes it look better than it is.', 2: 'How the project is financed does not set its hurdle rate (Session 11, Case 2 in Concept application practice).', 3: 'Risky cash flows need a rate above the risk-free rate.' } },
    { q: 'Two machines cost the same and have the same total depreciation over their lives. For tax, machine A is depreciated at 40% WDV and machine B at 15% WDV. Which gives the larger present value of tax savings, and why?', opts: ['B, because its depreciation lasts longer', 'A, because more of its tax savings come earlier, and earlier money is worth more', 'Neither: the total depreciation is the same', 'B, because a lower rate means less tax'], a: 1,
      why: 'Faster depreciation moves the tax savings forward in time. The total saved can be the same, but money saved sooner has a higher present value. This is why a 40% rate (computers) is worth more per rupee than 15% (most machinery).',
      whyWrong: { 0: 'Spreading the savings over more years pushes them later, which lowers their present value.', 2: 'The timing of the savings matters, not only their total.', 3: 'A lower depreciation rate means a higher tax bill early on, not less tax.' } }
  ];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s14-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each rule.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's14-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S14_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter rupee amounts without the ₹ sign (an outflow as a negative number), percentages as numbers (6.67 for 6.67%), and years as whole numbers. Answers within ±1% for rupee amounts, or ±0.10 percentage points for rates, count as correct (an NPV part allows ±2%), so rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S14 = { mount, TABS, go, openCase };
})();
