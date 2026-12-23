/* Session 20: the financing decision (EPS, ROI, ROE, point of indifference, operating and financial leverage). UI module.
   Reproduces the instructor's class sheet: EPS 23.03 / 28.75 / 40.83, ROI 14.89%, ROE 10.42% / 10.88% / 11.49%,
   DFL 1.19, EBIT* 38, EPS* 7, DOL 18.19, DTL 21.66. All case figures in ₹ million. */
(function () {
  'use strict';
  const { $, $$, h, F, Store, lineChart, problem, mcq, slider, seg } = ICF;
  const SN = 20;
  const nm = (x, d = 2) => (!isFinite(x) ? '–' : (x < -0.5 * Math.pow(10, -d) ? '−' : '') + F.usd(Math.abs(x), d));
  const pc = (x, d = 2) => (!isFinite(x) ? '–' : (x < -0.5 * Math.pow(10, -d - 2) ? '−' : '') + (Math.abs(x) * 100).toFixed(d) + '%');
  const rs = (x, d = 2) => (!isFinite(x) ? '–' : (x < -0.5 * Math.pow(10, -d) ? '−' : '') + '₹' + F.usd(Math.abs(x), d));
  const sp = (x, d = 1) => (x > 0.5 * Math.pow(10, -d - 2) ? '+' : '') + pc(x, d);
  const box = (v, l, c) => `<div class="statbox stat"><span class="v"${c ? ` style="color:${c}"` : ''}>${v}</span><span class="l">${l}</span></div>`;
  const key = (c, t, dash) => `<span style="color:${c};font-weight:700">${dash ? '╌' : '━'} ${t}</span>`;

  /* =========================================================== ENGINE */
  const X = { need: 200, price: 100, n0: 1.8, E0: 639.6, r: 0.10, t: 0.30, ebit: 125, sales: 4032.3, fShare: 0.55 };
  function plan(s, w) { // w = share of the money raised as debt
    const D = w * s.need, newE = s.need - D, E = s.E0 + newE, n = s.n0 + newE / s.price, I = D * s.r, pbt = s.ebit - I, tax = pbt * s.t, pat = pbt - tax;
    return { w, D, E, n, I, ebit: s.ebit, pbt, tax, pat, eps: pat / n, roi: s.ebit / (E + D), roe: pat / E, de: D / E, dfl: pbt > 0 ? s.ebit / pbt : NaN };
  }
  const indiff = (I1, n1, I2, n2) => (n1 * I2 - n2 * I1) / (n1 - n2);
  function lev(s) { const vc = s.S * s.v, c = s.S - vc, ebit = c - s.F, pbt = ebit - s.I; return { vc, c, ebit, pbt, dol: ebit > 0 ? c / ebit : NaN, dfl: pbt > 0 ? ebit / pbt : NaN, dtl: pbt > 0 ? c / pbt : NaN }; }
  const XF = X.fShare * (X.sales - X.ebit), XV = (1 - X.fShare) * (X.sales - X.ebit) / X.sales;

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'plans', t: 'Financing plans: EPS, ROI and ROE' },
    { id: 'indiff', t: 'Point of indifference & DFL' },
    { id: 'leverage', t: 'Operating & total leverage' },
    { id: 'roe', t: 'ROI, ROE & the interest rate' },
    { id: 'real', t: 'Real-world leverage' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderPlans($('#panel-plans'));
    renderIndiff($('#panel-indiff'));
    renderLeverage($('#panel-leverage'));
    renderRoe($('#panel-roe'));
    if (window.S20_REAL) window.S20_REAL($('#panel-real'));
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
    const NOTES = window.S20_NOTES || {};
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
    const a = plan(X, 0), b = plan(X, 0.5), c = plan(X, 1);
    el.append(h('div', { class: 'card hero' },
      h('div', { class: 'kicker' }, 'Session 20 · The financing decision'),
      h('h1', null, 'Raising capital: equity, debt and the measurement of risk'),
      h('p', { class: 'lede', html: 'XYZ Ltd has accepted an expansion project. It needs <b>₹200 million</b>. It can sell new shares, borrow, or do some of each. This session compares the plans in two ways. First, which plan gives shareholders the higher <b>earnings per share (EPS)</b> and <b>return on equity (ROE)</b>? Second, how much <b>risk</b> does each plan add?' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('plans') }, 'Compare the financing plans →'),
        h('button', { class: 'btn', onclick: () => go('indiff') }, 'Point of indifference'),
        h('button', { class: 'btn', onclick: () => go('leverage') }, 'Operating and total leverage'))));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Results for XYZ Ltd'),
      h('div', { class: 'statrow', html: box(rs(a.eps), 'EPS with 100% equity') + box(rs(c.eps), 'EPS with 100% debt') + box(rs(38, 0) + 'm', 'EBIT at which both plans give the same EPS') + box(nm(lev({ S: X.sales, v: XV, F: XF, I: 20 }).dtl), 'Degree of total leverage with debt') }),
      h('p', { html: `Debt raises EPS from ${rs(a.eps)} to ${rs(c.eps)}, because no new shares are issued. A mix of half and half gives ${rs(b.eps)}. But the interest of ₹20 million must be paid in every year, good or bad. So EPS also moves more when profits change.` })));
    el.append(h('div', { class: 'card' }, h('h3', null, 'The tools of this session'),
      h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th>Question</th><th style="text-align:left">Tool</th><th style="text-align:left">Section</th></tr>' + [
        ['Which plan gives the higher EPS and ROE?', 'EPS, ROI and ROE under each plan', 'plans'],
        ['At what EBIT does the answer change?', 'Point of indifference', 'indiff'],
        ['How much risk does debt add?', 'Degree of financial leverage (DFL)', 'indiff'],
        ['How risky is the business itself?', 'Degree of operating leverage (DOL)', 'leverage'],
        ['What is the total effect of a change in sales?', 'Degree of total leverage (DTL)', 'leverage'],
        ['When does debt raise ROE?', 'ROE = [ROI + (ROI − r) × D/E] × (1 − t)', 'roe']].map(r => `<tr><td>${r[0]}</td><td style="text-align:left">${r[1]}</td><td style="text-align:left"><a href="#s20/${r[2]}" data-go="${r[2]}">${TABS.find(t => t.id === r[2]).t}</a></td></tr>`).join('') + '</table>' })));
    $$('a[data-go]', el).forEach(l => l.addEventListener('click', e => { e.preventDefault(); go(l.dataset.go); }));
  }

  /* =========================================================== PLANS */
  function renderPlans(el) {
    const s = Object.assign({}, X); let w = 0.25;
    const tbl = h('div', { class: 'tblwrap' }), kpi = h('div', { class: 'statrow' }), ch = h('div'), msg = h('div', { class: 'callout' });
    function draw() {
      const a = plan(s, 0), b = plan(s, 0.5), c = plan(s, 1), y = plan(s, w), L = [a, b, c, y];
      kpi.innerHTML = box(rs(y.eps), 'EPS, your plan') + box(pc(y.roi), 'ROI, your plan') + box(pc(y.roe), 'ROE, your plan') + box(nm(y.dfl), 'DFL, your plan');
      const row = (l, f, hl) => `<tr${hl ? ' class="hl"' : ''}><td>${l}</td>` + L.map(p => `<td>${f(p)}</td>`).join('') + '</tr>';
      tbl.innerHTML = `<table class="tbl"><tr><th>₹ million</th><th>100% equity</th><th>50:50</th><th>100% debt</th><th>Your plan: ${pc(w, 0)} debt</th></tr>` +
        row('New debt', p => nm(p.D, 1)) + row('Book equity after the issue', p => nm(p.E, 1)) + row('D/E', p => nm(p.de, 3)) + row('EBIT', p => nm(p.ebit, 1)) + row('Interest', p => nm(p.I, 1)) + row('Profit before tax', p => nm(p.pbt, 1)) + row('Tax', p => nm(p.tax, 1)) + row('Profit after tax (PAT)', p => nm(p.pat, 1)) + row('Number of shares (million)', p => nm(p.n, 2)) +
        row('EPS (₹)', p => nm(p.eps), true) + row('ROI', p => pc(p.roi)) + row('ROE', p => pc(p.roe), true) + '</table>';
      const pts = []; for (let i = 0; i <= 50; i++) pts.push([i * 2, plan(s, i / 50).eps]);
      const ys = pts.map(p => p[1]), lo = Math.min(0, ...ys), hi = Math.max(...ys, 1);
      lineChart(ch, { height: 280, aria: 'EPS against the share of debt', x: { min: 0, max: 100, fmt: v => v + '%', label: 'Share of the money raised as debt' }, y: { min: lo * 1.15, max: hi * 1.15, fmt: v => rs(v, 0) },
        series: [{ name: 'EPS', color: 'var(--s1)', data: pts, width: 3, label: false }], dots: [{ x: w * 100, y: y.eps, color: 'var(--s2)', label: rs(y.eps) }], tipFmt: (x, v) => `${x}% debt<br>EPS: <b>${rs(v[0].v)}</b>` });
      const dE = c.eps - a.eps, dR = c.roe - a.roe;
      msg.innerHTML = `<b>What the table shows.</b> Interest lowers PAT from ${nm(a.pat, 1)} to ${nm(c.pat, 1)}. New shares are avoided, so PAT is shared among ${nm(c.n, 1)} million shares instead of ${nm(a.n, 1)} million. ` +
        (Math.abs(dE) < 0.005 ? 'The two effects cancel. EPS is the same with equity and with debt.' : dE > 0 ? `The effect of fewer shares is stronger. EPS is <b>higher with debt</b> (${rs(c.eps)} against ${rs(a.eps)}).` : `The effect of interest is stronger. EPS is <b>lower with debt</b> (${rs(c.eps)} against ${rs(a.eps)}).`) +
        ` ROI is ${pc(a.roi)} under every plan, because it does not depend on who supplied the money. ` + (Math.abs(dR) < 5e-6 ? 'ROI equals the interest rate, so ROE is the same under both plans.' : dR > 0 ? 'ROI is above the interest rate, so debt also raises ROE.' : 'ROI is below the interest rate, so debt lowers ROE.') + (L.some(p => p.pbt < 0) ? ' <b>Negative tax:</b> where profit before tax is negative, the table assumes that the loss saves tax on the firm\'s other income.' : '');
    }
    const sl = {
      w: slider('Share of the ₹200 million raised as debt', 0, 1, 0.05, w, v => pc(v, 0), v => { w = v; draw(); }),
      ebit: slider('EBIT with the project (₹ million)', 10, 250, 5, s.ebit, v => nm(v, 0), v => { s.ebit = v; draw(); }),
      price: slider('Issue price of a new share (₹)', 50, 400, 10, s.price, v => rs(v, 0), v => { s.price = v; draw(); }),
      r: slider('Interest rate on debt', 0.05, 0.18, 0.005, s.r, v => pc(v, 1), v => { s.r = v; draw(); }) };
    const set = o => { Object.assign(s, X, o); ['ebit', 'price', 'r'].forEach(k => sl[k].set(s[k])); draw(); };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Financing plans'), h('h2', null, 'EPS, ROI and ROE under equity, debt and a mix of the two'),
      h('p', { class: 'lede', html: 'The first three columns reproduce the class sheet. The last column is your own plan. Move the sliders and see which lines change. EBIT is the same in every column, because the project does not depend on how it is financed.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), h('button', { class: 'btn small', onclick: () => set({}) }, 'Class case (EBIT 125)'), h('button', { class: 'btn small', onclick: () => set({ ebit: 25 }) }, 'Weak year (EBIT 25)'), h('button', { class: 'btn small', onclick: () => set({ ebit: 225 }) }, 'Strong year (EBIT 225)')),
      h('div', { class: 'grid g2', style: { marginTop: '10px' } }, sl.w, sl.ebit, sl.price, sl.r)));
    el.append(h('div', { class: 'card' }, kpi, tbl, msg));
    el.append(h('div', { class: 'card' }, h('h3', null, 'EPS and the share of debt'), ch, h('p', { class: 'muted' }, 'The dot is your plan. A rising line means that more debt gives a higher EPS at this EBIT. In a weak year the line falls.')));
    draw();
  }

  /* =========================================================== INDIFFERENCE & DFL */
  function renderIndiff(el) {
    const s = Object.assign({}, X), ch = h('div'), kpi = h('div', { class: 'statrow' }), msg = h('div', { class: 'callout' }), tbl = h('div', { class: 'tblwrap' });
    let chg = -0.10;
    function draw() {
      const I = s.need * s.r, n1 = s.n0 + s.need / s.price, n2 = s.n0, es = indiff(0, n1, I, n2), ep = es * (1 - s.t) / n1, a = plan(s, 0), c = plan(s, 1);
      const f1 = e => e * (1 - s.t) / n1, f2 = e => (e - I) * (1 - s.t) / n2, mx = 250, A = [], B = [];
      for (let e = 0; e <= mx; e += 2) { A.push([e, f1(e)]); B.push([e, f2(e)]); }
      kpi.innerHTML = box(rs(es, 1) + 'm', 'EBIT at the point of indifference') + box(rs(ep), 'EPS at that point') + box(nm(a.dfl), 'DFL with equity') + box(nm(c.dfl), 'DFL with debt');
      const dots = es <= mx ? [{ x: es, y: ep, color: 'var(--s7)', label: 'EBIT* ' + nm(es, 1), below: false }] : [];
      lineChart(ch, { height: 340, aria: 'EPS against EBIT under equity and debt', x: { min: 0, max: mx, fmt: v => nm(v, 0), label: 'EBIT (₹ million)' }, y: { min: f2(0) * 1.1, max: Math.max(f1(mx), f2(mx)) * 1.05, fmt: v => rs(v, 0) },
        series: [{ name: 'Debt', color: 'var(--s2)', data: B, width: 3, label: false }, { name: 'Equity', color: 'var(--s1)', data: A, width: 3, label: false }], dots, marks: [{ x: s.ebit, label: 'Expected EBIT' }],
        tipFmt: (x, v) => `EBIT ${x}<br>EPS with debt: <b>${rs(v[0].v)}</b><br>EPS with equity: <b>${rs(v[1].v)}</b>` });
      msg.innerHTML = `<b>Working.</b> (EBIT* − ${nm(I, 1)}) ÷ ${nm(n2, 1)} = EBIT* ÷ ${nm(n1, 2)}, so EBIT* = ${nm(es, 1)}. ` + (Math.abs(s.ebit - es) < 0.05 ? 'Expected EBIT is at this point. Both plans give the same EPS.' : s.ebit > es ? `Expected EBIT (${nm(s.ebit, 0)}) is above this point, so <b>debt</b> gives the higher EPS: ${rs(c.eps)} against ${rs(a.eps)}. EBIT can fall by ${pc(1 - es / s.ebit, 1)} before equity becomes better.` : `Expected EBIT (${nm(s.ebit, 0)}) is below this point, so <b>equity</b> gives the higher EPS: ${rs(a.eps)} against ${rs(c.eps)}.`);
      const t2 = Object.assign({}, s, { ebit: s.ebit * (1 + chg) }), a2 = plan(t2, 0), c2 = plan(t2, 1), b = plan(s, 0.5), b2 = plan(t2, 0.5);
      const r = (l, p, q) => `<tr><td>${l}</td><td>${nm(p.dfl)}</td><td>${rs(p.eps)}</td><td>${rs(q.eps)}</td><td style="color:${q.eps < p.eps ? 'var(--bad)' : 'var(--good)'}">${p.eps > 0 ? sp(q.eps / p.eps - 1) : '–'}</td></tr>`;
      tbl.innerHTML = `<table class="tbl"><tr><th>Plan</th><th>DFL</th><th>EPS at EBIT ${nm(s.ebit, 0)}</th><th>EPS at EBIT ${nm(t2.ebit, 1)}</th><th>Change in EPS</th></tr>` + r('100% equity', a, a2) + r('50:50', b, b2) + r('100% debt', c, c2) + '</table>';
    }
    const sl = {
      ebit: slider('Expected EBIT (₹ million)', 25, 225, 5, s.ebit, v => nm(v, 0), v => { s.ebit = v; draw(); }),
      price: slider('Issue price of a new share (₹)', 50, 400, 10, s.price, v => rs(v, 0), v => { s.price = v; draw(); }),
      r: slider('Interest rate on debt', 0.05, 0.18, 0.005, s.r, v => pc(v, 1), v => { s.r = v; draw(); }),
      chg: slider('Change in EBIT', -0.8, 0.8, 0.05, chg, v => sp(v, 0), v => { chg = v; draw(); }) };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'EPS–EBIT analysis'), h('h2', null, 'Point of indifference between debt and equity'),
      h('p', { class: 'lede', html: 'The chart shows EPS at every level of EBIT. The two lines cross at the <b>point of indifference</b>. To the right of it, debt gives the higher EPS. To the left of it, equity does.' }),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { Object.assign(s, X); ['ebit', 'price', 'r'].forEach(k => sl[k].set(s[k])); draw(); } }, 'Reset to the class case')),
      h('div', { class: 'grid g3', style: { marginTop: '10px' } }, sl.ebit, sl.price, sl.r)));
    el.append(h('div', { class: 'card' }, kpi, ch, h('p', { class: 'muted', html: key('var(--s2)', '100% debt') + ' · ' + key('var(--s1)', '100% equity') + ' · <span style="color:var(--s7);font-weight:700">● point of indifference</span>' }), msg));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Degree of financial leverage: how EPS reacts to EBIT'),
      h('p', { html: 'DFL = %ΔEPS ÷ %ΔEBIT = EBIT ÷ (EBIT − I). Change EBIT and compare the three plans. The change in EPS is DFL × the change in EBIT, as long as expected EBIT is above the interest.' }),
      h('div', { style: { maxWidth: '420px' } }, sl.chg), tbl,
      h('p', { class: 'muted' }, 'With no debt, EPS changes by the same percentage as EBIT. With debt, it changes by more, in both directions.')));
    draw();
  }

  /* =========================================================== LEVERAGE */
  function renderLeverage(el) {
    let fs = X.fShare, I = 20, ds = -0.02, n = X.n0;
    const kpi = h('div', { class: 'statrow' }), tbl = h('div', { class: 'tblwrap' }), msg = h('div', { class: 'callout' }), ch = h('div');
    const mk = () => { const c = X.sales - X.ebit; return { S: X.sales, v: (1 - fs) * c / X.sales, F: fs * c, I }; };
    function draw() {
      const s = mk(), a = lev(s), b = lev(Object.assign({}, s, { S: s.S * (1 + ds) })), q = (x, y) => sp(y / x - 1);
      const t = X.t, e1 = a.pbt * (1 - t) / n, e2 = b.pbt * (1 - t) / n;
      kpi.innerHTML = box(nm(a.dol), 'DOL = contribution ÷ EBIT') + box(nm(a.dfl), 'DFL = EBIT ÷ (EBIT − I)') + box(nm(a.dtl), 'DTL = DOL × DFL');
      const r = (l, x, y, hl, d = 1) => `<tr${hl ? ' class="hl"' : ''}><td>${l}</td><td>${nm(x, d)}</td><td>${nm(y, d)}</td><td>${Math.abs(y - x) < 1e-9 ? 'no change' : q(x, y)}</td></tr>`;
      tbl.innerHTML = '<table class="tbl"><tr><th>₹ million</th><th>Expected</th><th>After the change in sales</th><th>Change</th></tr>' + r('Sales', s.S, s.S * (1 + ds), true) + r('Variable costs', a.vc, b.vc) + r('Contribution', a.c, b.c) + r('Fixed operating costs', s.F, s.F) + r('EBIT', a.ebit, b.ebit, true) + r('Interest', I, I) + r('Profit before tax', a.pbt, b.pbt) + r('EPS (₹, ' + nm(n, 1) + ' million shares)', e1, e2, true, 2) + '</table>';
      msg.innerHTML = `<b>Reading the table.</b> Sales change by ${sp(ds)}. EBIT changes by ${nm(a.dol)} × ${sp(ds)} = ${sp(a.dol * ds)}. EPS changes by ${nm(a.dtl)} × ${sp(ds)} = <b>${sp(a.dtl * ds)}</b>. A fall in sales of ${pc(1 / a.dtl, 1)} would bring EPS to zero.` + (e2 < 0 ? ' In this case the firm makes a loss.' : '');
      const E = [], P = []; for (let i = -10; i <= 10; i++) { const x = i / 100; E.push([i, a.dol * x * 100]); P.push([i, a.dtl * x * 100]); }
      const m = Math.max(a.dtl * 10, 20) * 1.05;
      lineChart(ch, { height: 300, aria: 'Change in EBIT and EPS against change in sales', x: { min: -10, max: 10, fmt: v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v) + '%', label: 'Change in sales' }, y: { min: -m, max: m, fmt: v => (v < 0 ? '−' : '') + Math.abs(v) + '%' },
        series: [{ name: 'EPS', color: 'var(--s2)', data: P, width: 3, label: false }, { name: 'EBIT', color: 'var(--s1)', data: E, width: 3, label: false }], marks: [{ x: ds * 100, label: 'Your change' }], tipFmt: (x, v) => `Sales ${sp(x / 100, 0)}<br>EPS ${sp(v[0].v / 100, 0)}<br>EBIT ${sp(v[1].v / 100, 0)}` });
    }
    const sl = {
      fs: slider('Fixed costs as a share of operating costs', 0, 0.9, 0.05, fs, v => pc(v, 0), v => { fs = v; draw(); }),
      I: slider('Interest (₹ million a year)', 0, 60, 5, I, v => nm(v, 0), v => { I = v; draw(); }),
      ds: slider('Change in sales', -0.10, 0.10, 0.005, ds, v => sp(v, 1), v => { ds = v; draw(); }) };
    const set = (a, b, k) => { fs = a; I = b; n = k; sl.fs.set(a); sl.I.set(b); draw(); };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Operating, financial and total leverage'), h('h2', null, 'The effect of a change in sales on EBIT and EPS'),
      h('p', { class: 'lede', html: 'XYZ Ltd expects sales of ₹4,032.3 million and EBIT of ₹125 million. The class notes estimate that <b>55% of operating costs are fixed</b>. Fixed costs do not fall when sales fall. Interest does not fall either. Change the cost structure, the interest and the sales, and follow the effect down to EPS.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), h('button', { class: 'btn small', onclick: () => set(0.55, 20, 1.8) }, 'Class case with debt'), h('button', { class: 'btn small', onclick: () => set(0.55, 0, 3.8) }, 'Class case with equity'), h('button', { class: 'btn small', onclick: () => set(0.15, 20, 1.8) }, 'Mostly variable costs')),
      h('div', { class: 'grid g3', style: { marginTop: '10px' } }, sl.fs, sl.I, sl.ds)));
    el.append(h('div', { class: 'card' }, kpi, tbl, msg));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Sensitivity of EBIT and EPS to sales'), ch, h('p', { class: 'muted', html: key('var(--s1)', 'change in EBIT (slope = DOL)') + ' · ' + key('var(--s2)', 'change in EPS (slope = DTL)') + '. The steeper the line, the higher the risk.' })));

    /* ---- cyclical or not ---- */
    const IND = [['Packaged foods', 0, 'Everyday consumer goods are bought in good years and bad.'], ['Passenger cars', 1, 'A family can postpone a new car for a year or two.'], ['Hospitals and medicines', 0, 'Patients need treatment in every year.'], ['Cement and construction', 1, 'New buildings and roads are postponed when the economy is weak.'], ['Electricity supply', 0, 'Homes and shops need power in every year.'], ['Luxury watches', 1, 'Luxury goods are among the first purchases to be cut.'], ['Cigarettes and alcohol', 0, 'Demand for these products changes little with incomes.'], ['Airlines and hotels', 1, 'Holidays and business travel are cut in a weak year.'], ['School shoes and basic clothes', 0, 'Children need shoes and uniforms every year.'], ['Refrigerators and washing machines', 1, 'Consumer durables last long, so buyers can wait to replace them.']];
    const grid = h('div', { class: 'grid g2' });
    IND.forEach(([nme, c, why]) => {
      const out = h('div', { class: 'muted', style: { marginTop: '6px', minHeight: '1.4em' } });
      const pick = v => { out.innerHTML = (v === c ? '<b style="color:var(--good)">✓ Correct.</b> ' : '<b style="color:var(--bad)">✗ Not quite.</b> ') + (c ? 'Cyclical. ' : 'Non-cyclical. ') + why; };
      grid.append(h('div', { class: 'statbox' }, h('b', null, nme), h('div', { class: 'row', style: { marginTop: '6px' } }, h('button', { class: 'btn small', onclick: () => pick(0) }, 'Non-cyclical'), h('button', { class: 'btn small', onclick: () => pick(1) }, 'Cyclical')), out));
    });
    el.append(h('div', { class: 'card' }, h('h3', null, 'Cyclical and non-cyclical industries'),
      h('p', { html: 'High leverage does harm only if sales actually fall. Classify each industry. Ask yourself whether customers can postpone the purchase in a bad year.' }), grid,
      h('div', { class: 'callout', html: '<b>Seasonality is not cyclicality.</b> Ice-cream sales rise every summer and fall every winter. That is seasonality: the pattern repeats each year and can be planned for. Car sales may be weak for two years and then recover. That is cyclicality: it follows the economy, and the timing is hard to predict.' })));
    draw();
  }

  /* =========================================================== ROE */
  function renderRoe(el) {
    let roi = Math.round(X.ebit / 839.6 * 1000) / 1000, r = X.r, de = 0.3, t = X.t;
    const f = (x, d) => (x + (x - r) * d) * (1 - t), kpi = h('div', { class: 'statrow' }), ch = h('div'), msg = h('div', { class: 'callout' });
    function draw() {
      const y = f(roi, de), u = f(roi, 0), A = [], B = [];
      kpi.innerHTML = box(pc(roi - r, 1).replace('%', '') + ' points', 'ROI − r', roi >= r ? 'var(--good)' : 'var(--bad)') + box(pc(y), 'ROE with your D/E') + box(pc(u), 'ROE with no debt') + box((y - u > 5e-6 ? '+' : '') + pc(y - u).replace('%', '') + ' points', 'Effect of debt on ROE', y >= u ? 'var(--good)' : 'var(--bad)');
      for (let i = 0; i <= 60; i++) { const x = i * 0.005; A.push([x * 100, f(x, de) * 100]); B.push([x * 100, f(x, 0) * 100]); }
      const ys = A.concat(B).map(p => p[1]);
      lineChart(ch, { height: 320, aria: 'ROE against ROI with and without debt', x: { min: 0, max: 30, fmt: v => v + '%', label: 'ROI' }, y: { min: Math.min(...ys) * 1.1, max: Math.max(...ys) * 1.08, fmt: v => (v < 0 ? '−' : '') + Math.abs(v) + '%' },
        series: [{ name: 'With debt', color: 'var(--s2)', data: A, width: 3, label: false }, { name: 'No debt', color: 'var(--s1)', data: B, width: 3, label: false }], marks: [{ x: r * 100, label: 'ROI = r' }], dots: [{ x: roi * 100, y: y * 100, color: 'var(--s2)', label: pc(y) }],
        tipFmt: (x, v) => `ROI ${nm(x, 1)}%<br>ROE with debt: <b>${nm(v[0].v)}%</b><br>ROE with no debt: <b>${nm(v[1].v)}%</b>` });
      msg.innerHTML = `<b>Working.</b> ROE = [${pc(roi, 1)} + (${pc(roi, 1)} − ${pc(r, 1)}) × ${nm(de)}] × (1 − ${pc(t, 0)}) = <b>${pc(y)}</b>. ` + (de === 0 ? 'With no debt, ROE = ROI × (1 − t). The interest rate does not matter.' : Math.abs(roi - r) < 1e-9 ? 'ROI equals the interest rate, so debt does not change ROE.' : roi > r ? 'ROI is above the interest rate. Each borrowed rupee earns more than it costs, so debt raises ROE.' : 'ROI is below the interest rate. Each borrowed rupee earns less than it costs, so debt lowers ROE.');
    }
    const sl = {
      roi: slider('ROI', 0, 0.30, 0.001, roi, v => pc(v, 1), v => { roi = v; draw(); }), r: slider('Interest rate r', 0.05, 0.18, 0.005, r, v => pc(v, 1), v => { r = v; draw(); }),
      de: slider('D/E', 0, 3, 0.05, de, v => nm(v), v => { de = v; draw(); }), t: slider('Tax rate', 0, 0.40, 0.01, t, v => pc(v, 0), v => { t = v; draw(); }) };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'ROI and ROE'), h('h2', null, 'Conditions under which debt raises the return on equity'),
      h('p', { class: 'formula', html: 'ROE = [ROI + (ROI − r) × D/E] × (1 − t)' }),
      h('p', { class: 'lede', html: 'ROI is what the business earns on all the money invested. The interest rate r is what lenders are paid. The gap between them decides whether debt helps shareholders. The starting values are those of XYZ Ltd with debt, slightly rounded (exact ROE 11.49%).' }),
      h('div', { class: 'grid g2' }, sl.roi, sl.r, sl.de, sl.t)));
    el.append(h('div', { class: 'card' }, kpi, ch, h('p', { class: 'muted', html: key('var(--s2)', 'ROE with your D/E') + ' · ' + key('var(--s1)', 'ROE with no debt') + '. The lines cross where ROI = r. A higher D/E makes the first line steeper.' }), msg));
    draw();
  }

  /* =========================================================== CONCEPT CHECKS */
  const QUIZ = [
    { q: 'A firm finds a project with a positive NPV. What should it decide next?', opts: ['Whether the project should be accepted, using EPS', 'How to raise the money: equity, debt or a mix', 'Whether EBIT will be higher with debt', 'Which plan gives the highest PAT'], a: 1,
      why: 'The investment decision comes first and uses NPV. The financing decision comes second. It chooses the source of the money.',
      whyWrong: { 0: 'The project is accepted because NPV is positive. EPS is used to compare financing plans.', 2: 'EBIT comes from the business. It does not depend on the financing.', 3: 'PAT alone ignores the number of shares and the equity capital used.' } },
    { q: 'XYZ Ltd raises ₹200 million. PAT is ₹87.5 million with equity and ₹73.5 million with debt. Why is EPS higher with debt?', opts: ['Debt raises EBIT', 'Interest is not a real cost', 'The profit is shared among far fewer shares', 'The tax rate is lower with debt'], a: 2,
      why: 'With debt there are 1.8 million shares. With equity there are 3.8 million. PAT is 16% lower, but the number of shares is 53% lower.',
      whyWrong: { 0: 'EBIT is ₹125 million under both plans.', 1: 'Interest is a real cost. It is the reason why PAT is lower.', 3: 'The tax rate is 30% under both plans.' } },
    { q: 'PAT rises from ₹100 to ₹150 after a share issue. The number of shares rises from 10 to 20. Are existing shareholders better off in terms of EPS?', opts: ['No. EPS falls from ₹10 to ₹7.50', 'Yes. PAT is 50% higher', 'Yes. EPS rises to ₹15', 'There is no change in EPS'], a: 0,
      why: '150 ÷ 20 = ₹7.50, against 100 ÷ 10 = ₹10 before. A higher PAT does not help if the number of shares grows faster.',
      whyWrong: { 1: 'PAT is higher, but it is shared among twice as many shares.', 2: '150 ÷ 10 = 15 uses the old number of shares.', 3: 'PAT grew by 50% and shares grew by 100%, so EPS must fall.' } },
    { q: 'Why is ROI the same under the equity plan and the debt plan?', opts: ['Because the tax rate is the same', 'Because interest equals the cost of equity', 'Because PAT is the same', 'Because EBIT and the total money invested are the same'], a: 3,
      why: 'ROI = EBIT ÷ (equity + debt). The project and the total capital do not depend on who supplied the money. So ROI measures the business and not the financing.',
      whyWrong: { 0: 'ROI is measured before tax.', 1: 'The cost of equity does not appear in ROI.', 2: 'PAT differs, because interest is paid only under the debt plan.' } },
    { q: 'EBIT is ₹90 crore and interest is ₹30 crore. EBIT rises by 10%. By how much does EPS rise?', opts: ['10%', '15%', '30%', '3.3%'], a: 1,
      why: 'DFL = 90 ÷ (90 − 30) = 1.5. So EPS rises by 1.5 × 10% = 15%. Interest stays at ₹30 crore, so all the extra EBIT goes to profit before tax.',
      whyWrong: { 0: 'This is correct only with no debt, when DFL = 1.', 2: '90 ÷ 30 = 3 is how many times EBIT covers interest. It is not DFL.', 3: 'This divides 10% by 3. Debt makes EPS move by more than EBIT, not less.' } },
    { q: 'Interest stays the same and EBIT falls. What happens to DFL?', opts: ['It rises', 'It falls', 'It does not change, because debt has not changed', 'It becomes 1'], a: 0,
      why: 'DFL = EBIT ÷ (EBIT − I). With interest of 1, DFL is 1.25 at EBIT 5 and 1.33 at EBIT 4. The same interest takes a larger part of a smaller EBIT.',
      whyWrong: { 1: 'DFL falls when EBIT rises, because interest becomes small beside it.', 2: 'DFL depends on EBIT as well as on interest.', 3: 'DFL is 1 only when there is no interest.' } },
    { q: 'At the point of indifference between a debt plan and an equity plan, which quantity is the same under both plans?', opts: ['PAT', 'Interest', 'EPS', 'The number of shares'], a: 2,
      why: 'The point of indifference is the EBIT at which both plans give the same EPS. PAT and the number of shares both differ, but their ratio is equal.',
      whyWrong: { 0: 'PAT is lower with debt, because interest is paid.', 1: 'Interest is paid only on the debt that each plan uses.', 3: 'The equity plan has more shares.' } },
    { q: 'The expected EBIT is far above the point of indifference. What does this say?', opts: ['Equity gives the higher EPS', 'Debt has no risk', 'The project should be rejected because EBIT is uncertain', 'Debt gives the higher EPS, with a wide margin'], a: 3,
      why: 'Above the point of indifference the debt line is higher. The distance shows how far EBIT can fall before equity becomes better. For XYZ Ltd EBIT can fall from 125 to 38, which is about 70%.',
      whyWrong: { 0: 'Equity gives the higher EPS only below the point.', 1: 'Interest must still be paid in weak years. EPS moves more with debt at every level of EBIT.', 2: 'The project was accepted on NPV. This analysis only compares the financing.' } },
    { q: 'New shares can be sold at a higher price than expected. What happens to the point of indifference?', opts: ['It falls, so debt looks better', 'It rises, so equity looks better than before', 'It does not change', 'It becomes zero'], a: 1,
      why: 'At a higher price fewer new shares are needed. The equity plan lowers EPS less. So EBIT must be higher before debt gives the better EPS. Try the issue-price slider in the section on the point of indifference.',
      whyWrong: { 0: 'A higher price helps the equity plan. It does not help the debt plan.', 2: 'The number of shares under the equity plan is part of the equation.', 3: 'It would be zero only if debt had no interest.' } },
    { q: 'Two firms have the same sales and the same EBIT. Firm A has high fixed costs. Firm B has mostly variable costs. Sales fall by 5% in both. Which statement is correct?', opts: ['EBIT falls more in Firm A', 'EBIT falls more in Firm B', 'EBIT falls by 5% in both', 'EBIT does not change in Firm A, because its costs are fixed'], a: 0,
      why: 'Variable costs fall when sales fall. Fixed costs do not. So Firm A has a higher DOL (contribution ÷ EBIT) and its EBIT falls more.',
      whyWrong: { 1: 'In Firm B most costs fall along with sales. This protects EBIT.', 2: 'This is true only for a firm with no fixed costs (DOL = 1).', 3: 'Fixed costs mean that costs do not change. Sales still fall, so EBIT falls.' } },
    { q: 'Sales are ₹500 crore, variable costs are ₹300 crore and fixed operating costs are ₹150 crore. What is DOL?', opts: ['1.33', '10', '4', '3'], a: 2,
      why: 'Contribution = 500 − 300 = 200. EBIT = 200 − 150 = 50. DOL = 200 ÷ 50 = 4. The other form gives the same answer: 1 + F ÷ EBIT = 1 + 150 ÷ 50 = 4.',
      whyWrong: { 0: '200 ÷ 150 divides contribution by fixed costs. The correct denominator is EBIT.', 1: '500 ÷ 50 uses sales instead of contribution.', 3: '150 ÷ 50 = 3 leaves out the 1 in 1 + F ÷ EBIT.' } },
    { q: 'DOL is 4 and DFL is 1.5. Sales fall by 5%. What is the change in EPS?', opts: ['−27.5%', '−20%', '−7.5%', '−30%'], a: 3,
      why: 'DTL = 4 × 1.5 = 6. EPS changes by 6 × (−5%) = −30%. First EBIT falls by 20%. Then EPS falls by 1.5 × 20% = 30%.',
      whyWrong: { 0: 'This adds the two measures: 5.5 × 5%. Leverage multiplies.', 1: 'This is the change in EBIT. Interest increases the effect on EPS further.', 2: 'This uses DFL only and leaves out operating leverage.' } },
    { q: 'A steel firm already has a high DOL. Why should it be careful with debt?', opts: ['High DOL lowers the tax saving on interest', 'Debt raises the fixed operating costs', 'DFL multiplies an operating risk that is already high', 'Lenders receive a share of the profit'], a: 2,
      why: 'Steel sales are cyclical and fixed costs are high, so EBIT already moves a lot. Interest adds a second fixed payment. DTL = DOL × DFL, so a high DFL enlarges the effect of a high DOL.',
      whyWrong: { 0: 'DOL does not affect the tax rate on interest.', 1: 'Interest is a financing cost. It is not part of operating costs and does not change DOL.', 3: 'Lenders receive fixed interest. They do not share in profit.' } },
    { q: 'Which business has cyclical sales, and not only seasonal sales?', opts: ['A maker of passenger cars', 'A shop that sells umbrellas in the monsoon', 'A maker of everyday soap', 'A shop that sells school books each June'], a: 0,
      why: 'Car sales rise and fall over several years with the economy, because buyers can postpone the purchase.',
      whyWrong: { 1: 'Umbrella sales repeat the same pattern each year. This is seasonality.', 2: 'Soap is needed in all years. Sales are neither strongly seasonal nor cyclical.', 3: 'School-book sales peak at the same time each year. This is seasonality.' } },
    { q: 'ROI is 8% and the interest rate on debt is 11%. The firm replaces some equity with debt. What happens to ROE?', opts: ['It rises, because debt always raises ROE', 'It falls, because borrowed money earns less than it costs', 'It does not change, because ROI is the same', 'It rises, because interest saves tax'], a: 1,
      why: 'ROE = [ROI + (ROI − r) × D/E] × (1 − t). ROI − r is −3%, so a higher D/E lowers ROE. Shareholders pay the difference to lenders.',
      whyWrong: { 0: 'Debt raises ROE only when ROI is above the interest rate.', 2: 'ROI is the same, but ROE also depends on D/E when ROI differs from r.', 3: 'The tax saving is already in the formula through (1 − t). It cannot turn a negative gap into a gain.' } },
    { q: 'A firm calculates a DTL of 6. Is this too high?', opts: ['Yes. A DTL above 5 is always too high', 'No. Any DTL is acceptable if EPS is higher', 'DTL has no use for shareholders', 'It depends on the industry and on the risk that shareholders accept'], a: 3,
      why: 'A DTL of 6 means that a 10% fall in sales cuts EPS by 60%. This may be acceptable when sales are steady and dangerous when they are cyclical. The comparison must be with firms in the same industry.',
      whyWrong: { 0: 'There is no such rule. The level that is normal differs between industries.', 1: 'A higher EPS comes with a more variable EPS. Shareholders care about both.', 2: 'DTL is a simple way for shareholders and analysts to measure risk from outside the firm.' } }];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s20-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each step of the financing decision.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's20-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S20_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter amounts without the ₹ sign or commas, and percentages as numbers (12.34 for 12.34%). Answers close to the exact value count as correct: about ±1% for amounts (tighter where a common slip lands close) and ±0.1 percentage points for percentages (a little wider in one part). Rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S20 = { mount, TABS, go, _plan: plan, _lev: lev };
})();
