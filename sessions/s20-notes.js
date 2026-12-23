/* Session 20: detailed self-study notes for every tab. Only what the class notes and the class sheet cover. */
(function () {
  'use strict';
  const N = {};
  const T = (head, rows) => '<div class="tblwrap"><table class="tbl"><tr>' + head.map(x => `<th>${x}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map((c, i) => `<td${i === 0 ? ' style="text-align:left"' : ''}>${c}</td>`).join('') + '</tr>').join('') + '</table></div>';

  N.start = { title: 'Session 20 notes: the financing decision', sections: [
    ['1. Two separate decisions',
      `<p>A firm first makes the <b>investment decision</b>. It accepts a project if NPV is positive. Only then does it make the <b>financing decision</b>. It asks where the money will come from: equity, debt, or a mix of the two.</p>
      <p>In the class case the project has already been accepted. The only question left is how to raise the ₹200 million it needs.</p>`],
    ['2. The XYZ Ltd case: the facts',
      T(['Item', 'Figure'], [['Money needed', '₹200 million'], ['EBIT with the project', '₹125 million a year (the project adds ₹40 million a year for 10 years)'], ['Current equity (book value)', '₹639.6 million'], ['Existing shares', '1.8 million'], ['Issue price of new shares', '₹100'], ['Interest rate on new debt', '10% before tax'], ['Tax rate', '30%'], ['Sales with the project', '₹4,032.3 million'], ['Operating costs', '55% fixed, 45% variable']])],
    ['3. What shareholders care about',
      `<p>EBIT belongs to both lenders and shareholders. Profit after tax (PAT) belongs to shareholders only. Shareholders want a high EPS and a high ROE. They also want EPS and ROE to be steady.</p>
      <p>Managers should not simply maximise PAT. New shares also change the picture. Suppose PAT rises from 100 to 150 but the number of shares rises from 10 to 20. PAT is higher, but EPS falls from 10 to 7.5. Each share now earns less.</p>
      <p>EPS matters because investors value shares through it: price = P/E × EPS. Private businesses are also valued at a multiple of earnings. A small, stable business may sell for about 3 to 5 times its earnings. A business with strong growth, high margins and a clear competitive advantage may sell for about 10 times.</p>`],
    ['4. The main result',
      `${T(['XYZ Ltd', '100% equity', '50:50', '100% debt'], [['EPS (₹)', '23.03', '28.75', '40.83'], ['ROI', '14.89%', '14.89%', '14.89%'], ['ROE', '10.42%', '10.88%', '11.49%'], ['%ΔEPS if EBIT falls by 80%', '−80.0%', '−87.0%', '−95.2%']])}
      <p>Debt gives the highest EPS and the highest ROE. It also makes them less steady. This is the central trade-off of the session.</p>`],
    ['5. Two sources of risk',
      `<ul><li><b>Operating risk</b> comes from fixed operating costs. It is measured by the <b>degree of operating leverage (DOL)</b>.</li><li><b>Financing risk</b> comes from debt. It is measured by the <b>degree of financial leverage (DFL)</b>.</li><li>The two multiply: <b>DTL = DOL × DFL</b>.</li></ul>`],
    ['6. Formula sheet',
      `<p class="formula">EPS = (EBIT − I)(1 − t) ÷ n<br>ROI = EBIT ÷ book value of (E + D)<br>ROE = PAT ÷ book value of E</p>
      <p class="formula">DFL = %ΔEPS ÷ %ΔEBIT<br>= EBIT ÷ (EBIT − I)</p><p class="formula">DOL = %ΔEBIT ÷ %ΔSales<br>= Contribution ÷ EBIT<br>= 1 + F ÷ EBIT</p><p class="formula">DTL = %ΔEPS ÷ %ΔSales<br>= DOL × DFL</p>
      <p class="formula">(EBIT* − I₁)(1 − t) ÷ n₁<br>= (EBIT* − I₂)(1 − t) ÷ n₂</p><p class="formula">ROE = [ROI + (ROI − r) × D/E] × (1 − t)</p>
      <p>EBIT* is the EBIT at the point of indifference. I = interest, t = tax rate, n = number of shares, F = fixed operating costs, r = interest rate on debt.</p>`],
    ['7. What the analysis does not decide',
      `<p>There is no fixed level at which DTL becomes too high. Compare it with other firms in the same industry. The right level also depends on how much risk the shareholders accept. Debt brings other effects too, such as the risk of bankruptcy. New equity brings dilution: the existing owners hold a smaller share of the firm.</p>`]] };

  N.plans = { title: 'Notes: EPS, ROI and ROE under each plan', sections: [
    ['1. The class sheet, line by line',
      T(['₹ million', '100% equity', '50:50', '100% debt'], [['New debt', '0', '100', '200'], ['Book equity', '839.6', '739.6', '639.6'], ['EBIT', '125', '125', '125'], ['Interest at 10%', '0', '10', '20'], ['Profit before tax', '125', '115', '105'], ['Tax at 30%', '37.5', '34.5', '31.5'], ['PAT', '87.5', '80.5', '73.5'], ['Shares (million)', '3.8', '2.8', '1.8'], ['EPS (₹)', '23.03', '28.75', '40.83'], ['ROI', '14.89%', '14.89%', '14.89%'], ['ROE', '10.42%', '10.88%', '11.49%']])],
    ['2. Why PAT falls but EPS rises',
      `<p>With debt, interest lowers PAT from 87.5 to 73.5. But no new shares are issued. PAT is divided among 1.8 million shares instead of 3.8 million. The fall in the number of shares is much larger than the fall in PAT, so EPS rises.</p>`],
    ['3. Why ROI does not change',
      `<p>ROI = EBIT ÷ (equity + debt) = 125 ÷ 839.6 = 14.89%. Neither EBIT nor the total money invested depends on who supplied the money. ROI measures the business. ROE measures what is left for shareholders.</p>`],
    ['4. The effect of a change in EBIT',
      T(['EBIT', 'EPS, equity', 'EPS, debt', 'ROE, equity', 'ROE, debt'], [['25 (−80%)', '4.61', '1.94', '2.08%', '0.55%'], ['125', '23.03', '40.83', '10.42%', '11.49%'], ['225 (+80%)', '41.45', '79.72', '18.76%', '22.44%']]) + `<p>EBIT is not certain. If it falls by 80%, EPS falls by 80% with equity and by 95.2% with debt. In that weak year the equity plan gives the higher EPS and the higher ROE.</p>`]] };

  N.indiff = { title: 'Notes: point of indifference and DFL', sections: [
    ['1. The point of indifference',
      `<p>This is the EBIT at which two plans give the same EPS. For XYZ Ltd the tax rate is the same on both sides, so it cancels:</p>
      <p class="formula">(EBIT* − 20) ÷ 1.8 = EBIT* ÷ 3.8<br>3.8 × EBIT* − 76 = 1.8 × EBIT*<br>EBIT* = 76 ÷ 2 = 38</p>
      <p>EPS* = 38 × 0.7 ÷ 3.8 = ₹7. If EBIT is above 38, debt gives the higher EPS. If EBIT is below 38, equity does. Expected EBIT is 125, far above 38.</p>`],
    ['2. Reading the chart',
      `<p>The debt line starts below zero, because interest of 20 must be paid even when EBIT is zero. It reaches zero at EBIT = 20. It is also steeper, because each extra rupee of profit is shared among fewer shares. The two lines cross at the point of indifference.</p>`],
    ['3. DFL: definition and derivation',
      `<p>DFL shows how strongly EPS reacts to a change in EBIT.</p>
      <p class="formula">DFL = %ΔEPS ÷ %ΔEBIT</p>
      <ul><li>The number of shares does not change, so %ΔEPS = %ΔPAT.</li><li>The tax rate does not change, so %ΔPAT = %ΔPBT.</li><li>Interest does not change, so ΔPBT = ΔEBIT (in rupees).</li></ul>
      <p class="formula">DFL = (ΔEBIT ÷ PBT) ÷ (ΔEBIT ÷ EBIT)<br>= EBIT ÷ PBT<br>= EBIT ÷ (EBIT − I)</p>
      <p>For XYZ Ltd with debt: 125 ÷ 105 = 1.19. A 10% change in EBIT changes EPS by 11.9%. With no debt DFL = 1.</p>`],
    ['4. What makes DFL larger',
      `<ul><li><b>More interest.</b> With EBIT fixed, higher interest raises DFL.</li><li><b>Lower EBIT.</b> With interest fixed at 1, DFL is 5 ÷ 4 = 1.25 when EBIT is 5. It is 4 ÷ 3 = 1.33 when EBIT is 4.</li></ul><p>So the same debt becomes more risky when business is weak.</p>`]] };

  N.leverage = { title: 'Notes: operating leverage, total leverage and cyclicality', sections: [
    ['1. DOL: definition and derivation',
      `<p>DOL shows how strongly EBIT reacts to a change in sales. Assume the price stays the same and only the quantity Q changes. P is the price and V is the variable cost of one unit. Fixed costs do not change.</p>
      <p class="formula">EBIT = Q(P − V) − F<br>ΔEBIT = ΔQ(P − V)<br>%ΔSales = ΔQ ÷ Q</p>
      <p class="formula">DOL = Q(P − V) ÷ EBIT<br>= Contribution ÷ EBIT<br>= 1 + F ÷ EBIT</p>
      <p>Contribution = sales − variable costs. With no fixed costs DOL = 1.</p>`],
    ['2. XYZ Ltd: DOL and DTL',
      T(['₹ million', 'Working', 'Figure'], [['Operating costs', '4,032.3 − 125', '3,907.3'], ['Fixed costs', '55% × 3,907.3', '2,149.0'], ['Variable costs', '45% × 3,907.3', '1,758.3'], ['Contribution', '4,032.3 − 1,758.3', '2,274.0'], ['DOL', '2,274.0 ÷ 125', '18.19'], ['DFL (debt plan)', '125 ÷ 105', '1.19'], ['DTL', '2,274.0 ÷ 105', '21.66']]) +
      `<p>The class notes multiply the rounded figures, 18.19 × 1.19, and get 21.65. A 1% change in sales changes EPS by about 21.7%. If sales fall by about 4.6%, EPS becomes zero (100 ÷ 21.66).</p>`],
    ['3. Leverage multiplies',
      `<p>Sales change EBIT through DOL. EBIT then changes EPS through DFL. So the two are multiplied, not added. If DFL were 2, DTL would be 18.19 × 2 = 36.4. A firm that already has a high DOL should be careful with debt.</p>`],
    ['4. Why some firms have high fixed costs',
      `<p>They own large plants and machines. It is costly and slow to change the size of the plant. Costs such as utilities, leases, insurance, rent, property taxes, wages and salaries must be paid even when sales fall.</p>`],
    ['5. Cyclicality and seasonality of sales',
      `<p>Leverage is dangerous only if sales actually change. So look at the history of sales and at the type of product.</p>
      <ul><li><b>Non-cyclical</b> (needed in all years): everyday consumer goods, utilities, healthcare, alcohol and tobacco, basic footwear and clothes.</li><li><b>Cyclical</b> (easy to postpone): cars, construction, luxury goods, travel and tourism, consumer durables, capital equipment.</li></ul>
      <p><b>Seasonality is different.</b> Seasonal sales move up and down within a year in a pattern that repeats. Cyclical sales move over several years with the economy, and the timing is hard to predict.</p>`]] };

  N.roe = { title: 'Notes: ROI, ROE and the interest rate', sections: [
    ['1. Deriving the formula',
      `<p class="formula">PAT = (EBIT − r × D)(1 − t)<br>EBIT = ROI × (E + D)</p>
      <p>Put the second line into the first and divide by E:</p>
      <p class="formula">ROE = [ROI × (1 + D/E) − r × D/E]<br>× (1 − t)<br>ROE = [ROI + (ROI − r) × D/E] × (1 − t)</p>`],
    ['2. Reading the formula',
      `<ul><li><b>No debt:</b> ROE = ROI × (1 − t).</li><li><b>ROI above r:</b> each borrowed rupee earns more than it costs. The extra goes to shareholders. Debt raises ROE.</li><li><b>ROI below r:</b> each borrowed rupee earns less than it costs. Shareholders pay the difference. Debt lowers ROE.</li><li><b>ROI equal to r:</b> debt does not change ROE.</li></ul>`],
    ['3. XYZ Ltd',
      `<p>With debt: D/E = 200 ÷ 639.6 = 0.3127.</p><p class="formula">ROE = [14.89% + (14.89% − 10%) × 0.3127] × 0.7<br>= 11.49%</p><p>With equity: ROE = 14.89% × 0.7 = 10.42%. ROI is above 10%, so debt raises ROE.</p>`],
    ['4. EPS and ROE do not always switch at the same EBIT',
      `<p>EPS = ROE × book value per share. EPS and ROE lead to the same choice when book value per share is the same under both plans.</p>
      <p>For XYZ Ltd it is not the same. Book value per share is now 639.6 ÷ 1.8 = ₹355, but new shares are sold at ₹100. The equity plan lowers book value per share to 839.6 ÷ 3.8 = ₹221. So the equity plan reduces EPS more than it reduces ROE. The two plans give the same EPS at EBIT = 38. They give the same ROE at ROI = 10%, which is EBIT = 10% × 839.6 = 84. At the expected EBIT of 125 both measures favour debt.</p>`]] };

  N.real = { title: 'Notes: reading leverage in real companies', sections: [
    ['1. What the figures show',
      `<ul><li><b>Steady sales allow more debt.</b> NTPC borrows heavily. Its sales fell only once in the years shown, by 0.4%.</li><li><b>Cyclical firms can choose low debt.</b> Maruti's sales move with the economy, and it keeps its DFL close to 1.</li><li><b>Fixed costs make profit move more than sales.</b> Indian Hotels in FY21 is the clearest example.</li></ul>`],
    ['2. Compare within an industry',
      `<p>There is no fixed limit for leverage. A DFL of 1.5 may be normal for a power company and high for a biscuit maker. Compare a firm with others in the same industry. Then ask how much risk its shareholders accept.</p>`],
    ['3. The limits of DFL',
      `<p>DFL uses one year's EBIT and interest. It changes every year. When EBIT is less than interest, the formula has no useful meaning. DFL also does not show the cost of bankruptcy or the effect of dilution.</p>`]] };

  window.S20_NOTES = N;
})();
