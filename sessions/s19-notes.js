/* Session 19: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the Toy World case discussion covers. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 19 notes: the Toy World case',
    sections: [
      ['1. The decision',
        `<p>Toy World makes plastic toys. Its sales are highly seasonal: usually over 80% of the year's sales come between August and November, ahead of Christmas. Until now it has used <b>seasonal production</b>: it makes toys only as orders arrive. For seven months its machines use only 25–30% of capacity. From August to December the workforce is expanded, put on overtime, and the machines run 16 hours a day.</p>
        <p>The new production manager proposes <b>level production</b>: make the same amount of toys every month of 1994, enough for the year's forecast sales of $10.0 million. The question is whether the savings are worth the money and the risk that level production brings.</p>`],
      ['2. What level production saves and what it costs',
        `<p>The case lists the effects for 1994:</p>
        <ul><li><b>Overtime premiums</b> disappear: a saving of about $225,000.</li>
        <li><b>Other direct-labour savings</b> from orderly production (fewer new workers to train, fewer set-up changes, less confusion): about $265,000. This is the production manager's estimate and is less certain.</li>
        <li><b>Storage and handling</b> of the stock rises by about $115,000 a year.</li></ul>
        <p>The first two lower the cost of goods sold from 70% to 65.1% of sales: (225 + 265) ÷ 10,000 = 4.9 percentage points. Storage goes into operating expenses. The case asks for one more thing that is not on this list: the effect on the company's <b>need for funds</b>, and so on its bank borrowing.</p>`],
      ['3. The stock schedule',
        `<p>Stock is built up month by month: <b>closing stock = opening stock + toys made (at cost) − cost of goods sold</b>.</p>
        <ul><li>Seasonal production: toys made = toys sold, so stock stays at the opening $586k all year.</li>
        <li>Level production: toys made = 10,000 × 65.1% ÷ 12 = $542.5k every month. In January cost of goods sold is 65.1% × 120 = $78.12k, so stock rises by $464.38k to $1,050.38k. It keeps rising until July ($3,732.5k), then falls as the Christmas orders are shipped, and is back to $586k at the end of December.</li></ul>`],
      ['4. Receivables, payables and the other balance-sheet items',
        `${T(['Item', 'How it is forecast (class sheet)'], [
          ['Receivables', 'Customers take 60 days, so the last two months\' sales are unpaid. End of January = December 1993 + January 1994 sales = 940 + 120 = 1,060.'],
          ['Payables', 'Materials are bought on net 30 and paid when due, so payables = this month\'s purchases. Seasonal: 30% of the month\'s sales (purchases follow output). Level: 3,000 ÷ 12 = 250 every month.'],
          ['Accrued taxes', 'Opening balance + this month\'s tax (34% of profit; negative in a loss month) − tax paid. Payments: $88k on 15 March (1993 tax) and $35k on 15 April, June, September and December.'],
          ['Long-term debt', '$400k plus a $50k current portion; $25k is repaid each June and December.'],
          ['Plant', 'Capital spending equals depreciation, so net plant stays at $1,176k.'],
          ['Equity', 'Opening equity + net profit of the month (no dividends).'],
          ['Cash and bank loan', 'Cash stays at the $200k minimum. The bank loan is the <b>plug</b>: whatever keeps cash at $200k. When the loan is zero, spare cash builds up.']])}`],
      ['5. The income statement',
        `<p>Each month: gross profit = sales − cost of goods sold; then subtract operating expenses ($200k a month, plus storage under level production) and interest, and add interest income.</p>
        <ul><li><b>Interest expense</b> = opening bank loan × 9% ÷ 12 + opening long-term debt (with its current portion) × 9.625% ÷ 12. January: 752 × 0.75% + 450 × 0.802% = 5.64 + 3.61 = 9.25.</li>
        <li><b>Interest income</b> = opening cash × 4% ÷ 12.</li>
        <li><b>Storage</b> ($115k) is spread over the months in proportion to each month's closing stock, so it is highest in July.</li>
        <li><b>Tax</b> = 34% of each month's profit before tax. Loss months give a tax credit.</li></ul>`],
      ['6. The cash budget',
        `<p>The class sheet also builds the level plan as a <b>cash budget</b>, which gives the same loan as the balance sheet:</p>
        <ul><li><b>Inflows</b>: collections (sales of two months before) + interest income.</li>
        <li><b>Outflows</b>: payments to suppliers (last month's purchases), tax payments, repayment of long-term debt, operating expenses, interest, and wages and other production costs (output at cost − materials; under level production (6,510 − 3,000) ÷ 12 = 292.5 a month).</li>
        <li>Cash before borrowing = opening cash + inflows − outflows. If it is below $200k, the bank lends the gap; if it is above, the surplus repays the loan first.</li></ul>`],
      ['7. The results',
        `${T(['$ thousand', 'Seasonal', 'Level'], [['Net profit', '354.1', '523.0'], ['Interest expense', '89.5', '194.1'], ['Peak stock', '586 (all year)', '3,732.5 (July)'], ['Peak bank loan', '1,737.4 (October)', '3,986.0 (September)'], ['Months above the $2.0m line', '0', '6 (June–November)'], ['Months with no bank loan', '7 (January–July)', '2 (January–February)']])}
        <p>Level production raises net profit by about $169k (48%). It also more than doubles the peak loan, to about twice the line the bank has offered.</p>`],
      ['8. The bank\'s conditions',
        `<p>City Trust will lend up to <b>$2.0 million</b> at 9%. The loan must be <b>repaid and off the books for at least 30 days</b> in the year, and it is <b>secured by receivables and stock</b>. The 30-day "clean-up" shows the bank that the loan is seasonal: it finances stock and receivables that turn into cash, not a permanent hole. Under level production the clean-up is met (January and February), but the limit is not: advances above $2.0m would need new negotiations. Because the loan is secured by receivables and stock, a larger line is not out of the question: in September the loan of $3,986k is backed by $3,460k of receivables and $2,565k of stock.</p>`],
      ['9. The risks of level production',
        `<ul><li><b>Forecast risk.</b> Under level production the toys are made months before they are ordered. Sales of a single product have varied by 30–35% from one year to the next, and toys are often fads. If Christmas orders are weak, the toys are already made: stock is left over, and so is the loan.</li>
        <li><b>Fashion risk.</b> A fad toy can lose most of its value once rivals copy it (the super-hero figures of 1991 lost their price within a year). Unsold toys may have to be sold far below cost.</li>
        <li><b>Capacity.</b> 1994 volume approaches full capacity, so there is little room to catch up if the plan goes wrong.</li>
        <li><b>Financing risk.</b> The plan works only if the bank agrees to lend about twice the present line.</li></ul>
        <p>Seasonal production carries none of the stock risk, because it makes only what has been ordered. That is the real trade-off: lower cost against more money tied up and more exposure to the forecast.</p>`],
      ['10. Profit and cash flow',
        `<p>Toy World earns a profit under both plans, yet it must borrow every autumn. Profit is recorded when toys are sold, but customers pay 60 days later, while wages, materials and expenses are paid as they occur. Money is tied up in receivables (and, under level production, in stock) until customers pay. The pro forma balance sheet and the cash budget show <b>when</b> the money is needed and <b>how much</b>; the income statement alone cannot.</p>`],
      ['11. The class sheet and the case exhibits',
        `<p>The class sheet recomputes the case's Exhibits 1 and 2 with one monthly method (interest on opening balances). Its seasonal net profit is $354.1k, against $351k printed in the case, because the case's exhibit rounds and estimates interest slightly differently. The sheet also types December payables as 334 (the case's rounded figure); the lab uses 30% × 1,115 = 334.5, so its December loan is 935.9 instead of 936.4. Nothing else differs.</p>`]
    ]
  };

  N.toyworld = {
    title: 'Notes: the Toy World simulator',
    sections: [
      ['How the simulator works',
        `<p>The simulator builds the monthly pro forma statements for 1994 with the class sheet's method (see the Start-tab notes). At 0% level output it gives the seasonal plan; at 100% with both savings, 9% and no shortfall, it gives the class sheet's level plan exactly: net profit $522.97k, peak loan $3,985.99k in September, loan of $764.62k at the year end.</p>`],
      ['The controls',
        `<ul><li><b>Share of output on a level schedule</b>: a share w of the year's forecast output is made evenly each month (w × 10,000 ÷ 12 at sales value); the rest is made to order. The saving and the storage cost are scaled by w, so cost of goods sold = 70% − w × 4.9%.</li>
        <li><b>August–December sales below the forecast</b>: actual Christmas sales fall short by this percentage. The level part of output was planned on the forecast and is not cut, so toys are left in stock. The made-to-order part falls with the orders.</li>
        <li><b>Savings</b>: overtime only ($225k) tests what happens if the production manager's $265k labour saving does not appear.</li>
        <li><b>Bank rate</b>: the rate on the loan (9% in the case).</li></ul>`],
      ['Reading the results',
        `<p>Watch three numbers: net profit, the peak loan against the $2.0m line, and the months with no loan (the 30-day clean-up needs at least one; two in a row make it safe). The second chart shows what the loan finances: stock builds first, receivables next, and the loan peaks where the two overlap.</p>`]
    ]
  };

  N.build = {
    title: 'Notes: building the statements month by month',
    sections: [
      ['The order of the steps',
        `<p>The steps follow the class sheet: (1) sales and receivables; (2) output, purchases and stock; (3) the income statement, with interest on the opening balances; (4) accrued taxes; (5) the cash budget; (6) the bank loan as the plug; (7) the balance check. Each month's closing balances are the next month's opening balances.</p>`],
      ['Why interest is on opening balances',
        `<p>Interest for a month depends on the loan, but the loan depends on the month's cash flows, which include interest. The class sheet avoids going round in circles by charging interest on the balance at the <b>start</b> of the month. The same rule is used for interest earned on cash.</p>`]
    ]
  };

  N.tradeoff = {
    title: 'Notes: profit, financing and risk',
    sections: [
      ['A · The profit bridge',
        `<p>The bridge starts from seasonal profit before taxes and adds each effect of level production: the two savings in cost of goods sold, the storage cost, and the cost of money (more interest paid, less interest earned). The cost of money is real: it is the price of holding stock for months before it is sold.</p>`],
      ['B · A mixed schedule',
        `<p>Level output is not all or nothing. Making a share of output evenly gives a share of the savings and needs a share of the extra stock. The curve shows the menu: each step to the right adds profit and borrowing. The share that keeps the loan within $2.0m is the most Toy World can do without new bank talks. This mix is our extension of the two plans in the case, built with the same method.</p>`],
      ['C · Forecast risk and the value of unsold toys',
        `<p>If sales fall short and unsold toys are still worth their cost, level production keeps its lead, because its margin is higher on every toy sold. The danger is a fall in value. The break-even fall = the level plan's lead in profit before taxes ÷ the unsold stock. If leftover toys must be sold off for more than that below cost, seasonal production would have earned more. Case 5 in Concept application practice works through the same idea with simple numbers.</p>`]
    ]
  };

  N.real = {
    title: 'Notes: seasonal businesses in India',
    sections: [
      ['Two kinds of seasonality',
        `<ul><li><b>Seasonal sales</b> (like Toy World): seeds before the monsoon sowing, air coolers before summer, fertiliser in the kharif season. Receivables and, if the firm builds ahead, stock rise before and during the season.</li>
        <li><b>Seasonal production</b> (Toy World's level plan turned around): sugar mills crush cane only for part of the year but sell sugar all year. Stock piles up in the crushing season and is financed by short-term bank loans until it is sold.</li></ul>`],
      ['How to read the table',
        `<p>The table compares two balance-sheet dates six months apart: 31 March 2026 (the financial year end) and 30 September 2026 (the half-year). The change between them shows the seasonal swing in stock, receivables and short-term loans. Two dates show the direction of the swing, not its full size: the true peak and trough may fall between them.</p>`]
    ]
  };

  window.S19_NOTES = N;
})();
