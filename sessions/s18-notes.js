/* Session 18: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches (slides 251–265 and the class notes). */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 18 notes: credit policy decisions',
    sections: [
      ['1. What a credit policy decides',
        `<p>Most firms that sell to other firms do not ask for cash at once. They sell <b>on credit</b>: the customer receives the goods today and pays later. The firm's <b>credit policy</b> sets the rules. It decides:</p>
        <ul><li>the <b>credit period</b>: how long customers may take to pay (net 30, net 60);</li>
        <li>whether to offer a <b>cash discount</b> for early payment (2/10 net 30: 2% off if paid within 10 days, otherwise the full bill by day 30);</li>
        <li>which customers get credit at all (<b>credit risk assessment</b>);</li>
        <li>how hard the firm chases late payers (<b>collection effort</b>).</li></ul>
        <p>Every rule is a trade-off. Generous credit wins sales but ties up money and brings in customers who may never pay. Strict credit saves money and bad debts but loses sales. The session gives one method to weigh the two sides.</p>`],
      ['2. The method: benefit − cost at the end of the year',
        `<p>The firm is a going concern with an <b>old policy</b>. It switches to a <b>new policy</b> today (t=0). Compare the two and list every <b>incremental</b> benefit and cost, that is, what changes because of the switch.</p>
        <div class="formula">Measure all benefits and costs at the end of the year (t=1)<br>If benefit − cost &gt; 0, adopt the new policy</div>
        <p>If the change is permanent, the same benefit − cost recurs every year for ever. Its value today is a perpetuity:</p>
        <div class="formula">NPV = (benefit − cost) ÷ r</div>
        <p>The NPV has the same sign as benefit − cost, so the two always give the same decision (slide 252).</p>
        <p><b>Simplifying assumptions used in class</b>: every benefit and cost occurs at the end of the year; receivables and discounts are worked out on <b>gross sales</b> (do not take defaults or discounts out of sales before computing receivables); a year has 360 days (or 12 months).</p>`],
      ['3. The four items',
        `${T(['Item', 'Benefit when …', 'Cost when …', 'How to measure it at t=1'], [
          ['(1) Profit on sales', 'sales rise', 'sales fall', 'change in sales × profit margin (1 − COGS share)'],
          ['(2) Capital tied up in receivables', 'receivables fall', 'receivables rise', 'change in receivables × r'],
          ['(3) Bad debts (defaults)', 'defaults fall', 'defaults rise', 'change in default rate × the sales concerned'],
          ['(4) Discounts given', 'less discount is given', 'more discount is given', 'change in (discount % × share taking it × sales)']])}
        <p>Some policies also carry a direct cost, such as a collections department or a credit-checking agency. Add its yearly cost at t=1.</p>
        <p><b>Why profit, not sales.</b> Extra sales also need extra goods. Only the margin adds value: if COGS is 3 ÷ 3.6 of sales, ₹0.6 million of extra sales adds 0.6 × (1 − 3 ÷ 3.6) = ₹0.1 million.</p>`],
      ['4. Receivables and their cost',
        `<p>A firm with sales of 120 a year whose customers pay after 2 months has <b>20 tied up</b> in receivables on every day of the year:</p>
        <div class="formula">Receivables = sales × months ÷ 12 = sales × days ÷ 360 = 120 × 2 ÷ 12 = 20</div>
        <p>That money is not lost; the firm only waits for it. But money tied up must be financed. It is like borrowing 20 for the whole year, so at 10% it costs <b>20 × 10% = 2</b>, counted at t=1.</p>
        <p>When customers pay on different days, use the weighted average. If 60% of sales pay on day 10 and 40% on day 60, the average collection period is 0.6 × 10 + 0.4 × 60 = 30 days. The same equation also works backwards. On terms of 1/10 net 30 with a 20-day average, the share x paying on day 10 solves 10x + 30(1 − x) = 20, so x = ½ (slide 262).</p>`],
      ['5. Five kinds of change (slides 254–258)',
        `${T(['Change', 'Benefits', 'Costs'], [
          ['Relax credit (net 30 → net 60)', 'profit on new sales', 'more capital tied up; more defaults from less creditworthy customers'],
          ['Tighten credit (net 60 → net 30)', 'money received sooner; fewer defaults', 'profit lost on the sales that leave'],
          ['Collections department', 'money received sooner; fewer defaults', 'the department\'s cost'],
          ['Better credit risk assessment', 'fewer defaults; lower receivables', 'lower sales; the cost of the checks'],
          ['Cash discount (net 30 → 2/10 net 30)', 'more sales; money received sooner', 'revenue given up as discounts']])}`],
      ['6. The class examples (Udaipur Cottons, slides 259–265)',
        `<p>Sales are ₹3.6 million a year unless stated, and the cost of capital is 15%.</p>
        ${T(['Example', 'Working', 'Benefit − cost'], [
          ['1. Customers pay in 60 days. Offer 1/10 net 60; 60% take it.', 'Collection period 0.4 × 60 + 0.6 × 10 = 30 days. Receivables 0.6 → 0.3 million; saving 0.3 × 15% = 45,000. Discount 1% × 60% × 3.6 million = 21,600.', '+23,400'],
          ['2. Credit 1 → 2 months; sales 3.6 → 4.2; COGS 3 ÷ 3.6. Only new customers take 2 months.', 'Profit 0.6 × (1 − 3/3.6) = 1,00,000. Receivables 3.6 ÷ 12 + 0.6 × 2 ÷ 12 = 0.4 against 0.3; cost 0.1 × 15% = 15,000.', '+85,000'],
          ['3. As Example 2, but every customer takes 2 months.', 'Receivables 4.2 × 2 ÷ 12 = 0.7 against 0.3; cost 0.4 × 15% = 60,000.', '+40,000'],
          ['4. Sales 8 million on 1/10 net 30, 20 days. Offer 2/10 net 30: sales +0.5 million, 14 days, 80% take it. COGS 85%, r 10%.', 'Old share ½. Profit 0.5 × 15% = 75,000. Receivables 4,44,444.44 → 3,30,555.56; saving 11,388.89. Discounts 2% × 80% × 8.5 million − 1% × 50% × 8 million = 1,36,000 − 40,000 = 96,000.', '−9,611.11'],
          ['5. As Example 2, but the new customers default on 12%. Existing customers keep defaulting on 3%.', '1,00,000 − 72,000 (12% × 0.6 million) − 15,000. The existing customers\' 3% happens with or without the change, so it is not incremental.', '+13,000'],
          ['6. Sales 4.2, COGS 3.5, credit 2 months. Extend to 3 months: sales 4.5; new customers pay in 3 months and default on 15%.', 'Profit 0.3 × (1 − 3.5/4.2) = 50,000. Bad debts 15% × 0.3 = 45,000. Receivables 0.3 × 3 ÷ 12 = 0.075; cost 11,250.', '−6,250'],
          ['7. Credit 3 months, defaults 5%. Stronger collection (cost 1,00,000): 2 months, defaults 3%.', 'Receivables 0.9 → 0.6; saving 0.3 × 15% = 45,000. Bad debts 5% − 3% = 2% × 3.6 million = 72,000.', '+17,000']])}
        <p>Example 4 is a real test of the method. Sales rise and receivables fall, yet the bigger discount costs more than both gains together.</p>`],
      ['7. Break-even values',
        `<p>The method can be run backwards to find how far a policy can go. For customers who buy <b>because of</b> the credit, each rupee of sales brings the margin m, loses the default rate b, and ties up the rupee for D days at a cost r a year:</p>
        <div class="formula">Net per rupee of new sales = m − b − r × D ÷ 360</div>
        <p>Set it to zero and solve for any one input:</p>
        ${T(['Break-even', 'Formula', 'Example: m 22%, r 18%'], [
          ['Highest default rate', 'b = m − r × D ÷ 360', 'D 60 days: 22% − 3% = 19%'],
          ['Longest collection period', 'D = (m − b) × 360 ÷ r', 'b 15%: 0.07 × 360 ÷ 0.18 = 140 days'],
          ['Highest cost of capital', 'r = (m − b) × 360 ÷ D', 'b 15%, D 60: 0.07 × 360 ÷ 60 = 42%'],
          ['Lowest margin', 'm = b + r × D ÷ 360', 'b 15%, D 60: 15% + 3% = 18%']])}
        <p>The margin matters most. A firm with a thin margin can afford neither long credit nor many defaults. If the old customers also slow down when credit is relaxed, their extra receivables are a further cost (Example 3), so the break-even values are lower.</p>`],
      ['8. A cash discount from both sides',
        `<p>Session 17 (slide 251) showed the customer's side. A customer who skips "2/20 net 60" in effect borrows 98 from the supplier for 40 days and pays back 100. That costs (1 + 2/98)<sup>365/40</sup> − 1 = <b>20.24% a year</b>. A customer takes the discount only if its own bank loan is cheaper.</p>
        <p>The seller's side uses this session's method. If customers who now pay on day 60 switch to day 10, each rupee of their sales arrives 50 days sooner. At a cost of capital of 15% that saves 0.15 × 50 ÷ 360 = 2.08% of the bill. A discount below 2.08% gains for the seller; a larger one loses.</p>
        <p>So a discount works for both sides only when the customers' money is cheaper than the seller's. Who takes it depends on the customers' cost of borrowing. This is why the share taking a discount is a key input in every discount example. The <b>Credit terms</b> tab shows both break-even discounts side by side.</p>`],
      ['9. Choosing the credit period step by step',
        `<p>A firm choosing among net 30, net 60 and net 90 should work out each step: net 30 → net 60, then net 60 → net 90. Choose the period with the highest total benefit. A move straight from net 30 to net 90 can look good in total while its last step loses money. In the usual pattern, where later steps bring riskier customers, this means stopping before the first losing step (Case 5 in Concept application practice).</p>`]
    ]
  };

  N.evaluator = {
    title: 'Notes: using the credit policy evaluator',
    sections: [
      ['How to enter a policy',
        `<p>Split customers into two groups. <b>Customers who buy today</b> are present under both policies; enter their sales, how long they take to pay and their default rate under each policy. <b>New customers</b> exist only under the new policy; enter the sales they add, how long they take and their default rate. A discount applies to "share of all sales": the share of total sales that pays early and takes it.</p>
        <p>Entering days: 1 month = 30 days, so a 2-month credit period is 60 days. Receivables use a 360-day year.</p>`],
      ['How each line is computed',
        `<ul><li><b>Profit</b> = (new total sales − old sales) × (1 − COGS share).</li>
        <li><b>Receivables</b> = each group's sales × its days ÷ 360, added up, on gross sales. The cost is the change × r.</li>
        <li><b>Bad debts</b> = each group's default rate × its sales. Only the change counts.</li>
        <li><b>Discounts</b> = discount % × share taking it × total sales, under each policy.</li>
        <li><b>Department</b> = the change in the yearly cost of credit or collection staff.</li></ul>
        <p>The NPV of a permanent change is benefit − cost divided by r.</p>`],
      ['Reading the sensitivity chart',
        `<p>Pick one input. The chart redraws benefit − cost as that input moves, with all other inputs fixed. Where the line crosses zero is the break-even value. Try Example 5 with "Bad debts of new customers": the line crosses zero at 14.17%. Up to that rate the new customers still add value.</p>`]
    ]
  };

  N.compare = {
    title: 'Notes: profit margin, cost of capital and credit policy',
    sections: [
      ['Why the same policy can suit one firm and not another',
        `<p>Every credit decision in this session comes down to the same few numbers. For customers who buy because of the new terms, one rupee of sales brings:</p>
        <div class="formula">margin − bad-debt rate − cost of capital × days ÷ 360</div>
        <p>The policy is the same for two firms, so the days and the bad debts are the same. The <b>margin</b> and the <b>cost of capital</b> belong to the firm, and they decide the sign.</p>
        ${T(['', 'Firm A: margin 35%, r 9%', 'Firm B: margin 10%, r 18%'], [
          ['New customers pay on day 60 and default on 7.5%', '0.35 − 0.075 − 0.09 × 60 ÷ 360 = <b>+0.260</b>', '0.10 − 0.075 − 0.18 × 60 ÷ 360 = <b>−0.005</b>'],
          ['Highest bad-debt rate it can absorb at day 60', '0.35 − 0.015 = 33.5%', '0.10 − 0.03 = 7.0%'],
          ['Longest it can wait with 7.5% bad debts', '0.275 × 360 ÷ 0.09 = 1,100 days', '0.025 × 360 ÷ 0.18 = 50 days']])}
        <p>Firm A can relax credit and take on slower, less creditworthy customers: its margin pays for them. Firm B cannot. Its thin margin is almost used up by the bad debts, and with a high cost of capital it can wait only 50 days: net 45 works, net 60 does not.</p>`],
      ['A discount works the other way round',
        `<p>A cash discount is paid for by money received sooner. If customers who now pay on day 60 pay on day 10 instead, every rupee of their bills arrives 50 days earlier. That is worth r × 50 ÷ 360 to the seller:</p>
        ${T(['Cost of capital', 'Worth of being paid 50 days sooner', 'Can it give 2%?', 'Can it give 3%?'], [
          ['9%', '1.25%', 'No', 'No'], ['18%', '2.50%', 'Yes', 'No'], ['24%', '3.33%', 'Yes', 'Yes']])}
        <p>So a firm with a <b>high cost of capital</b> can afford a bigger discount: early cash is worth more to it. The margin enters only if the discount also brings extra sales, which then add sales × margin. The customer's side still applies: a customer takes the discount only if skipping it costs more than its own bank loan (slide 251).</p>`],
      ['Reading the map',
        `<p>The map colours every pair of margin (across) and cost of capital (up) for the policy you set. Green means the policy pays, red means it loses. For longer credit the green area lies to the right and low down: high margins and cheap money. For a cash discount with no extra sales, the margin does not matter, and the green area lies at the top: dear money makes early payment valuable.</p>`]
    ]
  };

  N.terms = {
    title: 'Notes: break-even credit terms',
    sections: [
      ['A · The longest credit period',
        `<p>Panel A looks at ₹100 of sales to customers who buy because of the credit. The firm keeps the margin, loses the bad debts, and pays for the money tied up while it waits. The break-even table solves "net = 0" for one input at a time. The rule of thumb: a high margin buys room for long credit and some defaults; a thin margin does not.</p>`],
      ['B · The right cash discount',
        `<p>Panel B compares two break-even discounts. The <b>customer</b> takes a discount above x ÷ (1 + x), where x = (1 + its borrowing rate)<sup>days ÷ 365</sup> − 1 is what its bank charges for the days of credit given up. This is the slide 251 calculation solved for the discount. The <b>seller</b> gains on a discount below r × days ÷ 360, the cost of carrying the receivables for those days. A discount between the two suits both. Roughly, a discount suits both only when the customer's rate is below the seller's. Otherwise no discount suits both (apart from a negligible window created by the 365- and 360-day conventions), unless the discount also brings extra sales or fewer defaults.</p>`],
      ['C · Which credit period to offer',
        `<p>Panel C tests each step on its own, as in slide 264. With "earlier customers keep paying as before", only the customers who join at a step add receivables (as in Example 2). With "every customer takes the full period", the earlier customers also pay later, and their extra days are charged to the step (as in Example 3).</p>`]
    ]
  };

  N.real = {
    title: 'Notes: real-world receivables',
    sections: [
      ['Reading the company figures',
        `<p>The <b>collection period</b> is how long, on average, customers took to pay in the year to 31 March 2026. It is the class formula run backwards: receivables = sales × days ÷ 360, so days = receivables ÷ (sales ÷ 360). We use average receivables over the year.</p>
        <p>Two more figures show the risk side. <b>Receivables over six months old</b> are slow payers. The <b>allowance for doubtful debts</b> is the part of receivables the company does not expect to collect; it is the stock of expected bad debts built up over the years, not one year's default rate.</p>`],
      ['What the figures show',
        `<ul><li><b>Long credit is not always risky.</b> Sun Pharma gives about three months of credit to large distributors, yet very few of its bills are old. BEL waits almost five months for the armed forces, and screener shows no allowance for doubtful debts.</li>
        <li><b>Who the customer is matters.</b> Many of Tata Power's old bills are owed by state power distribution companies. DMart sells for cash and gives almost no credit.</li>
        <li><b>Industry custom matters.</b> Cement is a bulky product sold through dealers who pay quickly, and UltraTech gives a little over three weeks. Paints and medicines carry wider gross margins and longer customary credit, and Asian Paints and Sun give longer credit.</li></ul>`],
      ['The 45-day rule for micro and small suppliers',
        `<p>The law sets an upper limit on the credit a buyer may take from a micro or small supplier: 45 days from accepting the goods. A buyer that pays later owes compound interest, with monthly rests, at three times RBI's Bank Rate. At a Bank Rate of 6.25% that is 18.75% a year, or 1.5625% a month: about 20.4% a year once compounded. For a big buyer this makes late payment to small suppliers an expensive form of credit.</p>`]
    ]
  };

  window.S18_NOTES = N;
})();
