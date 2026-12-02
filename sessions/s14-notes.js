/* Session 14: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 14 notes: evaluating investments',
    sections: [
      ['1. Two inputs decide what a project is worth',
        `<p>The value of a project depends on two things only:</p>
        <ul><li><b>The cash flows it is expected to produce</b> (this session), and</li>
        <li><b>How risky those cash flows are</b>, which sets the discount rate (Session 11).</li></ul>
        <div class="formula">NPV = −Investment + CF<sub>1</sub> ÷ (1 + r) + CF<sub>2</sub> ÷ (1 + r)<sup>2</sup> + … + CF<sub>n</sub> ÷ (1 + r)<sup>n</sup></div>
        <p>Accept a project if its NPV is positive. The cash flows and the discount rate must <b>match</b>:</p>
        ${T(['Cash flows that go to…', 'Discount at'], [['Shareholders only (cash flow to equity)', 'Cost of equity K<sub>e</sub>'], ['Lenders only', 'Cost of debt K<sub>d</sub>'], ['Both: the whole project (the usual case)', 'The project\'s WACC']])}
        <p>The project's WACC reflects the risk of <b>this</b> project, not of the company as a whole. A riskier project needs a higher rate than the firm's average: firm WACC &lt; division WACC &lt; project WACC for a riskier-than-average division and project. In the Marriott case the riskier divisions (restaurants 11.30%, contract services 13.23%) have hurdle rates above the firm's 10.61%, while lodging's 9.31% is below it: each gets the rate of its own risk.</p>`],
      ['2. Only incremental cash flows count: with minus without',
        `<p>The question is never "what cash flows will this project show?" but "how will the <b>company's</b> cash flows change if we take the project?" Compare the company <b>with</b> the project and <b>without</b> it. The difference is the incremental cash flow.</p>
        ${T(['Year', '0', '1', '2'], [['Company with the project', '−10', '15', '15'], ['Company without the project', '0', '3', '3'], ['<b>Incremental cash flow</b>', '<b>−10</b>', '<b>12</b>', '<b>12</b>']])}
        <p>Without the project the company would still earn 3 a year, so the project adds only 12, not 15. Discount the incremental cash flows, never the "with" cash flows on their own.</p>
        <p><b>Value additivity.</b> Because NPVs add up, the value of the company = the sum of the values of its projects. A project with a positive NPV raises the company's value by exactly that NPV.</p>`],
      ['3. Sunk costs: ignore money already spent',
        `<p>A sunk cost has already been paid and cannot be recovered whatever you decide. It is the same in the "with" and "without" worlds, so it is <b>not</b> incremental.</p>
        <p><b>Class example 1.</b> A half-built project has already taken 5 million. Finishing it costs a further 3 million today. The half-built project could instead be sold for scrap for 4.5 million today. If finished, it pays 10.5 million in one year. r = 12%.</p>
        <div class="formula">Investment today = 3 (to finish) + 4.5 (scrap value given up) = 7.5<br>NPV = −7.5 + 10.5 ÷ 1.12 = −7.5 + 9.375 = <b>1.875 million</b></div>
        <p>The 5 million spent in the past does not appear anywhere. The 4.5 scrap value does, because finishing the project means giving it up: that is an <b>opportunity cost</b> (point 5).</p>`],
      ['4. Side effects: cannibalisation and complementary products',
        `<p>A new product can change the cash flows of the company's other products. These side effects (incidental effects) are incremental and must be counted.</p>
        <ul><li><b>Cannibalisation</b> (negative): the new product takes sales from an existing one.</li>
        <li><b>Complementarity</b> (positive): the new product raises sales of an existing one.</li></ul>
        <p><b>Class example 2 (a new Pepsi flavour).</b> All figures are after tax. Investment 5 million. The new drink earns 3 million a year for four years, but 1 million a year of it comes from customers who would have bought regular Pepsi. People who buy it also buy more Lays, worth 0.25 million a year in years 1 and 2. r = 12%.</p>
        ${T(['Year', '0', '1', '2', '3', '4'], [['New drink', '', '3', '3', '3', '3'], ['Lost Pepsi sales', '', '−1', '−1', '−1', '−1'], ['Extra Lays sales', '', '0.25', '0.25', '', ''], ['<b>Incremental</b>', '<b>−5</b>', '<b>2.25</b>', '<b>2.25</b>', '<b>2</b>', '<b>2</b>']])}
        <div class="formula">NPV = −5 + 2.25 ÷ 1.12 + 2.25 ÷ 1.12<sup>2</sup> + 2 ÷ 1.12<sup>3</sup> + 2 ÷ 1.12<sup>4</sup> = <b>1.497 million</b></div>`],
      ['5. Opportunity costs: count what you give up',
        `<p>If a project uses something the company already owns (land, a building, a machine), it is not free. The cost is the cash the company <b>could have earned</b> from it in its best other use: rent it could have charged, or the price it could have sold it for.</p>
        <p><b>Class example 3 (a Maruti assembly line).</b> Maruti starts a new assembly line on land it owns, which could otherwise be rented out for 15 million a year. The line makes 120 cars a year, each giving ₹3,00,000 of after-tax profit (36 million a year). The new cars also bring 10 million a year of after-tax cash flow to Maruti's service stations (a complementary effect). Investment 100 million, life 5 years, r = 10%.</p>
        <div class="formula">Cash flow a year = 36 + 10 − 15 (rent given up) = 31 million<br>NPV = −100 + 31 × [1 − 1 ÷ 1.10<sup>5</sup>] ÷ 0.10 = −100 + 117.51 = <b>17.51 million</b></div>
        <p>Without the rent forgone, the line would look far better than it really is.</p>`],
      ['6. Allocated overheads: ignore costs that do not change',
        `<p>Accountants often spread head-office costs (rent of the head office, the CEO's salary, accounts staff) over every project. If total overheads are the same with or without the project, the share charged to it is <b>not incremental</b>. Only overheads that the project actually adds should be counted.</p>
        <p><b>Class example 4.</b> A project earns 2 million a year forever and has its own costs of 1.6 million a year. Accounting charges it a further 0.3 million a year as its share of overheads, which will not change. r = 10%.</p>
        <div class="formula">Incremental cash flow = 2 − 1.6 = 0.4 a year forever<br>Value = 0.4 ÷ 0.10 = <b>4 million</b> (the 0.3 is ignored)</div>
        <p>Charging the 0.3 would cut the cash flow to 0.1 and the value to 1 million: a bad reason to reject the project.</p>`],
      ['7. Taxes: depreciation, its tax saving, and the sale at the end',
        `<p>Always use <b>after-tax</b> cash flows. The trick is depreciation:</p>
        <ul><li>Depreciation is <b>not a cash flow</b>: no one is paid.</li>
        <li>But it is deducted when computing taxable profit, so it <b>lowers the tax bill</b>. The tax saved is a real cash inflow:</li></ul>
        <div class="formula">Depreciation tax saving = tax rate × depreciation<br>Operating cash flow = profit before depreciation × (1 − tax rate) + tax rate × depreciation</div>
        <p>Two ways to depreciate:</p>
        <ul><li><b>Straight line (SL):</b> the same amount every year = (cost − book salvage value) ÷ life.</li>
        <li><b>Written-down value (WDV):</b> a fixed percentage of the book value at the start of each year. Larger amounts early, smaller later. Indian tax law uses WDV.</li></ul>
        <p><b>Selling the asset at the end.</b> Compare the selling price with the asset's book value at that date:</p>
        <ul><li>Price <b>above</b> book value: the gain is taxed. After-tax cash = price − tax rate × (price − book value).</li>
        <li>Price <b>below</b> book value: the loss saves tax. After-tax cash = price + tax rate × (book value − price).</li></ul>
        <p>Also count any <b>clean-up costs</b> at the end (for example restoring a site) as a cash outflow.</p>`],
      ['8. Class example 5: Lakme, all the tax pieces together',
        `<p>An investment of 150 million, life 10 years, depreciated SL to a book value of 10 million. It earns 30 million a year before depreciation and tax. Tax 30%. The asset is sold for 25 million at the end of year 10. r = 10%.</p>
        <div class="formula">Depreciation = (150 − 10) ÷ 10 = 14 a year; tax saving = 0.30 × 14 = 4.2<br>Cash flow, years 1–9 = 30 × 0.70 + 4.2 = 21 + 4.2 = 25.2<br>Sale: gain 25 − 10 = 15, tax 4.5, after-tax cash 20.5<br>Cash flow, year 10 = 25.2 + 20.5 = 45.7<br>NPV = −150 + 25.2 × [1 − 1 ÷ 1.10<sup>9</sup>] ÷ 0.10 + 45.7 ÷ 1.10<sup>10</sup> = −150 + 145.12 + 17.62 = <b>12.75 million</b></div>
        <p>The <b>Project cash-flow builder</b> tab has this as a preset.</p>`],
      ['9. Working capital: cash tied up, and released at the end',
        `<p>A project usually needs <b>working capital</b>: stock of raw materials and finished goods, plus money owed by customers, less money owed to suppliers. Cash put into working capital is cash the company cannot use, so:</p>
        <ul><li>An <b>increase</b> in working capital is a cash <b>outflow</b>.</li>
        <li>A <b>decrease</b> is an inflow. At the end of the project the stock is sold and customers pay, so the whole balance comes back: an inflow in the last year.</li></ul>
        <div class="formula">Cash flow from working capital in year t = −(level at end of year t − level at end of year t − 1)</div>
        <p>Working capital is not depreciated and not taxed: it is simply cash parked in the business and returned later.</p>`],
      ['10. Class example 7: a full project (₹ crore)',
        `<p>Fixed assets cost 8, depreciated at 25% WDV, sold for 3 at the end of year 5. Profit before depreciation and tax is 4 a year (sales 12 − costs 8). Tax 30%. Working capital is 2 at the start, rising by 0.5 a year to 4 at the end of year 4, and fully released at the end of year 5. r = 10%.</p>
        ${T(['Year', '0', '1', '2', '3', '4', '5'], [
          ['Fixed assets', '−8', '', '', '', '', ''],
          ['Profit before dep. × 0.70', '', '2.8', '2.8', '2.8', '2.8', '2.8'],
          ['Depreciation (25% WDV)', '', '2', '1.5', '1.125', '0.844', '0.633'],
          ['Tax saving (30%)', '', '0.6', '0.45', '0.3375', '0.2531', '0.1898'],
          ['Working capital level', '2', '2.5', '3', '3.5', '4', '0'],
          ['Working capital cash flow', '−2', '−0.5', '−0.5', '−0.5', '−0.5', '+4'],
          ['Sale: 3 − 0.30 × (3 − 1.898)', '', '', '', '', '', '2.6695'],
          ['<b>Net cash flow</b>', '<b>−10</b>', '<b>2.9</b>', '<b>2.75</b>', '<b>2.6375</b>', '<b>2.5531</b>', '<b>9.6594</b>']])}
        <div class="formula">NPV at 10% = <b>₹4.63 crore</b></div>
        <p>The book value at the end of year 5 is 8 × 0.75<sup>5</sup> = 1.898. The asset sells for 3, a gain of 1.102, taxed at 30%. Press "Class example 7" in the <b>Project cash-flow builder</b> to see the same numbers.</p>`],
      ['11. Inflation: real with real, nominal with nominal',
        `<p>A <b>nominal</b> cash flow is in the rupees of the year it arrives. A <b>real</b> cash flow is in today's prices (inflation removed). Interest rates quoted in the market are nominal.</p>
        <div class="formula">(1 + nominal rate) = (1 + real rate) × (1 + inflation)<br>Real rate = (1 + nominal) ÷ (1 + inflation) − 1</div>
        <ul><li>Discount <b>nominal</b> cash flows at the <b>nominal</b> rate.</li>
        <li>Discount <b>real</b> cash flows at the <b>real</b> rate.</li></ul>
        <p>Done consistently, both give the same NPV. Mixing them is a serious mistake: real cash flows at a nominal rate make good projects look bad, because inflation is taken out of the cash flows but left in the rate.</p>`],
      ['12. Keep financing out of the cash flows',
        `<p>Do <b>not</b> subtract interest or loan repayments from a project's cash flows, and do not add the loan received. How a project is financed affects its value only through the discount rate: the WACC already includes the after-tax cost of debt. Subtracting interest as well would count the cost of debt twice.</p>
        <p>Separate the <b>investment decision</b> (is the project worth it?) from the <b>financing decision</b> (how to pay for it). Both the project's risk and its financing show up in the discount rate, not in the cash flows.</p>`],
      ['13. Timing: positive NPV does not mean "do it now"',
        `<p>Sometimes the choice is not whether to invest but <b>when</b>. Compute the NPV of each start date, bring each one back to <b>today</b>, and choose the date with the highest value today.</p>
        <p><b>Class example 6 (cutting timber).</b> The net future value of the timber, if cut in years 0 to 5, is 50, 64.4, 77.5, 89.4, 100 and 109.4. At r = 10%, the values today are 50, 58.5, 64.0, 67.2, <b>68.3</b> and 67.9: cut in <b>year 4</b>.</p>
        <p>The quick rule: wait one more year while the value grows faster than r. Here growth is 28.8%, 20.3%, 15.4%, 11.9% and then 9.4%. The last figure is below 10%, so stop after year 4. At r = 20% (or 18%) stop after year 2; at r = 5% wait to year 5.</p>`],
      ['14. A checklist for any project',
        `<ol><li>List every cash flow and ask: does it happen <b>with</b> the project but not <b>without</b> it?</li>
        <li>Leave out sunk costs, allocated overheads and financing (interest and loans).</li>
        <li>Include opportunity costs, cannibalisation and complementary effects.</li>
        <li>Work after tax: profit before depreciation × (1 − tax) + tax × depreciation.</li>
        <li>Add working-capital investments as outflows and their release as an inflow.</li>
        <li>At the end, include the asset's sale value after tax (and any clean-up cost).</li>
        <li>Match the rate to the cash flows: nominal with nominal, real with real, and a rate that reflects the project's risk.</li>
        <li>Discount and add up. NPV &gt; 0: accept. If you can also delay, compare start dates in today's value.</li></ol>`]
    ]
  };

  N.incremental = {
    title: 'Notes: deciding what counts',
    sections: [
      ['The one test',
        `<p>For every item, ask: <b>would the company's cash flow be different if it did not take the project?</b> If yes, the item is incremental and goes into the NPV. If no, leave it out, however large or however it is labelled in the accounts.</p>`],
      ['Items that are easy to get wrong',
        `<ul><li><b>Sunk costs</b> (market studies, trial runs, money already spent on a half-finished project): leave out.</li>
        <li><b>Opportunity costs</b> (rent or sale value of an asset the project uses): include as a cost.</li>
        <li><b>Cannibalisation</b>: include the lost cash flow of the existing product as a cost.</li>
        <li><b>Complementary effects</b>: include the extra cash flow of other products as a benefit.</li>
        <li><b>Allocated overheads</b> that do not change in total: leave out. Extra overheads the project really causes: include.</li>
        <li><b>Interest and loan repayments</b>: leave out (they are in the discount rate).</li>
        <li><b>Depreciation</b>: not a cash flow, but its tax saving is.</li>
        <li><b>Working capital</b>: the investment is an outflow; its release at the end is an inflow.</li></ul>`]
    ]
  };

  N.builder = {
    title: 'Notes: how the builder computes each line',
    sections: [
      ['The formula for each year',
        `<div class="formula">Year 0 = −investment − working capital at the end of year 0 + other cash flows in year 0<br>
        Year t = profit before depreciation<sub>t</sub> × (1 − tax) + tax × depreciation<sub>t</sub> − change in working capital<sub>t</sub> + other cash flows<sub>t</sub><br>
        Last year: also + selling price − tax × (selling price − book value)</div>
        <p>"Other cash flows" are after-tax amounts you enter directly, such as an opportunity cost (rent given up, or a building's sale value given up today and recovered at the end).</p>`],
      ['Depreciation',
        `<ul><li><b>Straight line:</b> (investment − book value at the end) ÷ life, the same every year.</li>
        <li><b>WDV:</b> rate × book value at the start of the year. The book value never reaches zero.</li></ul>
        <p>The book value at the end of the last year is what the selling price is compared with. If the price is above it, tax is paid on the gain; if below, the loss saves tax.</p>`],
      ['The common mistakes you can switch on',
        `<ul><li><b>Treat depreciation as a cash outflow:</b> uses profit after depreciation and tax as the cash flow, forgetting to add depreciation back. This understates every year's cash flow by the full depreciation charge.</li>
        <li><b>Forget the depreciation tax saving:</b> taxes the whole profit before depreciation.</li>
        <li><b>Forget to recover working capital:</b> leaves the final release out.</li>
        <li><b>Ignore tax on the sale:</b> counts the full selling price as cash.</li>
        <li><b>Leave out the other cash flows:</b> for example forgets the opportunity cost.</li>
        <li><b>Subtract interest:</b> deducts after-tax interest on a loan for half the investment at 10%, counting the cost of debt twice.</li></ul>`],
      ['The Bhimsen worked example',
        `<p>This is the Bhimsen spreadsheet from class. Its cash flows run for five years, so it is here as a worked example rather than as a case.</p>
        <ul><li>A building the project uses could be sold today for ₹1,50,000 after tax; the project gives this up today and recovers it at the end of year 5. This goes into "other cash flows": −1,50,000 in year 0 and +1,50,000 in year 5.</li>
        <li>Machine ₹1,00,000, straight line to ₹20,000 over 5 years (₹16,000 a year; tax saving at 34% = ₹5,440). Sold for ₹30,000: tax on the gain = 0.34 × 10,000 = ₹3,400.</li>
        <li>Units 5,000, 8,000, 12,000, 10,000, 6,000. Price ₹20 rising 2% a year; cost ₹10 rising 10% a year. Profit before depreciation = (price − cost) × units.</li>
        <li>Working capital ₹10,000 at the start, then 10% of each year's sales, released at the end of year 5.</li></ul>
        <div class="formula">Net cash flows: −2,60,000; 38,440; 48,752; 65,757.76; 61,418.90; 2,31,014.43 → NPV at 10% = <b>₹50,032.86</b></div>`]
    ]
  };

  N.timing = {
    title: 'Notes: timing and inflation',
    sections: [
      ['When to invest',
        `<p>If a project can be started now or later, each start date is a separate choice. Value each one <b>today</b>: NPV at the start date ÷ (1 + r)<sup>years of delay</sup>. Pick the highest. Equivalently, wait while the value grows faster than r, and stop the first year it grows slower.</p>
        <p>A higher discount rate makes waiting more costly, so the best date comes earlier. A lower rate makes it later.</p>`],
      ['Real and nominal',
        `<div class="formula">Real rate = (1 + nominal rate) ÷ (1 + inflation) − 1</div>
        <p>The quick estimate "nominal − inflation" is close but not exact (12% − 5% = 7% against the exact 6.67%). Use the exact formula.</p>
        <p>If cash flows are given in today's prices, either discount them at the real rate, or first turn them into nominal cash flows (× (1 + inflation)<sup>t</sup>) and discount at the nominal rate. The answer is identical. The only mistake is mixing the two.</p>`]
    ]
  };

  N.real = {
    title: 'Notes: the real-world inputs',
    sections: [
      ['Which tax rate?',
        `<p>Use the tax rate the company will actually pay on the project's extra profit. Most large Indian companies now use the 22% concessional rate, which with the 10% surcharge and the 4% health and education cess comes to 22% × 1.10 × 1.04 = <b>25.17%</b>. A company that stays in the older regime pays 30% basic, or 34.94% all-in (with the 12% surcharge for income above ₹10 crore).</p>`],
      ['Depreciation in Indian tax law',
        `<p>Indian income-tax law uses the written-down-value method with fixed rates for each kind of asset: 15% for most plant and machinery, 40% for computers, 10% for most buildings, and so on. A higher rate gives larger tax savings earlier, and money saved earlier is worth more today.</p>
        <p>One simplification: in the tax law, assets of the same kind are pooled in a "block", and when one is sold the price is subtracted from the block rather than taxed at once. The class (and this lab) uses the simpler rule: tax on the difference between the selling price and the asset's own book value.</p>`],
      ['Inflation and the real rate',
        `<p>The discount rate you need is built from <b>expected</b> inflation over the project's life, not from last month's figure. The RBI aims to keep CPI inflation at 4% (within 2% to 6%). October 2026's 6.09% is a single month, above the band.</p>`]
    ]
  };

  N.cases = {
    title: 'Notes: how to approach these cases',
    sections: [
      ['A checklist',
        `<ol><li>Draw a timeline (years 0 to 3) before you calculate anything.</li>
        <li>Go through the story line by line and mark each item: include or leave out, and in which year.</li>
        <li>Depreciation first, then its tax saving, then the book value at the end, then the after-tax sale value.</li>
        <li>Working capital: write the levels, then the changes. The last year gets the whole balance back.</li>
        <li>Add each year's column, then discount.</li>
        <li>For timing questions, bring every start date back to today before comparing.</li></ol>`],
      ['Common slips',
        `<ul><li>Including a sunk cost or an allocated overhead.</li>
        <li>Forgetting an opportunity cost, or cannibalisation.</li>
        <li>Subtracting interest when the discount rate is a WACC.</li>
        <li>Treating depreciation as a cash outflow, or forgetting its tax saving.</li>
        <li>Counting the full selling price of an asset without the tax on the gain (or the tax saved on a loss).</li>
        <li>Forgetting to recover working capital in the final year.</li>
        <li>Discounting real cash flows at a nominal rate.</li></ul>`]
    ]
  };

  window.S14_NOTES = N;
})();
