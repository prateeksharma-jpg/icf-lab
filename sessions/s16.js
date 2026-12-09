/* Session 16: IRR pitfalls, the Neogi Chemical case, profitability index and capital rationing, NPV under uncertainty. UI module. */
(function () {
  'use strict';
  const { $, $$, h, F, Fin, Store, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const SN = 16;
  const npvOf = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const fm = (x, d = 2) => (x == null || !isFinite(x)) ? '–' : (x < -1e-9 ? '−' : '') + F.big(Math.abs(x), d);
  // every discount rate in (−50%, 300%) at which the NPV is zero: scan for sign changes, then bisect
  function allIrr(cf) {
    const out = []; let p = npvOf(cf, -0.5);
    for (let i = 1; i <= 7000; i++) {
      const r = -0.5 + i / 2000, v = npvOf(cf, r);
      if (v === 0) { out.push(r); p = v; continue; }
      if (p * v < 0) { let lo = r - 0.0005, hi = r; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; (npvOf(cf, lo) * npvOf(cf, m) <= 0) ? (hi = m) : (lo = m); } out.push((lo + hi) / 2); }
      p = v;
    }
    return out;
  }
  const signChanges = cf => { let n = 0, last = 0; cf.forEach(c => { if (Math.abs(c) < 1e-12) return; const s = Math.sign(c); if (last && s !== last) n++; last = s; }); return n; };
  function payback(cf, r) {
    let c = 0;
    for (let t = 0; t < cf.length; t++) {
      const d = cf[t] / Math.pow(1 + r, t);
      if (t > 0 && c < 0 && c + d >= 0) return { v: t - 1 + (-c) / d, yr: t - 1, short: -c, d };
      c += d;
    }
    return null;
  }
  const numIn = (val, on, w, redraw) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: w || '72px' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); redraw(); } }); return i; };

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'pitfalls', t: 'IRR pitfalls' },
    { id: 'neogi', t: 'Neogi Chemical lab' },
    { id: 'rationing', t: 'Capital rationing & PI' },
    { id: 'uncertainty', t: 'NPV under uncertainty' },
    { id: 'real', t: 'Real-world decisions' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderPitfalls($('#panel-pitfalls'));
    renderNeogi($('#panel-neogi'));
    renderRationing($('#panel-rationing'));
    renderUncertainty($('#panel-uncertainty'));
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
    const NOTES = window.S16_NOTES || {};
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
      h('div', { class: 'kicker' }, 'Session 16 · IRR pitfalls, capital rationing and uncertainty'),
      h('h1', null, 'When the IRR misleads, when money is short, and when the future is unknown'),
      h('p', { class: 'lede', html: 'The IRR is popular because a rate of return is easy to talk about. This session shows the five cases where it gives the wrong answer, and why the <b>NPV</b> never does. It then asks what to do when the firm cannot fund every good project (<b>capital rationing</b> and the <b>profitability index</b>), and how to value a project whose future depends on luck (<b>expected values</b> and <b>investing in stages</b>). The class case, <b>Neogi Chemical</b>, puts the whole course together: a WACC, incremental cash flows, NPV, IRR and paybacks.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('pitfalls') }, 'See the IRR pitfalls →'),
        h('button', { class: 'btn', onclick: () => go('neogi') }, 'Neogi Chemical lab'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · The class examples in four numbers'),
      h('div', { class: 'grid g2' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '3.50% and 19.54%'), h('div', { class: 'l' }, 'Slide 224: the two IRRs of a mine that must pay to clean up at the end. The NPV at 10% is +A$253 million: worth doing, whatever the IRRs say.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '34.63 vs 28.02'), h('div', { class: 'l' }, 'Example 2 (slide 232): total NPV of A + D, found by checking combinations, against B + C, chosen by ranking on the profitability index.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '2.91 million'), h('div', { class: 'l' }, 'Slide 234: NPV of an oil test well with a 40% chance of finding oil, developed only if oil is found.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '₹80.07 million'), h('div', { class: 'l' }, 'Neogi Chemical: NPV of replacing the old line at a WACC of 12.93% (IRR 17.47%).')))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · The session in one picture'),
      h('div', { class: 'pipe' },
        ...[['1', 'Lending or borrowing?', 'Money in first: accept if IRR &lt; r'],
        ['2', 'Several IRRs', 'Signs change more than once'],
        ['3', 'Size', 'A higher IRR is not more value'],
        ['4', 'Rates by year', 'No single rate to beat'],
        ['5', 'Reinvestment', 'NPV assumes r, IRR assumes the IRR'],
        ['6', 'Profitability index', 'NPV per rupee of a scarce budget'],
        ['7', 'When PI fails', 'Check combinations'],
        ['8', 'Uncertainty', 'Expected values; invest in stages']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));
  }

  /* =========================================================== IRR PITFALLS */
  const PF_PRESETS = [
    ['Lending vs borrowing (slide 223)', () => ({ r: 0.10, unit: '₹', P: [{ n: 'A', cf: [-1000, 1500] }, { n: 'B', cf: [1000, -1500] }] })],
    ['Mine with clean-up (slide 224)', () => ({ r: 0.10, unit: 'A$ billion', P: [{ n: 'Mine', cf: [-3, 1, 1, 1, 1, 1, 1, 1, 1, 1, -6.5] }] })],
    ['Size: D or E? (slide 226)', () => ({ r: 0.10, unit: '₹', P: [{ n: 'D', cf: [-10000, 20000] }, { n: 'E', cf: [-20000, 35000] }] })],
    ['Two IRRs: 10% and 20%', () => ({ r: 0.15, unit: '₹ crore', P: [{ n: 'Project', cf: [-100, 230, -132] }] })],
    ['Money first, payments later', () => ({ r: 0.10, unit: '₹ lakh', P: [{ n: 'Plan', cf: [100, -50, -62] }] })]];
  const COL = ['var(--s1)', 'var(--s3)'];

  function kind(cf) {
    const sc = signChanges(cf), first = cf.find(c => Math.abs(c) > 1e-12);
    if (sc === 1 && first < 0) return 'lend';
    if (sc === 1 && first > 0) return 'borrow';
    if (sc === 0) return 'none';
    return 'multi';
  }

  function renderPitfalls(el) {
    let s = PF_PRESETS[0][1]();
    const grid = h('div'), out = h('div'), chart = h('div');
    const rS = slider('Cost of capital r', 0, 0.6, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); });
    function buildGrid() {
      grid.innerHTML = '';
      const n = Math.max(...s.P.map(p => p.cf.length));
      const t = h('table', { class: 'tbl' });
      t.append(h('tr', null, h('th', null, 'Year'), ...Array.from({ length: n }, (_, i) => h('th', null, String(i))), h('th', null, '')));
      s.P.forEach((p, k) => t.append(h('tr', null, h('td', { style: { color: COL[k], fontWeight: 700, textAlign: 'left' } }, p.n),
        ...Array.from({ length: n }, (_, i) => h('td', null, numIn(p.cf[i] ?? 0, v => { p.cf[i] = v; }, n > 6 ? '58px' : '84px', draw))),
        h('td', null, s.P.length > 1 ? h('button', { class: 'btn small', onclick: () => { s.P.splice(k, 1); buildGrid(); draw(); } }, 'Remove') : ''))));
      const yrs = h('select', { 'aria-label': 'Number of years' }, ...Array.from({ length: 10 }, (_, i) => h('option', { value: i + 1 }, (i + 1) + (i ? ' years' : ' year'))));
      yrs.value = n - 1;
      yrs.addEventListener('change', () => { const m = +yrs.value + 1; s.P.forEach(p => { p.cf = p.cf.slice(0, m); while (p.cf.length < m) p.cf.push(0); }); buildGrid(); draw(); });
      grid.append(h('div', { class: 'tblwrap' }, t), h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Last year:'), yrs,
        s.P.length < 2 ? h('button', { class: 'btn small', onclick: () => { s.P.push({ n: 'Second project', cf: s.P[0].cf.map((c, i) => i ? Math.round(c * 0.6 * 100) / 100 : c) }); buildGrid(); draw(); } }, '+ Add a second project to compare') : '',
        h('span', { class: 'faint' }, `Amounts in ${s.unit}. An outflow is a negative number.`)), rS);
      rS.set(s.r);
    }
    function draw() {
      const R = s.P.map(p => ({ irr: allIrr(p.cf), sc: signChanges(p.cf), k: kind(p.cf), npv: npvOf(p.cf, s.r) }));
      const big = Math.max(...s.P.flatMap(p => p.cf.map(Math.abs))) >= 1000, d = big ? 0 : 2;
      const allI = R.flatMap(x => x.irr.filter(v => v >= 0));
      const xmax = Math.min(1.5, Math.max(0.3, s.r * 1.2, Math.ceil(Math.max(0, ...allI) * 1.3 * 20) / 20));
      let html = '<div class="statrow">' + s.P.map((p, i) => `<div class="statbox stat"><div class="v" style="color:${COL[i]}">${fm(R[i].npv, d)}</div><div class="l">NPV of ${p.n} at r = ${P(s.r, 1)} (${s.unit})</div></div>` +
        `<div class="statbox stat"><div class="v" style="color:${COL[i]}">${R[i].irr.length ? R[i].irr.map(v => P(v)).join(' and ') : 'none'}</div><div class="l">IRR${R[i].irr.length > 1 ? 's' : ''} of ${p.n} (${R[i].sc} sign change${R[i].sc === 1 ? '' : 's'}: at most ${R[i].sc} IRR${R[i].sc === 1 ? '' : 's'})</div></div>`).join('') + '</div>';
      s.P.forEach((p, i) => {
        const x = R[i], good = x.npv > 0;
        let msg;
        if (x.k === 'lend') msg = `<b>${p.n}</b> spends first and earns later, like <b>lending</b>. The usual rule works: IRR (${P(x.irr[0])}) ${x.irr[0] > s.r ? '&gt;' : '&lt;'} r, so ${x.irr[0] > s.r ? 'accept' : 'reject'}, and the NPV agrees.`;
        else if (x.k === 'borrow') msg = `<b>${p.n}</b> receives money first and pays later, like <b>borrowing</b>. The rule flips: accept if the IRR is <i>below</i> r. IRR ${P(x.irr[0])} ${x.irr[0] < s.r ? '&lt;' : '&gt;'} r = ${P(s.r, 1)}, so ${x.irr[0] < s.r ? 'accept' : 'reject'}. Its NPV <i>rises</i> as r rises.`;
        else if (x.k === 'multi') msg = `<b>${p.n}</b>'s cash flows change sign ${x.sc} times. ${x.irr.length > 1 ? `It has ${x.irr.length} IRRs (${x.irr.map(v => P(v)).join(', ')}), so "accept if IRR &gt; r" has no meaning.` : x.irr.length === 1 ? 'Here it has only one IRR, but the shape of the profile is unusual: read the NPV, not the IRR rule.' : 'It has no IRR at all in the range shown.'} The NPV at r decides: ${good ? 'positive, so worth doing' : 'not positive, so not worth doing'}.`;
        else msg = `<b>${p.n}</b> has cash flows of one sign only, so it has no IRR.`;
        html += `<div class="callout ${good ? 'good' : 'bad'}">${msg}</div>`;
      });
      if (s.P.length === 2) {
        const pick = R[0].npv >= R[1].npv ? 0 : 1, irrPick = (R[0].irr[0] ?? -9) >= (R[1].irr[0] ?? -9) ? 0 : 1;
        const both = R.every(x => x.k === 'lend' && x.irr.length === 1);
        html += `<div class="callout">If only one can be done, choose <b>${s.P[pick].n}</b>: it has the higher NPV at ${P(s.r, 1)} (${fm(R[pick].npv, d)} against ${fm(R[1 - pick].npv, d)}).${both && irrPick !== pick ? ` The IRR would have picked ${s.P[irrPick].n} (${P(R[irrPick].irr[0])} against ${P(R[1 - irrPick].irr[0])}). A higher rate of return on a smaller or quicker project is not more value.` : ''}</div>`;
      }
      out.innerHTML = html;
      const pts = []; for (let i = 0; i <= 120; i++) { const r = xmax * i / 120; pts.push([r, ...s.P.map(p => npvOf(p.cf, r))]); }
      const all = pts.flatMap(q => q.slice(1)), lo = Math.min(...all, 0), hi = Math.max(...all, 0), pad = (hi - lo) * 0.08 || 1;
      lineChart(chart, { width: 960, height: 320, aria: 'NPV profile', x: { min: 0, max: xmax, fmt: v => P(v, 0), label: 'Discount rate' }, y: { min: lo - pad, max: hi + pad, fmt: v => fm(v, big ? 0 : (Math.abs(hi - lo) < 5 ? 2 : 1)) },
        series: s.P.map((p, i) => ({ name: p.n, color: COL[i], width: 3, data: pts.map(q => [q[0], q[i + 1]]) })).concat([{ name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [xmax, 0]] }]),
        marks: [{ x: Math.min(s.r, xmax), label: 'r' }],
        dots: R.flatMap((x, i) => x.irr.filter(v => v >= 0 && v <= xmax).map(v => ({ x: v, y: 0, color: COL[i], label: P(v, 1), below: i === 1 }))),
        tipFmt: x => `<b>r = ${P(x, 1)}</b><br>` + s.P.map(p => `NPV ${p.n}: ${fm(npvOf(p.cf, x), d)}`).join('<br>') });
    }
    buildGrid();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'The NPV profile: where the IRR rule goes wrong'),
      h('p', { class: 'lede', html: 'The curve shows the NPV at every discount rate. Each point where it crosses zero is an IRR. Load a class example: a "borrowing" project whose NPV <b>rises</b> with the rate, a mine with <b>two</b> IRRs, and two projects of different <b>size</b>. Then type in your own cash flows.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...PF_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildGrid(); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Cash flows'), grid),
      h('div', { class: 'card' }, out), h('div', { class: 'card' }, h('h3', null, 'NPV profile'), chart,
        h('p', { class: 'faint', style: { fontSize: '.8rem' } }, 'Dots mark the IRRs (where a curve crosses zero). The dashed line r is the cost of capital: the NPV there is the decision.')));
    draw();
    renderRatesByYear(el);
  }

  function renderRatesByYear(el) {
    const s = { cf: [-200, 90, 80, 70], rr: [0.07, 0.09, 0.11], r: 0.10 };
    const out = h('div');
    const t = h('table', { class: 'tbl' });
    t.append(h('tr', null, h('th', null, 'Year'), ...[0, 1, 2, 3].map(y => h('th', null, String(y)))));
    t.append(h('tr', null, h('td', null, 'Cash flow (₹ crore)'), ...s.cf.map((v, j) => h('td', null, numIn(v, x => { s.cf[j] = x; }, '72px', draw)))));
    const sl = [0, 1, 2].map(i => slider(`Rate for a cash flow ${i + 1} year${i ? 's' : ''} away, r<sub>${i + 1}</sub>`, 0.02, 0.20, 0.005, s.rr[i], v => P(v, 1), v => { s.rr[i] = v; draw(); }));
    const one = slider('A single rate r for every year', 0.02, 0.20, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); });
    function draw() {
      const pv = s.cf.map((c, t) => t ? c / Math.pow(1 + s.rr[t - 1], t) : c), nY = pv.reduce((a, b) => a + b, 0), n1 = npvOf(s.cf, s.r), irr = allIrr(s.cf);
      out.innerHTML = `<div class="formula">NPV with a rate for each year = ${s.cf.map((c, t) => t ? `${fm(c, 0)} ÷ ${F.n(1 + s.rr[t - 1], 3)}${t > 1 ? '<sup>' + t + '</sup>' : ''}` : fm(c, 0)).join(' + ').replace(/\+ −/g, '− ')} = <b>${fm(nY, 2)}</b><br>NPV at a single ${P(s.r, 1)} = <b>${fm(n1, 2)}</b></div>` +
        `<div class="callout">The IRR${irr.length > 1 ? 's are' : ' is'} ${irr.length ? irr.map(v => P(v)).join(' and ') : 'not defined'} whatever rates you choose. With r<sub>1</sub> = ${P(s.rr[0], 1)}, r<sub>2</sub> = ${P(s.rr[1], 1)} and r<sub>3</sub> = ${P(s.rr[2], 1)}, which one should the IRR beat? There is no single answer, so use the NPV with each year's own rate (slide 227).</div>`;
    }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation · pitfall 4'),
      h('h2', null, 'More than one cost of capital'),
      h('p', { class: 'lede', html: 'If money for one year costs a different rate from money for three years, each cash flow is discounted at its own rate. Change the cash flows and the three rates.' }),
      h('div', { class: 'tblwrap' }, t), h('div', { class: 'grid g2' }, h('div', null, ...sl), h('div', null, one, out))));
    draw();
  }

  /* =========================================================== NEOGI */
  const NEOGI = () => ({ D0: 17.2, g: 0.075, P0: 200, kd: 0.15, tax: 0.35, debt: 7200, shares: 30, wdv: 0.25, salesNew: 692, newCost: 450, oldWDV: 30, oldNow: 45, old10: 15, new10: 40, wc: 32,
    m: { over: false, book: false, d0: false, taxOld: false, forgo: false, wcBack: false, oldDep: false } });
  function neogiCalc(s) {
    const D1 = s.m.d0 ? s.D0 : s.D0 * (1 + s.g), ke = D1 / s.P0 + s.g, kdT = s.kd * (1 - s.tax), E = s.shares * s.P0, wE = E / (E + s.debt), wD = 1 - wE, wacc = wE * ke + wD * kdT;
    const pre = (s.salesNew - 510) - 86 + 15 + 2 + 4 - 1 - (s.m.over ? 2 : 0) - (s.m.book ? 42 : 0);
    const op = pre * (1 - s.tax);
    let bn = s.newCost, bo = s.oldWDV; const dts = [], dep = [];
    for (let t = 1; t <= 10; t++) { const dn = bn * s.wdv, dd = bo * s.wdv; bn -= dn; bo -= dd; const x = dn - (s.m.oldDep ? 0 : dd); dep.push(x); dts.push(x * s.tax); }
    const rows = {
      op: [0], dts: [0], capex: [-s.newCost], oldSale: [s.oldNow], taxOld: [s.m.taxOld ? 0 : -(s.oldNow - s.oldWDV) * s.tax], wc: [-s.wc],
      newSale: [0], taxNew: [0], forgo: [0], taxForgo: [0]
    };
    for (let t = 1; t <= 10; t++) {
      rows.op.push(op); rows.dts.push(dts[t - 1]); rows.capex.push(0); rows.oldSale.push(0); rows.taxOld.push(0);
      rows.wc.push(t === 10 && !s.m.wcBack ? s.wc : 0);
      rows.newSale.push(t === 10 ? s.new10 : 0); rows.taxNew.push(t === 10 ? -(s.new10 - bn) * s.tax : 0);
      rows.forgo.push(t === 10 && !s.m.forgo ? -s.old10 : 0); rows.taxForgo.push(t === 10 && !s.m.forgo ? (s.old10 - bo) * s.tax : 0);
    }
    const cf = Array.from({ length: 11 }, (_, t) => Object.values(rows).reduce((a, r) => a + r[t], 0));
    return { D1, ke, kdT, E, wE, wD, wacc, pre, op, dep, dts, bn, bo, rows, cf, npv: npvOf(cf, wacc), irr: Fin.irr(cf), pb: payback(cf, 0), dpb: payback(cf, wacc) };
  }

  function renderNeogi(el) {
    let s = NEOGI();
    const ctl = h('div'), kpi = h('div'), wbox = h('div'), tbl = h('div'), chart = h('div');
    const MIST = [['over', 'Deduct the extra allocated overheads (₹2 million a year)'], ['book', 'Deduct the extra book depreciation (₹42 million a year) as a cash cost'], ['oldDep', 'Forget that the old line\'s tax depreciation is given up'], ['taxOld', 'Forget the tax on the gain from selling the old line today'], ['forgo', 'Forget the old line\'s year-10 sale that is given up'], ['wcBack', 'Forget that the working capital comes back in year 10'], ['d0', 'Use D<sub>0</sub> instead of D<sub>1</sub> in the cost of equity']];
    function buildCtl() {
      ctl.innerHTML = '';
      ctl.append(
        h('h3', null, 'Cost of capital'),
        slider('Share price P<sub>0</sub>', 150, 260, 1, s.P0, v => '₹' + v, v => { s.P0 = v; draw(); }),
        slider('Dividend growth g (for ever)', 0.04, 0.10, 0.0025, s.g, v => P(v, 2), v => { s.g = v; draw(); }),
        slider('Pre-tax cost of debt K<sub>d</sub>', 0.10, 0.20, 0.0025, s.kd, v => P(v, 2), v => { s.kd = v; draw(); }),
        slider('Tax rate', 0.25, 0.40, 0.005, s.tax, v => P(v, 1), v => { s.tax = v; draw(); }),
        h('h3', null, 'The project'),
        slider('Sales with the new line (₹ million a year; costs unchanged)', 600, 760, 1, s.salesNew, v => F.big(v), v => { s.salesNew = v; draw(); }),
        slider('Tax depreciation rate (WDV)', 0.10, 0.40, 0.05, s.wdv, v => P(v, 0), v => { s.wdv = v; draw(); }),
        slider('New line sold in year 10 for', 0, 100, 1, s.new10, v => F.big(v), v => { s.new10 = v; draw(); }),
        h('h3', null, 'Common mistakes: switch one on'),
        ...MIST.map(([k, lab]) => { const c = h('input', { type: 'checkbox' }); c.checked = s.m[k]; c.addEventListener('change', () => { s.m[k] = c.checked; draw(); }); return h('label', { class: 'row', style: { gap: '8px', alignItems: 'flex-start', margin: '4px 0' } }, c, h('span', { html: lab })); }),
        h('button', { class: 'btn small', onclick: () => { s = NEOGI(); buildCtl(); draw(); } }, 'Back to the class figures'));
    }
    function draw() {
      const R = neogiCalc(s), base = neogiCalc(NEOGI());
      const isBase = JSON.stringify(s) === JSON.stringify(NEOGI());
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${P(R.wacc)}</div><div class="l">WACC</div></div>
        <div class="statbox stat"><div class="v" style="color:${R.npv < 0 ? 'var(--bad)' : 'var(--good)'}">${fm(R.npv, 2)}</div><div class="l">NPV (₹ million)${isBase ? '' : `; class figure ${fm(base.npv, 2)}`}</div></div>
        <div class="statbox stat"><div class="v">${isFinite(R.irr) ? P(R.irr) : '–'}</div><div class="l">IRR</div></div>
        <div class="statbox stat"><div class="v">${R.pb ? F.n(R.pb.v, 2) : 'never'} / ${R.dpb ? F.n(R.dpb.v, 2) : 'never'}</div><div class="l">payback / discounted payback (years)</div></div></div>` +
        (isBase ? '<div class="callout good">These are the class figures: NPV ₹80.07 million and IRR 17.47%, exactly as in the instructor\'s spreadsheet.</div>' : Object.values(s.m).some(Boolean) ? (() => { const ok = neogiCalc(Object.assign({}, s, { m: {} })); return `<div class="callout bad">With the mistake${Object.values(s.m).filter(Boolean).length > 1 ? 's' : ''} switched on, the NPV is ${fm(R.npv, 2)}. Without ${Object.values(s.m).filter(Boolean).length > 1 ? 'them' : 'it'}, the same inputs give ${fm(ok.npv, 2)}: off by ${fm(R.npv - ok.npv, 2)} million.</div>`; })() : '');
      wbox.innerHTML = `<div class="formula">D<sub>1</sub> = ${s.m.d0 ? '<span style="color:var(--bad)">D<sub>0</sub> = ' + F.n(s.D0, 2) + ' (the mistake)</span>' : F.n(s.D0, 2) + ' × ' + F.n(1 + s.g, 4) + ' = ' + F.n(R.D1, 4)}<br>
        K<sub>e</sub> = D<sub>1</sub> ÷ P<sub>0</sub> + g = ${F.n(R.D1, 4)} ÷ ${s.P0} + ${P(s.g, 2)} = <b>${P(R.ke, 3)}</b><br>
        After-tax K<sub>d</sub> = ${P(s.kd, 2)} × (1 − ${F.n(s.tax, 3)}) = <b>${P(R.kdT, 3)}</b><br>
        Equity = 30 million shares × ₹${s.P0} = ${F.big(R.E)}; debt = ${F.big(s.debt)}; weights E ${F.n(R.wE, 4)}, D ${F.n(R.wD, 4)}<br>
        WACC = ${F.n(R.wE, 4)} × ${P(R.ke, 3)} + ${F.n(R.wD, 4)} × ${P(R.kdT, 3)} = <b>${P(R.wacc, 3)}</b></div>
        <p class="muted">Yearly operating cash flow: sales ${F.big(s.salesNew)} − 510 = ${F.big(s.salesNew - 510)}, minus 86 extra raw material, plus 15 + 2 + 4 saved on labour, supervision and power, minus 1 extra repairs${s.m.over ? ', <span style="color:var(--bad)">minus 2 overheads</span>' : ''}${s.m.book ? ', <span style="color:var(--bad)">minus 42 book depreciation</span>' : ''} = ${fm(R.pre, 0)} before tax; × (1 − ${F.n(s.tax, 3)}) = <b>${fm(R.op, 2)}</b> a year.</p>`;
      const L = [['After-tax operating cash flow', 'op'], ['Extra depreciation tax saving', 'dts'], ['New line', 'capex'], ['Old line sold today', 'oldSale'], ['Tax on the gain on the old line', 'taxOld'], ['Working capital', 'wc'], ['New line sold in year 10', 'newSale'], ['Tax on the gain on the new line', 'taxNew'], ['Old line\'s year-10 sale given up', 'forgo'], ['Tax on that sale, given up', 'taxForgo']];
      let c = 0, cd = 0;
      const cum = R.cf.map(x => (c += x)), cumD = R.cf.map((x, t) => (cd += x / Math.pow(1 + R.wacc, t)));
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl" style="font-size:.85rem"><tr><th style="text-align:left">Year</th>' + R.cf.map((_, t) => `<th>${t}</th>`).join('') + '</tr>' +
        L.map(([lab, k]) => R.rows[k].some(v => Math.abs(v) > 1e-9) ? `<tr><td style="text-align:left">${lab}</td>${R.rows[k].map(v => `<td>${Math.abs(v) < 1e-9 ? '' : fm(v, 2)}</td>`).join('')}</tr>` : '').join('') +
        `<tr class="hl"><td style="text-align:left">Net cash flow</td>${R.cf.map(v => `<td>${fm(v, 2)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Cumulative</td>${cum.map((v, t) => `<td style="${R.pb && t === R.pb.yr + 1 ? 'background:var(--accent-soft);font-weight:700' : ''}">${fm(v, 2)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Discounted at ${P(R.wacc, 2)}</td>${R.cf.map((v, t) => `<td>${fm(v / Math.pow(1 + R.wacc, t), 2)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Cumulative discounted</td>${cumD.map((v, t) => `<td style="${R.dpb && t === R.dpb.yr + 1 ? 'background:var(--accent-soft);font-weight:700' : ''}">${fm(v, 2)}</td>`).join('')}</tr></table></div>` +
        `<div class="formula">NPV = last cumulative discounted figure = <b>${fm(R.npv, 2)}</b>` + (R.pb ? `<br>Payback = ${R.pb.yr} + ${fm(R.pb.short, 2)} ÷ ${fm(R.pb.d, 2)} = <b>${F.n(R.pb.v, 2)} years</b>` : '') + (R.dpb ? `<br>Discounted payback = ${R.dpb.yr} + ${fm(R.dpb.short, 2)} ÷ ${fm(R.dpb.d, 2)} = <b>${F.n(R.dpb.v, 2)} years</b>` : '<br>The discounted cash flows never repay the investment, so the NPV is negative.') + `</div>` +
        `<p class="faint" style="font-size:.8rem">Book values for tax at the end of year 10: new line ${F.n(R.bn, 2)}, old line ${F.n(R.bo, 2)}. The tax on each sale is (price − that book value) × tax rate.</p>`;
      const pts = []; for (let i = 0; i <= 60; i++) { const r = i / 200; pts.push([r, npvOf(R.cf, r)]); }
      const ys = pts.map(p => p[1]);
      lineChart(chart, { width: 620, height: 260, aria: 'NPV profile of the Neogi project', x: { min: 0, max: 0.3, fmt: v => P(v, 0), label: 'Discount rate' }, y: { min: Math.min(...ys, 0) * 1.1, max: Math.max(...ys) * 1.05, fmt: v => fm(v, 0) },
        series: [{ name: 'NPV', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [0.3, 0]] }],
        marks: [{ x: R.wacc, label: 'WACC' }], dots: isFinite(R.irr) && R.irr <= 0.3 ? [{ x: R.irr, y: 0, color: 'var(--s1)', label: 'IRR ' + P(R.irr, 1), below: true }] : [],
        tipFmt: x => `<b>r = ${P(x, 1)}</b><br>NPV ${fm(npvOf(R.cf, x), 2)}` });
    }
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation · class case (₹ million)'),
      h('h2', null, 'Neogi Chemical: should it replace the old production line?'),
      h('p', { class: 'lede', html: 'The new line costs ₹450 million and sells more for less labour and power. The old line can be sold today for ₹45 million, or kept and sold for ₹15 million in 10 years. The lab rebuilds the instructor\'s spreadsheet: the <b>WACC</b> from the dividend discount model, the <b>incremental cash flows</b> for 10 years, and the <b>NPV, IRR, payback and discounted payback</b>. Change an input, or switch on a common mistake to see what it costs.' })));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, ctl)),
      h('div', null, h('div', { class: 'card' }, kpi), h('div', { class: 'card' }, h('h3', null, 'Step 1 · The WACC, and the yearly operating cash flow'), wbox),
        h('div', { class: 'card' }, h('h3', null, 'Step 2 · Incremental cash flows, years 0 to 10'), tbl),
        h('div', { class: 'card' }, h('h3', null, 'Step 3 · The NPV profile'), chart))));
    draw();
  }

  /* =========================================================== CAPITAL RATIONING */
  const CR_PRESETS = [
    ['Example 2 (class, slide 232)', () => ({ r: 0.10, B0: 10, B1: 10, P: [{ k: 'A', cf: [-10, 30, 5] }, { k: 'B', cf: [-5, 5, 20] }, { k: 'C', cf: [-5, 5, 15] }, { k: 'D', cf: [0, -40, 60] }] })],
    ['Example 1 (class, slide 231)', () => ({ r: 0.10, B0: 10, B1: 0, P: [{ k: 'A', cf: [-10, 34.1, 0] }, { k: 'B', cf: [-5, 23.1, 0] }, { k: 'C', cf: [-5, 18.7, 0] }] })],
    ['Money left over (one budget)', () => ({ r: 0.10, B0: 12, B1: 0, P: [{ k: 'A', cf: [-7, 10.01, 0] }, { k: 'B', cf: [-6, 8.448, 0] }, { k: 'C', cf: [-6, 8.382, 0] }] })]];

  function renderRationing(el) {
    let s = CR_PRESETS[0][1](), preset = 0;
    const grid = h('div'), out = h('div'), combos = h('div'), note = h('div');
    function buildGrid() {
      grid.innerHTML = '';
      const t = h('table', { class: 'tbl' });
      t.append(h('tr', null, h('th', null, 'Project'), h('th', null, 'Today (t=0)'), h('th', null, 'Year 1'), h('th', null, 'Year 2'), h('th', null, '')));
      s.P.forEach((p, k) => t.append(h('tr', null, h('td', { style: { fontWeight: 700 } }, p.k), ...p.cf.map((v, j) => h('td', null, numIn(v, x => { p.cf[j] = x; }, '72px', draw))),
        h('td', null, s.P.length > 2 ? h('button', { class: 'btn small', onclick: () => { s.P.splice(k, 1); s.P.forEach((q, i) => q.k = 'ABCDE'[i]); buildGrid(); draw(); } }, 'Remove') : ''))));
      grid.append(h('div', { class: 'tblwrap' }, t),
        s.P.length < 5 ? h('button', { class: 'btn small', onclick: () => { s.P.push({ k: 'ABCDE'[s.P.length], cf: [-5, 3, 4] }); buildGrid(); draw(); } }, '+ Add a project') : '',
        h('div', { class: 'grid g3', style: { marginTop: '8px' } },
          slider('Discount rate r', 0.04, 0.20, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); }),
          slider('Money available today', 0, 30, 1, s.B0, v => F.big(v), v => { s.B0 = v; draw(); }),
          slider('New money available in year 1', 0, 30, 1, s.B1, v => F.big(v), v => { s.B1 = v; draw(); })));
    }
    function draw() {
      const pr = s.P.map(p => { const v = npvOf(p.cf, s.r), inv = p.cf.reduce((a, c, t) => a + (c < 0 ? -c / Math.pow(1 + s.r, t) : 0), 0); return { k: p.k, cf: p.cf, v, inv, pi: inv > 0 ? v / inv : NaN, irr: Fin.irr(p.cf) }; });
      const need = (S, t) => S.reduce((a, i) => a - pr[i].cf[t], 0);
      const feas = S => need(S, 0) <= s.B0 + 1e-9 && need(S, 1) <= s.B1 + 1e-9;
      const tot = S => S.reduce((a, i) => a + pr[i].v, 0);
      const L = S => S.length ? S.map(i => pr[i].k).join(' + ') : 'nothing';
      const greedy = key => { const ord = [...pr.keys()].filter(i => isFinite(pr[i][key])).sort((a, b) => pr[b][key] - pr[a][key]); const S = []; ord.forEach(i => { if (pr[i].v > 0 && feas([...S, i])) S.push(i); }); return { S: S.slice().sort(), v: tot(S), ord }; };
      const all = [];
      for (let m = 1; m < (1 << pr.length); m++) { const S = [...pr.keys()].filter(i => m >> i & 1); all.push({ S, v: tot(S), ok: feas(S), n0: need(S, 0), n1: need(S, 1) }); }
      all.sort((a, b) => b.v - a.v);
      const best = all.find(x => x.ok) || { S: [], v: 0 };
      const gP = greedy('pi'), gI = greedy('irr');
      out.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th>Project</th><th>NPV at ' + P(s.r, 1) + '</th><th>PV of investment</th><th>PI = NPV ÷ PV of investment</th><th>IRR</th></tr>' +
        pr.map(p => `<tr><td><b>${p.k}</b></td><td>${fm(p.v, 2)}</td><td>${fm(p.inv, 2)}</td><td>${isFinite(p.pi) ? F.n(p.pi, 3) : '–'}</td><td>${isFinite(p.irr) ? P(p.irr, 1) : '–'}</td></tr>`).join('') + '</table></div>' +
        `<div class="statrow">
          <div class="statbox stat"><div class="v">${fm(gP.v, 2)}</div><div class="l">ranking by PI: ${L(gP.S)}</div></div>
          <div class="statbox stat"><div class="v">${fm(gI.v, 2)}</div><div class="l">ranking by IRR: ${L(gI.S)}</div></div>
          <div class="statbox stat"><div class="v" style="color:var(--good)">${fm(best.v, 2)}</div><div class="l">best combination: ${L(best.S)}</div></div></div>` +
        (gP.v < best.v - 1e-6 ? `<div class="callout bad"><b>The PI ranking misses the best choice</b> by ${fm(best.v - gP.v, 2)}. ${best.S.some(i => pr[i].cf[1] < 0) ? 'A project in the best set needs money in year 1, and only the right projects today bring in enough cash that year to pay for it.' : 'Projects come in whole pieces, so the ranking leaves money unused or skips a better fit.'}</div>` : '<div class="callout good">Here the PI ranking finds the best combination.</div>');
      combos.innerHTML = '<div class="tblwrap"><table class="tbl" style="font-size:.85rem"><tr><th style="text-align:left">Combination</th><th>Needed today</th><th>Needed in year 1 (after the projects\' own year-1 cash)</th><th>Total NPV</th><th>Allowed?</th></tr>' +
        all.slice(0, 16).map(x => `<tr${x === best ? ' class="hl"' : ''}><td style="text-align:left">${L(x.S)}</td><td>${fm(x.n0, 2)}${x.n0 > s.B0 + 1e-9 ? ' &gt; ' + s.B0 : ''}</td><td>${fm(x.n1, 2)}${x.n1 > s.B1 + 1e-9 ? ' &gt; ' + s.B1 : ''}</td><td>${fm(x.v, 2)}</td><td style="color:${x.ok ? 'var(--good)' : 'var(--bad)'}">${x.ok ? (x === best ? '✓ best' : '✓') : '✗'}</td></tr>`).join('') + '</table></div>' +
        `<p class="faint" style="font-size:.8rem">The ${Math.min(16, all.length)} combinations with the largest total NPV are shown (of ${all.length}). A negative "needed in year 1" means the chosen projects bring in more cash than they spend that year.</p>`;
      note.innerHTML = preset === 1 ? '<p class="muted">The slide gives only each project\'s investment and NPV (A 21, B 16, C 12). Here each project returns one cash flow in year 1, chosen so that its NPV at 10% matches the slide.</p>' : '';
    }
    buildGrid();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Capital rationing: the best set of projects for a fixed budget'),
      h('p', { class: 'lede', html: 'Each project is worth doing on its own, but the money is limited. The lab works out each project\'s <b>NPV</b> and <b>profitability index</b>, then compares three ways to choose: going down the PI ranking, going down the IRR ranking, and checking <b>every combination</b> that the budgets allow (what linear programming does in the class spreadsheet).' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...CR_PRESETS.map(([t, f], i) => h('button', { class: 'btn small', onclick: () => { s = f(); preset = i; buildGrid(); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Projects and budgets'), grid, note),
      h('div', { class: 'card' }, h('h3', null, 'Three ways to choose'), out),
      h('div', { class: 'card' }, h('h3', null, 'Every combination, best first'), combos));
    draw();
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
      h('h2', null, 'Investing in stages: test first, then decide'),
      h('p', { class: 'lede', html: 'A small first investment today reveals, by the end of year 1, whether the big investment is worth making. Value each branch, weight it by its probability, and discount (slide 234). The big investment is made <b>only</b> after good news.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...UN_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildCtl(); badS.set(s.bad); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, h('h3', null, 'Inputs'), ctl)),
      h('div', null, h('div', { class: 'card' }, kpi, tree),
        h('div', { class: 'card' }, h('h3', null, 'How the NPV depends on the chance of good news'), chart),
        h('div', { class: 'card' }, h('h3', null, 'What if the firm could not stop?'), badS, cmp))));
    draw();
  }

  /* =========================================================== REAL WORLD */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S16_REAL) window.S16_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPTS */
  const QUIZ = [
    { q: 'Project A: −1,000 today, +1,500 in a year. Project B: +1,000 today, −1,500 in a year. Both have an IRR of 50%. The cost of capital is 10%. Which should be accepted?', opts: ['Both: their IRRs are well above 10%', 'Only A: A is like lending at 50%, B is like borrowing at 50%', 'Only B: it brings money in first', 'Neither: the IRRs are the same, so the rule cannot decide'], a: 1,
      why: 'NPV(A) = −1,000 + 1,500 ÷ 1.1 = +364; NPV(B) = +1,000 − 1,500 ÷ 1.1 = −364 (slide 223). Lending at 50% is great; borrowing at 50% when money costs 10% is terrible.',
      whyWrong: { 0: 'For B, a high IRR is a high cost of borrowing. Its NPV is −364.', 2: 'Getting money first is borrowing; B pays 50% for it.', 3: 'The NPVs decide clearly: accept A, reject B.' } },
    { q: 'A project receives cash today and pays out cash in later years (all later cash flows are negative). How should its IRR be used?', opts: ['Accept if the IRR is above the cost of capital', 'Accept if the IRR is below the cost of capital', 'The IRR cannot be calculated for such a project', 'Accept only if the IRR is negative'], a: 1,
      why: 'Such a project is like a loan to the company, and its IRR is the cost of that loan. Borrowing is worth it when it costs less than the cost of capital. Its NPV rises as the discount rate rises.',
      whyWrong: { 0: 'That rule is for projects that spend first and earn later.', 2: 'The IRR exists: it is the rate at which the NPV is zero.', 3: 'A positive IRR below the cost of capital is fine.' } },
    { q: 'A project\'s cash flows are −50, +80, +30, −90, +40. At most how many IRRs can it have?', opts: ['1', '2', '3', '4'], a: 2,
      why: 'The signs go −, +, +, −, +: three changes of sign (− to +, + to −, − to +). By Descartes\' rule of signs the number of IRRs is at most the number of sign changes: 3.',
      whyWrong: { 0: 'Only cash flows with one sign change are sure to have at most one IRR.', 1: 'Count again: − to +, then + to −, then − to +.', 3: 'There are five cash flows but only three changes of sign.' } },
    { q: 'A mine costs A$3 billion, earns A$1 billion a year for 9 years and pays A$6.5 billion to clean up in year 10. Its IRRs are 3.50% and 19.54%. At a 10% cost of capital, what should the company do?', opts: ['Reject: 10% is above the 3.50% IRR', 'Accept: 10% lies between the two IRRs, so the NPV is positive (A$253 million)', 'Reject: a project with two IRRs is too risky', 'Average the IRRs (11.5%) and accept because 11.5% &gt; 10%'], a: 1,
      why: 'With two IRRs, "IRR &gt; r" has no meaning. This NPV profile is negative below 3.50%, positive between the IRRs, and negative above 19.54%. At 10% the NPV is +A$253 million (slide 224), so open the mine.',
      whyWrong: { 0: '10% is also below the other IRR. The IRR rule cannot decide; the NPV can.', 2: 'Two IRRs come from the pattern of signs, not from risk.', 3: 'An average of two IRRs means nothing. Compute the NPV at r.' } },
    { q: 'Only one of two projects can be done. D: −10,000 today, +20,000 next year (IRR 100%). E: −20,000 today, +35,000 next year (IRR 75%). r = 10%. Which should be chosen?', opts: ['D: it has the higher IRR', 'E: its NPV (11,818) is higher than D\'s (8,182)', 'Both, since both IRRs beat 10%', 'D, because it needs less money'], a: 1,
      why: 'IRR ignores the size of a project. E earns a lower rate on twice the money, which adds more value: NPV 11,818 against 8,182 (slide 226).',
      whyWrong: { 0: 'A higher rate on a smaller amount can be worth less in rupees.', 2: 'They are mutually exclusive: only one can be done.', 3: 'With no budget limit, the extra 10,000 in E is itself worth investing.' } },
    { q: 'The right discount rate is 6% for cash flows 1 year away, 7% a year for 2 years and 8% a year for 3 years. A project has an IRR of 7.5%. What should you do?', opts: ['Accept: 7.5% beats the average rate of 7%', 'Work out the NPV with each year\'s own rate; the IRR has no single rate to beat', 'Reject: 7.5% is below the 8% rate', 'Use the IRR rule with the 1-year rate of 6%'], a: 1,
      why: 'With more than one cost of capital (slide 227), NPV = C<sub>0</sub> + C<sub>1</sub> ÷ 1.06 + C<sub>2</sub> ÷ 1.07<sup>2</sup> + C<sub>3</sub> ÷ 1.08<sup>3</sup>. There is no single rate to compare one IRR with.',
      whyWrong: { 0: 'An average rate is not the right benchmark; the timing of the cash flows matters.', 2: 'Why 8% and not 6%? There is no single answer.', 3: 'Picking one year\'s rate ignores the others.' } },
    { q: 'Why is the NPV\'s assumption about reinvesting the project\'s cash flows more realistic than the IRR\'s?', opts: ['The NPV assumes no cash flows are reinvested', 'The NPV assumes cash received is reinvested at the cost of capital, what money really earns elsewhere at that risk; the IRR assumes the IRR itself', 'The IRR assumes reinvestment at 0%', 'There is no difference between the two'], a: 1,
      why: 'Class notes: IRR assumes reinvestment at the IRR; NPV assumes reinvestment at r. A project with a 40% IRR does not mean every rupee it returns can again earn 40%.',
      whyWrong: { 0: 'Discounting at r is the same as assuming money can earn r.', 2: 'The IRR assumes the IRR, not 0%.', 3: 'They differ, and that is one reason the two can rank projects differently.' } },
    { q: 'A project costs 10 today and returns 7 at the end of each of the next two years. r = 10%. What is its profitability index (class definition)?', opts: ['1.40', '0.215', '1.215', '0.70'], a: 1,
      why: 'NPV = −10 + 7 ÷ 1.1 + 7 ÷ 1.21 = 2.149. PI = NPV ÷ initial investment = 2.149 ÷ 10 = 0.215 (class notes).',
      whyWrong: { 0: '1.40 = 14 ÷ 10 ignores discounting and uses the total inflow, not the NPV.', 2: '1.215 is the present value of the inflows ÷ the investment. The class PI uses the NPV.', 3: '0.70 = 7 ÷ 10 is one year\'s cash flow ÷ the investment.' } },
    { q: 'Budget: 10. Project A costs 10 (NPV 21); B costs 5 (NPV 16); C costs 5 (NPV 12). Projects cannot be split. What should the firm do?', opts: ['A: it has the largest NPV', 'B and C: together they use the 10 and give NPV 28', 'B only, and keep 5 unused', 'A and B: they have the two largest NPVs'], a: 1,
      why: 'PIs: A 2.1, B 3.2, C 2.4. Going down the PI ranking gives B then C, which fill the budget: 16 + 12 = 28 &gt; 21 (slide 231).',
      whyWrong: { 0: 'A uses the whole budget for 21; B + C give 28 for the same money.', 2: 'C is also worth doing and fits in the budget.', 3: 'A + B cost 15, more than the budget.' } },
    { q: 'In Example 2 the firm has 10 to invest today and 10 in year 1. Ranking by PI picks B and C, but the best choice is A + D. Why does the PI ranking fail?', opts: ['Because the PI is computed wrongly for D', 'Because money is limited in two years: D needs 40 in year 1, and only A brings in enough cash that year (30) to pay for it', 'Because A has the highest PI', 'Because the discount rate is too high'], a: 1,
      why: 'The PI ranks by one budget only. With a limit in year 1 as well, what each project brings in during year 1 matters. B and C bring in 10, which with the year-1 budget of 10 is far short of 40. A brings in 30. A + D = 34.63 &gt; B + C = 28.02.',
      whyWrong: { 0: 'D\'s PI of 0.36 is right; the method, not the number, goes wrong.', 2: 'A\'s PI (2.14) is below B\'s (3.21) and C\'s (2.39).', 3: 'The rate is not the issue; the second budget limit is.' } },
    { q: 'Budget: 10, projects cannot be split. X costs 6 (NPV 3.0, PI 0.50); Y costs 5 (NPV 2.4, PI 0.48); Z costs 5 (NPV 2.3, PI 0.46). What does the PI ranking give, and what is best?', opts: ['PI: X, total 3.0. Best: Y + Z, total 4.7', 'PI: X + Y, total 5.4, which is best', 'PI: X, which is best', 'PI: Y + Z, which is best'], a: 0,
      why: 'After X (6), neither Y nor Z fits in the 4 that is left, so the PI ranking ends with 3.0 and money unused. Y + Z use the whole 10 and give 4.7. When projects cannot be split, check the combinations.',
      whyWrong: { 1: 'X + Y cost 11, more than the budget.', 2: 'Y + Z together beat X.', 3: 'The PI ranking starts with X, the highest PI.' } },
    { q: 'Rights and a test well cost 11 today. There is a 40% chance of oil. If found, the firm spends 20 at year 1 and then earns 9 a year for ever from year 2. r = 15%. What is the NPV?', opts: ['−11 + 0.4 × 60 ÷ 1.15 = 9.87', '−11 + 0.4 × (−20 + 60) ÷ 1.15 = 2.91', '−11 − 20 ÷ 1.15 + 0.4 × 60 ÷ 1.15 = −7.52', '−11 + 0.4 × (−20 + 60) = 5.00'], a: 1,
      why: 'At year 1, with oil: −20 + 9 ÷ 0.15 = 40. That happens with probability 0.4; otherwise nothing more is spent. NPV = −11 + 0.4 × 40 ÷ 1.15 = 2.91 (slide 234).',
      whyWrong: { 0: 'This forgets the 20 that must be spent to develop the field.', 2: 'This spends the 20 even when there is no oil. The firm develops the field only if it finds oil.', 3: 'The year-1 value must be discounted back to today.' } },
    { q: 'In the Neogi Chemical case, which item is left out of the incremental cash flows?', opts: ['The tax on the gain from selling the old line today', 'The extra allocated corporate overheads', 'The old line\'s year-10 sale that is given up', 'The working capital released in year 10'], a: 1,
      why: 'Allocated overheads are paid whether or not the line is replaced, so they are not incremental. Book depreciation is also left out; the tax saving from tax depreciation is added instead.',
      whyWrong: { 0: 'Selling the old line today triggers tax on the 15 gain: a real cash flow (−5.25).', 2: 'Replacing the line means giving up that sale: −15, with its tax given up as well (+4.66).', 3: 'Working capital put in today comes back at the end: +32 in year 10.' } },
    { q: 'Neogi\'s last dividend was ₹17.20, it grows at 7.5% a year for ever, and the share price is ₹200. What is the cost of equity?', opts: ['8.60%', '16.75% (16.745%): 17.2 × 1.075 ÷ 200 + 7.5%', '16.10%: 17.2 ÷ 200 + 7.5%', '9.25%'], a: 1,
      why: 'K<sub>e</sub> = D<sub>1</sub> ÷ P<sub>0</sub> + g, with D<sub>1</sub> = 17.2 × 1.075 = 18.49. So 18.49 ÷ 200 + 7.5% = 16.745%. With the 9.75% after-tax cost of debt and weights 5/11 and 6/11, WACC = 12.93%.',
      whyWrong: { 0: '8.60% is only the dividend yield on D<sub>0</sub>, without growth.', 2: 'This uses D<sub>0</sub>; the formula needs next year\'s dividend, D<sub>1</sub>.', 3: '9.25% (18.49 ÷ 200) is the dividend yield on D<sub>1</sub>, without growth.' } }
  ];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s16-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Do you understand why, not just how?'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each rule.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's16-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S16_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter rupee amounts without the ₹ sign or commas (a negative amount with a minus sign), percentages as numbers (12 for 12%), and profitability indexes as decimals (0.25). Answers close to the exact value count as correct: about ±1% for rupee amounts (a little tighter where answers are close together), ±0.05 percentage points for rates and ±0.004 for a profitability index. Rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S16 = { mount, TABS, go, openCase };
})();
