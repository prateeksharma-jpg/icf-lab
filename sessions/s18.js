/* Session 18: credit policy decisions (slides 251–265). UI module.
   Class conventions: benefits and costs at the end of the year (t=1); receivables and discounts on gross sales;
   cost of receivables = receivables × r; 360-day year; NPV of a permanent change = (benefit − cost) ÷ r. */
(function () {
  'use strict';
  const { $, $$, h, F, Store, lineChart, problem, mcq, slider, seg, parseNum } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const SN = 18;
  const sgn = (x, d = 0) => (x < -1e-9 ? '−' : '') + F.big(Math.abs(x), d);
  const rs = (x, d = 0) => (x < -1e-9 ? '−₹' : '₹') + F.big(Math.abs(x), d);
  const skipCost = (d, gap) => Math.pow(1 + d / (1 - d), 365 / gap) - 1;
  const numIn = (val, on, redraw, w) => { const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { width: w || '84px' } }); i.addEventListener('input', () => { const v = parseNum(i.value); if (isFinite(v)) { on(v); redraw(); } }); return i; };

  const TABS = [
    { id: 'start', t: 'Start here' },
    { id: 'evaluator', t: 'Credit policy evaluator' },
    { id: 'compare', t: 'Margin, cost of capital & credit' },
    { id: 'terms', t: 'Credit terms: break-even analysis' },
    { id: 'real', t: 'Real-world receivables' },
    { id: 'concepts', t: 'Concept checks' },
    { id: 'cases', t: 'Concept application practice' }];

  function mount(root, tabbar, want) {
    TABS.forEach(tb => {
      tabbar.append(h('button', { class: 'tab', 'data-tab': tb.id, onclick: () => go(tb.id) }, tb.t));
      root.append(h('section', { class: 'panel', id: 'panel-' + tb.id }));
    });
    renderStart($('#panel-start'));
    renderEvaluator($('#panel-evaluator'));
    renderCompare($('#panel-compare'));
    renderTerms($('#panel-terms'));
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
    const NOTES = window.S18_NOTES || {};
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
      h('div', { class: 'kicker' }, 'Session 18 · Credit policy decisions'),
      h('h1', null, 'Credit policy: credit periods, cash discounts, defaults and collection'),
      h('p', { class: 'lede', html: 'A firm that sells on credit must decide how long to let customers take, whether to offer a discount for early payment, which customers to sell to, and how hard to chase late payers. Every such choice is a trade-off. The session measures it in one way: list the <b>incremental benefits and costs</b> of moving from the old policy to the new one, all at the <b>end of the year (t=1)</b>. If benefit − cost is positive, the new policy adds value. Four items do almost all the work: the <b>profit</b> on sales gained or lost, the <b>cost of capital</b> tied up in receivables, <b>bad debts</b>, and <b>discounts</b> given.' }),
      h('div', { class: 'row', style: { marginTop: '10px' } },
        h('button', { class: 'btn primary', onclick: () => go('evaluator') }, 'Credit policy evaluator →'),
        h('button', { class: 'btn', onclick: () => go('compare') }, 'One policy, two firms'),
        h('button', { class: 'btn', onclick: () => go('terms') }, 'Break-even credit terms'),
        h('button', { class: 'btn', onclick: () => go('cases') }, 'Concept application practice'))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '1 · Key results from the class examples (Udaipur Cottons)'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th style="text-align:left">Example</th><th style="text-align:left">Change</th><th>Benefit − cost at t=1</th></tr>
        ${[['1 (slide 259)', 'Offer 1/10 net 60; 60% take the discount', '+₹23,400'],
          ['2 (slide 260)', 'Credit 1 → 2 months; only new customers take 2 months', '+₹85,000'],
          ['3 (slide 261)', 'Credit 1 → 2 months; all customers take 2 months', '+₹40,000'],
          ['4 (slide 262)', '1/10 net 30 → 2/10 net 30; sales +0.5 mn', '−₹9,611.11'],
          ['5 (slide 263)', 'Credit 1 → 2 months; new customers default 12%', '+₹13,000'],
          ['6 (slide 264)', 'Credit 2 → 3 months; new customers default 15%', '−₹6,250'],
          ['7 (slide 265)', 'Stronger collection effort costing ₹1,00,000', '+₹17,000']].map(r => `<tr><td style="text-align:left">${r[0]}</td><td style="text-align:left">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>` }),
      h('p', { class: 'muted', html: 'Every example is a preset in the <b>Credit policy evaluator</b>, with its full working.' })));

    el.append(h('div', { class: 'card' },
      h('h2', null, '2 · Summary of the session'),
      h('div', { class: 'pipe' },
        ...[['1', 'Old and new policy', 'A going concern changes its policy at t=0'],
        ['2', 'Benefit − cost at t=1', 'Positive ⇒ adopt; NPV = (B − C) ÷ r'],
        ['3', 'Profit on sales', 'Extra (or lost) sales × margin'],
        ['4', 'Receivables', 'Sales × days ÷ 360, on gross sales; cost = × r'],
        ['5', 'Bad debts', 'Default rate × the sales concerned'],
        ['6', 'Discounts', 'Discount × share taking it × sales'],
        ['7', 'Collection effort', 'Its yearly cost against faster payment and fewer defaults'],
        ['8', 'Margin and cost of capital', 'The same policy can pay for one firm and not another'],
        ['9', 'Break-even terms', 'Longest credit, highest default, right discount']].map(([n, a, b]) => h('div', { class: 'pnode' }, h('div', { class: 'n' }, 'Step ' + n), h('div', { class: 'v' }, a), h('div', { class: 'd', html: b }))))));

    el.append(h('div', { class: 'card' },
      h('h2', null, '3 · Benefits and costs of each kind of change (class notes)'),
      h('div', { class: 'tblwrap', html: `<table class="tbl"><tr><th style="text-align:left">Change</th><th style="text-align:left">Benefits at t=1</th><th style="text-align:left">Costs at t=1</th></tr>
        <tr><td style="text-align:left">Relax credit (net 30 → net 60), slide 254</td><td style="text-align:left">Profit on new sales</td><td style="text-align:left">More capital tied up in receivables; more defaults from less creditworthy customers</td></tr>
        <tr><td style="text-align:left">Tighten credit (net 60 → net 30), slide 255</td><td style="text-align:left">Money received sooner; fewer defaults</td><td style="text-align:left">Profit lost on sales that leave</td></tr>
        <tr><td style="text-align:left">Collections department, slide 256</td><td style="text-align:left">Faster payment; fewer bad debts</td><td style="text-align:left">Cost of running the department</td></tr>
        <tr><td style="text-align:left">Better credit checks, slide 257</td><td style="text-align:left">Fewer bad debts; lower receivables</td><td style="text-align:left">Lower sales; cost of the checks</td></tr>
        <tr><td style="text-align:left">Cash discount (net 30 → 2/10 net 30), slide 258</td><td style="text-align:left">More sales; lower receivables as customers pay early</td><td style="text-align:left">Revenue given up as discounts</td></tr></table>` })));

    el.append(h('div', { class: 'card' },
      h('h2', null, '4 · The customer\'s side of a discount (slide 251)'),
      h('p', { html: 'Session 17 showed that a customer who skips "2/20 net 60" pays an effective <b>20.24% a year</b> for 40 extra days of credit. A customer takes a discount only when its own borrowing costs less than that. So the customers\' cost of borrowing decides how many of them take a discount, and that decides how far receivables fall. The <b>Credit terms</b> tab puts the customer\'s rate and the seller\'s cost of capital side by side.' }),
      h('div', { class: 'row' }, h('a', { class: 'btn small', href: '#s17/credit' }, 'Session 17: trade credit terms →'), h('button', { class: 'btn small', onclick: () => go('terms') }, 'Break-even credit terms →'))));
  }

  /* =========================================================== EVALUATOR */
  const EV_PRESETS = [
    ['Example 1: offer 1/10 net 60', () => ({ unit: 1e6, c: 3 / 3.6, r: 0.15, o: { sE: 3.6, dE: 60, bE: 0, disc: 0, share: 0, K: 0 }, n: { sE: 3.6, dE: 30, bE: 0, sN: 0, dN: 0, bN: 0, disc: 0.01, share: 0.6, K: 0 } })],
    ['Example 2: credit 1 → 2 months', () => ({ unit: 1e6, c: 3 / 3.6, r: 0.15, o: { sE: 3.6, dE: 30, bE: 0, disc: 0, share: 0, K: 0 }, n: { sE: 3.6, dE: 30, bE: 0, sN: 0.6, dN: 60, bN: 0, disc: 0, share: 0, K: 0 } })],
    ['Example 3: all take 2 months', () => ({ unit: 1e6, c: 3 / 3.6, r: 0.15, o: { sE: 3.6, dE: 30, bE: 0, disc: 0, share: 0, K: 0 }, n: { sE: 3.6, dE: 60, bE: 0, sN: 0.6, dN: 60, bN: 0, disc: 0, share: 0, K: 0 } })],
    ['Example 4: 1/10 → 2/10 net 30', () => ({ unit: 1e6, c: 0.85, r: 0.10, o: { sE: 8, dE: 20, bE: 0, disc: 0.01, share: 0.5, K: 0 }, n: { sE: 8, dE: 14, bE: 0, sN: 0.5, dN: 14, bN: 0, disc: 0.02, share: 0.8, K: 0 } })],
    ['Example 5: defaults on new sales', () => ({ unit: 1e6, c: 3 / 3.6, r: 0.15, o: { sE: 3.6, dE: 30, bE: 0.03, disc: 0, share: 0, K: 0 }, n: { sE: 3.6, dE: 30, bE: 0.03, sN: 0.6, dN: 60, bN: 0.12, disc: 0, share: 0, K: 0 } })],
    ['Example 6: credit 2 → 3 months', () => ({ unit: 1e6, c: 3.5 / 4.2, r: 0.15, o: { sE: 4.2, dE: 60, bE: 0, disc: 0, share: 0, K: 0 }, n: { sE: 4.2, dE: 60, bE: 0, sN: 0.3, dN: 90, bN: 0.15, disc: 0, share: 0, K: 0 } })],
    ['Example 7: collection effort', () => ({ unit: 1e6, c: 3 / 3.6, r: 0.15, o: { sE: 3.6, dE: 90, bE: 0.05, disc: 0, share: 0, K: 0 }, n: { sE: 3.6, dE: 60, bE: 0.03, sN: 0, dN: 0, bN: 0, disc: 0, share: 0, K: 0.1 } })]];

  function evalPolicy(s) {
    const o = s.o, n = s.n, m = 1 - s.c;
    const S0 = o.sE, S1 = n.sE + n.sN;
    const ar0 = o.sE * o.dE / 360, ar1 = n.sE * n.dE / 360 + n.sN * n.dN / 360;
    const bad0 = o.sE * o.bE, bad1 = n.sE * n.bE + n.sN * n.bN;
    const disc0 = o.disc * o.share * S0, disc1 = n.disc * n.share * S1;
    const items = [
      ['Profit on the change in sales', (S1 - S0) * m, `(${F.n(S1, 3)} − ${F.n(S0, 3)}) × ${F.n(m, 4)}`],
      ['Cost of capital on the change in receivables', -(ar1 - ar0) * s.r, `−(${F.n(ar1, 4)} − ${F.n(ar0, 4)}) × ${P(s.r, 1)}`],
      ['Change in bad debts', -(bad1 - bad0), `−(${F.n(bad1, 4)} − ${F.n(bad0, 4)})`],
      ['Change in discounts given', -(disc1 - disc0), `−(${F.n(disc1, 4)} − ${F.n(disc0, 4)})`],
      ['Change in the cost of the credit department', -(n.K - o.K), `−(${F.n(n.K, 3)} − ${F.n(o.K, 3)})`]];
    const net = items.reduce((a, x) => a + x[1], 0);
    return { m, S0, S1, ar0, ar1, bad0, bad1, disc0, disc1, items, net, npv: net / s.r };
  }

  function waterfall(items, net, mult) {
    const W = 900, H = 290, top = 20, bot = 70, left = 70, n = items.length + 1, bw = (W - left - 20) / n;
    let run = 0; const bars = items.map(([t, v]) => { const a = run; run += v; return { t, v, a, b: run }; });
    const vals = [0, net, ...bars.flatMap(b => [b.a, b.b])];
    let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 1e-12) { hi += 1; lo -= 1; } const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
    const Y = v => top + (hi - v) / (hi - lo) * (H - top - bot);
    const short = ['Profit on sales', 'Receivables', 'Bad debts', 'Discounts', 'Department', 'Net benefit'];
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Benefits and costs of the new credit policy at the end of the year" style="width:100%;height:auto" font-size="13">
      <line x1="${left}" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="var(--text-3)"/>`;
    bars.forEach((b, i) => {
      const x = left + i * bw + bw * 0.18, w = bw * 0.64, y1 = Y(Math.max(b.a, b.b)), y2 = Y(Math.min(b.a, b.b));
      svg += `<rect x="${x}" y="${y1}" width="${w}" height="${Math.max(1, y2 - y1)}" rx="3" fill="${b.v >= 0 ? 'var(--good)' : 'var(--bad)'}" opacity="${Math.abs(b.v) < 1e-12 ? 0.25 : 0.9}"/>
        <text x="${x + w / 2}" y="${y1 - 6}" text-anchor="middle" fill="var(--text)" font-weight="600">${sgn(b.v * mult)}</text>
        <text x="${x + w / 2}" y="${H - bot + 22}" text-anchor="middle" fill="var(--text-2)">${short[i]}</text>`;
      if (i < bars.length - 1) svg += `<line x1="${x + w}" y1="${Y(b.b)}" x2="${x + bw}" y2="${Y(b.b)}" stroke="var(--text-3)" stroke-dasharray="3 3"/>`;
    });
    const x = left + bars.length * bw + bw * 0.18, w = bw * 0.64, y1 = Y(Math.max(0, net)), y2 = Y(Math.min(0, net));
    svg += `<rect x="${x}" y="${y1}" width="${w}" height="${Math.max(1, y2 - y1)}" rx="3" fill="${net >= 0 ? 'var(--s1)' : 'var(--bad)'}"/>
      <text x="${x + w / 2}" y="${y1 - 6}" text-anchor="middle" fill="var(--text)" font-weight="700">${sgn(net * mult)}</text>
      <text x="${x + w / 2}" y="${H - bot + 22}" text-anchor="middle" fill="var(--text)" font-weight="700">${short[5]}</text>
      <text x="${W / 2}" y="${H - 14}" text-anchor="middle" fill="var(--text-2)">Green bars add value, red bars take it away (₹, at the end of the year)</text></svg>`;
    return svg;
  }

  const SENS = [
    { v: 'r', t: 'Cost of capital', min: 0, max: 0.40, fmt: v => P(v, 0), get: s => s.r, set: (s, v) => { s.r = v; } },
    { v: 'bN', t: 'Bad debts of new customers', min: 0, max: 0.40, fmt: v => P(v, 0), get: s => s.n.bN, set: (s, v) => { s.n.bN = v; } },
    { v: 'dN', t: 'Collection period of new customers', min: 0, max: 360, fmt: v => F.n(v, 0) + ' d', get: s => s.n.dN, set: (s, v) => { s.n.dN = v; } },
    { v: 'c', t: 'COGS as a share of sales', min: 0.4, max: 1, fmt: v => P(v, 0), get: s => s.c, set: (s, v) => { s.c = v; } }];

  function renderEvaluator(el) {
    let s = EV_PRESETS[0][1](), sv = 'r';
    const grid = h('div'), kpi = h('div'), tbl = h('div'), wf = h('div'), chart = h('div'), helper = h('div');
    const pctIn = (obj, k) => numIn(+(obj[k] * 100).toFixed(4), v => { obj[k] = v / 100; }, draw, '70px');
    const plain = (obj, k) => numIn(obj[k], v => { obj[k] = v; }, draw, '70px');
    function buildGrid() {
      grid.innerHTML = '';
      const row = (label, a, b, unit) => h('tr', null, h('td', { style: { textAlign: 'left' } }, label), h('td', null, a || h('span', { class: 'muted' }, '–')), h('td', null, b || h('span', { class: 'muted' }, '–')), h('td', { class: 'muted', style: { textAlign: 'left' } }, unit));
      const u = s.unit === 1e6 ? '₹ million' : '₹ lakh';
      grid.append(h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' },
        h('tr', null, h('th', { style: { textAlign: 'left' } }, 'Input'), h('th', null, 'Old policy'), h('th', null, 'New policy'), h('th', { style: { textAlign: 'left' } }, 'Unit')),
        h('tr', null, h('td', { colspan: 4, style: { textAlign: 'left', fontWeight: 700 } }, 'Customers who buy today')),
        row('Sales to them', plain(s.o, 'sE'), plain(s.n, 'sE'), u + ' a year'),
        row('They pay after', plain(s.o, 'dE'), plain(s.n, 'dE'), 'days (30 = 1 month)'),
        row('Their bad debts', pctIn(s.o, 'bE'), pctIn(s.n, 'bE'), '% of their sales'),
        h('tr', null, h('td', { colspan: 4, style: { textAlign: 'left', fontWeight: 700 } }, 'New customers (new policy only)')),
        row('Sales to them', null, plain(s.n, 'sN'), u + ' a year'),
        row('They pay after', null, plain(s.n, 'dN'), 'days'),
        row('Their bad debts', null, pctIn(s.n, 'bN'), '% of their sales'),
        h('tr', null, h('td', { colspan: 4, style: { textAlign: 'left', fontWeight: 700 } }, 'Cash discount and collection effort')),
        row('Discount for early payment', pctIn(s.o, 'disc'), pctIn(s.n, 'disc'), '%'),
        row('Share of all sales taking it', pctIn(s.o, 'share'), pctIn(s.n, 'share'), '%'),
        row('Yearly cost of credit or collections staff', plain(s.o, 'K'), plain(s.n, 'K'), u + ', paid at t=1'),
        h('tr', null, h('td', { colspan: 4, style: { textAlign: 'left', fontWeight: 700 } }, 'The firm')),
        row('COGS as a share of sales', pctIn(s, 'c'), null, '%, the same under both policies'),
        row('Cost of capital for working capital', pctIn(s, 'r'), null, '% a year'))));
    }
    function draw() {
      const R = evalPolicy(s), mult = s.unit;
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v" style="color:${R.net >= 0 ? 'var(--good)' : 'var(--bad)'}">${rs(R.net * mult, Math.abs(R.net * mult) < 1e5 ? 2 : 0)}</div><div class="l">benefit − cost at the end of the year</div></div>
        <div class="statbox stat"><div class="v">${rs(R.npv * mult)}</div><div class="l">NPV today if the change is permanent: (B − C) ÷ ${P(s.r, 1)}</div></div>
        <div class="statbox stat"><div class="v">${rs(R.ar1 * mult)}</div><div class="l">receivables under the new policy (old: ${rs(R.ar0 * mult)})</div></div></div>
        <div class="callout ${R.net >= 0 ? 'good' : 'bad'}">${R.net >= 0 ? '<b>Adopt the new policy.</b> Its benefits at t=1 exceed its costs.' : '<b>Keep the old policy.</b> The new policy costs more than it brings in.'} The NPV has the same sign as benefit − cost, so both give the same decision (slide 252).</div>`;
      tbl.innerHTML = `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Item at t=1</th><th style="text-align:left">Working (in input units)</th><th>Amount (₹)</th></tr>
        ${R.items.map(([t, v, f]) => `<tr><td style="text-align:left">${t}</td><td style="text-align:left" class="muted">${f}</td><td style="color:${v > 1e-12 ? 'var(--good)' : v < -1e-12 ? 'var(--bad)' : 'inherit'}">${sgn(v * mult, 2)}</td></tr>`).join('')}
        <tr class="hl"><td style="text-align:left"><b>Benefit − cost</b></td><td></td><td><b>${sgn(R.net * mult, 2)}</b></td></tr></table></div>
        <p class="muted">Receivables = sales × days ÷ 360, on gross sales (before defaults and discounts). Old: ${F.n(s.o.sE, 3)} × ${F.n(s.o.dE, 1)} ÷ 360 = ${F.n(R.ar0, 4)}. New: ${F.n(s.n.sE, 3)} × ${F.n(s.n.dE, 1)} ÷ 360 + ${F.n(s.n.sN, 3)} × ${F.n(s.n.dN, 1)} ÷ 360 = ${F.n(R.ar1, 4)}.</p>`;
      wf.innerHTML = waterfall(R.items, R.net, mult);
      const sd = SENS.find(x => x.v === sv), pts = [];
      for (let i = 0; i <= 60; i++) { const v = sd.min + (sd.max - sd.min) * i / 60; const t = JSON.parse(JSON.stringify(s)); sd.set(t, v); const q = evalPolicy(t); pts.push([v, q.net * mult]); }
      const ys = pts.map(p => p[1]); let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys); if (hi - lo < 1) hi = lo + 1;
      let be = null; for (let i = 1; i < pts.length; i++) if ((pts[i - 1][1] < 0) !== (pts[i][1] < 0)) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; be = x0 + (0 - y0) * (x1 - x0) / (y1 - y0); break; }
      lineChart(chart, { width: 900, height: 250, aria: 'Net benefit as one input changes', x: { min: sd.min, max: sd.max, fmt: sd.fmt, label: sd.t }, y: { min: lo - (hi - lo) * 0.08, max: hi + (hi - lo) * 0.08, fmt: v => sgn(v) },
        series: [{ name: 'Benefit − cost', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[sd.min, 0], [sd.max, 0]] }],
        dots: [{ x: sd.get(s), y: evalPolicy(s).net * mult, color: 'var(--s1)', label: 'now' }],
        marks: be != null ? [{ x: be, label: 'break-even ' + sd.fmt(be) }] : [],
        tipFmt: x => { const t = JSON.parse(JSON.stringify(s)); sd.set(t, x); return `<b>${sd.t}: ${sd.fmt(x)}</b><br>benefit − cost ${rs(evalPolicy(t).net * mult)}`; } });
    }
    const hs = { x: 0.6, t: 10, net: 60, acp: 20 };
    function drawHelper() {
      const acp = hs.x * hs.t + (1 - hs.x) * hs.net, x = (hs.net - hs.acp) / (hs.net - hs.t);
      helper.innerHTML = `<div class="formula">Collection period = share paying early × ${hs.t} + (1 − share) × ${hs.net} = ${F.n(hs.x, 2)} × ${hs.t} + ${F.n(1 - hs.x, 2)} × ${hs.net} = <b>${F.n(acp, 2)} days</b></div>
        <div class="formula">Backwards (slide 262): if the collection period is ${hs.acp} days, then share × ${hs.t} + (1 − share) × ${hs.net} = ${hs.acp} ⇒ share = (${hs.net} − ${hs.acp}) ÷ (${hs.net} − ${hs.t}) = <b>${x >= 0 && x <= 1 ? P(x, 1) : 'not possible (outside 0–100%)'}</b></div>`;
    }
    const hsl = [slider('Share of sales paying early', 0, 1, 0.05, hs.x, v => P(v, 0), v => { hs.x = v; drawHelper(); }),
      slider('Discount period (pay by day …)', 0, 30, 1, hs.t, v => 'day ' + v, v => { hs.t = Math.min(v, hs.net - 1); drawHelper(); }),
      slider('Full bill due on day', 10, 120, 5, hs.net, v => 'day ' + v, v => { hs.net = Math.max(v, hs.t + 1); drawHelper(); }),
      slider('Observed collection period (for the backwards step)', 0, 120, 1, hs.acp, v => v + ' days', v => { hs.acp = v; drawHelper(); })];

    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Credit policy evaluator: benefit − cost at the end of the year'),
      h('p', { class: 'lede', html: 'Describe the old and the new policy. The evaluator lists every incremental benefit and cost at t=1, adds them up, and gives the NPV of a permanent change. Start from any class example (Udaipur Cottons, ₹ million), then change the inputs.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...EV_PRESETS.map(([t, f]) => h('button', { class: 'btn small', onclick: () => { s = f(); buildGrid(); draw(); } }, t)))));
    el.append(h('div', { class: 'card' }, grid));
    el.append(h('div', { class: 'card' }, kpi, tbl, wf));
    el.append(h('div', { class: 'card' }, h('h3', null, 'How the decision changes with one input'),
      seg(SENS.map(x => ({ v: x.v, t: x.t })), sv, v => { sv = v; draw(); }), chart,
      h('p', { class: 'muted' }, 'The line crosses zero at the break-even value of the chosen input, with every other input held as above.')));
    el.append(h('div', { class: 'card' }, h('h3', null, 'Discounts and the collection period'),
      h('p', { class: 'muted' }, 'Customers who take a discount pay on the last day of the discount period; the rest pay on the due date. The collection period is the weighted average of the two (slides 259 and 262).'),
      h('div', { class: 'grid g2' }, ...hsl), helper));
    buildGrid(); draw(); drawHelper();
  }

  /* =========================================================== TERMS */
  const STEP_PRESETS = [
    ['Udaipur Cottons (Examples 5 and 6)', () => ({ m: 1 / 6, r: 0.15, all: false, base: { d: 30, s: 3.6 }, steps: [{ d: 60, s: 0.6, b: 0.12 }, { d: 90, s: 0.3, b: 0.15 }], unit: 1e6 })],
    ['A paint distributor (₹ lakh)', () => ({ m: 0.25, r: 0.12, all: false, base: { d: 15, s: 400 }, steps: [{ d: 30, s: 60, b: 0.03 }, { d: 45, s: 50, b: 0.06 }, { d: 60, s: 40, b: 0.10 }, { d: 90, s: 30, b: 0.20 }], unit: 1e5 })]];

  function renderTerms(el) {
    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Credit terms: break-even analysis'),
      h('p', { class: 'lede', html: 'The class method can be run backwards. Instead of asking whether one new policy pays, ask <b>how far</b> a firm can go: the longest credit it can allow, the highest default rate it can accept, and the discount that suits both the seller and its customers. Everything is measured per ₹100 of sales, at the end of the year, with a 360-day year.' })));

    /* ---- A. how long a credit period can the firm afford? ---- */
    const a = { m: 0.22, b: 0.05, r: 0.18, D: 60 };
    const aOut = h('div'), aCh = h('div');
    function drawA() {
      const prof = 100 * a.m, bad = 100 * a.b, fin = 100 * a.r * a.D / 360, net = prof - bad - fin;
      const Dst = a.r > 0 ? (a.m - a.b) * 360 / a.r : Infinity, bst = a.m - a.r * a.D / 360, rst = a.D > 0 ? (a.m - a.b) * 360 / a.D : Infinity, mst = a.b + a.r * a.D / 360;
      aOut.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">₹${F.n(prof, 2)}</div><div class="l">profit (margin ${P(a.m, 1)})</div></div>
        <div class="statbox stat"><div class="v" style="color:var(--bad)">−₹${F.n(bad, 2)}</div><div class="l">bad debts (${P(a.b, 1)})</div></div>
        <div class="statbox stat"><div class="v" style="color:var(--bad)">−₹${F.n(fin, 2)}</div><div class="l">cost of the receivables: 100 × ${a.D} ÷ 360 × ${P(a.r, 1)}</div></div>
        <div class="statbox stat"><div class="v" style="color:${net >= 0 ? 'var(--good)' : 'var(--bad)'}">${net < 0 ? '−' : ''}₹${F.n(Math.abs(net), 2)}</div><div class="l">net benefit per ₹100 of these sales</div></div></div>
        <div class="formula">Net per ₹1 of sales = margin − default rate − r × days ÷ 360 = ${F.n(a.m, 3)} − ${F.n(a.b, 3)} − ${F.n(a.r, 3)} × ${a.D} ÷ 360 = <b>${F.n(net / 100, 4)}</b></div>
        <div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Break-even value (net = 0), the other three held fixed</th><th>Value</th><th style="text-align:left">Formula</th></tr>
        <tr><td style="text-align:left">Longest collection period the firm can allow</td><td><b>${isFinite(Dst) ? (Dst < 0 ? 'none: margin < defaults' : F.n(Dst, 1) + ' days') : 'no limit (r = 0)'}</b></td><td style="text-align:left">(margin − default) × 360 ÷ r</td></tr>
        <tr><td style="text-align:left">Highest default rate the firm can accept</td><td><b>${bst < 0 ? 'none: the cost of waiting alone exceeds the margin' : P(bst, 2)}</b></td><td style="text-align:left">margin − r × days ÷ 360</td></tr>
        <tr><td style="text-align:left">Highest cost of capital at which it still pays</td><td><b>${isFinite(rst) ? P(rst, 2) : '–'}</b></td><td style="text-align:left">(margin − default) × 360 ÷ days</td></tr>
        <tr><td style="text-align:left">Lowest profit margin that makes it pay</td><td><b>${P(mst, 2)}</b></td><td style="text-align:left">default + r × days ÷ 360</td></tr></table></div>
        <div class="callout ${net >= 0 ? 'good' : 'bad'}">${net >= 0 ? `Selling to these customers on ${a.D}-day credit adds value: each ₹100 of sales leaves ₹${F.n(net, 2)} after bad debts and the cost of waiting.` : `Selling to these customers on ${a.D}-day credit destroys value: the margin does not cover their bad debts and the cost of waiting.`} A high-margin firm can afford long credit and some defaults; a low-margin firm cannot.</div>`;
      const pts = []; for (let D = 0; D <= 360; D += 6) pts.push([D, 100 * (a.m - a.b - a.r * D / 360)]);
      const ys = pts.map(p => p[1]);
      lineChart(aCh, { width: 900, height: 240, aria: 'Net benefit per 100 rupees of sales against the collection period', x: { min: 0, max: 360, fmt: v => v + ' d', label: 'Days the customers take to pay' }, y: { min: Math.min(-2, ...ys) - 1, max: Math.max(2, ...ys) + 1, fmt: v => '₹' + F.n(v, 0) },
        series: [{ name: 'Net per ₹100', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [360, 0]] }],
        dots: [{ x: a.D, y: net, color: 'var(--s1)', label: a.D + ' days' }],
        marks: isFinite(Dst) && Dst > 0 && Dst < 360 ? [{ x: Dst, label: 'break-even ' + F.n(Dst, 0) + ' d' }] : [],
        tipFmt: x => `<b>${F.n(x, 0)} days</b><br>net ₹${F.n(100 * (a.m - a.b - a.r * x / 360), 2)} per ₹100` });
    }
    el.append(h('div', { class: 'card' },
      h('h3', null, 'A · The longest affordable credit period'),
      h('p', { class: 'muted', html: 'For the customers who buy <b>because of</b> the credit (the extra sales), each ₹100 of sales brings the profit margin, loses their bad debts, and ties up ₹100 for the days they take to pay. Earlier customers who keep paying as before change nothing (slides 260 and 263). If earlier customers also slow down, use the evaluator: their extra days cost money too (slide 261).' }),
      h('div', { class: 'grid g2' },
        slider('Profit margin on these sales (1 − COGS share)', 0.02, 0.6, 0.01, a.m, v => P(v, 0), v => { a.m = v; drawA(); }),
        slider('Bad debts of these customers', 0, 0.4, 0.005, a.b, v => P(v, 1), v => { a.b = v; drawA(); }),
        slider('Cost of capital (a year)', 0.01, 0.30, 0.005, a.r, v => P(v, 1), v => { a.r = v; drawA(); }),
        slider('Days these customers take to pay', 0, 360, 5, a.D, v => v + ' days', v => { a.D = v; drawA(); })),
      aOut, aCh));
    drawA();

    /* ---- B. a cash discount: the customer's rate and the seller's rate ---- */
    const b = { d: 0.02, t: 10, N: 60, r: 0.15, rc: 0.12 };
    const bOut = h('div'), bCh = h('div');
    function drawB() {
      const gap = b.N - b.t, ear = skipCost(b.d, gap), takes = ear > b.rc;
      const x = Math.pow(1 + b.rc, gap / 365) - 1, dC = x / (1 + x), dS = b.r * gap / 360;
      const gain = takes ? 100 * (dS - b.d) : 0;
      bOut.innerHTML = `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left"></th><th style="text-align:left">The customer</th><th style="text-align:left">The seller</th></tr>
        <tr><td style="text-align:left">Compares</td><td style="text-align:left">cost of skipping the discount with its own borrowing rate (${P(b.rc, 1)})</td><td style="text-align:left">the discount with what it saves by being paid ${gap} days sooner (cost of capital ${P(b.r, 1)})</td></tr>
        <tr><td style="text-align:left">On these terms</td><td style="text-align:left">skipping costs (1 + ${F.n(b.d / (1 - b.d), 5)})<sup>365/${gap}</sup> − 1 = <b>${P(ear)}</b> a year ⇒ <b>${takes ? 'takes the discount' : 'skips the discount'}</b></td><td style="text-align:left">per ₹100 of sales to a customer who switches: saves 100 × ${P(b.r, 1)} × ${gap} ÷ 360 = ₹${F.n(100 * dS, 3)}, gives away ₹${F.n(100 * b.d, 2)}</td></tr>
        <tr><td style="text-align:left">Break-even discount</td><td style="text-align:left">takes it if the discount is above <b>${P(dC, 3)}</b> (x ÷ (1 + x), x = ${F.n(1 + b.rc, 3)}<sup>${gap}/365</sup> − 1)</td><td style="text-align:left">gains if the discount is below <b>${P(dS, 3)}</b> (r × ${gap} ÷ 360)</td></tr></table></div>
        <div class="callout ${dC < dS ? 'good' : 'bad'}">${dC < dS
          ? (b.rc < b.r ? `<b>A discount between ${P(dC, 2)} and ${P(dS, 2)} suits both sides.</b> The customer borrows more cheaply than the seller (${P(b.rc, 1)} against ${P(b.r, 1)}), so moving the financing to the customer creates value, and the discount shares it.`
            : `<b>Only a very narrow window, ${P(dC, 2)} to ${P(dS, 2)}, suits both sides.</b> The customer's rate (${P(b.rc, 1)}) is not below the seller's (${P(b.r, 1)}). The window exists only because the customer's cost compounds over a 365-day year while the seller's uses 360 days, so the gain from it is negligible.`)
          : `<b>No discount suits both sides.</b> Any discount large enough for the customer to take (above ${P(dC, 2)}) costs the seller more than it saves (above ${P(dS, 2)}). The customer's money is dearer than the seller's, so the seller should keep financing the credit, unless the discount also brings extra sales or fewer bad debts (use the evaluator).`}
          With ${P(b.d, 2)}: ${takes ? (gain >= 0 ? `the seller gains ₹${F.n(gain, 3)} per ₹100 of these sales.` : `the seller loses ₹${F.n(-gain, 3)} per ₹100 of these sales.`) : 'the customer does not take it, so nothing changes.'}</div>
        <p class="muted">The customer's side uses the 365-day effective annual cost of slide 251. The seller's side uses the end-of-year, 360-day convention of slides 259–265. The two rates are compared as given.</p>`;
      const pts = [], top = Math.max(dS, dC, b.d) * 1.5;
      for (let i = 0; i <= 300; i++) { const dd = top * i / 300; const tk = skipCost(dd, gap) > b.rc; pts.push([dd, tk ? 100 * (dS - dd) : 0]); }
      const ys = pts.map(p => p[1]);
      lineChart(bCh, { width: 900, height: 240, aria: 'Seller gain per 100 rupees of sales against the discount offered', x: { min: 0, max: top, fmt: v => P(v, 1), label: `Discount offered for paying on day ${b.t} instead of day ${b.N}` }, y: { min: Math.min(-0.5, ...ys) * 1.1, max: Math.max(0.5, ...ys) * 1.2, fmt: v => '₹' + F.n(v, 1) },
        series: [{ name: 'Seller gain per ₹100', color: 'var(--s1)', width: 3, data: pts }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [top, 0]] }],
        marks: [{ x: dC, label: 'taken above ' + P(dC, 2) }],
        dots: [{ x: b.d, y: takes ? gain : 0, color: 'var(--s1)', label: P(b.d, 2) }],
        tipFmt: x => `<b>discount ${P(x, 2)}</b><br>${skipCost(x, gap) > b.rc ? 'taken; seller gain ₹' + F.n(100 * (dS - x), 3) : 'not taken'}` });
    }
    el.append(h('div', { class: 'card' },
      h('h3', null, 'B · A cash discount: the customer\'s rate against the seller\'s rate'),
      h('p', { class: 'muted', html: 'A discount is an offer to swap who finances the credit. The customer pays early only if skipping the discount costs more than its own loan (slide 251). The seller gains only if the discount costs less than carrying the receivables for the extra days. This view leaves out extra sales and defaults, which the evaluator includes.' }),
      h('div', { class: 'grid g2' },
        slider('Discount for early payment', 0, 0.05, 0.0005, b.d, v => P(v, 2), v => { b.d = v; drawB(); }),
        slider('Discount period: pay by day', 0, 30, 1, b.t, v => 'day ' + v, v => { b.t = Math.min(v, b.N - 1); drawB(); }),
        slider('Full bill due on day', 10, 120, 5, b.N, v => 'day ' + v, v => { b.N = Math.max(v, b.t + 1); drawB(); }),
        slider('Seller\'s cost of capital', 0.04, 0.30, 0.005, b.r, v => P(v, 1), v => { b.r = v; drawB(); }),
        slider('Customer\'s borrowing rate (effective annual)', 0.04, 0.40, 0.005, b.rc, v => P(v, 1), v => { b.rc = v; drawB(); })),
      bOut, bCh));
    drawB();

    /* ---- C. choosing the credit period step by step ---- */
    let c = STEP_PRESETS[0][1]();
    const cGrid = h('div'), cOut = h('div');
    function buildC() {
      cGrid.innerHTML = '';
      const u = c.unit === 1e6 ? '₹ million' : '₹ lakh';
      const t = h('table', { class: 'tbl' }, h('tr', null, h('th', null, 'Credit period (days)'), h('th', null, `Sales of customers who join at this step (${u})`), h('th', null, 'Their bad debts (%)')),
        h('tr', null, h('td', null, numIn(c.base.d, v => { c.base.d = v; }, drawC, '64px')), h('td', null, numIn(c.base.s, v => { c.base.s = v; }, drawC, '80px'), h('span', { class: 'muted' }, ' (today)')), h('td', { class: 'muted' }, 'as now')),
        ...c.steps.map(st => h('tr', null, h('td', null, numIn(st.d, v => { st.d = v; }, drawC, '64px')), h('td', null, numIn(st.s, v => { st.s = v; }, drawC, '80px')), h('td', null, numIn(+(st.b * 100).toFixed(3), v => { st.b = v / 100; }, drawC, '64px')))));
      cGrid.append(h('div', { class: 'grid g2' },
        slider('Profit margin (1 − COGS share)', 0.02, 0.6, 0.005, c.m, v => P(v, 1), v => { c.m = v; drawC(); }),
        slider('Cost of capital', 0.02, 0.30, 0.005, c.r, v => P(v, 1), v => { c.r = v; drawC(); })),
        h('div', { class: 'row' }, h('span', { class: 'muted' }, 'When the credit period is longer:'), seg([{ v: false, t: 'earlier customers keep paying as before' }, { v: true, t: 'every customer takes the full period' }], c.all, v => { c.all = v; drawC(); })),
        h('div', { class: 'tblwrap' }, t));
    }
    function drawC() {
      let cum = 0, best = { d: c.base.d, cum: 0, i: -1 }, prevD = c.base.d, prevS = c.base.s;
      const rows = c.steps.map((st, i) => {
        const profit = st.s * c.m, bad = st.s * st.b, arNew = st.s * st.d / 360, arOld = c.all ? prevS * (st.d - prevD) / 360 : 0;
        const net = profit - bad - (arNew + arOld) * c.r; cum += net;
        if (cum > best.cum + 1e-12) best = { d: st.d, cum, i };
        const row = { i, st, profit, bad, arNew, arOld, net, cum, prevD };
        prevD = st.d; prevS += st.s; return row;
      });
      const u = c.unit, f = v => sgn(v * u);
      cOut.innerHTML = `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Step</th><th>Profit on new sales</th><th>Bad debts</th><th>Cost of extra receivables</th><th>Net benefit of the step</th><th>Total compared with net ${c.base.d}</th></tr>
        ${rows.map(r => `<tr${r.i === best.i ? ' class="hl"' : ''}><td style="text-align:left">net ${r.prevD} → net ${r.st.d}</td><td>${f(r.profit)}</td><td>${f(-r.bad)}</td><td title="new customers ${F.n(r.arNew, 4)}${c.all ? ' + earlier customers ' + F.n(r.arOld, 4) : ''}">${f(-(r.arNew + r.arOld) * c.r)}</td><td style="color:${r.net >= 0 ? 'var(--good)' : 'var(--bad)'}"><b>${f(r.net)}</b></td><td>${f(r.cum)}</td></tr>`).join('')}</table></div>
        <div class="callout good"><b>Offer net ${best.d}.</b> ${best.d === c.base.d ? 'No longer period gives a positive total.' : `It gives the highest total benefit, ${rs(best.cum * u)} a year (NPV ${rs(best.cum / c.r * u)} if permanent).`} Offer the period with the highest total. A later step can lose money even when the total is still positive.</div>
        <p class="muted">Per step: profit = sales × margin; bad debts = sales × rate; extra receivables = new sales × days ÷ 360${c.all ? ' + earlier customers\' sales × extra days ÷ 360' : ''}; cost = extra receivables × r. Receivables on gross sales, as in class.</p>`;
    }
    el.append(h('div', { class: 'card' },
      h('h3', null, 'C · Choosing the credit period: net 30, 45, 60 or 90'),
      h('p', { class: 'muted', html: 'List the credit periods the firm could offer, the sales each step would add and how those customers would behave. The tool tests each step on its own, as slide 264 does, and picks the period with the highest total benefit.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Start from:'), ...STEP_PRESETS.map(([t, fn]) => h('button', { class: 'btn small', onclick: () => { c = fn(); buildC(); drawC(); } }, t))),
      cGrid, cOut));
    buildC(); drawC();
  }

  /* =========================================================== COMPARE: one policy, two firms */
  const FIRM_PRESETS = [
    ['Udaipur Cottons (class)', { m: 1 / 6, r: 0.15 }],
    ['High margin, low cost of capital', { m: 0.35, r: 0.09 }],
    ['Low margin, high cost of capital', { m: 0.10, r: 0.18 }],
    ['High margin, high cost of capital', { m: 0.35, r: 0.18 }]];

  function renderCompare(el) {
    const firms = [{ name: 'Firm A', m: 0.35, r: 0.09 }, { name: 'Firm B', m: 0.10, r: 0.18 }];
    const L = { g: 0.10, D: 60, b: 0.075 };
    const Q = { d: 0.02, t: 10, N: 60, s: 0.5, g: 0 };
    let mode = 'lib';
    const libNet = (m, r, D = L.D, b = L.b) => 100 * L.g * (m - b - r * D / 360);
    const disc = (f, d = Q.d) => {
      const S1 = 100 * (1 + Q.g), ar0 = 100 * Q.N / 360, acp = Q.s * Q.t + (1 - Q.s) * Q.N, ar1 = S1 * acp / 360;
      const profit = 100 * Q.g * f.m, save = f.r * (ar0 - ar1), cost = d * Q.s * S1;
      return { S1, ar0, acp, ar1, profit, save, cost, net: profit + save - cost, dStar: (profit + save) / (Q.s * S1) };
    };
    const yes = ok => ok ? '<span style="color:var(--good);font-weight:700">✓ pays</span>' : '<span style="color:var(--bad);font-weight:700">✗ loses</span>';
    const num = v => (v < -1e-9 ? '−' : '') + F.n(Math.abs(v), 2);

    const firmBox = h('div', { class: 'grid g2' }), libBox = h('div'), discBox = h('div'), out = h('div'), heat = h('div');
    function buildFirms() {
      firmBox.innerHTML = '';
      firms.forEach((f, i) => {
        const sm = slider('Profit margin (1 − COGS share)', 0.02, 0.5, 0.005, f.m, v => P(v, 1), v => { f.m = v; draw(); });
        const sr = slider('Cost of capital', 0.02, 0.30, 0.0025, f.r, v => P(v, 2), v => { f.r = v; draw(); });
        firmBox.append(h('div', { class: 'card', style: { borderTop: '4px solid ' + (i ? 'var(--s7)' : 'var(--s1)') } },
          h('h3', null, f.name), sm, sr,
          h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Set to:'), ...FIRM_PRESETS.map(([t, v]) => h('button', { class: 'btn small', onclick: () => { Object.assign(f, v); sm.set(f.m); sr.set(f.r); draw(); } }, t)))));
      });
    }
    const lS = {
      g: slider('New customers add this much to sales', 0.01, 0.5, 0.005, L.g, v => P(v, 1), v => { L.g = v; draw(); }),
      D: slider('They pay on day', 15, 180, 5, L.D, v => 'day ' + v, v => { L.D = v; draw(); }),
      b: slider('Their bad debts', 0, 0.4, 0.005, L.b, v => P(v, 1), v => { L.b = v; draw(); }) };
    libBox.append(h('div', { class: 'grid g2' }, lS.g, lS.D, lS.b),
      h('p', { class: 'muted' }, 'Today\'s customers keep paying as before and default as before, so only the new customers change anything (as in Examples 5 and 6).'),
      h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { L.g = 0.3 / 4.2; L.D = 90; L.b = 0.15; ['g', 'D', 'b'].forEach(k => lS[k].set(L[k])); Object.assign(firms[0], { m: 1 / 6, r: 0.15 }); buildFirms(); draw(); } }, 'Class Example 6 (slide 264): new sales 0.3 million on 4.2, paid in 3 months, 15% bad debts; Firm A = Udaipur Cottons')));
    discBox.append(h('div', { class: 'grid g2' },
      slider('Discount offered', 0.005, 0.05, 0.0025, Q.d, v => P(v, 2), v => { Q.d = v; draw(); }),
      slider('Share of sales that take it', 0.05, 1, 0.05, Q.s, v => P(v, 0), v => { Q.s = v; draw(); }),
      slider('Discount period: pay by day', 0, 30, 1, Q.t, v => 'day ' + v, v => { Q.t = Math.min(v, Q.N - 1); draw(); }),
      slider('Today every customer pays on day', 15, 120, 5, Q.N, v => 'day ' + v, v => { Q.N = Math.max(v, Q.t + 1); draw(); }),
      slider('Extra sales the discount brings', 0, 0.2, 0.01, Q.g, v => P(v, 0), v => { Q.g = v; draw(); })),
      h('p', { class: 'muted' }, 'Customers who take the discount pay on the last day of the discount period; the rest keep paying on the due date. New customers pay in the same pattern. Receivables and discounts on gross sales.'));

    function matrixLib(f) {
      const days = [30, 45, 60, 90, 120], bads = [0, 0.05, 0.10, 0.15, 0.20];
      return `<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">New customers pay on day ↓ / their bad debts →</th>${bads.map(b => `<th>${P(b, 0)}</th>`).join('')}</tr>
        ${days.map(D => `<tr><td style="text-align:left">day ${D}</td>${bads.map(b => { const v = libNet(f.m, f.r, D, b); return `<td style="background:${v >= 0 ? 'color-mix(in srgb, var(--good) 18%, transparent)' : 'color-mix(in srgb, var(--bad) 14%, transparent)'}">${v >= 0 ? '✓' : '✗'} ${num(v)}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
    }
    function draw() {
      if (mode === 'lib') {
        out.innerHTML = '<div class="grid g2">' + firms.map((f, i) => {
          const net = libNet(f.m, f.r), bMax = f.m - f.r * L.D / 360, dMax = (f.m - L.b) * 360 / f.r;
          return `<div class="card" style="border-top:4px solid ${i ? 'var(--s7)' : 'var(--s1)'}"><h3>${f.name}: margin ${P(f.m, 1)}, cost of capital ${P(f.r, 2)}</h3>
            <div class="formula" style="font-size:.9em">New sales = ₹${F.n(100 * L.g, 2)} per ₹100 of today's<br>
            Profit = ${F.n(100 * L.g, 2)} × ${F.n(f.m, 4)} = ${F.n(100 * L.g * f.m, 3)}<br>
            Bad debts = ${F.n(100 * L.g, 2)} × ${P(L.b, 1)} = −${F.n(100 * L.g * L.b, 3)}<br>
            Receivables = ${F.n(100 * L.g, 2)} × ${L.D} ÷ 360 = ${F.n(100 * L.g * L.D / 360, 3)}<br>
            Their cost = ${F.n(100 * L.g * L.D / 360, 3)} × ${P(f.r, 2)} = −${F.n(100 * L.g * L.D / 360 * f.r, 3)}<br>
            Benefit − cost = <b style="color:${net >= 0 ? 'var(--good)' : 'var(--bad)'}">${num(net)}</b> ⇒ ${yes(net >= 0)}</div>
            <div class="statrow"><div class="statbox stat"><div class="v">${P(Math.max(0, bMax), 1)}</div><div class="l">highest bad-debt rate it can absorb at day ${L.D}: margin − r × ${L.D} ÷ 360</div></div>
            <div class="statbox stat"><div class="v">${dMax <= 0 ? 'none' : F.n(dMax, 0) + ' days'}</div><div class="l">longest it can wait at ${P(L.b, 1)} bad debts: (margin − bad debts) × 360 ÷ r</div></div></div>
            <p class="muted" style="margin:8px 0 4px">Benefit − cost per ₹100 of today's sales, for other credit periods and other kinds of customer:</p>${matrixLib(f)}</div>`;
        }).join('') + '</div>' + verdictLib();
      } else {
        out.innerHTML = '<div class="grid g2">' + firms.map((f, i) => {
          const R = disc(f);
          const opts = [0.01, 0.02, 0.03, 0.04].map(d => { const q = disc(f, d); return `<tr><td style="text-align:left">${P(d, 0)}/${Q.t} net ${Q.N}</td><td>${num(q.net)}</td><td>${yes(q.net >= 0)}</td><td>${P(skipCost(d, Q.N - Q.t), 1)}</td></tr>`; }).join('');
          return `<div class="card" style="border-top:4px solid ${i ? 'var(--s7)' : 'var(--s1)'}"><h3>${f.name}: margin ${P(f.m, 1)}, cost of capital ${P(f.r, 2)}</h3>
            <div class="formula" style="font-size:.9em">Days = ${F.n(Q.s, 2)} × ${Q.t} + ${F.n(1 - Q.s, 2)} × ${Q.N} = ${F.n(R.acp, 1)}<br>
            Profit = ${F.n(100 * Q.g, 2)} × ${F.n(f.m, 4)} = ${F.n(R.profit, 3)}<br>
            Receivables ${F.n(R.ar0, 3)} → ${F.n(R.ar1, 3)}<br>
            Saving = ${F.n(R.ar0 - R.ar1, 3)} × ${P(f.r, 2)} = ${F.n(R.save, 3)}<br>
            Discount = ${P(Q.d, 2)} × ${P(Q.s, 0)} × ${F.n(R.S1, 2)} = −${F.n(R.cost, 3)}<br>
            Benefit − cost = <b style="color:${R.net >= 0 ? 'var(--good)' : 'var(--bad)'}">${num(R.net)}</b> ⇒ ${yes(R.net >= 0)}</div>
            <div class="statrow"><div class="statbox stat"><div class="v">${P(Math.max(0, R.dStar), 2)}</div><div class="l">largest discount it can offer and break even: (profit + saving) ÷ (share × sales)</div></div></div>
            <div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Terms (same share taking it)</th><th>Benefit − cost per ₹100</th><th>Seller</th><th>Customer's cost of skipping</th></tr>${opts}</table></div></div>`;
        }).join('') + '</div>' + `<p class="muted">The last column is the customer's side (slide 251): a customer takes the discount only if its own borrowing costs less than this. If the cost of skipping is below the customers' bank rate, nobody takes the discount and that row's ✓ does not apply: at a 10–12% bank rate, for example, a discount whose cost of skipping is 7.6% would not be taken. A bigger discount attracts more customers, so in reality the share taking it rises with the discount; here it is held fixed so the two firms can be compared.</p>` + verdictDisc();
      }
      drawHeat();
    }
    function verdictLib() {
      const n = firms.map(f => libNet(f.m, f.r));
      const txt = n[0] >= 0 && n[1] >= 0 ? 'The policy pays for both firms.' : n[0] < 0 && n[1] < 0 ? 'The policy loses money for both firms.' : `<b>The same policy pays for ${n[0] >= 0 ? firms[0].name : firms[1].name} but not for ${n[0] >= 0 ? firms[1].name : firms[0].name}.</b>`;
      return `<div class="callout">${txt} Each rupee of new sales must cover its bad debts and the cost of waiting for the money. A <b>high margin</b> leaves room to absorb slow and less creditworthy customers. A <b>high cost of capital</b> makes every day of waiting expensive, so the same customers become too costly.</div>`;
    }
    function verdictDisc() {
      const n = firms.map(f => disc(f).net);
      const txt = n[0] >= 0 && n[1] >= 0 ? 'The discount pays for both firms.' : n[0] < 0 && n[1] < 0 ? 'The discount loses money for both firms.' : `<b>The same discount pays for ${n[0] >= 0 ? firms[0].name : firms[1].name} but not for ${n[0] >= 0 ? firms[1].name : firms[0].name}.</b>`;
      return `<div class="callout">${txt} A discount works the other way round from longer credit. Money received sooner is worth more to a firm with a <b>high cost of capital</b>, so such a firm can afford a bigger discount. A <b>high margin</b> helps only if the discount brings extra sales.</div>`;
    }
    function drawHeat() {
      const W = 900, H = 360, x0 = 70, x1 = W - 20, y0 = 20, y1 = H - 60, nx = 48, ny = 28;
      const mMin = 0.02, mMax = 0.5, rMin = 0.02, rMax = 0.30;
      const X = m => x0 + (m - mMin) / (mMax - mMin) * (x1 - x0), Y = r => y1 - (r - rMin) / (rMax - rMin) * (y1 - y0);
      const val = (m, r) => mode === 'lib' ? libNet(m, r) : disc({ m, r }).net;
      let cells = '';
      const cw = (x1 - x0) / nx, chh = (y1 - y0) / ny;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const m = mMin + (i + 0.5) * (mMax - mMin) / nx, r = rMin + (j + 0.5) * (rMax - rMin) / ny, v = val(m, r);
        cells += `<rect x="${x0 + i * cw}" y="${y1 - (j + 1) * chh}" width="${cw + 0.5}" height="${chh + 0.5}" fill="${v >= 0 ? 'var(--good)' : 'var(--bad)'}" opacity="${0.18 + Math.min(0.55, Math.abs(v) / 4)}"/>`;
      }
      // break-even boundary: for each margin, the cost of capital at which benefit − cost = 0
      const bpts = [];
      for (let k = 0; k <= 96; k++) {
        const m = mMin + k * (mMax - mMin) / 96; let lo = rMin, hi = rMax;
        if ((val(m, lo) >= 0) === (val(m, hi) >= 0)) continue;
        for (let it = 0; it < 40; it++) { const md = (lo + hi) / 2; if ((val(m, md) >= 0) === (val(m, lo) >= 0)) lo = md; else hi = md; }
        bpts.push(X(m).toFixed(1) + ',' + Y((lo + hi) / 2).toFixed(1));
      }
      const bline = bpts.length > 1 ? `<polyline points="${bpts.join(' ')}" fill="none" stroke="var(--text)" stroke-width="2" stroke-dasharray="6 4"/>` : '';
      let ax = '';
      for (let m = 0.05; m <= 0.5001; m += 0.05) ax += `<text x="${X(m)}" y="${y1 + 18}" text-anchor="middle" fill="var(--text-2)">${P(m, 0)}</text>`;
      for (let r = 0.05; r <= 0.3001; r += 0.05) ax += `<text x="${x0 - 8}" y="${Y(r) + 4}" text-anchor="end" fill="var(--text-2)">${P(r, 0)}</text>`;
      const dots = firms.map((f, i) => `<circle cx="${X(f.m)}" cy="${Y(f.r)}" r="9" fill="${i ? 'var(--s7)' : 'var(--s1)'}" stroke="var(--surface)" stroke-width="3"/><text x="${X(f.m) + 13}" y="${Y(f.r) + 5}" font-weight="700" fill="var(--text)">${f.name}</text>`).join('');
      heat.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where the policy pays, by profit margin and cost of capital" style="width:100%;height:auto" font-size="13">${cells}${bline}${ax}
        <text x="${(x0 + x1) / 2}" y="${H - 22}" text-anchor="middle" fill="var(--text)" font-weight="600">Profit margin →</text>
        <text x="16" y="${(y0 + y1) / 2}" text-anchor="middle" fill="var(--text)" font-weight="600" transform="rotate(-90 16 ${(y0 + y1) / 2})">Cost of capital →</text>${dots}</svg>
        <p class="muted">Green: the policy above pays (benefit − cost &gt; 0). Red: it loses. The darker the colour, the larger the amount. The dashed line is the break-even: benefit − cost = 0. Move either firm with its sliders.</p>`;
    }

    el.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Simulation'),
      h('h2', null, 'Profit margin, cost of capital and credit policy: one policy, two firms'),
      h('p', { class: 'lede', html: 'A credit policy that adds value for one firm can destroy value for another. The difference lies in two numbers: the <b>profit margin</b>, which pays for bad debts and slow payers, and the <b>cost of capital</b>, which sets the price of every day the firm waits for its money. Give the same policy to two firms and compare. All amounts are in ₹ lakh a year at t=1, for every ₹100 lakh of today\'s sales.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Policy:'), seg([{ v: 'lib', t: 'Relax credit to win new customers' }, { v: 'disc', t: 'Offer a cash discount' }], mode, v => { mode = v; libBox.style.display = v === 'lib' ? '' : 'none'; discBox.style.display = v === 'disc' ? '' : 'none'; draw(); })),
      libBox, discBox));
    discBox.style.display = 'none';
    el.append(firmBox, out, h('div', { class: 'card' }, h('h3', null, 'Where the policy pays: every combination of margin and cost of capital'), heat));
    buildFirms(); draw();
  }

  /* =========================================================== REAL WORLD */
  function renderReal(el) {
    const host = h('div'); el.append(host);
    if (window.S18_REAL) window.S18_REAL(host); else host.append(h('div', { class: 'card' }, 'Data is loading…'));
  }

  /* =========================================================== CONCEPT CHECKS */
  const QUIZ = [
    { q: 'A new credit policy gives a benefit − cost of ₹30,000 at the end of every year, for ever. The cost of capital is 10%. What is the NPV of adopting it today?', opts: ['₹3,00,000', '₹30,000', '₹27,273', '₹3,000'], a: 0,
      why: 'The ₹30,000 recurs every year from t=1, so it is a perpetuity: 30,000 ÷ 0.10 = ₹3,00,000 (class notes). The NPV and the one-year benefit − cost always have the same sign, so they give the same decision.',
      whyWrong: { 1: 'This is one year\'s benefit, not the value today of the benefit every year.', 2: 'This discounts only the first year\'s ₹30,000.', 3: 'This multiplies by r instead of dividing.' } },
    { q: 'Annual sales are ₹120 lakh. Customers pay after 2 months. On average, ₹5 lakh of the sales are never paid and ₹10 lakh is given as discounts. How much is tied up in receivables, by the class convention?', opts: ['₹20 lakh', '₹17.5 lakh', '₹15 lakh', '₹10 lakh'], a: 0,
      why: 'Receivables are measured on gross sales: 120 × 2 ÷ 12 = ₹20 lakh. Defaults and discounts are counted as separate items; they do not reduce the receivables (class notes).',
      whyWrong: { 1: 'This takes the ₹15 lakh of defaults and discounts out of sales first. The class measures receivables on gross sales.', 2: 'This is the defaults and discounts added together, not receivables.', 3: 'This uses one month instead of two.' } },
    { q: 'Receivables of ₹20 lakh are outstanding on every day of the year. The cost of capital is 10%. What is the yearly cost of carrying them?', opts: ['₹2 lakh at the end of the year', '₹20 lakh', '₹0, because the money is received later anyway', '₹0.17 lakh a month, so ₹0.17 lakh'], a: 0,
      why: 'Having ₹20 lakh tied up all year is like borrowing ₹20 lakh for a year. The interest is 20 × 10% = ₹2 lakh, counted at t=1 (class notes).',
      whyWrong: { 1: 'The firm does not lose the ₹20 lakh; it only waits for it. The cost is the interest on the money while it waits.', 2: 'Waiting has a cost: the money could have repaid a loan or been invested.', 3: 'This is one month\'s interest; the balance is tied up for the whole year.' } },
    { q: 'A firm relaxes its credit period from net 30 to net 60. Which of these is a benefit, not a cost?', opts: ['Profit on the new sales', 'More capital tied up in receivables', 'Higher bad debts from less creditworthy customers', 'All three are costs'], a: 0,
      why: 'Relaxing credit attracts new sales. Their profit (sales − cost of goods sold) is the benefit. The costs are more money tied up in receivables and more defaults (slide 254).',
      whyWrong: { 1: 'Money tied up for longer is a cost: it must be financed.', 2: 'Defaults are a cost.', 3: 'The profit on the extra sales is the reason to relax credit at all.' } },
    { q: 'Sales are ₹3.6 million and customers pay after 60 days. The firm offers a discount; 60% of sales now pay on day 10 and the rest on day 60. What is the new collection period?', opts: ['30 days', '35 days', '10 days', '40 days'], a: 0,
      why: 'Collection period = 0.6 × 10 + 0.4 × 60 = 6 + 24 = 30 days. Receivables halve, from 0.6 to 0.3 million (Example 1, slide 259).',
      whyWrong: { 1: '35 is the simple average of 10 and 60; the two groups are not equal in size.', 2: 'Only 60% of sales pay on day 10.', 3: 'This puts 40% on day 10 and 60% on day 60, the wrong way round.' } },
    { q: 'Terms are 1/10 net 30, and the average collection period is 20 days. Every customer pays either on day 10 or on day 30. What share of sales takes the discount?', opts: ['50%', '67%', '33%', '20%'], a: 0,
      why: 'Let x pay on day 10: 10x + 30(1 − x) = 20, so 20x = 10 and x = 50% (Example 4, slide 262).',
      whyWrong: { 1: '67% would give 10 × 0.67 + 30 × 0.33 = 16.7 days.', 2: '33% would give 23.3 days.', 3: '20 is the collection period, not a share.' } },
    { q: 'Longer credit raises sales from ₹3.6 million to ₹4.2 million. Cost of goods sold stays at 3 ÷ 3.6 of sales. What is the profit on the extra sales?', opts: ['₹0.1 million', '₹0.6 million', '₹0.5 million', '₹0.7 million'], a: 0,
      why: 'Extra sales 0.6 million; their cost of goods sold = 0.6 × 3 ÷ 3.6 = 0.5 million; profit = 0.1 million (Example 2, slide 260). The benefit is the profit, not the sales.',
      whyWrong: { 1: 'This counts the whole extra sales as benefit and forgets the cost of making the goods.', 2: 'This is the cost of the extra goods.', 3: '0.7 million is the total profit on 4.2 million of sales, not the extra profit.' } },
    { q: 'Existing customers default on 3% of their sales of ₹3.6 million, and will continue to. New customers bring ₹0.6 million of sales and default on 12%. What extra bad debts should the new policy be charged?', opts: ['₹72,000', '₹1,80,000', '₹1,26,000', '₹1,08,000'], a: 0,
      why: 'Only the incremental default counts: 12% × 0.6 million = ₹72,000 (Example 5). The 3% on the existing sales happens with or without the change.',
      whyWrong: { 1: 'This adds the existing customers\' 3% × 3.6 million, which is not incremental.', 2: 'This applies 3% to all ₹4.2 million of sales.', 3: 'This is the existing customers\' 3% × 3.6 million, which is lost with or without the change.' } },
    { q: 'Examples 2 and 3 differ in one way: in Example 3 the existing customers also start paying after 2 months instead of 1. Why is Example 3\'s benefit ₹45,000 lower (₹40,000 against ₹85,000)?', opts: ['The existing customers\' extra ₹0.3 million of receivables costs 15% a year', 'The existing customers default more', 'Sales are lower in Example 3', 'The new customers pay later in Example 3'], a: 0,
      why: 'Existing sales of 3.6 million at one extra month add 3.6 ÷ 12 = 0.3 million of receivables. At 15% that costs ₹45,000 a year: 85,000 − 45,000 = 40,000.',
      whyWrong: { 1: 'Neither example has defaults.', 2: 'Sales rise to 4.2 million in both.', 3: 'The new customers pay in 2 months in both.' } },
    { q: 'New customers would buy on 60-day credit. The profit margin is 20%, the cost of capital is 12% and a 360-day year is used. What is the highest default rate these customers can have before the new sales stop adding value?', opts: ['18%', '20%', '8%', '12%'], a: 0,
      why: 'Per rupee of new sales: 0.20 − b − 0.12 × 60 ÷ 360 = 0, so b = 0.20 − 0.02 = 18%.',
      whyWrong: { 1: 'This ignores the cost of waiting 60 days for the money.', 2: 'This subtracts the full 12% a year instead of 60 days of it.', 3: '12% is the cost of capital, not a default rate.' } },
    { q: 'A firm earns a 10% margin. New customers would default on 4% of their purchases. The cost of capital is 12% (360-day year). What is the longest they could take to pay before selling to them loses money?', opts: ['180 days', '300 days', '120 days', '60 days'], a: 0,
      why: 'Margin left after defaults = 10% − 4% = 6% of sales. Financing costs 12% × days ÷ 360. Break-even days = 0.06 × 360 ÷ 0.12 = 180.',
      whyWrong: { 1: '300 days forgets the defaults (0.10 × 360 ÷ 0.12).', 2: '120 days uses 0.04 instead of 0.06.', 3: '60 days is not the break-even: at 60 days these sales still leave 6% − 2% = 4 paise a rupee.' } },
    { q: 'A supplier offers 1/10 net 30. A customer can borrow from its bank at 15% a year (effective). Should the customer take the discount?', opts: ['Yes: skipping it costs about 20.1% a year, more than 15%', 'No: 1% is less than 15%', 'Yes, because the simple rate, 18.4%, exceeds 15%', 'It makes no difference'], a: 0,
      why: 'Skipping = paying 1 ÷ 99 for 20 extra days: (1 + 1/99)<sup>365/20</sup> − 1 = 20.13% a year (slide 251 method). The bank is cheaper, so the customer borrows on day 10 and takes the discount.',
      whyWrong: { 1: 'The 1% is for 20 days, not for a year.', 2: 'Right decision, wrong method: 18.4% is the simple rate (1.0101% × 365 ÷ 20). The slide 251 method compounds, giving 20.13%.', 3: 'The costs differ: 20.1% against 15%.' } },
    { q: 'Customers now pay on day 60. A seller with a 12% cost of capital offers a discount for payment on day 10. Sales and defaults will not change. Above what discount does the seller lose money on every customer who takes it?', opts: ['1.67%', '12%', '0.83%', '2%'], a: 0,
      why: 'Being paid 50 days sooner saves 12% × 50 ÷ 360 = 1.67% of the bill. A bigger discount costs more than it saves.',
      whyWrong: { 1: '12% is a yearly rate; the saving is for 50 days only.', 2: '0.83% uses 25 days instead of 50.', 3: '2% is a common discount, but here it would cost more than the 1.67% it saves.' } },
    { q: 'Two firms could tighten credit from 2 months to 1 month, and each would lose 10% of its sales. Which firm is more likely to gain?', opts: ['The one whose cost of goods sold is 90% of sales', 'The one whose cost of goods sold is 40% of sales', 'Both gain equally', 'Neither, because tightening never pays'], a: 0,
      why: 'Tightening gives up the profit on the lost sales and saves the cost of carrying receivables. With a 10% margin the lost profit is small, so the saving is more likely to outweigh it. A 60% margin makes every lost sale expensive.',
      whyWrong: { 1: 'A high-margin firm loses a lot of profit on every sale that leaves.', 2: 'The receivables saving is similar, but the lost profit differs with the margin.', 3: 'Tightening pays when lost profit is smaller than the savings on receivables and bad debts (slide 255).' } },
    { q: 'New customers would pay on day 90 and default on 10% of their purchases. Firm X has a 30% margin and a 10% cost of capital. Firm Y has a 14% margin and a 20% cost of capital. Which firm gains from selling to them (360-day year)?', opts: ['Only Firm X', 'Only Firm Y', 'Both firms', 'Neither firm'], a: 0,
      why: 'Per rupee of new sales: X keeps 0.30 − 0.10 − 0.10 × 90 ÷ 360 = 0.175. Y keeps 0.14 − 0.10 − 0.20 × 90 ÷ 360 = −0.01. The same customers add value for X and destroy it for Y. A high margin absorbs slow and risky customers; a high cost of capital makes waiting expensive.',
      whyWrong: { 1: 'Y\'s 14% margin is almost used up by the 10% bad debts, and waiting 90 days at 20% costs another 5%.', 2: 'Y loses 1 paisa on every rupee of these sales.', 3: 'X keeps 17.5 paise of every rupee of these sales.' } },
    { q: 'Customers now pay on day 60. A 2% discount for paying on day 10 would be taken by half of them. Sales and bad debts would not change. Firm P has a cost of capital of 10% and Firm Q of 18%. For which firm does the discount pay (360-day year)?', opts: ['Only Firm Q', 'Only Firm P', 'Both firms', 'Neither firm'], a: 0,
      why: 'Every rupee paid 50 days sooner saves r × 50 ÷ 360: 1.39% for P and 2.50% for Q. The discount costs 2% of those sales. It pays only for Q. Early cash is worth more to a firm with a high cost of capital, so a discount suits it better.',
      whyWrong: { 1: 'P saves only 1.39% of each early-paid bill, less than the 2% it gives away.', 2: 'P loses 0.61% of each early-paid bill.', 3: 'Q saves 2.50% of each early-paid bill and gives away 2%.' } }];

  function renderConcepts(el) {
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const q = Store.get('icf-quiz', {}); const n = QUIZ.filter((_, i) => q['s18-q' + i]).length; prog.firstChild.style.width = (n / QUIZ.length * 100) + '%'; lab.textContent = `${n} / ${QUIZ.length} answered correctly at least once`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept checks'), h('h2', null, 'Concept checks: the reasoning behind each rule'),
      h('p', { class: 'lede' }, 'Pick an answer to see the explanation. Wrong answers are explained too. These questions test the reasoning behind each rule.'),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab)));
    const box = h('div', { class: 'grid g2' });
    QUIZ.forEach((q, i) => mcq(Object.assign({}, q, { q: `<span class="pill accent">Q${i + 1}</span> ${q.q}` }), box, 's18-q' + i, upd));
    el.append(box);
    upd();
  }

  /* =========================================================== CASES */
  function renderCases(el) {
    const all = window.S18_PROBLEMS;
    const prog = h('div', { class: 'progressbar' }, h('div', { style: { width: '0%' } }));
    const lab = h('span', { class: 'muted' });
    const upd = () => { const st = Store.get('icf-progress', {}); const n = all.filter(p => st[p.id] && st[p.id].solved).length; prog.firstChild.style.width = (n / all.length * 100) + '%'; lab.textContent = `${n} / ${all.length} solved`; };
    el.append(h('div', { class: 'card' }, h('div', { class: 'kicker' }, 'Concept application practice'), h('h2', null, `Apply the concepts: ${all.length} real-world cases`),
      h('p', { class: 'lede', html: 'Each case is a real-world situation that uses several steps of this session. The first two are <b>medium</b>, to warm up; the last three are <b>hard</b>. Work each one out first, then press <b>Check answers</b>. The step-by-step solution unlocks only after you have checked. Enter amounts in ₹ lakh without the ₹ sign or commas (a loss with a minus sign), days as numbers and percentages as numbers (12 for 12%). Answers close to the exact value count as correct: about ±1% for amounts and days (tighter where a common slip lands close) and ±0.05 percentage points for rates. Rounding at intermediate steps is fine.' }),
      h('div', { class: 'row' }, h('div', { style: { flex: 1 } }, prog), lab),
      h('div', { class: 'tblwrap', style: { marginTop: '12px' }, html: '<table class="tbl"><tr><th>Case</th><th>Level</th><th>What it covers</th></tr>' + all.map(p => `<tr><td style="white-space:nowrap"><a href="#" data-prob="${p.id}">${p.code}</a></td><td style="text-align:left">${p.level}</td><td style="text-align:left">${p.covers}</td></tr>`).join('') + '</table>' })));
    $$('a[data-prob]', el).forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#prob-' + a.dataset.prob); t.classList.add('open'); t.scrollIntoView({ behavior: 'smooth' }); }));
    const sec = h('div', { style: { marginTop: '18px' } });
    all.forEach(p => problem(p, sec, upd));
    el.append(sec);
    upd();
  }

  window.S18 = { mount, TABS, go };
})();
