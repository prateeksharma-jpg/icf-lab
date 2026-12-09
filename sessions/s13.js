/* Session 13: changing payout ratios, PVGO, relative valuation and the justified P/E. UI module. */
(function () {
  'use strict';
  const { $, $$, h, s, F, Store, tip, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const RF = 0.0734; // 10-year G-sec, as in Sessions 11 and 12
  const SN = 13;

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'payout', t: 'Payout switch & PVGO' },
    { id: 'multiples', t: 'Relative valuation lab' },
    { id: 'justified', t: 'Justified P/E & drivers' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderPayout($('#panel-payout'));
    renderMultiples($('#panel-multiples'));
    renderJustified($('#panel-justified'));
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
    const NOTES = window.S13_NOTES || {};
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
      h('div', { class: 'kicker' }, 'Session 13 · Changing payouts and relative valuation'),
      h('h1', null, 'Changing payouts, PVGO and relative valuation'),
      h('p', { class: 'lede', html: 'This session finishes the dividend models and opens a second way to value a share. First, what happens when a company changes its payout ratio, and how much of its value comes from growth (PVGO). Then <b>relative valuation</b>: value a company from the multiples investors pay for similar companies, and use the <b>justified P/E</b> to see what drives a multiple: growth, risk and efficiency.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('payout') }, 'Switch a payout →'),
        h('button', { class: 'btn', onclick: () => go('multiples') }, 'Value Indian companies from their peers'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · Differences in P/E ratios across industries'),
      h('div', { class: 'grid g3' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '34.9'), h('div', { class: 'l' }, 'Nifty FMCG index P/E')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '21.3'), h('div', { class: 'l' }, 'Nifty 50 P/E: the whole market')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, '14.3'), h('div', { class: 'l' }, 'Nifty Bank index P/E'))),
      h('p', { class: 'muted', style: { marginTop: '10px' } }, 'Investors pay ₹35 for each rupee of FMCG earnings but only ₹14 for each rupee of bank earnings. Comparing a share\'s P/E with the whole market\'s would call almost every FMCG company expensive and almost every bank cheap. The session explains why multiples differ, and how to compare like with like.'),
      h('p', { class: 'faint', style: { fontSize: '.8rem' }, html: 'Source: <a href="https://www.nseindia.com/market-data/live-market-indices" target="_blank" rel="noopener">NSE live market indices</a>, close of 30 Nov 2026.' })));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · Summary of the session'),
      h('div', { class: 'pipe' },
        ...[['1', 'Payout changes', 'g<sub>t</sub> = retention<sub>t−1</sub> × ROE: growth changes a year later'],
        ['2', 'Value the share', 'PV of dividends + terminal value'],
        ['3', 'AIP + PVGO', 'Value = EPS<sub>0</sub> ÷ r + PVGO'],
        ['4', 'Relative valuation', 'Peer multiple × the target\'s EPS'],
        ['5', 'Market P/E trap', 'Compare within the industry'],
        ['6', 'Justified P/E', 'payout × (1 + g) ÷ (r − g)'],
        ['7', 'Drivers', 'Growth ↑, risk ↓, efficiency ↑ → higher P/E']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));
  }

  /* =========================================================== PAYOUT SWITCH */
  function payoutSim(st) {
    const po = t => (t <= st.n ? st.po1 : st.po2);
    const gH = (1 - st.po1) * st.roe, gL = (1 - st.po2) * st.roe;
    const rows = []; let E = st.E1;
    const T = st.n + 2;
    for (let t = 1; t <= T; t++) {
      if (t > 1) E = E * (1 + (1 - po(t - 1)) * st.roe);
      const g = t === 1 ? null : (1 - po(t - 1)) * st.roe;
      rows.push({ t, g, E, po: po(t), D: po(t) * E });
    }
    const ok = gL < st.r;
    let pvD = 0; for (let t = 1; t <= st.n; t++) pvD += rows[t - 1].D / Math.pow(1 + st.r, t);
    const Dn1 = rows[st.n].D, Pn = ok ? Dn1 / (st.r - gL) : NaN, pvTV = Pn / Math.pow(1 + st.r, st.n);
    const V = pvD + pvTV, E0 = st.E1 / (1 + gH), aip = E0 / st.r;
    const Vs = ok ? E0 * (1 + gL) * st.po2 / (st.r - gL) : NaN;
    return { rows, gH, gL, ok, pvD, Dn1, Pn, pvTV, V, E0, aip, pvgo: V - aip, Vs, pvgoS: Vs - aip };
  }

  function renderPayout(el) {
    const st = { E1: 10, roe: 0.15, po1: 0.40, n: 5, po2: 0.80, r: 0.11 };
    const ctl = h('div'), kpi = h('div'), warn = h('div'), tbl = h('div'), chart = h('div'), bar = h('div'), cmp = h('div'), formula = h('div');
    const PRE = [
      ['Class example (₹108.69)', { E1: 10, roe: 0.15, po1: 0.40, n: 5, po2: 0.80, r: 0.11 }],
      ['ROE below r', { E1: 10, roe: 0.09, po1: 0.40, n: 5, po2: 0.80, r: 0.11 }],
      ['Fast grower that matures', { E1: 10, roe: 0.25, po1: 0.20, n: 5, po2: 0.75, r: 0.13 }],
      ['Payout falls instead', { E1: 10, roe: 0.15, po1: 0.80, n: 3, po2: 0.60, r: 0.11 }]];
    function buildCtl() {
      ctl.innerHTML = '';
      ctl.append(slider('EPS next year, EPS<sub>1</sub> (₹)', 1, 50, 0.5, st.E1, v => '₹' + F.n(v, 1), v => { st.E1 = v; draw(); }),
        slider('ROE (constant)', 0.02, 0.40, 0.005, st.roe, v => P(v, 1), v => { st.roe = v; draw(); }),
        slider('Payout ratio, first stage', 0, 1, 0.01, st.po1, v => P(v, 0), v => { st.po1 = v; draw(); }),
        slider('Last year of the first payout', 1, 10, 1, st.n, v => 'year ' + v, v => { st.n = v; draw(); }),
        slider('New payout ratio (from the next year, forever)', 0, 1, 0.01, st.po2, v => P(v, 0), v => { st.po2 = v; draw(); }),
        slider('Cost of equity r', 0.05, 0.20, 0.005, st.r, v => P(v, 1), v => { st.r = v; draw(); }));
    }
    function draw() {
      const e = payoutSim(st), k = st.n + 1;
      warn.innerHTML = '';
      if (!e.ok) warn.append(h('div', { class: 'callout bad', html: `<b>The model breaks.</b> Stable growth (1 − ${P(st.po2, 0)}) × ${P(st.roe, 1)} = ${P(e.gL)} is not below r = ${P(st.r, 1)}, so D ÷ (r − g) has no finite value. Raise the new payout, lower the ROE or raise r.` }));
      else if (e.gL > RF) warn.append(h('div', { class: 'callout warn', html: `<b>Stable growth of ${P(e.gL)} is above R<sub>f</sub> (${P(RF)}).</b> This growth lasts forever, and no company can outgrow the economy forever. Raise the new payout ratio or lower the ROE so that stable growth stays below R<sub>f</sub>.` }));
      kpi.innerHTML = '';
      kpi.append(h('div', { class: 'statrow' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, P(e.gH)), h('div', { class: 'l', html: `EPS growth, years 2–${k}: ${P(1 - st.po1, 0)} × ${P(st.roe, 1)}` })),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, P(e.gL)), h('div', { class: 'l', html: `growth from year ${k + 1}: ${P(1 - st.po2, 0)} × ${P(st.roe, 1)}` })),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, e.ok ? '₹' + F.n(e.V, 2) : 'n.a.'), h('div', { class: 'l' }, 'value of one share today')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v', style: { color: e.ok && e.pvgo < 0 ? 'var(--bad)' : null } }, e.ok ? (e.pvgo < 0 ? '−₹' : '₹') + F.n(Math.abs(e.pvgo), 2) : 'n.a.'), h('div', { class: 'l' }, 'PVGO = value − EPS₀ ÷ r'))));
      tbl.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th>Year</th><th>EPS growth</th><th>EPS ₹</th><th>Payout</th><th>DPS ₹</th><th>PV of DPS ₹</th></tr>' +
        e.rows.map(x => `<tr class="${x.t === k ? 'hl' : ''}"><td>${x.t}</td><td>${x.g == null ? '–' : P(x.g, 2)}</td><td>${F.n(x.E, 2)}</td><td>${P(x.po, 0)}</td><td>${F.n(x.D, 2)}</td><td>${x.t <= st.n ? F.n(x.D / Math.pow(1 + st.r, x.t), 2) : '<span class="faint">in P<sub>' + st.n + '</sub></span>'}</td></tr>`).join('') + '</table></div>' +
        `<p class="faint" style="font-size:.8rem">Highlighted: year ${k}, the first year of the new payout. The dividend jumps, but EPS still grows at ${P(e.gH)} that year, because year ${k} earnings come from year ${st.n}'s retention. EPS growth changes from year ${k + 1}.</p>`;
      formula.innerHTML = e.ok ? `<div class="formula">PV of D<sub>1</sub> to D<sub>${st.n}</sub> = ₹${F.n(e.pvD, 2)}<br>Terminal value at year ${st.n}: P<sub>${st.n}</sub> = D<sub>${k}</sub> ÷ (r − g) = ${F.n(e.Dn1, 4)} ÷ (${P(st.r, 1)} − ${P(e.gL)}) = ₹${F.n(e.Pn, 2)}, worth ₹${F.n(e.pvTV, 2)} today<br>Value V<sub>0</sub> = ${F.n(e.pvD, 2)} + ${F.n(e.pvTV, 2)} = <b>₹${F.n(e.V, 2)}</b><br>EPS<sub>0</sub> = ${F.n(st.E1, 2)} ÷ ${F.n(1 + e.gH, 4)} = ₹${F.n(e.E0, 3)}; assets in place = EPS<sub>0</sub> ÷ r = ₹${F.n(e.aip, 2)}; PVGO = ₹${F.n(e.pvgo, 2)}</div>` : '';
      bar.innerHTML = '';
      if (e.ok) {
        const tot = Math.max(e.V, e.aip);
        bar.append(h('div', { class: 'sbar', style: { height: '30px' } },
          h('div', { style: { flexBasis: (Math.min(e.aip, e.V) / tot * 100) + '%', background: 'var(--s1)' } }, `Assets in place ₹${F.n(e.aip, 1)}`),
          e.pvgo > 0 ? h('div', { class: 'hatch', style: { flexBasis: (e.pvgo / tot * 100) + '%', background: 'var(--s2)' } }, e.pvgo / tot > 0.15 ? `PVGO ₹${F.n(e.pvgo, 1)}` : '') : null,
          e.pvgo < 0 ? h('div', { style: { flexBasis: (-e.pvgo / tot * 100) + '%', background: 'var(--bad)', opacity: .75 } }, -e.pvgo / tot > 0.15 ? `−₹${F.n(-e.pvgo, 1)}` : '') : null));
      }
      cmp.innerHTML = '';
      if (e.ok) {
        const better = e.V > e.Vs + 0.005, same = Math.abs(e.V - e.Vs) <= 0.005;
        const why = same ? 'The two payouts give the same value.' :
          st.roe > st.r ? `ROE (${P(st.roe, 1)}) is above r (${P(st.r, 1)}): every rupee kept back earns more than shareholders require, so the plan that keeps back more ${st.po1 < st.po2 ? 'for the first years (the plan above)' : '(switching to the new, lower payout at once)'} is worth more.` :
            st.roe < st.r ? `ROE (${P(st.roe, 1)}) is below r (${P(st.r, 1)}): every rupee kept back earns less than shareholders require, so keeping back more destroys value and paying out more is better.` : 'ROE equals r: keeping back earnings neither creates nor destroys value.';
        cmp.append(h('div', { class: 'callout' + (same ? '' : better ? ' good' : ' warn'), html: `<b>If the company switched to the ${P(st.po2, 0)} payout today</b> (growth ${P(e.gL)} from today): V = EPS<sub>0</sub> × (1 + g) × payout ÷ (r − g) = ${F.n(e.E0, 3)} × ${F.n(1 + e.gL, 4)} × ${F.n(st.po2, 2)} ÷ ${F.n(st.r - e.gL, 4)} = <b>₹${F.n(e.Vs, 2)}</b>, PVGO ₹${F.n(e.pvgoS, 2)}. The plan above is worth <b>₹${F.n(e.V, 2)}</b>. ${why}` }));
      }
      const yrs = e.rows;
      lineChart(chart, { width: 560, height: 240, aria: 'EPS and DPS by year', x: { min: 1, max: yrs.length, fmt: v => 'Y' + v }, y: { min: 0, max: Math.max(...yrs.map(x => x.E)) * 1.15, fmt: v => '₹' + F.n(v, 0) },
        series: [{ name: 'EPS', color: 'var(--s1)', data: yrs.map(x => [x.t, x.E]) }, { name: 'DPS', color: 'var(--s3)', width: 3, data: yrs.map(x => [x.t, x.D]) }],
        marks: [{ x: k, label: 'new payout' }],
        tipFmt: xv => { const x = e.rows[xv - 1]; return x ? `<b>Year ${xv}</b><br>EPS ₹${F.n(x.E, 2)} · DPS ₹${F.n(x.D, 2)}<br>payout ${P(x.po, 0)}` : ''; } });
    }
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Payout switch: valuation under a change in the payout ratio'),
      h('p', { class: 'lede', html: 'A company pays out one share of its earnings for some years, then switches to a new payout ratio forever. Watch when growth and dividends change, what the share is worth, and how much of that is PVGO. Then compare with switching today.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Try:'), ...PRE.map(([t, v]) => h('button', { class: 'btn small', onclick: () => { Object.assign(st, v); buildCtl(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' },
      h('div', { class: 'card' }, ctl, h('p', { class: 'faint', style: { fontSize: '.8rem' } }, 'The company raises no new capital, so growth = retention × ROE. Year 0 is assumed to have the first-stage payout.')),
      h('div', null,
        h('div', { class: 'card' }, kpi, warn, h('h4', null, 'Value = assets in place + PVGO'), bar, formula, cmp),
        h('div', { class: 'card' }, h('h3', null, 'Year by year'), tbl, chart))));
    draw();
  }

  /* =========================================================== RELATIVE VALUATION (real data) */
  function renderMultiples(el) {
    const host = h('div'); el.append(host);
    if (window.S13_REAL) window.S13_REAL(host); else host.append(h('div', { class: 'card' }, 'Company data is loading…'));
  }

  /* =========================================================== JUSTIFIED P/E */
  const jpe = (po, g, r) => po * (1 + g) / (r - g);
  function renderJustified(el) {
    const st = { po: 0.313, g: 0.0818, rmode: 'direct', r: 0.0976, rf: 0.0534, beta: 0.83, mrp: 0.0532, eps: 1.837, price: 56.94 };
    const ctl = h('div'), kpi = h('div'), warn = h('div'), formula = h('div'), verdict = h('div');
    const PRE = [
      ['Class: slide 197 (justified 21.4)', { po: 0.313, g: 0.0818, rmode: 'direct', r: 0.0976, eps: 1.837, price: 56.94 }],
      ['Class: slide 198, g = 8%', { po: 0.25, g: 0.08, rmode: 'direct', r: 0.15, eps: 16, price: 50 }],
      ['Class: slide 198, g = 4%', { po: 0.25, g: 0.04, rmode: 'direct', r: 0.15, eps: 16, price: 50 }],
      ['CAPM: R_f 7.34%, β 1, MRP 6.92%', { po: 0.60, g: 0.06, rmode: 'capm', rf: 0.0734, beta: 1.0, mrp: 0.0692, eps: 20, price: 300 }]];
    const num = (label, key, step) => {
      const inp = h('input', { type: 'number', step: step || 'any', value: st[key], 'aria-label': label, style: { width: '100%' } });
      inp.addEventListener('input', () => { const v = parseNum(inp.value); if (isFinite(v) && v > 0) { st[key] = v; draw(); } });
      return h('div', { class: 'ctl' }, h('label', null, h('span', { html: label })), inp);
    };
    const rOf = () => st.rmode === 'capm' ? st.rf + st.beta * st.mrp : st.r;
    function buildCtl() {
      ctl.innerHTML = '';
      ctl.append(h('h3', null, 'Inputs'),
        slider('Payout ratio', 0.05, 1, 0.001, st.po, v => P(v, 1), v => { st.po = v; draw(); }),
        slider('Stable growth g (forever)', 0, 0.12, 0.0001, st.g, v => P(v, 2), v => { st.g = v; draw(); }),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Cost of equity')), seg([{ v: 'direct', t: 'Enter r' }, { v: 'capm', t: 'From CAPM' }], st.rmode, v => { st.rmode = v; buildCtl(); draw(); })));
      if (st.rmode === 'direct') ctl.append(slider('Cost of equity r', 0.04, 0.20, 0.0001, st.r, v => P(v, 2), v => { st.r = v; draw(); }));
      else ctl.append(slider('Risk-free rate R<sub>f</sub>', 0.02, 0.10, 0.0001, st.rf, v => P(v, 2), v => { st.rf = v; draw(); }),
        slider('Beta β', 0.3, 2, 0.01, st.beta, v => F.n(v, 2), v => { st.beta = v; draw(); }),
        slider('Market risk premium', 0.03, 0.10, 0.0001, st.mrp, v => P(v, 2), v => { st.mrp = v; draw(); }));
      ctl.append(num('EPS<sub>0</sub>, the year just ended (₹)', 'eps'), num('Share price today (₹)', 'price'));
    }
    function draw() {
      const r = rOf(), ok = st.g < r - 1e-9;
      const J = ok ? jpe(st.po, st.g, r) : NaN, Jf = ok ? st.po / (r - st.g) : NaN, V = J * st.eps, A = st.price / st.eps;
      const ig = (A * r - st.po) / (A + st.po);
      warn.innerHTML = '';
      if (!ok) warn.append(h('div', { class: 'callout bad', html: `<b>g must be below r.</b> With g = ${P(st.g)} and r = ${P(r)}, r − g is not positive and the formula has no meaning.` }));
      else if (st.g > RF) warn.append(h('div', { class: 'callout warn', html: `<b>Stable growth of ${P(st.g)} is above R<sub>f</sub> (${P(RF)} in India today).</b> The justified P/E assumes this growth lasts forever, which is only reasonable if it stays below the growth of the economy.${Math.abs(st.g - 0.0818) < 1e-6 ? ` (Slide 197 tells you to assume its 8.18% can be sustained forever. With its R<sub>f</sub> of 5.34%, that is a strong assumption, made to keep the example simple.)` : ''}` }));
      kpi.innerHTML = '';
      kpi.append(h('div', { class: 'statrow' },
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, P(r)), h('div', { class: 'l' }, st.rmode === 'capm' ? `r = ${P(st.rf)} + ${F.n(st.beta, 2)} × ${P(st.mrp)}` : 'cost of equity r')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, ok ? F.n(J, 2) + '×' : 'n.a.'), h('div', { class: 'l' }, 'justified P/E (on EPS₀)')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, ok ? F.n(Jf, 2) + '×' : 'n.a.'), h('div', { class: 'l' }, 'justified forward P/E (on EPS₁)')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, F.n(A, 2) + '×'), h('div', { class: 'l' }, 'actual P/E = price ÷ EPS₀')),
        h('div', { class: 'statbox stat' }, h('div', { class: 'v' }, ok ? '₹' + F.n(V, 2) : 'n.a.'), h('div', { class: 'l' }, 'value = justified P/E × EPS₀'))));
      formula.innerHTML = ok ? `<div class="formula">Justified P/E = payout × (1 + g) ÷ (r − g) = ${F.n(st.po, 3)} × ${F.n(1 + st.g, 4)} ÷ (${P(r)} − ${P(st.g)}) = ${F.n(st.po * (1 + st.g), 4)} ÷ ${F.n(r - st.g, 4)} = <b>${F.n(J, 2)}</b><br>DPS<sub>0</sub> = payout × EPS<sub>0</sub> = ₹${F.n(st.po * st.eps, 3)}; value = ${F.n(J, 2)} × ${F.n(st.eps, 3)} = <b>₹${F.n(V, 2)}</b> (the same as DPS<sub>1</sub> ÷ (r − g))</div>` : '';
      verdict.innerHTML = '';
      if (ok) {
        const gap = A / J - 1, fair = Math.abs(gap) < 0.02;
        verdict.append(h('div', { class: 'callout' + (fair ? ' good' : gap > 0 ? ' bad' : ' good'), html: fair ? `<b>Fairly valued.</b> The actual P/E (${F.n(A, 2)}) is within 2% of the justified P/E (${F.n(J, 2)}).` :
          gap > 0 ? `<b>Looks overvalued.</b> The market pays ${F.n(A, 2)} times earnings, ${P(gap, 0)} more than the ${F.n(J, 2)} these fundamentals justify: the price ₹${F.n(st.price, 2)} is above the value ₹${F.n(V, 2)}.` :
            `<b>Looks undervalued.</b> The market pays only ${F.n(A, 2)} times earnings, ${P(-gap, 0)} less than the ${F.n(J, 2)} these fundamentals justify: the price ₹${F.n(st.price, 2)} is below the value ₹${F.n(V, 2)}. Buy, if you trust the inputs.` }),
        h('p', { class: 'muted', html: `<b>Growth implied by the price.</b> Setting payout × (1 + g) ÷ (r − g) equal to the actual P/E gives g = (P/E × r − payout) ÷ (P/E + payout) = (${F.n(A, 4)} × ${F.n(r, 4)} − ${F.n(st.po, 3)}) ÷ (${F.n(A, 4)} + ${F.n(st.po, 3)}) = <b>${P(ig)}</b>. ` +
          (ig > RF ? `That is above R<sub>f</sub> (${P(RF)}): no company can grow that fast forever, so the price only makes sense if the market expects a period of high growth first.` : ig < 0 ? 'Negative: the price assumes the dividend will shrink every year.' : `That is below R<sub>f</sub> (${P(RF)}), a growth rate that can last.`) }));
      }
      drawChart(r);
    }
    // chart: justified P/E against g for three costs of equity (payout fixed)
    const chart = h('div'), chartNote = h('div');
    function drawChart(r) {
      const rs = [r - 0.02, r, r + 0.02].filter(x => x > 0.015);
      const gmax = Math.min(0.12, rs[rs.length - 1] - 0.012);
      if (gmax <= 0) { chart.innerHTML = ''; chartNote.innerHTML = ''; return; }
      const series = rs.map((rr, i) => { const d = []; for (let g = 0; g <= Math.min(gmax, rr - 0.012) + 1e-9; g += 0.001) d.push([+g.toFixed(4), jpe(st.po, g, rr)]); return { name: 'r = ' + P(rr, 1), color: ['var(--s3)', 'var(--s1)', 'var(--s2)'][i], width: i === 1 ? 3 : 2, data: d }; });
      const ymax = Math.min(80, Math.max(...series.map(x => Math.max(...x.data.map(d => d[1]))))) * 1.05;
      lineChart(chart, { width: 720, height: 280, aria: 'Justified P/E against growth for three costs of equity', x: { min: 0, max: gmax, fmt: v => P(v, 0), label: 'Stable growth g' }, y: { min: 0, max: ymax, fmt: v => F.n(v, 0) + '×' },
        series, marks: st.g <= gmax ? [{ x: st.g, label: 'your g' }] : [],
        tipFmt: x => `<b>g = ${P(x, 1)}</b><br>` + rs.map(rr => `r ${P(rr, 1)}: P/E ${x < rr ? F.n(jpe(st.po, x, rr), 2) : 'n.a.'}`).join('<br>') });
      chartNote.innerHTML = `<p class="muted">Payout held at ${P(st.po, 1)}. Read across: higher growth → higher P/E (<b>growth</b> driver). Read down: a higher cost of equity → lower P/E at every growth rate (<b>risk</b> driver). The lines rise steeply as g gets close to r.</p>`;
    }
    buildCtl();
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'The justified P/E and its fundamental drivers'),
      h('p', { class: 'lede', html: 'Divide the stable growth model by EPS<sub>0</sub> and you get the P/E a company <i>should</i> trade at, given its payout, growth and risk. Compare it with the P/E the market actually pays.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Try:'), ...PRE.map(([t, v]) => h('button', { class: 'btn small', onclick: () => { Object.assign(st, v); buildCtl(); draw(); } }, t)))));
    el.append(h('div', { class: 'grid side' }, h('div', { class: 'card' }, ctl),
      h('div', null, h('div', { class: 'card' }, kpi, warn, formula, verdict), h('div', { class: 'card' }, h('h3', null, 'Drivers 1 and 2: growth and risk'), chart, chartNote))));
    draw();

    // efficiency: two firms, same g and r, different ROE
    const ef = { g: 0.06, r: 0.12, roeA: 0.24, roeB: 0.12 };
    const efOut = h('div');
    const drawEf = () => {
      const pa = 1 - ef.g / ef.roeA, pb = 1 - ef.g / ef.roeB, ok = ef.g < ef.r;
      const row = (n, roe, po) => `<tr><td style="text-align:left">${n}</td><td>${P(roe, 1)}</td><td>${P(ef.g / roe, 1)}</td><td>${po >= 0 ? P(po, 1) : 'below 0'}</td><td>${ok && po >= 0 ? F.n(jpe(po, ef.g, ef.r), 2) + '×' : 'n.a.'}</td></tr>`;
      efOut.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Firm</th><th>ROE</th><th>Retention needed = g ÷ ROE</th><th>Payout</th><th>Justified P/E</th></tr>' + row('Firm A', ef.roeA, pa) + row('Firm B', ef.roeB, pb) + '</table></div>' +
        `<p class="muted">Both firms grow at ${P(ef.g, 1)} and have the same risk (r = ${P(ef.r, 1)}). Firm A earns a higher ROE, so it needs to keep back only ${P(ef.g / ef.roeA, 1)} of its earnings to grow at ${P(ef.g, 1)}, and can pay out the rest. Same growth, same risk, bigger dividends: a higher P/E. This is the <b>efficiency</b> driver.</p>` +
        (ef.g / ef.roeB > 1 || ef.g / ef.roeA > 1 ? '<p class="callout warn">A firm cannot keep back more than 100% of its earnings: with this ROE it cannot reach this growth without new capital.</p>' : '');
    };
    el.append(h('div', { class: 'card' }, h('h3', null, 'Driver 3: efficiency (how much must be reinvested to grow)'),
      h('div', { class: 'grid g2' },
        slider('Growth g (both firms)', 0.01, 0.10, 0.005, ef.g, v => P(v, 1), v => { ef.g = v; drawEf(); }),
        slider('Cost of equity r (both firms)', 0.08, 0.18, 0.005, ef.r, v => P(v, 1), v => { ef.r = v; drawEf(); }),
        slider('Firm A ROE', 0.06, 0.40, 0.01, ef.roeA, v => P(v, 0), v => { ef.roeA = v; drawEf(); }),
        slider('Firm B ROE', 0.06, 0.40, 0.01, ef.roeB, v => P(v, 0), v => { ef.roeB = v; drawEf(); })),
      efOut));
    drawEf();

    // thumb rule
    const base = { rf: 0.08, beta: 1, mrp: 0.07, po: 0.6, g: 0.06 };
    const sc = [['Ten years ago', base, ''],
      ['Interest rates fall: R<sub>f</sub> 8% → 7%', Object.assign({}, base, { rf: 0.07 }), 'lower r'],
      ['Investors see less risk: risk premium 7% → 6%', Object.assign({}, base, { mrp: 0.06 }), 'lower r'],
      ['Investors expect more growth: g 6% → 7%', Object.assign({}, base, { g: 0.07 }), 'higher g'],
      ['Past heavy investment: payout 60% → 70%', Object.assign({}, base, { po: 0.70 }), 'higher payout'],
      ['All four together', { rf: 0.07, beta: 1, mrp: 0.06, po: 0.70, g: 0.07 }, '']];
    const pe0 = jpe(base.po, base.g, base.rf + base.beta * base.mrp);
    el.append(h('div', { class: 'card' }, h('h3', null, 'The thumb rule: comparing a P/E with its 10-year average'),
      h('p', { class: 'muted' }, 'Not necessarily. Each change below is one of the reasons from class, applied to the same company (β = 1). Every one raises the justified P/E without the share becoming expensive.'),
      h('div', { class: 'tblwrap', html: '<table class="tbl"><tr><th style="text-align:left">Situation</th><th>r</th><th>g</th><th>Payout</th><th>Justified P/E</th><th>Change</th></tr>' +
        sc.map(([n, x]) => { const r = x.rf + x.beta * x.mrp, pe = jpe(x.po, x.g, r); return `<tr><td style="text-align:left">${n}</td><td>${P(r, 1)}</td><td>${P(x.g, 1)}</td><td>${P(x.po, 0)}</td><td>${F.n(pe, 2)}×</td><td>${x === base ? '–' : '+' + P(pe / pe0 - 1, 0)}</td></tr>`; }).join('') + '</table>' }),
      h('p', { class: 'muted' }, 'So before calling a share expensive because its P/E is above its own history, check whether interest rates, risk or growth expectations have changed. Case 5 in Concept application practice works through this.')));
  }

  /* =========================================================== CONCEPTS */
  const QUIZ = [
    { q: 'A company pays out 30% of its earnings in years 1–4 and 70% from year 5 onward. Its ROE is 20% and it raises no new capital. What is its EPS growth in year 5?', opts: ['6%', '14%', '20%', '8%'], a: 1,
      why: 'Growth in year t = retention in year t − 1 × ROE. Year 5 earnings are earned on the book equity built up with year 4\'s retention of 70%, so g<sub>5</sub> = 0.70 × 20% = 14%. Growth falls to 0.30 × 20% = 6% only from year 6.',
      whyWrong: { 0: '6% (= 30% retention × 20%) is the growth from year 6, the year after the payout change.', 2: '20% would need the company to keep back all its earnings.', 3: '8% (= the 40-point rise in the payout × 20%) uses the change in the payout. Growth uses the level of the retention ratio in the year before.' } },
    { q: 'In the year a company raises its payout ratio, what happens?', opts: ['The dividend jumps that year; EPS growth changes from the next year', 'EPS growth changes that year; the dividend changes the next year', 'Both change only the next year', 'Nothing changes, because ROE is the same'], a: 0,
      why: 'DPS = payout × EPS, so the higher payout raises the dividend at once. But that year\'s EPS was earned on equity built with last year\'s retention, so EPS growth changes only from the following year.',
      whyWrong: { 1: 'This has the timing backwards: the dividend reacts at once, EPS growth a year later.', 2: 'The dividend responds in the same year, because it is payout × that year\'s EPS.', 3: 'A constant ROE does not mean constant growth: growth also depends on the retention ratio.' } },
    { q: 'In the class example (ROE 15%, r 11%), keeping a 40% payout for five years gives a value of ₹108.69, while moving to an 80% payout today gives ₹94.50. Why is the low-payout plan worth more?', opts: ['Because it pays higher dividends in the first five years', 'Because the money kept back earns 15%, more than the 11% shareholders require', 'Because growth always adds value', 'Because r is lower in the first five years'], a: 1,
      why: 'Every rupee reinvested earns the ROE of 15%; shareholders only require 11%. Reinvesting at more than r creates value, so keeping back more for longer raises PVGO (₹25.29 against ₹11.09).',
      whyWrong: { 0: 'It pays lower dividends early (40% against 80%). Its value comes from faster growth later.', 2: 'Growth adds value only when the money reinvested earns more than r. With ROE below r, growth destroys value.', 3: 'r is 11% throughout.' } },
    { q: 'A company earns an ROE of 9%. Its shareholders require r = 12%. Management plans to cut the payout from 80% to 40% to grow faster. What happens to the share\'s value?', opts: ['It rises, because growth rises from 1.8% to 5.4%', 'It falls, because the extra money kept back earns only 9% while shareholders require 12%', 'It stays the same, because growth does not affect value', 'It rises, because the company keeps more cash'], a: 1,
      why: 'Growth does rise, but it is bought by reinvesting at an ROE below the cost of equity. Each rupee kept back is worth less than a rupee in shareholders\' hands, so the value falls and PVGO becomes more negative. Try "ROE below r" in the Payout switch tab.',
      whyWrong: { 0: 'Higher growth bought with returns below r lowers value.', 2: 'Growth does affect value: it adds value when ROE > r and destroys it when ROE < r.', 3: 'Cash kept back is only worth what it earns. At 9% against a 12% requirement, it loses value.' } },
    { q: 'A share is worth ₹100: assets in place −₹20 and PVGO ₹120. Which company is it most likely to be?', opts: ['A mature company', 'A start-up that is losing money today but has large growth opportunities', 'A declining fossil-fuel company', 'A company with no growth opportunities'], a: 1,
      why: 'Assets in place = EPS<sub>0</sub> ÷ r is negative only if today\'s EPS is negative: the company is making losses. The whole value comes from the future: the class example of a cash-burning start-up.',
      whyWrong: { 0: 'A mature company gets most of its value from assets in place (for example ₹80 + ₹20).', 2: 'A declining company has positive assets in place and negative PVGO (for example ₹120 − ₹20).', 3: 'A company with no growth opportunities has PVGO of zero.' } },
    { q: 'In September 2020 Exxon Mobil had lost about 60% of its value in seven years, and analysts expected a loss in 2020 against a $46 billion profit in 2008. In the value = EPS<sub>0</sub> ÷ r + PVGO split, a company like this has:', opts: ['A large positive PVGO', 'A negative PVGO: the market expects its earnings to shrink, so its price is below EPS<sub>0</sub> ÷ r', 'Negative assets in place', 'PVGO exactly zero'], a: 1,
      why: 'When investors expect earnings to fall (here, from falling demand for oil and gas), the share is worth less than today\'s earnings forever. Price below EPS<sub>0</sub> ÷ r means negative PVGO: the class\'s "declining company" (₹120 − ₹20).',
      whyWrong: { 0: 'A large positive PVGO means the market expects profitable growth, the opposite of this story.', 2: 'Assets in place are negative only when current EPS is negative. Exxon\'s 2019 EPS was positive.', 3: 'PVGO of zero means earnings are expected to stay flat, not to shrink.' } },
    { q: 'Five comparable firms have P/Es of 18, 20, 22, 24 and 70. The firm with 70 had a one-time loss that cut its earnings. Your target\'s EPS is ₹15. What value does the median P/E give?', opts: ['₹462', '₹330', '₹300', '₹1,050'], a: 1,
      why: 'Sorted: 18, 20, 22, 24, 70. The median is the middle one, 22, so value = 22 × 15 = ₹330. The median ignores the distorted 70.',
      whyWrong: { 0: '₹462 = 30.8 × 15 uses the average, which the one-off 70 pulls up.', 2: '₹300 = 20 × 15 uses the second value, not the middle one.', 3: '₹1,050 = 70 × 15 uses the distorted outlier.' } },
    { q: 'A share trades at ₹300. EPS for the year just ended was ₹12, and EPS is expected to grow 10% next year. What is its forward P/E?', opts: ['25.0', '22.7', '27.5', '2.5'], a: 1,
      why: 'Forward P/E = P<sub>0</sub> ÷ EPS<sub>1</sub>. EPS<sub>1</sub> = 12 × 1.10 = 13.2, so 300 ÷ 13.2 = 22.7.',
      whyWrong: { 0: '25.0 = 300 ÷ 12 is the trailing P/E, on EPS<sub>0</sub>.', 2: '27.5 = 25 × 1.10 multiplies by growth instead of dividing.', 3: '2.5 has no meaning here.' } },
    { q: 'The Nifty 50 trades at a P/E of 21.3. A bank trades at a P/E of 15 and an FMCG company at 45. What can you conclude?', opts: ['The bank is undervalued and the FMCG company is overvalued', 'Nothing yet: P/Es differ by industry, so each should be compared with its own peers (and their fundamentals)', 'Both are overvalued', 'The FMCG company is better because its P/E is higher'], a: 1,
      why: 'FMCG companies trade at higher P/Es than banks (Nifty FMCG 34.85, Nifty Bank 14.32 on 30 Nov 2026), because their growth, risk and ROE differ. Comparing either with the whole-market P/E is the naive rule from class. Compare within the industry, and then check the fundamentals.',
      whyWrong: { 0: 'That is the naive market-P/E rule the class showed does not work.', 2: 'The bank\'s P/E is below the market\'s, and no comparison here shows either is overvalued.', 3: 'A higher P/E means investors pay more per rupee of earnings, not that the company is better.' } },
    { q: 'A stable company pays out 50% of its earnings, grows at 5% forever and has r = 12%. What is its justified P/E (on EPS<sub>0</sub>)?', opts: ['7.50', '7.14', '4.17', '15.00'], a: 0,
      why: 'Justified P/E = payout × (1 + g) ÷ (r − g) = 0.50 × 1.05 ÷ 0.07 = 7.50.',
      whyWrong: { 1: '7.14 = 0.50 ÷ 0.07 is the justified <b>forward</b> P/E, on EPS<sub>1</sub>.', 2: '4.17 = 0.50 ÷ 0.12 ignores growth.', 3: '15.00 = 1.05 ÷ 0.07 forgets that only half the earnings are paid out.' } },
    { q: 'Firms X and Y both grow at 6% and have r = 11%. X earns an ROE of 20%, Y an ROE of 10%. Which has the higher justified P/E?', opts: ['Y, because it reinvests more', 'X: it needs to keep back only 30% to grow at 6% (payout 70%), while Y must keep back 60% (payout 40%)', 'They are equal, because growth and risk are equal', 'Y, because a lower ROE means lower risk'], a: 1,
      why: 'Retention needed = g ÷ ROE: 6% ÷ 20% = 30% for X, 6% ÷ 10% = 60% for Y. X pays out 70% and Y only 40%, so X\'s justified P/E is 0.70 × 1.06 ÷ 0.05 = 14.8 against Y\'s 0.40 × 1.06 ÷ 0.05 = 8.5. This is the efficiency driver.',
      whyWrong: { 0: 'Reinvesting more to get the same growth is a cost, not a benefit: it leaves less to pay out.', 2: 'Growth and risk are equal, but efficiency is not: X pays out more for the same growth.', 3: 'ROE is not a measure of risk; risk is in r, which is the same for both.' } },
    { q: 'A company\'s P/E is 30 today against its 10-year average of 20. Which of these would <b>not</b> explain a higher P/E?', opts: ['Interest rates are lower than in the past', 'Investors now see the company as less risky', 'Investors expect faster growth than before', 'Investors now require a higher return on its shares'], a: 3,
      why: 'A higher required return (higher r) <b>lowers</b> the justified P/E. The other three are the class\'s reasons a high P/E can be justified: lower rates and a lower risk premium lower r; higher expected growth raises g.',
      whyWrong: { 0: 'Lower interest rates lower r and raise the P/E, so this can explain it.', 1: 'Less risk means a lower risk premium and a lower r, which raises the P/E.', 2: 'Higher expected growth raises the P/E.' } },
    { q: 'A share trades at a P/E of 25 (on EPS<sub>0</sub>) and its cost of equity is 10%. What share of its price is PVGO?', opts: ['40%', '60%', '25%', '10%'], a: 1,
      why: 'Price = EPS<sub>0</sub> ÷ r + PVGO, so P/E = 1 ÷ r + PVGO ÷ EPS<sub>0</sub>. Assets in place are worth 1 ÷ 0.10 = 10 times earnings, which is 10 ÷ 25 = 40% of the price. The other 60% is PVGO.',
      whyWrong: { 0: '40% is the share of assets in place, not of PVGO.', 2: '25 is the P/E, not a percentage of the price.', 3: '10% is the cost of equity.' } },
    { q: 'Leading Indian FMCG companies trade at P/Es of 45 to 60 (30 Nov 2026). A student puts reasonable inputs into the single-stage justified P/E formula, with stable growth below R<sub>f</sub>, and gets about 15 for such a company. What is the best conclusion?', opts: ['The company is certainly overvalued three or four times over', 'The single-stage formula assumes stable growth from today; the market expects years of high growth first, which it cannot capture. Use peers or a multi-stage model instead', 'The formula is wrong', 'The student should raise stable growth above r'], a: 1,
      why: 'A single-stage justified P/E assumes the company is already in stable growth (below R<sub>f</sub>). Real companies like these are expected to grow fast for many years first, which shows up as a large PVGO. That is why this lab values real companies only from their peers.',
      whyWrong: { 0: 'The gap tells you the market expects much more than stable growth, not that the share is four times too expensive.', 2: 'The formula is right for a company in stable growth; it is the wrong tool for one that is not.', 3: 'Growth at or above r makes the formula meaningless.' } }
  ];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s13-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each formula.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's13-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S13_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter percentages as numbers (12.34 for 12.34%), rupee amounts without the ₹ sign, and multiples as plain numbers (12.5 for 12.5×). Answers within ±0.10 percentage points, or ±1% for rupee amounts and multiples, count as correct (a few parts allow a little more), so rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S13 = { mount, TABS, go, openCase };
})();
