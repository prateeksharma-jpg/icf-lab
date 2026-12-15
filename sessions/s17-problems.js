/* Session 17: working capital, the operating and cash conversion cycles, trade credit, NPV under uncertainty.
   Five real-world cases (2 medium, then 3 hard). Every number in a solution is computed from the case data.
   Calculator-friendly: days use a 365-day year; a perpetuity appears only where the class formula C ÷ r does the work. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const R2 = (x, d = 2) => (x < -1e-12 ? '−₹' : '₹') + F.n(Math.abs(x), d);
  const n2 = (x, d = 2) => (x < -1e-12 ? '−' : '') + F.n(Math.abs(x), d);
  const rs = x => '₹' + F.big(x, 0);
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  // effective annual cost of skipping a d% discount and paying (net − disc) days later
  const skipCost = (d, gap) => Math.pow(1 + d / (1 - d), 365 / gap) - 1;

  const problems = [];

  /* ---------------- Case 1 (Medium): cycles from turnover ratios ---------------- */
  problems.push({
    id: 's17-P1', code: 'Case 1', level: 'Medium',
    title: 'A shoe maker in Agra: from turnover ratios to the cash conversion cycle',
    covers: 'Days from turnover ratios (365 ÷ turnover) · operating cycle = DIO + DSO · cash conversion cycle = DIO + DSO − DPO',
    data: { invT: 5, recT: 7.3, payT: 9.125, rivalCCC: 33 },
    story: d => `<p><b>Kesari Footwear</b> makes leather shoes in Agra. It sells them to shoe shops on credit. Its finance team reports three ratios for the last year:</p>
      ${tbl(['Ratio', 'Times a year'], [['Inventory turnover', String(d.invT)], ['Receivables turnover', String(d.recT)], ['Payables turnover', String(d.payT)]])}
      <p>Use a 365-day year. A rival shoe maker has the same inventory period and the same receivables period as Kesari. But its cash conversion cycle is only <b>${d.rivalCCC} days</b>, because it takes longer to pay its own suppliers.</p>`,
    solve(d) {
      const dio = 365 / d.invT, dso = 365 / d.recT, dpo = 365 / d.payT;
      const oc = dio + dso, ccc = oc - dpo, rivalDPO = oc - d.rivalCCC;
      return { dio, dso, dpo, oc, ccc, rivalDPO, rivalT: 365 / rivalDPO };
    },
    parts: [
      { key: 'oc', label: '(a) Kesari\'s operating cycle', unit: 'days' },
      { key: 'ccc', label: '(b) Kesari\'s cash conversion cycle', unit: 'days' },
      { key: 'rivalT', label: '(c) The rival\'s payables turnover', unit: 'x', abs: 0.01 }],
    hints: ['Each turnover tells you how many times a year the balance is "used up". Days = 365 ÷ turnover.',
      'Operating cycle = days in inventory (DIO) + days to collect from customers (DSO).',
      'For the rival: CCC = OC − DPO, so DPO = OC − 33. Then turn the DPO back into a turnover: 365 ÷ DPO.'],
    steps: (d, r) => [
      { t: 'Turn each ratio into days', html: `<div class="formula">DIO = 365 ÷ ${F.n(d.invT, 3)} = <b>${F.n(r.dio, 2)} days</b><br>DSO = 365 ÷ ${F.n(d.recT, 3)} = <b>${F.n(r.dso, 2)} days</b><br>DPO = 365 ÷ ${F.n(d.payT, 3)} = <b>${F.n(r.dpo, 2)} days</b></div>Shoes wait about ${F.n(r.dio, 0)} days in the store room, shops pay about ${F.n(r.dso, 0)} days after a sale, and Kesari pays its leather suppliers about ${F.n(r.dpo, 0)} days after buying.` },
      { t: 'Operating cycle', html: `<div class="formula">OC = DIO + DSO = ${F.n(r.dio, 2)} + ${F.n(r.dso, 2)} = <b>${F.n(r.oc, 2)} days</b></div>From buying leather to receiving cash for the shoes takes ${F.n(r.oc, 0)} days.` },
      { t: 'Cash conversion cycle', html: `<div class="formula">CCC = DIO + DSO − DPO = ${F.n(r.oc, 2)} − ${F.n(r.dpo, 2)} = <b>${F.n(r.ccc, 2)} days</b></div>Kesari pays its suppliers on day ${F.n(r.dpo, 0)} but receives cash on day ${F.n(r.oc, 0)}. For ${F.n(r.ccc, 0)} days its own money is tied up in leather, shoes and unpaid bills.` },
      { t: 'The rival\'s payables turnover', html: `<div class="formula">DPO = OC − CCC = ${F.n(r.oc, 2)} − ${d.rivalCCC} = ${F.n(r.rivalDPO, 2)} days<br>Payables turnover = 365 ÷ ${F.n(r.rivalDPO, 2)} = <b>${F.n(r.rivalT, 2)} times a year</b></div>A lower payables turnover means the firm pays its suppliers less often, that is, later.` },
      { t: 'Extra insight (not asked): what a negative cycle would need', html: `With the same inventory and receivables periods, Kesari's cycle would turn negative only if it paid suppliers after more than ${F.n(r.oc, 0)} days (a payables turnover below ${F.n(365 / r.oc, 2)}). Small leather suppliers in Agra are unlikely to accept that. Firms such as Amazon reach a negative cycle by selling fast and collecting cash at once, as well as by paying late.` }],
    takeaway: (d, r) => `The three turnover ratios are the cash conversion cycle in disguise: 365 ÷ each ratio gives the days. Kesari's cycle of ${F.n(r.ccc, 0)} days means its own money funds every pair of shoes for almost three months. A rival with the same stock and collection periods but better terms from suppliers needs far less money to run the same business.`
  });

  /* ---------------- Case 2 (Medium): cost of skipping a trade discount ---------------- */
  problems.push({
    id: 's17-P2', code: 'Case 2', level: 'Medium',
    title: 'A knitwear exporter in Tiruppur: the cost of skipping an early-payment discount',
    covers: 'Trade credit terms "2/10 net 40" · the effective annual cost of skipping a discount · borrowing to pay early',
    data: { bill: 500000, d: 0.02, disc: 10, net: 40, bank: 0.13 },
    story: d => `<p><b>Noyyal Knitwear</b> in Tiruppur buys cotton yarn worth <b>${rs(d.bill)}</b> today (t=0). The yarn mill's terms are <b>${d.d * 100}/${d.disc} net ${d.net}</b>.</p>
      <p>Noyyal has no spare cash this month. Its bank will lend it money at <b>${P(d.bank, 0)} a year</b>. This is an effective annual rate. For part of a year, ₹1 borrowed grows to 1.13<sup>days ÷ 365</sup>. Use a 365-day year.</p>`,
    solve(d) {
      const early = d.bill * (1 - d.d), gap = d.net - d.disc;
      const per = d.d / (1 - d.d), ear = skipCost(d.d, gap);
      const intr = early * (Math.pow(1 + d.bank, gap / 365) - 1);
      return { early, gap, per, ear, intr, save: d.bill - early - intr };
    },
    parts: [
      { key: 'early', label: '(a) The amount Noyyal must pay if it pays on day 10', unit: '₹' },
      { key: 'ear', label: '(b) The effective annual cost of skipping the discount and paying on day 40', unit: '%', tol: 0.0005 },
      { key: 'save', label: '(c) Noyyal borrows from the bank on day 10 to pay early, and repays the loan with interest on day 40. How much does it save, on day 40, compared with paying the full bill on day 40?', unit: '₹' }],
    hints: ['"2/10 net 40": a 2% discount if Noyyal pays within 10 days; otherwise the full bill is due on day 40.',
      'Skipping the discount is like borrowing the discounted amount from the mill for 30 days and paying 2% of the bill as interest. Interest ÷ amount borrowed = 2 ÷ 98 for 30 days.',
      'Turn a 30-day rate into an annual rate by compounding: (1 + rate)<sup>365/30</sup> − 1.',
      'Bank interest for 30 days on the amount paid on day 10 = amount × (1.13<sup>30/365</sup> − 1).'],
    steps: (d, r) => [
      { t: 'Read the terms', html: `<div class="formula">Pay by day ${d.disc}: ${rs(d.bill)} × (1 − ${F.n(d.d, 2)}) = <b>${rs(r.early)}</b><br>Or pay by day ${d.net}: ${rs(d.bill)}</div>` },
      { t: 'What skipping the discount really costs', html: `Waiting from day ${d.disc} to day ${d.net} (${r.gap} days) costs ${rs(d.bill - r.early)} extra on a payment of ${rs(r.early)}:
        <div class="formula">Rate for ${r.gap} days = ${F.big(d.bill - r.early)} ÷ ${F.big(r.early)} = ${P(r.per, 4)}<br>Effective annual cost = (1 + ${F.n(r.per, 6)})<sup>365/${r.gap}</sup> − 1 = <b>${P(r.ear)}</b></div>
        There are 365 ÷ ${r.gap} = ${F.n(365 / r.gap, 3)} such periods in a year, and the rate compounds over them.` },
      { t: 'Borrow from the bank to pay early', html: `<div class="formula">Loan on day ${d.disc} = ${rs(r.early)}<br>Interest for ${r.gap} days = ${F.big(r.early)} × (${F.n(1 + d.bank, 2)}<sup>${r.gap}/365</sup> − 1) = ${rs(r.intr)}<br>Repay on day ${d.net}: ${rs(r.early + r.intr)}, against ${rs(d.bill)} if it had skipped the discount<br>Saving = ${F.big(d.bill)} − ${F.big(r.early + r.intr)} = <b>${rs(r.save)}</b></div>` },
      { t: 'Extra insight (not asked): the rule', html: `Take the discount whenever money can be borrowed for less than the cost of skipping it: ${P(d.bank, 0)} &lt; ${P(r.ear)} here. Skipping the discount is an expensive loan from the yarn mill.` }],
    takeaway: (d, r) => `A "2% discount" sounds small, but it is earned for paying only ${r.gap} days early. As a yearly rate it is about ${P(r.ear, 0)}, well above what most firms pay their banks. This is why buyers who can borrow cheaply almost always take such discounts.`
  });

  /* ---------------- Case 3 (Hard): working capital and the cycle from the financial statements ---------------- */
  problems.push({
    id: 's17-P3', code: 'Case 3', level: 'Hard',
    title: 'An electrical-goods maker in Banswara: working capital and the cycle from its accounts',
    covers: 'Working capital = current assets − current liabilities · average balances · DIO on COGS · DSO on revenue · purchases = COGS + ending − beginning inventory · DPO on purchases · cash conversion cycle',
    data: { rev: 876, cogs: 657,
      b25: { cash: 18, ar: 118, inv: 98, pre: 5, ap: 70, std: 35, acc: 14 },
      b26: { cash: 20, ar: 146, inv: 118, pre: 6, ap: 84, std: 40, acc: 16, fa: 400, ltd: 180, eq: 370 } },
    story: d => `<p><b>Vagad Electricals</b> makes fans and switches in Banswara, Rajasthan. Its accounts for the year to 31 March 2026 are below (₹ crore). Use a 365-day year and average balances, as in class.</p>
      ${tbl(['Profit and loss, year to 31 Mar 2026', '₹ crore'], [['Revenue (all sales on credit)', d.rev], ['Cost of goods sold (COGS)', d.cogs]])}
      ${tbl(['Balance sheet items', '31 Mar 2025', '31 Mar 2026'], [
        ['Cash', d.b25.cash, d.b26.cash], ['Accounts receivable', d.b25.ar, d.b26.ar], ['Inventory', d.b25.inv, d.b26.inv], ['Prepaid expenses', d.b25.pre, d.b26.pre],
        ['Machinery and buildings', '', d.b26.fa], ['Accounts payable', d.b25.ap, d.b26.ap], ['Short-term bank loan', d.b25.std, d.b26.std], ['Accrued expenses (wages due)', d.b25.acc, d.b26.acc],
        ['Long-term loan', '', d.b26.ltd], ['Owners\' equity', '', d.b26.eq]])}`,
    solve(d) {
      const a = d.b25, b = d.b26;
      const ca = b.cash + b.ar + b.inv + b.pre, cl = b.ap + b.std + b.acc;
      const avI = (a.inv + b.inv) / 2, avR = (a.ar + b.ar) / 2, avP = (a.ap + b.ap) / 2;
      const dio = avI / (d.cogs / 365), dso = avR / (d.rev / 365), pur = d.cogs + b.inv - a.inv, dpo = avP / (pur / 365);
      return { ca, cl, wc: ca - cl, avI, avR, avP, dio, dso, pur, dpo, oc: dio + dso, ccc: dio + dso - dpo, dpoCogs: avP / (d.cogs / 365) };
    },
    parts: [
      { key: 'wc', label: '(a) Working capital on 31 March 2026', unit: '₹ crore' },
      { key: 'dio', label: '(b) Days inventory outstanding (DIO)', unit: 'days' },
      { key: 'dso', label: '(c) Days sales outstanding (DSO)', unit: 'days' },
      { key: 'pur', label: '(d) Purchases during the year', unit: '₹ crore' },
      { key: 'dpo', label: '(e) Days payables outstanding (DPO)', unit: 'days' },
      { key: 'ccc', label: '(f) Cash conversion cycle', unit: 'days', tol: 0.005 }],
    hints: ['Working capital uses the current items only: cash, receivables, inventory, prepaid expenses; payables, the short-term loan and accrued expenses. Machinery, the long-term loan and equity are not part of it.',
      'Average inventory = (beginning + ending) ÷ 2. DIO = average inventory ÷ COGS per day. DSO = average receivables ÷ revenue per day.',
      'Purchases = COGS + ending inventory − beginning inventory. Inventory grew, so the firm bought more than it used.',
      'DPO = average payables ÷ purchases per day (not COGS per day).'],
    steps: (d, r) => [
      { t: 'Working capital', html: `<div class="formula">Current assets = ${d.b26.cash} + ${d.b26.ar} + ${d.b26.inv} + ${d.b26.pre} = ${r.ca}<br>Current liabilities = ${d.b26.ap} + ${d.b26.std} + ${d.b26.acc} = ${r.cl}<br>Working capital = ${r.ca} − ${r.cl} = <b>₹${r.wc} crore</b></div>Positive: the firm can meet its short-term bills, but ₹${r.wc} crore of capital is tied up in running the business.` },
      { t: 'Days inventory outstanding', html: `<div class="formula">Average inventory = (${d.b25.inv} + ${d.b26.inv}) ÷ 2 = ${F.n(r.avI, 1)}<br>COGS per day = ${d.cogs} ÷ 365 = ${F.n(d.cogs / 365, 4)}<br>DIO = ${F.n(r.avI, 1)} ÷ ${F.n(d.cogs / 365, 4)} = <b>${F.n(r.dio, 2)} days</b></div>Inventory is carried at cost, so it is compared with COGS, not with revenue.` },
      { t: 'Days sales outstanding', html: `<div class="formula">Average receivables = (${d.b25.ar} + ${d.b26.ar}) ÷ 2 = ${F.n(r.avR, 1)}<br>Revenue per day = ${d.rev} ÷ 365 = ${F.n(d.rev / 365, 4)}<br>DSO = ${F.n(r.avR, 1)} ÷ ${F.n(d.rev / 365, 4)} = <b>${F.n(r.dso, 2)} days</b></div>` },
      { t: 'Purchases', html: `<div class="formula">Purchases = COGS + ending inventory − beginning inventory = ${d.cogs} + ${d.b26.inv} − ${d.b25.inv} = <b>₹${r.pur} crore</b></div>The firm used goods costing ${d.cogs} and added ${d.b26.inv - d.b25.inv} to its stock, so it bought ${r.pur}.` },
      { t: 'Days payables outstanding', html: `<div class="formula">Average payables = (${d.b25.ap} + ${d.b26.ap}) ÷ 2 = ${F.n(r.avP, 1)}<br>Purchases per day = ${r.pur} ÷ 365 = ${F.n(r.pur / 365, 4)}<br>DPO = ${F.n(r.avP, 1)} ÷ ${F.n(r.pur / 365, 4)} = <b>${F.n(r.dpo, 2)} days</b></div>Payables are bills for purchases, so they are compared with purchases. Using COGS here would give ${F.n(r.dpoCogs, 2)} days.` },
      { t: 'Cash conversion cycle', html: `<div class="formula">OC = ${F.n(r.dio, 2)} + ${F.n(r.dso, 2)} = ${F.n(r.oc, 2)} days<br>CCC = ${F.n(r.oc, 2)} − ${F.n(r.dpo, 2)} = <b>${F.n(r.ccc, 2)} days</b></div>` }],
    takeaway: (d, r) => `Working capital (₹${r.wc} crore) and the cash conversion cycle (${F.n(r.ccc, 0)} days) are closely related: both measure money tied up in stock and in customers' unpaid bills, less the credit that suppliers give. Working capital also includes cash, prepaid expenses and short-term loans, so the two are not the same measure. Analysts compute both from the annual report exactly as here: average balances, COGS for inventory, revenue for receivables, purchases for payables.`
  });

  /* ---------------- Case 4 (Hard): a shorter cycle is not always better ---------------- */
  problems.push({
    id: 's17-P4', code: 'Case 4', level: 'Hard',
    title: 'A cycle-parts maker in Ludhiana: the cash conversion cycle and the cost of supplier credit',
    covers: 'DIO from inventory turnover · CCC · cost of skipping a discount on "2/10 net 60" · how taking the discount changes the CCC · break-even discount for a given bank rate',
    data: { invT: 8, dso: 35, d: 0.02, disc: 10, net: 60, bank: 0.11 },
    story: d => `<p><b>Sutlej Cycle Parts</b> in Ludhiana makes chains and gears. Steel is the only thing it buys on credit. It buys all its steel from one mill on terms of <b>${d.d * 100}/${d.disc} net ${d.net}</b>. Today it always skips the discount and pays on day ${d.net}.</p>
      <p>Its inventory turnover is <b>${d.invT}</b> times a year. Its customers, bicycle makers, pay on average <b>${d.dso} days</b> after a sale. Use a 365-day year.</p>
      <p>The firm's bank will lend at <b>${P(d.bank, 0)} a year</b> (an effective annual rate: for part of a year, ₹1 borrowed grows to 1.11<sup>days ÷ 365</sup>). The owner says: "Paying on day ${d.net} keeps our cash conversion cycle short. A shorter cycle is always better."</p>`,
    solve(d) {
      const dio = 365 / d.invT, gap = d.net - d.disc;
      const cccNow = dio + d.dso - d.net, cccDisc = dio + d.dso - d.disc;
      const ear = skipCost(d.d, gap);
      const x = Math.pow(1 + d.bank, gap / 365) - 1, dStar = x / (1 + x);
      return { dio, gap, cccNow, cccDisc, ear, x, dStar };
    },
    parts: [
      { key: 'cccNow', label: '(a) The cash conversion cycle today, paying on day 60', unit: 'days', abs: 0.4 },
      { key: 'ear', label: '(b) The effective annual cost of skipping the discount', unit: '%', tol: 0.0005 },
      { key: 'cccDisc', label: '(c) The cash conversion cycle if the firm takes the discount and pays on day 10', unit: 'days' },
      { key: 'dStar', label: '(d) Keep the 10 and 60 days. What discount (in %, to 2 decimals) would make skipping it cost exactly the bank\'s 11% a year?', unit: '%', tol: 0.00012 }],
    hints: ['DIO = 365 ÷ inventory turnover. All steel comes from the one mill, so the firm\'s DPO is the day on which it pays.',
      'Skipping the discount: pay 100 on day 60 instead of 98 on day 10. That is 2 ÷ 98 for 50 days, compounded 365 ÷ 50 times a year.',
      'For (d), work backwards. A 50-day rate x costs 11% a year if (1 + x)<sup>365/50</sup> = 1.11, so x = 1.11<sup>50/365</sup> − 1.',
      'The 50-day rate on "d% off" is d ÷ (1 − d). Solve d ÷ (1 − d) = x for d: d = x ÷ (1 + x).'],
    steps: (d, r) => [
      { t: 'The cycle today', html: `<div class="formula">DIO = 365 ÷ ${d.invT} = ${F.n(r.dio, 3)} days<br>CCC = DIO + DSO − DPO = ${F.n(r.dio, 3)} + ${d.dso} − ${d.net} = <b>${F.n(r.cccNow, 2)} days</b></div>` },
      { t: 'What paying on day 60 costs', html: `<div class="formula">Rate for ${r.gap} days = 2 ÷ 98 = ${P(d.d / (1 - d.d), 4)}<br>Effective annual cost = (1 + ${F.n(d.d / (1 - d.d), 6)})<sup>365/${r.gap}</sup> − 1 = <b>${P(r.ear)}</b></div>` },
      { t: 'The cycle if the firm takes the discount', html: `<div class="formula">CCC = ${F.n(r.dio, 3)} + ${d.dso} − ${d.disc} = <b>${F.n(r.cccDisc, 2)} days</b></div>The cycle becomes ${r.gap} days longer, so the firm must find ${r.gap} days more of financing. It can borrow it from the bank at ${P(d.bank, 0)}.` },
      { t: 'The break-even discount', html: `<div class="formula">50-day rate that costs 11% a year: x = ${F.n(1 + d.bank, 2)}<sup>${r.gap}/365</sup> − 1 = ${P(r.x, 4)}<br>d ÷ (1 − d) = x &nbsp;⇒&nbsp; d = x ÷ (1 + x) = ${F.n(r.x, 6)} ÷ ${F.n(1 + r.x, 6)} = <b>${P(r.dStar, 3)}</b></div>With a discount of only ${P(r.dStar, 2)}, skipping it would cost the same as the bank loan. The mill offers 2%, so skipping is much dearer.` },
      { t: 'Decision', html: `Take the discount and borrow from the bank. Skipping costs ${P(r.ear)} a year; the bank charges ${P(d.bank, 0)}. The cash conversion cycle rises from ${F.n(r.cccNow, 1)} to ${F.n(r.cccDisc, 1)} days, yet the firm is better off: it replaces a ${P(r.ear, 1)} loan from the mill with an ${P(d.bank, 0)} loan from the bank.` }],
    takeaway: (d, r) => `A shorter cash conversion cycle is good only if the credit that shortens it is cheap. Credit from a supplier that offers a discount is not free: here it costs about ${P(r.ear, 0)} a year. Walmart and Apple are different: their suppliers give them long payment periods because Walmart controls the shelf space and Apple places very large orders (slides 238 and 249). Credit that is given freely like that is what makes a negative cycle valuable.`
  });

  /* ---------------- Case 5 (Hard): NPV under uncertainty ---------------- */
  problems.push({
    id: 's17-P5', code: 'Case 5', level: 'Hard',
    title: 'An oil block in Barmer: a test well with three possible results',
    covers: 'NPV under uncertainty (slide 234) · three outcomes · deciding at year 1 on each branch · value at year 1 with a perpetuity · the most the firm should pay for the rights · break-even probability',
    data: { rights: 22, well: 8, pBig: 0.3, pSmall: 0.3, dev: 300, cfBig: 50, cfSmall: 20, sell: 24, r: 0.125 },
    story: d => `<p><b>Luni Petroleum</b> can buy the rights to an oil block in Barmer, Rajasthan, for <b>₹${d.rights} crore</b>. It must also drill a test well today for <b>₹${d.well} crore</b>. The result will be known in one year (t=1). All amounts are in ₹ crore, and there are no taxes. The discount rate is <b>${P(d.r, 1)}</b>.</p>
      ${tbl(['Result at t=1', 'Chance', 'If the field is developed'], [
        ['Large find', P(d.pBig, 0), `Spend ${d.dev} at t=1; then ${d.cfBig} a year for ever from t=2`],
        ['Small find', P(d.pSmall, 0), `Spend ${d.dev} at t=1; then ${d.cfSmall} a year for ever from t=2`],
        ['Dry well', P(1 - d.pBig - d.pSmall, 0), 'Nothing to develop']])}
      <p>After a small find, Luni has a second choice. It can sell the rights to a larger company for <b>₹${d.sell} crore</b> at t=1. After a large find it will not sell.</p>`,
    solve(d) {
      const vBig = -d.dev + d.cfBig / d.r, devSmall = -d.dev + d.cfSmall / d.r;
      const vSmall = Math.max(devSmall, d.sell);
      const ev1 = d.pBig * vBig + d.pSmall * vSmall;
      const npv = -(d.rights + d.well) + ev1 / (1 + d.r);
      const maxRights = ev1 / (1 + d.r) - d.well;
      const pStar = ((d.rights + d.well) * (1 + d.r) - d.pSmall * vSmall) / vBig;
      const npvWrong = -(d.rights + d.well) + (d.pBig * vBig + d.pSmall * devSmall) / (1 + d.r);
      return { vBig, devSmall, vSmall, ev1, npv, maxRights, pStar, npvWrong };
    },
    parts: [
      { key: 'vBig', label: '(a) The value at t=1 of a large find, after the development spending', unit: '₹ crore' },
      { key: 'vSmall', label: '(b) The value at t=1 of a small find, if Luni makes the better choice', unit: '₹ crore' },
      { key: 'npv', label: '(c) The NPV today of buying the rights and drilling the test well', unit: '₹ crore', abs: 0.05 },
      { key: 'maxRights', label: '(d) The most Luni should pay for the rights', unit: '₹ crore', tol: 0.005 },
      { key: 'pStar', label: '(e) Keep the chance of a small find at 30% and the price of the rights at ₹22 crore. At what chance of a large find is the NPV exactly zero?', unit: '%', tol: 0.0005 }],
    hints: ['Draw the tree: today −30; at t=1 three branches. Value each branch at t=1 first, as in the class oil example.',
      'A perpetuity of C a year starting at t=2 is worth C ÷ r at t=1.',
      'Small find: compare developing (−300 + 20 ÷ 0.125) with selling for 24. A firm takes the better one.',
      'NPV = −30 + [0.3 × value(large) + 0.3 × value(small) + 0.4 × 0] ÷ 1.125. For (d), find the rights price that makes the NPV zero.'],
    steps: (d, r) => [
      { t: 'Large find, valued at t=1', html: `<div class="formula">−${d.dev} + ${d.cfBig} ÷ ${d.r} = −${d.dev} + ${F.n(d.cfBig / d.r, 2)} = <b>${R2(r.vBig)} crore</b></div>` },
      { t: 'Small find: develop or sell?', html: `<div class="formula">Develop: −${d.dev} + ${d.cfSmall} ÷ ${d.r} = −${d.dev} + ${F.n(d.cfSmall / d.r, 2)} = ${R2(r.devSmall)} crore<br>Sell: ₹${d.sell} crore</div>Selling is better, so a small find is worth <b>${R2(r.vSmall)} crore</b> at t=1. A dry well is worth 0: nothing more is spent.` },
      { t: 'NPV today', html: `<div class="formula">Expected value at t=1 = ${d.pBig} × ${F.n(r.vBig, 2)} + ${d.pSmall} × ${F.n(r.vSmall, 2)} + ${F.n(1 - d.pBig - d.pSmall, 1)} × 0 = ${F.n(r.ev1, 2)}<br>NPV = −(${d.rights} + ${d.well}) + ${F.n(r.ev1, 2)} ÷ ${F.n(1 + d.r, 3)} = −${d.rights + d.well} + ${F.n(r.ev1 / (1 + d.r), 4)} = <b>${R2(r.npv)} crore</b></div>This is the method of slide 234: −11 + 0.4 × (−20 + 9 ÷ 0.15) ÷ 1.15 = 2.91.` },
      { t: 'The most Luni should pay for the rights', html: `<div class="formula">−R − ${d.well} + ${F.n(r.ev1 / (1 + d.r), 4)} = 0 &nbsp;⇒&nbsp; R = ${F.n(r.ev1 / (1 + d.r), 4)} − ${d.well} = <b>${R2(r.maxRights)} crore</b></div>At ₹${d.rights} crore the rights are worth buying, with ${R2(r.maxRights - d.rights)} crore to spare.` },
      { t: 'Break-even chance of a large find', html: `<div class="formula">−${d.rights + d.well} + [p × ${F.n(r.vBig, 2)} + ${d.pSmall} × ${F.n(r.vSmall, 2)}] ÷ ${F.n(1 + d.r, 3)} = 0<br>p = (${d.rights + d.well} × ${F.n(1 + d.r, 3)} − ${F.n(d.pSmall * r.vSmall, 2)}) ÷ ${F.n(r.vBig, 2)} = <b>${P(r.pStar)}</b></div>` },
      { t: 'Extra insight (not asked): developing every find', html: `If Luni developed a small find too, that branch would be worth ${R2(r.devSmall)} crore instead of ₹${d.sell} crore:<div class="formula">NPV = −${d.rights + d.well} + [${d.pBig} × ${F.n(r.vBig, 2)} + ${d.pSmall} × (${n2(r.devSmall, 2)})] ÷ ${F.n(1 + d.r, 3)} = ${R2(r.npvWrong)} crore</div>The project is worth doing only because the firm decides at t=1, after it knows the result.` }],
    takeaway: (d, r) => `Under uncertainty, value each branch at the date of the decision, choose the best action on that branch, weight by the chances, and discount. Oil and mining companies buy exploration rights this way. A ₹${d.well} crore test well buys the right to spend ₹${d.dev} crore only after good news, and to walk away or sell after bad news.`
  });

  window.S17_PROBLEMS = problems;
})();
