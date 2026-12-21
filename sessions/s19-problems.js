/* Session 19: the Toy World case (seasonal or level production). Five real-world cases (2 medium, then 3 hard).
   Class conventions (Toy World class sheet): stock = opening + output − cost of goods sold; receivables = sales not
   yet collected; the bank loan is the plug that keeps cash at its minimum; interest is charged on the loan at the
   start of each period. Quarterly data keep every case calculator-friendly.
   Every number in a solution is computed from the case data. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const n2 = (x, d = 2) => (x < -1e-9 ? '−' : '') + F.n(Math.abs(x), d);
  const L = (x, d = 2) => (x < -1e-9 ? '−₹' : '₹') + F.n(Math.abs(x), d) + ' lakh';
  const C = (x, d = 2) => (x < -1e-9 ? '−₹' : '₹') + F.n(Math.abs(x), d) + ' crore';
  const tbl = (head, rows, foot) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') +
    (foot ? '<tr class="hl">' + foot.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>' : '') + '</table></div>';
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* Quarterly cash budget for the cases. out[q] = cost of output paid in quarter q; coll[q] = cash collected;
     other = other costs a quarter; r4 = interest rate a quarter on the opening loan; m = minimum (and opening) cash. */
  function budget(coll, out, other, r4, m) {
    let cash = m, loan = 0; const rows = [];
    for (let q = 0; q < 4; q++) {
      const intr = loan * r4;
      const pre = cash + coll[q] - out[q] - other[q] - intr;
      const nl = Math.max(0, loan + m - pre);
      rows.push({ q, open: cash, coll: coll[q], out: out[q], other: other[q], intr, pre, loan0: loan, chg: nl - loan, loan: nl, cash: pre + nl - loan });
      cash = pre + nl - loan; loan = nl;
    }
    return rows;
  }
  const budgetTable = (rows, Q, unit) => tbl(['', ...Q], [
    ['Opening cash', ...rows.map(x => n2(x.open))],
    ['+ Cash collected', ...rows.map(x => n2(x.coll))],
    ['− Cost of output', ...rows.map(x => n2(x.out))],
    ['− Other costs', ...rows.map(x => n2(x.other))],
    ['− Interest on the opening loan', ...rows.map(x => n2(x.intr))],
    ['= Cash before borrowing', ...rows.map(x => n2(x.pre))],
    ['Loan drawn (+) or repaid (−)', ...rows.map(x => n2(x.chg))],
    ['Loan at the end of the quarter', ...rows.map(x => `<b>${n2(x.loan)}</b>`)],
    ['Cash at the end of the quarter', ...rows.map(x => n2(x.cash))]]) + `<p class="muted">${unit}. If cash before borrowing is below the minimum, the bank lends the gap. If it is above, the surplus repays the loan first.</p>`;

  const problems = [];

  /* ---------------- Case 1 (Medium): the stock schedule under level production ---------------- */
  problems.push({
    id: 's19-P1', code: 'Case 1', level: 'Medium',
    title: 'Level production at a toy maker in Kondapalli: the stock schedule',
    covers: 'Level output from the year\'s forecast · stock = opening + output − cost of goods sold, quarter by quarter · the saving from level production against the extra storage cost',
    data: { S: [60, 120, 300, 120], cS: 0.72, cL: 0.68, inv0: 30, stor: 6 },
    story: d => `<p><b>Kondapalli Toys</b> makes wooden toys in Andhra Pradesh. Most of its toys sell before Diwali and the year-end holidays. Its sales forecast for next year is (₹ lakh): <b>Q1 (Apr–Jun) ${d.S[0]}</b>, <b>Q2 (Jul–Sep) ${d.S[1]}</b>, <b>Q3 (Oct–Dec) ${d.S[2]}</b> and <b>Q4 (Jan–Mar) ${d.S[3]}</b>.</p>
      <p>Today the firm makes each quarter's toys in that quarter. This is seasonal production. Its cost of goods sold is then <b>${P(d.cS, 0)}</b> of sales.</p>
      <p>It is considering <b>level production</b>. This means the same output in every quarter, enough for the whole year's sales. Overtime would end, so cost of goods sold would fall to <b>${P(d.cL, 0)}</b> of sales. Storing and handling the extra stock would cost <b>₹${d.stor} lakh</b> a year.</p>
      <p>Stock at the start of Q1 is <b>₹${d.inv0} lakh</b> at cost. Value all output and stock at the level-production cost of ${P(d.cL, 0)} of sales (as in class). Ignore interest and taxes.</p>`,
    solve(d) {
      const tot = sum(d.S), out = d.cL * tot / 4, cogs = d.S.map(s => d.cL * s), inv = [];
      let I = d.inv0; cogs.forEach(c => { I += out - c; inv.push(I); });
      const peak = Math.max(...inv), pq = inv.indexOf(peak);
      const save = (d.cS - d.cL) * tot, gain = save - d.stor;
      const extra = inv.map(x => x - d.inv0);
      return { tot, out, cogs, inv, peak, pq, save, gain, extra, q3have: inv[1] + out };
    },
    parts: [
      { key: 'out', label: '(a) The cost of the output made in each quarter under level production', unit: '₹ lakh' },
      { key: 'peak', label: '(b) The highest stock at the end of any quarter under level production', unit: '₹ lakh' },
      { key: 'gain', label: '(c) The yearly rise in profit from level production, before interest and taxes', unit: '₹ lakh' }],
    hints: ['Level output at cost = 68% × the year\'s sales ÷ 4.',
      'Each quarter: closing stock = opening stock + output − cost of goods sold. Cost of goods sold = 68% of that quarter\'s sales.',
      'The saving is the fall in cost of goods sold on the year\'s sales. Then subtract the storage cost.'],
    steps: (d, r) => {
      const Q = ['Q1', 'Q2', 'Q3', 'Q4'];
      let op = d.inv0; const rows = [];
      Q.forEach((q, i) => { rows.push([q, n2(op), n2(r.out), n2(r.cogs[i]), `<b>${n2(r.inv[i])}</b>`]); op = r.inv[i]; });
      return [
        { t: 'Level output', html: `<div class="formula">Year's sales = ${d.S.join(' + ')} = ₹${r.tot} lakh<br>Output at cost each quarter = ${P(d.cL, 0)} × ${r.tot} ÷ 4 = <b>${L(r.out)}</b></div>` },
        { t: 'The stock schedule', html: tbl(['Quarter', 'Opening stock', '+ Output', '− Cost of goods sold (68% of sales)', '= Closing stock'], rows) + `<p>Stock builds in Q1 and Q2, when output is larger than sales. It peaks at <b>${L(r.peak)}</b> at the end of Q${r.pq + 1}. The Q3 rush then draws it down, and it is back to ₹${d.inv0} lakh at the end of the year.</p>` },
        { t: 'The gain before interest and taxes', html: `<div class="formula">Saving = (${P(d.cS, 0)} − ${P(d.cL, 0)}) × ${r.tot} = ${L(r.save)}<br>Gain = ${n2(r.save)} − ${d.stor} (storage) = <b>${L(r.gain)}</b></div>` },
        { t: 'Extra insight (not asked): the stock must be financed', html: `Compared with keeping ₹${d.inv0} lakh, level production holds ${n2(r.extra[0])} lakh more stock at the end of Q1 and ${n2(r.extra[1])} lakh more at the end of Q2. That money is tied up until the toys are sold, so it must come from cash or a bank loan, and the interest reduces the ₹${n2(r.gain)} lakh gain. At the end of Q3 stock is only ${n2(r.inv[2])} lakh. Q3 still works: the firm has ${n2(r.inv[1])} + ${n2(r.out)} = ${n2(r.q3have)} lakh of toys to sell, against ${n2(r.cogs[2])} lakh needed.` }];
    },
    takeaway: (d, r) => `Level production turns a seasonal pattern of sales into a seasonal pattern of stock. The saving comes from the factory (${L(r.save)} a year here). The cost comes from storing and financing the toys made ahead of the season. Toy World faced the same trade-off, on a much larger scale.`
  });

  /* ---------------- Case 2 (Medium): a quarterly cash budget and the bank loan ---------------- */
  problems.push({
    id: 's19-P2', code: 'Case 2', level: 'Medium',
    title: 'A winter-goods maker in Panipat: a quarterly cash budget and the bank loan',
    covers: 'Collections one quarter after the sale · a quarterly cash budget · the bank loan as the plug that keeps cash at its minimum · the peak loan and its repayment',
    data: { S: [40, 160, 320, 80], prev: 80, c: 0.70, other: 25, m: 20 },
    story: d => `<p><b>Panipat Blankets</b> makes woollen blankets. It makes to order, so it produces each quarter's sales in that quarter (seasonal production).</p>
      <p>Its sales forecast is (₹ lakh): <b>Q1 (Apr–Jun) ${d.S[0]}</b>, <b>Q2 (Jul–Sep) ${d.S[1]}</b>, <b>Q3 (Oct–Dec) ${d.S[2]}</b> and <b>Q4 (Jan–Mar) ${d.S[3]}</b>. Dealers pay <b>one quarter after</b> they buy. The ₹${d.prev} lakh of sales made in the quarter just ended will be collected in Q1.</p>
      <p>Production costs are <b>${P(d.c, 0)}</b> of sales, paid in the quarter of production. Other costs are <b>₹${d.other} lakh a quarter</b>, paid as they occur.</p>
      <p>The firm starts Q1 with <b>₹${d.m} lakh</b> of cash and no loan. It must hold at least <b>₹${d.m} lakh</b> of cash at the end of every quarter. Its bank lends whatever is needed, and the firm repays the loan as soon as it can. Ignore interest and taxes.</p>`,
    solve(d) {
      const coll = [d.prev, d.S[0], d.S[1], d.S[2]], out = d.S.map(s => d.c * s), other = [1, 1, 1, 1].map(() => d.other);
      const rows = budget(coll, out, other, 0, d.m);
      const peak = Math.max(...rows.map(x => x.loan)), pq = rows.findIndex(x => x.loan === peak);
      const profit = sum(d.S) * (1 - d.c) - 4 * d.other;
      return { rows, coll, out, loanQ2: rows[1].loan, peak, pq, cashQ4: rows[3].cash, profit };
    },
    parts: [
      { key: 'loanQ2', label: '(a) The bank loan at the end of Q2', unit: '₹ lakh' },
      { key: 'peak', label: '(b) The largest bank loan at the end of any quarter', unit: '₹ lakh' },
      { key: 'cashQ4', label: '(c) Cash at the end of Q4, after repaying the loan', unit: '₹ lakh' }],
    hints: ['Cash collected in a quarter = sales of the quarter before.',
      'Cash before borrowing = opening cash + cash collected − production costs − other costs.',
      'If cash before borrowing is below ₹20 lakh, the loan rises by the gap. If it is above, the surplus repays the loan first; anything left stays as cash.'],
    steps: (d, r) => [
      { t: 'Cash collected and paid each quarter', html: tbl(['', 'Q1', 'Q2', 'Q3', 'Q4'], [
        ['Sales', ...d.S.map(x => n2(x, 0))], ['Cash collected (last quarter\'s sales)', ...r.coll.map(x => n2(x, 0))], ['Production costs (70% of sales)', ...r.out.map(x => n2(x))]]) },
      { t: 'The cash budget', html: budgetTable(r.rows, ['Q1', 'Q2', 'Q3', 'Q4'], '₹ lakh') },
      { t: 'The answers', html: `<div class="formula">(a) Loan at the end of Q2 = <b>${L(r.loanQ2)}</b><br>(b) Largest loan = <b>${L(r.peak)}</b>, at the end of Q${r.pq + 1}<br>(c) Cash at the end of Q4 = <b>${L(r.cashQ4)}</b></div>` },
      { t: 'Extra insight (not asked): profit and cash', html: `Profit for the year = ${sum(d.S)} × ${P(1 - d.c, 0)} − 4 × ${d.other} = ${L(r.profit)}. Cash rises by the same amount, from ₹${d.m} to ₹${n2(r.cashQ4)} lakh, because receivables end the year where they started (₹${d.prev} lakh). Within the year the two part ways. At the end of Q3 dealers owe ₹${d.S[2]} lakh, and that is why the firm needs a ₹${n2(r.peak)} lakh loan although it is profitable.` }],
    takeaway: (d, r) => `A profitable seasonal firm can still need a large bank loan. Cash goes out when the goods are made and comes in a quarter after they are sold. The loan peaks when receivables peak, at the end of the busy quarter, and is repaid as dealers pay. This is the same pattern as Toy World's Exhibit 1.`
  });

  /* ---------------- Case 3 (Hard): seasonal or level production, profit and peak borrowing ---------------- */
  problems.push({
    id: 's19-P3', code: 'Case 3', level: 'Hard',
    title: 'Seasonal or level production at an umbrella maker in Alappuzha: profit and peak borrowing',
    covers: 'The stock schedule under level production · two quarterly cash budgets with interest on the opening loan · profit under each plan · the peak loan against the bank\'s credit line',
    data: { S: [20, 40, 260, 180], prev: 150, cS: 0.70, cL: 0.64, other: 20, stor: 6, inv0: 20, m: 10, r: 0.12, line: 80 },
    story: d => `<p><b>Alappuzha Umbrella Works</b> sells umbrellas across Kerala. Sales peak just before and during the monsoon. Its plan year starts on 1 October. The sales forecast is (₹ lakh): <b>Q1 (Oct–Dec) ${d.S[0]}</b>, <b>Q2 (Jan–Mar) ${d.S[1]}</b>, <b>Q3 (Apr–Jun) ${d.S[2]}</b> and <b>Q4 (Jul–Sep) ${d.S[3]}</b>.</p>
      <p>Dealers pay <b>one quarter after</b> they buy. The ₹${d.prev} lakh of sales made in the quarter just ended will be collected in Q1. The firm compares two plans.</p>
      <ul><li><b>Seasonal production</b>: make each quarter's sales in that quarter. Cost of goods sold is <b>${P(d.cS, 0)}</b> of sales.</li>
      <li><b>Level production</b>: make the same amount in every quarter, enough for the year. Cost of goods sold falls to <b>${P(d.cL, 0)}</b> of sales, because overtime ends. Extra storage costs <b>₹${d.stor} lakh</b> a year, paid ₹${n2(d.stor / 4, 1)} lakh each quarter.</li></ul>
      <p>Under both plans, the cost of output is paid in the quarter it is made. Other costs are <b>₹${d.other} lakh a quarter</b>, paid in the same quarter. Stock at the start is <b>₹${d.inv0} lakh</b>. Value output and stock at each plan's own cost rate.</p>
      <p>The firm starts with <b>₹${d.m} lakh</b> of cash, which is also its minimum, and no loan. The bank charges <b>${P(d.r, 0)} a year</b>, so ${P(d.r / 4, 0)} a quarter, on the loan at the start of each quarter. The interest is paid in that quarter. The bank's credit line is <b>₹${d.line} lakh</b>. Ignore taxes.</p>`,
    solve(d) {
      const tot = sum(d.S), coll = [d.prev, d.S[0], d.S[1], d.S[2]];
      const outS = d.S.map(s => d.cS * s), outL = [0, 0, 0, 0].map(() => d.cL * tot / 4);
      const rS = budget(coll, outS, [0, 0, 0, 0].map(() => d.other), d.r / 4, d.m);
      const rL = budget(coll, outL, [0, 0, 0, 0].map(() => d.other + d.stor / 4), d.r / 4, d.m);
      const inv = []; let I = d.inv0; d.S.forEach(s => { I += d.cL * tot / 4 - d.cL * s; inv.push(I); });
      const iS = sum(rS.map(x => x.intr)), iL = sum(rL.map(x => x.intr));
      const pS = tot * (1 - d.cS) - 4 * d.other - iS, pL = tot * (1 - d.cL) - 4 * d.other - d.stor - iL;
      const peakS = Math.max(...rS.map(x => x.loan)), peakL = Math.max(...rL.map(x => x.loan));
      return { tot, outL: outL[0], rS, rL, inv, invQ2: inv[1], iS, iL, pS, pL, peakS, peakL, over: peakL - d.line };
    },
    parts: [
      { key: 'invQ2', label: '(a) Level production: the stock at the end of Q2', unit: '₹ lakh' },
      { key: 'peakS', label: '(b) Seasonal production: the largest bank loan at the end of any quarter', unit: '₹ lakh' },
      { key: 'peakL', label: '(c) Level production: the largest bank loan at the end of any quarter', unit: '₹ lakh', abs: 0.3 },
      { key: 'pS', label: '(d) Seasonal production: profit for the year', unit: '₹ lakh', abs: 0.2 },
      { key: 'pL', label: '(e) Level production: profit for the year', unit: '₹ lakh', abs: 0.2 }],
    hints: ['Level output at cost = 64% × 500 ÷ 4 = 80 a quarter. Stock: opening + 80 − 64% of the quarter\'s sales.',
      'Cash collected in each quarter = sales of the quarter before, under both plans.',
      'Seasonal plan payments = 70% of the quarter\'s sales + 20. Level plan payments = 80 + 20 + 1.5. Add interest at 3% of the loan at the start of the quarter.',
      'Profit = sales − cost of goods sold − other costs − storage (level only) − interest. Cost of goods sold is the plan\'s cost rate × the year\'s sales.'],
    steps: (d, r) => {
      const Q = ['Q1 (Oct–Dec)', 'Q2 (Jan–Mar)', 'Q3 (Apr–Jun)', 'Q4 (Jul–Sep)'];
      let op = d.inv0; const sr = [];
      d.S.forEach((s, i) => { sr.push([Q[i], n2(op), n2(r.outL), n2(d.cL * s), `<b>${n2(r.inv[i])}</b>`]); op = r.inv[i]; });
      return [
        { t: 'Level production: the stock schedule', html: `<div class="formula">Output at cost = ${P(d.cL, 0)} × ${r.tot} ÷ 4 = ${L(r.outL)} a quarter</div>` + tbl(['Quarter', 'Opening stock', '+ Output', '− Cost of goods sold', '= Closing stock'], sr) + `<p>(a) Stock at the end of Q2 = <b>${L(r.invQ2)}</b>.</p>` },
        { t: 'Seasonal production: the cash budget', html: budgetTable(r.rS, Q, '₹ lakh. Cost of output = 70% of the quarter\'s sales') + `<p>(b) Largest loan = <b>${L(r.peakS)}</b>, at the end of Q3, inside the ₹${d.line} lakh line.</p>` },
        { t: 'Level production: the cash budget', html: budgetTable(r.rL, Q, '₹ lakh. Cost of output = 80 a quarter; other costs = 20 + 1.5 storage') + `<p>(c) Largest loan = <b>${L(r.peakL)}</b>, at the end of Q3. It is ${L(r.over)} above the credit line.</p>` },
        { t: 'Profit under each plan', html: `<div class="formula">(d) Seasonal: ${r.tot} − ${P(d.cS, 0)} × ${r.tot} − 4 × ${d.other} − interest ${n2(r.iS)} = <b>${L(r.pS)}</b><br>(e) Level: ${r.tot} − ${P(d.cL, 0)} × ${r.tot} − 4 × ${d.other} − ${d.stor} − interest ${n2(r.iL)} = <b>${L(r.pL)}</b></div>Check: stock ends the year where it started under both plans. Receivables rise from ₹${d.prev} lakh to ₹${d.S[3]} lakh, which is profit not yet collected. So each plan's profit = rise in cash + rise in receivables: (${n2(r.rS[3].cash)} − ${d.m}) + (${d.S[3]} − ${d.prev}) and (${n2(r.rL[3].cash)} − ${d.m}) + (${d.S[3]} − ${d.prev}).` },
        { t: 'Why the level plan borrows more', html: `Under level production the firm spends ₹${n2(r.outL + d.other + d.stor / 4)} lakh every quarter, including the slow Q1 and Q2, but its cash still arrives a quarter after each sale. At the end of Q3 it holds ₹${n2(r.inv[2])} lakh of umbrellas and is owed ₹${d.S[2]} lakh by dealers. Seasonal production spends little until the season, so it borrows less.` }];
    },
    takeaway: (d, r) => `Level production raises profit from ${L(r.pS)} to ${L(r.pL)}, but its loan peaks at ${L(r.peakL)}, above the ₹${d.line} lakh line. The extra profit is real only if the bank will lend more, usually against the stock and receivables. Otherwise the firm can level only part of its output. This is the Toy World decision in miniature.`
  });

  /* ---------------- Case 4 (Hard): seasonal production, level sales ---------------- */
  problems.push({
    id: 's19-P4', code: 'Case 4', level: 'Hard',
    title: 'Seasonal production and level sales at a sugar mill in Kolhapur: stock, borrowing and interest',
    covers: 'A stock schedule when output is seasonal and sales are level · a quarterly cash budget with interest on the opening loan · profit for the year · the loan against the stock that secures it',
    data: { out: [128, 160, 32, 0], sale: 100, c: 0.80, inv0: 40, other: 10, m: 5, r: 0.10 },
    story: d => `<p><b>Kolhapur Sugar Mills</b> crushes sugarcane in Maharashtra. Cane is crushed only from November to April. So its <b>production is seasonal</b>, but sugar <b>sells evenly</b> through the year. Its plan year starts on 1 October.</p>
      <p>The cost of producing the year's sugar (cane and processing) is paid in the quarter of production (₹ crore): <b>Q1 (Oct–Dec) ${d.out[0]}</b>, <b>Q2 (Jan–Mar) ${d.out[1]}</b>, <b>Q3 (Apr–Jun) ${d.out[2]}</b> and <b>Q4 (Jul–Sep) ${d.out[3]}</b>.</p>
      <p>The mill sells <b>₹${d.sale} crore</b> of sugar every quarter. Buyers pay in the same quarter. The cost of the sugar sold is <b>${P(d.c, 0)}</b> of sales. Stock at the start of Q1 is <b>₹${d.inv0} crore</b> at cost. Other costs are <b>₹${d.other} crore a quarter</b>, paid in the same quarter.</p>
      <p>The mill starts with <b>₹${d.m} crore</b> of cash, which is also its minimum, and no loan. The bank charges <b>${P(d.r, 0)} a year</b>, so ${P(d.r / 4, 1)} a quarter, on the loan at the start of each quarter. The interest is paid in that quarter. Ignore taxes.</p>`,
    solve(d) {
      const coll = [d.sale, d.sale, d.sale, d.sale], cogs = d.c * d.sale;
      const rows = budget(coll, d.out, [d.other, d.other, d.other, d.other], d.r / 4, d.m);
      const inv = []; let I = d.inv0; d.out.forEach(o => { I += o - cogs; inv.push(I); });
      const peak = Math.max(...rows.map(x => x.loan)), pq = rows.findIndex(x => x.loan === peak);
      const intr = sum(rows.map(x => x.intr)), profit = 4 * d.sale - 4 * cogs - 4 * d.other - intr;
      return { rows, inv, cogs, invQ2: inv[1], peak, pq, intr, profit, cover: rows[1].loan / inv[1] };
    },
    parts: [
      { key: 'invQ2', label: '(a) The stock at the end of Q2, at cost', unit: '₹ crore' },
      { key: 'peak', label: '(b) The largest bank loan at the end of any quarter', unit: '₹ crore', abs: 0.3 },
      { key: 'intr', label: '(c) Total interest paid in the year', unit: '₹ crore', abs: 0.03 },
      { key: 'profit', label: '(d) Profit for the year', unit: '₹ crore', abs: 0.05 },
      { key: 'cover', label: '(e) The bank lends against the sugar stock. At the end of Q2, what is the loan as a percentage of the stock (at cost)?', unit: '%', tol: 0.0005 }],
    hints: ['Cost of sugar sold = 80% × 100 = 80 every quarter. Stock = opening + cost of production − 80.',
      'Cash before borrowing = opening cash + 100 − cost of production − 10 − interest. Interest = 2.5% of the loan at the start of the quarter.',
      'Profit = sales − cost of sugar sold − other costs − interest. Production cost that goes into stock is not yet an expense.',
      'For (e), divide the loan at the end of Q2 by the stock at the end of Q2.'],
    steps: (d, r) => {
      const Q = ['Q1 (Oct–Dec)', 'Q2 (Jan–Mar)', 'Q3 (Apr–Jun)', 'Q4 (Jul–Sep)'];
      let op = d.inv0; const sr = [];
      d.out.forEach((o, i) => { sr.push([Q[i], n2(op), n2(o), n2(r.cogs), `<b>${n2(r.inv[i])}</b>`]); op = r.inv[i]; });
      return [
        { t: 'The stock schedule', html: tbl(['Quarter', 'Opening stock', '+ Cost of production', '− Cost of sugar sold', '= Closing stock'], sr) + `<p>(a) Stock at the end of Q2 = <b>${C(r.invQ2)}</b>. It builds while cane is crushed and falls once crushing stops.</p>` },
        { t: 'The cash budget', html: budgetTable(r.rows, Q, '₹ crore. Cash collected = 100 a quarter; interest = 2.5% of the loan at the start of the quarter') + `<p>(b) Largest loan = <b>${C(r.peak)}</b>, at the end of Q${r.pq + 1}.</p>` },
        { t: 'Interest and profit', html: `<div class="formula">(c) Interest = ${r.rows.map(x => n2(x.intr, 4)).join(' + ')} = <b>${C(r.intr)}</b><br>(d) Profit = 4 × ${d.sale} − 4 × ${n2(r.cogs, 0)} − 4 × ${d.other} − ${n2(r.intr, 4)} = <b>${C(r.profit)}</b></div>Check: stock ends the year where it started (₹${d.inv0} crore), so profit equals the rise in cash: ${n2(r.rows[3].cash, 4)} − ${d.m}.` },
        { t: 'The loan against the stock', html: `<div class="formula">(e) ${n2(r.rows[1].loan, 4)} ÷ ${n2(r.invQ2)} = <b>${P(r.cover)}</b></div>The stock is worth more than the loan, so the bank is well covered. As sugar is sold, the stock and the loan fall together.` }];
    },
    takeaway: (d, r) => `The sugar mill is Toy World's level-production plan turned around. Output is bunched into the crushing season while sales are spread over the year, so stock piles up and the bank finances it until it is sold. Real sugar mills show the same pattern: see the Balrampur Chini and Triveni figures in the tab "Seasonal businesses in India".`
  });

  /* ---------------- Case 5 (Hard): level production and forecast risk ---------------- */
  problems.push({
    id: 's19-P5', code: 'Case 5', level: 'Hard',
    title: 'Level production and forecast risk: unsold stock at a toy maker in Etikoppaka',
    covers: 'Profit under seasonal and level production · stock left over when sales fall short of the forecast · the break-even fall in the value of unsold stock · the break-even sales shortfall',
    data: { S: [40, 40, 120, 200], cS: 0.70, cL: 0.65, other: 15, stor: 4, short: 0.25 },
    story: d => `<p><b>Etikoppaka Toys</b> makes lacquered wooden toys in Andhra Pradesh. Its plan year runs from January to December. The sales forecast is (₹ lakh): <b>Q1 ${d.S[0]}</b>, <b>Q2 ${d.S[1]}</b>, <b>Q3 ${d.S[2]}</b> and <b>Q4 ${d.S[3]}</b>.</p>
      <ul><li><b>Seasonal production</b>: output follows the orders actually received. Cost of goods sold is <b>${P(d.cS, 0)}</b> of sales.</li>
      <li><b>Level production</b>: the output for all four quarters is fixed at the start of the year, from the forecast. Cost of goods sold falls to <b>${P(d.cL, 0)}</b> of sales. Extra storage costs <b>₹${d.stor} lakh</b> a year.</li></ul>
      <p>Other costs are <b>₹${d.other} lakh a quarter</b> under both plans. Unsold toys are valued at cost unless a part says otherwise. Ignore interest, taxes and the stock the firm always keeps.</p>`,
    solve(d) {
      const tot = sum(d.S), late = d.S[2] + d.S[3];
      const pS0 = tot * (1 - d.cS) - 4 * d.other, pL0 = tot * (1 - d.cL) - 4 * d.other - d.stor, gain = pL0 - pS0;
      const act = tot - d.short * late, outL = d.cL * tot;
      const pS1 = act * (1 - d.cS) - 4 * d.other, pL1 = act * (1 - d.cL) - 4 * d.other - d.stor;
      const unsold = outL - d.cL * act, wd = (pL1 - pS1) / unsold;
      const sStar = gain / (late * (1 - (1 - d.cS)));   // 76 − 320s = 60 − 96s  ⇒  s = 16 ÷ 224
      return { tot, late, pS0, pL0, gain, act, outL, pS1, pL1, unsold, wd, sStar };
    },
    parts: [
      { key: 'gain', label: '(a) If the forecast is right, by how much does level production raise the year\'s profit?', unit: '₹ lakh' },
      { key: 'pL1', label: '(b) Sales in Q3 and Q4 turn out 25% below the forecast. What is the profit under level production, with unsold toys valued at cost?', unit: '₹ lakh' },
      { key: 'unsold', label: '(c) In (b), what is the cost of the toys left unsold at the end of the year under level production?', unit: '₹ lakh' },
      { key: 'wd', label: '(d) In (b), the unsold toys go out of fashion. By what percentage of their cost can their value fall before level production earns less than seasonal production?', unit: '%', tol: 0.0005 },
      { key: 'sStar', label: '(e) Now suppose any unsold toys are worth nothing. What equal shortfall in Q3 and Q4 sales makes the two plans\' profits equal?', unit: '%', tol: 0.0005 }],
    hints: ['Profit = sales − cost of goods sold − other costs (− storage under level production). Cost of goods sold is charged only on the toys sold.',
      'Under level production output is fixed at 65% × 400 = 260, whatever the sales. Under seasonal production output simply falls with the orders.',
      'Unsold stock = cost of output − cost of the toys sold.',
      'For (d), the level plan\'s lead in (b) is what a fall in the stock\'s value can absorb. For (e), write both profits as functions of the shortfall s, with all unsold stock written off, and set them equal.'],
    steps: (d, r) => [
      { t: 'Profit if the forecast is right', html: `<div class="formula">Seasonal: ${r.tot} × ${P(1 - d.cS, 0)} − 4 × ${d.other} = ${L(r.pS0)}<br>Level: ${r.tot} × ${P(1 - d.cL, 0)} − 4 × ${d.other} − ${d.stor} = ${L(r.pL0)}<br>(a) Gain = <b>${L(r.gain)}</b></div>` },
      { t: 'Profit when Q3 and Q4 fall 25% short', html: `<div class="formula">Actual sales = ${d.S[0]} + ${d.S[1]} + ${n2(d.S[2] * (1 - d.short), 0)} + ${n2(d.S[3] * (1 - d.short), 0)} = ${L(r.act, 0)}<br>Seasonal: ${n2(r.act, 0)} × ${P(1 - d.cS, 0)} − ${4 * d.other} = ${L(r.pS1)}<br>(b) Level: ${n2(r.act, 0)} × ${P(1 - d.cL, 0)} − ${4 * d.other} − ${d.stor} = <b>${L(r.pL1)}</b></div>With unsold toys at cost, the level plan still earns more, because its margin is higher on every toy that is sold.` },
      { t: 'The unsold stock', html: `<div class="formula">(c) Output at cost ${n2(r.outL, 0)} − cost of toys sold ${P(d.cL, 0)} × ${n2(r.act, 0)} = ${n2(r.outL, 0)} − ${n2(d.cL * r.act, 0)} = <b>${L(r.unsold)}</b></div>Seasonal production has no such stock: it made only what was ordered.` },
      { t: 'The break-even fall in the value of the stock', html: `<div class="formula">The level plan leads by ${n2(r.pL1)} − ${n2(r.pS1)} = ${L(r.pL1 - r.pS1)}<br>(d) Break-even fall = ${n2(r.pL1 - r.pS1)} ÷ ${n2(r.unsold)} = <b>${P(r.wd)}</b></div>If the unsold toys must be sold off at more than about ${P(r.wd, 0)} below cost, seasonal production would have earned more.` },
      { t: 'The break-even shortfall when unsold toys are worthless', html: `<div class="formula">Let s be the shortfall in Q3 and Q4 sales (forecast ${r.late}). Lost sales = ${r.late}s.<br>Seasonal: ${P(1 - d.cS, 0)} × (${r.tot} − ${r.late}s) − ${4 * d.other} = ${n2(r.pS0)} − ${n2(r.late * (1 - d.cS))}s<br>Level, stock written off: (${r.tot} − ${r.late}s) − ${n2(r.outL, 0)} − ${4 * d.other} − ${d.stor} = ${n2(r.pL0)} − ${r.late}s<br>Equal when ${n2(r.pL0)} − ${r.late}s = ${n2(r.pS0)} − ${n2(r.late * (1 - d.cS))}s ⇒ s = ${n2(r.gain)} ÷ ${n2(r.late * d.cS)} = <b>${P(r.sStar)}</b></div>` }],
    takeaway: (d, r) => `Level production is a bet on the forecast. If the toys sell, it earns ${L(r.gain)} more. If a fad fades and leftover toys are worth nothing, a shortfall of only ${P(r.sStar, 1)} in the peak season wipes out the gain. Toy World's own products had swung by 30–35% from one year to the next, which is why this risk sat at the centre of the case.`
  });

  window.S19_PROBLEMS = problems;
})();
