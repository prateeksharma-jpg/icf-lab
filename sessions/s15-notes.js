/* Session 15: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 15 notes: unequal lives, excess capacity and investment criteria',
    sections: [
      ['1. Equipment that must be replaced: why "cost per machine" misleads',
        `<p>A business needs some equipment for ongoing use: projectors and screens in IIM Udaipur's classrooms, delivery scooters, machines in a factory. Each has a fixed life, after which it is replaced. When two models do the same job, the cheaper one is <b>not</b> the one with the lower cost per machine, because the models last for different numbers of years.</p>
        <p><b>Class example (projectors).</b> IIM Udaipur needs a projector for ever. Projector A costs ₹1 lakh and lasts 1 year; projector B costs ₹2 lakh and lasts 2 years. Over any two years, A means paying ₹1 lakh now and ₹1 lakh a year later, while B means paying ₹2 lakh now:</p>
        <div class="formula">A: 1 + 1 ÷ (1 + r) &nbsp;&lt;&nbsp; B: 2, for any positive r</div>
        <p>A is cheaper: it lets you pay half the money a year later. Equal totals are not equal present values.</p>`],
      ['2. Equivalent annual cost (EAC): a two-step method',
        `<p>In class this is also called the <b>equated</b> or <b>effective</b> annual cost. All three names mean the same thing.</p>
        <p><b>Example 8 (slide 215).</b> Machine A costs 15 million today and 5 million a year to run for 3 years. Machine B costs 10 million today and 6 million a year to run for 2 years. r = 6%.</p>
        <p><b>Step 1: the present value of all costs over one life</b> (buying plus running):</p>
        <div class="formula">PV(A) = 15 + 5 ÷ 1.06 + 5 ÷ 1.06<sup>2</sup> + 5 ÷ 1.06<sup>3</sup> = <b>28.37</b> (3 years of service)<br>PV(B) = 10 + 6 ÷ 1.06 + 6 ÷ 1.06<sup>2</sup> = <b>21.00</b> (2 years of service)</div>
        <p>B looks cheaper, but 21.00 pays for only 2 years and 28.37 pays for 3. Dividing by the life (28.37 ÷ 3 against 21 ÷ 2) is also wrong, because it ignores the time value of money.</p>
        <p><b>Step 2: turn each present value into equal yearly costs.</b> Replace the 28.37 paid today with three equal payments at the end of years 1, 2 and 3 that have the same present value. That is a simple annuity:</p>
        <div class="formula">28.37 = EAC<sub>A</sub> × [1 − 1 ÷ 1.06<sup>3</sup>] ÷ 0.06 &nbsp;⇒&nbsp; EAC<sub>A</sub> = <b>10.61</b> a year<br>21.00 = EAC<sub>B</sub> × [1 − 1 ÷ 1.06<sup>2</sup>] ÷ 0.06 &nbsp;⇒&nbsp; EAC<sub>B</sub> = <b>11.45</b> a year</div>
        <p>Per year, <b>A is cheaper</b>. The EAC is the equal yearly payment over the machine's life with the same present value as all its costs.</p>
        <p>A useful short-cut when the running cost is the same every year: EAC = price ÷ annuity factor + running cost. For A: 15 ÷ 2.6730 + 5 = 10.61.</p>`],
      ['3. Using a machine for ever: EAC ÷ r, or an n-year perpetuity',
        `<p>If machine A is replaced every 3 years for ever, the company pays 28.37 (in value) today, again at year 3, again at year 6, and so on: a perpetuity with one payment every 3 years. Value it with the <b>3-year rate</b>:</p>
        <div class="formula">(1 + r<sub>1 year</sub>)<sup>3</sup> = 1 + r<sub>3 years</sub> &nbsp;⇒&nbsp; r<sub>3 years</sub> = 1.06<sup>3</sup> − 1 = 19.10%<br>PV of using A for ever = 28.37 + 28.37 ÷ 0.1910 = <b>176.9</b></div>
        <p>For B, with a payment every 2 years: r<sub>2 years</sub> = 1.06<sup>2</sup> − 1 = 12.36%, and PV = 21 + 21 ÷ 0.1236 = <b>190.9</b>.</p>
        <p>The EAC gives the same answers more quickly. Using A for ever is the same as paying its EAC every year for ever:</p>
        <div class="formula">EAC<sub>A</sub> ÷ r = 10.61 ÷ 0.06 = 176.9 &nbsp;&nbsp; EAC<sub>B</sub> ÷ r = 11.45 ÷ 0.06 = 190.9</div>
        <p><b>The lowest-common-multiple method</b> (slide 214) is a third way: compare both machines over a period that both lives divide into exactly (6 years for lives of 3 and 2), buying A twice and B three times. It gives the same ranking: 52.18 for A against 56.32 for B. It becomes impractical when the lives are, say, 7 and 9 years (63 years), which is why the EAC is the handier tool.</p>`],
      ['4. The cost of excess capacity',
        `<p>Does using spare (excess) capacity have a cost? <b>Yes, if it brings future investments forward.</b> Using an idle machine or a spare printer costs nothing today, but it can make the company buy the next one sooner, or make each future one wear out faster. Paying earlier costs money in present value.</p>
        <div class="formula">Cost of excess capacity = PV of all future purchases <b>with</b> the new use − PV <b>without</b> it</div>
        <p><b>Class example (printers).</b> IIM Udaipur has 2 spare printers in 2026 and needs one more printer each year for ever, at ₹5,000 each. Without any change it uses one spare in 2027 and the other in 2028, and starts buying in 2029 (year 3). A new department opens today and takes a spare, so buying starts in 2028 (year 2). All future purchases move one year earlier; the only difference is one extra ₹5,000 at the end of year 2:</p>
        <div class="formula">Cost = 5,000 ÷ 1.08<sup>2</sup> = <b>₹4,286.69</b> (r = 8%)</div>
        <p><b>Example 9 (slide 217).</b> Using excess capacity moves a ₹10 lakh machine purchase from year 5 to year 4. The machine lasts 6 years and is replaced for ever; r = 12%.</p>
        <p><i>Method 1 (EACs).</i> Replace each ₹10 lakh purchase with six EACs over the years that machine is used: EAC = 10,00,000 ÷ [1 − 1 ÷ 1.12<sup>6</sup>] ÷ 0.12 = ₹2,43,225.72. A purchase at year 5 becomes EACs in years 6 to 11, the next one EACs in 12 to 17, and so on: one EAC every year from year 6. With the new use the EACs start a year earlier, in year 5. The only difference is one EAC in year 5:</p>
        <div class="formula">Cost = 2,43,225.72 ÷ 1.12<sup>5</sup> = <b>₹1,38,012.80</b></div>
        <p><i>Method 2 (6-year perpetuities).</i> r<sub>6 years</sub> = 1.12<sup>6</sup> − 1 = 97.38%. A perpetuity of ₹10 lakh every 6 years, with its first payment one period after the valuation date, is worth 10,00,000 ÷ 0.973823 = ₹10,26,880.99. Without the new use, the first payment is at year 5, so this value sits at year −1; moved to today it is ₹10,26,880.99 × 1.12 = ₹11,50,106.71. With the new use the first payment is at year 4, so the value sits at year −2: ₹10,26,880.99 × 1.12<sup>2</sup> = ₹12,88,119.51. The difference is again <b>₹1,38,012</b>.</p>
        <p>If the new use also shortens every future machine's life, compute the EAC for each life separately: the "with" stream then has a higher EAC as well as an earlier start (Case 5 in Concept application practice).</p>`],
      ['5. Payback and discounted payback',
        `<p>Slide 219 lists the criteria used to judge a project: payback period, discounted payback period, internal rate of return (IRR) and net present value (NPV), among others.</p>
        <p><b>Payback period</b>: how many years it takes for the project's cash flows to repay the investment. Add the cash flows year by year; when the running total turns positive, the fraction of that year is (amount still to recover) ÷ (that year's cash flow). This assumes each year's cash flow comes in evenly over the year.</p>
        <p><b>Slide 220.</b> Investment ₹11,50,000; cash flows ₹3,40,000, ₹4,15,000, ₹4,46,500 and ₹7,20,730 in years 1 to 4.</p>
        ${T(['Year', '0', '1', '2', '3', '4'], [['Cash flow', '−11,50,000', '3,40,000', '4,15,000', '4,46,500', '7,20,730'], ['Cumulative', '−11,50,000', '−8,10,000', '−3,95,000', '51,500', '7,72,230'], ['Discounted at 12%', '−11,50,000', '3,03,571', '3,30,835', '3,17,810', '4,58,037'], ['Cumulative discounted', '−11,50,000', '−8,46,429', '−5,15,593', '−1,97,783', '2,60,254']])}
        <div class="formula">Payback = 2 + 3,95,000 ÷ 4,46,500 = <b>2.88 years</b><br>Discounted payback = 3 + 1,97,783 ÷ 4,58,037 = <b>3.43 years</b></div>
        <p><b>Discounted payback</b> does the same with each cash flow first discounted to today, so it respects the time value of money. It is always longer than the simple payback when r is positive. The last cumulative discounted figure is the NPV: here ₹2,60,254.</p>
        <p>What both paybacks miss: they ignore everything after the payback date. A project with a big pay-off after a payback cut-off is rejected by a payback rule even when its NPV is large (Case 2 in Concept application practice). A payback is a useful signal of how quickly money comes back; it is not a measure of value.</p>`],
      ['6. IRR, and when it disagrees with NPV',
        `<p><b>The internal rate of return (IRR)</b> is the discount rate at which the project's NPV is exactly zero. For the slide-220 project the IRR is 21.11%. For a project that costs money today and earns positive cash flows later, the NPV falls as the discount rate rises, and is positive whenever r is below the IRR. So <b>accept if IRR &gt; r</b> gives the same answer as <b>accept if NPV &gt; 0</b>.</p>
        <p>Finding an IRR means trial and error (or a spreadsheet's IRR function), so in this lab IRRs of longer cash-flow streams are given.</p>
        <p><b>Class spreadsheet, sheet 2.</b> Two projects, each costing 10 today:</p>
        ${T(['Project', 'Year 0', 'Year 1', 'Year 2', 'Year 3', 'IRR', 'NPV at 0%', 'NPV at 10%'], [['A', '−10', '2', '4', '12', '26.55%', '8.00', '4.14'], ['B', '−10', '10', '3', '3', '37.63%', '6.00', '3.82']])}
        <p>B has the higher IRR because its money comes back quickly. A's money comes later, so its NPV falls faster as the rate rises. The two <b>NPV profiles</b> (NPV plotted against the discount rate) cross at <b>12.5%</b>, where both NPVs are 3.37. Below 12.5%, A has the higher NPV; above it, B does.</p>
        <p>If only one of the two can be done (they are <b>mutually exclusive</b>), choose the project with the higher NPV at the company's discount rate. At 10%, that is A, even though B's IRR is higher. IRR measures a rate of return, not the amount of value created; NPV measures value in rupees, which is what the shareholders get.</p>`]
    ]
  };

  N.eac = {
    title: 'Notes: comparing machines with unequal lives',
    sections: [
      ['How to read the simulation',
        `<p>The table follows the class's two steps. <b>Step 1</b> adds the price and the present value of the running costs over one life. <b>Step 2</b> divides by the annuity factor for that life, [1 − 1 ÷ (1 + r)<sup>n</sup>] ÷ r, to get the equal yearly cost (EAC). The lower EAC wins.</p>
        <p>The red row shows the tempting mistake, PV ÷ life, which ignores the time value of money. With the Example 8 figures, it gives 9.46 for A and 10.50 for B: wrong numbers, even though here the ranking happens to be the same.</p>
        <p>The timeline shows the same costs two ways. "Actual payments" has a tall bar each time a machine is bought. "As equal annual costs" replaces those uneven payments with the EAC every year: the same present value, but now the two machines can be compared year by year.</p>`],
      ['The assumption behind the EAC',
        `<p>Comparing EACs assumes that whichever machine is chosen is <b>replaced by an identical machine</b>, at the same price and running cost, for as long as the job lasts (the class's "ongoing use"). Then each machine's cost is simply its EAC every year, and the lower EAC is cheaper for ever: the present value of all future costs is EAC ÷ r.</p>
        <p>The last card computes that present value two ways, and both always agree: (1) the one-life PV today plus the same PV every n years, valued with the n-year rate (1 + r)<sup>n</sup> − 1; (2) EAC ÷ r.</p>`]
    ]
  };

  N.capacity = {
    title: 'Notes: the cost of excess capacity',
    sections: [
      ['How to read the simulation',
        `<p>Enter the machine's price, the discount rate, and two purchase plans: when the next machine is bought and how long each new one lasts, <b>without</b> the new use and <b>with</b> it. Each dot on the timeline is a purchase. The cost of the excess capacity is the present value of the "with" purchases minus the "without" purchases.</p>
        <p>The table shows the two class methods. <b>Method 1</b> replaces every purchase with equal EACs over that machine's life, starting the year after it is bought. A stream of EACs from year k + 1 for ever is worth (EAC ÷ r) ÷ (1 + r)<sup>k</sup> today. <b>Method 2</b> values the purchases as a perpetuity with one payment every n years, using the n-year rate (1 + r)<sup>n</sup> − 1: price ÷ (1 + r)<sup>first purchase year</sup> × (1 + 1 ÷ n-year rate). Both always give the same answer.</p>
        <p>The last figure turns the cost into the yearly cash flow, for ever from year 1, that the new use must earn to cover it: cost × r (because a perpetuity C is worth C ÷ r).</p>`],
      ['Two kinds of effect',
        `<ul><li><b>Purchases brought forward, same life</b> (the printers and Example 9). The whole stream simply starts earlier; the cost is one extra EAC at the old start year, discounted to today.</li>
        <li><b>A shorter life as well</b> (a machine run harder wears out sooner). Every future machine is replaced more often, so its EAC is higher. Compute the EAC for each life and value each stream from its own start year.</li></ul>
        <p>If the new use would never bring a purchase forward (the capacity really would sit idle for ever), the cost is zero.</p>`]
    ]
  };

  N.criteria = {
    title: 'Notes: payback, discounted payback, IRR and NPV',
    sections: [
      ['How to read the first simulation',
        `<p>Type a project's cash flows, an outflow as a negative number. The table builds the running total (for the payback) and the running total of discounted cash flows (for the discounted payback). The highlighted cell is the year in which each running total turns positive; the fraction of that year is the amount still to recover ÷ that year's (discounted) cash flow.</p>
        <p>The last cumulative discounted figure is the NPV. The IRR is the discount rate that would make that figure exactly zero; if you set r equal to the IRR, the discounted line ends exactly at zero.</p>
        <p>Try the preset "Big payoff after the cut-off": the payback is over 3 years, so a 3-year payback rule would reject it, yet its NPV is clearly positive.</p>`],
      ['How to read the NPV profile',
        `<p>Each curve shows a project's NPV at every discount rate. Where a curve cuts the zero line is that project's IRR. Where the two curves cross is the crossover rate, at which both projects have the same NPV.</p>
        <p>For the class projects the curves cross at 12.5%. Move the company's rate r below that and A has the higher NPV; above it, B does. B always has the higher IRR. So for any rate below 12.5%, IRR and NPV rank the two projects differently.</p>
        <p>The reason is timing. A's cash flows come later, and later cash flows lose more value when the rate rises, so A's curve is steeper. When the projects are mutually exclusive, choose by NPV at the company's own rate.</p>
        <p>A quick way to find a crossover rate by hand: set NPV(A) = NPV(B) and write the difference A − B year by year. Years in which both projects have the same cash flow drop out. When only two years are left, as in Case 3 in Concept application practice, the equation can be solved directly.</p>`]
    ]
  };

  window.S15_NOTES = N;
})();
