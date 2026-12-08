/* Session 15: equipment with unequal lives (EAC), cost of excess capacity, payback, discounted payback, IRR and NPV. UI module. */
(function () {
  'use strict';
  const { $, $$, h, F, Fin, Store, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const SN = 15;
  const npvOf = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const af = (n, r) => r === 0 ? n : (1 - Math.pow(1 + r, -n)) / r;
  const fm = (x, d = 2) => (x == null || !isFinite(x)) ? '–' : (x < -1e-9 ? '−' : '') + F.big(Math.abs(x), d);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  // payback with each year's cash flow arriving evenly over the year (class convention)
  function payback(cf, r) {
    let c = 0;
    for (let t = 0; t < cf.length; t++) {
      const d = cf[t] / Math.pow(1 + r, t);
      if (t > 0 && c < 0 && c + d >= 0) return { v: t - 1 + (-c) / d, yr: t - 1, short: -c, d };
      c += d;
    }
    return null;
  }

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'eac', t: 'Unequal lives & EAC' },
    { id: 'capacity', t: 'Cost of excess capacity' },
    { id: 'criteria', t: 'Payback, IRR & NPV' },
    { id: 'real', t: 'Real-world decisions' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderEAC($('#panel-eac'));
    renderCapacity($('#panel-capacity'));
    renderCriteria($('#panel-criteria'));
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
    const NOTES = window.S15_NOTES || {};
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
      h('div', { class: 'kicker' }, 'Session 15 · Unequal lives, excess capacity and investment criteria'),
      h('h1', null, 'Comparing machines, charging for spare capacity, and judging a project'),
      h('p', { class: 'lede', html: 'Three questions a manager meets every year. Two machines do the same job but last for different numbers of years: which is cheaper? A new product wants to use a machine that is idle anyway: is that free? And a project\'s cash flows are known: how fast does it pay back, what return does it earn, and does it add value? The tools are the <b>equivalent annual cost (EAC)</b>, the <b>cost of excess capacity</b>, and the four criteria <b>payback, discounted payback, IRR and NPV</b>.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('eac') }, 'Compare two machines →'),
        h('button', { class: 'btn', onclick: () => go('criteria') }, 'Payback, IRR & NPV'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · The class examples in four numbers'),
      h('div', { class: 'grid g2' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '10.61 vs 11.45'), h('div', { class: 'l' }, 'Example 8: EAC of machine A (3 years) and machine B (2 years) at 6%. A is cheaper per year, although its costs over one life are higher (28.37 against 21.00).')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '₹1,38,012.80'), h('div', { class: 'l' }, 'Example 9: the cost of using excess capacity that brings a ₹10 lakh machine purchase forward by one year, at 12%.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '2.88 / 3.43 years'), h('div', { class: 'l' }, 'Slide 220: payback and discounted payback (12%) of a ₹11.5 lakh project.')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '26.55% vs 37.63%'), h('div', { class: 'l' }, 'IRRs of projects A and B. B has the higher IRR, but A has the higher NPV at any rate below 12.5%.')))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · The session in one picture'),
      h('div', { class: 'pipe' },
        ...[['1', 'Unequal lives', 'Do not compare costs per machine'],
        ['2', 'EAC', 'PV of all costs ÷ annuity factor'],
        ['3', 'For ever', 'EAC ÷ r, or an n-year perpetuity'],
        ['4', 'Excess capacity', 'Cost = PV of purchases brought forward'],
        ['5', 'Payback', 'Years to get the money back'],
        ['6', 'Discounted payback', 'The same, with discounted cash flows'],
        ['7', 'IRR', 'The rate at which NPV = 0'],
        ['8', 'Decide on NPV', 'Especially when IRR disagrees']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));
  }

  /* =========================================================== EAC */
  const EAC_PRESETS = [
    ['Example 8 (class)', () => ({ r: 0.06, m: [{ n: 'Machine A', p: 15, op: 5, L: 3 }, { n: 'Machine B', p: 10, op: 6, L: 2 }], unit: '₹ million' })],
    ['Projectors (class)', () => ({ r: 0.06, m: [{ n: 'Projector A', p: 1, op: 0, L: 1 }, { n: 'Projector B', p: 2, op: 0, L: 2 }], unit: '₹ lakh' })],
    ['Classroom panels (Case 4 figures)', () => ({ r: 0.10, m: [{ n: 'Supplier A', p: 40, op: 6, L: 4 }, { n: 'Supplier B', p: 65, op: 4, L: 6 }], unit: '₹ lakh' })]];

  function renderEAC(el) {
    let s = EAC_PRESETS[0][1]();
    let view = 'pay';
    const ctl = h('div'), kpi = h('div'), tbl = h('div'), tl = h('div'), forever = h('div'), viewSeg = h('div');
    const COL = ['var(--s1)', 'var(--s3)'];
    const numIn = (val, on, w) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(+(+val).toFixed(4)), style: { width: w || '100%' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v) && v >= 0) { on(v); draw(); } }); return i; };
    const rS = slider('Discount rate r', 0.01, 0.25, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); });
    function buildCtl() {
      ctl.innerHTML = '';
      const t = h('table', { class: 'tbl' });
      t.append(h('tr', null, h('th', null, ''), ...s.m.map((m, i) => h('th', { style: { color: COL[i] } }, m.n))));
      const row = (lab, key, isLife) => h('tr', null, h('td', { style: { textAlign: 'left' }, html: lab }), ...s.m.map(m => {
        if (!isLife) return h('td', null, numIn(m[key], v => m[key] = v, '90px'));
        const sel = h('select', { 'aria-label': 'Life of ' + m.n }, ...Array.from({ length: 10 }, (_, k) => h('option', { value: k + 1 }, (k + 1) + (k ? ' years' : ' year'))));
        sel.value = m.L; sel.addEventListener('change', () => { m.L = +sel.value; draw(); });
        return h('td', null, sel);
      }));
      t.append(row(`Price today (${s.unit})`, 'p'), row(`Running cost a year, end of year (${s.unit})`, 'op'), row('Life', 'L', true));
      ctl.append(h('div', { class: 'tblwrap' }, t), rS);
      rS.set(s.r);
    }
    function calc(m) {
      const A = af(m.L, s.r), pv = m.p + m.op * A, eac = pv / A;
      return { A, pv, eac, perYearWrong: pv / m.L, forever: eac / s.r, rn: Math.pow(1 + s.r, m.L) - 1 };
    }
    function draw() {
      const R = s.m.map(calc), best = R[0].eac <= R[1].eac ? 0 : 1, cheapPV = R[0].pv <= R[1].pv ? 0 : 1;
      kpi.innerHTML = '';
      kpi.append(h('div', { class: 'statrow' },
        ...s.m.map((m, i) => h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: COL[i] } }, fm(R[i].eac, 2)), h('div', { class: 'l' }, `EAC of ${m.n} (${s.unit} a year)`))),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: 'var(--good)' } }, s.m[best].n), h('div', { class: 'l' }, `is cheaper, by ${fm(Math.abs(R[0].eac - R[1].eac), 2)} a year`))));
      const L = s.m[0].L * s.m[1].L / gcd(s.m[0].L, s.m[1].L);
      const lcmPV = s.m.map((m, i) => { let v = 0; for (let t = 0; t < L; t += m.L) v += R[i].pv / Math.pow(1 + s.r, t); return v; });
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Step</th>' + s.m.map((m, i) => `<th style="color:${COL[i]}">${m.n}</th>`).join('') + '</tr>' +
        `<tr><td style="text-align:left">Annuity factor for its life, [1 − 1 ÷ (1 + r)<sup>n</sup>] ÷ r</td>${R.map(x => `<td>${F.n(x.A, 4)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left"><b>Step 1.</b> PV of all costs over one life = price + running cost × annuity factor</td>${R.map((x, i) => `<td${i === cheapPV ? ' style="font-weight:700"' : ''}>${fm(x.pv, 2)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left;color:var(--bad)">✗ PV ÷ life (ignores the time value of money)</td>${R.map(x => `<td style="color:var(--bad)">${fm(x.perYearWrong, 2)}</td>`).join('')}</tr>` +
        `<tr class="hl"><td style="text-align:left"><b>Step 2.</b> EAC = PV ÷ annuity factor</td>${R.map((x, i) => `<td>${fm(x.eac, 2)}${i === best ? ' ✓' : ''}</td>`).join('')}</tr>` +
        (L <= 30 ? `<tr><td style="text-align:left">PV of costs over ${L} years (lowest common multiple of the lives, ${L / s.m[0].L} × ${s.m[0].n} and ${L / s.m[1].L} × ${s.m[1].n})</td>${lcmPV.map(v => `<td>${fm(v, 2)}</td>`).join('')}</tr>` : '') +
        '</table></div>' +
        (cheapPV !== best ? `<div class="callout warn"><b>The trap.</b> ${s.m[cheapPV].n} has the lower cost over one life (${fm(R[cheapPV].pv, 2)} against ${fm(R[1 - cheapPV].pv, 2)}), but it lasts only ${s.m[cheapPV].L} year${s.m[cheapPV].L > 1 ? 's' : ''}, so it must be bought again sooner. Per year, ${s.m[best].n} is cheaper.</div>` : '') +
        `<p class="muted">The lowest-common-multiple method compares both machines over the same number of years (${L <= 30 ? L : 'too many'}), buying each again as often as needed. It ranks them the same way as the EAC${L <= 30 ? '' : ', but here the common period is too long to be practical, which is why the EAC is the handier tool'}.</p>`;
      forever.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Using it for ever</th>' + s.m.map((m, i) => `<th style="color:${COL[i]}">${m.n}</th>`).join('') + '</tr>' +
        `<tr><td style="text-align:left">n-year rate, (1 + r)<sup>n</sup> − 1</td>${R.map(x => `<td>${P(x.rn, 2)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">PV for ever = PV of one life + PV of one life ÷ n-year rate</td>${R.map(x => `<td>${fm(x.pv + x.pv / x.rn, 2)}</td>`).join('')}</tr>` +
        `<tr class="hl"><td style="text-align:left">Same thing, quicker: EAC ÷ r</td>${R.map(x => `<td>${fm(x.forever, 2)}</td>`).join('')}</tr></table></div>`;
      drawTimeline(R, L);
    }
    function drawTimeline(R, L) {
      const H = Math.max(12, Math.min(24, L <= 24 ? L * Math.ceil(12 / L) : 12));
      const W = 720, rowH = 120, pad = 38, bw = (W - pad - 10) / (H + 1);
      const flows = s.m.map((m, i) => Array.from({ length: H + 1 }, (_, t) => view === 'eac' ? (t ? R[i].eac : 0) : ((t % m.L === 0 ? m.p : 0) + (t ? m.op : 0))));
      const mx = Math.max(...flows.flat(), 1e-9);
      let svg = `<svg viewBox="0 0 ${W} ${rowH * 2 + 30}" role="img" aria-label="Costs year by year" style="width:100%;height:auto">`;
      s.m.forEach((m, i) => {
        const y0 = rowH * (i + 1) - 6;
        svg += `<text x="4" y="${y0 - rowH + 22}" font-size="13" font-weight="700" fill="${COL[i]}">${m.n}</text>`;
        svg += `<line x1="${pad}" x2="${W - 6}" y1="${y0}" y2="${y0}" stroke="var(--border-strong)"/>`;
        flows[i].forEach((v, t) => {
          if (v <= 0) return;
          const hh = v / mx * (rowH - 40), x = pad + t * bw + bw * 0.15;
          const isBuy = view !== 'eac' && t % m.L === 0;
          svg += `<rect x="${x}" y="${y0 - hh}" width="${bw * 0.7}" height="${hh}" fill="${COL[i]}" opacity="${isBuy ? 1 : 0.45}" rx="2"><title>Year ${t}: ${fm(v, 2)}${isBuy ? ' (buy a new one' + (t && m.op ? ' + running cost' : '') + ')' : ''}</title></rect>`;
          if (isBuy) svg += `<text x="${x + bw * 0.35}" y="${y0 - hh - 4}" text-anchor="middle" font-size="10" fill="var(--text-2)">buy</text>`;
        });
      });
      for (let t = 0; t <= H; t++) svg += `<text x="${pad + t * bw + bw / 2}" y="${rowH * 2 + 22}" text-anchor="middle" font-size="11" fill="var(--text-2)">${t}</text>`;
      svg += '</svg>';
      tl.innerHTML = svg + `<p class="faint" style="font-size:.8rem">${view === 'eac' ? 'Each machine\'s purchases and running costs replaced by its EAC every year: the same present value, now comparable year by year. The lower row of bars is the cheaper machine.' : 'Actual payments: a new machine (dark bars, "buy") at the start and each time one wears out, plus running costs every year (light bars). Hover a bar for its value.'} Years 0 to ${H}.</p>`;
    }
    viewSeg.append(seg([{ v: 'pay', t: 'Actual payments' }, { v: 'eac', t: 'As equal annual costs (EAC)' }], view, v => { view = v; draw(); }));
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Two machines, two lives: which is cheaper per year?'),
      h('p', { class: 'lede', html: 'Enter each machine\'s price, yearly running cost and life. The lab follows the class\'s two steps: the <b>present value of all costs over one life</b>, then the <b>equal yearly amount</b> with the same present value (the EAC). Both machines are replaced with identical ones for as long as the job lasts.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...EAC_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildCtl(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, h('h3', null, 'Inputs'), ctl)),
      h('div', null, h('div', { class: 'card' }, kpi, h('h3', null, 'The two steps'), tbl),
        h('div', { class: 'card' }, h('h3', null, 'See it on a timeline'), viewSeg, tl),
        h('div', { class: 'card' }, h('h3', null, 'The cost of using each machine for ever'), forever,
          h('p', { class: 'muted', html: 'A machine replaced for ever costs its one-life PV today and again every n years: a perpetuity with one payment every n years, valued at the n-year rate. That equals EAC ÷ r, the value of the EAC paid every year for ever.' })))));
    draw();
  }

  /* =========================================================== EXCESS CAPACITY */
  const CAP_PRESETS = [
    ['Printers (class)', () => ({ C: 5000, r: 0.08, a0: 3, L0: 1, a1: 2, L1: 1, unit: '₹', yr0: 2026 })],
    ['Example 9 (class)', () => ({ C: 1000000, r: 0.12, a0: 5, L0: 6, a1: 4, L1: 6, unit: '₹', yr0: 0 })],
    ['Night printing (Case 5 figures)', () => ({ C: 30, r: 0.10, a0: 3, L0: 5, a1: 2, L1: 3, unit: '₹ lakh', yr0: 0 })]];

  function renderCapacity(el) {
    let s = CAP_PRESETS[1][1]();
    const ctl = h('div'), out = h('div'), tl = h('div');
    const pvStream = (a, L) => s.C / Math.pow(1 + s.r, a) * (1 + 1 / (Math.pow(1 + s.r, L) - 1));
    const numIn = (val, on) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: '100%' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v) && v > 0) { on(v); draw(); } }); return i; };
    const sel = (val, max, on, from) => { const x = h('select', null, ...Array.from({ length: max - from + 1 }, (_, k) => h('option', { value: k + from }, String(k + from)))); x.value = val; x.addEventListener('change', () => { on(+x.value); draw(); }); return x; };
    function buildCtl() {
      ctl.innerHTML = '';
      const field = (label, inp) => h('div', { class: 'ctl' }, h('label', null, h('span', { html: label })), inp);
      ctl.append(field(`Price of a machine (${s.unit}), the same for ever`, numIn(s.C, v => s.C = v)),
        slider('Discount rate r', 0.02, 0.20, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); }),
        h('h3', null, 'Without the new use'),
        field('Next purchase at the end of year', sel(s.a0, 12, v => s.a0 = v, 1)),
        field('Each machine then lasts (years)', sel(s.L0, 10, v => s.L0 = v, 1)),
        h('h3', null, 'With the new use'),
        field('Next purchase at the end of year', sel(s.a1, 12, v => s.a1 = v, 0)),
        field('Each machine then lasts (years)', sel(s.L1, 10, v => s.L1 = v, 1)));
    }
    function draw() {
      const big = s.C >= 1000, d = big ? 2 : 2;
      const e0 = s.C / af(s.L0, s.r), e1 = s.C / af(s.L1, s.r);
      const pv0 = pvStream(s.a0, s.L0), pv1 = pvStream(s.a1, s.L1), cost = pv1 - pv0;
      const viaEac0 = e0 / s.r / Math.pow(1 + s.r, s.a0), viaEac1 = e1 / s.r / Math.pow(1 + s.r, s.a1);
      const yl = t => s.yr0 ? String(s.yr0 + t) : String(t);
      out.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${fm(pv0, d)}</div><div class="l">PV of all future purchases without the new use</div></div>
        <div class="statbox stat"><div class="v">${fm(pv1, d)}</div><div class="l">PV of all future purchases with it</div></div>
        <div class="statbox stat"><div class="v" style="color:${cost > 1e-9 ? 'var(--bad)' : 'var(--good)'}">${fm(cost, d)}</div><div class="l">cost of using the excess capacity (${s.unit}, today)</div></div>
        <div class="statbox stat"><div class="v">${fm(cost * s.r, d)}</div><div class="l">the new use must earn at least this a year, for ever from year 1</div></div></div>` +
        '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Method</th><th>Without</th><th>With</th><th>Difference</th></tr>' +
        `<tr><td style="text-align:left">EAC of one machine = price ÷ annuity factor for its life</td><td>${fm(e0, d)} (life ${s.L0})</td><td>${fm(e1, d)} (life ${s.L1})</td><td></td></tr>` +
        `<tr><td style="text-align:left">Class method 1: EACs from the year after the next purchase, for ever. PV = (EAC ÷ r) ÷ (1 + r)<sup>purchase year</sup></td><td>EAC from year ${s.a0 + 1}: ${fm(viaEac0, d)}</td><td>EAC from year ${s.a1 + 1}: ${fm(viaEac1, d)}</td><td><b>${fm(viaEac1 - viaEac0, d)}</b></td></tr>` +
        `<tr><td style="text-align:left">Class method 2: a perpetuity paid every n years, at the n-year rate (1 + r)<sup>n</sup> − 1</td><td>${P(Math.pow(1 + s.r, s.L0) - 1, 4)}: ${fm(pv0, d)}</td><td>${P(Math.pow(1 + s.r, s.L1) - 1, 4)}: ${fm(pv1, d)}</td><td><b>${fm(cost, d)}</b></td></tr></table></div>` +
        (s.L0 === s.L1 && s.a0 - s.a1 === 1 ? `<div class="callout">Same life, purchases moved one year earlier: the difference is exactly one extra EAC, paid at the end of year ${s.a0}: ${fm(e0, d)} ÷ ${F.n(1 + s.r, 2)}<sup>${s.a0}</sup> = ${fm(e0 / Math.pow(1 + s.r, s.a0), d)}.${s.L0 === 1 ? ' With a one-year life the EAC is just the price grown by one year, so this is the price ÷ (1 + r)<sup>' + s.a1 + '</sup>: the class printer answer.' : ' This is how the class found Example 9.'}</div>` : '') +
        (cost < -1e-9 ? '<div class="callout good">The new use makes purchases later or rarer, so it saves money: the "cost" is negative.</div>' : '');
      // timeline of purchases
      const T = 25, W = 720, pad = 70, bw = (W - pad - 10) / T, y = [38, 88];
      let svg = `<svg viewBox="0 0 ${W} 130" role="img" aria-label="Machine purchases with and without the new use" style="width:100%;height:auto">`;
      [['Without', s.a0, s.L0, 'var(--s1)'], ['With', s.a1, s.L1, 'var(--bad)']].forEach(([lab, a, L, c], i) => {
        svg += `<text x="4" y="${y[i] + 4}" font-size="12" font-weight="700" fill="${c}">${lab}</text><line x1="${pad}" x2="${W - 6}" y1="${y[i]}" y2="${y[i]}" stroke="var(--border-strong)"/>`;
        for (let t = a; t < T; t += L) svg += `<circle cx="${pad + t * bw + bw / 2}" cy="${y[i]}" r="7" fill="${c}"><title>Buy a machine at the end of year ${yl(t)}</title></circle>`;
      });
      for (let t = 0; t < T; t += (T > 15 ? 2 : 1)) svg += `<text x="${pad + t * bw + bw / 2}" y="122" text-anchor="middle" font-size="10" fill="var(--text-2)">${yl(t)}</text>`;
      tl.innerHTML = svg + `</svg><p class="faint" style="font-size:.8rem">Each dot is a machine purchase (the first ${T} years shown; purchases go on for ever).</p>`;
    }
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Is spare capacity free? The cost of bringing purchases forward'),
      h('p', { class: 'lede', html: 'Using an idle machine or a spare printer costs nothing today, but it can make the company buy the next machine <b>sooner</b>, or make every future machine <b>wear out faster</b>. The cost of the excess capacity is the present value of all future purchases <b>with</b> the new use minus <b>without</b> it.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...CAP_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildCtl(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', null, h('div', { class: 'card' }, h('h3', null, 'Inputs'), ctl)),
      h('div', null, h('div', { class: 'card' }, h('h3', null, 'Purchases on a timeline'), tl), h('div', { class: 'card' }, h('h3', null, 'The cost, two ways'), out))));
    draw();
  }

  /* =========================================================== PAYBACK, IRR, NPV */
  const CF_PRESETS = [
    ['Slide 220 (class, ₹)', () => ({ cf: [-1150000, 340000, 415000, 446500, 720730], r: 0.12 })],
    ['Test series (Case 2, ₹ lakh)', () => ({ cf: [-40, 18, 20, 16], r: 0.14 })],
    ['Big payoff after the cut-off', () => ({ cf: [-100, 20, 20, 20, 150], r: 0.10 })]];

  function renderCriteria(el) {
    let s = CF_PRESETS[0][1]();
    const grid = h('div'), kpi = h('div'), tbl = h('div'), chart = h('div');
    const rS = slider('Discount rate r', 0.01, 0.30, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); });
    const numIn = (val, on) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: '96px' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); draw(); } }); return i; };
    function buildGrid() {
      grid.innerHTML = '';
      const t = h('table', { class: 'tbl' });
      t.append(h('tr', null, h('th', null, 'Year'), ...s.cf.map((_, i) => h('th', null, String(i)))));
      t.append(h('tr', null, h('td', null, 'Cash flow'), ...s.cf.map((v, i) => h('td', null, numIn(v, x => s.cf[i] = x)))));
      const nSel = h('select', { 'aria-label': 'Number of years' }, ...[2, 3, 4, 5, 6].map(n => h('option', { value: n }, n + ' years')));
      nSel.value = s.cf.length - 1;
      nSel.addEventListener('change', () => { const n = +nSel.value; s.cf = s.cf.slice(0, n + 1); while (s.cf.length < n + 1) s.cf.push(s.cf[s.cf.length - 1]); buildGrid(); draw(); });
      grid.append(h('div', { class: 'tblwrap' }, t), h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Life:'), nSel), rS);
      rS.set(s.r);
    }
    function draw() {
      const big = Math.abs(s.cf[0]) >= 10000, d = big ? 0 : 2;
      const pb = payback(s.cf, 0), dpb = payback(s.cf, s.r), npv = npvOf(s.cf, s.r), irr = Fin.irr(s.cf);
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${pb ? F.n(pb.v, 2) : 'never'}</div><div class="l">payback (years)</div></div>
        <div class="statbox stat"><div class="v">${dpb ? F.n(dpb.v, 2) : 'never'}</div><div class="l">discounted payback at ${P(s.r, 1)} (years)</div></div>
        <div class="statbox stat"><div class="v" style="color:${npv < 0 ? 'var(--bad)' : 'var(--good)'}">${fm(npv, d)}</div><div class="l">NPV at ${P(s.r, 1)}</div></div>
        <div class="statbox stat"><div class="v">${isFinite(irr) ? P(irr) : '–'}</div><div class="l">IRR (NPV = 0 at this rate)${isFinite(irr) ? (irr > s.r ? ' &gt; r: accept' : ' &lt; r: reject') : ''}</div></div></div>`;
      let c = 0, cd = 0;
      const rows = s.cf.map((x, t) => { c += x; const dx = x / Math.pow(1 + s.r, t); cd += dx; return { t, x, c, dx, cd }; });
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Year</th>' + rows.map(q => `<th>${q.t}</th>`).join('') + '</tr>' +
        `<tr><td style="text-align:left">Cash flow</td>${rows.map(q => `<td>${fm(q.x, d)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Cumulative</td>${rows.map(q => `<td style="${pb && q.t === pb.yr + 1 ? 'background:var(--accent-soft);font-weight:700' : ''}">${fm(q.c, d)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Discounted at ${P(s.r, 1)}</td>${rows.map(q => `<td>${fm(q.dx, d)}</td>`).join('')}</tr>` +
        `<tr><td style="text-align:left">Cumulative discounted</td>${rows.map(q => `<td style="${dpb && q.t === dpb.yr + 1 ? 'background:var(--accent-soft);font-weight:700' : ''}">${fm(q.cd, d)}</td>`).join('')}</tr></table></div>` +
        (pb ? `<div class="formula">Payback = ${pb.yr} + ${fm(pb.short, d)} ÷ ${fm(pb.d, d)} = <b>${F.n(pb.v, 2)} years</b>` + (dpb ? `<br>Discounted payback = ${dpb.yr} + ${fm(dpb.short, d)} ÷ ${fm(dpb.d, d)} = <b>${F.n(dpb.v, 2)} years</b>` : '<br>Discounted payback: the discounted cash flows never recover the investment, so the NPV is negative.') + `<br>NPV = sum of the discounted cash flows = last cumulative discounted figure = <b>${fm(npv, d)}</b></div>` : '<div class="callout bad">The cash flows never add up to the investment, so there is no payback.</div>');
      const n = s.cf.length - 1, all = rows.flatMap(q => [q.c, q.cd]);
      const lo = Math.min(...all), hi = Math.max(...all, 0), pad = (hi - lo) * 0.08 || 1;
      lineChart(chart, { width: 960, height: 300, aria: 'Cumulative cash flow and cumulative discounted cash flow', x: { min: 0, max: n, fmt: v => 'Y' + v, label: 'Year' }, y: { min: lo - pad, max: hi + pad, fmt: v => big ? fm(v / 1e5, 1) + 'L' : fm(v, 1) },
        series: [{ name: 'Cumulative', label: false, color: 'var(--s3)', data: rows.map(q => [q.t, q.c]) }, { name: 'Discounted', label: false, color: 'var(--s1)', width: 3, data: rows.map(q => [q.t, q.cd]) }, { name: '', color: 'var(--text-3)', width: 1, dash: '3 3', label: false, data: [[0, 0], [n, 0]] }],
        marks: [pb ? { x: pb.v, label: 'PB' } : null, dpb ? { x: dpb.v, label: 'DPB' } : null].filter(Boolean),
        tipFmt: x => { const q = rows[x]; return `<b>End of year ${x}</b><br>cumulative ${fm(q.c, d)}<br>cumulative discounted ${fm(q.cd, d)}`; } });
    }
    buildGrid();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Four criteria on one project'),
      h('p', { class: 'lede', html: 'Type in a project\'s cash flows (an outflow as a negative number). The lab works out the <b>payback</b> and <b>discounted payback</b> (each year\'s cash flow coming in evenly over the year, as in class), the <b>NPV</b>, and the <b>IRR</b>: the discount rate at which the NPV is exactly zero. The chart shows where each running total crosses zero.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...CF_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildGrid(); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Cash flows'), grid),
      h('div', { class: 'card' }, kpi, tbl),
      h('div', { class: 'card' }, h('h3', null, 'Running totals: where they cross zero is the payback'), chart,
        h('p', { class: 'faint', style: { fontSize: '.8rem' }, html: '<span style="color:var(--s3);font-weight:700">Green</span>: cumulative cash flow. <span style="color:var(--s1);font-weight:700">Blue</span>: cumulative discounted cash flow, which ends at the NPV. PB = payback, DPB = discounted payback. Large rupee amounts are shown in lakh (L).' })));
    draw();
    renderProfile(el);
  }

  function renderProfile(el) {
    const s = { A: [-10, 2, 4, 12], B: [-10, 10, 3, 3], r: 0.10 };
    const grid = h('div'), out = h('div'), chart = h('div');
    const numIn = (val, on) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: '70px' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); draw(); } }); return i; };
    const rS = slider('Company\'s discount rate r', 0, 0.40, 0.005, s.r, v => P(v, 1), v => { s.r = v; draw(); });
    const t = h('table', { class: 'tbl' });
    t.append(h('tr', null, h('th', null, 'Year'), ...[0, 1, 2, 3].map(y => h('th', null, String(y)))));
    ['A', 'B'].forEach((k, i) => t.append(h('tr', null, h('td', { style: { color: i ? 'var(--s3)' : 'var(--s1)', fontWeight: 700 } }, 'Project ' + k), ...s[k].map((v, j) => h('td', null, numIn(v, x => s[k][j] = x))))));
    grid.append(h('div', { class: 'tblwrap' }, t), rS);
    function crossover() {
      const f = r => npvOf(s.A, r) - npvOf(s.B, r);
      let prev = f(0), out = null;
      for (let i = 1; i <= 400; i++) { const r = i / 400; const v = f(r); if (prev * v < 0) { let lo = (i - 1) / 400, hi = r; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; (f(lo) * f(m) <= 0) ? (hi = m) : (lo = m); } out = (lo + hi) / 2; break; } prev = v; }
      return out;
    }
    function draw() {
      const iA = Fin.irr(s.A), iB = Fin.irr(s.B), nA = npvOf(s.A, s.r), nB = npvOf(s.B, s.r), cx = crossover();
      const irrPick = iA >= iB ? 'A' : 'B', npvPick = nA >= nB ? 'A' : 'B';
      out.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v" style="color:var(--s1)">${P(iA)}</div><div class="l">IRR of A</div></div>
        <div class="statbox stat"><div class="v" style="color:var(--s3)">${P(iB)}</div><div class="l">IRR of B</div></div>
        <div class="statbox stat"><div class="v">${cx != null ? P(cx) : 'none'}</div><div class="l">crossover rate (equal NPVs)</div></div>
        <div class="statbox stat"><div class="v">${F.n(nA, 2)} / ${F.n(nB, 2)}</div><div class="l">NPV of A / B at ${P(s.r, 1)}</div></div></div>` +
        `<div class="callout ${irrPick === npvPick ? 'good' : 'bad'}">${irrPick === npvPick ? `<b>No conflict at ${P(s.r, 1)}:</b> project ${npvPick} has both the higher IRR and the higher NPV.` : `<b>Conflict at ${P(s.r, 1)}:</b> IRR prefers ${irrPick}, but ${npvPick} adds more value (NPV ${F.n(Math.max(nA, nB), 2)} against ${F.n(Math.min(nA, nB), 2)}). If only one can be done, choose <b>${npvPick}</b>.`} ${cx != null ? `The NPV profiles cross at ${P(cx)}: below it ${npvOfAt(cx * 0.5)} has the higher NPV, above it the other one does.` : ''}</div>`;
      const ys = []; for (let i = 0; i <= 80; i++) { const r = i / 200; ys.push([r, npvOf(s.A, r), npvOf(s.B, r)]); }
      const all = ys.flatMap(q => [q[1], q[2]]), lo = Math.min(...all, 0), hi = Math.max(...all, 0);
      lineChart(chart, { width: 620, height: 280, aria: 'NPV profiles of projects A and B', x: { min: 0, max: 0.4, fmt: v => P(v, 0), label: 'Discount rate' }, y: { min: lo - 0.5, max: hi + 0.5, fmt: v => F.n(v, Number.isInteger(v) ? 0 : 1) },
        series: [{ name: 'A', color: 'var(--s1)', width: 3, data: ys.map(q => [q[0], q[1]]) }, { name: 'B', color: 'var(--s3)', width: 3, data: ys.map(q => [q[0], q[2]]) }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [0.4, 0]] }],
        marks: [{ x: s.r, label: 'r' }].concat(cx != null && cx <= 0.4 ? [{ x: cx, label: 'cross' }] : []),
        dots: [isFinite(iA) && iA <= 0.4 ? { x: iA, y: 0, color: 'var(--s1)', label: 'IRR A', below: true } : null, isFinite(iB) && iB <= 0.4 ? { x: iB, y: 0, color: 'var(--s3)', label: 'IRR B', below: true } : null].filter(Boolean),
        tipFmt: x => `<b>r = ${P(x, 1)}</b><br>NPV A ${F.n(npvOf(s.A, x), 2)}<br>NPV B ${F.n(npvOf(s.B, x), 2)}` });
    }
    function npvOfAt(r) { return npvOf(s.A, r) >= npvOf(s.B, r) ? 'A' : 'B'; }
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation · class example (spreadsheet, sheet 2)'),
      h('h2', null, 'When IRR and NPV disagree: the NPV profile'),
      h('p', { class: 'lede', html: 'An <b>NPV profile</b> plots a project\'s NPV against the discount rate. It falls as the rate rises and cuts the axis at the <b>IRR</b>. Project B gets its money back fast, so its IRR is higher; project A\'s money comes later, so its NPV falls faster as the rate rises. Move r across the <b>crossover rate</b> and watch the NPV ranking flip.' }),
      grid, h('div', { class: 'grid side' }, out, chart)));
    draw();
  }

  /* =========================================================== REAL WORLD */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S15_REAL) window.S15_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPTS */
  const QUIZ = [
    { q: 'IIM Udaipur needs a projector for ever. Projector A costs ₹1 lakh and lasts 1 year; projector B costs ₹2 lakh and lasts 2 years. There are no running costs and the discount rate is positive. Which is cheaper?', opts: ['B: it lasts twice as long for twice the price, so they are equal, and B needs fewer purchases', 'A: over two years A costs 1 + 1 ÷ (1 + r), which is less than 2 paid today for B', 'They cost exactly the same', 'It depends on whether r is above 10%'], a: 1,
      why: 'Over any two years, A means paying 1 today and 1 a year later; B means paying 2 today. Paying later is cheaper in present value, so 1 + 1 ÷ (1 + r) &lt; 2 for any positive r. This is the class\'s first example.',
      whyWrong: { 0: 'Equal totals are not equal present values: A lets you pay half of it a year later.', 2: 'They are equal only if r = 0.', 3: 'Any positive rate makes A cheaper.' } },
    { q: 'Machine A costs 28.37 in present value over its 3-year life; machine B costs 21.00 over its 2-year life (Example 8, r = 6%). A manager picks B because 21 &lt; 28.37. What is wrong?', opts: ['Nothing: the lower present value wins', 'B must be bought again after 2 years, A after 3: the totals cover different numbers of years', 'He should have compared 28.37 ÷ 3 with 21 ÷ 2', 'He should have used a higher discount rate for B'], a: 1,
      why: 'The two figures buy different amounts of service. Compare per year (EAC: A 10.61, B 11.45) or over a common period. A is cheaper.',
      whyWrong: { 0: 'The lower PV wins only when both machines last equally long.', 2: 'Dividing by the life ignores the time value of money; the EAC uses the annuity factor instead.', 3: 'Both machines do the same job with the same risk, so the same rate applies.' } },
    { q: 'What is the equivalent annual cost (EAC) of a machine?', opts: ['Its price divided by its life', 'The equal yearly payment over its life that has the same present value as all its costs', 'Its yearly running cost', 'The yearly depreciation of the machine'], a: 1,
      why: 'EAC = PV of all costs over one life ÷ the annuity factor for that life. Paying the EAC at the end of every year of the life is, in present value, the same as buying and running the machine.',
      whyWrong: { 0: 'Price ÷ life ignores the time value of money and the running costs.', 2: 'The EAC includes the price spread over the life, not only running costs.', 3: 'Depreciation is an accounting figure; the EAC is about cash and its timing.' } },
    { q: 'A machine costs ₹100 today and lasts 2 years, with no running costs. At r = 10%, what is its EAC?', opts: ['₹50.00', '₹57.62', '₹55.00', '₹52.38'], a: 1,
      why: 'Annuity factor for 2 years at 10% = 1 ÷ 1.1 + 1 ÷ 1.21 = 1.7355. EAC = 100 ÷ 1.7355 = ₹57.62. (Check: 57.62 ÷ 1.1 + 57.62 ÷ 1.21 = 100.)',
      whyWrong: { 0: '100 ÷ 2 ignores the time value of money: paying 50 at the end of each year is worth less than 100 today.', 2: '₹55 is 50 plus 10% of 50, not the annuity that repays 100.', 3: '₹52.38 = 100 ÷ (1 + 1 ÷ 1.1) treats the two payments as made at the start of each year (today and in a year). In class the EAC is paid at the end of each year of the life.' } },
    { q: 'A machine\'s EAC is ₹12 lakh and it is replaced by an identical machine for ever. At r = 8%, what is the present value of using it for ever?', opts: ['₹96 lakh', '₹150 lakh', '₹12.96 lakh', '₹138.89 lakh'], a: 1,
      why: 'Using it for ever is the same as paying the EAC every year for ever: a perpetuity worth 12 ÷ 0.08 = ₹150 lakh.',
      whyWrong: { 0: '₹96 lakh multiplies by 8 instead of dividing by 8%.', 2: '₹12.96 lakh is one year\'s EAC grown at 8%.', 3: '₹138.89 lakh = 150 ÷ 1.08 discounts once too often. EAC ÷ r already gives the value today of payments that start at the end of year 1.' } },
    { q: 'A machine costing ₹50 lakh is bought now and every 3 years for ever. The annual rate is 10%. Which rate values this "every 3 years" perpetuity?', opts: ['10%', '30%', '33.1%, because (1.10)<sup>3</sup> − 1 = 0.331', '3.33%'], a: 2,
      why: 'A payment every 3 years needs the rate for a 3-year period: (1 + r)<sup>3</sup> − 1 = 33.1%. Value today = 50 + 50 ÷ 0.331 = ₹201.06 lakh, the same as EAC ÷ r.',
      whyWrong: { 0: '10% is the rate for one year; the payments are 3 years apart.', 1: '3 × 10% = 30% ignores compounding.', 3: 'Dividing the rate by 3 goes the wrong way.' } },
    { q: 'When is comparing EACs the right way to choose between two machines?', opts: ['Whenever two machines have different prices', 'When each machine will be replaced with an identical one for as long as the job lasts', 'Only when both machines have the same life', 'Only when there are no running costs'], a: 1,
      why: 'The EAC compares cost per year of service. That is the right comparison when the chosen machine keeps being replaced on the same terms (the class assumption). With equal lives you could compare present values directly; the EAC gives the same ranking.',
      whyWrong: { 0: 'Different prices alone do not call for EACs; different lives with ongoing replacement do.', 2: 'Equal lives are exactly the case where you do not need it (though it still works).', 3: 'Running costs are part of the present value; the EAC handles them.' } },
    { q: 'A new product will use spare capacity on a machine that is idle today. As a result, the next ₹10 lakh machine must be bought in year 4 instead of year 5. Is using the spare capacity free?', opts: ['Yes: the capacity is idle and costs nothing today', 'No: bringing the purchase (and all later ones) forward has a cost in present value', 'Only if the machine is sold', 'No: the cost is the whole ₹10 lakh'], a: 1,
      why: 'Paying sooner costs money in present value. The cost of excess capacity = PV of all future purchases with the new product − PV without it (class Example 9: ₹1,38,012.80 at 12% with a 6-year life).',
      whyWrong: { 0: 'Nothing is paid today, but future payments move earlier, which is a real cost.', 2: 'No sale is needed for the cost to arise.', 3: 'The machine would have been bought anyway, a year later. Only the cost of paying earlier counts.' } },
    { q: 'IIM Udaipur buys one ₹5,000 printer a year for ever, starting in 2029 (year 3). A new department will use a spare printer, so purchases now start in 2028 (year 2). At 8%, what is the cost of the spare printer?', opts: ['₹5,000', '₹4,286.69, which is ₹5,000 ÷ 1.08<sup>2</sup>', '₹3,969.16', 'Zero: it is a spare'], a: 1,
      why: 'With the department, the stream of ₹5,000 a year starts one year earlier. The only difference is one extra ₹5,000 at the end of year 2: 5,000 ÷ 1.08<sup>2</sup> = ₹4,286.69 (the class answer).',
      whyWrong: { 0: 'The ₹5,000 is paid two years from now, not today.', 2: '₹3,969.16 = 5,000 ÷ 1.08<sup>3</sup> discounts the extra purchase from the wrong year.', 3: 'The spare would have saved a purchase later; using it now brings purchases forward.' } },
    { q: 'A project costs ₹100 and returns ₹30, ₹50 and ₹40 in years 1 to 3, coming in evenly through each year. What is its payback period?', opts: ['2 years', '2.5 years', '3 years', '2.4 years'], a: 1,
      why: 'After 2 years 30 + 50 = 80 is back; 20 is still owed. Year 3 brings 40, so it takes 20 ÷ 40 = 0.5 of that year: payback = 2.5 years.',
      whyWrong: { 0: 'After 2 years only 80 of the 100 is back.', 2: 'The money is fully back half-way through year 3, not at the end.', 3: '2.4 years would need 20 ÷ 50; the year-3 cash flow is 40.' } },
    { q: 'Why is the discounted payback longer than the simple payback for a project that costs money today and earns positive cash flows later (with r &gt; 0)?', opts: ['Because discounting adds the investment twice', 'Because each future cash flow is worth less in today\'s money, so it takes longer to recover the investment', 'It is not: they are always equal', 'Because the discount rate is subtracted from each cash flow'], a: 1,
      why: 'Discounted cash flows are smaller than the cash flows themselves, so the running total reaches the investment later. If it never does, the NPV is negative.',
      whyWrong: { 0: 'The investment is counted once, at year 0, in both measures.', 2: 'They are equal only if r = 0.', 3: 'Discounting divides by (1 + r)<sup>t</sup>; it does not subtract r.' } },
    { q: 'Project X pays back in 2 years and then stops. Project Y pays back in 3 years, then earns large cash flows for ten more years. A 2-year payback rule accepts X and rejects Y. What does the rule miss?', opts: ['Nothing: faster is always better', 'Every cash flow after the cut-off, which is where Y creates its value', 'The investment in year 0', 'The size of the cash flows before the cut-off'], a: 1,
      why: 'A payback rule ignores all cash flows after the cut-off (and the simple version also ignores the time value of money). NPV counts every cash flow, so it would see that Y is worth more.',
      whyWrong: { 0: 'Speed of recovery is not value.', 2: 'The investment is what payback recovers, so it is counted.', 3: 'Those cash flows do decide the payback.' } },
    { q: 'What is a project\'s IRR, and when should a single project with an outflow today and inflows later be accepted?', opts: ['The interest rate on its loan; accept if it is low', 'The discount rate at which its NPV is zero; accept if the IRR is above the discount rate r', 'Its NPV divided by the investment; accept if positive', 'Its average accounting return; accept if above r'], a: 1,
      why: 'IRR is the rate that makes the present value of the inflows equal to the investment. For such a project NPV falls as r rises, so NPV &gt; 0 exactly when r is below the IRR: the IRR and NPV rules agree.',
      whyWrong: { 0: 'IRR is a property of the project\'s own cash flows, not of how it is financed.', 2: 'That is not the IRR.', 3: 'Accounting returns are not the IRR.' } },
    { q: 'Two mutually exclusive projects: A has IRR 26.55%, B has IRR 37.63%. Their NPV profiles cross at 12.5% and the company\'s discount rate is 10%. Which should it choose?', opts: ['B, because its IRR is higher', 'A, because at 10% (below the 12.5% crossover) A has the higher NPV', 'Either: both IRRs are above 10%', 'Neither: the IRRs disagree'], a: 1,
      why: 'Both are worth doing on their own, but only one can be done. Choose the one that adds more value at the company\'s rate. At 10%, below the crossover, A\'s NPV (4.14) beats B\'s (3.82). IRR favours B because B\'s money comes back sooner.',
      whyWrong: { 0: 'A higher IRR does not mean more value at the company\'s own rate.', 2: 'Both pass, but only one can be chosen, so you need the one with the higher NPV.', 3: 'Disagreement is settled by NPV, not by rejecting both.' } }
  ];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s15-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Do you understand why, not just how?'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each rule.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's15-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S15_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter rupee amounts without the ₹ sign or commas, percentages as numbers (12 for 12%), and periods in years to two decimals. Answers within ±1% for rupee amounts (±0.5% where two answers are close), ±0.05 percentage points for rates, or ±0.01 years count as correct, so rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S15 = { mount, TABS, go, openCase };
})();
