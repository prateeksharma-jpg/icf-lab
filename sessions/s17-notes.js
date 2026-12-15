/* Session 17: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = {
    title: 'Session 17 notes: NPV under uncertainty, working capital, the cash conversion cycle and trade credit',
    sections: [
      ['1. NPV under uncertainty (slide 234)',
        `<p>The session begins with a project whose later stages depend on news that arrives in a year. An oil firm can buy the rights to a project for 10 million and must drill a test well for 1 million today. The result is known in one year, and there is a 40% chance of oil. If oil is found, the firm spends 20 million in year 1 and earns 9 million a year for ever from year 2. The discount rate is 15% and there are no taxes.</p>
        <div class="formula">Value at year 1 if oil is found = −20 + 9 ÷ 0.15 = 40<br>NPV = −11 + 0.4 × 40 ÷ 1.15 = <b>2.91 million</b></div>
        <p>Value each branch at the date of the decision, weight it by its chance, and discount. The 20 million is spent only if oil is found. If there is no oil, nothing more is spent and the branch is worth zero. Case 5 in Concept application practice applies the method to a block with three possible results.</p>`],
      ['2. What working capital is',
        `<p>A firm needs money for its day-to-day business, not only for its machines and buildings. It must hold stock, wait for customers to pay, and pay its own bills. This short-term side of the balance sheet is its <b>working capital</b>.</p>
        <div class="formula">Working capital = current assets − current liabilities</div>
        <p><b>Current assets</b> are cash, short-term money market investments, accounts receivable (money customers owe), inventory and prepaid expenses. <b>Current liabilities</b> are accounts payable (money owed to suppliers), short-term debt and accrued expenses (for example wages already earned by staff but not yet paid). These are the "working capital accounts" in red on slide 235.</p>
        ${T(['Slide 235 company ($)', 'Amount'], [['Current assets: cash 5.0 m, money market 15.0 m, receivables 27.5 m, inventory 15.0 m, prepaid 2.5 m', '65.0 million'], ['Current liabilities: payables 15.0 m, short-term debt 6.0 m, accrued expenses 1.5 m', '22.5 million'], ['<b>Working capital</b>', '<b>42.5 million</b>']])}
        <p>Fixed assets, long-term borrowings and owners' equity are long-term items. They are not part of working capital.</p>`],
      ['3. Positive or negative working capital',
        `<p><b>Positive working capital</b> (slide 236) means the firm's current assets are enough to meet its upcoming operating expenses and the short-term debt that falls due. It also means that some capital is tied up in running the business, and capital has a cost.</p>
        <p><b>Can working capital be zero or negative?</b> Yes. Negative working capital can mean two very different things.</p>
        <ul><li>A <b>shortage of liquidity</b>. The firm may not be able to pay its bills on time. It may be forced to sell assets at "fire sale" prices to raise cash.</li>
        <li><b>Running the business on other people's money</b>. A strong firm can use its suppliers' credit as a source of capital, carry large accrued expenses such as wages payable, and manage its stock efficiently. Its suppliers then fund its stock.</li></ul>
        <p><b>Walmart</b> (slides 237–238) is the class example of the second kind. Large retailers control shelf space, and shelf space decides what people buy. So Walmart's suppliers must give it generous terms. On a "sale or return" basis, Walmart pays for its purchases after 45 days, and only if it has sold the goods. It sells the goods in about 10 to 15 days. That leaves Walmart about a month of interest-free cash, which its treasury can use.</p>`],
      ['4. High or low working capital: two views',
        `<p>Slide 239 contrasts two views.</p>
        <ul><li>The <b>traditional view</b>: working capital is a good thing. It is a store of value and a sign of a healthy liquidity position.</li>
        <li>The <b>modern view</b>: working capital is a drag on financial performance. Money tied up in stock and unpaid customer bills earns nothing. The emphasis is on reducing current assets, so that current liabilities can be paid from the ongoing business. This needs active management of both assets and liabilities.</li></ul>`],
      ['5. The operating cycle and the cash conversion cycle',
        `<p>Follow one batch of goods through the firm (class notes). The firm buys raw material on day 0. The goods are made and sold on credit on day 60: this is the <b>inventory period</b>, or days inventory outstanding (DIO). The customer pays 40 days after the sale, on day 100: this is the <b>receivables period</b>, or days sales outstanding (DSO).</p>
        <div class="formula">Operating cycle (OC) = DIO + DSO = 60 + 40 = 100 days</div>
        <p>The firm does not pay for the raw material on day 0. Its supplier gives it credit, and it pays on day 20: this is the <b>payables period</b>, or days payables outstanding (DPO). So the firm's own money is tied up only from day 20 to day 100.</p>
        <div class="formula">Cash conversion cycle (CCC) = DIO + DSO − DPO = 60 + 40 − 20 = 80 days</div>
        <p>A shorter CCC means less money tied up. A firm can shorten it by selling stock faster, collecting from customers faster, or paying suppliers later. If the DPO is longer than the operating cycle, the CCC is <b>negative</b>: customers pay before suppliers are paid.</p>`],
      ['6. Computing the days from the accounts',
        `<p>Slides 241–243 give the formulas. Each balance is averaged over the year and compared with the flow it belongs to.</p>
        ${T(['Measure', 'Formula', 'Turnover'], [
          ['Days inventory outstanding', 'average inventory ÷ COGS per day', 'inventory turnover = 365 ÷ DIO'],
          ['Days sales outstanding', 'average receivables ÷ revenue per day', 'receivables turnover = 365 ÷ DSO'],
          ['Days payables outstanding', 'average payables ÷ purchases per day', 'payables turnover = 365 ÷ DPO']])}
        <p>Average = (beginning balance + ending balance) ÷ 2. COGS per day = COGS ÷ 365, and so on.</p>
        <div class="formula">Purchases = cost of goods sold + ending inventory − beginning inventory</div>
        <p>Why these pairs? Inventory is recorded at cost, so it is compared with the cost of goods sold. Receivables are what customers owe at selling prices, so they are compared with revenue. Payables are bills for purchases, so they are compared with purchases. If inventory rose during the year, the firm bought more than it used, and purchases are larger than COGS.</p>
        <p>A turnover says how many times a year the balance is used up and replaced. A DIO of 91.25 days is an inventory turnover of 365 ÷ 91.25 = 4 times a year.</p>`],
      ['7. Real examples: Amazon, Apple and Samsung',
        `<p><b>Amazon, 2012</b> (slide 244): inventory 28.9 days + receivables 10.6 days = about 40 days, then payables 54 days. CCC = 28.9 + 10.6 − 54 ≈ <b>−14 days</b>. Amazon receives its customers' cash about two weeks before it pays its suppliers. Its CCC was negative in every year from 2003 to 2012.</p>
        <p><b>Apple and Samsung, FY2015</b> (slides 245–246, a Forbes estimate):</p>
        ${T(['', 'Apple', 'Samsung'], [['Days sales outstanding', '26.8', '45.4'], ['Days inventory outstanding', '5.8', '53.4'], ['Days payables outstanding', '85.6', '20.8'], ['<b>Cash conversion cycle</b>', '<b>−53.0</b>', '<b>77.9</b>']])}
        <p>Apple "practically ran its supply chain with credit extended by its vendors". Slides 247–249 give three reasons.</p>
        <ul><li><b>Apple gets paid earlier.</b> It has a large retail business, paid in cash or by card. Samsung sells mostly through distributors, and its components business sells to other electronics firms, which expect credit.</li>
        <li><b>Apple turns over its inventory quickly.</b> It plans demand well, uses contract manufacturers and sells a small range of products. Samsung has large factories and a very wide range of products and components.</li>
        <li><b>Apple gets better terms from its suppliers.</b> It buys in huge volumes, its products use similar components, and its product lives are long, so vendors value its business. Samsung buys smaller volumes from each vendor and makes many of its own components.</li></ul>
        <p>On the slide, payables are divided by COGS, because the purchases figure is not given. That is a common shortcut when purchases are not known.</p>`],
      ['8. Trade credit terms',
        `<p>Suppliers write their credit terms in a short code (slide 251). Suppose a customer buys goods worth ₹100 today (t=0).</p>
        <ul><li><b>Net 45</b>: no discount. The customer pays ₹100 on day 45. Similarly, "net 75" means ₹100 on day 75 and "net 10" means ₹100 on day 10.</li>
        <li><b>2/20 net 60</b>: a 2% discount if the customer pays by day 20; otherwise the full amount by day 60. The customer pays ₹98 on day 20 <i>or</i> ₹100 on day 60.</li>
        <li><b>3/10 net 20</b>: a 3% discount if the customer pays by day 10; otherwise the full amount by day 20. ₹97 on day 10 <i>or</i> ₹100 on day 20.</li></ul>`],
      ['9. What it costs to skip the discount',
        `<p>A customer who skips the discount on "2/20 net 60" keeps ₹98 for 40 more days and then pays ₹100. That is a loan of ₹98 from the supplier for 40 days, with ₹2 of interest.</p>
        <div class="formula">Rate for 40 days = 2 ÷ 98 = 2.041%<br>Effective annual cost = (1.02041)<sup>365/40</sup> − 1 = <b>20.24%</b></div>
        <p>This uses only the time-value tools from earlier in the course: a rate for one period, compounded over the number of periods in a year (365 ÷ 40 = 9.125). Two details matter:</p>
        <ul><li>the interest is 2 on the 98 actually borrowed, not 2 on 100;</li>
        <li>the period is the extra time bought, 60 − 20 = 40 days, not the full 60 days.</li></ul>
        <p><b>The decision.</b> If the customer can borrow from its bank for less than 20.24% a year, it should borrow on day 20 and take the discount. Skipping the discount is a dear loan. Short discount windows imply very high rates: on "3/10 net 20", 3 ÷ 97 for 10 days is about 204% a year.</p>
        <p>This also shows why a shorter cash conversion cycle is not always better. Paying on day 60 instead of day 20 raises the DPO by 40 days and shortens the CCC. But here that credit costs 20% a year.</p>`]
    ]
  };

  N.wc = {
    title: 'Notes: working capital on the balance sheet',
    sections: [
      ['What the simulation shows',
        `<p>Each current asset and current liability is a separate number. Working capital is the difference between the two totals. The bars show the composition of each side.</p>
        <ul><li><b>Slide 235 company</b>: working capital of $42.5 million. Most of it is receivables (27.5) and inventory (15.0), money tied up in customers' unpaid bills and in stock.</li>
        <li><b>A supermarket chain on supplier credit</b>: shoppers pay at the till, so receivables are almost zero. Stock sells fast, and suppliers wait to be paid. Current liabilities exceed current assets, so working capital is negative. This is the Walmart pattern.</li>
        <li><b>A firm holding a lot of cash</b>: large positive working capital. It is very liquid, but much of its capital sits in cash and short-term investments.</li></ul>`],
      ['Reading the sign correctly',
        `<p>The sign alone does not say whether a firm is healthy. Negative working capital is a warning sign for a firm that cannot pay its bills, but a strength for a firm that sells for cash and gets long credit from suppliers. Positive working capital is safe, but money tied up in slow stock or slow-paying customers has a cost. The cash conversion cycle (next tab) explains where the working capital comes from.</p>
        <p>One detail on slide 235: its liabilities and equity add up to 115.2 million, not the 125 million of total assets. If the other figures are right, owners' equity is 66.0 million, not the 56.2 printed. The working capital does not depend on it.</p>`]
    ]
  };

  N.cycle = {
    title: 'Notes: the operating and cash conversion cycles',
    sections: [
      ['Reading the timeline',
        `<p>The top braces are the operating cycle: DIO (from buying raw material to the sale) and then DSO (from the sale to the customer's payment). The bottom brace is the DPO, from buying to paying the supplier. The shaded band between "pay supplier" and "customer pays" is the cash conversion cycle.</p>
        <ul><li>If the supplier is paid <b>before</b> the customer pays, the band is red: the firm's own money funds the business for that many days.</li>
        <li>If the supplier is paid <b>after</b> the customer pays, the band is green and the CCC is negative: the firm holds its customers' cash before it pays for the goods.</li></ul>`],
      ['The class examples',
        `${T(['Example', 'DIO', 'DSO', 'DPO', 'OC', 'CCC'], [['Class notes', '60', '40', '20', '100', '80'], ['Amazon 2012', '28.9', '10.6', '54', '39.5', '−14.5 (slide: −14)'], ['Apple FY2015', '5.8', '26.8', '85.6', '32.6', '−53.0'], ['Samsung FY2015', '53.4', '45.4', '20.8', '98.8', '77.9 (rounded inputs give 78.0)']])}
        <p>The turnovers are 365 ÷ days. Apple's inventory turnover is 365 ÷ 5.8 ≈ 63 times a year; Samsung's is 365 ÷ 53.4 ≈ 7.</p>`],
      ['Using the calculator',
        `<p>Enter revenue, COGS and the start and end balances of inventory, receivables and payables. The table shows every step, in the order of the slides: averages, DIO, DSO, purchases, DPO, the operating cycle, the CCC and the turnovers.</p>
        <p>The switch for payables lets you compare the class formula (purchases) with the shortcut used on the Apple–Samsung slide (COGS). The two agree only when inventory does not change during the year.</p>
        <p>Common slips: using year-end balances instead of averages; dividing inventory by revenue; dividing payables by COGS when purchases can be computed; adding the DPO instead of subtracting it.</p>`]
    ]
  };

  N.credit = {
    title: 'Notes: trade credit terms',
    sections: [
      ['Reading the terms',
        `<p>"<b>d/t net n</b>" means: a discount of d% if the customer pays within t days, otherwise the full bill by day n. "<b>net n</b>" alone means no discount and the full bill by day n. With no discount, there is no reason to pay before day n.</p>`],
      ['The cost of skipping a discount, step by step',
        `<ol><li>Amount paid early = bill × (1 − d).</li>
        <li>Extra time bought by waiting = n − t days.</li>
        <li>Rate for that period = d ÷ (1 − d). The interest is the discount, and the amount borrowed is what would have been paid early.</li>
        <li>Effective annual cost = (1 + rate)<sup>365/(n − t)</sup> − 1.</li></ol>
        ${T(['Terms', 'Rate for the period', 'Effective annual cost'], [['2/20 net 60', '2.041% for 40 days', '20.24%'], ['3/10 net 20', '3.093% for 10 days', '203.97%'], ['1/10 net 30', '1.010% for 20 days', '20.13%']])}
        <p>The chart shows that the cost falls as the due date moves later: the same discount buys more days of credit.</p>
        <p>Multiplying the period rate by 365 ÷ (n − t) instead of compounding gives a lower figure (18.62% for 2/20 net 60). It ignores the interest on interest over the periods in a year, so it understates the cost.</p>`],
      ['Decision rule',
        `<p>Compare the cost of skipping the discount with what the firm pays to borrow. If the bank is cheaper, take the discount, borrowing if necessary. If the bank is dearer, skip the discount and pay on the due date. The bank rate on the slider is an assumption for illustration: it varies with the firm and the bank.</p>`]
    ]
  };

  N.real = {
    title: 'Notes: real-world applications',
    sections: [
      ['How to read the Indian examples',
        `<p>The seven companies show the three patterns from class.</p>
        <ul><li><b>Negative cycle</b>, as for Amazon and Apple: Maruti Suzuki, Hero MotoCorp and Hindustan Unilever. Stock moves fast, dealers pay quickly, and suppliers give long credit.</li>
        <li><b>Cash sales</b>: DMart and Trent sell in their own stores, so receivables are almost zero. DMart chooses to pay its suppliers quickly, which keeps its cycle positive.</li>
        <li><b>Long cycle</b>: Titan must hold a large stock of jewellery, and Asian Paints gives credit to its dealers and stocks a very wide range of products.</li></ul>
        <p>Click a company to see each step of its calculation, with the same formulas as in the calculator.</p>`],
      ['Why our figures may differ from websites',
        `<p>Financial websites often report "debtor days" or "inventory days" with year-end balances, or divide every item by revenue. We use the class method: averages of the two year-ends, COGS for inventory, revenue for receivables and purchases for payables. Indian companies also do not report a single COGS line; we use the cost of materials plus purchases of goods for resale plus the change in inventories. That leaves out factory wages and overheads, so our DIO is a little longer than a full COGS would give.</p>`],
      ['Staged drug development',
        `<p>A new medicine is tested in three phases of clinical trials, then reviewed by a regulator. Each stage is paid for only if the previous one succeeded. This is the class oil well with more branches: the firm spends a little, learns, and spends more only after good news.</p>
        <div class="formula">Expected PV of a stage's cost = chance of reaching the stage × cost ÷ (1 + r)<sup>start year</sup><br>Expected NPV = chance of approval × value at approval ÷ (1 + r)<sup>approval year</sup> − sum of the expected PVs of the costs</div>
        <p>The second box shows the NPV if every stage had to be paid for whatever happens. It is much lower, because the firm would pay for Phase II and III trials of drugs that had already failed. Staging is what makes drug development worth doing.</p>`]
    ]
  };

  N.uncertainty = {
    title: 'Notes: NPV under uncertainty',
    sections: [
      ['How to read the simulation',
        `<p>The tree has two stages. Today the firm makes a first, small investment (a test well, a test launch in one city). By the end of year 1 it learns whether the news is good. If it is, it makes the big investment, which then pays a cash flow every year for ever from year 2. If not, it stops and spends nothing more.</p>
        <div class="formula">Value at year 1 if the news is good = −(big investment) + cash flow ÷ r<br>NPV today = −(first investment) + p × (value at year 1) ÷ (1 + r)</div>
        <p>The chart shows the NPV for every probability from 0% to 100%. Where the line crosses zero is the <b>break-even probability</b>: the lowest chance of good news at which the first investment is worth making.</p>`],
      ['Why investing in stages adds value',
        `<p>If the firm had to commit the big investment today, it would spend it in the bad case too. Staging lets it spend the big amount only after good news. In the bad branch the loss is limited to the first, small investment. That is why oil companies drill a test well, drug makers run trials in stages, and chains open one outlet before twenty. Case 5 in Concept application practice adds a third result and a second choice: after a small find, the firm can sell the rights instead of developing the field.</p>`]
    ]
  };

  window.S17_NOTES = N;
})();
