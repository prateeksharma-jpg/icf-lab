/* Session 14: evaluating investments with incremental cash flows.
   Five real-world cases (2 medium, then 3 hard). Every number in a solution is computed from the case data.
   Calculator-friendly: no cash-flow stream longer than three years. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const n2 = (x, d = 2) => (x < 0 ? '−' : '') + F.n(Math.abs(x), d);
  const npv = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  const pvLine = (cf, r) => cf.map((c, t) => t === 0 ? n2(c) : `${n2(c)} ÷ ${F.n(1 + r, 2)}${t > 1 ? `<sup>${t}</sup>` : ''}`).join(' + ').replace(/\+ −/g, '− ');
  const pvVals = (cf, r) => cf.map((c, t) => n2(c / Math.pow(1 + r, t), 4)).join(' + ').replace(/\+ −/g, '− ');

  const problems = [];

  /* ---------------- Case 1 (Medium): which cash flows are incremental? ---------------- */
  problems.push({
    id: 's14-P1', code: 'Case 1', level: 'Medium',
    title: 'A rooftop café for a Udaipur hotel: which cash flows count?',
    covers: 'Incremental cash flows (with minus without) · sunk costs · opportunity cost · cannibalisation and complementary effects · allocated overheads · NPV',
    data: { capex: 30, inflow: 18, rent: 3, cannibal: 2.5, rooms: 1, roomsYrs: 2, sunk: 4, ovh: 1.5, r: 0.12 },
    story: d => `<p><b>Pichola Heritage Hotels</b> is deciding whether to open a rooftop café on its lakeside hotel in Udaipur. All figures are <b>after tax</b>, in <b>₹ lakh</b>, and the café would run for <b>three years</b>:</p>
      <ul><li>Last month the hotel paid a consultant <b>₹${d.sunk} lakh</b> for a feasibility study of the café.</li>
      <li>Fitting out the roof costs <b>₹${d.capex} lakh</b> today. It has no value at the end of year 3.</li>
      <li>The café's own net cash flow (after its operating costs and tax, including the tax saved by depreciating the fit-out) is expected to be <b>₹${d.inflow} lakh</b> a year in years 1–3.</li>
      <li>The roof is now rented to a mobile-tower company for <b>₹${d.rent} lakh</b> a year. The contract can be ended at no cost, and the café needs the whole roof.</li>
      <li>Some guests will eat at the café instead of the hotel's ground-floor restaurant, whose cash flow falls by <b>₹${d.cannibal} lakh</b> a year.</li>
      <li>The rooftop view should attract extra room bookings worth <b>₹${d.rooms} lakh</b> a year, but only in years 1 and 2, while the café is new.</li>
      <li>The accounts office will charge the café <b>₹${d.ovh} lakh</b> a year as its share of head-office costs (security, accounts, electricity of the head office). These costs will not change whether or not the café opens.</li></ul>
      <p>The hotel's discount rate for such a project is <b>${P(d.r, 0)}</b>.</p>`,
    solve(d) {
      const y = t => d.inflow - d.rent - d.cannibal + (t <= d.roomsYrs ? d.rooms : 0);
      const cf = [-d.capex, y(1), y(2), y(3)];
      return { cf, cf0: cf[0], cf1: cf[1], cf3: cf[3], npv: npv(cf, d.r), wrongSunk: npv(cf, d.r) - d.sunk, wrongOvh: npv([cf[0], cf[1] - d.ovh, cf[2] - d.ovh, cf[3] - d.ovh], d.r), wrongOpp: npv([cf[0], cf[1] + d.rent, cf[2] + d.rent, cf[3] + d.rent], d.r) };
    },
    parts: [
      { key: 'cf1', label: '(a) Incremental cash flow in year 1', unit: '₹ lakh' },
      { key: 'cf3', label: '(b) Incremental cash flow in year 3', unit: '₹ lakh' },
      { key: 'npv', label: '(c) NPV of the café', unit: '₹ lakh', tol: 0.02 }],
    hints: ['For each item ask: would this cash flow happen <b>with</b> the café but not <b>without</b> it (or the other way round)? Only those differences count.',
      'Money already spent is gone whatever you decide. Rent you give up is a cost of the café, even though no one writes you a bill for it.',
      'A cost that is only re-labelled (allocated) to the café, while the total does not change, is not incremental.'],
    steps: (d, r) => [
      { t: 'Sort the items', html: tbl(['Item', 'Include?', 'Why'], [
        ['Feasibility study ₹' + d.sunk + ' lakh', 'No', 'Sunk: already paid, and it will not come back whatever the hotel decides.'],
        ['Fit-out ₹' + d.capex + ' lakh today', 'Yes', 'Spent only if the café goes ahead.'],
        ['Café cash flow ₹' + d.inflow + ' lakh a year', 'Yes', 'Exists only with the café.'],
        ['Roof rent ₹' + d.rent + ' lakh a year', 'Yes, as a cost', 'Opportunity cost: without the café the hotel keeps this rent; with it, the rent is lost.'],
        ['Restaurant loses ₹' + d.cannibal + ' lakh a year', 'Yes, as a cost', 'Cannibalisation: a negative side effect on an existing business.'],
        ['Extra room bookings ₹' + d.rooms + ' lakh (years 1–2)', 'Yes, as a benefit', 'Complementary (positive) side effect.'],
        ['Head-office share ₹' + d.ovh + ' lakh a year', 'No', 'Allocated overhead: the total cost is the same with or without the café.']]) },
      { t: 'Incremental cash flows', html: tbl(['Year', '0', '1', '2', '3'], [
        ['Fit-out', n2(-d.capex), '', '', ''],
        ['Café', '', d.inflow, d.inflow, d.inflow],
        ['Roof rent given up', '', n2(-d.rent), n2(-d.rent), n2(-d.rent)],
        ['Restaurant loss', '', n2(-d.cannibal), n2(-d.cannibal), n2(-d.cannibal)],
        ['Extra room bookings', '', '+' + d.rooms, '+' + d.rooms, '']], ['Incremental cash flow', ...r.cf.map(c => '<b>' + n2(c, 1) + '</b>')]) },
      { t: 'NPV at ' + P(d.r, 0), html: `<div class="formula">NPV = ${pvLine(r.cf, d.r)}<br>= ${pvVals(r.cf, d.r)} = <b>₹${n2(r.npv, 2)} lakh</b></div>The NPV is positive, so the café adds value.` },
      { t: 'Extra insight (not asked): how the wrong items flip the decision', html: `Subtracting the sunk study gives ${n2(r.wrongSunk, 2)}; charging the allocated overhead every year gives ${n2(r.wrongOvh, 2)}. Either mistake makes a good project look bad. Forgetting the lost rent gives ${n2(r.wrongOpp, 2)}, which makes it look far better than it is.` }],
    takeaway: (d, r) => `Capital budgeting compares the world <b>with</b> the project to the world <b>without</b> it. Sunk costs and re-labelled overheads are the same in both worlds, so they never count; the rent you give up and the sales you take from your own restaurant are real costs of the project. Here the right list gives an NPV of ₹${n2(r.npv, 2)} lakh, while two common slips would have rejected the café.`
  });

  /* ---------------- Case 2 (Medium): depreciation tax saving and after-tax salvage ---------------- */
  problems.push({
    id: 's14-P2', code: 'Case 2', level: 'Medium',
    title: 'A packaging machine: depreciation tax savings and the sale at the end',
    covers: 'After-tax operating cash flow · depreciation tax saving = tax rate × depreciation · straight-line depreciation to a book salvage value · tax on the gain when the machine is sold · NPV',
    data: { cost: 90, bookSalv: 15, life: 3, sale: 27, ebitda: 40, T: 0.25, r: 0.11 },
    story: d => `<p><b>Rann Foods</b> is buying a pouch-packaging machine for <b>₹${d.cost} lakh</b> today. It will be used for <b>${d.life} years</b> and depreciated on a <b>straight-line</b> basis to a book (salvage) value of <b>₹${d.bookSalv} lakh</b> at the end of year ${d.life}.</p>
      <p>The machine raises Rann's profit before depreciation and tax by <b>₹${d.ebitda} lakh</b> a year in years 1–3. At the end of year 3 Rann expects to sell it for <b>₹${d.sale} lakh</b>. The tax rate is <b>${P(d.T, 0)}</b>, and gains on selling the machine are taxed at the same rate. Rann earns enough profit elsewhere to use every tax saving in the year it arises. The discount rate is <b>${P(d.r, 0)}</b>.</p>`,
    solve(d) {
      const dep = (d.cost - d.bookSalv) / d.life, dts = d.T * dep, at = d.ebitda * (1 - d.T), cgt = d.T * (d.sale - d.bookSalv), salv = d.sale - cgt;
      const cf = [-d.cost, at + dts, at + dts, at + dts + salv];
      return { dep, dts, at, cgt, salv, cf, npv: npv(cf, d.r), noCG: npv(cf, d.r) + cgt / Math.pow(1 + d.r, 3) };
    },
    parts: [
      { key: 'dts', label: '(a) Depreciation tax saving each year', unit: '₹ lakh' },
      { key: 'salv', label: '(b) Cash Rann keeps from selling the machine at the end of year 3, after tax', unit: '₹ lakh' },
      { key: 'npv', label: '(c) NPV of the machine', unit: '₹ lakh' }],
    hints: ['Depreciation each year = (cost − book salvage value) ÷ life. It is not a cash flow, but it lowers tax by tax rate × depreciation.',
      'At the end of year 3 the machine\'s book value is ₹15 lakh. Tax is paid on the gain: (selling price − book value) × tax rate.',
      'Each year: profit before depreciation × (1 − tax rate) + depreciation tax saving. Add the after-tax sale in year 3.'],
    steps: (d, r) => [
      { t: 'Depreciation and its tax saving', html: `Depreciation = (${d.cost} − ${d.bookSalv}) ÷ ${d.life} = ₹${n2(r.dep)} lakh a year.<div class="formula">Depreciation tax saving = ${P(d.T, 0)} × ${n2(r.dep)} = <b>₹${n2(r.dts)} lakh</b> a year</div>Depreciation itself is not paid to anyone. It matters only because it lowers the tax bill.` },
      { t: 'Selling the machine', html: `Book value at the end of year 3 = ₹${d.bookSalv} lakh. Selling for ₹${d.sale} lakh is a gain of ${d.sale} − ${d.bookSalv} = ₹${d.sale - d.bookSalv} lakh, taxed at ${P(d.T, 0)}: tax = ₹${n2(r.cgt)} lakh.<div class="formula">After-tax cash from the sale = ${d.sale} − ${n2(r.cgt)} = <b>₹${n2(r.salv)} lakh</b></div>` },
      { t: 'Cash flows and NPV', html: tbl(['Year', '0', '1', '2', '3'], [
        ['Machine', n2(-d.cost), '', '', ''],
        ['Profit × (1 − ' + P(d.T, 0) + ')', '', n2(r.at), n2(r.at), n2(r.at)],
        ['Depreciation tax saving', '', n2(r.dts), n2(r.dts), n2(r.dts)],
        ['Sale, after tax', '', '', '', n2(r.salv)]], ['Cash flow', ...r.cf.map(c => '<b>' + n2(c) + '</b>')]) +
        `<div class="formula">NPV = ${pvLine(r.cf, d.r)} = <b>₹${n2(r.npv, 2)} lakh</b></div>` },
      { t: 'Extra insight (not asked): forgetting the tax on the sale', html: `Counting the full ₹${d.sale} lakh as cash would give an NPV of ₹${n2(r.noCG, 2)} lakh, overstating the value by ₹${n2(r.noCG - r.npv, 2)} lakh. Had the machine sold for <b>less</b> than its book value, the loss would have <b>saved</b> tax instead.` }],
    takeaway: (d, r) => `Depreciation is an accounting entry, not a payment, but it is worth real money through the tax it saves: here ₹${n2(r.dts)} lakh a year. And a machine sold above its book value does not bring in its full price: the taxman takes ${P(d.T, 0)} of the gain.`
  });

  /* ---------------- Case 3 (Hard): a full project — WDV, working capital, opportunity cost, financing ---------------- */
  problems.push({
    id: 's14-P3', code: 'Case 3', level: 'Hard',
    title: 'A new weaving line: build every cash flow from scratch',
    covers: 'Written-down-value depreciation and its tax saving · working capital built up and released · opportunity cost · sunk cost · financing kept out of the cash flows · tax saving on a loss at sale · NPV',
    data: { I: 10, wdv: 0.20, sales: [20, 25, 25], margin: 0.25, T: 0.25, wc: 0.10, lease: 0.3, sale: 3, sunk: 0.5, loan: 5, kd: 0.09, r: 0.12 },
    story: d => `<p><b>Aravalli Textiles</b> is evaluating a new weaving line in Bhilwara with a life of <b>three years</b>. Figures are in <b>₹ crore</b>.</p>
      <ul><li>The looms cost <b>₹${d.I} crore</b> today. For tax they are depreciated at <b>${P(d.wdv, 0)} a year on the written-down value</b> (book value at the start of each year).</li>
      <li>Sales will be <b>₹${d.sales.join(' crore, ₹')} crore</b> in years 1, 2 and 3. Cash operating costs are <b>${P(1 - d.margin, 0)} of sales</b>.</li>
      <li>Working capital (yarn stock and amounts owed by customers) must be in place before each year's sales: at the end of years 0, 1 and 2 it must equal <b>${P(d.wc, 0)} of the next year's sales</b>. All of it is released at the end of year 3.</li>
      <li>The line will use a shed that Aravalli now leases to a neighbour for <b>₹${d.lease} crore a year after tax</b>; the lease would end if the project goes ahead.</li>
      <li>Last year Aravalli spent <b>₹${d.sunk} crore</b> on a trial run of the looms.</li>
      <li>The looms will be sold for <b>₹${d.sale} crore</b> at the end of year 3. Any gain is taxed, and any loss saves tax, at the same rate.</li>
      <li><b>₹${d.loan} crore</b> of the looms' cost will be paid for with a bank loan at <b>${P(d.kd, 0)}</b> interest.</li></ul>
      <p>The tax rate is <b>${P(d.T, 0)}</b> and Aravalli has other profits to absorb any tax saving. The project's discount rate (its WACC) is <b>${P(d.r, 0)}</b>.</p>`,
    solve(d) {
      const B = [d.I], dep = [];
      for (let t = 0; t < 3; t++) { dep.push(B[t] * d.wdv); B.push(B[t] - dep[t]); }
      const dts = dep.map(x => d.T * x), at = d.sales.map(s => s * d.margin * (1 - d.T));
      const L = [d.wc * d.sales[0], d.wc * d.sales[1], d.wc * d.sales[2], 0], dW = [-L[0], L[0] - L[1], L[1] - L[2], L[2] - L[3]];
      const cgt = d.T * (d.sale - B[3]), salv = d.sale - cgt;
      const cf = [-d.I + dW[0]];
      for (let t = 1; t <= 3; t++) cf.push(at[t - 1] + dts[t - 1] + dW[t] - d.lease + (t === 3 ? salv : 0));
      return { B, dep, dts, dts3: dts[2], at, L, dW, cgt, salv, cf, cf0: cf[0], cf1: cf[1], cf3: cf[3], npv: npv(cf, d.r),
        wrongInt: npv([cf[0], ...cf.slice(1).map(c => c - d.loan * d.kd * (1 - d.T))], d.r) };
    },
    parts: [
      { key: 'dts3', label: '(a) Depreciation tax saving in year 3', unit: '₹ cr' },
      { key: 'salv', label: '(b) Cash from selling the looms at the end of year 3, after tax', unit: '₹ cr' },
      { key: 'cf1', label: '(c) Incremental cash flow in year 1', unit: '₹ cr' },
      { key: 'cf3', label: '(d) Incremental cash flow in year 3', unit: '₹ cr' },
      { key: 'npv', label: '(e) NPV of the weaving line', unit: '₹ cr', tol: 0.02 }],
    hints: ['WDV: depreciation each year = 20% × book value at the start of that year. Book value at the end of year 3 = 10 × 0.8 × 0.8 × 0.8.',
      'The looms sell below their book value, so there is a loss. Tax saved = tax rate × (book value − selling price), and it is added to the selling price.',
      'Working capital: the cash flow is the <b>change</b> in the level. A rise is an outflow; the release at the end is an inflow.',
      'Leave out the trial run (sunk) and the loan and its interest (financing: the discount rate already accounts for how the project is financed). Do not forget the lease income given up.'],
    steps: (d, r) => [
      { t: 'Depreciation (WDV) and its tax saving', html: tbl(['Year', '1', '2', '3'], [
        ['Book value at start', ...r.B.slice(0, 3).map(x => n2(x, 4))],
        ['Depreciation = ' + P(d.wdv, 0) + ' × start value', ...r.dep.map(x => n2(x, 4))],
        ['Book value at end', ...r.B.slice(1).map(x => n2(x, 4))],
        ['Tax saving = ' + P(d.T, 0) + ' × depreciation', ...r.dts.map(x => '<b>' + n2(x, 4) + '</b>')]]) },
      { t: 'Selling the looms', html: `Book value at the end of year 3 = ₹${n2(r.B[3], 4)} crore. Selling for ₹${d.sale} crore is a <b>loss</b> of ${n2(r.B[3] - d.sale, 4)}, which saves tax of ${P(d.T, 0)} × ${n2(r.B[3] - d.sale, 4)} = ₹${n2(-r.cgt, 4)} crore.<div class="formula">After-tax cash from the sale = ${d.sale} + ${n2(-r.cgt, 4)} = <b>₹${n2(r.salv, 4)} crore</b></div>` },
      { t: 'Operating cash flow and working capital', html: `Profit before depreciation = ${P(d.margin, 0)} of sales: ${d.sales.map(s => n2(s * d.margin, 2)).join(', ')}; after tax (× ${F.n(1 - d.T, 2)}): ${r.at.map(x => n2(x, 4)).join(', ')}.<br>` +
        tbl(['End of year', '0', '1', '2', '3'], [['Working capital needed', ...r.L.map(x => n2(x, 2))], ['Cash flow = −(change)', ...r.dW.map(x => n2(x, 2))]]) +
        'Working capital is cash tied up in the business. Building it up is an outflow; getting it back at the end is an inflow.' },
      { t: 'What stays out', html: `The ₹${d.sunk} crore trial run is <b>sunk</b>. The loan and its interest (${P(d.kd, 0)} × ${d.loan} = ₹${n2(d.loan * d.kd, 2)} crore a year) are <b>financing</b> cash flows: the WACC of ${P(d.r, 0)} already reflects the cost of the debt, so subtracting interest again would count it twice. (Subtracting even the after-tax interest, ${n2(d.loan * d.kd, 2)} × (1 − ${P(d.T, 0)}) = ₹${n2(d.loan * d.kd * (1 - d.T), 4)} crore a year, would lower the NPV to ₹${n2(r.wrongInt, 2)} crore.)` },
      { t: 'Incremental cash flows and NPV', html: tbl(['Year', '0', '1', '2', '3'], [
        ['Looms', n2(-d.I), '', '', ''],
        ['Operating cash flow after tax', '', ...r.at.map(x => n2(x, 4))],
        ['Depreciation tax saving', '', ...r.dts.map(x => n2(x, 4))],
        ['Working capital', ...r.dW.map(x => n2(x, 2))],
        ['Lease income given up', '', n2(-d.lease), n2(-d.lease), n2(-d.lease)],
        ['Sale of looms, after tax', '', '', '', n2(r.salv, 4)]], ['Incremental cash flow', ...r.cf.map(c => '<b>' + n2(c, 4) + '</b>')]) +
        `<div class="formula">NPV = ${pvLine(r.cf.map(c => +c.toFixed(4)), d.r)}<br>= ${pvVals(r.cf, d.r)} = <b>₹${n2(r.npv, 2)} crore</b></div>` }],
    takeaway: (d, r) => `A real project NPV is built line by line: operating cash after tax, the tax saved by depreciation, cash tied up in working capital and released later, the income you give up, and the after-tax sale at the end. Financing and sunk costs stay out. Here the line adds ₹${n2(r.npv, 2)} crore of value.`
  });

  /* ---------------- Case 4 (Hard): replacement decision ---------------- */
  problems.push({
    id: 's14-P4', code: 'Case 4', level: 'Hard',
    title: 'Replace an old CNC machine? Think in differences',
    covers: 'With-versus-without (incremental) cash flows · selling the old asset today as an opportunity · tax on gains · incremental depreciation tax saving · the old asset\'s sale value given up at the end · NPV',
    data: { oldBook: 6, oldSaleNow: 8, oldSaleEnd: 1, newCost: 18, newBookSalv: 3, newSaleEnd: 4, saving: 6, T: 0.25, r: 0.10 },
    story: d => `<p><b>Kota Precision Parts</b> runs an old CNC machine. Its book value today is <b>₹${d.oldBook} lakh</b>, and it is depreciated on a straight-line basis to zero over its remaining <b>three years</b>. It could be sold today for <b>₹${d.oldSaleNow} lakh</b>; if kept, it will fetch <b>₹${d.oldSaleEnd} lakh</b> as scrap at the end of year 3.</p>
      <p>A new machine costs <b>₹${d.newCost} lakh</b>, would also be used for three years, and is depreciated on a straight-line basis to a book value of <b>₹${d.newBookSalv} lakh</b>. It would be sold for <b>₹${d.newSaleEnd} lakh</b> at the end of year 3. It cuts operating costs by <b>₹${d.saving} lakh a year</b> (before tax).</p>
      <p>The tax rate is <b>${P(d.T, 0)}</b> on income and on gains from selling machines. Kota has enough other profit to use every tax saving. The discount rate is <b>${P(d.r, 0)}</b>.</p>`,
    solve(d) {
      const gainNow = d.oldSaleNow - d.oldBook, taxNow = d.T * gainNow, cf0 = -d.newCost + d.oldSaleNow - taxNow;
      const depOld = d.oldBook / 3, depNew = (d.newCost - d.newBookSalv) / 3, dDts = d.T * (depNew - depOld), sav = d.saving * (1 - d.T);
      const newEnd = d.newSaleEnd - d.T * (d.newSaleEnd - d.newBookSalv), oldEnd = d.oldSaleEnd - d.T * (d.oldSaleEnd - 0);
      const cf = [cf0, sav + dDts, sav + dDts, sav + dDts + newEnd - oldEnd];
      return { gainNow, taxNow, cf0, depOld, depNew, dDts, sav, newEnd, oldEnd, cf, cf3: cf[3], npv: npv(cf, d.r), noOldSale: npv(cf, d.r) - (d.oldSaleNow - taxNow) };
    },
    parts: [
      { key: 'cf0', label: '(a) Incremental cash flow today (year 0) of replacing the machine (an outflow is negative)', unit: '₹ lakh' },
      { key: 'dDts', label: '(b) Extra depreciation tax saving each year from replacing', unit: '₹ lakh' },
      { key: 'cf3', label: '(c) Incremental cash flow in year 3', unit: '₹ lakh' },
      { key: 'npv', label: '(d) NPV of replacing the machine', unit: '₹ lakh' }],
    hints: ['Compare two worlds: <b>replace</b> (buy new, sell old today) and <b>keep</b> (keep the old machine). Every cash flow is "replace minus keep".',
      'Selling the old machine today above its book value creates a taxable gain of 8 − 6.',
      'Only the <b>extra</b> depreciation matters: new depreciation minus the old machine\'s depreciation you give up.',
      'In year 3: with replacement you sell the new machine; without it you would have sold the old one for scrap. That scrap value (after tax) is given up.'],
    steps: (d, r) => [
      { t: 'Year 0: buy new, sell old', html: `Selling the old machine for ₹${d.oldSaleNow} lakh against a book value of ₹${d.oldBook} lakh is a gain of ₹${n2(r.gainNow)} lakh, taxed at ${P(d.T, 0)}: tax ₹${n2(r.taxNow)} lakh.<div class="formula">Incremental cash flow today = −${d.newCost} + ${d.oldSaleNow} − ${n2(r.taxNow)} = <b>₹${n2(r.cf0)} lakh</b></div>` },
      { t: 'Years 1–3: cost savings and extra depreciation', html: `After-tax cost saving = ${d.saving} × (1 − ${F.n(d.T, 2)}) = ₹${n2(r.sav)} lakh.<br>Depreciation: new (${d.newCost} − ${d.newBookSalv}) ÷ 3 = ₹${n2(r.depNew)} lakh; old ${d.oldBook} ÷ 3 = ₹${n2(r.depOld)} lakh (lost if the old machine is sold).<div class="formula">Extra depreciation tax saving = ${P(d.T, 0)} × (${n2(r.depNew)} − ${n2(r.depOld)}) = <b>₹${n2(r.dDts)} lakh</b> a year</div>` },
      { t: 'Year 3: the two sales', html: `New machine: sold for ${d.newSaleEnd}, book value ${d.newBookSalv}, so tax on the gain = ${P(d.T, 0)} × ${d.newSaleEnd - d.newBookSalv} = ${n2(d.T * (d.newSaleEnd - d.newBookSalv))}: after-tax cash ₹${n2(r.newEnd)} lakh.<br>Old machine (the "keep" world): sold for ${d.oldSaleEnd} against a book value of 0, tax ${n2(d.T * d.oldSaleEnd)}: after-tax cash ₹${n2(r.oldEnd)} lakh, which replacing <b>gives up</b>.<div class="formula">Year 3 = ${n2(r.sav)} + ${n2(r.dDts)} + ${n2(r.newEnd)} − ${n2(r.oldEnd)} = <b>₹${n2(r.cf3)} lakh</b></div>` },
      { t: 'NPV', html: tbl(['Year', '0', '1', '2', '3'], [['Replace minus keep', ...r.cf.map(c => '<b>' + n2(c) + '</b>')]]) + `<div class="formula">NPV = ${pvLine(r.cf, d.r)} = <b>₹${n2(r.npv, 2)} lakh</b></div>Replacing adds value, so Kota should replace the machine.` }],
    takeaway: (d, r) => `A replacement decision is one incremental cash-flow stream: new minus old in every year. The old machine's sale value today is a benefit of replacing (net of tax on the gain), its depreciation and its scrap value are given up, and only the <b>extra</b> tax saving counts. Forget the old machine's sale value today and the ₹${n2(r.npv, 2)} lakh gain turns into a ₹${n2(-r.noOldSale, 2)} lakh loss; forget what replacing gives up (the old machine's depreciation and its scrap value) and the gain is overstated.`
  });

  /* ---------------- Case 5 (Hard): timing and real vs nominal ---------------- */
  problems.push({
    id: 's14-P5', code: 'Case 5', level: 'Hard',
    title: 'Harvest the teak now or wait? Timing, and real versus nominal',
    covers: 'Investment timing: compare the value today of each start date · wait while value grows faster than r · discount nominal cash flows at a nominal rate and real cash flows at a real rate',
    data: { v: [40, 47, 53, 57], r: 0.12, infl: 0.05 },
    story: d => `<p><b>Satpura Timber</b> holds the right to harvest a teak plantation in Madhya Pradesh. It can harvest now or wait, but the right ends after year 3. The net cash from the harvest (sale of timber minus cutting costs, after tax) depends on when it cuts:</p>` +
      tbl(['Harvest at the end of year', '0 (now)', '1', '2', '3'], [['Net cash (₹ crore)', ...d.v]]) +
      `<p>Satpura's discount rate is <b>${P(d.r, 0)}</b>, a <b>nominal</b> rate. Expected inflation is <b>${P(d.infl, 0)}</b> a year. Use (1 + nominal rate) = (1 + real rate) × (1 + inflation).</p>
      <p>Parts (a) and (b): the figures above are <b>nominal</b> (in the rupees of each year). Parts (c) to (e): suppose instead the forester gave the same figures in <b>today's prices</b> (real terms).</p>`,
    solve(d) {
      const pvN = d.v.map((x, t) => x / Math.pow(1 + d.r, t)), rr = (1 + d.r) / (1 + d.infl) - 1, pvR = d.v.map((x, t) => x / Math.pow(1 + rr, t));
      const best = a => a.indexOf(Math.max(...a));
      return { pvN, pv2: pvN[2], bestN: best(pvN), rr, pvR, pv3r: pvR[3], bestR: best(pvR), g: d.v.slice(1).map((x, i) => x / d.v[i] - 1) };
    },
    parts: [
      { key: 'pv2', label: '(a) Nominal figures: value today of harvesting at the end of year 2', unit: '₹ cr' },
      { key: 'bestN', label: '(b) Nominal figures: in which year should Satpura harvest? (0, 1, 2 or 3)', unit: 'year', abs: 0 },
      { key: 'rr', label: '(c) The real discount rate', unit: '%' },
      { key: 'pv3r', label: '(d) Real figures: value today of harvesting at the end of year 3', unit: '₹ cr', tol: 0.004 },
      { key: 'bestR', label: '(e) Real figures: in which year should Satpura harvest?', unit: 'year', abs: 0 }],
    hints: ['A positive-NPV project is not always best started now. Compare the value <b>today</b> of each choice and pick the highest.',
      'Equivalently: waiting one more year pays only if the harvest value grows faster than the discount rate that year.',
      'Real rate = (1.12 ÷ 1.05) − 1.',
      'Figures in today\'s prices must be discounted at the real rate. Nominal figures at the nominal rate. Never mix the two.'],
    steps: (d, r) => [
      { t: 'Nominal figures at the nominal rate', html: tbl(['Harvest year', '0', '1', '2', '3'], [['Net cash', ...d.v], ['Value today at ' + P(d.r, 0), ...r.pvN.map((x, t) => t === r.bestN ? '<b>' + n2(x, 2) + '</b>' : n2(x, 2))], ['Growth from the year before', '–', ...r.g.map(x => P(x, 1))]]) +
        `Value of harvesting in year 2 = ${d.v[2]} ÷ ${F.n(1 + d.r, 2)}<sup>2</sup> = <b>₹${n2(r.pv2)} crore</b>, the highest, so harvest in <b>year ${r.bestN}</b>. The timber grows ${P(r.g[1], 1)} from year 1 to 2 (more than ${P(d.r, 0)}, so wait) but only ${P(r.g[2], 1)} from year 2 to 3 (less than ${P(d.r, 0)}, so stop).` },
      { t: 'The real discount rate', html: `<div class="formula">Real rate = (1 + ${F.n(d.r, 2)}) ÷ (1 + ${F.n(d.infl, 2)}) − 1 = <b>${P(r.rr)}</b></div>(Close to the quick estimate 12% − 5% = 7%, but not equal.)` },
      { t: 'Real figures at the real rate', html: tbl(['Harvest year', '0', '1', '2', '3'], [['Net cash (today\'s prices)', ...d.v], ['Value today at ' + P(r.rr), ...r.pvR.map((x, t) => t === r.bestR ? '<b>' + n2(x, 2) + '</b>' : n2(x, 2))]]) +
        `Value of harvesting in year 3 = ${d.v[3]} ÷ ${F.n(1 + r.rr, 4)}<sup>3</sup> = <b>₹${n2(r.pv3r)} crore</b>. Now even the last year's growth (${P(r.g[2], 1)}) beats the real rate (${P(r.rr)}), so Satpura should wait until <b>year ${r.bestR}</b>.` },
      { t: 'Why the answer changed', html: `In today's prices, a harvest worth ${d.v[3]} in year 3 is worth ${d.v[3]} × 1.05<sup>3</sup> = ₹${n2(d.v[3] * Math.pow(1 + d.infl, 3))} crore in year-3 rupees. Discounting that at 12% gives the same ₹${n2(r.pv3r)} crore. Discounting today's-price figures at the nominal 12% would wrongly favour harvesting early.` }],
    takeaway: (d, r) => `Two lessons. First, "positive NPV" does not mean "do it now": wait as long as the payoff grows faster than the discount rate. Second, the same figures can lead to different answers depending on whether they are in today's prices or future rupees, so always discount real cash flows at a real rate and nominal cash flows at a nominal rate.`
  });

  window.S14_PROBLEMS = problems; // order: Case 1, 2 (medium), then 3, 4, 5 (hard)
})();
