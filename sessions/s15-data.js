/* Session 15: real-world decisions. (1) Rooftop solar for an Udaipur home under PM Surya Ghar: payback, discounted payback,
   NPV and IRR. (2) Petrol or electric scooter: equivalent annual cost with unequal lives.
   Figures compiled from public sources on 8 Dec 2026; assumptions are flagged. Verify before any real use. */
(function () {
  'use strict';
  const { h, F, Fin, slider, seg, lineChart } = ICF;
  const P = (x, d = 2) => F.pct(x, d);
  const R = (x, d = 0) => (x < -1e-9 ? '−₹' : '₹') + F.big(Math.abs(x), d);
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const af = (n, r) => (1 - Math.pow(1 + r, -n)) / r;
  const npvOf = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
  function payback(cf, r) { let c = 0; for (let t = 0; t < cf.length; t++) { const d = cf[t] / Math.pow(1 + r, t); if (t > 0 && c < 0 && c + d >= 0) return t - 1 + (-c) / d; c += d; } return null; }
  const SRC = {
    nis: 'https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2026/Feb/1st/English/files/basic-html/page35.html',
    air: 'https://newsonair.gov.in/over-50-lakh-households-benefit-under-pm-surya-ghar-muft-bijli-yojana-pralhad-joshi/',
    bt: 'https://www.businesstoday.in/personal-finance/news/story/pm-surya-ghar-muft-bijli-yojana-how-it-works-who-can-apply-and-what-benefits-households-get-533959-2026-05-29',
    isma: 'https://www.saurenergy.com/solar/isma-pegs-indias-residential-rooftop-solar-potential-at-132-gw-12540406',
    pvgis: 'https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=24.585&lon=73.712&peakpower=1&loss=14&optimalangles=1&outputformat=json',
    tariff: 'https://www.pinkcitypost.com/rajasthan-electricity-rates-unchanged-for-2026-27-ev-charging-fixed-charge-abolished/',
    tariff2: 'https://www.devdiscourse.com/article/headlines/3860973-rajasthan-relief-no-electricity-tariff-hike-for-2026-27',
    warranty: 'https://www.energetica-india.net/news/mnre-mandates-10-year-product-and-25-year-performance-warranty-for-solar-modules',
    activa: 'https://www.bikewale.com/honda-bikes/activa-6g/price-in-udaipur/',
    iqube: 'https://www.bikewale.com/tvs-bikes/iqube/price-in-udaipur/',
    rizta: 'https://www.bikewale.com/ather-bikes/rizta/price-in-udaipur/',
    petrol: 'https://www.businesstoday.in/fuel-price/petrol-price-in-udaipur-today',
    edrive: 'https://www.autocarindia.com/industry-amp/pm-e-drive-subsidy-for-electric-two-wheelers-extended-to-march-2028-440459',
    gst: 'https://www.autocarindia.com/auto-features/how-much-more-affordable-will-sub-350cc-bikes-and-scooters-become-437032',
    tvs: 'https://www.tvsmotor.com/electric-vehicle/tvs-iqube',
    tvsfaq: 'https://www.tvsmotor.com/electric-vehicle/tvs-iqube/faq',
    rizta700: 'https://www.autocarindia.com/bike-long-termer-amp/ather-rizta-long-term-review-700km-report-433847',
    activaKm: 'https://www.autocarindia.com/bikes/honda-bikes/activa-6g/mileage'
  };

  window.S15_REAL = function (host) {
    host.append(h('div', { class: 'card' },
      h('div', { class: 'kicker' }, 'Real-world decisions · as of 8 Dec 2026'),
      h('h2', null, 'Two decisions Indian households and businesses are making right now'),
      h('p', { class: 'lede', html: 'Should a family in Udaipur put solar panels on its roof under the government\'s PM Surya Ghar scheme? That is a <b>payback, NPV and IRR</b> question. Should a delivery rider (or a family) buy a petrol scooter or an electric one, when the two last for different numbers of years? That is an <b>equivalent annual cost</b> question. Both use today\'s prices; every figure has its source below, and our own assumptions are marked.' })));

    /* ---------------- 1. rooftop solar ---------------- */
    const s = { kw: 3, gross: 60000, sub: true, units: 1300, tariff: 7.5, invKw: 10000, invYr: 12, life: 25, r: 0.07 };
    const kpi = h('div'), tbl = h('div'), chart = h('div');
    const subsidy = kw => Math.min(kw, 2) * 30000 + Math.max(0, Math.min(kw, 3) - 2) * 18000;
    function cfs(withSub) {
      const cost = s.kw * s.gross - (withSub ? subsidy(s.kw) : 0), save = s.kw * s.units * s.tariff;
      const cf = [-cost]; for (let t = 1; t <= s.life; t++) cf.push(save - (t === s.invYr ? s.invKw * s.kw : 0));
      return { cf, cost, save };
    }
    function drawSolar() {
      const a = cfs(s.sub), b = cfs(!s.sub), irr = Fin.irr(a.cf), npv = npvOf(a.cf, s.r), pb = payback(a.cf, 0), dpb = payback(a.cf, s.r);
      kpi.innerHTML = `<div class="statrow">
        <div class="statbox stat"><div class="v">${R(a.cost)}</div><div class="l">paid today (${s.kw} kW at ${R(s.gross)} a kW${s.sub ? ', minus the ' + R(subsidy(s.kw)) + ' subsidy' : ', no subsidy'})</div></div>
        <div class="statbox stat"><div class="v">${R(a.save)}</div><div class="l">bill saving a year (${F.big(s.kw * s.units)} units × ₹${F.n(s.tariff, 2)})</div></div>
        <div class="statbox stat"><div class="v">${pb == null ? 'never' : F.n(pb, 2) + ' / ' + (dpb == null ? 'never' : F.n(dpb, 2))}</div><div class="l">payback / discounted payback (years)</div></div>
        <div class="statbox stat"><div class="v" style="color:${npv < 0 ? 'var(--bad)' : 'var(--good)'}">${R(npv)}</div><div class="l">NPV at ${P(s.r, 1)} over ${s.life} years</div></div>
        <div class="statbox stat"><div class="v">${isFinite(irr) ? P(irr, 1) : '–'}</div><div class="l">IRR</div></div></div>`;
      const ob = { irr: Fin.irr(b.cf), npv: npvOf(b.cf, s.r), pb: payback(b.cf, 0) };
      tbl.innerHTML = `<div class="callout">${s.sub ? 'Without the subsidy' : 'With the subsidy'} the same roof would show a payback of ${ob.pb == null ? 'never' : F.n(ob.pb, 2) + ' years'}, an NPV of ${R(ob.npv)} and an IRR of ${isFinite(ob.irr) ? P(ob.irr, 1) : '–'}. ${s.sub ? 'The subsidy pays for ' + P(subsidy(s.kw) / (s.kw * s.gross), 0) + ' of the system, which is why the return is so high: the government is buying part of the panels for the family.' : ''}</div>
        <p class="muted">Why the IRR is so high: the family pays once, then saves on its electricity bill every year for ${s.life} years. ${isFinite(irr) && irr > 0.25 ? 'The IRR is simply the discount rate at which the NPV is zero. It is high because the yearly savings are large next to the price after the subsidy, and it is only as good as the assumptions below (output, the value of each unit saved, the life of the system).' : ''} NPV is the measure of value; the payback tells the family how soon the money is back.</p>`;
      const cum = [], cumD = []; let c = 0, cd = 0;
      a.cf.forEach((x, t) => { c += x; cd += x / Math.pow(1 + s.r, t); cum.push([t, c]); cumD.push([t, cd]); });
      const all = cum.concat(cumD).map(p => p[1]);
      lineChart(chart, { width: 960, height: 300, aria: 'Cumulative savings from rooftop solar', x: { min: 0, max: s.life, fmt: v => 'Y' + v, label: 'Year' }, y: { min: Math.min(...all) * 1.1, max: Math.max(...all) * 1.05, fmt: v => '₹' + F.n(v / 1e5, 1) + 'L' },
        series: [{ name: 'Cumulative', color: 'var(--s3)', data: cum }, { name: 'Discounted', color: 'var(--s1)', width: 3, data: cumD }, { name: '', label: false, color: 'var(--text-3)', width: 1, dash: '3 3', data: [[0, 0], [s.life, 0]] }],
        marks: [pb != null ? { x: pb, label: 'payback' } : null].filter(Boolean),
        tipFmt: x => `<b>End of year ${x}</b><br>cumulative ${R(cum[x][1])}<br>discounted ${R(cumD[x][1])}${x === s.invYr ? '<br>(new inverter this year)' : ''}` });
    }
    host.append(h('div', { class: 'card' },
      h('h3', null, '1 · Rooftop solar for an Udaipur home: payback, NPV and IRR'),
      h('p', { class: 'muted', html: 'Under <b>PM Surya Ghar: Muft Bijli Yojana</b> the central government pays ₹30,000 a kW for the first 2 kW and ₹18,000 for the third, so a 3 kW system gets <b>₹78,000</b>. A 3 kW system costs about <b>₹1.8 lakh</b> before the subsidy. In Udaipur each kW of panels can produce about 1,300 units a year (our cautious figure; see the sources). Each unit the family no longer buys saves it about ₹7.50 at Rajasthan\'s 2026-27 tariffs. Change any figure.' }),
      h('div', { class: 'grid g3' },
        slider('System size', 1, 3, 1, s.kw, v => v + ' kW', v => { s.kw = v; drawSolar(); }),
        slider('Cost per kW before subsidy', 45000, 75000, 1000, s.gross, v => R(v), v => { s.gross = v; drawSolar(); }),
        slider('Units a year per kW', 1100, 1650, 10, s.units, v => F.big(v), v => { s.units = v; drawSolar(); }),
        slider('Value of each unit saved', 4.75, 8.5, 0.25, s.tariff, v => '₹' + F.n(v, 2), v => { s.tariff = v; drawSolar(); }),
        slider('Discount rate (the family\'s)', 0.04, 0.14, 0.0025, s.r, v => P(v, 2), v => { s.r = v; drawSolar(); }),
        h('div', { class: 'ctl' }, h('label', null, h('span', null, 'Subsidy')), seg([{ v: true, t: 'With ₹30,000/₹18,000 a kW' }, { v: false, t: 'None' }], s.sub, v => { s.sub = v; drawSolar(); }))),
      kpi, chart, tbl,
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>Subsidy</b>: ${A(SRC.nis, 'PIB, New India Samachar, Feb 2026')}: ₹30,000 a kW up to 2 kW, ₹18,000 for the third kW, at most ₹78,000; nothing more above 3 kW. Collateral-free loans at about 5.75% for systems up to 3 kW. The scheme is running: ${A(SRC.air, 'over 50 lakh households had benefited by Aug 2026')}, with a target of 1 crore homes by March 2027 (${A(SRC.bt, 'Business Today, 29 May 2026')}).</li>
        <li><b>Cost</b>: ${A(SRC.isma, 'ISMA rooftop report, via Saur Energy, 16 Sep 2026')}: a 3 kW home system costs about ₹1.5–2.1 lakh (₹50,000–70,000 a kW). Our default ₹60,000 a kW is the middle of that range.</li>
        <li><b>Output</b>: the scheme says a 3 kW system makes over 300 units a month (about 1,200 units a kW a year, a national average). For Udaipur, the European Commission's ${A(SRC.pvgis, 'PVGIS model')} gives 1,615 units a kW a year for panels at the best angle with 14% losses (model run 8 Dec 2026). Real roofs lose more to dust, heat, shade and a flat angle, so we use 1,300 (our assumption, a little above the national figure because Udaipur is sunny). Move the slider to see how much it matters.</li>
        <li><b>Value of a unit saved</b>: Rajasthan home tariff for 2026-27, unchanged from 2025-26 (${A(SRC.tariff, 'Pink City Post')}, ${A(SRC.tariff2, 'Devdiscourse')}): ₹4.75 a unit up to 50 units a month, ₹6.00 for 51–150, ₹7.00 for 151–500, ₹7.50 above 500, plus a surcharge of ₹1 a unit for homes using more than 100 units a month. Solar units come off the top of the bill, so for a home using 300–500 units a month they are worth ₹7–8 each. ₹7.50 is our middle figure. Fixed charges, duty and fuel surcharges are left out. We assume every unit is used in the home. Units sent to the grid are credited at a lower rate than the price the family pays for a unit, so a home that sends a lot to the grid saves less than shown.</li>
        <li><b>Life and inverter</b>: makers must give a 25-year output warranty on panels (${A(SRC.warranty, 'MNRE rule, reported 11 May 2026')}), so we use a 25-year life. The inverter usually needs replacing once; we assume ₹10,000 a kW (₹30,000 for a 3 kW system) in year 12 (our assumption, from vendor price lists of about ₹22,000–35,000 for a 3 kW inverter plus fitting).</li>
        <li><b>Not included</b>: panels produce a little less each year; tariffs may rise (which would raise the savings); cleaning and small repairs. Cash flows are treated as arriving at the end of each year, with the paybacks spread evenly within the year as in class.</li>
        <li>Computed by us: all paybacks, NPVs and IRRs.</li></ul></details>` })));
    drawSolar();

    /* ---------------- 2. scooter EAC ---------------- */
    const PRE = {
      home: { km: 8000, lifeP: 10, lifeE: 8, r: 0.08, svcP: 5000, svcE: 2500 },
      rider: { km: 25000, lifeP: 4, lifeE: 3, r: 0.12, svcP: 6000, svcE: 3000 } };
    const q = Object.assign({ pP: 92644, pE: 124543, petrol: 113.37, kmpl: 47, kwh: 3.6, unit: 8 }, PRE.home);
    const out = h('div'), ch = h('div'), ctls = h('div');
    const perKm = () => ({ P: q.petrol / q.kmpl, E: q.kwh / 100 * q.unit });
    const eacs = km => { const k = perKm(); return { P: q.pP / af(q.lifeP, q.r) + q.svcP + km * k.P, E: q.pE / af(q.lifeE, q.r) + q.svcE + km * k.E }; };
    function drawS() {
      const k = perKm(), e = eacs(q.km), capP = q.pP / af(q.lifeP, q.r), capE = q.pE / af(q.lifeE, q.r);
      const be = (capE + q.svcE - capP - q.svcP) / (k.P - k.E);
      const win = e.E <= e.P ? 'electric' : 'petrol';
      out.innerHTML = '<div class="tblwrap"><table class="tbl"><tr><th style="text-align:left">A year, at ' + F.big(q.km) + ' km</th><th>Petrol (Activa 110)</th><th>Electric (iQube 2.3 kWh)</th></tr>' +
        `<tr><td style="text-align:left">Price spread over the life: price ÷ annuity factor (${q.lifeP} and ${q.lifeE} years at ${P(q.r, 0)})</td><td>${R(capP)}</td><td>${R(capE)}</td></tr>` +
        `<tr><td style="text-align:left">Fuel or electricity (₹${F.n(k.P, 2)} and ₹${F.n(k.E, 2)} a km)</td><td>${R(q.km * k.P)}</td><td>${R(q.km * k.E)}</td></tr>` +
        `<tr><td style="text-align:left">Servicing (our assumption)</td><td>${R(q.svcP)}</td><td>${R(q.svcE)}</td></tr>` +
        `<tr class="hl"><td style="text-align:left">Equivalent annual cost</td><td>${R(e.P)}</td><td>${R(e.E)}</td></tr></table></div>` +
        `<div class="callout good">At ${F.big(q.km)} km a year the <b>${win}</b> scooter is cheaper by ${R(Math.abs(e.P - e.E))} a year.${be > 0 && isFinite(be) ? ` The two cost the same at about <b>${F.big(be)} km a year</b>: below that, petrol's lower price wins; above it, electric's lower running cost wins.` : ''} Not included: a possible new battery for the electric scooter over a long life (see the sources).</div>`;
      const mx = Math.max(30000, q.km * 1.3), pts = []; for (let i = 0; i <= 40; i++) { const km = mx * i / 40, x = eacs(km); pts.push([km, x.P, x.E]); }
      lineChart(ch, { width: 960, height: 300, aria: 'Equivalent annual cost against distance', x: { min: 0, max: mx, fmt: v => F.big(v / 1000) + 'k', label: 'Kilometres a year' }, y: { min: 0, max: Math.max(...pts.map(p => Math.max(p[1], p[2]))) * 1.05, fmt: v => '₹' + F.big(v / 1000) + 'k' },
        series: [{ name: 'Petrol', color: 'var(--s3)', width: 3, data: pts.map(p => [p[0], p[1]]) }, { name: 'Electric', color: 'var(--s1)', width: 3, data: pts.map(p => [p[0], p[2]]) }],
        marks: [{ x: q.km, label: 'you' }],
        tipFmt: x => { const v = eacs(x); return `<b>${F.big(x)} km a year</b><br>petrol ${R(v.P)}<br>electric ${R(v.E)}`; } });
    }
    function buildS() {
      ctls.innerHTML = '';
      ctls.append(h('div', { class: 'grid g3' },
        slider('Kilometres a year', 2000, 40000, 500, q.km, v => F.big(v), v => { q.km = v; drawS(); }),
        slider('Life of the petrol scooter', 2, 12, 1, q.lifeP, v => v + ' years', v => { q.lifeP = v; drawS(); }),
        slider('Life of the electric scooter', 2, 12, 1, q.lifeE, v => v + ' years', v => { q.lifeE = v; drawS(); }),
        slider('Petrol price a litre', 90, 125, 0.5, q.petrol, v => '₹' + F.n(v, 2), v => { q.petrol = v; drawS(); }),
        slider('Electricity a unit', 4, 10, 0.25, q.unit, v => '₹' + F.n(v, 2), v => { q.unit = v; drawS(); }),
        slider('Discount rate', 0.04, 0.16, 0.005, q.r, v => P(v, 1), v => { q.r = v; drawS(); })));
    }
    buildS();
    host.append(h('div', { class: 'card' },
      h('h3', null, '2 · Petrol or electric scooter? Equivalent annual cost with unequal lives'),
      h('p', { class: 'muted', html: 'In Udaipur in December 2026 a Honda Activa 110 costs about <b>₹92,644</b> on the road and a TVS iQube 2.3 kWh about <b>₹1,24,543</b> (after the ₹5,000 PM E-DRIVE subsidy). Petrol is <b>₹113.37</b> a litre. The electric scooter costs more to buy, far less to run, and its battery may not last as long as a petrol engine. Whoever needs a scooter for years will keep replacing it, so compare the two by their <b>equivalent annual cost</b>.' }),
      h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Who is buying?'),
        h('button', { class: 'btn small', onclick: () => { Object.assign(q, PRE.home); buildS(); drawS(); } }, 'A family (8,000 km a year)'),
        h('button', { class: 'btn small', onclick: () => { Object.assign(q, PRE.rider); buildS(); drawS(); } }, 'A delivery rider (25,000 km a year)')),
      ctls, out, ch,
      h('p', { class: 'muted' }, 'The chart is a real-world version of the session\'s idea: the dearer machine with the lower running cost wins once it is used enough. The break-even distance comes from setting the two EACs equal.'),
      h('div', { html: `<details class="srcbox"><summary>Sources, method and caveats</summary><ul class="muted">
        <li><b>Prices</b> (BikeWale, Udaipur, December 2026): ${A(SRC.activa, 'Honda Activa 110 Std')} ₹78,020 ex-showroom, ₹92,644 on the road; ${A(SRC.iqube, 'TVS iQube 2.3 kWh')} ₹1,22,010 ex-showroom, ₹1,24,543 on the road after the subsidy. For comparison, ${A(SRC.rizta, 'Ather Rizta S')} ₹1,28,047 on the road. Prices differ between sources (${A(SRC.tvs, 'TVS\'s own site')} shows a different starting price), so treat them as approximate.</li>
        <li><b>Subsidy and tax</b>: ${A(SRC.edrive, 'PM E-DRIVE')} pays ₹2,500 a kWh of battery, at most ₹5,000 a scooter, and has been extended to March 2028. ${A(SRC.gst, 'GST on petrol two-wheelers up to 350 cc fell from 28% to 18%')} from 22 Sep 2025; electric scooters stay at 5%.</li>
        <li><b>Running costs</b>: ${A(SRC.petrol, 'petrol in Udaipur ₹113.37 a litre')} (7 Dec 2026). Owners report ${A(SRC.activaKm, 'about 47 km a litre')} for the Activa, so ₹2.41 a km. Electric scooters of this size use about 3.4 units per 100 km from the battery (29.2 km a unit in ${A(SRC.rizta700, 'the long-term test of the Ather Rizta by Autocar India')}); we add a little for charging losses and use 3.6 units per 100 km at ₹8 a unit (Rajasthan home tariff, see above): about ₹0.29 a km.</li>
        <li><b>Our assumptions</b> (no reliable source): servicing ₹5,000 a year (petrol) and ₹2,500 (electric) for a family, a little more for a rider; lives of 10 years (petrol) and 8 years (electric) for a family, and 4 and 3 years for a rider at 25,000 km a year. TVS covers the iQube 2.3 kWh battery for 3 years or 30,000 km, whichever comes first (${A(SRC.tvsfaq, 'TVS iQube FAQ')}). A family covers 30,000 km in under 4 years and a rider in just over a year, so over a long life the electric scooter may need a new battery (about a third or more of its price), which our figures leave out. Change the lives to see how much they matter.</li>
        <li>Not included: insurance after the first year, resale value, the time spent charging. Computed by us: all EACs and the break-even distance.</li></ul></details>` })));
    drawS();

    host.append(h('p', { class: 'callout warn' }, 'These figures were gathered from public sources on 8 Dec 2026. They are approximate, some are our own assumptions (marked), and none of this is financial advice.'));
  };
})();
