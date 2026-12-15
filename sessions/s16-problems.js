/* Session 16: IRR pitfalls, profitability index and capital rationing.
   Five real-world cases (2 medium, then 3 hard). Every number in a solution is computed from the case data.
   Calculator-friendly: uneven cash flows run for at most three years; IRRs are given; a perpetuity appears only
   where the class formula C ÷ r does the work in one step. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const R2 = (x, d = 2) => (x < -1e-12 ? '−₹' : '₹') + F.n(Math.abs(x), d);
  const n2 = (x, d = 2) => (x < -1e-12 ? '−' : '') + F.n(Math.abs(x), d);
  const npv = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  // all discount rates between −50% and 300% at which the NPV is zero (a sign-change scan, then bisection)
  function irrs(cf) {
    const out = []; let p = npv(cf, -0.5);
    for (let i = 1; i <= 35000; i++) {
      const r = -0.5 + i / 10000, v = npv(cf, r);
      if (v === 0) { out.push(r); p = v; continue; }
      if (p * v < 0) { let lo = r - 0.0001, hi = r; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; (npv(cf, lo) * npv(cf, m) <= 0) ? (hi = m) : (lo = m); } out.push((lo + hi) / 2); }
      p = v;
    }
    return out;
  }
  const subsets = n => { const out = []; for (let m = 1; m < (1 << n); m++) out.push([...Array(n).keys()].filter(i => m >> i & 1)); return out; };

  const problems = [];

  /* ---------------- Case 1 (Medium): one budget, profitability index ---------------- */
  problems.push({
    id: 's16-P1', code: 'Case 1', level: 'Medium',
    title: 'A hospital chain with ₹30 crore to spend this year',
    covers: 'NPV of a short project · profitability index (PI) = NPV ÷ investment · choosing projects with a fixed budget',
    data: { r: 0.12, B: 30, proj: [
      { k: 'A', n: 'A new wing at the Coimbatore hospital', I: 20, v: 9.0 },
      { k: 'B', n: 'Dialysis centres in three towns', I: 10, v: 6.0 },
      { k: 'C', n: 'A diagnostic laboratory', I: 10, v: 4.0 },
      { k: 'D', n: 'A telemedicine service', cf: [-10, 9, 8] },
      { k: 'E', n: 'A new hospital in Madurai', I: 30, v: 10.5 }] },
    story: d => `<p><b>Nilgiri Hospitals</b>, a hospital chain in Tamil Nadu, has five projects for the coming year. Each one is worth doing on its own. But the board will spend at most <b>₹${d.B} crore</b> this year. Projects cannot be split. Each is done in full or not at all.</p>
      <p>The finance team has already worked out the NPVs of four projects at the chain's discount rate of <b>${P(d.r, 0)}</b> (₹ crore):</p>
      ${tbl(['Project', 'Investment today', 'NPV at ' + P(d.r, 0)], d.proj.filter(p => !p.cf).map(p => [p.k + ': ' + p.n, p.I, F.n(p.v, 2)]))}
      <p>Project <b>D</b> (${d.proj[3].n.toLowerCase()}) costs <b>₹${-d.proj[3].cf[0]} crore</b> today. It will bring in <b>₹${d.proj[3].cf[1]} crore</b> at the end of year 1 and <b>₹${d.proj[3].cf[2]} crore</b> at the end of year 2. Then it ends.</p>
      <p>Use the class definition: profitability index (PI) = NPV ÷ investment today.</p>`,
    solve(d) {
      const pr = d.proj.map(p => p.cf ? { k: p.k, I: -p.cf[0], v: npv(p.cf, d.r) } : { k: p.k, I: p.I, v: p.v });
      pr.forEach(p => { p.pi = p.v / p.I; });
      const D = pr[3];
      let best = null;
      subsets(pr.length).forEach(S => { const c = S.reduce((a, i) => a + pr[i].I, 0); if (c > d.B + 1e-9) return; const v = S.reduce((a, i) => a + pr[i].v, 0); if (!best || v > best.v) best = { S, v, c }; });
      const ord = [...pr.keys()].sort((a, b) => pr[b].pi - pr[a].pi);
      const greedy = []; let used = 0; ord.forEach(i => { if (used + pr[i].I <= d.B + 1e-9) { greedy.push(i); used += pr[i].I; } });
      return { npvD: D.v, piD: D.pi, best: best.v, bestS: best.S, pr, ord, greedy, d1: d.proj[3].cf[1] / (1 + d.r), d2: d.proj[3].cf[2] / Math.pow(1 + d.r, 2) };
    },
    parts: [
      { key: 'npvD', label: '(a) NPV of project D', unit: '₹ crore' },
      { key: 'piD', label: '(b) Profitability index (PI) of project D', unit: 'x', abs: 0.004 },
      { key: 'best', label: '(c) The highest total NPV the chain can get with ₹30 crore', unit: '₹ crore', tol: 0.005 }],
    hints: ['NPV of D: discount the year-1 and year-2 cash flows at 12% and subtract the ₹10 crore paid today.',
      'PI = NPV ÷ investment. It is the NPV earned per rupee of the scarce budget.',
      'Rank the projects by PI and go down the list while money is left. Then check that no other combination that fits in ₹30 crore does better.'],
    steps: (d, r) => [
      { t: 'NPV of project D', html: `<div class="formula">NPV(D) = −10 + 9 ÷ 1.12 + 8 ÷ 1.12<sup>2</sup> = −10 + ${F.n(r.d1, 4)} + ${F.n(r.d2, 4)} = <b>${R2(r.npvD, 2)} crore</b></div>` },
      { t: 'Profitability index of every project', html: tbl(['Project', 'Investment', 'NPV', 'PI = NPV ÷ investment', 'Rank'], r.pr.map(p => [p.k, p.I, F.n(p.v, 2), F.n(p.pi, 3), String(r.ord.indexOf(r.pr.indexOf(p)) + 1)])) + `<div class="formula">PI(D) = ${F.n(r.npvD, 4)} ÷ 10 = <b>${F.n(r.piD, 3)}</b></div>` },
      { t: 'Go down the PI ranking', html: `B has the highest PI: take it (₹10 crore used). A is next: take it (₹30 crore used). Nothing else fits. Total NPV = 6.00 + 9.00 = <b>${R2(r.best, 2)} crore</b>.` },
      { t: 'Check the other combinations that fit', html: tbl(['Combination', 'Investment', 'Total NPV'], [['B + A', '30', F.n(6 + 9, 2)], ['B + D + C', '30', F.n(6 + r.npvD + 4, 2)], ['A + D', '30', F.n(9 + r.npvD, 2)], ['A + C', '30', F.n(13, 2)], ['E alone', '30', F.n(10.5, 2)]]) + `B + A gives the most value: <b>${R2(r.best, 2)} crore</b>. Here the PI ranking found the best choice. B + D + C comes close (${F.n(10 + r.npvD, 2)}), so D's NPV must be worked out carefully.` },
      { t: 'Extra insight (not asked): the biggest NPV is not the best start', html: `Project E has the largest NPV (₹10.5 crore), but it uses the whole budget for 10.5. B and A together use the same ₹30 crore and give ₹15 crore. When money is limited, rank by value per rupee of budget (PI), not by the size of the NPV.` }],
    takeaway: (d, r) => `When the budget is fixed, every rupee should go where it earns the most NPV per rupee. Ranking by PI does that, and here it picks B and A for a total NPV of ${R2(r.best, 2)} crore. Always check the combinations that fill the budget: projects come in whole pieces, so the PI ranking can leave money unused.`
  });

  /* ---------------- Case 2 (Medium): a borrowing-type project ---------------- */
  problems.push({
    id: 's16-P2', code: 'Case 2', level: 'Medium',
    title: 'Extended warranties: money first, costs later',
    covers: 'A project with an inflow first and outflows later (like borrowing) · NPV at different rates · why the usual IRR rule flips',
    data: { prem: 60, c1: 30, c2: 36, r: 0.10, rLow: 0.04 },
    story: d => `<p><b>Cauvery Electronics</b> runs a chain of electronics stores in Bengaluru. It plans to sell a 2-year extended warranty on laptops for ₹6,000 each. It prices the warranty low to win customers. For every 1,000 warranties it sells:</p>
      ${tbl(['', 'Today (t=0)', 'Year 1 (t=1)', 'Year 2 (t=2)'], [['Cash flow (₹ lakh)', '+' + d.prem + ' (warranty prices received)', '−' + d.c1 + ' (expected repairs)', '−' + d.c2 + ' (expected repairs)']])}
      <p>The repairs are paid at the end of each year. The company's cost of capital is <b>${P(d.r, 0)}</b>. The finance team has worked out that the IRR of these cash flows is <b>${P(irrs([d.prem, -d.c1, -d.c2])[0])}</b>. A trainee says: "The IRR is below our ${P(d.r, 0)} cost of capital, so we should reject the warranty plan." Ignore taxes.</p>`,
    solve(d) {
      const cf = [d.prem, -d.c1, -d.c2];
      return { npvR: npv(cf, d.r), npvL: npv(cf, d.rLow), maxC2: (d.prem - d.c1 / (1 + d.r)) * Math.pow(1 + d.r, 2), irr: irrs(cf)[0] };
    },
    parts: [
      { key: 'npvR', label: '(a) NPV of the plan (per 1,000 warranties) at 10%', unit: '₹ lakh' },
      { key: 'npvL', label: '(b) NPV of the same cash flows at 4%', unit: '₹ lakh' },
      { key: 'maxC2', label: '(c) The highest year-2 repair cost (per 1,000 warranties) at which the plan is still worth doing at 10%', unit: '₹ lakh' }],
    hints: ['Discount each cash flow as usual. Here the money comes in first, and the outflows are later.',
      'For (b), the only change is the rate. Notice which way the NPV moves when the rate falls.',
      'For (c), set the NPV at 10% equal to zero and solve for the year-2 cost: 60 − 30 ÷ 1.10 − X ÷ 1.10<sup>2</sup> = 0.'],
    steps: (d, r) => [
      { t: 'NPV at 10%', html: `<div class="formula">NPV = 60 − 30 ÷ 1.10 − 36 ÷ 1.10<sup>2</sup> = 60 − ${F.n(30 / 1.1, 4)} − ${F.n(36 / 1.21, 4)} = <b>${R2(r.npvR, 2)} lakh</b></div>The NPV is positive, so the plan adds value, even though the IRR (${P(r.irr)}) is below 10%. The trainee is wrong.` },
      { t: 'NPV at 4%', html: `<div class="formula">NPV = 60 − 30 ÷ 1.04 − 36 ÷ 1.04<sup>2</sup> = 60 − ${F.n(30 / 1.04, 4)} − ${F.n(36 / 1.0816, 4)} = <b>${R2(r.npvL, 2)} lakh</b></div>A <i>lower</i> rate gives a <i>lower</i> NPV. The usual pattern is reversed. The outflows come later, and a lower rate makes those later outflows weigh more today.` },
      { t: 'Why the IRR rule flips', html: `These cash flows look like a loan to the company: it receives ₹60 lakh today and pays it back, with "interest", through repairs. The IRR of ${P(r.irr)} is the cost of this "loan". Borrowing at ${P(r.irr)} when money is worth ${P(d.r, 0)} to the company is a good deal. So for cash flows that are <b>positive first and negative later</b>, accept when the IRR is <b>below</b> the cost of capital (slide 223, project B).` },
      { t: 'The highest year-2 repair cost', html: `<div class="formula">60 − 30 ÷ 1.10 − X ÷ 1.10<sup>2</sup> = 0 &nbsp;⇒&nbsp; X = (60 − ${F.n(30 / 1.1, 4)}) × 1.21 = <b>${R2(r.maxC2, 2)} lakh</b></div>If year-2 repairs per 1,000 warranties cost more than about ${R2(r.maxC2, 2)} lakh, the plan destroys value at 10%.` },
      { t: 'Extra insight (not asked): the plan makes money even though repairs cost more than the price', html: `The repairs (30 + 36 = ₹66 lakh) cost more than the ₹60 lakh collected. The plan still adds value because the money arrives first and can earn 10% a year until the repairs are paid. Insurance companies work in the same way.` }],
    takeaway: (d, r) => `"Accept if the IRR is above the cost of capital" only works when money goes out first and comes in later. When money comes in first (warranties, insurance, a loan you take), the project is like borrowing, and you accept when its IRR is below the cost of capital. The NPV (${R2(r.npvR, 2)} lakh at 10%) gets this right without any special rule.`
  });

  /* ---------------- Case 3 (Hard): multiple IRRs, more than one cost of capital ---------------- */
  problems.push({
    id: 's16-P3', code: 'Case 3', level: 'Hard',
    title: 'A limestone quarry that must restore the land',
    covers: 'Cash flows that change sign twice · two IRRs and why the IRR rule fails · NPV at several rates · different discount rates for different years · break-even restoration cost',
    data: { cf: [-100, 120, 170, -195], r: 0.12, rLow: 0.03, curve: [0.08, 0.10, 0.12] },
    story: d => `<p><b>Katni Minerals</b> in Madhya Pradesh has won a 3-year lease to mine limestone for cement plants. When the lease ends, the law requires the company to fill the pits and restore the land. This costs a lot. The cash flows are (₹ crore):</p>
      ${tbl(['', 'Today (t=0)', 'Year 1', 'Year 2', 'Year 3'], [['Cash flow', n2(d.cf[0], 0) + ' (equipment, lease)', '+' + d.cf[1], '+' + d.cf[2], n2(d.cf[3], 0) + ' (restoring the land)']])}
      <p>Each year's cash flow comes at the end of that year. The cash flows change sign twice. The analyst finds <b>two IRRs: ${irrs(d.cf).map(x => P(x)).join(' and ')}</b> (given). The company's discount rate for a project like this is <b>${P(d.r, 0)}</b> a year.</p>`,
    solve(d) {
      const cf = d.cf, R = irrs(cf);
      const npvC = cf[0] + cf[1] / (1 + d.curve[0]) + cf[2] / Math.pow(1 + d.curve[1], 2) + cf[3] / Math.pow(1 + d.curve[2], 3);
      const pv12 = cf[0] + cf[1] / (1 + d.r) + cf[2] / Math.pow(1 + d.r, 2);
      return { npvR: npv(cf, d.r), npvL: npv(cf, d.rLow), npvC, maxRest: pv12 * Math.pow(1 + d.r, 3), R, pv12, npv0: npv(cf, 0), npv50: npv(cf, 0.5) };
    },
    parts: [
      { key: 'npvR', label: '(a) NPV of the quarry at 12%', unit: '₹ crore', tol: 0.005 },
      { key: 'npvL', label: '(b) NPV of the quarry at 3%', unit: '₹ crore', abs: 0.02 },
      { key: 'npvC', label: '(c) NPV if each year has its own rate: 8% for the year-1 cash flow, 10% a year for the year-2 cash flow, 12% a year for the year-3 cash flow', unit: '₹ crore', tol: 0.005 },
      { key: 'maxRest', label: '(d) At 12% for every year, the highest restoration cost (year 3) at which the quarry is still worth doing', unit: '₹ crore', tol: 0.002 }],
    hints: ['Discount all four cash flows, including the −195 in year 3. Keep four decimals: the NPV is small next to the cash flows.',
      'With two IRRs there is no single cut-off rate. The NPV is negative below the lower IRR, positive between the two IRRs, and negative above the higher one.',
      'For (c), use a different rate for each year: C<sub>1</sub> ÷ 1.08 + C<sub>2</sub> ÷ 1.10<sup>2</sup> + C<sub>3</sub> ÷ 1.12<sup>3</sup> (slide 227).',
      'For (d), the present value at 12% of everything except the restoration must cover the present value of the restoration cost.'],
    steps: (d, r) => [
      { t: 'NPV at 12%', html: `<div class="formula">NPV = −100 + 120 ÷ 1.12 + 170 ÷ 1.12<sup>2</sup> − 195 ÷ 1.12<sup>3</sup> = −100 + ${F.n(120 / 1.12, 4)} + ${F.n(170 / 1.2544, 4)} − ${F.n(195 / Math.pow(1.12, 3), 4)} = <b>${R2(r.npvR, 2)} crore</b></div>` },
      { t: 'NPV at 3%', html: `<div class="formula">NPV = −100 + 120 ÷ 1.03 + 170 ÷ 1.03<sup>2</sup> − 195 ÷ 1.03<sup>3</sup> = −100 + ${F.n(120 / 1.03, 4)} + ${F.n(170 / Math.pow(1.03, 2), 4)} − ${F.n(195 / Math.pow(1.03, 3), 4)} = <b>${R2(r.npvL, 2)} crore</b></div>A lower rate makes the project <i>worse</i>. At a low rate the restoration bill in year 3 weighs almost its full ₹195 crore today. At 0% the NPV is ${n2(r.npv0, 0)}; at 50% it is ${n2(r.npv50, 2)}.` },
      { t: 'Why the IRR rule cannot decide', html: `The signs go −, +, +, −: two changes of sign, so there can be up to two IRRs (Descartes' rule of signs, as in class). Here there are exactly two: ${r.R.map(x => P(x)).join(' and ')}. Is 12% "above the IRR" or "below the IRR"? Both. The rule "accept if IRR &gt; r" has no meaning here. The NPV profile rises from negative to positive at ${P(r.R[0])} and falls back below zero at ${P(r.R[1])}. At 12% the NPV is positive, so the quarry is worth doing.` },
      { t: 'More than one cost of capital', html: `<div class="formula">NPV = −100 + 120 ÷ 1.08 + 170 ÷ 1.10<sup>2</sup> − 195 ÷ 1.12<sup>3</sup> = −100 + ${F.n(120 / 1.08, 4)} + ${F.n(170 / 1.21, 4)} − ${F.n(195 / Math.pow(1.12, 3), 4)} = <b>${R2(r.npvC, 2)} crore</b></div>With a different rate for each year there is no single rate to compare an IRR with. The NPV simply uses each year's own rate. Here the early inflows are discounted less, so the NPV rises.` },
      { t: 'Break-even restoration cost', html: `PV at 12% of everything except the restoration = −100 + ${F.n(120 / 1.12, 4)} + ${F.n(170 / 1.2544, 4)} = ${F.n(r.pv12, 4)}.<div class="formula">X ÷ 1.12<sup>3</sup> = ${F.n(r.pv12, 4)} &nbsp;⇒&nbsp; X = ${F.n(r.pv12, 4)} × ${F.n(Math.pow(1.12, 3), 6)} = <b>${R2(r.maxRest, 2)} crore</b></div>The quarry is close to the edge: a restoration bill only about ${R2(r.maxRest - 195, 1)} crore higher would wipe out its value at 12%.` }],
    takeaway: (d, r) => `When cash flows change sign more than once, a project can have more than one IRR, and the IRR rule breaks down. Mines, quarries and power plants with clean-up costs at the end look like this. The NPV at the right rate (${R2(r.npvR, 2)} crore at 12%) always gives one clear answer. It also handles a different rate for each year (${R2(r.npvC, 2)} crore), where no single cut-off rate exists.`
  });

  /* ---------------- Case 4 (Hard): two budgets, PI and IRR rankings fail ---------------- */
  problems.push({
    id: 's16-P4', code: 'Case 4', level: 'Hard',
    title: 'Five projects, two budgets: when ranking by PI or IRR fails',
    covers: 'NPV of each project · PI with an investment that comes later (on its present value) · budgets in two years · why ranking by PI or by IRR can fail · finding the best combination',
    data: { r: 0.12, B0: 15, B1: 5, P: [
      { k: 'A', n: 'A faster packaging line', cf: [-10, 14, 2] },
      { k: 'B', n: 'A frozen-snacks range', cf: [-5, 3, 6] },
      { k: 'C', n: 'Exports to the Gulf', cf: [-5, 2, 8] },
      { k: 'D', n: 'A one-season festival gift pack', cf: [-2, 3, 0] },
      { k: 'E', n: 'A second warehouse, built next year', cf: [0, -18, 24] }] },
    story: d => `<p><b>Gomti Foods</b>, a packaged-food company in Lucknow, has five projects (₹ crore; each cash flow at the end of the year):</p>
      ${tbl(['Project', 'Today (t=0)', 'Year 1 (t=1)', 'Year 2 (t=2)', 'IRR (given)'], d.P.map(p => [p.k + ': ' + p.n, n2(p.cf[0], 0), n2(p.cf[1], 0), n2(p.cf[2], 0), P(ICF.Fin.irr(p.cf), 1)]))}
      <p>The discount rate is <b>${P(d.r, 0)}</b>. Projects cannot be split or moved in time. The company can invest at most <b>₹${d.B0} crore today</b>. In <b>year 1</b> it can invest at most <b>₹${d.B1} crore</b> of new money, plus any cash that the projects it has chosen bring in during year 1. Money not spent today cannot be kept for year 1. Use the class definition of the profitability index: NPV ÷ present value of the investment.</p>`,
    solve(d) {
      const pr = d.P.map(p => { const v = npv(p.cf, d.r), inv = p.cf.reduce((a, c, t) => a + (c < 0 ? -c / Math.pow(1 + d.r, t) : 0), 0); return { k: p.k, cf: p.cf, v, inv, pi: v / inv, irr: ICF.Fin.irr(p.cf) }; });
      const feas = S => { const c0 = S.reduce((a, i) => a - pr[i].cf[0], 0), c1 = S.reduce((a, i) => a - pr[i].cf[1], 0); return c0 <= d.B0 + 1e-9 && c1 <= d.B1 + 1e-9; };
      const tot = S => S.reduce((a, i) => a + pr[i].v, 0);
      const greedy = key => { const ord = [...pr.keys()].sort((a, b) => pr[b][key] - pr[a][key]); const S = []; ord.forEach(i => { if (feas([...S, i])) S.push(i); }); return { S, v: tot(S), ord }; };
      let best = null; const all = [];
      subsets(pr.length).forEach(S => { if (!feas(S)) return; const v = tot(S); all.push({ S, v }); if (!best || v > best.v) best = { S, v }; });
      all.sort((a, b) => b.v - a.v);
      const gPI = greedy('pi'), gIRR = greedy('irr');
      return { piE: pr[4].pi, totPI: gPI.v, totIRR: gIRR.v, best: best.v, pr, gPI, gIRR, bestS: best.S, all };
    },
    parts: [
      { key: 'piE', label: '(a) Profitability index of project E (on the present value of its year-1 investment)', unit: 'x', abs: 0.004 },
      { key: 'totPI', label: '(b) A manager ranks the projects by PI. Going down the list, she takes each project that both budgets still allow. What total NPV does she get?', unit: '₹ crore', tol: 0.005 },
      { key: 'totIRR', label: '(c) A second manager does the same, but ranks by IRR. What total NPV does he get?', unit: '₹ crore', tol: 0.005 },
      { key: 'best', label: '(d) The highest total NPV that both budgets allow', unit: '₹ crore', tol: 0.005 }],
    hints: ['First find each project\'s NPV at 12%. Every project lasts at most 2 years.',
      'E invests nothing today. Its investment is ₹18 crore in year 1, worth 18 ÷ 1.12 today. Its PI = NPV ÷ that present value.',
      'Year-1 check: the ₹5 crore budget plus the year-1 cash from the chosen projects must cover E\'s ₹18 crore.',
      'For (d), list every combination that fits both budgets (there are not many) and add up their NPVs.'],
    steps: (d, r) => [
      { t: 'NPV, PI and IRR of each project', html: tbl(['Project', 'NPV at 12%', 'PV of investment', 'PI', 'IRR (given)'], r.pr.map(p => [p.k, F.n(p.v, 4), F.n(p.inv, 4), F.n(p.pi, 3), P(p.irr, 1)])) + `<div class="formula">NPV(E) = −18 ÷ 1.12 + 24 ÷ 1.12<sup>2</sup> = −${F.n(18 / 1.12, 4)} + ${F.n(24 / 1.2544, 4)} = ${F.n(r.pr[4].v, 4)}<br>PI(E) = ${F.n(r.pr[4].v, 4)} ÷ ${F.n(r.pr[4].inv, 4)} = <b>${F.n(r.piE, 3)}</b></div>` },
      { t: 'Ranking by PI', html: `Order: ${r.gPI.ord.map(i => r.pr[i].k).join(', ')}. C and B (₹10 crore today) fit. A would take today's spending to ₹20 crore: no. D fits (₹12 crore). E needs ₹18 crore in year 1, but C, B and D bring in only 2 + 3 + 3 = ₹8 crore, and with the ₹5 crore budget that is ₹13 crore: no.<div class="formula">Total NPV = ${r.gPI.S.map(i => F.n(r.pr[i].v, 4)).join(' + ')} = <b>${R2(r.totPI, 2)} crore</b> (projects ${r.gPI.S.map(i => r.pr[i].k).join(', ')})</div>` },
      { t: 'Ranking by IRR', html: `Order: ${r.gIRR.ord.map(i => r.pr[i].k).join(', ')}. A (₹10 crore) and D (₹12 crore in all) fit. C and B would take today's spending to ₹17 crore: no. E: in year 1, A and D bring in 14 + 3 = ₹17 crore, plus the ₹5 crore budget = ₹22 crore ≥ ₹18 crore: yes.<div class="formula">Total NPV = ${r.gIRR.S.map(i => F.n(r.pr[i].v, 4)).join(' + ')} = <b>${R2(r.totIRR, 2)} crore</b> (projects ${r.gIRR.S.map(i => r.pr[i].k).join(', ')})</div>D has a high IRR (50%) but is tiny: it adds only ${R2(r.pr[3].v, 2)} crore. IRR ignores the size of a project.` },
      { t: 'The best combination', html: 'Every combination that fits both budgets, best first (top six):' + tbl(['Projects', 'Today', 'Year-1 check', 'Total NPV'], r.all.slice(0, 6).map(x => [x.S.map(i => r.pr[i].k).join(' + '), x.S.reduce((a, i) => a - r.pr[i].cf[0], 0) + ' ≤ 15', x.S.includes(4) ? (x.S.filter(i => i !== 4).reduce((a, i) => a + r.pr[i].cf[1], 0) + 5) + ' ≥ 18' : 'no year-1 investment', F.n(x.v, 2)])) + `<div class="formula">Best: ${r.bestS.map(i => r.pr[i].k).join(' + ')} = <b>${R2(r.best, 2)} crore</b></div>A has only the third-highest PI, but its large year-1 cash (₹14 crore) is what makes E affordable.` }],
    takeaway: (d, r) => `When money is short in more than one year, no single ranking is safe. Ranking by PI gave ${R2(r.totPI, 2)} crore and ranking by IRR ${R2(r.totIRR, 2)} crore, but the best mix gives ${R2(r.best, 2)} crore. With several budget limits, check the combinations (or let a spreadsheet's linear programming do it, as in the class file) and pick the one with the highest total NPV.`
  });

  const sg = x => x < 0 ? '−' + (-x) : String(x);
  /* ---------------- Case 5 (Hard): mutually exclusive projects of different size, a rate for each year ---------------- */
  problems.push({
    id: 's16-P5b', code: 'Case 5', level: 'Hard',
    title: 'Mutually exclusive plans of different size with a discount rate for each year',
    covers: 'Mutually exclusive projects of different size (slide 226) · a different discount rate for each year (slide 227) · the NPV of the extra investment · when the two NPV profiles cross (slide 229)',
    data: { S: [-40, 30, 20], L: [-100, 60, 65], r1: 0.08, r2: 0.09, irrS: 0.1754, irrL: 0.1602, irrE: 0.1514 },
    story: d => `<p><b>Chilika Ferries</b> has a licence for one jetty on Chilika Lake in Odisha. It can run one of two tourist boat services from it, not both. All amounts are in ₹ lakh.</p>
      ${tbl(['Plan', 'Today (t=0)', 't=1', 't=2', 'IRR (given)'], [['Small: two boats', sg(d.S[0]), '+' + d.S[1], '+' + d.S[2], P(d.irrS)], ['Large: five boats and a café', sg(d.L[0]), '+' + d.L[1], '+' + d.L[2], P(d.irrL)]])}
      <p>After year 2 the licence ends and neither plan has any value. The right discount rate is <b>${P(d.r1, 0)}</b> for a cash flow one year away. It is <b>${P(d.r2, 0)} a year</b> for a cash flow two years away. So a cash flow at t=2 is divided by ${F.n(1 + d.r2, 2)}<sup>2</sup>.</p>
      <p>The board usually chooses the plan with the higher IRR. The IRR of the extra investment (Large minus Small) is ${P(d.irrE)}, also given.</p>`,
    solve(d) {
      const f = c => c[0] + c[1] / (1 + d.r1) + c[2] / Math.pow(1 + d.r2, 2);
      const E = d.L.map((c, i) => c - d.S[i]);
      const r2star = Math.sqrt(E[2] / (-E[0] - E[1] / (1 + d.r1))) - 1;
      return { nS: f(d.S), nL: f(d.L), nE: f(E), E, r2star };
    },
    parts: [
      { key: 'nS', label: '(a) NPV of the small plan', unit: '₹ lakh' },
      { key: 'nL', label: '(b) NPV of the large plan', unit: '₹ lakh' },
      { key: 'nE', label: '(c) NPV of the extra investment (Large minus Small, year by year)', unit: '₹ lakh', tol: 0.015 },
      { key: 'r2star', label: '(d) Keep the one-year rate at 8%. At what two-year rate (a year) would the two plans have the same NPV?', unit: '%', tol: 0.0005 }],
    hints: ['Discount each year\'s cash flow at that year\'s own rate: t=1 at 1.08, t=2 at 1.09<sup>2</sup>.',
      'The extra investment is Large − Small in each year: −60, +30, +45.',
      'The two plans have the same NPV when the NPV of the extra investment is zero: −60 + 30 ÷ 1.08 + 45 ÷ (1 + r<sub>2</sub>)<sup>2</sup> = 0.',
      'Solve for (1 + r<sub>2</sub>)<sup>2</sup>, then take the square root.'],
    steps: (d, r) => [
      { t: 'NPV of each plan with a rate for each year', html: `<div class="formula">Small: ${sg(d.S[0])} + ${d.S[1]} ÷ ${F.n(1 + d.r1, 2)} + ${d.S[2]} ÷ ${F.n(1 + d.r2, 2)}<sup>2</sup> = ${sg(d.S[0])} + ${F.n(d.S[1] / (1 + d.r1), 4)} + ${F.n(d.S[2] / Math.pow(1 + d.r2, 2), 4)} = <b>${R2(r.nS)} lakh</b><br>
        Large: ${sg(d.L[0])} + ${d.L[1]} ÷ ${F.n(1 + d.r1, 2)} + ${d.L[2]} ÷ ${F.n(1 + d.r2, 2)}<sup>2</sup> = ${sg(d.L[0])} + ${F.n(d.L[1] / (1 + d.r1), 4)} + ${F.n(d.L[2] / Math.pow(1 + d.r2, 2), 4)} = <b>${R2(r.nL)} lakh</b></div>
        With a different rate for each year there is no single rate for an IRR to beat (slide 227). The NPV uses each year's own rate.` },
      { t: 'The extra investment', html: `<div class="formula">Large − Small: ${sg(r.E[0])}, +${r.E[1]}, +${r.E[2]}<br>NPV = ${sg(r.E[0])} + ${r.E[1]} ÷ ${F.n(1 + d.r1, 2)} + ${r.E[2]} ÷ ${F.n(1 + d.r2, 2)}<sup>2</sup> = <b>${R2(r.nE)} lakh</b></div>
        This equals ${F.n(r.nL, 2)} − ${F.n(r.nS, 2)}: the extra ₹${-r.E[0]} lakh in the large plan is itself worth investing. Its IRR (${P(d.irrE)}) is above both rates.` },
      { t: 'Decision', html: `Choose the <b>large plan</b>. The board's habit would pick the small plan (IRR ${P(d.irrS)} against ${P(d.irrL)}) and give up ${R2(r.nE)} lakh of value. The small plan earns a higher rate on a much smaller amount (slide 226).` },
      { t: 'The two-year rate at which the NPVs are equal', html: `<div class="formula">−${-r.E[0]} + ${r.E[1]} ÷ ${F.n(1 + d.r1, 2)} + ${r.E[2]} ÷ (1 + r<sub>2</sub>)<sup>2</sup> = 0<br>(1 + r<sub>2</sub>)<sup>2</sup> = ${r.E[2]} ÷ (${-r.E[0]} − ${F.n(r.E[1] / (1 + d.r1), 4)}) = ${F.n(r.E[2] / (-r.E[0] - r.E[1] / (1 + d.r1)), 5)}<br>r<sub>2</sub> = <b>${P(r.r2star)}</b></div>
        Only if money two years away cost about ${P(r.r2star, 0)} a year would the small plan be as good. With one rate for both years the profiles would cross at ${P(d.irrE)}, the IRR of the extra investment. With the one-year rate fixed at 8%, the two-year rate must reach ${P(r.r2star)}. This is the idea of slide 229: the NPV profiles cross, and which project is better depends on the discount rates, not on which IRR is higher.` }],
    takeaway: (d, r) => `When projects exclude each other, compare their NPVs, or look at the NPV of the extra investment. A higher IRR on a smaller project can be worth less in rupees: here choosing on IRR would cost ${R2(r.nE)} lakh. With a different rate for each year, the IRR has no single hurdle to beat, but the NPV still works.`
  });

  window.S16_PROBLEMS = problems;
})();
