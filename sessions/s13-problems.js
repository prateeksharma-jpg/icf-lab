/* Session 13: changing payout ratios, relative valuation and the justified P/E.
   Five real-world cases (2 medium, then 3 hard). Every number in a solution is computed from the case data.
   Calculator-friendly: no case asks for more than three explicit years of cash flows. */
(function () {
  'use strict';
  const { F } = ICF;
  const P = x => F.pct(x, 2), R = (x, d = 2) => (x < 0 ? '−₹' : '₹') + F.big(Math.abs(x), d), X = (x, d = 2) => F.n(x, d) + '×';
  const tbl = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';
  const pct0 = x => (x * 100).toFixed(x * 100 % 1 ? 1 : 0) + '%';
  const sgn = x => (x >= 0 ? '+' : '−') + F.pct(Math.abs(x), 2);

  const problems = [];

  /* ---------------- Case 1 (Medium): relative valuation with peer P/Es ---------------- */
  problems.push({
    id: 's13-P1', code: 'Case 1', level: 'Medium',
    title: 'A snacks company: value it from its listed peers',
    covers: 'Relative valuation in four steps · P/E of comparable firms · average versus median · value = peer multiple × the firm\'s EPS',
    data: { eps: 24, price: 1020, peers: [['Peer A', 38], ['Peer B', 44], ['Peer C', 52], ['Peer D', 47], ['Peer E', 90]] },
    story: d => `<p><b>Mewar Snacks Ltd</b> makes packaged namkeen and biscuits. Its earnings per share for the year just ended are <b>EPS<sub>0</sub> = ₹${d.eps}</b>, and its share trades at <b>₹${F.big(d.price)}</b>.</p>
      <p>An analyst picks five listed packaged-food companies with similar products and customers. Their current P/E ratios (price ÷ EPS for the year just ended) are:</p>` +
      tbl(['Comparable', 'P/E'], d.peers.map(([n, v]) => [n, v + '×'])) +
      `<p>Peer E's earnings fell sharply last year because of a one-time loss on closing a factory, so its P/E looks unusually high.</p>`,
    solve(d) {
      const v = d.peers.map(x => x[1]), s = v.slice().sort((a, b) => a - b);
      const mean = v.reduce((a, x) => a + x, 0) / v.length, med = s[Math.floor(s.length / 2)];
      return { mean, med, val: med * d.eps, valMean: mean * d.eps, pe: d.price / d.eps, s };
    },
    parts: [
      { key: 'mean', label: '(a) Average (mean) P/E of the five peers', unit: 'x' },
      { key: 'med', label: '(b) Median P/E of the five peers', unit: 'x' },
      { key: 'val', label: '(c) Value of one Mewar share using the median peer P/E', unit: '₹' }],
    hints: ['Average = sum of the five P/Es ÷ 5.',
      'Median: sort the five P/Es from lowest to highest and take the middle one.',
      'Value = (P/E)<sub>median</sub> × EPS<sub>Mewar</sub>.'],
    steps: (d, r) => [
      { t: 'Average P/E', html: `(${d.peers.map(x => x[1]).join(' + ')}) ÷ 5 = ${d.peers.reduce((a, x) => a + x[1], 0)} ÷ 5 = <b>${X(r.mean, 2)}</b>` },
      { t: 'Median P/E', html: `Sorted: ${r.s.join(', ')}. The middle (third) value is <b>${X(r.med, 0)}</b>.<br>The median ignores how extreme the highest and lowest values are. Peer E's 90× comes from a one-time fall in its earnings, not from better prospects, and it pulls the average up to ${X(r.mean, 1)}. The median is not affected.` },
      { t: 'Value of a Mewar share', html: `<div class="formula">Value = (P/E)<sub>median</sub> × EPS<sub>Mewar</sub> = ${r.med} × ${d.eps} = <b>${R(r.val, 0)}</b></div>Using the average instead would give ${F.n(r.mean, 1)} × ${d.eps} = ₹${F.big(r.valMean, 1)}, about ${F.n((r.valMean / r.val - 1) * 100, 0)}% more, only because of Peer E's one-off.` },
      { t: 'Extra insight (not asked): what the market price says', html: `Mewar's own P/E is ${F.big(d.price)} ÷ ${d.eps} = ${X(r.pe, 1)}, below the peer median of ${X(r.med, 0)}. Its price of ₹${F.big(d.price)} is ${F.n((1 - d.price / r.val) * 100, 1)}% below the ₹${F.big(r.val)} the median implies. Before calling it a bargain, check the fundamentals that drive P/E: if Mewar grows more slowly, is riskier or earns a lower ROE than its peers, a lower P/E is deserved. Relative valuation also says nothing about whether the whole sector is fairly priced.` }],
    takeaway: (d, r) => `This is how most share valuations are done in the real world: find comparable firms, standardise their prices into a multiple, and apply it to your firm. Use the median when one peer's multiple is distorted by a one-off: here the average would have overstated Mewar's value by about ${F.n((r.valMean / r.val - 1) * 100, 0)}%.`
  });

  /* ---------------- Case 2 (Medium): justified P/E against the actual P/E ---------------- */
  problems.push({
    id: 's13-P2', code: 'Case 2', level: 'Medium',
    title: 'A cement company: is its P/E justified?',
    covers: 'CAPM cost of equity · justified P/E = payout ratio × (1 + g) ÷ (r − g) · comparing the justified and the actual P/E',
    data: { eps: 40, dps: 24, g: 0.065, rf: 0.072, beta: 0.70, mrp: 0.07, price: 520 },
    story: d => `<p><b>Sabarmati Cement Ltd</b> is a mature company in stable growth. For the year just ended it earned <b>EPS<sub>0</sub> = ₹${d.eps}</b> and paid a dividend of <b>DPS<sub>0</sub> = ₹${d.dps}</b>. It will keep this payout ratio, and its earnings and dividends are expected to grow at <b>${P(d.g)}</b> a year forever.</p>
      <p>Its beta is <b>${d.beta.toFixed(2)}</b>, the 10-year G-sec yields <b>${P(d.rf)}</b> and the market risk premium is <b>${P(d.mrp)}</b>. The share trades at <b>₹${d.price}</b>.</p>`,
    solve(d) {
      const r = d.rf + d.beta * d.mrp, po = d.dps / d.eps, jpe = po * (1 + d.g) / (r - d.g), val = jpe * d.eps;
      return { r, po, jpe, val, prem: d.price / val - 1, ape: d.price / d.eps, fwd: po / (r - d.g) };
    },
    parts: [
      { key: 'r', label: '(a) Cost of equity, r', unit: '%' },
      { key: 'jpe', label: '(b) Justified P/E (based on EPS<sub>0</sub>)', unit: 'x' },
      { key: 'prem', label: '(c) By what percentage is the market price above (+) or below (−) the value implied by the justified P/E?', unit: '%', tol: 0.003 }],
    hints: ['CAPM: r = R<sub>f</sub> + β × market risk premium.',
      'Payout ratio = DPS<sub>0</sub> ÷ EPS<sub>0</sub>. Justified P/E = payout ratio × (1 + g) ÷ (r − g).',
      'Value implied by the justified P/E = justified P/E × EPS<sub>0</sub>. Then compare: price ÷ value − 1.'],
    steps: (d, r) => [
      { t: 'Cost of equity', html: `r = ${P(d.rf)} + ${d.beta.toFixed(2)} × ${P(d.mrp)} = <b>${P(r.r)}</b>` },
      { t: 'Justified P/E', html: `Payout ratio = ${d.dps} ÷ ${d.eps} = ${pct0(r.po)}.<div class="formula">Justified P/E = payout × (1 + g) ÷ (r − g) = ${F.n(r.po, 2)} × ${F.n(1 + d.g, 3)} ÷ (${P(r.r)} − ${P(d.g)}) = ${F.n(r.po * (1 + d.g), 3)} ÷ ${F.n(r.r - d.g, 3)} = <b>${X(r.jpe, 2)}</b></div>Where it comes from: P<sub>0</sub> = DPS<sub>1</sub> ÷ (r − g) = EPS<sub>0</sub> × payout × (1 + g) ÷ (r − g). Divide both sides by EPS<sub>0</sub>.` },
      { t: 'Compare with the market', html: `Value implied by the justified P/E = ${F.n(r.jpe, 4)} × ${d.eps} = ₹${F.n(r.val, 2)}.<div class="formula">${d.price} ÷ ${F.n(r.val, 2)} − 1 = <b>${sgn(r.prem)}</b></div>Equivalently, the actual P/E is ${d.price} ÷ ${d.eps} = ${X(r.ape, 2)} against a justified ${X(r.jpe, 2)}. The share looks <b>${r.prem > 0 ? 'overvalued' : 'undervalued'}</b> on these inputs.` },
      { t: 'Extra insight (not asked): the forward P/E version', html: `The forward P/E uses next year's EPS: P<sub>0</sub> ÷ EPS<sub>1</sub>. Since P<sub>0</sub> = payout × EPS<sub>1</sub> ÷ (r − g), the justified forward P/E is payout ÷ (r − g) = ${F.n(r.po, 2)} ÷ ${F.n(r.r - d.g, 3)} = ${X(r.fwd, 2)}, which is the justified P/E ÷ (1 + g). Always compare like with like: a forward justified P/E with an actual forward P/E.` }],
    takeaway: (d, r) => `A P/E is not "high" or "low" on its own: it has to be compared with what the firm's growth, risk and payout justify. Sabarmati's market P/E of ${X(r.ape, 1)} is about ${F.n(Math.abs(r.prem) * 100, 0)}% ${r.prem > 0 ? 'above' : 'below'} the ${X(r.jpe, 1)} its fundamentals justify, so either the market expects more growth than ${P(d.g)}, or the share is ${r.prem > 0 ? 'expensive' : 'cheap'}.`
  });

  /* ---------------- Case 3 (Hard): payout change, value, PVGO, and the value of waiting ---------------- */
  problems.push({
    id: 's13-P3', code: 'Case 3', level: 'Hard',
    title: 'A chemicals company that will start paying out more',
    covers: 'Growth in earnings g<sub>t</sub> = retention<sub>t−1</sub> × ROE · a payout change and its timing · two-stage value · assets in place and PVGO · value of keeping the low payout for longer',
    data: { E0: 20, po1: 0.30, po2: 0.75, roe: 0.18, r: 0.12 },
    story: d => `<p><b>Kutch Chemicals Ltd</b> has just closed year 0 with <b>EPS<sub>0</sub> = ₹${d.E0}</b>. It paid out <b>${pct0(d.po1)}</b> of its year-0 earnings and will keep this <b>${pct0(d.po1)}</b> payout in <b>years 1 and 2</b>. From <b>year 3</b> its expansion projects run out, so the payout ratio rises to <b>${pct0(d.po2)}</b> and stays there forever.</p>
      <p>Kutch earns a return on equity of <b>${P(d.roe)}</b> every year on book equity at the start of the year, and raises no new capital. Its cost of equity is <b>${P(d.r)}</b>.</p>`,
    solve(d) {
      const gH = (1 - d.po1) * d.roe, gL = (1 - d.po2) * d.roe;
      const E1 = d.E0 * (1 + gH), E2 = E1 * (1 + gH), E3 = E2 * (1 + gH);
      const D1 = d.po1 * E1, D2 = d.po1 * E2, D3 = d.po2 * E3, P2 = D3 / (d.r - gL);
      const P0 = D1 / (1 + d.r) + (D2 + P2) / Math.pow(1 + d.r, 2), aip = d.E0 / d.r, pvgo = P0 - aip;
      const Vst = d.E0 * (1 + gL) * d.po2 / (d.r - gL);
      return { gH, gL, E1, E2, E3, D1, D2, D3, P2, P0, aip, pvgo, Vst, add: P0 - Vst };
    },
    parts: [
      { key: 'E3', label: '(a) Earnings per share in year 3, EPS<sub>3</sub>', unit: '₹' },
      { key: 'D3', label: '(b) Dividend per share in year 3, DPS<sub>3</sub>', unit: '₹' },
      { key: 'P0', label: '(c) Value of one share today', unit: '₹' },
      { key: 'pvgo', label: '(d) PVGO per share', unit: '₹', tol: 0.02 },
      { key: 'add', label: '(e) Suppose instead Kutch had paid out 75% from year 0 onward, so that EPS grows at 0.25 × 18% from year 1 (the class\'s \'stable growth from today\'). How much more is a share worth with the plan above than with that alternative?', unit: '₹', tol: 0.02 }],
    hints: ['Growth in EPS in year t uses the retention ratio of year t − 1: g<sub>t</sub> = (1 − payout<sub>t−1</sub>) × ROE. Years 0, 1 and 2 have a 30% payout, so EPS grows at 0.70 × 18% in years 1, 2 <b>and 3</b>.',
      'DPS<sub>3</sub> = 75% × EPS<sub>3</sub>. From year 4 EPS grows at 0.25 × 18%, and so do dividends, because the payout no longer changes.',
      'The dividends from year 3 onwards form a growing perpetuity: P<sub>2</sub> = D<sub>3</sub> ÷ (r − g<sub>L</sub>). Then P<sub>0</sub> = D<sub>1</sub>/(1+r) + (D<sub>2</sub> + P<sub>2</sub>)/(1+r)<sup>2</sup>.',
      'Assets in place = EPS<sub>0</sub> ÷ r. PVGO = P<sub>0</sub> − assets in place.',
      'With 75% from today, growth is 0.25 × 18% from year 1: value = EPS<sub>0</sub>(1 + g) × 0.75 ÷ (r − g).'],
    steps: (d, r) => [
      { t: 'The two growth rates', html: `High growth while 70% is kept back: g<sub>H</sub> = ${F.n(1 - d.po1, 2)} × ${P(d.roe)} = <b>${P(r.gH)}</b>.<br>Low growth once only 25% is kept back: g<sub>L</sub> = ${F.n(1 - d.po2, 2)} × ${P(d.roe)} = <b>${P(r.gL)}</b>.<br><b>Timing.</b> g<sub>3</sub> is growth from EPS<sub>2</sub> to EPS<sub>3</sub>, and it comes from what was kept back in year 2, when the payout was still ${pct0(d.po1)}. So EPS grows at ${P(r.gH)} in years 1, 2 and 3, and at ${P(r.gL)} from year 4.` },
      { t: 'Earnings and dividends, years 1 to 3', html: tbl(['Year', 'EPS growth', 'EPS', 'Payout', 'DPS'], [
        ['1', P(r.gH), F.n(r.E1, 4), pct0(d.po1), F.n(r.D1, 4)], ['2', P(r.gH), F.n(r.E2, 4), pct0(d.po1), F.n(r.D2, 4)], ['3', P(r.gH), '<b>' + F.n(r.E3, 4) + '</b>', pct0(d.po2), '<b>' + F.n(r.D3, 4) + '</b>']]) +
        `DPS<sub>3</sub> jumps because the payout rises to ${pct0(d.po2)}. Earnings growth in year 3 is still the old ${P(r.gH)}.` },
      { t: 'Value at the end of year 2, then today', html: `From year 3 onwards the dividends grow at ${P(r.gL)} a year (D<sub>4</sub> = D<sub>3</sub> × ${F.n(1 + r.gL, 3)}, and so on), so:<div class="formula">P<sub>2</sub> = D<sub>3</sub> ÷ (r − g<sub>L</sub>) = ${F.n(r.D3, 4)} ÷ (${P(d.r)} − ${P(r.gL)}) = ₹${F.n(r.P2, 2)}</div><div class="formula">P<sub>0</sub> = ${F.n(r.D1, 4)} ÷ ${F.n(1 + d.r, 2)} + (${F.n(r.D2, 4)} + ${F.n(r.P2, 2)}) ÷ ${F.n(1 + d.r, 2)}<sup>2</sup> = ${F.n(r.D1 / (1 + d.r), 2)} + ${F.n((r.D2 + r.P2) / Math.pow(1 + d.r, 2), 2)} = <b>${R(r.P0)}</b></div>` },
      { t: 'Assets in place and PVGO', html: `If Kutch never grew, its EPS of ₹${d.E0} would continue forever: assets in place = ${d.E0} ÷ ${P(d.r)} = ₹${F.n(r.aip, 2)}.<div class="formula">PVGO = ${F.n(r.P0, 2)} − ${F.n(r.aip, 2)} = <b>${R(r.pvgo)}</b></div>That is ${F.n(r.pvgo / r.P0 * 100, 1)}% of the value.` },
      { t: 'The alternative: 75% payout from today', html: `Growth would be ${P(r.gL)} from year 1, so EPS<sub>1</sub> = ${d.E0} × ${F.n(1 + r.gL, 3)} = ${F.n(d.E0 * (1 + r.gL), 2)} and DPS<sub>1</sub> = ${F.n(d.po2, 2)} × ${F.n(d.E0 * (1 + r.gL), 2)} = ${F.n(d.E0 * (1 + r.gL) * d.po2, 4)}.<div class="formula">Value = ${F.n(d.E0 * (1 + r.gL) * d.po2, 4)} ÷ (${P(d.r)} − ${P(r.gL)}) = ₹${F.n(r.Vst, 2)}</div>Difference: ${F.n(r.P0, 2)} − ${F.n(r.Vst, 2)} = <b>${R(r.add)}</b>.<br>Keeping the low payout for three more years adds value because the money kept back earns an ROE of ${P(d.roe)}, more than the ${P(d.r)} shareholders require. If ROE were below 12%, keeping the money would destroy value and the earlier payout increase would be worth more.` }],
    takeaway: (d, r) => `Growth comes from what a firm keeps back, one year later. When a company that earns more than its cost of equity (ROE ${P(d.roe)} against r ${P(d.r)}) delays raising its payout, shareholders gain: here ₹${F.n(r.add, 2)} a share. PVGO of ₹${F.n(r.pvgo, 2)} (${F.n(r.pvgo / r.P0 * 100, 0)}% of the value) is the market paying for those growth years.`
  });

  /* ---------------- Case 4 (Hard): drivers of P/E — efficiency and risk ---------------- */
  problems.push({
    id: 's13-P4', code: 'Case 4', level: 'Hard',
    title: 'Two pharma companies with the same growth: which deserves the higher P/E?',
    covers: 'Payout from g = retention × ROE · CAPM · justified P/E · the three drivers of P/E (growth, risk, efficiency) · growth implied by a market P/E',
    data: { g: 0.06, roeA: 0.24, roeB: 0.12, betaA: 0.8, betaB: 1.1, rf: 0.07, mrp: 0.07, peB: 9, roeB2: 0.24 },
    story: d => `<p>Two listed drug makers are both in stable growth. Analysts expect the earnings and dividends of <b>each</b> to grow at <b>${P(d.g)}</b> a year forever, and each keeps its ROE and payout ratio constant.</p>` +
      tbl(['', 'Deccan Pharma (A)', 'Narmada Labs (B)'], [['ROE', P(d.roeA), P(d.roeB)], ['Beta', d.betaA.toFixed(2), d.betaB.toFixed(2)]]) +
      `<p>The 10-year G-sec yields <b>${P(d.rf)}</b> and the market risk premium is <b>${P(d.mrp)}</b>. Narmada's shares trade at a P/E of <b>${d.peB}</b> (on EPS<sub>0</sub>).</p>`,
    solve(d) {
      const poA = 1 - d.g / d.roeA, poB = 1 - d.g / d.roeB, rA = d.rf + d.betaA * d.mrp, rB = d.rf + d.betaB * d.mrp;
      const peA = poA * (1 + d.g) / (rA - d.g), peBj = poB * (1 + d.g) / (rB - d.g);
      const gi = (d.peB * rB - poB) / (d.peB + poB);
      const poB2 = 1 - d.g / d.roeB2, peB2 = poB2 * (1 + d.g) / (rB - d.g);
      return { poA, poB, rA, rB, peA, peBj, gi, poB2, peB2 };
    },
    parts: [
      { key: 'poA', label: '(a) Payout ratio of Deccan Pharma (A)', unit: '%' },
      { key: 'peA', label: '(b) Justified P/E of Deccan Pharma (A)', unit: 'x' },
      { key: 'peBj', label: '(c) Justified P/E of Narmada Labs (B)', unit: 'x' },
      { key: 'gi', label: '(d) Suppose the market expects Narmada to keep its payout ratio but to grow faster than 6% forever (which would need a higher ROE than 12%). What stable growth rate does its market P/E of 9 imply?', unit: '%' },
      { key: 'peB2', label: '(e) If Narmada raised its ROE to 24% and kept growth at 6% (so it could pay out more), with its beta unchanged, what would its justified P/E be?', unit: 'x' }],
    hints: ['g = (1 − payout) × ROE, so payout = 1 − g ÷ ROE.',
      'Each firm has its own cost of equity from CAPM. Justified P/E = payout × (1 + g) ÷ (r − g).',
      'For (d): set 9 = payout × (1 + g) ÷ (r − g) with Narmada\'s payout and r, and solve for g.',
      'For (e): the new payout is 1 − 6% ÷ 24%. Use Narmada\'s own r.'],
    steps: (d, r) => [
      { t: 'Payout ratios from growth and ROE', html: `Both grow at ${P(d.g)}, but A earns twice B's ROE, so A needs to keep back only half as much:<br>A: payout = 1 − ${P(d.g)} ÷ ${P(d.roeA)} = <b>${P(r.poA)}</b> (keeps back ${P(1 - r.poA)}).<br>B: payout = 1 − ${P(d.g)} ÷ ${P(d.roeB)} = ${P(r.poB)} (keeps back ${P(1 - r.poB)}).<br>A is the more <b>efficient</b> grower: it can pay out more and still grow as fast.` },
      { t: 'Costs of equity', html: `r<sub>A</sub> = ${P(d.rf)} + ${d.betaA.toFixed(2)} × ${P(d.mrp)} = ${P(r.rA)}; r<sub>B</sub> = ${P(d.rf)} + ${d.betaB.toFixed(2)} × ${P(d.mrp)} = ${P(r.rB)}. B is also <b>riskier</b>.` },
      { t: 'Justified P/Es', html: `<div class="formula">A: ${F.n(r.poA, 2)} × ${F.n(1 + d.g, 2)} ÷ (${P(r.rA)} − ${P(d.g)}) = ${F.n(r.poA * (1 + d.g), 3)} ÷ ${F.n(r.rA - d.g, 3)} = <b>${X(r.peA, 2)}</b></div><div class="formula">B: ${F.n(r.poB, 2)} × ${F.n(1 + d.g, 2)} ÷ (${P(r.rB)} − ${P(d.g)}) = ${F.n(r.poB * (1 + d.g), 3)} ÷ ${F.n(r.rB - d.g, 3)} = <b>${X(r.peBj, 2)}</b></div>Same growth, yet A deserves about twice B's P/E: it pays out more for the same growth (efficiency) and has a lower cost of equity (risk).<br><b>Extra insight (not asked).</b> Narmada\'s ROE (${P(d.roeB)}) is below its cost of equity (${P(r.rB)}), so the money it keeps back earns less than shareholders require. Its growth destroys value (Session 12), which is why its justified P/E is even below 1 ÷ r = ${F.n(1 / r.rB, 2)}, the P/E of the same firm with no growth at all.` },
      { t: 'Growth implied by Narmada\'s market P/E', html: `<div class="formula">9 = ${F.n(r.poB, 2)}(1 + g) ÷ (${F.n(r.rB, 3)} − g)</div>9 × ${F.n(r.rB, 3)} − 9g = ${F.n(r.poB, 2)} + ${F.n(r.poB, 2)}g ⟹ ${F.n(9 * r.rB, 3)} − ${F.n(r.poB, 2)} = ${F.n(9 + r.poB, 2)}g ⟹ g = ${F.n(9 * r.rB - r.poB, 3)} ÷ ${F.n(9 + r.poB, 2)} = <b>${P(r.gi)}</b><br>That is above R<sub>f</sub> (${P(d.rf)}). A growth rate that lasts forever should not beat the economy, for which R<sub>f</sub> is a good proxy, so the market price of B looks hard to justify. (With a ${P(r.poB)} payout, ${P(r.gi)} growth would also need an ROE of ${P(r.gi)} ÷ ${F.n(r.poB, 2)} = ${P(r.gi / r.poB)}.)` },
      { t: 'If Narmada became as efficient as Deccan', html: `New payout = 1 − ${P(d.g)} ÷ ${P(d.roeB2)} = ${P(r.poB2)}.<div class="formula">Justified P/E = ${F.n(r.poB2, 2)} × ${F.n(1 + d.g, 2)} ÷ (${P(r.rB)} − ${P(d.g)}) = <b>${X(r.peB2, 2)}</b></div>Better efficiency alone lifts B's justified P/E from ${X(r.peBj, 2)} to ${X(r.peB2, 2)}. The remaining gap to A's ${X(r.peA, 2)} is the effect of B's higher risk.` }],
    takeaway: (d, r) => `Three things drive a P/E: growth, risk and how efficiently the firm grows (how much it can pay out for a given growth rate, which depends on ROE). Comparing P/Es without checking these can mislead: two firms growing at the same ${P(d.g)} deserve P/Es of ${X(r.peA, 1)} and ${X(r.peBj, 1)}.`
  });

  /* ---------------- Case 5 (Hard): the P/E thumb rule, rates and the index arithmetic ---------------- */
  problems.push({
    id: 's13-P5', code: 'Case 5', level: 'Hard',
    title: 'A power utility\'s P/E is above its ten-year average. Is it expensive?',
    covers: 'The P/E thumb rule · how falling R<sub>f</sub>, market risk premium and beta raise a justified P/E · growth implied by a P/E · price = P/E × EPS',
    data: { po: 0.60, g: 0.06, then: { rf: 0.08, mrp: 0.075, beta: 1.1 }, now: { rf: 0.073, mrp: 0.07, beta: 0.8 }, pe: 12, yrs: 3 },
    story: d => `<p><b>Shivalik Power Ltd</b>, a mature electricity distributor in stable growth, has paid out <b>${pct0(d.po)}</b> of its earnings for many years, and its earnings are expected to grow at <b>${P(d.g)}</b> a year forever. Its growth prospects have not changed in ten years. What has changed is the cost of equity:</p>` +
      tbl(['', 'Ten years ago', 'Today'], [['10-year G-sec yield (R<sub>f</sub>)', P(d.then.rf), P(d.now.rf)], ['Market risk premium', P(d.then.mrp), P(d.now.mrp)], ['Beta', d.then.beta.toFixed(2), d.now.beta.toFixed(2) + ' (after cutting debt and selling a risky overseas trading business)']]) +
      `<p>Over the last ten years its P/E averaged about 7. Today the share trades at a P/E of <b>${d.pe}</b> (on EPS<sub>0</sub>). A broker's note says: "Shivalik's P/E is far above its ten-year average, so the share is expensive."</p>`,
    solve(d) {
      const rT = d.then.rf + d.then.beta * d.then.mrp, rN = d.now.rf + d.now.beta * d.now.mrp;
      const peT = d.po * (1 + d.g) / (rT - d.g), peN = d.po * (1 + d.g) / (rN - d.g);
      const gi = (d.pe * rN - d.po) / (d.pe + d.po), chg = peN / d.pe * Math.pow(1 + d.g, d.yrs) - 1;
      return { rT, rN, peT, peN, gi, chg };
    },
    parts: [
      { key: 'rT', label: '(a) Cost of equity ten years ago', unit: '%' },
      { key: 'peT', label: '(b) Justified P/E ten years ago', unit: 'x' },
      { key: 'peN', label: '(c) Justified P/E today', unit: 'x' },
      { key: 'gi', label: '(d) Keeping the 60% payout, what stable growth rate does today\'s P/E of 12 imply?', unit: '%' },
      { key: 'chg', label: '(e) Over the next three years EPS grows at 6% a year, and the P/E falls from 12 to today\'s justified P/E. By what percentage does the share price change over the three years (negative for a fall)?', unit: '%', tol: 0.002 }],
    hints: ['CAPM for each date: r = R<sub>f</sub> + β × market risk premium.',
      'Justified P/E = payout × (1 + g) ÷ (r − g), with the same payout and growth at both dates.',
      'For (d): 12 = 0.60(1 + g) ÷ (r<sub>today</sub> − g). Solve for g.',
      'Price = P/E × EPS. In three years EPS<sub>3</sub> = EPS<sub>0</sub> × 1.06<sup>3</sup>. So P<sub>3</sub> ÷ P<sub>0</sub> = (P/E<sub>3</sub> ÷ P/E<sub>0</sub>) × 1.06<sup>3</sup>. You do not need EPS<sub>0</sub> itself.'],
    steps: (d, r) => [
      { t: 'Cost of equity, then and now', html: `Ten years ago: r = ${P(d.then.rf)} + ${d.then.beta.toFixed(2)} × ${P(d.then.mrp)} = <b>${P(r.rT)}</b>.<br>Today: r = ${P(d.now.rf)} + ${d.now.beta.toFixed(2)} × ${P(d.now.mrp)} = ${P(r.rN)}.<br>All three inputs fell: lower interest rates, a lower premium for bearing risk, and a lower beta after Shivalik cut its debt and sold a risky business.` },
      { t: 'Justified P/E ten years ago', html: `<div class="formula">${F.n(d.po, 2)} × ${F.n(1 + d.g, 2)} ÷ (${P(r.rT)} − ${P(d.g)}) = ${F.n(d.po * (1 + d.g), 3)} ÷ ${F.n(r.rT - d.g, 4)} = <b>${X(r.peT, 2)}</b></div>` },
      { t: 'Justified P/E today', html: `<div class="formula">${F.n(d.po, 2)} × ${F.n(1 + d.g, 2)} ÷ (${P(r.rN)} − ${P(d.g)}) = ${F.n(d.po * (1 + d.g), 3)} ÷ ${F.n(r.rN - d.g, 3)} = <b>${X(r.peN, 2)}</b></div>With growth unchanged, the lower cost of equity alone justifies a P/E ${F.n((r.peN / r.peT - 1) * 100, 0)}% higher than ten years ago. A higher P/E than the historical average is not, by itself, a sign that the share is expensive.` },
      { t: 'Growth implied by today\'s P/E of 12', html: `<div class="formula">12 = ${F.n(d.po, 2)}(1 + g) ÷ (${F.n(r.rN, 3)} − g)</div>12 × ${F.n(r.rN, 3)} − 12g = ${F.n(d.po, 2)} + ${F.n(d.po, 2)}g ⟹ ${F.n(12 * r.rN, 3)} − ${F.n(d.po, 2)} = ${F.n(12 + d.po, 1)}g ⟹ g = ${F.n(12 * r.rN - d.po, 3)} ÷ ${F.n(12 + d.po, 1)} = <b>${P(r.gi)}</b><br>But the broker is not entirely wrong: even at today's lower r, a P/E of 12 needs ${P(r.gi)} growth forever, above both the expected ${P(d.g)} and R<sub>f</sub> (${P(d.now.rf)}).` },
      { t: 'Price change if the P/E falls back to the justified level', html: `Price = P/E × EPS, so<div class="formula">P<sub>3</sub> ÷ P<sub>0</sub> = (${F.n(r.peN, 4)} ÷ 12) × ${F.n(1 + d.g, 2)}<sup>3</sup> = ${F.n(r.peN / 12, 4)} × ${F.n(Math.pow(1 + d.g, 3), 4)} = ${F.n(r.chg + 1, 4)}</div>Price change = <b>${sgn(r.chg)}</b>. Earnings rise ${F.n((Math.pow(1 + d.g, 3) - 1) * 100, 1)}% over the three years, yet the price falls, because the P/E shrinks by more. (The shareholder still collects dividends; this is the change in the price only.)` }],
    takeaway: (d, r) => `The thumb rule "a P/E above its long-run average means expensive" ignores why P/Es move. Lower interest rates, a lower risk premium and a lower beta all raise the P/E a firm deserves: here from ${X(r.peT, 1)} to ${X(r.peN, 1)}. The right test is today's P/E against today's justified P/E, and a share whose P/E falls back can lose money even while its earnings grow.`
  });

  window.S13_PROBLEMS = problems; // order: Case 1, 2 (medium), then 3, 4, 5 (hard)
})();
