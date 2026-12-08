/* Session 15: unequal lives (EAC), cost of excess capacity, payback, discounted payback, IRR and NPV.
   Five real-world cases (2 medium, then 3 hard). Every number in a solution is computed from the case data.
   Calculator-friendly: uneven cash flows run for at most three years; longer machine lives appear only where
   the annuity formula, or (1 + r)^n − 1, does the work in one step. IRRs of uneven streams are given. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const n2 = (x, d = 2) => (x < 0 ? '−' : '') + F.n(Math.abs(x), d);
  const rs = x => '₹' + F.big(x, 0);
  const npv = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const af = (n, r) => (1 - Math.pow(1 + r, -n)) / r;
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  // payback with cash flows spread evenly over each year (the class convention); r = 0 gives the simple payback
  const payback = (cf, r) => { let c = 0; for (let t = 0; t < cf.length; t++) { const d = cf[t] / Math.pow(1 + r, t); if (t > 0 && c < 0 && c + d >= 0) return { yr: t - 1, short: -c, d, v: t - 1 + (-c) / d }; c += d; } return null; };
  const cum = (cf, r) => { let c = 0; return cf.map((x, t) => (c += x / Math.pow(1 + r, t))); };

  const problems = [];

  /* ---------------- Case 1 (Medium): EAC with unequal lives ---------------- */
  problems.push({
    id: 's15-P1', code: 'Case 1', level: 'Medium',
    title: 'Petrol or electric scooters for a delivery fleet?',
    covers: 'Equipment with unequal lives · present value of all costs over one life · equivalent annual cost (EAC) with the annuity formula',
    data: { pP: 93000, opP: 65000, lP: 4, pE: 125000, opE: 10000, lE: 3, r: 0.12 },
    story: d => `<p><b>Thali Express</b>, a cloud kitchen in Jaipur, gives each of its delivery riders a scooter. A rider covers about 25,000 km a year. It must choose one type of scooter and will keep replacing it with the same type for as long as it is in business.</p>
      ${tbl(['', 'Petrol scooter', 'Electric scooter'], [
        ['Price today', rs(d.pP), rs(d.pE)],
        ['Running cost a year (fuel or electricity, servicing), paid at the end of each year', rs(d.opP), rs(d.opE)],
        ['Life at this distance', d.lP + ' years (about 1,00,000 km)', d.lE + ' years (the battery is worn out after about 75,000 km)']])}
      <p>Ignore resale values: after this much use, neither scooter fetches much. Thali Express discounts at <b>${P(d.r, 0)}</b> a year. Ignore taxes. (The prices and running costs are close to Udaipur figures for December 2026: see the Real-world decisions tab.)</p>`,
    solve(d) {
      const pvP = d.pP + d.opP * af(d.lP, d.r), pvE = d.pE + d.opE * af(d.lE, d.r);
      return { pvP, pvE, eacP: pvP / af(d.lP, d.r), eacE: pvE / af(d.lE, d.r), afP: af(d.lP, d.r), afE: af(d.lE, d.r) };
    },
    parts: [
      { key: 'pvP', label: '(a) Present value of all the costs of one petrol scooter over its life', unit: '₹' },
      { key: 'eacP', label: '(b) Equivalent annual cost (EAC) of the petrol scooter', unit: '₹' },
      { key: 'eacE', label: '(c) Equivalent annual cost (EAC) of the electric scooter', unit: '₹' }],
    hints: ['Step 1 of the class method: add the price today and the present value of the running costs over one life. Equal running costs are an annuity.',
      'Step 2: turn that present value into an equal yearly amount over the same life. Divide by the annuity factor [1 − 1 ÷ (1 + r)<sup>n</sup>] ÷ r for that life.',
      'Do not compare the two present values directly: the petrol scooter covers four years of deliveries, the electric one only three.'],
    steps: (d, r) => [
      { t: 'Annuity factors at ' + P(d.r, 0), html: `<div class="formula">${d.lP} years (petrol): [1 − 1 ÷ ${F.n(1 + d.r, 2)}<sup>${d.lP}</sup>] ÷ ${d.r} = ${F.n(r.afP, 4)}<br>${d.lE} years (electric): [1 − 1 ÷ ${F.n(1 + d.r, 2)}<sup>${d.lE}</sup>] ÷ ${d.r} = ${F.n(r.afE, 4)}</div>` },
      { t: 'Step 1: present value of all costs over one life', html: `<div class="formula">Petrol: ${F.big(d.pP)} + ${F.big(d.opP)} × ${F.n(r.afP, 4)} = <b>${rs(r.pvP)}</b> (covers ${d.lP} years)<br>Electric: ${F.big(d.pE)} + ${F.big(d.opE)} × ${F.n(r.afE, 4)} = ${rs(r.pvE)} (covers ${d.lE} years)</div>These two figures are not yet comparable: the petrol figure pays for ${d.lP} years of deliveries, the electric one for only ${d.lE}.` },
      { t: 'Step 2: spread each present value into equal yearly amounts', html: `<div class="formula">EAC petrol = ${F.big(r.pvP)} ÷ ${F.n(r.afP, 4)} = <b>${rs(r.eacP)}</b> a year<br>EAC electric = ${F.big(r.pvE)} ÷ ${F.n(r.afE, 4)} = <b>${rs(r.eacE)}</b> a year</div>A quicker route gives the same answer: EAC = price ÷ annuity factor + running cost. For petrol, ${F.big(d.pP)} ÷ ${F.n(r.afP, 4)} + ${F.big(d.opP)} = ${rs(r.eacP)}.` },
      { t: 'Decision', html: `The electric scooter costs ${rs(r.eacP - r.eacE)} a year less per rider. Thali Express should choose it.` },
      { t: 'Extra insight (not asked): the cost of running the fleet forever', html: `Because each type is replaced for ever, the present value of all future costs per rider is EAC ÷ r: petrol ${rs(r.eacP / d.r)} and electric ${rs(r.eacE / d.r)}. The ranking is the same as with the EACs, as it must be.` }],
    takeaway: (d, r) => `When two machines do the same job for different lengths of time, compare them per year, not per machine. The electric scooter is the dearer purchase (${rs(d.pE)} against ${rs(d.pP)}) and wears out sooner, but its far lower running cost makes it about ${rs(r.eacP - r.eacE)} a year cheaper per rider. For a fleet of 200 riders that is over ₹${F.n(200 * (r.eacP - r.eacE) / 1e5, 0)} lakh a year.`
  });

  /* ---------------- Case 2 (Medium): payback, discounted payback, NPV ---------------- */
  problems.push({
    id: 's15-P2', code: 'Case 2', level: 'Medium',
    title: 'An online test series for a Kota coaching institute',
    covers: 'Payback period · discounted payback period · NPV · why a payback cut-off can reject a good project',
    data: { cf: [-40, 18, 20, 16], r: 0.14, cut: 2 },
    story: d => `<p><b>Chambal Academy</b>, a coaching institute in Kota, is considering an online test series. It costs <b>₹${-d.cf[0]} lakh</b> today to build. It will then bring in net cash flows of <b>₹${d.cf[1]} lakh</b>, <b>₹${d.cf[2]} lakh</b> and <b>₹${d.cf[3]} lakh</b> in years 1, 2 and 3, after which a new syllabus makes it out of date. The institute's discount rate is <b>${P(d.r, 0)}</b>.</p>
      <p>Assume, as in class, that each year's cash flow comes in evenly over the year, so a payback can fall part-way through a year. Give paybacks in years to two decimals. For the NPV, discount each year's cash flow from the end of that year, as in class.</p>`,
    solve(d) {
      const pb = payback(d.cf, 0), dpb = payback(d.cf, d.r);
      return { pb: pb.v, dpb: dpb.v, npv: npv(d.cf, d.r), pbo: pb, dpbo: dpb, dcf: d.cf.map((c, t) => c / Math.pow(1 + d.r, t)), cum0: cum(d.cf, 0), cumR: cum(d.cf, d.r) };
    },
    parts: [
      { key: 'pb', label: '(a) Payback period', unit: 'years', abs: 0.011 },
      { key: 'dpb', label: '(b) Discounted payback period', unit: 'years', abs: 0.011 },
      { key: 'npv', label: '(c) NPV of the test series', unit: '₹ lakh' }],
    hints: ['Payback: add up the cash flows year by year until the running total turns positive. The fraction of the last year = amount still to recover ÷ that year\'s cash flow.',
      'Discounted payback: do the same with each cash flow first divided by (1 + r)<sup>t</sup>.',
      'NPV = the sum of all the discounted cash flows, including the −40 today.'],
    steps: (d, r) => [
      { t: 'Running totals', html: tbl(['Year', '0', '1', '2', '3'], [
        ['Cash flow', ...d.cf.map(c => n2(c, 0))],
        ['Cumulative cash flow', ...r.cum0.map(c => n2(c, 0))],
        ['Discounted cash flow at ' + P(d.r, 0), ...r.dcf.map(c => n2(c, 3))],
        ['Cumulative discounted cash flow', ...r.cumR.map(c => n2(c, 3))]]) },
      { t: 'Payback', html: `The running total is −${F.n(r.pbo.short, 0)} after year ${r.pbo.yr} and turns positive during year ${r.pbo.yr + 1}.<div class="formula">Payback = ${r.pbo.yr} + ${F.n(r.pbo.short, 0)} ÷ ${F.n(r.pbo.d, 0)} = <b>${F.n(r.pb, 2)} years</b></div>` },
      { t: 'Discounted payback', html: `The discounted running total is −${F.n(r.dpbo.short, 3)} after year ${r.dpbo.yr}; year ${r.dpbo.yr + 1} brings in ${F.n(r.dpbo.d, 3)} in today's money.<div class="formula">Discounted payback = ${r.dpbo.yr} + ${F.n(r.dpbo.short, 3)} ÷ ${F.n(r.dpbo.d, 3)} = <b>${F.n(r.dpb, 2)} years</b></div>It is longer than the simple payback because later rupees are worth less today.` },
      { t: 'NPV', html: `<div class="formula">NPV = −40 + 18 ÷ 1.14 + 20 ÷ 1.14<sup>2</sup> + 16 ÷ 1.14<sup>3</sup> = −40 + ${F.n(r.dcf[1], 3)} + ${F.n(r.dcf[2], 3)} + ${F.n(r.dcf[3], 3)} = <b>₹${n2(r.npv, 2)} lakh</b></div>The NPV equals the last cumulative discounted cash flow. It is positive, so the test series adds value.` },
      { t: 'Extra insight (not asked): a payback rule would reject it', html: `If the institute insisted on getting its money back within ${d.cut} years, it would reject the series (payback ${F.n(r.pb, 2)} years), even though its NPV is positive. A payback rule ignores the time value of money (the discounted version fixes that) and ignores everything after the cut-off, which here is the year-3 cash flow that makes the project worthwhile.` }],
    takeaway: (d, r) => `Payback answers "how fast do we get our money back?", not "does this add value?". Discounting the cash flows makes the payback honest about the time value of money (${F.n(r.dpb, 2)} years instead of ${F.n(r.pb, 2)}), but only the NPV (₹${n2(r.npv, 2)} lakh) counts every cash flow. Use paybacks as a speed and risk signal; decide on NPV.`
  });

  /* ---------------- Case 3 (Hard): NPV vs IRR for mutually exclusive projects ---------------- */
  problems.push({
    id: 's15-P3', code: 'Case 3', level: 'Hard',
    title: 'One production line, two drugs: NPV and IRR disagree',
    covers: 'NPV of each project · IRR ranking (IRRs given) · the crossover rate where the NPV profiles cross · discounted payback · mutually exclusive projects: decide on NPV',
    data: { A: [-100, 20, 96, 35], B: [-100, 70, 40, 35], r: 0.10 },
    story: d => `<p><b>Narmada Pharma</b> in Ahmedabad has one free production line and two ways to use it for the next three years (₹ crore):</p>
      ${tbl(['Project', 'Year 0', 'Year 1', 'Year 2', 'Year 3', 'IRR (given)'], [
        ['A: a speciality drug (slow start, big second year)', n2(d.A[0], 0), d.A[1], d.A[2], d.A[3], P(ICF.Fin.irr(d.A))],
        ['B: a generic copy of an existing drug (fast start)', n2(d.B[0], 0), d.B[1], d.B[2], d.B[3], P(ICF.Fin.irr(d.B))]])}
      <p>The line can do only one of them, so the projects are <b>mutually exclusive</b>. Both are as risky as the company's other business, and its discount rate is <b>${P(d.r, 0)}</b>. For paybacks, each year's cash flow comes in evenly over the year; for NPVs, discount each year's cash flow from the end of that year, as in class.</p>`,
    solve(d) {
      const diff = d.A.map((a, t) => a - d.B[t]);
      const cross = diff[2] / -diff[1] - 1;
      const dpb = payback(d.B, d.r);
      return { npvA: npv(d.A, d.r), npvB: npv(d.B, d.r), cross, dpbB: dpb.v, dpbo: dpb, diff, irrA: ICF.Fin.irr(d.A), irrB: ICF.Fin.irr(d.B), dpbA: payback(d.A, d.r).v, pbA: payback(d.A, 0).v, pbB: payback(d.B, 0).v, dB: d.B.map((c, t) => c / Math.pow(1 + d.r, t)), cB: cum(d.B, d.r) };
    },
    parts: [
      { key: 'npvA', label: '(a) NPV of project A at 10%', unit: '₹ crore', tol: 0.005 },
      { key: 'npvB', label: '(b) NPV of project B at 10%', unit: '₹ crore', tol: 0.005 },
      { key: 'cross', label: '(c) The discount rate at which the two projects have the same NPV (the crossover rate)', unit: '%', tol: 0.0005 },
      { key: 'dpbB', label: '(d) Discounted payback period of project B at 10%', unit: 'years', abs: 0.011 }],
    hints: ['NPV each: discount every cash flow at 10% and add them up. They are close, so keep four decimals until the end.',
      'At the crossover rate NPV(A) = NPV(B). Write NPV(A) − NPV(B) year by year: the year-0 and year-3 terms cancel, because the two projects have the same cash flow in those years.',
      'What is left is (20 − 70) ÷ (1 + r) + (96 − 40) ÷ (1 + r)<sup>2</sup> = 0, that is 50 ÷ (1 + r) = 56 ÷ (1 + r)<sup>2</sup>, which you can solve for 1 + r directly.'],
    steps: (d, r) => [
      { t: 'NPV of each project at ' + P(d.r, 0), html: `<div class="formula">NPV(A) = −100 + 20 ÷ 1.10 + 96 ÷ 1.10<sup>2</sup> + 35 ÷ 1.10<sup>3</sup> = −100 + 18.1818 + 79.3388 + 26.2960 = <b>₹${n2(r.npvA, 2)} crore</b><br>NPV(B) = −100 + 70 ÷ 1.10 + 40 ÷ 1.10<sup>2</sup> + 35 ÷ 1.10<sup>3</sup> = −100 + 63.6364 + 33.0579 + 26.2960 = <b>₹${n2(r.npvB, 2)} crore</b></div>A adds ₹${n2(r.npvA - r.npvB, 2)} crore more value, even though B has the higher IRR (${P(r.irrB)} against ${P(r.irrA)}).` },
      { t: 'The crossover rate', html: `Set NPV(A) = NPV(B). Year by year, A minus B is ${r.diff.map(x => n2(x, 0)).join(', ')}: the year-0 and year-3 terms cancel. Choosing A instead of B means giving up 50 in year 1 to get 56 in year 2. The two NPVs are equal when that swap is worth nothing:<div class="formula">50 ÷ (1 + r) = 56 ÷ (1 + r)<sup>2</sup> &nbsp;⇒&nbsp; 1 + r = 56 ÷ 50 = 1.12 &nbsp;⇒&nbsp; crossover rate = <b>${P(r.cross)}</b></div>Below 12%, A has the higher NPV; above 12%, B does. Check: at 12% both NPVs are ${n2(npv(d.A, 0.12), 2)}.` },
      { t: 'Discounted payback of B', html: tbl(['Year', '0', '1', '2', '3'], [['Discounted cash flow', ...r.dB.map(c => n2(c, 4))], ['Cumulative', ...r.cB.map(c => n2(c, 4))]]) + `<div class="formula">Discounted payback = ${r.dpbo.yr} + ${F.n(r.dpbo.short, 4)} ÷ ${F.n(r.dpbo.d, 4)} = <b>${F.n(r.dpbB, 2)} years</b></div>` },
      { t: 'Decision', html: `At the company's rate of 10%, which is below the 12% crossover, <b>choose A</b>: it has the higher NPV. IRR favours B and so does the simple payback (${F.n(r.pbB, 2)} years for B against ${F.n(r.pbA, 2)} for A), because B's money comes in sooner. Both measures reward speed. But at ${P(d.r, 0)}, A's larger cash flow in year 2 is worth more today than B's head start in year 1, so A creates more value.` },
      { t: 'Extra insight (not asked): discounted payback flips', html: `A's discounted payback is ${F.n(r.dpbA, 2)} years, shorter than B's ${F.n(r.dpbB, 2)}: once the cash flows are discounted, A's large year-2 inflow recovers the investment sooner. Different criteria can rank the same two projects in different ways, which is why the decision rests on NPV.` }],
    takeaway: (d, r) => `For mutually exclusive projects, a higher IRR does not mean more value. IRR is a rate of return; it does not say how many rupees of value a project creates at the company's own discount rate. Whenever the company's rate is below the crossover rate (${P(r.cross, 0)} here), the project whose cash flows come later wins on NPV. Draw the two NPV profiles, find where they cross, and decide on NPV.`
  });

  /* ---------------- Case 4 (Hard): forever replacement, n-year perpetuity, break-even price ---------------- */
  problems.push({
    id: 's15-P4', code: 'Case 4', level: 'Hard',
    title: 'Smart classroom panels for a school chain, replaced for ever',
    covers: 'Present value of costs over one life · cost of using equipment forever with an n-year perpetuity, r<sub>n</sub> = (1 + r)<sup>n</sup> − 1 · EAC and EAC ÷ r · the highest price at which the longer-lived option still wins',
    data: { pA: 40, opA: 6, lA: 4, pB: 65, opB: 4, lB: 6, r: 0.10 },
    story: d => `<p><b>Aravalli Public Schools</b> in Udaipur will equip its 100 classrooms with interactive display panels and keep them equipped <b>for ever</b>. Two suppliers offer a full set of 100 panels (₹ lakh):</p>
      ${tbl(['', 'Supplier A', 'Supplier B'], [
        ['Price of a full set of panels today', d.pA, d.pB],
        ['Maintenance, repairs and electricity a year, paid at the end of each year', d.opA, d.opB],
        ['Life of a set', d.lA + ' years', d.lB + ' years']])}
      <p>A worn-out set is replaced by a new set from the same supplier at the same price, for ever. The school chain discounts at <b>${P(d.r, 0)}</b> a year. Nothing is recovered from an old set.</p>`,
    solve(d) {
      const pvA = d.pA + d.opA * af(d.lA, d.r), rA = Math.pow(1 + d.r, d.lA) - 1, foreverA = pvA + pvA / rA;
      const pvB = d.pB + d.opB * af(d.lB, d.r), eacA = pvA / af(d.lA, d.r), eacB = pvB / af(d.lB, d.r);
      const brk = (eacA - d.opB) * af(d.lB, d.r);
      return { pvA, rA, foreverA, pvB, eacA, eacB, foreverB: eacB / d.r, brk, afA: af(d.lA, d.r), afB: af(d.lB, d.r) };
    },
    parts: [
      { key: 'pvA', label: '(a) Present value of the costs of one set from A over its 4-year life', unit: '₹ lakh' },
      { key: 'foreverA', label: '(b) Present value today of using supplier A for ever', unit: '₹ lakh' },
      { key: 'eacB', label: '(c) Equivalent annual cost of supplier B', unit: '₹ lakh' },
      { key: 'brk', label: '(d) The highest price per set from B (for every set: the first and each replacement) at which the school chain would still choose B', unit: '₹ lakh' }],
    hints: ['Using A for ever means paying the 4-year cost of (a) today, and again at years 4, 8, 12, …: a perpetuity with one payment every four years.',
      'For a payment every 4 years, use the 4-year rate: (1.10)<sup>4</sup> − 1. Value = payment today + payment ÷ 4-year rate. You can check it: it equals EAC ÷ r.',
      'B wins as long as its EAC is no higher than A\'s. Write B\'s EAC as price ÷ (6-year annuity factor) + 4, set it equal to A\'s EAC, and solve for the price.'],
    steps: (d, r) => [
      { t: 'One life of A', html: `<div class="formula">PV(A, one life) = ${d.pA} + ${d.opA} × [1 − 1 ÷ 1.10<sup>4</sup>] ÷ 0.10 = ${d.pA} + ${d.opA} × ${F.n(r.afA, 4)} = <b>₹${n2(r.pvA, 2)} lakh</b></div>` },
      { t: 'A for ever: a perpetuity paid every 4 years', html: `Running A for ever costs ₹${n2(r.pvA, 2)} lakh (in value) today, and the same again at years 4, 8, 12 and so on.<div class="formula">4-year rate = 1.10<sup>4</sup> − 1 = ${P(r.rA, 2)}<br>PV(A for ever) = ${n2(r.pvA, 2)} + ${n2(r.pvA, 2)} ÷ ${F.n(r.rA, 4)} = <b>₹${n2(r.foreverA, 2)} lakh</b></div>Check with the EAC: EAC(A) = ${n2(r.pvA, 2)} ÷ ${F.n(r.afA, 4)} = ${n2(r.eacA, 4)}, and ${n2(r.eacA, 4)} ÷ 0.10 = ${n2(r.eacA / d.r, 2)}. The same answer.` },
      { t: 'EAC of B', html: `<div class="formula">PV(B, one life) = ${d.pB} + ${d.opB} × ${F.n(r.afB, 4)} = ${n2(r.pvB, 2)}<br>EAC(B) = ${n2(r.pvB, 2)} ÷ ${F.n(r.afB, 4)} = <b>₹${n2(r.eacB, 2)} lakh</b> a year</div>EAC(A) is ₹${n2(r.eacA, 2)} lakh, so <b>A is cheaper</b>: B for ever would cost ${n2(r.eacB, 2)} ÷ 0.10 = ₹${n2(r.foreverB, 2)} lakh against ₹${n2(r.foreverA, 2)} lakh for A.` },
      { t: 'Break-even price for B', html: `The same price applies to every set, now and at each replacement, so B's yearly cost = price ÷ ${F.n(r.afB, 4)} + ${d.opB}. B is chosen if this is no more than A's ${n2(r.eacA, 4)}:<div class="formula">price ÷ ${F.n(r.afB, 4)} + ${d.opB} = ${n2(r.eacA, 4)} &nbsp;⇒&nbsp; price = (${n2(r.eacA, 4)} − ${d.opB}) × ${F.n(r.afB, 4)} = <b>₹${n2(r.brk, 2)} lakh</b></div>A discount of ₹${n2(d.pB - r.brk, 2)} lakh on B's price would make the two suppliers equally good.` }],
    takeaway: (d, r) => `When equipment is replaced for ever, the honest comparison is the present value of all future costs, which is the EAC divided by r. B lasts longer and costs less to run, yet at ₹${d.pB} lakh it is too dear: it would win only at ₹${n2(r.brk, 2)} lakh or less. A buyer who knows that number can negotiate.`
  });

  /* ---------------- Case 5 (Hard): cost of excess capacity ---------------- */
  problems.push({
    id: 's15-P5', code: 'Case 5', level: 'Hard',
    title: 'Night work on an idle printer at a Jaipur print shop',
    covers: 'Cost of excess capacity · purchases brought forward and a shorter life · EAC of each life · present value of the extra cost · the yearly cash flow the new use must earn',
    data: { C: 30, r: 0.10, a0: 3, L0: 5, a1: 2, L1: 3 },
    story: d => `<p><b>Pink City Prints</b> in Jaipur runs a large-format digital printer for banners and hoardings during the day. It sits idle at night. A printer costs <b>₹${d.C} lakh</b>, and the price will stay the same in the future. The shop needs this printer for ever.</p>
      <ul><li><b>Without night work</b>, the present printer will be replaced at the end of year ${d.a0}, and every new printer lasts <b>${d.L0} years</b>.</li>
      <li>An advertising agency offers a contract to print through the <b>night, every year, for as long as the shop runs</b>. With the extra use, the present printer must be replaced at the end of year <b>${d.a1}</b>, and every new printer lasts only <b>${d.L1} years</b>.</li></ul>
      <p>The discount rate is <b>${P(d.r, 0)}</b>. Ignore taxes, running costs and resale values.</p>`,
    solve(d) {
      const e0 = d.C / af(d.L0, d.r), e1 = d.C / af(d.L1, d.r);
      const pv0 = e0 / d.r / Math.pow(1 + d.r, d.a0), pv1 = e1 / d.r / Math.pow(1 + d.r, d.a1);
      return { e0, e1, pv0, pv1, cost: pv1 - pv0, need: (pv1 - pv0) * d.r, af0: af(d.L0, d.r), af1: af(d.L1, d.r) };
    },
    parts: [
      { key: 'e0', label: '(a) Equivalent annual cost of a printer that lasts 5 years', unit: '₹ lakh' },
      { key: 'e1', label: '(b) Equivalent annual cost of a printer that lasts 3 years', unit: '₹ lakh' },
      { key: 'cost', label: '(c) Present value today of the cost of using the idle capacity', unit: '₹ lakh' },
      { key: 'need', label: '(d) The smallest equal yearly cash flow, for ever from year 1, that the night work must earn to be worth taking', unit: '₹ lakh' }],
    hints: ['The idle printer is not free: night work brings the next purchase forward and makes every later printer wear out sooner. Its cost = PV of all printer purchases with night work − PV without it.',
      'As in class, replace each purchase with equal yearly EACs over the years that printer is used. A printer bought at the end of year 3 that lasts 5 years becomes EACs in years 4 to 8, and so on for ever.',
      'A stream of EACs from year k + 1 for ever is worth (EAC ÷ r) ÷ (1 + r)<sup>k</sup> today. For (d), a perpetuity C from year 1 is worth C ÷ r.'],
    steps: (d, r) => {
      const R = F.n(1 + d.r, 2), rr = String(d.r);
      return [
        { t: 'EAC of each life', html: `<div class="formula">EAC (${d.L0} years) = ${d.C} ÷ ([1 − 1 ÷ ${R}<sup>${d.L0}</sup>] ÷ ${rr}) = ${d.C} ÷ ${F.n(r.af0, 4)} = <b>₹${n2(r.e0, 2)} lakh</b><br>EAC (${d.L1} years) = ${d.C} ÷ ${F.n(r.af1, 4)} = <b>₹${n2(r.e1, 2)} lakh</b></div>` },
        { t: 'Without night work', html: `Purchases at the end of years ${d.a0}, ${d.a0 + d.L0}, ${d.a0 + 2 * d.L0}, … Each becomes ${d.L0} EACs, so the purchases are the same as ₹${n2(r.e0, 2)} lakh a year from year ${d.a0 + 1} for ever.<div class="formula">PV = (${n2(r.e0, 4)} ÷ ${rr}) ÷ ${R}<sup>${d.a0}</sup> = ${n2(r.e0 / d.r, 2)} ÷ ${F.n(Math.pow(1 + d.r, d.a0), 4)} = ₹${n2(r.pv0, 2)} lakh</div>` },
        { t: 'With night work', html: `Purchases at the end of years ${d.a1}, ${d.a1 + d.L1}, ${d.a1 + 2 * d.L1}, … That is ₹${n2(r.e1, 2)} lakh a year from year ${d.a1 + 1} for ever.<div class="formula">PV = (${n2(r.e1, 4)} ÷ ${rr}) ÷ ${R}<sup>${d.a1}</sup> = ${n2(r.e1 / d.r, 2)} ÷ ${F.n(Math.pow(1 + d.r, d.a1), 4)} = ₹${n2(r.pv1, 2)} lakh</div>` },
        { t: 'Cost of the idle capacity', html: `<div class="formula">Cost = ${n2(r.pv1, 2)} − ${n2(r.pv0, 2)} = <b>₹${n2(r.cost, 2)} lakh</b> today</div>Check with multi-year perpetuities: purchases every ${d.L0} years from year ${d.a0} are worth ${d.C} ÷ ${R}<sup>${d.a0}</sup> × (1 + 1 ÷ (${R}<sup>${d.L0}</sup> − 1)) = ${n2(r.pv0, 2)}; every ${d.L1} years from year ${d.a1}, ${d.C} ÷ ${R}<sup>${d.a1}</sup> × (1 + 1 ÷ (${R}<sup>${d.L1}</sup> − 1)) = ${n2(r.pv1, 2)}.` },
        { t: 'What the night work must earn', html: `A cash flow C a year for ever from year 1 is worth C ÷ ${rr}. It must cover the cost:<div class="formula">C ÷ ${rr} = ${n2(r.cost, 2)} &nbsp;⇒&nbsp; C = ${n2(r.cost, 2)} × ${rr} = <b>₹${n2(r.need, 2)} lakh a year</b></div>If the contract pays less than this, the shop would be wearing out its printers faster than the work pays for them.` }];
    },
    takeaway: (d, r) => `"The printer is idle anyway" is not the same as "using it is free". Extra use brings forward a ₹${d.C} lakh purchase and shortens every future printer's life, which costs Pink City Prints ₹${n2(r.cost, 2)} lakh in today's money. Charge that to the night work: it is worth taking only if it earns more than about ₹${n2(r.need, 2)} lakh a year.`
  });

  window.S15_PROBLEMS = problems;
})();
