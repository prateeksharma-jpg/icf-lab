/* Session 19: the Toy World case (HBS 9-295-073): seasonal or level production, and how to finance it. UI module.
   The engine reproduces the instructor's class sheet (Toy_World_NC.xlsx) for both plans:
   seasonal net profit $354.13k, peak bank loan $1,737.40k (October); level net profit $522.97k,
   peak bank loan $3,985.99k (September), year-end loan $764.62k. All figures in $ thousand.
   Class conventions: receivables = the last two months' sales (60 days); payables = this month's purchases (30 days);
   stock = opening + output − cost of goods sold; storage cost spread over the months in proportion to stock;
   interest on the opening balances (bank 9%, long-term debt 9.625%, cash earns 4%); tax 34% of each month's profit;
   the bank loan is the plug that keeps cash at its $200k minimum. */
(function () {
  'use strict';
  const { $, $$, h, F, Store, lineChart, problem, mcq, slider, seg } = ICF;
  const P = (x, d = 1) => F.pct(x, d);
  const SN = 19;
  const k$ = (x, d = 0) => (x < -1e-9 ? '−$' : '$') + F.usd(Math.abs(x), d) + 'k';
  const sg2 = (x, d = 2) => (x < -1e-9 ? '−' : '') + F.usd(Math.abs(x), d);
  const nf = (x, d = 0) => (Math.abs(x) < 0.5 * Math.pow(10, -d) ? '0' : (x < 0 ? '(' + F.usd(-x, d) + ')' : F.usd(x, d)));
  const MON = ['Dec 93', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* =========================================================== ENGINE */
  const TW = {
    F: [120, 140, 160, 140, 140, 140, 160, 1620, 1840, 2140, 2285, 1115],   // projected 1994 sales (Table C)
    nov93: 1965, dec93: 940,
    open: { cash: 200, ar: 2905, inv: 586, ppe: 1176, ap: 282, np: 752, acc: 88, ltdc: 50, ltd: 400, eq: 3295 },
    cogs: 0.70, mat: 0.30, opex: 200, stor: 115, rLTD: 0.09625, rCash: 0.04, tax: 0.34, minCash: 200, line: 2000,
    taxPay: { 2: 88, 3: 35, 5: 35, 8: 35, 11: 35 }, ltdPay: { 5: 25, 11: 25 }
  };
  const DEF = () => ({ w: 0, sav: 490, short: 0, rB: 0.09 });
  function toyWorld(s) {
    const T = TW, O = T.open, tot = T.F.reduce((a, b) => a + b, 0);
    const A = T.F.map((f, m) => (m >= 7 ? f * (1 - s.short) : f));       // actual sales: August–December can fall short
    const c = T.cogs - s.w * s.sav / tot;                                  // 70% − 4.9% = 65.1% under level production
    const units = A.map(a => (1 - s.w) * a + s.w * tot / 12);              // seasonal part follows orders, level part follows the forecast
    const out = units.map(u => c * u), pur = units.map(u => T.mat * u), cogs = A.map(a => c * a);
    const inv = []; let I = O.inv; for (let m = 0; m < 12; m++) { I += out[m] - cogs[m]; inv.push(I); }
    const sumInv = inv.reduce((a, b) => a + b, 0);
    const R = []; let cash = O.cash, np = O.np, ap = O.ap, acc = O.acc, ltd = O.ltd, eq = O.eq, ar = O.ar, prev2 = T.nov93, prev1 = T.dec93;
    for (let m = 0; m < 12; m++) {
      const storM = s.w > 0 ? T.stor * s.w * inv[m] / sumInv : 0, opex = T.opex + storM;
      const ieB = np * s.rB / 12, ieL = (ltd + O.ltdc) * T.rLTD / 12, ii = cash * T.rCash / 12;
      const gp = A[m] - cogs[m], pbt = gp - opex - ieB - ieL + ii, tx = T.tax * pbt, ni = pbt - tx;
      const coll = prev2, payV = ap, taxP = T.taxPay[m] || 0, ltdP = T.ltdPay[m] || 0, wages = out[m] - pur[m];
      const inflow = coll + ii, outflow = payV + taxP + ltdP + opex + ieL + ieB + wages, net = inflow - outflow;
      const pre = cash + net, chg = Math.max(T.minCash - pre, -np), np1 = np + chg, cash1 = pre + chg;
      const ar1 = A[m] + prev1, acc1 = acc + tx - taxP, ltd1 = ltd - ltdP, eq1 = eq + ni;
      const ta = cash1 + ar1 + inv[m] + O.ppe, tl = pur[m] + np1 + acc1 + O.ltdc + ltd1 + eq1;
      R.push({ m, sales: A[m], out: out[m], pur: pur[m], cogs: cogs[m], gp, opex, stor: storM, ieB, ieL, ie: ieB + ieL, ii, pbt, tx, ni,
        coll, payV, taxP, ltdP, wages, inflow, outflow, net, cashOB: cash, pre, npOB: np, chg, np: np1, cash: cash1,
        ar: ar1, inv: inv[m], invOB: m ? inv[m - 1] : O.inv, ap: pur[m], acc: acc1, accOB: acc, ltd: ltd1, eq: eq1, ta, tl, ca: cash1 + ar1 + inv[m], cl: pur[m] + np1 + acc1 + O.ltdc });
      prev2 = prev1; prev1 = A[m]; cash = cash1; np = np1; ap = pur[m]; acc = acc1; ltd = ltd1; eq = eq1; ar = ar1;
    }
    const S = k => R.reduce((a, r) => a + r[k], 0);
    const peak = Math.max(...R.map(r => r.np)), peakM = R.findIndex(r => r.np === peak);
    const peakInv = Math.max(...R.map(r => r.inv)), peakInvM = R.findIndex(r => r.inv === peakInv);
    return { s, c, R, A, tot, sales: S('sales'), cogs: S('cogs'), gp: S('gp'), opex: S('opex'), stor: S('stor'), ieB: S('ieB'), ieL: S('ieL'), ie: S('ie'), ii: S('ii'), pbt: S('pbt'), tx: S('tx'), ni: S('ni'),
      peak, peakM, peakInv, peakInvM, endNp: R[11].np, endInv: R[11].inv,
      above: R.filter(r => r.np > TW.line + 1e-6).length, zero: R.filter(r => r.np < 1e-6).length, extraInv: R[11].inv - TW.open.inv };
  }
  const SEAS = toyWorld(DEF()), LEVEL = toyWorld(Object.assign(DEF(), { w: 1 }));
  function maxShareInLine(base) {
    let lo = 0, hi = 1;
    if (toyWorld(Object.assign({}, base, { w: 0 })).peak > TW.line) return null;
    if (toyWorld(Object.assign({}, base, { w: 1 })).peak <= TW.line) return 1;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (toyWorld(Object.assign({}, base, { w: mid })).peak <= TW.line) lo = mid; else hi = mid; }
    return lo;
  }

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'toyworld', t: 'Toy World simulator' },
    { id: 'build', t: 'Pro forma statements: month by month' },
    { id: 'tradeoff', t: 'Profit, financing and risk' },
    { id: 'real', t: 'Seasonal businesses in India' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderSim($('#panel-toyworld'));
    renderBuild($('#panel-build'));
    renderTradeoff($('#panel-tradeoff'));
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
    const NOTES = window.S19_NOTES || {};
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
    const S = SEAS, Lv = LEVEL;
    el.append(h('div', { class: 'card hero' },
      h('div', { class: 'kicker' }, 'Session 19 · The Toy World case'),
      h('h1', null, 'Seasonal and level production: profit, working capital and bank financing'),
      h('p', { class: 'lede', html: 'In January 1994 the president of Toy World, a maker of plastic toys, must decide whether to switch from <b>seasonal production</b> (make the toys as orders arrive, mostly from August to December) to <b>level production</b> (make the same amount every month). Level production is cheaper to run, but it builds a large stock of toys before Christmas, and that stock must be financed. The session answers the question with <b>pro forma statements</b>: a monthly income statement, balance sheet and cash budget for 1994 under each plan, with the <b>bank loan as the plug</b>. The comparison sets the extra profit against the extra borrowing and the extra risk.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('toyworld') }, 'Toy World simulator →'),
        h('button', { class: 'btn', onclick: () => go('build') }, 'Statements month by month'),
        h('button', { class: 'btn', onclick: () => go('tradeoff') }, 'Profit, financing and risk'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    const row = (t, a, b) => `<tr><td style="text-align:left">${t}</td><td>${a}</td><td>${b}</td></tr>`;
    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · Results of the class sheet for 1994 ($ thousand)'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th style="text-align:left">Item</th><th>Seasonal production</th><th>Level production</th></tr>
        ${row('Cost of goods sold, % of sales', P(S.c, 1), P(Lv.c, 1))}
        ${row('Operating expenses (level includes $115k of storage)', F.usd(S.opex, 0), F.usd(Lv.opex, 0))}
        ${row('Interest expense', F.usd(S.ie, 1), F.usd(Lv.ie, 1))}
        ${row('Interest income', F.usd(S.ii, 1), F.usd(Lv.ii, 1))}
        ${row('Profit before taxes', F.usd(S.pbt, 1), F.usd(Lv.pbt, 1))}
        ${row('<b>Net profit</b>', '<b>' + F.usd(S.ni, 1) + '</b>', '<b>' + F.usd(Lv.ni, 1) + '</b>')}
        ${row('Highest stock of toys (month)', F.usd(S.peakInv, 0) + ' (all year)', F.usd(Lv.peakInv, 1) + ' (' + MON[Lv.peakInvM + 1] + ')')}
        ${row('<b>Peak bank loan (month)</b>', '<b>' + F.usd(S.peak, 1) + '</b> (' + MON[S.peakM + 1] + ')', '<b>' + F.usd(Lv.peak, 1) + '</b> (' + MON[Lv.peakM + 1] + ')')}
        ${row('Months with the loan above the $2,000k line', S.above, Lv.above + ' (June–November)')}
        ${row('Months with no bank loan (clean-up)', S.zero + ' (January–July)', Lv.zero + ' (January–February)')}
        ${row('Bank loan at 31 Dec 1994', F.usd(S.endNp, 1), F.usd(Lv.endNp, 1))}</table>` }),
      h('p', { class: 'muted', html: 'The seasonal column is the class sheet\'s recomputation of the case\'s Exhibits 1 and 2 with the same monthly method (the case itself prints net profit $351k). Both columns are presets in the <b>Toy World simulator</b>.' })));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · Summary of the session'),
      h('div', { class: 'pipe' },
        ...[['1', 'The decision', 'Seasonal or level production in 1994'],
        ['2', 'The saving', 'Cost of goods sold 70% → 65.1%: overtime $225k + labour $265k; storage −$115k'],
        ['3', 'Stock schedule', 'Opening + output − cost of goods sold'],
        ['4', 'Receivables and payables', '60 days of sales; 30 days of purchases'],
        ['5', 'Pro forma income statement', 'Monthly profit, interest and tax'],
        ['6', 'Cash budget', 'Collections − payments; the loan is the plug'],
        ['7', 'Pro forma balance sheet', 'Assets = liabilities + equity every month'],
        ['8', 'The bank', '$2.0m line at 9%, a 30-day clean-up, secured by receivables and stock'],
        ['9', 'The trade-off', 'Extra profit against extra borrowing and forecast risk']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '3 · The facts of the case used in the analysis'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th style="text-align:left">Item</th><th style="text-align:left">Value</th></tr>
        ${[['Sales 1993 (actual) and 1994 (projected)', '$7,967k and $10,000k; usually over 80% from August to November (1994 forecast: 79%)'],
          ['Cost of goods sold', '70% of sales under seasonal production; 65.1% under level production'],
          ['Savings from level production', 'Overtime premiums $225k; other direct labour $265k (the production manager\'s estimate)'],
          ['Extra cost of level production', 'Storage and handling $115k a year, in operating expenses'],
          ['Operating expenses', '$200k a month under either plan'],
          ['Customers', 'Terms net 30, but most pay in 60 days; collection experience excellent'],
          ['Purchases', '$3,000k of materials in 1994, on net 30, paid when due'],
          ['Minimum cash', '$200k; spare cash earns 4% a year'],
          ['Bank line (City Trust)', 'Up to $2,000k at 9%; repaid and off the books for at least 30 days; secured by receivables and stock'],
          ['Long-term debt', '$450k at 9 5/8%, repaid $25k each June and December'],
          ['Taxes', '34%; $88k for 1993 due 15 March; $35k each 15 April, June, September and December'],
          ['Capacity', 'Projected 1994 volume approaches full capacity; capital spending equal to depreciation']].map(r => `<tr><td style="text-align:left">${r[0]}</td><td style="text-align:left">${r[1]}</td></tr>`).join('')}</table>` })));

    el.append(h('div', { class: 'card' },
      h('h2', null, '4 · The two sides of the decision'),
      h('div', { class: 'grid g2' },
        h('div', { class: 'callout good', html: `<b>For level production.</b> Net profit rises by ${k$(LEVEL.ni - SEAS.ni, 1)}, from ${k$(SEAS.ni, 1)} to ${k$(LEVEL.ni, 1)}. Overtime ends, the workforce is steady, machines are used evenly through the year, and set-up changes and scheduling confusion fall.` }),
        h('div', { class: 'callout bad', html: `<b>Against level production.</b> The bank loan peaks at ${k$(LEVEL.peak, 0)} in September, about twice the $2.0m line, and is above the line for ${LEVEL.above} months. Stock reaches ${k$(LEVEL.peakInv, 0)} in July, made before a single Christmas order arrives. Toy sales are hard to forecast: a product's sales had swung by 30–35% from one year to the next, and fads fade.` })),
      h('p', { html: 'The numbers do not make the decision on their own. They show what level production would earn, how much money it would need and when, and what happens if the forecast is wrong. The tab <b>Profit, financing and risk</b> works through each of these.' })));
  }

  /* =========================================================== SIMULATOR */
  const STMT = [{ v: 'is', t: 'Income statement' }, { v: 'bs', t: 'Balance sheet' }, { v: 'cb', t: 'Cash budget' }, { v: 'inv', t: 'Stock schedule' }];
  function stmtTable(E, which) {
    const R = E.R, row = (t, f, tot, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td style="text-align:left;white-space:nowrap">${t}</td>${R.map(r => `<td>${nf(f(r))}</td>`).join('')}${tot === undefined ? '' : `<td><b>${tot === null ? '' : nf(tot)}</b></td>`}</tr>`;
    const head = (open, total) => `<tr><th style="text-align:left">$ thousand</th>${open ? '<th>Dec 93</th>' : ''}${MON.slice(1).map(m => `<th>${m}</th>`).join('')}${total ? '<th>Total</th>' : ''}</tr>`;
    const tot = k => R.reduce((a, r) => a + r[k], 0);
    if (which === 'is') return `<table class="tbl">${head(false, true)}
      ${row('Net sales', r => r.sales, tot('sales'))}${row('Cost of goods sold', r => r.cogs, tot('cogs'))}${row('Gross profit', r => r.gp, tot('gp'), 'hl')}
      ${row('Operating expenses', r => r.opex, tot('opex'))}${row('&nbsp;&nbsp;of which storage', r => r.stor, tot('stor'))}${row('Interest expense', r => r.ie, tot('ie'))}${row('Interest income', r => r.ii, tot('ii'))}
      ${row('Profit before taxes', r => r.pbt, tot('pbt'), 'hl')}${row('Income taxes (34%)', r => r.tx, tot('tx'))}${row('<b>Net profit</b>', r => r.ni, tot('ni'), 'hl')}</table>`;
    const O = TW.open, rowO = (t, o, f, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td style="text-align:left;white-space:nowrap">${t}</td><td>${nf(o)}</td>${R.map(r => `<td>${nf(f(r))}</td>`).join('')}</tr>`;
    if (which === 'bs') return `<table class="tbl">${head(true, false)}
      ${rowO('Cash', O.cash, r => r.cash)}${rowO('Accounts receivable', O.ar, r => r.ar)}${rowO('Stock (inventory)', O.inv, r => r.inv)}${rowO('Current assets', O.cash + O.ar + O.inv, r => r.ca, 'hl')}
      ${rowO('Net plant and equipment', O.ppe, () => O.ppe)}${rowO('<b>Total assets</b>', 4867, r => r.ta, 'hl')}
      ${rowO('Accounts payable', O.ap, r => r.ap)}${rowO('<b>Notes payable, bank (plug)</b>', O.np, r => r.np)}${rowO('Accrued taxes', O.acc, r => r.acc)}${rowO('Long-term debt, current portion', O.ltdc, () => O.ltdc)}
      ${rowO('Current liabilities', 1172, r => r.cl, 'hl')}${rowO('Long-term debt', O.ltd, r => r.ltd)}${rowO('Shareholders\' equity', O.eq, r => r.eq)}${rowO('<b>Total liabilities and equity</b>', 4867, r => r.tl, 'hl')}</table>`;
    if (which === 'cb') return `<table class="tbl">${head(false, true)}
      ${row('Collections (sales of two months before)', r => r.coll, tot('coll'))}${row('Interest income', r => r.ii, tot('ii'))}${row('Total inflows', r => r.inflow, tot('inflow'), 'hl')}
      ${row('Payments to suppliers (last month\'s purchases)', r => r.payV, tot('payV'))}${row('Tax payments', r => r.taxP, tot('taxP'))}${row('Repayment of long-term debt', r => r.ltdP, tot('ltdP'))}
      ${row('Operating expenses', r => r.opex, tot('opex'))}${row('Interest on long-term debt', r => r.ieL, tot('ieL'))}${row('Interest on the bank loan', r => r.ieB, tot('ieB'))}${row('Wages and other production costs', r => r.wages, tot('wages'))}
      ${row('Total outflows', r => r.outflow, tot('outflow'), 'hl')}${row('Net inflow (outflow)', r => r.net, tot('net'), 'hl')}
      ${row('Opening cash', r => r.cashOB)}${row('Cash before borrowing', r => r.pre)}${row('Opening bank loan', r => r.npOB)}${row('Loan drawn (+) or repaid (−)', r => r.chg, tot('chg'))}
      ${row('<b>Closing bank loan</b>', r => r.np, null, 'hl')}${row('<b>Closing cash</b>', r => r.cash, null, 'hl')}</table>`;
    return `<table class="tbl">${head(false, true)}
      ${row('Opening stock', r => r.invOB)}${row('+ Toys made (at cost)', r => r.out, tot('out'))}${row('− Cost of goods sold', r => r.cogs, tot('cogs'))}${row('<b>Closing stock</b>', r => r.inv, null, 'hl')}
      ${row('Materials bought', r => r.pur, tot('pur'))}${row('Wages and other production costs', r => r.wages, tot('wages'))}</table>`;
  }
  function renderSim(el) {
    const s = DEF();
    let which = 'is';
    const kpi = h('div'), verdict = h('div'), c1 = h('div'), c2 = h('div'), tbl = h('div', { class: 'tblwrap' }), note = h('div');
    const sl = {
      w: slider('Share of output made on a level schedule', 0, 1, 0.01, s.w, v => P(v, 0), v => { s.w = v; draw(); }),
      short: slider('August–December sales below the forecast', 0, 0.3, 0.05, s.short, v => v ? P(v, 0) + ' below' : 'as forecast', v => { s.short = v; draw(); }),
      rB: slider('Interest rate on the bank loan', 0.06, 0.14, 0.005, s.rB, v => P(v, 1), v => { s.rB = v; draw(); })
    };
    const savSeg = h('div');
    const buildSav = () => { savSeg.innerHTML = ''; savSeg.append(h('div', { class: 'muted', style: { marginBottom: '4px' } }, 'Savings from level production'), seg([{ v: 490, t: 'Overtime + direct labour ($490k)' }, { v: 225, t: 'Overtime only ($225k)' }], s.sav, v => { s.sav = v; draw(); })); };
    const setAll = o => { Object.assign(s, o); sl.w.set(s.w); sl.short.set(s.short); sl.rB.set(s.rB); buildSav(); draw(); };
    function draw() {
      const E = toyWorld(s);
      const ok = E.peak <= TW.line + 1e-6, clean = E.zero >= 1;
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${k$(E.ni, 1)}</div><div class="l">net profit 1994 (seasonal ${k$(SEAS.ni, 1)})</div></div>
        <div class="statbox stat"><div class="v" style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${k$(E.peak, 0)}</div><div class="l">peak bank loan, ${MONL[E.peakM]} (line $2,000k)</div></div>
        <div class="statbox stat"><div class="v">${E.above}</div><div class="l">months with the loan above the line</div></div>
        <div class="statbox stat"><div class="v" style="color:${clean ? 'var(--good)' : 'var(--bad)'}">${E.zero}</div><div class="l">months with no bank loan (the clean-up needs at least one)</div></div>
        <div class="statbox stat"><div class="v">${k$(E.peakInv, 0)}</div><div class="l">${E.peakInv - Math.min(...E.R.map(r => r.inv)) < 0.5 ? 'stock, the same in every month' : 'highest stock, ' + MONL[E.peakInvM]}</div></div>
        <div class="statbox stat"><div class="v">${k$(E.endInv, 0)}</div><div class="l">stock at 31 Dec 1994 (opening $586k)</div></div></div>`;
      const msgs = [];
      msgs.push(ok ? `The loan stays within the $2.0m line all year.` : `The loan is above the $2.0m line in ${E.above} month${E.above > 1 ? 's' : ''}. Advances above $2.0m would need new talks with the bank.`);
      msgs.push(clean ? `The loan is fully repaid in ${E.zero} month${E.zero > 1 ? 's' : ''} (${E.R.filter(r => r.np < 1e-6).map(r => MON[r.m + 1]).join(', ')}), so the 30-day clean-up can be met (two months in a row make it safe).` : 'The loan is never fully repaid, so the 30-day clean-up fails.');
      if (E.extraInv > 1) msgs.push(`Unsold toys of ${k$(E.extraInv, 0)} (at cost) are left at the year end, on top of the usual $586k.`);
      verdict.innerHTML = `<div class="callout ${ok && clean ? 'good' : 'bad'}">${msgs.join(' ')} The cost of goods sold is ${P(E.c, 2)} of sales.</div>`;
      const pts = (Eo, k, open) => [[0, open], ...Eo.R.map(r => [r.m + 1, r[k]])];
      const ymax = Math.max(4500, E.peak * 1.08);
      lineChart(c1, { width: 900, height: 280, aria: 'Bank loan by month', x: { min: 0, max: 12, fmt: v => MON[Math.round(v)] || '', label: 'Month-end, 1994' }, y: { min: 0, max: ymax, fmt: v => F.usd(v, 0) },
        series: [{ name: 'Seasonal (class sheet)', label: false, color: 'var(--s2)', width: 2, dash: '6 4', data: pts(SEAS, 'np', 752) },
          { name: 'Level (class sheet)', label: false, color: 'var(--s7)', width: 2, dash: '6 4', data: pts(LEVEL, 'np', 752) },
          { name: 'Your plan', label: false, color: 'var(--s1)', width: 3.5, data: pts(E, 'np', 752) },
          { name: '$2.0m line', label: false, color: 'var(--bad)', width: 1.5, dash: '2 3', data: [[0, TW.line], [12, TW.line]] }],
        dots: [{ x: E.peakM + 1, y: E.peak, color: 'var(--s1)', label: 'peak ' + F.usd(E.peak, 0) }],
        tipFmt: x => { const i = Math.round(x); if (i < 1) return '<b>Dec 1993</b><br>bank loan 752'; const r = E.R[i - 1]; return `<b>${MONL[i - 1]}</b><br>your plan ${F.usd(r.np, 0)}<br>seasonal ${F.usd(SEAS.R[i - 1].np, 0)} · level ${F.usd(LEVEL.R[i - 1].np, 0)}`; } });
      const y2 = Math.max(4500, ...E.R.map(r => Math.max(r.ar, r.inv))) * 1.05;
      lineChart(c2, { width: 900, height: 260, aria: 'Receivables and stock by month', x: { min: 0, max: 12, fmt: v => MON[Math.round(v)] || '', label: 'Month-end, 1994' }, y: { min: 0, max: y2, fmt: v => F.usd(v, 0) },
        series: [{ name: 'Receivables', label: false, color: 'var(--s2)', width: 3, data: pts(E, 'ar', TW.open.ar) }, { name: 'Stock', label: false, color: 'var(--s3)', width: 3, data: pts(E, 'inv', TW.open.inv) }, { name: 'Bank loan', label: false, color: 'var(--s1)', width: 2, dash: '5 4', data: pts(E, 'np', 752) }],
        tipFmt: x => { const i = Math.round(x); if (i < 1) return '<b>Dec 1993</b><br>receivables 2,905 · stock 586'; const r = E.R[i - 1]; return `<b>${MONL[i - 1]}</b><br>receivables ${F.usd(r.ar, 0)}<br>stock ${F.usd(r.inv, 0)}<br>bank loan ${F.usd(r.np, 0)}`; } });
      tbl.innerHTML = stmtTable(E, which);
      const bal = Math.max(...E.R.map(r => Math.abs(r.ta - r.tl)));
      note.innerHTML = `<p class="muted">Numbers in brackets are negative. Check: total assets − total liabilities and equity = ${F.n(bal, 6)} in every month, so the balance sheet balances. ${s.w === 1 && s.sav === 490 && !s.short && s.rB === 0.09 ? 'These are the class sheet\'s level-production figures.' : s.w === 0 && !s.short && s.rB === 0.09 ? 'These are the class sheet\'s seasonal figures. The sheet types December payables as 334 (the case\'s rounded figure); the lab uses 30% × 1,115 = 334.5, so its December loan is 935.9 instead of 936.4.' : ''}</p>`;
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Toy World simulator: monthly pro forma statements for 1994'),
      h('p', { class: 'lede', html: 'Choose how much of the output Toy World makes on a level schedule, from 0% (seasonal production, the case\'s Exhibits 1 and 2) to 100% (level production, the class sheet). The simulator rebuilds the monthly income statement, balance sheet, cash budget and stock schedule, with the bank loan as the plug. You can also test a weaker Christmas season, smaller savings and a different bank rate.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'),
        h('button', { class: 'btn small', onclick: () => setAll(DEF()) }, 'Seasonal production (class sheet)'),
        h('button', { class: 'btn small', onclick: () => setAll(Object.assign(DEF(), { w: 1 })) }, 'Level production (class sheet)')),
      h('div', { class: 'grid g2', style: { marginTop: '10px' } }, sl.w, sl.short, sl.rB, savSeg)));
    el.append(h('div', { class: 'card' }, kpi, verdict));
    el.append(h('div', { class: 'card' }, h('h3', null, 'The bank loan, month by month ($ thousand)'), c1,
      h('p', { class: 'muted', html: '<span style="color:var(--s1);font-weight:700">━ your plan</span> · <span style="color:var(--s2);font-weight:700">╌ seasonal (case)</span> · <span style="color:var(--s7);font-weight:700">╌ level (class sheet)</span> · <span style="color:var(--bad);font-weight:700">┄ $2.0m credit line</span>' })));
    el.append(h('div', { class: 'card' }, h('h3', null, 'What the loan finances: receivables and stock ($ thousand)'), c2,
      h('p', { class: 'muted', html: '<span style="color:var(--s2);font-weight:700">━ receivables</span> · <span style="color:var(--s3);font-weight:700">━ stock</span> · <span style="color:var(--s1);font-weight:700">╌ bank loan</span>. Under level production, stock builds from January to July. Receivables build from August to November. The loan peaks in between, when both are high.' })));
    const segBox = h('div');
    segBox.append(seg(STMT, which, v => { which = v; draw(); }));
    el.append(h('div', { class: 'card' }, h('h3', null, 'The statements'), segBox, tbl, note));
    buildSav(); draw();
  }

  /* =========================================================== MONTH BY MONTH */
  function renderBuild(el) {
    const st = { plan: 'L', m: 8 };
    const out = h('div');
    function draw() {
      const E = st.plan === 'L' ? LEVEL : SEAS, r = E.R[st.m], m = st.m, pr = m ? E.R[m - 1] : null;
      const mn = MONL[m], prevName = m ? MONL[m - 1] : 'December 1993', prev2Name = m >= 2 ? MONL[m - 2] : (m === 1 ? 'December 1993' : 'November 1993');
      const salesPrev = m ? E.R[m - 1].sales : TW.dec93;
      const lvl = st.plan === 'L';
      const steps = [
        ['1 · Sales and receivables', `<div class="formula">Sales in ${mn} = ${F.usd(r.sales, 0)}<br>Customers pay after 60 days, so receivables at the end of ${mn} = sales of ${prevName} + ${mn} = ${F.usd(salesPrev, 0)} + ${F.usd(r.sales, 0)} = <b>${F.usd(r.ar, 0)}</b><br>Cash collected in ${mn} = sales of ${prev2Name} = <b>${F.usd(r.coll, 0)}</b></div>`],
        ['2 · Output, purchases and stock', lvl
          ? `<div class="formula">Level output at cost = 10,000 × 65.1% ÷ 12 = ${F.usd(r.out, 1)} every month<br>Cost of goods sold = 65.1% × ${F.usd(r.sales, 0)} = ${F.usd(r.cogs, 2)}<br>Closing stock = ${F.usd(r.invOB, 2)} + ${F.usd(r.out, 1)} − ${F.usd(r.cogs, 2)} = <b>${F.usd(r.inv, 2)}</b><br>Materials bought = 3,000 ÷ 12 = ${F.usd(r.pur, 0)}, so payables at the month end = <b>${F.usd(r.ap, 0)}</b> (30 days)<br>Wages and other production costs = ${F.usd(r.out, 1)} − ${F.usd(r.pur, 0)} = ${F.usd(r.wages, 1)}</div>`
          : `<div class="formula">Toys are made as they are sold: output = cost of goods sold = 70% × ${F.usd(r.sales, 0)} = ${F.usd(r.out, 1)}<br>Stock stays at <b>${F.usd(r.inv, 0)}</b><br>Materials bought = 30% × ${F.usd(r.sales, 0)} = ${F.usd(r.pur, 1)}, so payables at the month end = <b>${F.usd(r.ap, 1)}</b> (30 days)<br>Wages and other production costs = ${F.usd(r.out, 1)} − ${F.usd(r.pur, 1)} = ${F.usd(r.wages, 1)}</div>`],
        ['3 · Income statement', `<div class="formula">Gross profit = ${F.usd(r.sales, 0)} − ${F.usd(r.cogs, 2)} = ${F.usd(r.gp, 2)}<br>Operating expenses = 200${lvl ? ` + storage ${F.usd(r.stor, 2)} = ${F.usd(r.opex, 2)}<br>&nbsp;&nbsp;&nbsp;&nbsp;(storage = 115 × this month's stock ÷ the year's total of month-end stock)` : ` = ${F.usd(r.opex, 2)}`}<br>Interest expense = opening bank loan ${F.usd(r.npOB, 2)} × 9% ÷ 12<br>&nbsp;&nbsp;&nbsp;&nbsp;+ long-term debt ${F.usd((m ? E.R[m - 1].ltd : TW.open.ltd) + TW.open.ltdc, 0)} × 9.625% ÷ 12 = ${F.usd(r.ie, 3)}<br>Interest income = opening cash ${F.usd(r.cashOB, 2)} × 4% ÷ 12 = ${F.usd(r.ii, 3)}<br>Profit before taxes = ${sg2(r.pbt, 2)}; tax at 34% = ${sg2(r.tx, 2)}; <b>net profit = ${sg2(r.ni, 2)}</b></div>${r.pbt < 0 ? '<p class="muted">A loss gives a tax credit (negative tax), as in the case\'s Exhibit 2.</p>' : ''}`],
        ['4 · Accrued taxes', `<div class="formula">Accrued taxes = opening ${sg2(r.accOB, 2)} + this month's tax ${sg2(r.tx, 2)} − tax paid ${F.usd(r.taxP, 0)} = <b>${sg2(r.acc, 2)}</b></div><p class="muted">The tax charge builds up month by month, but tax is paid only on the dates in the case: $88k for 1993 on 15 March, and $35k on 15 April, June, September and December. A negative balance means Toy World has paid (or been credited with) more than its tax so far.</p>`],
        ['5 · Cash budget', `<div class="formula">Inflows = collections ${F.usd(r.coll, 0)} + interest income ${F.usd(r.ii, 2)} = ${F.usd(r.inflow, 2)}<br>Outflows = suppliers ${F.usd(r.payV, 1)} (last month's purchases) + tax ${F.usd(r.taxP, 0)} + debt repayment ${F.usd(r.ltdP, 0)}<br>&nbsp;&nbsp;&nbsp;&nbsp;+ operating expenses ${F.usd(r.opex, 2)} + interest ${F.usd(r.ie, 3)} + wages ${F.usd(r.wages, 1)} = ${F.usd(r.outflow, 2)}<br>Net inflow = <b>${sg2(r.net, 2)}</b><br>Cash before borrowing = ${F.usd(r.cashOB, 2)} + (${sg2(r.net, 2)}) = ${sg2(r.pre, 2)}</div>`],
        ['6 · The bank loan (the plug)', `<div class="formula">Minimum cash = 200. Loan change = the larger of (200 − cash before borrowing) and (− opening loan) = ${sg2(r.chg, 2)}<br>Closing bank loan = ${F.usd(r.npOB, 2)} + (${sg2(r.chg, 2)}) = <b>${F.usd(r.np, 2)}</b>; closing cash = <b>${F.usd(r.cash, 2)}</b></div><p class="muted">If cash before borrowing is below $200k, the bank lends the gap. If it is above, the surplus repays the loan; once the loan is zero, spare cash builds up and earns interest.</p>`],
        ['7 · The balance sheet balances', `<div class="formula">Assets = cash ${F.usd(r.cash, 1)} + receivables ${F.usd(r.ar, 0)} + stock ${F.usd(r.inv, 1)} + plant 1,176 = ${F.usd(r.ta, 2)}<br>Liabilities and equity = payables ${F.usd(r.ap, 1)} + bank ${F.usd(r.np, 1)} + accrued taxes ${sg2(r.acc, 1)}<br>&nbsp;&nbsp;&nbsp;&nbsp;+ current long-term debt 50 + long-term debt ${F.usd(r.ltd, 0)} + equity ${F.usd(r.eq, 1)} = ${F.usd(r.tl, 2)}</div><p class="muted">Equity grows by each month's net profit (no dividends). Because the loan is the plug, the two sides always agree.</p>`]];
      out.innerHTML = steps.map(([t, x]) => `<div class="step"><h4 style="margin:0 0 6px">${t}</h4>${x}</div>`).join('');
    }
    const segP = seg([{ v: 'S', t: 'Seasonal production' }, { v: 'L', t: 'Level production (class sheet)' }], st.plan, v => { st.plan = v; draw(); });
    const sM = slider('Month of 1994', 1, 12, 1, st.m + 1, v => MONL[v - 1], v => { st.m = v - 1; draw(); });
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Step by step'),
      h('h2', null, 'Pro forma statements, built one month at a time'),
      h('p', { class: 'lede', html: 'Pick a plan and a month. Each line of that month\'s income statement, cash budget and balance sheet is shown with its working, in the order the class sheet builds them. Follow one month in full, then step through the year to see why the loan rises and falls.' }),
      h('div', { class: 'grid g2' }, h('div', null, segP), sM)));
    el.append(h('div', { class: 'card' }, out));
    draw();
  }

  /* =========================================================== TRADE-OFF */
  function renderTradeoff(el) {
    const S = SEAS, Lv = LEVEL, dI = Lv.ie - S.ie, dII = Lv.ii - S.ii;
    const sv = (x, d = 1) => (x < -1e-9 ? '−' : '+') + F.usd(Math.abs(x), d);
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Analysis'),
      h('h2', null, 'Profit, financing and risk under level production'),
      h('p', { class: 'lede', html: 'Level production is judged on three things: how much extra profit it brings, how much extra money it needs, and what happens if the sales forecast is wrong. This tab measures each one with the class sheet\'s method.' })));
    el.append(h('div', { class: 'card' },
      h('h3', null, 'A · From seasonal to level production: where the extra profit comes from ($ thousand)'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th style="text-align:left">Item</th><th style="text-align:left">Working</th><th>Effect on profit</th></tr>
        <tr><td style="text-align:left">No overtime premiums</td><td style="text-align:left" class="muted">Production manager's estimate</td><td>+225.0</td></tr>
        <tr><td style="text-align:left">Other direct-labour savings</td><td style="text-align:left" class="muted">Production manager's estimate</td><td>+265.0</td></tr>
        <tr class="hl"><td style="text-align:left">Lower cost of goods sold</td><td style="text-align:left" class="muted">(70% − 65.1%) × 10,000</td><td>+490.0</td></tr>
        <tr><td style="text-align:left">Storage and handling</td><td style="text-align:left" class="muted">In operating expenses</td><td>−115.0</td></tr>
        <tr><td style="text-align:left">More interest on the bank loan</td><td style="text-align:left" class="muted">${F.usd(Lv.ie, 1)} − ${F.usd(S.ie, 1)}</td><td>${sv(-dI)}</td></tr>
        <tr><td style="text-align:left">Less interest earned on spare cash</td><td style="text-align:left" class="muted">${F.usd(Lv.ii, 1)} − ${F.usd(S.ii, 1)}</td><td>${sv(dII)}</td></tr>
        <tr class="hl"><td style="text-align:left">Change in profit before taxes</td><td style="text-align:left" class="muted">${F.usd(Lv.pbt, 1)} − ${F.usd(S.pbt, 1)}</td><td><b>${sv(Lv.pbt - S.pbt)}</b></td></tr>
        <tr><td style="text-align:left">Tax at 34%</td><td></td><td>${sv(-(Lv.tx - S.tx))}</td></tr>
        <tr class="hl"><td style="text-align:left"><b>Change in net profit</b></td><td style="text-align:left" class="muted">${F.usd(Lv.ni, 1)} − ${F.usd(S.ni, 1)}</td><td><b>${sv(Lv.ni - S.ni)}</b></td></tr></table>` }),
      h('p', { html: `The extra interest paid and the interest no longer earned (about ${F.usd(dI - dII, 0)} together) are the cost of financing the stock. They take almost a third of the ${F.usd(490 - 115, 0)} saved after storage. If only the overtime saving is real, level production earns <b>${k$(toyWorld(Object.assign(DEF(), { w: 1, sav: 225 })).ni, 1)}</b>, less than seasonal production's ${k$(S.ni, 1)}.` })));

    /* B: a mixed schedule */
    const mix = { w: 0.5 }, mOut = h('div'), mChart = h('div');
    const curve = []; for (let i = 0; i <= 100; i++) { const E = toyWorld(Object.assign(DEF(), { w: i / 100 })); curve.push([E.peak, E.ni, i / 100]); }
    const wStar = maxShareInLine(DEF()), Estar = toyWorld(Object.assign(DEF(), { w: wStar }));
    function drawMix() {
      const E = toyWorld(Object.assign(DEF(), { w: mix.w }));
      lineChart(mChart, { width: 900, height: 280, aria: 'Net profit against peak bank loan for different shares of level output', x: { min: 1500, max: 4200, fmt: v => F.usd(v, 0), label: 'Peak bank loan in 1994 ($ thousand)' }, y: { min: 340, max: 540, fmt: v => F.usd(v, 0) },
        series: [{ name: 'Share of level output, 0% to 100%', label: false, color: 'var(--s1)', width: 3, data: curve.map(c => [c[0], c[1]]) }],
        dots: [{ x: SEAS.peak, y: SEAS.ni, color: 'var(--s2)', label: 'seasonal' }, { x: LEVEL.peak, y: LEVEL.ni, color: 'var(--s7)', label: 'level' }, { x: E.peak, y: E.ni, color: 'var(--s1)', label: P(mix.w, 0) }],
        marks: [{ x: TW.line, label: '$2.0m line' }],
        tipFmt: x => { let b = curve[0]; curve.forEach(c => { if (Math.abs(c[0] - x) < Math.abs(b[0] - x)) b = c; }); return `<b>${P(b[2], 0)} level output</b><br>peak loan ${F.usd(b[0], 0)}<br>net profit ${F.usd(b[1], 1)}`; } });
      mOut.innerHTML = `<div class="callout"><b>${P(mix.w, 0)} of output on a level schedule</b>: net profit ${k$(E.ni, 1)}; peak loan ${k$(E.peak, 0)} (${MONL[E.peakM]}); ${E.above} month${E.above === 1 ? '' : 's'} above the line; highest stock ${k$(E.peakInv, 0)}.</div>`;
    }
    el.append(h('div', { class: 'card' },
      h('h3', null, 'B · Between the two plans: making part of the output on a level schedule'),
      h('p', { html: `The case gives two plans, but Toy World could also mix them: make a fixed share of the year's output evenly every month, and the rest to order. Each point on the curve is one such mix, built with the same monthly method (the saving and the storage cost are scaled by the share; this proportional scaling is a simplifying assumption). Every extra point of level output adds profit and adds borrowing. The largest share that keeps the loan within the $2.0m line is about <b>${P(wStar, 0)}</b>, with net profit of ${k$(Estar.ni, 1)}.` }),
      slider('Share of output made on a level schedule', 0, 1, 0.01, mix.w, v => P(v, 0), v => { mix.w = v; drawMix(); }),
      mChart, mOut,
      h('p', { class: 'muted' }, 'This mix is not in the case. It only blends the two plans the case gives, to show that the choice need not be all or nothing.')));
    drawMix();

    /* C: forecast risk */
    const risk = { wd: 0.2 }, rOut = h('div'), sg = x => (x < -1e-9 ? '−' : '') + F.usd(Math.abs(x), 1);
    function drawRisk() {
      const rows = [0, 0.1, 0.2, 0.3].map(sh => {
        const a = toyWorld(Object.assign(DEF(), { short: sh })), b = toyWorld(Object.assign(DEF(), { w: 1, short: sh }));
        const lead = b.pbt - a.pbt, be = b.extraInv > 1 ? lead / b.extraInv : null, niW = b.ni - risk.wd * b.extraInv * (1 - TW.tax);
        return `<tr><td style="text-align:left">${sh ? P(sh, 0) + ' below' : 'As forecast'}</td><td>${sg(a.ni)}</td><td>${sg(b.ni)}</td><td>${F.usd(b.endInv, 0)}</td><td>${F.usd(b.endNp, 0)}</td><td>${be == null ? '–' : P(be, 1)}</td><td style="color:${niW >= a.ni ? 'var(--good)' : 'var(--bad)'}">${sg(niW)}</td></tr>`;
      }).join('');
      rOut.innerHTML = `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">August–December sales</th><th>Seasonal: net profit</th><th>Level: net profit (unsold toys at cost)</th><th>Level: stock at 31 Dec</th><th>Level: bank loan at 31 Dec</th><th>Level: break-even fall in the value of unsold toys</th><th>Level: net profit if unsold toys lose ${P(risk.wd, 0)} of their cost</th></tr>${rows}</table></div>
        <p class="muted">Seasonal production makes only what is ordered, so a weak season leaves no extra stock. Its loan at 31 December is lower too (${F.usd(toyWorld(Object.assign(DEF(), { short: 0.2 })).endNp, 0)} at 20% below forecast). The break-even fall is the level plan's lead in profit before taxes divided by the unsold stock: a larger fall in value makes level production the worse plan. A fall in the value of unsold toys is a loss, so it also cuts tax at 34%.</p>`;
    }
    el.append(h('div', { class: 'card' },
      h('h3', null, 'C · Forecast risk: Christmas sales below the forecast'),
      h('p', { html: 'Under level production the toys are made from January onwards, on the strength of the forecast. If the Christmas season is weak, the toys are already made. Here, sales from August to December fall short by the same percentage, and level output stays as planned. The unsold toys stay in stock at cost, unless they lose value because the fashion has passed.' }),
      slider('Fall in the value of unsold toys (for the last column)', 0, 1, 0.05, risk.wd, v => P(v, 0) + ' of cost', v => { risk.wd = v; drawRisk(); }),
      rOut));
    drawRisk();
  }

  /* =========================================================== REAL WORLD */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S19_REAL) window.S19_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPT CHECKS */
  const QUIZ = [
    { q: 'Under seasonal production, Toy World\'s stock stays at $586k in every month of 1994. Why?', opts: ['Toys are made as orders arrive and shipped the same day, so output equals sales', 'The bank does not allow the stock to rise', 'Stock is valued at the 1993 cost', 'Materials are bought only once a year'], a: 0,
      why: 'The case says production and sales in each month tend to be equal, because shipments are made on the day an order is produced. Output = cost of goods sold, so closing stock = opening stock every month.',
      whyWrong: { 1: 'The bank\'s conditions concern the loan, not the stock.', 2: 'Valuation does not change the quantity. Stock is flat because output equals sales.', 3: 'Purchases are made weekly, for the coming week\'s production.' } },
    { q: 'Under level production, Toy World makes 10,000 × 65.1% ÷ 12 = $542.5k of toys (at cost) every month. In which month is the stock highest?', opts: ['July', 'September', 'December', 'January'], a: 0,
      why: 'Stock rises in every month in which output ($542.5k) is larger than cost of goods sold. That is true from January to July (July\'s cost of goods sold is only 65.1% × 160 = $104.2k). From August to December, monthly cost of goods sold is larger than the $542.5k of output, so the stock falls. The peak is $3,732.5k at the end of July.',
      whyWrong: { 1: 'September is when the bank loan peaks. Stock has already fallen to $2,565k by then.', 2: 'By December the stock is back to $586k.', 3: 'January is the first month of the build-up, not its end.' } },
    { q: 'Under level production the stock peaks in July, but the bank loan peaks in September. Why is the loan still rising in August and September?', opts: ['Receivables are building: August and September sales are collected only in October and November', 'Interest on the loan is added to it', 'Taxes are paid in August and September', 'Toy World buys more materials in August and September'], a: 0,
      why: 'Customers pay after 60 days. In August and September the stock turns into receivables, not cash, while wages, materials and operating expenses are still paid. Receivables reach $3,460k at the end of September. The loan falls once October brings in August\'s sales.',
      whyWrong: { 1: 'Interest is paid in cash each month. It adds only $25–30k a month at the peak, far less than the rise in the loan.', 2: 'Only one tax payment ($35k, 15 September) falls in these months.', 3: 'Under level production purchases are the same every month: 3,000 ÷ 12 = $250k.' } },
    { q: 'Customers pay Toy World after 60 days. What are receivables at the end of October 1994 (September sales $1,840k, October sales $2,140k)?', opts: ['$3,980k', '$2,140k', '$1,840k', '$4,425k'], a: 0,
      why: 'With a 60-day collection period, the sales of the last two months are still unpaid: 1,840 + 2,140 = $3,980k (Exhibit 1).',
      whyWrong: { 1: 'This counts one month of sales: a 30-day period.', 2: 'September\'s sales are unpaid, but so are October\'s.', 3: 'This is the November figure (2,140 + 2,285).' } },
    { q: 'In the pro forma balance sheets, why is the bank loan (notes payable) the "plug"?', opts: ['Every other line follows from the plan; the loan is whatever keeps cash at its $200k minimum', 'The bank sets the loan in advance for each month', 'The loan equals receivables plus stock', 'The loan is the largest liability'], a: 0,
      why: 'Sales, collections, stock, payables, taxes, debt repayments and profit are all forecast first. Cash must stay at $200k. The loan then fills the gap, so the balance sheet balances (footnote f of Exhibit 1).',
      whyWrong: { 1: 'The bank sets a limit ($2.0m), not a monthly amount. Toy World borrows only what it needs.', 2: 'Receivables and stock are what the loan finances, but the loan is much smaller than them.', 3: 'Size has nothing to do with it. The loan is the item left free to balance the statement.' } },
    { q: 'Under level production Toy World buys $250k of materials every month on net 30. What are its accounts payable at the end of each month?', opts: ['$250k', '$500k', '$3,000k', '$125k'], a: 0,
      why: 'Purchases are paid 30 days later, so at each month end only that month\'s purchases are unpaid: 3,000 ÷ 12 = $250k. Under seasonal production payables follow sales instead (30% of the month\'s sales).',
      whyWrong: { 1: 'That would be two months of purchases, a 60-day payment period.', 2: 'This is the year\'s purchases.', 3: 'This is half a month of purchases.' } },
    { q: 'Level production saves $490k on cost of goods sold and adds $115k of storage, a pre-tax gain of $375k. Yet profit before taxes rises by only about $256k. What explains most of the gap?', opts: ['About $105k more interest on the larger bank loan, and about $15k less interest earned on spare cash', 'Taxes at 34%', 'Lower sales under level production', 'Higher depreciation on the plant'], a: 0,
      why: 'In the class sheet, interest expense rises from $89.5k to $194.1k (+$104.6k) and interest income falls from $26.1k to $11.5k (−$14.6k). 375 − 104.6 − 14.6 = $255.8k. The money tied up in stock has a cost.',
      whyWrong: { 1: 'Taxes come after profit before taxes. They explain why net profit rises by $168.8k, not the gap before tax.', 2: 'Sales are $10,000k under both plans.', 3: 'Capital spending equals depreciation under both plans, and plant does not change.' } },
    { q: 'The bank will lend up to $2.0m and wants the loan fully repaid for at least 30 days during the year. Which condition does the level-production plan fail?', opts: ['Only the $2.0m limit: the loan is above it from June to November', 'Only the 30-day clean-up', 'Both conditions', 'Neither condition'], a: 0,
      why: 'The loan peaks at $3,986k in September and is above $2.0m for six months. But it is zero at the end of January and February, so the clean-up can be met.',
      whyWrong: { 1: 'The January–February surplus repays the opening $752k loan, so the loan is off the books for two months.', 2: 'The clean-up holds; only the limit fails.', 3: 'The loan is about twice the line in September.' } },
    { q: 'Suppose only the overtime saving ($225k) is real and the other $265k of labour savings does not happen. How does level production compare with seasonal production?', opts: ['It earns less than seasonal production, and still needs a much larger loan', 'It still earns about $169k more', 'It earns the same', 'It needs a smaller loan than seasonal production'], a: 0,
      why: 'Cost of goods sold falls only to 67.75%. After $115k of storage and over $100k of extra interest, nothing is left: net profit is about $341k against $354k for seasonal production, and the loan still peaks above $4m. The whole case for level production rests on the uncertain labour savings.',
      whyWrong: { 1: 'The $169k gain needs both savings.', 2: 'Storage and interest cost more than the $225k saved.', 3: 'The stock is built either way, so the loan stays far above the seasonal plan\'s.' } },
    { q: 'Under level production, Christmas orders come in 20% below the forecast. What happens that would not happen under seasonal production?', opts: ['Toys made earlier in the year are left unsold, and the year-end loan is much higher', 'Sales fall', 'Profit falls', 'Receivables fall'], a: 0,
      why: 'Level output is fixed from January. A weak season leaves about $1,170k of extra toys in stock at 31 December and the loan at about $1,890k, against about $850k under seasonal production. Seasonal production simply makes less. Fad toys may also lose value.',
      whyWrong: { 1: 'Sales fall under both plans.', 2: 'Profit falls under both plans.', 3: 'Receivables fall under both plans, because sales fall.' } },
    { q: 'In July 1994, Toy World\'s accrued taxes are negative (about −$470k under level production). What does that mean?', opts: ['Losses from January to July give tax credits, and estimated tax is paid anyway, so Toy World has paid more than it owes so far', 'Toy World owes $470k of tax', 'The tax rate is negative', 'An error in the balance sheet'], a: 0,
      why: 'Each month\'s tax is 34% of that month\'s profit. January to July are loss months, so the tax charge is negative (a credit). Meanwhile $88k (1993 tax) and $35k in April and June are paid. The account turns positive again in the autumn, when profits arrive.',
      whyWrong: { 1: 'A positive balance would mean tax owed. A negative one means the opposite.', 2: 'The rate is 34% throughout; the profit is negative.', 3: 'The balance sheet balances every month. The negative balance is real: Toy World has paid more tax than it owes so far.' } },
    { q: 'At the start of a month the bank loan is $752k and long-term debt (including the current portion) is $450k. Using the class sheet\'s method, what is that month\'s interest expense?', opts: ['$9.25k', '$5.64k', '$111.0k', '$3.61k'], a: 0,
      why: '752 × 9% ÷ 12 = 5.64, plus 450 × 9.625% ÷ 12 = 3.61, so 9.25 (January 1994 in the class sheet). Interest is charged on the balances at the start of the month.',
      whyWrong: { 1: 'This is the bank interest only.', 2: 'This is a full year of interest, not one month.', 3: 'This is the long-term debt interest only.' } },
    { q: 'Toy World is profitable under both plans, yet it borrows heavily every autumn. Why?', opts: ['Profit is earned when toys are sold, but cash arrives 60 days later, while production costs are paid earlier', 'It pays a large dividend in the autumn', 'Its profit margins are negative in the autumn', 'It repays long-term debt in the autumn'], a: 0,
      why: 'Sales of August to December are booked as profit at once, but the cash comes in October to February. Meanwhile wages, materials and expenses are paid as they occur. Money is tied up in receivables (and, under level production, in stock), and the bank finances it until customers pay.',
      whyWrong: { 1: 'The case has no dividends; equity grows by the full profit.', 2: 'August to December are the profitable months.', 3: 'Only $25k is repaid in December.' } },
    { q: 'Sugar mills such as Balrampur Chini hold far more stock and bank loans in March than in September. How does this compare with Toy World?', opts: ['It is the reverse of Toy World\'s level plan. Production is seasonal (the crushing season), but sales are spread over the year. So stock is built up and financed until it is sold', 'It is the same as Toy World\'s seasonal plan', 'Sugar mills have no working capital', 'The mills borrow to pay dividends in March'], a: 0,
      why: 'Cane is crushed only for part of the year, but sugar sells all year. Stock piles up during the season and the bank finances it; as the sugar is sold, the stock and the loan fall. Balrampur Chini\'s stock fell from ₹3,135 crore (March 2026) to ₹713 crore (September 2026), and its short-term loans from ₹2,261 crore to ₹303 crore.',
      whyWrong: { 1: 'Under Toy World\'s seasonal plan, output follows sales and stock stays flat. The mill\'s stock swings because output does not follow sales.', 2: 'Stock is a large part of a sugar mill\'s working capital.', 3: 'The fall in loans follows the fall in stock, not dividends.' } }];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s19-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each step of the Toy World analysis.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's19-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S19_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. All cases work in quarters, so a calculator is enough. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter amounts without the ₹ sign or commas, and percentages as numbers (12.34 for 12.34%). Answers close to the exact value count as correct: about ±1% for amounts (tighter where a common slip lands close) and ±0.05 percentage points for percentages. Rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S19 = { mount, TABS, go, _toyWorld: toyWorld };
})();
