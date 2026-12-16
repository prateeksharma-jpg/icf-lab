/* Session 18: credit policy decisions. Five real-world cases (2 medium, then 3 hard).
   Class conventions (slides 252–265 and notes): every benefit and cost is measured at the end of the year (t=1);
   receivables and discounts are measured on gross sales; the cost of receivables = receivables × r;
   a 360-day year (or 12 months) for receivables; NPV of a permanent change = (benefit − cost) ÷ r.
   Every number in a solution is computed from the case data. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const L = (x, d = 2) => (x < -1e-9 ? '−₹' : '₹') + F.n(Math.abs(x), d) + ' lakh';
  const n2 = (x, d = 2) => (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  // a customer's effective annual cost of skipping a discount d and paying gap days later (365-day year, slide 251)
  const skipCost = (d, gap) => Math.pow(1 + d / (1 - d), 365 / gap) - 1;

  const problems = [];

  /* ---------------- Case 1 (Medium): a cash discount, seen from the customer's side and the seller's side ---------------- */
  problems.push({
    id: 's18-P1', code: 'Case 1', level: 'Medium',
    title: 'A marble trader in Kishangarh: a cash discount and the customers\' cost of borrowing',
    covers: 'The customer\'s annual cost of skipping a discount (slide 251) against its own borrowing rate · the new collection period · benefit − cost of a cash discount at t=1 (slide 258)',
    data: { S: 720, net: 45, d: 0.02, t: 10, cheap: 0.40, rc1: 0.12, rc2: 0.26, r: 0.15 },
    story: d => `<p><b>Kishangarh Marble Traders</b> sells marble slabs to builders. Its sales are <b>₹${d.S} lakh</b> a year. Today its terms are <b>net ${d.net}</b>, and every customer pays on day ${d.net}.</p>
      <p>It plans to offer <b>${d.d * 100}/${d.t} net ${d.net}</b>. Sales will not change. A customer takes the discount only if skipping it costs more than the customer's own bank loan.</p>
      <p>Builders who make up <b>${P(d.cheap, 0)}</b> of sales borrow from their banks at <b>${P(d.rc1, 0)} a year</b>. The rest borrow at <b>${P(d.rc2, 0)} a year</b>. Both rates are effective annual rates.</p>
      <p>Kishangarh finances its receivables at <b>${P(d.r, 0)} a year</b>. Use a 365-day year for a customer's annual cost (as on slide 251). Use a 360-day year for receivables (as on slides 259–265). Measure receivables on gross sales, before bad debts and discounts (as in class). All benefits and costs occur at the end of the year.</p>`,
    solve(d) {
      const gap = d.net - d.t, ear = skipCost(d.d, gap);
      const share = (ear > d.rc1 ? d.cheap : 0) + (ear > d.rc2 ? 1 - d.cheap : 0);
      const acp = share * d.t + (1 - share) * d.net;
      const ar0 = d.S * d.net / 360, ar1 = d.S * acp / 360;
      const save = (ar0 - ar1) * d.r, disc = d.d * share * d.S, net = save - disc;
      const dSeller = d.r * gap / 360;
      const x = Math.pow(1 + d.rc1, gap / 365) - 1, dCust = x / (1 + x);
      return { gap, ear, share, acp, ar0, ar1, save, disc, net, dSeller, dCust };
    },
    parts: [
      { key: 'ear', label: '(a) A customer\'s effective annual cost of skipping the discount', unit: '%', tol: 0.0005 },
      { key: 'acp', label: '(b) The average collection period under the new terms', unit: 'days' },
      { key: 'net', label: '(c) The net benefit (benefit − cost) at the end of the year (a loss with a minus sign)', unit: '₹ lakh', abs: 0.03 }],
    hints: ['Skipping the discount: pay 100 on day 45 instead of 98 on day 10. That is 2 ÷ 98 for 35 days, compounded 365 ÷ 35 times a year.',
      'Compare that cost with each group\'s bank rate. A builder takes the discount if its bank loan is cheaper than skipping.',
      'Collection period = share paying on day 10 × 10 + share paying on day 45 × 45.',
      'Benefit: receivables fall from sales × 45 ÷ 360 to sales × new days ÷ 360; multiply the fall by 12%. Cost: 2% × share taking it × sales.'],
    steps: (d, r) => [
      { t: 'The customer\'s cost of skipping the discount', html: `<div class="formula">Rate for ${r.gap} days = 2 ÷ 98 = ${P(d.d / (1 - d.d), 4)}<br>Effective annual cost = (1 + ${F.n(d.d / (1 - d.d), 6)})<sup>365/${r.gap}</sup> − 1 = <b>${P(r.ear)}</b></div>` },
      { t: 'Customers who take the discount', html: `Builders who borrow at ${P(d.rc1, 0)} take it: skipping costs ${P(r.ear, 1)}, more than their loan, so they borrow on day ${d.t} and pay early. Builders who borrow at ${P(d.rc2, 0)} skip it: the supplier's credit at ${P(r.ear, 1)} is cheaper than their own bank. So <b>${P(r.share, 0)}</b> of sales take the discount.` },
      { t: 'The new collection period', html: `<div class="formula">${F.n(r.share, 2)} × ${d.t} + ${F.n(1 - r.share, 2)} × ${d.net} = <b>${F.n(r.acp, 2)} days</b></div>` },
      { t: 'Benefit: less money tied up in receivables', html: `<div class="formula">Old receivables = ${d.S} × ${d.net} ÷ 360 = ${F.n(r.ar0, 2)} lakh<br>New receivables = ${d.S} × ${F.n(r.acp, 2)} ÷ 360 = ${F.n(r.ar1, 2)} lakh<br>Saving = (${F.n(r.ar0, 2)} − ${F.n(r.ar1, 2)}) × ${P(d.r, 0)} = <b>${L(r.save)}</b></div>` },
      { t: 'Cost: the discount given', html: `<div class="formula">${P(d.d, 0)} × ${P(r.share, 0)} × ${d.S} = <b>${L(r.disc)}</b></div>` },
      { t: 'Net benefit at t=1', html: `<div class="formula">${F.n(r.save, 2)} − ${F.n(r.disc, 2)} = <b>${L(r.net)}</b></div>The discount costs more than the money it frees. Kishangarh should not offer 2/10 net 45.` },
      { t: 'Extra insight (not asked): the range of discounts that works for both sides', html: `<div class="formula">Seller breaks even when discount = r × days saved ÷ 360 = ${P(d.r, 0)} × ${r.gap} ÷ 360 = ${P(r.dSeller, 3)}<br>A ${P(d.rc1, 0)} builder takes the discount if it is above x ÷ (1 + x), with x = 1.12<sup>${r.gap}/365</sup> − 1: ${P(r.dCust, 3)}</div>
        A discount between about ${P(r.dCust, 2)} and ${P(r.dSeller, 2)} would still be taken by the ${P(d.rc1, 0)} builders and would not lose money for Kishangarh. At 1% nobody takes it; at 2% Kishangarh gives away too much.` }],
    takeaway: (d, r) => `A cash discount is a loan offer to customers. Customers take it only when their own money is cheaper than the supplier's credit. The seller gains only when the discount costs less than its own cost of carrying the receivables. Here 2% fails that test, and the firm would lose ${L(-r.net)} a year.`
  });

  /* ---------------- Case 2 (Medium): relaxing the credit period, with defaults ---------------- */
  problems.push({
    id: 's18-P2', code: 'Case 2', level: 'Medium',
    title: 'A wooden-toy maker in Channapatna: relaxing the credit period when new customers default more',
    covers: 'Profit on extra sales (the profit margin) · bad debts of the new customers · the cost of capital tied up in their receivables · the break-even default rate (slides 254 and 263)',
    data: { S0: 480, S1: 600, cogs: 0.75, m0: 1, m1: 2, b0: 0.02, bN: 0.10, r: 0.14 },
    story: d => `<p><b>Channapatna Toy Works</b> makes lacquered wooden toys. It sells to toy shops on credit of <b>${d.m0} month</b>. Its sales are <b>₹${d.S0} lakh</b> a year. The cost of goods sold is <b>${P(d.cogs, 0)}</b> of sales.</p>
      <p>It plans to give <b>${d.m1} months</b> of credit. Sales would rise to <b>₹${d.S1} lakh</b>. The present customers would still pay in ${d.m0} month, and ${P(d.b0, 0)} of their sales would still go unpaid, as now. The new customers would pay in ${d.m1} months, and <b>${P(d.bN, 0)}</b> of their sales would never be paid.</p>
      <p>Working capital is financed at <b>${P(d.r, 0)} a year</b>. There are no taxes. Measure receivables on gross sales, before bad debts and discounts (as in class). All benefits and costs occur at the end of the year.</p>`,
    solve(d) {
      const dS = d.S1 - d.S0, m = 1 - d.cogs;
      const profit = dS * m, bad = dS * d.bN, dAR = dS * d.m1 / 12, arCost = dAR * d.r;
      const net = profit - bad - arCost, bStar = m - d.r * d.m1 / 12;
      const allAR = d.S1 * d.m1 / 12 - d.S0 * d.m0 / 12, allNet = profit - bad - allAR * d.r;
      return { dS, m, profit, bad, dAR, arCost, net, bStar, allAR, allNet };
    },
    parts: [
      { key: 'profit', label: '(a) The profit on the extra sales', unit: '₹ lakh' },
      { key: 'net', label: '(b) The net benefit (benefit − cost) at the end of the year', unit: '₹ lakh' },
      { key: 'bStar', label: '(c) The highest default rate of the new customers at which the change still breaks even', unit: '%', tol: 0.0005 }],
    hints: ['Extra profit = extra sales × (1 − COGS share).',
      'Only the new customers\' sales add receivables and bad debts. The present customers behave as before.',
      'New receivables = extra sales × 2 ÷ 12. Their cost = receivables × 14%.',
      'Break even: extra sales × (margin − default rate) = cost of their receivables. Solve for the default rate.'],
    steps: (d, r) => [
      { t: 'Benefit: profit on the extra sales', html: `<div class="formula">Extra sales = ${d.S1} − ${d.S0} = ${r.dS} lakh<br>Profit = ${r.dS} × (1 − ${F.n(d.cogs, 2)}) = <b>${L(r.profit)}</b></div>` },
      { t: 'Cost: bad debts of the new customers', html: `<div class="formula">${P(d.bN, 0)} × ${r.dS} = <b>${L(r.bad)}</b></div>The present customers' 2% was already lost before the change, so it is not incremental.` },
      { t: 'Cost: capital tied up in the new receivables', html: `<div class="formula">New receivables = ${r.dS} × ${d.m1} ÷ 12 = ${F.n(r.dAR, 2)} lakh<br>Cost = ${F.n(r.dAR, 2)} × ${P(d.r, 0)} = <b>${L(r.arCost)}</b></div>Receivables are measured on gross sales, before any default (class convention).` },
      { t: 'Net benefit at t=1', html: `<div class="formula">${F.n(r.profit, 2)} − ${F.n(r.bad, 2)} − ${F.n(r.arCost, 2)} = <b>${L(r.net)}</b></div>Relax the credit period. As a permanent change its NPV is ${F.n(r.net, 2)} ÷ ${F.n(d.r, 2)} = ${L(r.net / d.r)}.` },
      { t: 'The break-even default rate', html: `Per rupee of new sales: margin − default rate − cost of 2 months of receivables = 0.<div class="formula">${F.n(r.m, 2)} − b − ${F.n(d.r, 2)} × ${d.m1} ÷ 12 = 0 &nbsp;⇒&nbsp; b = ${F.n(r.m, 2)} − ${F.n(d.r * d.m1 / 12, 4)} = <b>${P(r.bStar)}</b></div>The new customers may default on up to ${P(r.bStar, 1)} of their purchases before the change stops paying.` },
      { t: 'Extra insight (not asked): if every customer took two months', html: `<div class="formula">Extra receivables = ${d.S1} × 2 ÷ 12 − ${d.S0} × 1 ÷ 12 = ${F.n(r.allAR, 2)} lakh; cost ${F.n(r.allAR * d.r, 2)} lakh<br>Net benefit = ${F.n(r.profit, 2)} − ${F.n(r.bad, 2)} − ${F.n(r.allAR * d.r, 2)} = ${L(r.allNet)}</div>The present customers would also hold on to their cash longer. That costs money even though they bring no extra sales (slide 261).` }],
    takeaway: (d, r) => `Longer credit pays when the profit margin on the extra sales covers both their bad debts and the cost of financing their receivables. With a ${P(r.m, 0)} margin and a ${P(d.r, 0)} cost of capital, Channapatna can accept new customers who default on up to ${P(r.bStar, 1)} of their purchases.`
  });

  /* ---------------- Case 3 (Hard): a bigger cash discount; shares backed out from collection periods ---------------- */
  problems.push({
    id: 's18-P3', code: 'Case 3', level: 'Hard',
    title: 'A pump maker in Rajkot: a larger cash discount, the collection period and the break-even rise in sales',
    covers: 'Share of customers taking a discount from the collection period · lower receivables · extra discount cost · profit on extra sales · the minimum rise in sales that makes the change worthwhile (slides 258 and 262)',
    data: { S0: 1800, S1: 2000, acp0: 25, acp1: 16, t: 10, net: 40, d0: 0.01, d1: 0.02, cogs: 0.80, r: 0.12 },
    story: d => `<p><b>Saurashtra Pumps</b> in Rajkot sells farm pumps to dealers on terms of <b>${d.d0 * 100}/${d.t} net ${d.net}</b>. Its sales are <b>₹${F.big(d.S0)} lakh</b> a year, and its average collection period is <b>${d.acp0} days</b>. Every dealer pays either on day ${d.t} or on day ${d.net}.</p>
      <p>It is thinking of offering <b>${d.d1 * 100}/${d.t} net ${d.net}</b>. Sales would rise to <b>₹${F.big(d.S1)} lakh</b>, and the average collection period would fall to <b>${d.acp1} days</b>.</p>
      <p>The cost of goods sold is <b>${P(d.cogs, 0)}</b> of sales. Working capital costs <b>${P(d.r, 0)} a year</b>. There are no taxes. Use a 360-day year. Measure receivables on gross sales, before bad debts and discounts (as in class). All benefits and costs occur at the end of the year.</p>`,
    solve(d) {
      const x0 = (d.net - d.acp0) / (d.net - d.t), x1 = (d.net - d.acp1) / (d.net - d.t);
      const m = 1 - d.cogs, profit = (d.S1 - d.S0) * m;
      const ar0 = d.S0 * d.acp0 / 360, ar1 = d.S1 * d.acp1 / 360, save = (ar0 - ar1) * d.r;
      const disc0 = d.d0 * x0 * d.S0, disc1 = d.d1 * x1 * d.S1, dDisc = disc1 - disc0;
      const net = profit + save - dDisc;
      // net as a function of the rise in sales dS (collection period and share held fixed)
      const a = m - d.r * d.acp1 / 360 - d.d1 * x1, b = d.r * (ar0 - d.S0 * d.acp1 / 360) - (d.d1 * x1 * d.S0 - disc0);
      const dSmin = -b / a;
      return { x0, x1, m, profit, ar0, ar1, save, disc0, disc1, dDisc, net, a, b, dSmin };
    },
    parts: [
      { key: 'x0', label: '(a) The share of sales that takes the discount today', unit: '%', tol: 0.0005 },
      { key: 'save', label: '(b) The saving from lower receivables', unit: '₹ lakh' },
      { key: 'dDisc', label: '(c) The increase in the cost of discounts', unit: '₹ lakh' },
      { key: 'net', label: '(d) The net benefit (benefit − cost) at the end of the year', unit: '₹ lakh' },
      { key: 'dSmin', label: '(e) Keep the new collection period (16 days) and the new share taking the discount. What is the smallest rise in sales (₹ lakh) at which the new terms break even?', unit: '₹ lakh' }],
    hints: ['If a share x pays on day 10 and the rest on day 40: x × 10 + (1 − x) × 40 = collection period. Solve for x, for the old and the new terms.',
      'Receivables = sales × collection period ÷ 360, measured on gross sales.',
      'Discount cost = discount % × share taking it × sales. Compare the old and the new cost.',
      'For (e), write each item in terms of the rise in sales ΔS: profit 0.2 ΔS; receivables (1,800 + ΔS) × 16 ÷ 360; discounts 2% × share × (1,800 + ΔS). Set the net benefit to zero.'],
    steps: (d, r) => [
      { t: 'Shares taking the discount', html: `<div class="formula">Today: 10x + 40(1 − x) = ${d.acp0} &nbsp;⇒&nbsp; x = (40 − ${d.acp0}) ÷ 30 = <b>${P(r.x0, 0)}</b><br>New terms: 10x + 40(1 − x) = ${d.acp1} &nbsp;⇒&nbsp; x = (40 − ${d.acp1}) ÷ 30 = ${P(r.x1, 0)}</div>` },
      { t: 'Benefit 1: profit on extra sales', html: `<div class="formula">(${d.S1} − ${d.S0}) × (1 − ${F.n(d.cogs, 2)}) = <b>${L(r.profit)}</b></div>` },
      { t: 'Benefit 2: lower receivables', html: `<div class="formula">Old = ${d.S0} × ${d.acp0} ÷ 360 = ${F.n(r.ar0, 2)} lakh; new = ${d.S1} × ${d.acp1} ÷ 360 = ${F.n(r.ar1, 2)} lakh<br>Saving = (${F.n(r.ar0, 2)} − ${F.n(r.ar1, 2)}) × ${P(d.r, 0)} = <b>${L(r.save)}</b></div>Receivables fall although sales rise, because most dealers now pay on day 10.` },
      { t: 'Cost: extra discounts', html: `<div class="formula">Old = ${P(d.d0, 0)} × ${P(r.x0, 0)} × ${d.S0} = ${F.n(r.disc0, 2)} lakh; new = ${P(d.d1, 0)} × ${P(r.x1, 0)} × ${d.S1} = ${F.n(r.disc1, 2)} lakh<br>Increase = <b>${L(r.dDisc)}</b></div>` },
      { t: 'Net benefit at t=1', html: `<div class="formula">${F.n(r.profit, 2)} + ${F.n(r.save, 2)} − ${F.n(r.dDisc, 2)} = <b>${L(r.net)}</b></div>Offer the new terms. As a permanent change, NPV = ${F.n(r.net, 2)} ÷ ${F.n(d.r, 2)} = ${L(r.net / d.r)}.` },
      { t: 'The smallest rise in sales that breaks even', html: `<div class="formula">Net(ΔS) = 0.2ΔS + 0.12 × [${F.n(r.ar0, 2)} − (1,800 + ΔS) × 16 ÷ 360] − [2% × 80% × (1,800 + ΔS) − ${F.n(r.disc0, 2)}]<br>= ${F.n(r.a, 6)} ΔS ${r.b < 0 ? '−' : '+'} ${F.n(Math.abs(r.b), 3)} = 0 &nbsp;⇒&nbsp; ΔS = <b>${L(r.dSmin)}</b></div>
        Without any rise in sales the new terms lose ${F.n(-r.b, 2)} lakh a year: the extra discount costs more than the money it frees. Each extra lakh of sales adds about ${F.n(r.a, 3)} lakh (its 20% margin less its own discount and receivables). The new terms need at least ₹${F.n(r.dSmin, 1)} lakh more sales.` }],
    takeaway: (d, r) => `A bigger discount brings cash in sooner, but on its own it rarely pays: here it would lose ${F.n(-r.b, 2)} lakh a year with no extra sales. The profit margin on the extra sales carries the decision. A low-margin business needs a much larger rise in sales to justify the same discount.`
  });

  /* ---------------- Case 4 (Hard): tightening credit or setting up a collections department ---------------- */
  problems.push({
    id: 's18-P4', code: 'Case 4', level: 'Hard',
    title: 'A tannery in Kanpur: tightening the credit period against a collections department',
    covers: 'Tightening credit (slide 255): lost profit, less capital tied up, fewer bad debts · a collections department (slides 256 and 265) · the highest cost worth paying · the break-even cost of capital',
    data: { S0: 900, m0: 3, b0: 0.06, cogs: 0.70, r: 0.15, SA: 780, mA: 2, bA: 0.03, mB: 2.5, bB: 0.04, KB: 20 },
    story: d => `<p><b>Jajmau Leather Works</b> in Kanpur sells finished leather to shoe and bag makers. Its sales are <b>₹${d.S0} lakh</b> a year. Customers get <b>${d.m0} months</b> of credit and pay at the end of it. Bad debts are <b>${P(d.b0, 0)}</b> of sales. The cost of goods sold is <b>${P(d.cogs, 0)}</b> of sales. Working capital costs <b>${P(d.r, 0)} a year</b>.</p>
      <p><b>Plan A: tighten the credit period to ${d.mA} months.</b> The riskiest customers would leave, and sales would fall to <b>₹${d.SA} lakh</b>. Bad debts would fall to <b>${P(d.bA, 0)}</b> of the remaining sales. Every remaining customer pays in ${d.mA} months.</p>
      <p><b>Plan B: keep ${d.m0} months but set up a collections department.</b> It costs <b>₹${d.KB} lakh a year</b>. Sales stay at ₹${d.S0} lakh. Customers would pay in <b>${d.mB} months</b> on average, and bad debts would fall to <b>${P(d.bB, 0)}</b> of sales.</p>
      <p>Only one plan can be chosen. There are no taxes. Use 12 months a year. Measure receivables on gross sales, before bad debts and discounts (as in class). All benefits and costs occur at the end of the year.</p>`,
    solve(d) {
      const m = 1 - d.cogs, ar0 = d.S0 * d.m0 / 12, bad0 = d.S0 * d.b0;
      const lostA = (d.S0 - d.SA) * m, arA = d.SA * d.mA / 12, relA = ar0 - arA, saveA = relA * d.r, badA = bad0 - d.SA * d.bA;
      const netA = -lostA + saveA + badA;
      const arB = d.S0 * d.mB / 12, relB = ar0 - arB, saveB = relB * d.r, badB = bad0 - d.S0 * d.bB;
      const netB = saveB + badB - d.KB, maxK = saveB + badB - netA;
      const rStar = (lostA - badA) / relA;
      return { m, ar0, bad0, lostA, arA, relA, saveA, badA, netA, arB, relB, saveB, badB, netB, maxK, rStar };
    },
    parts: [
      { key: 'saveA', label: '(a) Plan A: the saving from less capital tied up in receivables', unit: '₹ lakh' },
      { key: 'netA', label: '(b) Plan A: the net benefit at the end of the year', unit: '₹ lakh' },
      { key: 'netB', label: '(c) Plan B: the net benefit at the end of the year', unit: '₹ lakh', abs: 0.04 },
      { key: 'maxK', label: '(d) The highest yearly cost of the department at which Plan B would be as good as Plan A', unit: '₹ lakh' },
      { key: 'rStar', label: '(e) Keep everything else in Plan A as given. Below what cost of capital would Plan A stop paying (net benefit exactly zero)?', unit: '%', tol: 0.0005 }],
    hints: ['Plan A has one cost (profit lost on the sales that leave) and two benefits (smaller receivables, fewer bad debts).',
      'Receivables = sales × months of credit ÷ 12. Compare 900 × 3 ÷ 12 with 780 × 2 ÷ 12.',
      'Bad debts today are 6% of 900. Under Plan A they are 3% of 780; under Plan B 4% of 900.',
      'For (e), write Plan A\'s net benefit with r unknown: −lost profit + fall in receivables × r + fall in bad debts = 0.'],
    steps: (d, r) => [
      { t: 'Plan A: cost, profit lost on the sales that leave', html: `<div class="formula">(${d.S0} − ${d.SA}) × (1 − ${F.n(d.cogs, 2)}) = ${L(r.lostA)}</div>` },
      { t: 'Plan A: benefit, smaller receivables', html: `<div class="formula">Today = ${d.S0} × ${d.m0} ÷ 12 = ${F.n(r.ar0, 2)} lakh; Plan A = ${d.SA} × ${d.mA} ÷ 12 = ${F.n(r.arA, 2)} lakh<br>Saving = ${F.n(r.relA, 2)} × ${P(d.r, 0)} = <b>${L(r.saveA)}</b></div>` },
      { t: 'Plan A: benefit, fewer bad debts', html: `<div class="formula">${P(d.b0, 0)} × ${d.S0} − ${P(d.bA, 0)} × ${d.SA} = ${F.n(r.bad0, 2)} − ${F.n(d.SA * d.bA, 2)} = ${L(r.badA)}</div>` },
      { t: 'Plan A: net benefit', html: `<div class="formula">−${F.n(r.lostA, 2)} + ${F.n(r.saveA, 2)} + ${F.n(r.badA, 2)} = <b>${L(r.netA)}</b></div>` },
      { t: 'Plan B: net benefit', html: `<div class="formula">Receivables = ${d.S0} × ${d.mB} ÷ 12 = ${F.n(r.arB, 2)} lakh; saving = ${F.n(r.relB, 2)} × ${P(d.r, 0)} = ${F.n(r.saveB, 3)} lakh<br>Fewer bad debts = (${P(d.b0, 0)} − ${P(d.bB, 0)}) × ${d.S0} = ${F.n(r.badB, 2)} lakh<br>Net = ${F.n(r.saveB, 3)} + ${F.n(r.badB, 2)} − ${d.KB} = <b>${L(r.netB, 3)}</b></div>Choose <b>Plan A</b>: it adds ${F.n(r.netA - r.netB, 3)} lakh a year more.` },
      { t: 'The department cost at which the plans are equal', html: `<div class="formula">${F.n(r.saveB, 3)} + ${F.n(r.badB, 2)} − K = ${F.n(r.netA, 2)} &nbsp;⇒&nbsp; K = <b>${L(r.maxK, 3)}</b></div>If the department cost less than about ₹${F.n(r.maxK, 1)} lakh a year, Plan B would be the better choice.` },
      { t: 'The break-even cost of capital for Plan A', html: `<div class="formula">−${F.n(r.lostA, 2)} + ${F.n(r.relA, 2)} × r + ${F.n(r.badA, 2)} = 0 &nbsp;⇒&nbsp; r = (${F.n(r.lostA, 2)} − ${F.n(r.badA, 2)}) ÷ ${F.n(r.relA, 2)} = <b>${P(r.rStar)}</b></div>The fall in bad debts alone does not cover the lost profit. Plan A also needs money to be expensive enough that freeing ${F.n(r.relA, 0)} lakh is worth something. Below about ${P(r.rStar, 1)} it would not pay.` }],
    takeaway: (d, r) => `Tightening credit gives up profit to save on bad debts and on capital tied up. It pays most when margins are thin, bad debts are high and money is expensive. Here a higher cost of capital makes Plan A better; a cheap enough collections department (below about ₹${F.n(r.maxK, 1)} lakh a year) would win instead.`
  });

  /* ---------------- Case 5 (Hard): choosing the credit period step by step ---------------- */
  problems.push({
    id: 's18-P5', code: 'Case 5', level: 'Hard',
    title: 'A printing press in Sivakasi: choosing between net 30, net 60 and net 90',
    covers: 'Choosing a credit period one step at a time (slide 264) · each step\'s profit, bad debts and receivables · NPV of the best policy · the break-even default rate and the break-even collection period',
    data: { S0: 1200, cogs: 0.80, r: 0.15, s60: 180, b60: 0.08, d60: 60, s90: 120, b90: 0.18, d90: 90 },
    story: d => `<p><b>Sivakasi Offset Printers</b> prints labels and cartons. Its sales are <b>₹${d.S0} lakh</b> a year on terms of <b>net 30</b>. Its customers pay on day 30. The cost of goods sold is <b>${P(d.cogs, 0)}</b> of sales. Working capital costs <b>${P(d.r, 0)} a year</b>. Use a 360-day year.</p>
      ${tbl(['Credit period offered', 'New customers who join at this step', 'They pay on day', 'Their bad debts'], [['net 60', '₹' + d.s60 + ' lakh of sales', d.d60, P(d.b60, 0)], ['net 90', 'a further ₹' + d.s90 + ' lakh of sales', d.d90, P(d.b90, 0)]])}
      <p>Customers who already buy keep paying as they do now. Under net 90, the customers who joined at net 60 keep paying on day 60. There are no taxes. Measure receivables on gross sales, before bad debts and discounts (as in class). All benefits and costs occur at the end of the year.</p>`,
    solve(d) {
      const m = 1 - d.cogs;
      const step = (s, b, days) => { const profit = s * m, bad = s * b, ar = s * days / 360, cost = ar * d.r; return { profit, bad, ar, cost, net: profit - bad - cost }; };
      const A = step(d.s60, d.b60, d.d60), B = step(d.s90, d.b90, d.d90);
      const best = Math.max(0, A.net, A.net + B.net), npv = best / d.r;
      const bStar = m - d.r * d.d90 / 360, dStar = (m - d.b90) * 360 / d.r;
      return { m, A, B, net60: A.net, net90: B.net, total90: A.net + B.net, best, npv, bStar, dStar };
    },
    parts: [
      { key: 'net60', label: '(a) Net benefit of moving from net 30 to net 60, at the end of the year', unit: '₹ lakh', abs: 0.03 },
      { key: 'net90', label: '(b) Net benefit of moving on from net 60 to net 90 (a loss with a minus sign)', unit: '₹ lakh', abs: 0.03 },
      { key: 'npv', label: '(c) NPV today of the best credit period, compared with staying at net 30, if the change is permanent', unit: '₹ lakh' },
      { key: 'bStar', label: '(d) The highest bad-debt rate of the net-90 customers at which the step from net 60 to net 90 breaks even', unit: '%', tol: 0.0005 },
      { key: 'dStar', label: '(e) Keep their bad debts at 18%. What is the latest day on which the net-90 customers could pay for that step to break even?', unit: 'days', abs: 0.5 }],
    hints: ['Treat each step on its own: only the customers who join at that step change anything.',
      'For each step: profit = sales × 20%; bad debts = sales × rate; cost of receivables = sales × days ÷ 360 × 15%.',
      'Choose the credit period with the highest total net benefit. Its NPV = that yearly net benefit ÷ r.',
      'Per rupee of the net-90 sales: 0.20 − b − 0.15 × D ÷ 360 = 0. Solve for b with D = 90, then for D with b = 18%.'],
    steps: (d, r) => [
      { t: 'Step 1: net 30 to net 60', html: `<div class="formula">Profit = ${d.s60} × ${F.n(r.m, 2)} = ${F.n(r.A.profit, 2)}; bad debts = ${P(d.b60, 0)} × ${d.s60} = ${F.n(r.A.bad, 2)}<br>Receivables = ${d.s60} × ${d.d60} ÷ 360 = ${F.n(r.A.ar, 2)}; cost = ${F.n(r.A.ar, 2)} × ${P(d.r, 0)} = ${F.n(r.A.cost, 2)}<br>Net = ${F.n(r.A.profit, 2)} − ${F.n(r.A.bad, 2)} − ${F.n(r.A.cost, 2)} = <b>${L(r.net60)}</b></div>` },
      { t: 'Step 2: net 60 to net 90', html: `<div class="formula">Profit = ${d.s90} × ${F.n(r.m, 2)} = ${F.n(r.B.profit, 2)}; bad debts = ${P(d.b90, 0)} × ${d.s90} = ${F.n(r.B.bad, 2)}<br>Receivables = ${d.s90} × ${d.d90} ÷ 360 = ${F.n(r.B.ar, 2)}; cost = ${F.n(r.B.ar, 2)} × ${P(d.r, 0)} = ${F.n(r.B.cost, 2)}<br>Net = ${F.n(r.B.profit, 2)} − ${F.n(r.B.bad, 2)} − ${F.n(r.B.cost, 2)} = <b>${L(r.net90)}</b></div>` },
      { t: 'The best credit period', html: `${tbl(['Policy', 'Net benefit a year, compared with net 30'], [['net 30', L(0)], ['net 60', L(r.net60)], ['net 90', L(r.total90)]])}Net 90 is still better than net 30 in total (${L(r.total90)}), but the last step loses money. Stop at <b>net 60</b>.<div class="formula">NPV = ${F.n(r.best, 2)} ÷ ${F.n(d.r, 2)} = <b>${L(r.npv)}</b></div>` },
      { t: 'The break-even bad-debt rate for the net-90 step', html: `<div class="formula">${F.n(r.m, 2)} − b − ${F.n(d.r, 2)} × 90 ÷ 360 = 0 &nbsp;⇒&nbsp; b = ${F.n(r.m, 2)} − ${F.n(d.r * d.d90 / 360, 4)} = <b>${P(r.bStar)}</b></div>` },
      { t: 'The break-even collection period for the net-90 step', html: `<div class="formula">${F.n(r.m, 2)} − ${F.n(d.b90, 2)} − ${F.n(d.r, 2)} × D ÷ 360 = 0 &nbsp;⇒&nbsp; D = (${F.n(r.m, 2)} − ${F.n(d.b90, 2)}) × 360 ÷ ${F.n(d.r, 2)} = <b>${F.n(r.dStar, 1)} days</b></div>With an ${P(d.b90, 0)} bad-debt rate, these customers leave only ${P(r.m - d.b90, 0)} of margin. That covers only ${F.n(r.dStar, 0)} days of financing, far less than the 90 days they would take.` }],
    takeaway: (d, r) => `The right credit period is found one step at a time. Each step adds margin − bad debts − cost of the extra receivables per rupee of new sales. Choose the period with the highest total. Comparing net 90 with net 30 in one go would hide a losing last step. Sivakasi should offer net 60.`
  });

  window.S18_PROBLEMS = problems;
})();
