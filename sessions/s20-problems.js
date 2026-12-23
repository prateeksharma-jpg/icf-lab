/* Session 20: five real-world cases on the financing decision (2 medium, 3 hard). Original data. */
(function () {
  'use strict';
  const n = (x, d = 2) => (x < -1e-9 ? '−' : '') + Math.abs(x).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d });
  const p = (x, d = 2) => (x < -1e-9 ? '−' : '') + Math.abs(x * 100).toFixed(d) + '%';
  const T = rows => '<div class="tblwrap"><table class="tbl">' + rows.map((r, i) => '<tr>' + r.map((c, j) => i ? `<td${j ? '' : ' style="text-align:left"'}>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';
  const eps = (e, i, t, k) => (e - i) * (1 - t) / k;

  window.S20_PROBLEMS = [
    /* ------------------------------------------------ Case 1 */
    { id: 's20-P1', code: 'Case 1', level: 'Medium', title: 'Moradabad Brass Exports: EPS under three financing plans',
      covers: 'EPS with equity, debt and an equal mix; new shares and interest',
      data: { need: 60, price: 150, n0: 2, r: 0.10, t: 0.25, ebit: 24 },
      story: d => `<p>Moradabad Brass Exports will build a new plant. The plant costs ₹${d.need} crore. The project has already been accepted. The firm must now decide how to pay for it.</p>
        <ul><li>The firm has ${d.n0} crore shares and no debt.</li><li>New shares can be sold at ₹${d.price} each.</li><li>A bank will lend at ${p(d.r, 0)} a year.</li><li>The tax rate is ${p(d.t, 0)}.</li><li>EBIT with the new plant is expected to be ₹${d.ebit} crore a year.</li></ul>
        <p>Find the EPS under each plan. Ignore issue costs.</p>`,
      solve: d => { const f = x => eps(d.ebit, x * d.need * d.r, d.t, d.n0 + (1 - x) * d.need / d.price); return { a: f(0), b: f(1), c: f(0.5) }; },
      parts: [
        { key: 'a', label: '(a) EPS if the plant is financed only with new equity', unit: '₹' },
        { key: 'b', label: '(b) EPS if it is financed only with debt', unit: '₹' },
        { key: 'c', label: '(c) EPS if it is financed half with equity and half with debt', unit: '₹', abs: 0.02 }],
      hints: ['New shares = money raised by equity ÷ issue price.', 'EPS = (EBIT − interest) × (1 − tax rate) ÷ number of shares. The number of shares includes the existing ones.', 'EBIT is the same under all three plans. Only interest and the number of shares change.'],
      steps: (d, r) => [
        { t: 'Interest and shares under each plan', html: `<p>All equity: new shares = 60 ÷ 150 = 0.4 crore. All debt: interest = 10% × 60 = ₹6 crore. Half and half: interest = 10% × 30 = ₹3 crore and new shares = 30 ÷ 150 = 0.2 crore.</p>` },
        { t: 'From EBIT to EPS', html: T([['₹ crore', 'All equity', 'Half and half', 'All debt'], ['EBIT', '24', '24', '24'], ['Interest', '0', '3', '6'], ['Profit before tax', '24', '21', '18'], ['Tax at 25%', '6', '5.25', '4.5'], ['Profit after tax', '18', '15.75', '13.5'], ['Shares (crore)', '2.4', '2.2', '2.0'], ['<b>EPS (₹)</b>', `<b>${n(r.a)}</b>`, `<b>${n(r.c)}</b>`, `<b>${n(r.b)}</b>`]]) },
        { t: 'Compare the plans', html: `<p>The equity plan gives the highest EPS here. Debt keeps the number of shares low, but the interest is large compared with EBIT. At this EBIT the interest effect is stronger.</p>` },
        { t: 'Extra insight (not asked)', html: `<p>The two EPS figures are equal at the EBIT where (EBIT − 6) ÷ 2 = EBIT ÷ 2.4. This gives EBIT = ₹36 crore. The expected EBIT of ₹24 crore is below this point, so equity gives the higher EPS. Above ₹36 crore debt would give the higher EPS.</p>` }],
      takeaway: () => 'Debt does not always raise EPS. It raises EPS only when EBIT is high enough to cover the interest and still leave more for each share. Always compute EPS for each plan before choosing.' },

    /* ------------------------------------------------ Case 2 */
    { id: 's20-P2', code: 'Case 2', level: 'Medium', title: 'Khurja Potteries: financial leverage and a limit on borrowing',
      covers: 'Degree of financial leverage; EPS after a fall in EBIT; debt that keeps DFL within a limit',
      data: { ebit: 480, debt: 1200, r: 0.09, t: 0.25, k: 6, fall: 0.15, lim: 1.5 },
      story: d => `<p>Khurja Potteries makes ceramic tableware. Its figures for this year are below.</p>
        <ul><li>EBIT is ₹${d.ebit} lakh.</li><li>Debt is ₹${n(d.debt, 0)} lakh at ${p(d.r, 0)} a year.</li><li>The firm has ${d.k} lakh shares.</li><li>The tax rate is ${p(d.t, 0)}.</li></ul>
        <p>The owners expect a weak year. EBIT may fall by ${p(d.fall, 0)}. Debt, the interest rate, the tax rate and the number of shares do not change in that year.</p>
        <p>For part (c), go back to this year's EBIT of ₹${d.ebit} lakh. The owners do not want the degree of financial leverage to go above ${d.lim}. Any new debt also costs ${p(d.r, 0)}. Assume that EBIT stays at ₹${d.ebit} lakh.</p>`,
      solve: d => { const I = d.debt * d.r; return { a: d.ebit / (d.ebit - I), b: eps(d.ebit * (1 - d.fall), I, d.t, d.k), c: (d.ebit - d.ebit / d.lim) / d.r }; },
      parts: [
        { key: 'a', label: '(a) Degree of financial leverage (DFL) this year', unit: 'x' },
        { key: 'b', label: '(b) EPS if EBIT falls by 15%', unit: '₹' },
        { key: 'c', label: '(c) Largest total debt that keeps DFL at 1.5 or less', unit: '₹ lakh' }],
      hints: ['DFL = EBIT ÷ (EBIT − interest).', 'You can find the new EPS directly, or use %ΔEPS = DFL × %ΔEBIT. Both give the same answer.', 'For part (c), set 480 ÷ (480 − I) equal to 1.5 and solve for the interest I. Then divide by 9%.'],
      steps: (d, r) => [
        { t: 'Interest and DFL', html: `<p>Interest = 9% × 1,200 = ₹108 lakh.</p><p class="formula">DFL = 480 ÷ (480 − 108) = 480 ÷ 372 = ${n(r.a, 3)}</p>` },
        { t: 'EPS after the fall in EBIT', html: `<p>New EBIT = 480 × 0.85 = ₹408 lakh. Profit before tax = 408 − 108 = ₹300 lakh. Profit after tax = 300 × 0.75 = ₹225 lakh. EPS = 225 ÷ 6 = <b>₹${n(r.b)}</b>.</p>` },
        { t: 'Check with DFL', html: `<p>EPS this year = 372 × 0.75 ÷ 6 = ₹46.50. The change in EPS = 1.2903 × (−15%) = −19.35%. And 46.50 × (1 − 0.1935) = ₹37.50. The two methods agree.</p>` },
        { t: 'Debt limit', html: `<p>480 ÷ (480 − I) = 1.5, so 480 − I = 320 and I = ₹160 lakh.</p><p class="formula">Debt = 160 ÷ 0.09 = ₹${n(r.c)} lakh</p>` },
        { t: 'Extra insight (not asked)', html: `<p>The firm could add about ₹578 lakh of debt and stay within the limit. But the limit uses today's EBIT. If EBIT falls and interest stays the same, DFL rises. In the weak year DFL is already 408 ÷ 300 = 1.36 with the old debt.</p>` }],
      takeaway: () => 'Interest does not fall when EBIT falls. So a 15% fall in EBIT becomes a fall of more than 19% in EPS. Firms that set a limit on leverage should test it with a weak year\'s EBIT as well.' },

    /* ------------------------------------------------ Case 3 */
    { id: 's20-P3', code: 'Case 3', level: 'Hard', title: 'Munnar Hill Resorts: operating, financial and total leverage',
      covers: 'DOL, DFL and DTL; EPS after a fall in sales; the effect of changing fixed costs into variable costs',
      data: { S: 80, v: 0.25, F: 40, D: 75, r: 0.08, t: 0.25, k: 1.5, fall: 0.10, F2: 28, v2: 0.40 },
      story: d => `<p>Munnar Hill Resorts runs three hotels. Hotel demand is cyclical. Families cut holidays when incomes fall. The figures for a normal year are below.</p>
        <ul><li>Sales are ₹${d.S} crore.</li><li>Variable costs are ${p(d.v, 0)} of sales.</li><li>Fixed operating costs are ₹${d.F} crore. These are staff salaries, leases, insurance and depreciation.</li><li>Debt is ₹${d.D} crore at ${p(d.r, 0)} a year.</li><li>The tax rate is ${p(d.t, 0)}. There are ${d.k} crore shares.</li></ul>
        <p>In parts (c) and (d) room prices stay the same. Only the number of guests falls.</p>
        <p>In part (e) the firm considers a new contract. An outside company would run the restaurants and laundry for a fee linked to sales. Fixed operating costs would fall to ₹${d.F2} crore. Variable costs would rise to ${p(d.v2, 0)} of sales.</p>`,
      solve: d => { const C = d.S * (1 - d.v), E = C - d.F, I = d.D * d.r, C2 = d.S * (1 - d.v2), E2 = C2 - d.F2, dtl = C / (E - I); return { a: C / E, a2: dtl, b: eps(C * (1 - d.fall) - d.F, I, d.t, d.k), c: 1 / dtl, d: C2 / (E2 - I) }; },
      parts: [
        { key: 'a', label: '(a) Degree of operating leverage (DOL) in the normal year', unit: 'x' },
        { key: 'a2', label: '(b) Degree of total leverage (DTL) in the normal year', unit: 'x' },
        { key: 'b', label: '(c) EPS if sales fall by 10%', unit: '₹' },
        { key: 'c', label: '(d) Percentage fall in sales that brings EPS to zero (enter a positive number)', unit: '%' },
        { key: 'd', label: '(e) DTL in the normal year under the new contract', unit: 'x' }],
      hints: ['Contribution = sales − variable costs. EBIT = contribution − fixed operating costs.', 'DOL = contribution ÷ EBIT. DFL = EBIT ÷ (EBIT − interest). DTL = DOL × DFL.', '%ΔEPS = DTL × %Δsales. EPS reaches zero when %ΔEPS = −100%.', 'Under the new contract EBIT in the normal year does not change. Only the split between fixed and variable costs changes.'],
      steps: (d, r) => [
        { t: 'Income statement for the normal year', html: `<p>Contribution = 80 × 75% = ₹60 crore. EBIT = 60 − 40 = ₹20 crore. Interest = 8% × 75 = ₹6 crore. Profit before tax = ₹14 crore. Profit after tax = 14 × 0.75 = ₹10.5 crore. EPS = 10.5 ÷ 1.5 = ₹7.00.</p>` },
        { t: 'The three measures', html: `<p class="formula">DOL = 60 ÷ 20 = ${n(r.a, 3)}<br>DFL = 20 ÷ 14 = 1.429<br>DTL = 3 × 1.4286 = 60 ÷ 14 = ${n(r.a2, 3)}</p>` },
        { t: 'EPS after a 10% fall in sales', html: `<p>%ΔEPS = 4.2857 × (−10%) = −42.86%. EPS = 7.00 × (1 − 0.4286) = <b>₹${n(r.b)}</b>.</p><p>Check: sales 72, contribution 54, EBIT 14, profit before tax 8, profit after tax 6, EPS 6 ÷ 1.5 = ₹4.00.</p>` },
        { t: 'The fall in sales that brings EPS to zero', html: `<p>EPS must change by −100%. So %Δsales = −100% ÷ 4.2857 = <b>−${p(r.c)}</b>. Check: contribution falls to 60 × 0.7667 = ₹46 crore. This just covers fixed costs of 40 and interest of 6.</p>` },
        { t: 'The new contract', html: `<p>Contribution = 80 × 60% = ₹48 crore. EBIT = 48 − 28 = ₹20 crore, the same as before. DOL = 48 ÷ 20 = 2.4. DFL is still 1.4286.</p><p class="formula">DTL = 2.4 × 1.4286 = 48 ÷ 14 = ${n(r.d, 3)}</p>` },
        { t: 'Extra insight (not asked)', html: `<p>The contract works in both directions. If sales rise by 10%, EPS rises by 42.86% without the contract and by only 34.29% with it. Lower risk means a smaller gain in a good year.</p>` }],
      takeaway: () => 'A hotel has high fixed costs and cyclical sales, so its operating risk is already high. Debt multiplies this risk. A firm can reduce total leverage by borrowing less or by turning fixed costs into variable costs.' },

    /* ------------------------------------------------ Case 4 */
    { id: 's20-P4', code: 'Case 4', level: 'Hard', title: 'Firozabad Glass Works: point of indifference with existing debt',
      covers: 'Point of indifference when the firm already has debt; EPS in expected and weak years; risk of each plan',
      data: { D0: 50, r0: 0.09, n0: 4, need: 90, price: 60, r: 0.10, t: 0.25, e1: 48, e2: 27 },
      story: d => `<p>Firozabad Glass Works makes bottles for food and medicine firms. It has accepted a project to build a new furnace. The furnace costs ₹${d.need} crore. The money can be raised in two ways.</p>
        <ul><li><b>Equity plan:</b> sell new shares at ₹${d.price} each.</li><li><b>Debt plan:</b> borrow ₹${d.need} crore at ${p(d.r, 0)} a year.</li></ul>
        <p>The firm already has ₹${d.D0} crore of debt at ${p(d.r0, 0)}. This debt stays under both plans. It has ${d.n0} crore shares. The tax rate is ${p(d.t, 0)}.</p>
        <p>EBIT with the furnace is expected to be ₹${d.e1} crore. In a weak year it would be ₹${d.e2} crore.</p>`,
      solve: d => { const i1 = d.D0 * d.r0, i2 = i1 + d.need * d.r, n1 = d.n0 + d.need / d.price, n2 = d.n0, es = (n1 * i2 - n2 * i1) / (n1 - n2);
        return { a: es, b: eps(es, i1, d.t, n1), c: eps(d.e1, i2, d.t, n2) - eps(d.e1, i1, d.t, n1), d: 1 - es / d.e1, e: 1 - eps(d.e2, i2, d.t, n2) / eps(d.e1, i2, d.t, n2) }; },
      parts: [
        { key: 'a', label: '(a) EBIT at the point of indifference', unit: '₹ crore' },
        { key: 'b', label: '(b) EPS at the point of indifference', unit: '₹' },
        { key: 'c', label: '(c) At the expected EBIT, how much higher is EPS under the debt plan than under the equity plan?', unit: '₹', abs: 0.015 },
        { key: 'd', label: '(d) Percentage fall from the expected EBIT that brings the two plans level (enter a positive number)', unit: '%' },
        { key: 'e', label: '(e) Percentage fall in EPS under the debt plan if EBIT is ₹27 crore instead of ₹48 crore (enter a positive number)', unit: '%', tol: 0.002 }],
      hints: ['Interest on the old debt is paid under both plans. It must appear on both sides of the equation.', 'Equity plan: interest 4.5 and shares 4 + 90 ÷ 60. Debt plan: interest 4.5 + 9 and shares 4.', 'Set (EBIT − 4.5) ÷ 5.5 equal to (EBIT − 13.5) ÷ 4. The tax rate cancels.', 'For part (e) use DFL under the debt plan, or work out both EPS figures.'],
      steps: (d, r) => [
        { t: 'Interest and shares', html: `<p>Old interest = 9% × 50 = ₹4.5 crore. Equity plan: new shares = 90 ÷ 60 = 1.5 crore, so 5.5 crore shares and interest of ₹4.5 crore. Debt plan: 4 crore shares and interest of 4.5 + 9 = ₹13.5 crore.</p>` },
        { t: 'Point of indifference', html: `<p class="formula">(EBIT* − 4.5) × 0.75 ÷ 5.5 = (EBIT* − 13.5) × 0.75 ÷ 4</p><p>4 × EBIT* − 18 = 5.5 × EBIT* − 74.25. So 1.5 × EBIT* = 56.25 and <b>EBIT* = ₹${n(r.a)} crore</b>.</p><p>EPS* = (37.5 − 4.5) × 0.75 ÷ 5.5 = <b>₹${n(r.b)}</b>. The debt plan gives the same figure: (37.5 − 13.5) × 0.75 ÷ 4 = ₹4.50.</p>` },
        { t: 'EPS in the expected year and the weak year', html: T([['EPS (₹)', 'Equity plan', 'Debt plan'], ['EBIT 48', '43.5 × 0.75 ÷ 5.5 = 5.932', '34.5 × 0.75 ÷ 4 = 6.469'], ['EBIT 27', '22.5 × 0.75 ÷ 5.5 = 3.068', '13.5 × 0.75 ÷ 4 = 2.531']]) + `<p>At the expected EBIT, debt gives 6.469 − 5.932 = <b>₹${n(r.c)}</b> more for each share.</p>` },
        { t: 'Distance from the point of indifference', html: `<p>(48 − 37.5) ÷ 48 = <b>${p(r.d)}</b>. If EBIT falls by more than this, equity gives the higher EPS.</p>` },
        { t: 'Fall in EPS under the debt plan', html: `<p>EBIT falls by (48 − 27) ÷ 48 = 43.75%. DFL at EBIT 48 = 48 ÷ 34.5 = 1.3913. So EPS falls by 1.3913 × 43.75% = <b>${p(r.e)}</b>. Check: 1 − 2.531 ÷ 6.469 = 60.87%.</p><p>Under the equity plan DFL is only 48 ÷ 43.5 = 1.1034, so EPS falls by 48.28%.</p>` }],
      takeaway: () => 'The point of indifference tells managers which plan gives the higher EPS. The distance from it tells them how safe that answer is. A plan that wins in the expected year can lose in a weak one.' },

    /* ------------------------------------------------ Case 5 */
    { id: 's20-P5', code: 'Case 5', level: 'Hard', title: 'Batala Castings: ROI, the interest rate and ROE',
      covers: 'ROI; ROE under two plans; the condition ROI = r; ROE in a weak year; debt needed for a target ROE',
      data: { E0: 120, D0: 40, need: 80, r: 0.09, t: 0.25, e1: 31.2, e2: 16.8, target: 0.15 },
      story: d => `<p>Batala Castings makes iron parts for tractors. The book value of its equity is ₹${d.E0} crore. It has ₹${d.D0} crore of debt. It has accepted a new foundry project that costs ₹${d.need} crore.</p>
        <ul><li><b>Debt plan:</b> borrow the full ₹${d.need} crore.</li><li><b>Equity plan:</b> raise the full ₹${d.need} crore from new shares.</li></ul>
        <p>All debt, old and new, costs ${p(d.r, 0)} a year. The tax rate is ${p(d.t, 0)}. EBIT for the whole firm is expected to be ₹${d.e1} crore. In a weak year it would be ₹${d.e2} crore.</p>
        <p>ROI and ROE use book values just after the money is raised. In part (e) the firm still has ₹240 crore of total capital. It can choose any mix of debt and equity.</p>`,
      solve: d => { const V = d.E0 + d.D0 + d.need, f = (e, D) => (e - d.r * D) * (1 - d.t) / (V - D), roi = d.e1 / V, x = (d.target / (1 - d.t) - roi) / (roi - d.r); return { a: f(d.e1, d.D0 + d.need), b: f(d.e1, d.D0), c: d.r * V, d: f(d.e2, d.D0 + d.need), e: V * x / (1 + x) }; },
      parts: [
        { key: 'a', label: '(a) ROE under the debt plan at the expected EBIT', unit: '%' },
        { key: 'b', label: '(b) ROE under the equity plan at the expected EBIT', unit: '%' },
        { key: 'c', label: '(c) EBIT at which both plans give the same ROE', unit: '₹ crore' },
        { key: 'd', label: '(d) ROE under the debt plan in the weak year', unit: '%' },
        { key: 'e', label: '(e) Total debt needed for an ROE of 15% at the expected EBIT', unit: '₹ crore' }],
      hints: ['ROI = EBIT ÷ book value of (equity + debt). Total capital is 120 + 40 + 80 = ₹240 crore under both plans.', 'ROE = [ROI + (ROI − r) × D/E] × (1 − t).', 'D/E does not matter when ROI = r. Turn that ROI into an EBIT.', 'For part (e), solve the ROE formula for D/E. Then debt = 240 × (D/E) ÷ (1 + D/E).'],
      steps: (d, r) => [
        { t: 'ROI and D/E', html: `<p>Total capital = ₹240 crore. ROI = 31.2 ÷ 240 = 13%. Debt plan: debt 120, equity 120, D/E = 1. Equity plan: debt 40, equity 200, D/E = 0.2.</p>` },
        { t: 'ROE at the expected EBIT', html: `<p class="formula">Debt plan: [13% + (13% − 9%) × 1] × 0.75 = ${p(r.a)}<br>Equity plan: [13% + (13% − 9%) × 0.2] × 0.75 = ${p(r.b)}</p><p>Check for the debt plan: (31.2 − 10.8) × 0.75 ÷ 120 = 12.75%.</p>` },
        { t: 'EBIT at which the plans are equal', html: `<p>The two plans give the same ROE when ROI = r = 9%. EBIT = 9% × 240 = <b>₹${n(r.c)} crore</b>. Both plans then give 9% × 0.75 = 6.75%.</p>` },
        { t: 'The weak year', html: `<p>ROI = 16.8 ÷ 240 = 7%. This is below the 9% interest rate.</p><p class="formula">ROE = [7% + (7% − 9%) × 1] × 0.75 = ${p(r.d)}</p><p>The equity plan gives [7% − 2% × 0.2] × 0.75 = 4.95%. Debt lowers ROE in the weak year.</p>` },
        { t: 'Debt for a 15% ROE', html: `<p>15% ÷ 0.75 = 20% = 13% + 4% × D/E, so D/E = 1.75. Debt = 240 × 1.75 ÷ 2.75 = <b>₹${n(r.e)} crore</b>. Equity = ₹${n(240 - r.e)} crore.</p>` },
        { t: 'Extra insight (not asked)', html: `<p>With D/E = 1.75, ROE in the weak year is only [7% − 2% × 1.75] × 0.75 = 2.63%. The higher target in a normal year brings a lower ROE in a weak year.</p>` }],
      takeaway: () => 'Debt helps shareholders only when the business earns more than the interest rate. Compare ROI with the interest rate in a weak year as well as in the expected year.' }];
})();
