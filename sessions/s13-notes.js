/* Session 13: detailed self-study notes for every tab. Students use the lab on their own,
   so every point is explained in full. Only what the session teaches. */
(function () {
  'use strict';
  const N = {};

  N.start = {
    title: 'Session 13 notes: changing payouts, PVGO and relative valuation',
    sections: [
      ['1. Growth comes from what is kept back, one year later',
        `<p>From Session 12: a company that raises no new capital grows its earnings only by keeping back part of them and reinvesting at its ROE.</p>
        <div class="formula">g<sub>t</sub> = retention ratio<sub>t−1</sub> × ROE<sub>t</sub>, where retention ratio = 1 − payout ratio</div>
        <p>This is the growth rate of <b>EPS</b>. Notice the timing: the money kept back in year t − 1 is added to book equity, and it earns the ROE in year t. So if the payout ratio changes in year 6, <b>EPS growth changes only from year 7</b>. Year 6 EPS still grows at the old rate, because it is earned on the equity built up with year 5's high retention.</p>
        <p>Dividends are different: DPS = payout ratio × EPS, so the <b>dividend jumps in the very year the payout changes</b>. In the years when the payout is constant, dividends grow at the same rate as EPS.</p>`],
      ['2. The class example: the payout rises from 40% to 80%',
        `<p>EPS next year is ₹10. The payout ratio is 40% for years 1–5 and 80% from year 6 onward. ROE is 15% and r = 11%.</p>
        <ul><li>High growth: retention 60% × ROE 15% = <b>9%</b>. This is the EPS growth for years 2 to 6 (year 6 still grows on year 5's 60% retention).</li>
        <li>Stable growth: retention 20% × ROE 15% = <b>3%</b>, from year 7 onward.</li></ul>
        <div class="tblwrap"><table class="tbl"><tr><th>Year</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
        <tr><td>EPS growth</td><td>–</td><td>9%</td><td>9%</td><td>9%</td><td>9%</td><td>9%</td><td>3%</td></tr>
        <tr><td>EPS (₹)</td><td>10.00</td><td>10.90</td><td>11.88</td><td>12.95</td><td>14.12</td><td>15.39</td><td>15.85</td></tr>
        <tr><td>Payout</td><td>40%</td><td>40%</td><td>40%</td><td>40%</td><td>40%</td><td>80%</td><td>80%</td></tr>
        <tr><td>DPS (₹)</td><td>4.00</td><td>4.36</td><td>4.75</td><td>5.18</td><td>5.65</td><td>12.31</td><td>12.68</td></tr></table></div>
        <p>From year 6, dividends grow at 3% forever, so the terminal value sits at year 5: P<sub>5</sub> = D<sub>6</sub> ÷ (r − g) = 12.31 ÷ (0.11 − 0.03) = ₹153.86.</p>
        <div class="formula">V<sub>0</sub> = PV(D<sub>1</sub> to D<sub>5</sub>) + P<sub>5</sub> ÷ 1.11<sup>5</sup> = 17.38 + 91.31 = <b>₹108.69</b></div>
        <p>Assets in place: EPS<sub>0</sub> = 10 ÷ 1.09 = ₹9.174, so EPS<sub>0</sub> ÷ r = 9.174 ÷ 0.11 = <b>₹83.40</b>. PVGO = 108.69 − 83.40 = <b>₹25.29</b>.</p>
        <p>Open the <b>Payout switch &amp; PVGO</b> tab and press "Class example" to see every number above.</p>`],
      ['3. What if the company paid out 80% from today?',
        `<p>Same company, but it moves to the stable payout of 80% (retention 20%) at once, so it grows at 3% from today.</p>
        <div class="formula">V<sub>0</sub> = EPS<sub>0</sub> × (1 + g) × payout ÷ (r − g) = 9.174 × 1.03 × 0.80 ÷ (0.11 − 0.03) = <b>₹94.50</b></div>
        <p>Assets in place are unchanged at ₹83.40, so PVGO = 94.50 − 83.40 = <b>₹11.09</b>.</p>
        <div class="callout"><b>Why is keeping back 60% for five years worth more (₹108.69 against ₹94.50)?</b> Because every rupee kept back earns the ROE of 15%, while shareholders only require r = 11%. Reinvesting at more than r creates value, so more retention means more PVGO. If the ROE were below r, the opposite would be true: keeping back more would <b>destroy</b> value, and paying it out would be better. Try it in the simulator with "ROE below r".</div>`],
      ['4. Value = assets in place + PVGO: four kinds of company',
        `<div class="formula">Value of a share = EPS<sub>0</sub> ÷ r (assets in place) + PVGO (present value of growth opportunities)</div>
        <p>Assets in place is what the share would be worth if the company simply kept earning today's EPS forever. PVGO is the extra value (or loss) from the investments it will make in the future. The class compared four companies, each worth ₹100:</p>
        <div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">Company</th><th>Assets in place</th><th>PVGO</th><th style="text-align:left">What it means</th></tr>
        <tr><td style="text-align:left">Mature company</td><td>₹80</td><td>₹20</td><td style="text-align:left">Most of the value comes from today's business.</td></tr>
        <tr><td style="text-align:left">Young high-growth company</td><td>₹15</td><td>₹85</td><td style="text-align:left">Small profits today; most of the price is paying for growth.</td></tr>
        <tr><td style="text-align:left">Start-up that is losing money</td><td>−₹20</td><td>₹120</td><td style="text-align:left">Today's EPS is negative, so assets in place are negative; the whole value is the future.</td></tr>
        <tr><td style="text-align:left">Declining company (for example fossil fuels)</td><td>₹120</td><td>−₹20</td><td style="text-align:left">The market expects earnings to shrink, so value is below EPS<sub>0</sub> ÷ r.</td></tr></table></div>
        <div class="callout"><b>A real declining company: Exxon Mobil.</b> In 2013 Exxon was the most valuable company in the United States. By September 2020 it had lost about 60% of its value (market capitalisation about $160 billion). Analysts expected a loss of more than $1 billion in 2020, against a profit of $46 billion in 2008 (<i>The Wall Street Journal</i>, 13 Sept 2020, shown in class). Investors were pricing in falling oil and gas earnings: negative PVGO.</div>`],
      ['5. Relative valuation: value a company from similar companies',
        `<p>The dividend models value a share from its own cash flows. <b>Relative valuation</b> asks instead: what are investors paying for similar companies? It has four steps.</p>
        <ol><li><b>Pick comparable firms</b> with operations similar to the target firm (the one you want to value).</li>
        <li><b>Pick a fundamental (F)</b> that drives value: earnings, sales, book value.</li>
        <li><b>Standardise prices as multiples</b>: compute P ÷ F for every comparable firm.
          <ul><li>Price ÷ earnings (P/E) = price per share ÷ EPS</li>
          <li>Price ÷ sales (P/S) = price per share ÷ sales per share</li>
          <li>Price ÷ book value (P/B) = price per share ÷ book value per share</li></ul></li>
        <li><b>Apply the average (or median) multiple</b> of the comparables to the target's own fundamental.</li></ol>
        <div class="formula">P<sub>target</sub> = (P/E)<sub>average or median of comparables</sub> × EPS<sub>target</sub></div>
        <p>The <b>median</b> is the middle value once the multiples are sorted. It is not pulled up or down by one unusual firm, so it is often the safer choice when one comparable's earnings are temporarily very low or very high (see Case 1 in Concept application practice).</p>`],
      ['6. Trailing and forward P/E',
        `<ul><li><b>P/E (trailing)</b> = P<sub>0</sub> ÷ EPS<sub>0</sub>: today's price over the earnings of the year just ended.</li>
        <li><b>Forward P/E</b> = P<sub>0</sub> ÷ EPS<sub>1</sub>: today's price over next year's expected earnings.</li></ul>
        <p>Because EPS<sub>1</sub> = EPS<sub>0</sub> × (1 + g), the forward P/E is lower than the trailing P/E for a growing company. Always compare like with like: trailing with trailing, forward with forward. The real-company data in this lab use trailing EPS (the last twelve months), so their P/Es are trailing P/Es.</p>`],
      ['7. Why "P/E above the market\'s = expensive" fails',
        `<p>In class: the market (Nifty) P/E was 22.8. If a firm's EPS is ₹10, the market multiple says it is worth 22.8 × 10 = ₹228. If it trades at ₹300 (a P/E of 30), it looks overvalued.</p>
        <p>But P/Es differ a lot across industries: FMCG companies trade at higher P/Es than technology companies, and technology companies at higher P/Es than banks. A P/E of 30 is low for FMCG and very high for a bank. So:</p>
        <ul><li>Compare a company with others in <b>its own industry</b>, not with the whole market.</li>
        <li>Even within one industry, companies differ in growth, risk and ROE. A higher multiple may simply reflect better fundamentals.</li></ul>
        <p>On 30 Nov 2026 the Nifty 50 traded at a P/E of 21.3, Nifty FMCG at 34.85, Nifty IT at 20.41 and Nifty Bank at 14.32 (NSE). The <b>Relative valuation lab</b> tab has the details.</p>`],
      ['8. The justified P/E: what drives a P/E',
        `<p>Every multiple hides assumptions about growth, risk and cash flows. To see them, start from the stable growth model and divide both sides by EPS<sub>0</sub>:</p>
        <div class="formula">P<sub>0</sub> = DPS<sub>1</sub> ÷ (r − g) = EPS<sub>0</sub> × payout × (1 + g) ÷ (r − g)<br>⇒ Justified P/E = P<sub>0</sub> ÷ EPS<sub>0</sub> = payout × (1 + g) ÷ (r − g)<br>Justified forward P/E = P<sub>0</sub> ÷ EPS<sub>1</sub> = payout ÷ (r − g)</div>
        <p>The three drivers of P/E:</p>
        <ol><li><b>Growth (g)</b>: higher expected growth in EPS → higher P/E.</li>
        <li><b>Risk (r)</b>: a riskier equity has a higher cost of equity → lower P/E.</li>
        <li><b>Efficiency (payout for a given growth)</b>: a firm that needs to reinvest less to get the same growth can pay out more. Since g = retention × ROE, a higher ROE means a higher payout for the same g → higher P/E.</li></ol>
        <p>"Should a company growing at 8% have a higher P/E than a similar one growing at 4%?" Yes, and the formula tells you <b>how much</b> higher.</p>`],
      ['9. Two class examples of the justified P/E',
        `<p><b>Example 1 (slide 197).</b> Price ₹56.94, EPS ₹1.837, DPS ₹0.575, growth 8.18% forever, R<sub>f</sub> 5.34%, market risk premium 5.32%, β 0.83.</p>
        <ul><li>r = 5.34% + 0.83 × 5.32% = 9.76%; payout = 0.575 ÷ 1.837 = 31.3%.</li>
        <li>Justified P/E = 0.313 × 1.0818 ÷ (0.0976 − 0.0818) = <b>21.4</b>.</li>
        <li>Actual P/E = 56.94 ÷ 1.837 = <b>31.0</b>. The market pays far more than the fundamentals justify, so the share looks <b>overvalued</b>.</li></ul>
        <p><b>Example 2 (slide 198).</b> A stable company pays out a quarter of its earnings. DPS<sub>0</sub> = ₹4 (so EPS<sub>0</sub> = ₹16), r = 15%, price ₹50.</p>
        <ul><li>If g = 8%: value = 4 × 1.08 ÷ (0.15 − 0.08) = ₹61.71 &gt; ₹50, so <b>buy</b>. Justified P/E = 0.25 × 1.08 ÷ 0.07 = 3.86.</li>
        <li>If g = 4%: value = 4 × 1.04 ÷ 0.11 = ₹37.82 &lt; ₹50, so <b>do not buy</b>. Justified P/E = 0.25 × 1.04 ÷ 0.11 = 2.36.</li>
        <li>Growth implied by the price: 50 = 4(1 + g) ÷ (0.15 − g) gives g = <b>6.48%</b>. The actual P/E is 50 ÷ 16 = 3.125, between the two justified P/Es.</li></ul>
        <p>Both examples are presets in the <b>Justified P/E &amp; drivers</b> tab.</p>`],
      ['10. The thumb rule: "a P/E above its 10-year average means expensive"',
        `<p>Not necessarily. A P/E can be higher today than its past average for good reasons:</p>
        <ul><li><b>Interest rates are lower</b> than in the past: a lower R<sub>f</sub> lowers r and raises the P/E, holding all else constant.</li>
        <li><b>Investors see the firm as less risky</b> and demand a lower risk premium: r falls, the P/E rises.</li>
        <li><b>Investors expect higher growth</b>, for example because of less competition or better technology.</li>
        <li><b>The firm invested heavily in the past</b> (equipment, working capital), so it can reinvest little for some years while still growing: it can pay out more, which raises the P/E.</li></ul>
        <p>Case 5 in Concept application practice works through this with numbers.</p>`],
      ['11. A P/E is a price for assets in place plus growth',
        `<p>Divide value = EPS<sub>0</sub> ÷ r + PVGO by EPS<sub>0</sub>:</p>
        <div class="formula">P/E = 1 ÷ r + PVGO ÷ EPS<sub>0</sub></div>
        <p>A company with no growth opportunities (PVGO = 0) has a P/E of just 1 ÷ r: about 8.3 when r = 12%. Every point of P/E above that is the market paying for growth. A P/E of 50 with r = 12% means about 83% of the price (1 − 8.3 ÷ 50) is PVGO.</p>`],
      ['12. Why real P/Es are higher than single-stage justified P/Es',
        `<p>The justified P/E formula assumes stable growth from today, and stable growth must stay below R<sub>f</sub> (about 7.3% in India). With such growth, the justified P/E of a typical Indian company comes out at about 8 to 15 (for example payout 70%, g 6.5%, r 12% gives 0.70 × 1.065 ÷ 0.055 = 13.6). Yet real P/Es of 40 to 60 are common among FMCG companies.</p>
        <p>The reason is that real companies are <b>not</b> in stable growth today. Investors expect many years of high growth first, and that value shows up as a large PVGO, which a single-stage formula cannot capture. That is why the lab does not compute a single-stage justified P/E for real companies: it would make almost every real share look overvalued. For real shares, use relative valuation (compare with peers), or a multi-stage model.</p>`]
    ]
  };

  N.payout = {
    title: 'Notes: reading the payout switch simulator',
    sections: [
      ['What the simulator does',
        `<p>You set next year's EPS, the ROE, the payout ratio for the first years, the year the payout changes, the new payout ratio and the cost of equity. The table builds EPS and DPS year by year:</p>
        <ul><li>EPS<sub>t</sub> = EPS<sub>t−1</sub> × (1 + retention<sub>t−1</sub> × ROE).</li>
        <li>DPS<sub>t</sub> = payout<sub>t</sub> × EPS<sub>t</sub>.</li>
        <li>Once the new payout applies, dividends grow at the stable rate (1 − new payout) × ROE, so the terminal value is placed one year <b>before</b> the first new-payout dividend.</li></ul>
        <p>EPS<sub>0</sub> (for assets in place) is EPS<sub>1</sub> ÷ (1 + growth), assuming last year's payout was the same as the first-stage payout.</p>`],
      ['How to read the result',
        `<ul><li>The highlighted row is the year the payout changes: the dividend jumps, but EPS still grows at the old rate that year.</li>
        <li>The bar splits the value into assets in place (EPS<sub>0</sub> ÷ r) and PVGO.</li>
        <li>The comparison box shows the value if the company switched to the new payout today. When ROE &gt; r, more years of low payout means more value; when ROE &lt; r, it means less.</li>
        <li>A warning appears if the stable growth rate is above R<sub>f</sub> (it must stay below the growth of the economy) or not below r (the model breaks).</li></ul>`]
    ]
  };

  N.multiples = {
    title: 'Notes: using the relative valuation lab',
    sections: [
      ['How to use it',
        `<ol><li>Pick a sector. The other companies in that sector become the comparables.</li>
        <li>Pick the target company and a multiple (P/E, P/B or P/S).</li>
        <li>Choose median or average. The lab multiplies that peer multiple by the target's own EPS, book value per share or sales per share.</li>
        <li>Compare the value from peers with the actual price, then read the note on why the target's multiple may differ.</li></ol>`],
      ['What it can and cannot tell you',
        `<ul><li>A price above the peer value means investors pay more for each rupee of the target's earnings than for its peers'. That may be justified by higher growth, lower risk or a higher ROE (the three drivers).</li>
        <li>Relative valuation says nothing about whether the whole sector is fairly priced. If every FMCG share is expensive, a "cheap" FMCG share can still be expensive.</li>
        <li>A multiple is only as good as the number underneath it. A one-time gain or loss in EPS makes the P/E misleading, which is why Hindustan Unilever is left out (see the data notes).</li></ul>`]
    ]
  };

  N.justified = {
    title: 'Notes: the justified P/E builder',
    sections: [
      ['The formulas used',
        `<div class="formula">r = R<sub>f</sub> + β × market risk premium<br>Justified P/E = payout × (1 + g) ÷ (r − g)<br>Justified forward P/E = payout ÷ (r − g)<br>Value = justified P/E × EPS<sub>0</sub></div>
        <p><b>Growth implied by the price.</b> Set the justified P/E equal to the actual P/E and solve for g:</p>
        <div class="formula">P/E × (r − g) = payout × (1 + g) ⇒ g = (P/E × r − payout) ÷ (P/E + payout)</div>
        <p>This is the stable growth rate the market price assumes. If it is above R<sub>f</sub>, the price can only be justified by a period of high growth first, which a single-stage formula cannot show.</p>`],
      ['Reading the charts',
        `<ul><li>The P/E-versus-growth chart holds the payout fixed and draws one line for each cost of equity. Higher growth raises the P/E (driver 1); a higher r lowers it (driver 2). The lines shoot up as g approaches r.</li>
        <li>The two-firm comparison holds growth and risk fixed and changes only the ROE. The firm with the higher ROE needs to keep back less to grow at the same rate, pays out more, and earns the higher P/E (driver 3).</li></ul>`]
    ]
  };

  N.cases = {
    title: 'Notes: how to approach these cases',
    sections: [
      ['A checklist',
        `<ol><li>Write down what is given: EPS or DPS, and for which year (0 or 1); payout; ROE; r or its CAPM inputs.</li>
        <li>For growth, use g = retention × ROE. Remember the one-year lag: a payout change in year k changes EPS growth from year k + 1.</li>
        <li>Place the terminal value one year before the first dividend that grows at the stable rate.</li>
        <li>For a justified P/E, check whether the question wants it on EPS<sub>0</sub> (trailing) or EPS<sub>1</sub> (forward).</li>
        <li>For relative valuation, apply the peer multiple to the <b>target's</b> fundamental, not the peers'.</li></ol>`],
      ['Common slips',
        `<ul><li>Using the payout ratio instead of the retention ratio in g = retention × ROE.</li>
        <li>Letting EPS growth change in the same year the payout changes.</li>
        <li>Using D<sub>0</sub> instead of D<sub>1</sub> in D<sub>1</sub> ÷ (r − g).</li>
        <li>Taking the average of multiples when one comparable is clearly unusual (the median is safer).</li>
        <li>Calling a share overvalued only because its P/E is above the market's, without looking at its industry and fundamentals.</li></ul>`]
    ]
  };

  window.S13_NOTES = N;
})();
