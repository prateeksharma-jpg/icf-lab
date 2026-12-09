/* Session 16: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 16 notes: when IRR misleads, capital rationing, uncertainty and the Neogi case',
    sections: [
      ['1. The IRR rule, and the five ways it can mislead',
        `<p>Session 15 introduced the <b>internal rate of return (IRR)</b>: the discount rate at which a project's NPV is exactly zero. The usual rule is <b>accept if IRR &gt; r</b>, where r is the cost of capital (slide 222). For a project that costs money today and brings money in later, this rule gives the same answer as "accept if NPV &gt; 0".</p>
        <p>Slides 223 to 228 cover the cases where the IRR rule goes wrong. Each one is explained below:</p>
        <ol><li>lending or borrowing?</li><li>multiple rates of return;</li><li>mutually exclusive projects;</li><li>more than one opportunity cost of capital;</li><li>the reinvestment assumption.</li></ol>
        <p>In every case the NPV gives the right answer, so the session ends where Session 15 did: <b>decide on NPV</b>.</p>`],
      ['2. Pitfall 1: lending or borrowing?',
        `<p><b>Slide 223.</b> Two projects, r = 10%:</p>
        ${T(['Project', 'C<sub>0</sub>', 'C<sub>1</sub>', 'IRR', 'NPV at 10%'], [['A', '−1,000', '+1,500', '+50%', '+364'], ['B', '+1,000', '−1,500', '+50%', '−364']])}
        <p>Both have an IRR of 50%, but A is worth doing and B is not. A is like <b>lending</b>: you pay ₹1,000 now and get ₹1,500 back. A high rate is good for a lender. B is like <b>borrowing</b>: you receive ₹1,000 now and pay back ₹1,500, a 50% interest rate. A high rate is bad for a borrower.</p>
        <p>So for cash flows that are <b>positive first and negative later</b>, the rule flips: <b>accept if IRR &lt; r</b>. Real projects like this: warranty and insurance businesses (they collect money first and pay claims later), and any loan you take. The NPV of such a project <i>rises</i> as the discount rate rises.</p>`],
      ['3. Pitfall 2: multiple rates of return',
        `<p>When the cash flows change sign more than once, the project can have more than one IRR. <b>Descartes' rule of signs</b> (class): the number of IRRs is <b>at most the number of sign changes</b> in the cash flows. In class: f(x) = x<sup>5</sup> + 3x<sup>4</sup> − 2x<sup>2</sup> + x − 6 has signs +, +, −, +, −: three changes, so at most three positive roots.</p>
        <p><b>Slides 224–225 (an Australian mine).</b> The company spends A$3 billion today, earns A$1 billion a year for 9 years, then pays A$6.5 billion in year 10 to close the mine and clean up. The signs go −, +, …, +, −: two changes. There are two IRRs, <b>3.50%</b> and <b>19.54%</b>. At a 10% cost of capital the NPV is <b>+A$253 million</b>.</p>
        <p>Is 10% "above the IRR" or "below the IRR"? Both. The IRR rule has nothing to say. The NPV is positive between the two IRRs and negative outside them; at 10% it is positive, so the mine is worth opening.</p>`],
      ['4. Pitfall 3: mutually exclusive projects',
        `<p><b>Slide 226.</b> Only one of two projects can be done; r = 10%:</p>
        ${T(['Project', 'C<sub>0</sub>', 'C<sub>1</sub>', 'IRR', 'NPV at 10%'], [['D', '−10,000', '+20,000', '100%', '+8,182'], ['E', '−20,000', '+35,000', '75%', '+11,818']])}
        <p>D has the higher IRR, but E adds more value. IRR is a rate of return; it ignores the <b>size</b> of the project. E earns a lower rate on a much larger amount. The class notes put it simply: IRR cannot tell the scale of a project apart, and the NPV profiles of two projects can cross.</p>
        <p><b>Slide 229 (the NPV–IRR profile).</b> Project F has the higher IRR (33.3%), but project G has the higher NPV whenever the discount rate is below 15.6%, the rate where their profiles cross. Session 15 showed the same with the class projects A and B, which cross at 12.5%. Choose the project with the higher NPV at your own discount rate.</p>`],
      ['5. Pitfalls 4 and 5: more than one cost of capital, and reinvestment',
        `<p><b>More than one opportunity cost of capital (slide 227).</b> The right discount rate can differ by year, for example when short-term interest rates differ from long-term ones. Then the NPV uses a separate rate for each year:</p>
        <div class="formula">NPV = C<sub>0</sub> + C<sub>1</sub> ÷ (1 + r<sub>1</sub>) + C<sub>2</sub> ÷ (1 + r<sub>2</sub>)<sup>2</sup> + C<sub>3</sub> ÷ (1 + r<sub>3</sub>)<sup>3</sup> + …</div>
        <p>The IRR is a single number. Which rate should it beat: r<sub>1</sub>, r<sub>2</sub> or r<sub>3</sub>? There is no clear answer, so use the NPV.</p>
        <p><b>The reinvestment assumption (class notes).</b> The IRR treats every cash flow received during the project as if it can be reinvested at the IRR itself. The NPV treats it as reinvested at the cost of capital r (12% in the class example). For a project with an IRR of 40%, it is unrealistic that each rupee it returns can again earn 40%. The cost of capital is what the money can really earn elsewhere, at the same risk. This is one more reason to trust the NPV.</p>`],
      ['6. The profitability index (PI) and capital rationing',
        `<p>Sometimes a firm cannot raise all the money its good projects need: it has a fixed budget (<b>capital rationing</b>, slide 230). Then the question is: which projects give the most NPV for the money available?</p>
        <div class="formula">Profitability index (PI) = NPV ÷ initial investment (class definition)</div>
        <p>The PI is the NPV earned per rupee of the scarce budget. Class example: a project with cash flows −10, +7, +7 at r = 10% has NPV 2.15, so PI = 2.15 ÷ 10 = <b>0.215</b>. If the 10 is invested at t = 1 instead, use its present value: the NPV is 1.95 and the PI is 1.95 ÷ (10 ÷ 1.1) = 1.95 ÷ 9.09 = <b>0.215</b>.</p>
        <p><b>Example 1 (slide 231).</b> Budget = 10.</p>
        ${T(['Project', 'Investment', 'NPV', 'PI'], [['A', '10', '21', '2.1'], ['B', '5', '16', '3.2'], ['C', '5', '12', '2.4']])}
        <p>A has the largest NPV, but B and C together use the same 10 and give 16 + 12 = <b>28</b> &gt; 21. Ranking by PI (B, then C) finds this.</p>`],
      ['7. When the PI fails',
        `<p><b>Example 2 (slide 232).</b> The firm has 10 million to invest each year; r = 10%.</p>
        ${T(['Project', 'C<sub>0</sub>', 'C<sub>1</sub>', 'C<sub>2</sub>', 'NPV at 10%', 'PI'], [['A', '−10', '+30', '+5', '21.40', '2.14'], ['B', '−5', '+5', '+20', '16.07', '3.21'], ['C', '−5', '+5', '+15', '11.94', '2.39'], ['D', '0', '−40', '+60', '13.22', '0.36']])}
        <p>(The slide rounds the NPVs to 21, 16, 12 and 13; the class spreadsheet gives the exact figures. D's PI uses the present value of its investment: 13.22 ÷ (40 ÷ 1.1) = 0.36; the slide shows 0.4.)</p>
        <p>Ranking by PI picks B and C first (they use the whole 10 today). D then needs 40 in year 1, but B and C bring in only 5 + 5 = 10, and the year-1 budget adds 10: not enough (the notes write this as +10 − 40 = −30). B + C gives <b>28.02</b>. Trying the combinations instead (the class "hit and trial") finds <b>A + D</b>: A brings in 30 in year 1, which with the year-1 budget of 10 pays for D. Total NPV = 21.40 + 13.22 = <b>34.63</b>.</p>
        <p>Slide 233: the PI ranking can fail when (1) money is limited in more than one year, (2) projects depend on each other or exclude each other, or (3) projects cannot be split, so money is left over. Then the firm should compare whole combinations. With many projects this is done by <b>linear (integer) programming</b>, as in the class spreadsheet: choose a yes (1) or no (0) for each project to maximise total NPV subject to each year's budget.</p>`],
      ['8. NPV under uncertainty: investing in stages',
        `<p><b>Slide 234 (the oil well).</b> An oil company can buy drilling rights for 10 million and drill a test well for 1 million, both today. There is a 40% chance of finding oil. If it finds oil, it spends 20 million at the end of year 1 to develop the field, which then produces 9 million a year for ever from year 2. If there is no oil, it stops. r = 15%.</p>
        <div class="formula">Value at year 1 if oil is found = −20 + 9 ÷ 0.15 = 40<br>NPV today = −11 + 0.4 × 40 ÷ 1.15 = −11 + 13.91 = <b>2.91 million</b></div>
        <p>Two points. First, use <b>expected values</b>: weight each outcome by its probability. Second, the company spends the 20 million <b>only if</b> the test finds oil. Spending in stages, after learning something, is what makes the project worth doing (Case 5 in Concept application practice compares this with committing everything today).</p>`],
      ['9. Putting it together: the Neogi Chemical case',
        `<p>Neogi Chemical must decide whether to replace an old production line with a new one (₹ million). The class works through every step of Sessions 11 to 16:</p>
        <ol><li><b>Cost of capital.</b> There is no beta, so the cost of equity comes from the dividend discount model: K<sub>e</sub> = D<sub>1</sub> ÷ P<sub>0</sub> + g = 17.2 × 1.075 ÷ 200 + 7.5% = <b>16.745%</b>. After-tax cost of debt = 15% × (1 − 0.35) = 9.75%. Market weights: debt 7,200, equity 30 million shares × ₹200 = 6,000, so 6/11 and 5/11. <b>WACC = 12.93%</b>.</li>
        <li><b>Incremental cash flows</b>: new minus old, ignoring book depreciation and allocated overheads; extra depreciation for tax (written-down value at 25%); the old plant sold today with tax on the gain; the old plant's resale in year 10 given up; the new plant sold in year 10 with tax on the gain; working capital put in today and released in year 10.</li>
        <li><b>The verdict</b>: NPV <b>₹80.07 million</b> at 12.93%, IRR <b>17.47%</b>, payback 4.46 years, discounted payback 7.55 years.</li></ol>
        <p>The Neogi Chemical lab tab rebuilds the instructor's spreadsheet line by line.</p>`]
    ]
  };

  N.pitfalls = {
    title: 'Notes: reading an NPV profile',
    sections: [
      ['How to read the simulation',
        `<p>Type one or two sets of cash flows (an outflow as a negative number). The chart plots the NPV at every discount rate: the <b>NPV profile</b>. Wherever a curve crosses the zero line is an IRR. The lab finds every crossing, so it shows two IRRs when there are two, and says so when there are none.</p>
        <p>Above the chart the lab counts the <b>sign changes</b> in each set of cash flows. By Descartes' rule, the number of IRRs is at most that count.</p>
        <p>Move the cost of capital r and read the NPV at r. That is the decision: positive means worth doing. When two projects are compared and only one can be done, choose the one with the higher NPV at r.</p>`],
      ['What each preset shows',
        `<ul><li><b>Lending vs borrowing (slide 223)</b>: two mirror-image projects with the same IRR of 50%. A's profile falls as r rises; B's rises. A is worth doing at 10%, B is not.</li>
        <li><b>Mine with clean-up (slide 224)</b>: two IRRs, 3.50% and 19.54%. The NPV is positive only between them.</li>
        <li><b>Size (slide 226)</b>: D has the higher IRR, E the higher NPV at 10%. E's profile is steeper because it is larger.</li>
        <li><b>Two IRRs: 10% and 20%</b>: −100, +230, −132. The NPV is positive only for rates between 10% and 20%.</li>
        <li><b>Money first, payments later</b>: +100, −50, −62, like a warranty or insurance plan. Its NPV rises with the rate.</li></ul>`],
      ['A different rate for each year',
        `<p>The last card discounts each year's cash flow at its own rate, r<sub>1</sub>, r<sub>2</sub>, r<sub>3</sub>. Compare its NPV with the NPV at a single rate. The IRR stays the same whatever rates you choose, which shows why it cannot be compared with "the" cost of capital when there is more than one.</p>`]
    ]
  };

  N.neogi = {
    title: 'Notes: the Neogi Chemical case, step by step',
    sections: [
      ['Step 1: the WACC (₹ million, tax rate 35%)',
        `<p>No beta is available, so the cost of equity comes from the constant-growth dividend discount model (Session 12). The last dividend was 17.2% of the ₹100 face value, D<sub>0</sub> = ₹17.20. Dividends are expected to grow at 7.5% a year for ever. The share price is ₹200.</p>
        <div class="formula">P<sub>0</sub> = D<sub>1</sub> ÷ (K<sub>e</sub> − g) ⇒ 200 = 17.2 × 1.075 ÷ (K<sub>e</sub> − 0.075) ⇒ K<sub>e</sub> = 18.49 ÷ 200 + 7.5% = <b>16.745%</b><br>
        After-tax K<sub>d</sub> = 15% × (1 − 0.35) = <b>9.75%</b><br>
        Weights: D ÷ (D + E) = 7,200 ÷ (7,200 + 6,000) = 6/11; E ÷ (D + E) = 5/11 (equity = 30 million shares × ₹200)<br>
        WACC = 5/11 × 16.745% + 6/11 × 9.75% = <b>12.93%</b></div>
        <p>A common slip is to use D<sub>0</sub> instead of D<sub>1</sub>: 17.2 ÷ 200 + 7.5% = 16.1%. The formula needs next year's dividend.</p>`],
      ['Step 2: the yearly operating cash flow',
        `<p>Only the change matters: the new line's figures minus the old line's.</p>
        ${T(['Item (₹ million a year)', 'Old', 'New', 'Incremental'], [['Sales', '510', '692', '+182'], ['Raw material', '−262', '−348', '−86'], ['Labour', '−80', '−65', '+15'], ['Supervision', '−8', '−6', '+2'], ['Power', '−15', '−11', '+4'], ['Repairs and maintenance', '−4', '−5', '−1'], ['Book depreciation (straight line)', '−3', '−45', 'left out'], ['Allocated corporate overheads', '−5', '−7', 'left out'], ['Total before tax', '', '', '+116'], ['After tax (× 0.65)', '', '', '<b>+75.4</b>']])}
        <p><b>Book depreciation is left out</b> because it is not a cash flow; the tax saving from depreciation is added separately, using the tax rules. <b>Allocated overheads are left out</b> because the company pays them whether or not it replaces the line (Session 14).</p>`],
      ['Step 3: the extra depreciation tax saving',
        `<p>For tax, both lines are depreciated at 25% a year on the written-down value (WDV). The new line starts at a WDV of 450 and the old one at 30. Replacing the old line means getting the new line's depreciation and giving up the old line's:</p>
        <div class="formula">Year 1: extra depreciation = 450 × 25% − 30 × 25% = 112.5 − 7.5 = 105; tax saving = 105 × 35% = <b>36.75</b><br>
        Year 2: (337.5 − 22.5) × 25% = 78.75; tax saving = 27.56 … and so on, each year 75% of the year before.</div>`],
      ['Step 4: the one-off cash flows',
        `<ul><li><b>Today:</b> the new line costs −450. The old line is sold for +45. Its WDV is 30, so tax is paid on the 15 gain: −15 × 35% = −5.25. Working capital −32. Net cash flow today = <b>−442.25</b>.</li>
        <li><b>Year 10:</b> the new line is sold for +40. Its WDV is then 25.34, so tax on the gain = −(40 − 25.34) × 35% = −5.13.</li>
        <li><b>Year 10, given up:</b> if the old line had been kept, it would have been sold for 15. Replacing it means giving up that sale: −15. The tax that sale would have cost, (15 − 1.69) × 35% = 4.66, is also given up, so it counts as +4.66.</li>
        <li><b>Year 10:</b> the working capital is released: +32.</li></ul>`],
      ['Step 5: the verdict, and how to read the simulation',
        `<p>The net cash flows are −442.25 today, then 112.15, 102.96, 96.07, 90.90, 87.03, 84.12, 81.94, 80.31, 79.08 and 134.69 in years 1 to 10.</p>
        <div class="formula">NPV at 12.93% = <b>₹80.07 million</b> &nbsp; IRR = <b>17.47%</b><br>Payback = 4 + 40.16 ÷ 87.03 = <b>4.46 years</b> &nbsp; Discounted payback = 7 + 16.68 ÷ 30.36 = <b>7.55 years</b></div>
        <p>The instructor's spreadsheet gives the NPV and IRR; the two paybacks are worked out here with the Session 15 method (cash flows arrive evenly within each year).</p>
        <p>The simulation starts from the instructor's figures. Change any input and every line updates. The "common mistakes" switches show how much each error moves the NPV. For example, deducting the allocated overheads cuts it, and forgetting the tax on the sale of the old line raises it.</p>`]
    ]
  };

  N.rationing = {
    title: 'Notes: profitability index and capital rationing',
    sections: [
      ['How to read the simulation',
        `<p>Each project has cash flows at t = 0, 1 and 2. The lab works out its NPV at r and its PI = NPV ÷ present value of its investment. You set the budget for today and for year 1. In year 1 the firm can use the year-1 budget plus whatever cash its chosen projects bring in that year (as in the class spreadsheet).</p>
        <p>The table of combinations lists every set of projects, marks those that break a budget, and shows the one with the highest total NPV. With 5 projects there are 31 combinations, few enough to check them all. That is what linear (integer) programming does for you when there are hundreds.</p>
        <p>The callouts compare three ways to choose: going down the PI ranking, going down the IRR ranking, and the best combination. Load Example 2 to see the PI ranking miss A + D.</p>`],
      ['Why the PI works with one budget',
        `<p>If money is limited only today and projects could be split into small pieces, spending each rupee where the NPV per rupee is highest would always be best. That is exactly the PI ranking. It goes wrong when projects come in whole pieces (money is left over), when there is a limit in more than one year, or when projects depend on each other.</p>`]
    ]
  };

  N.uncertainty = {
    title: 'Notes: NPV under uncertainty',
    sections: [
      ['How to read the simulation',
        `<p>The tree has two stages. Today the firm makes a first, small investment (the test well, the trial café). By the end of year 1 it learns whether the news is good. If it is, it makes the big investment, which then pays a cash flow every year for ever from year 2. If not, it stops and spends nothing more.</p>
        <div class="formula">Value at year 1 if the news is good = −(big investment) + cash flow ÷ r<br>NPV today = −(first investment) + p × (value at year 1) ÷ (1 + r)</div>
        <p>The chart shows the NPV for every probability from 0% to 100%. Where the line crosses zero is the <b>break-even probability</b>: the lowest chance of good news at which the first investment is worth making.</p>`],
      ['Why investing in stages adds value',
        `<p>If the firm had to commit the big investment today, it would spend it in the bad case too. Staging lets it spend the big amount only after good news. In the bad branch the loss is limited to the first, small investment. That is why oil companies drill a test well, drug makers run trials in stages, and chains open one outlet before twenty.</p>`]
    ]
  };

  window.S16_NOTES = N;
})();
