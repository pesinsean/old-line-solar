// Old Line Solar: a 30-year cash flow model for two candidate solar sites in Maryland.
// Money is in thousands of dollars ($000s) unless a name says otherwise. Year 0 is 2029; operations start in 2030.
(function (root) {
  const SITES = {
    large: {
      name: 'Larger site',
      mwAc: 6.7,
      acresBuildable: 47,
      kwDc: 9400,
      kwhYear1: 16447507.09,
      leaseAcres: 60.2,
      interconnection: 1511831,
    },
    small: {
      name: 'Smaller site',
      mwAc: 2.1,
      acresBuildable: 15,
      kwDc: 2940,
      kwhYear1: 5144230,
      leaseAcres: 21,
      interconnection: 1542613,
    },
  };
  const DEFAULTS = {
    ppa: 0.085,
    ppaGrowth: 0.0175,
    ppaYears: 15, // $/kWh power contract, years 1 to 15
    later: 0.095,
    laterGrowth: 0.02, // $/kWh from year 16
    rec: 2,
    recGrowth: 0.005, // $/MWh renewable energy certificates
    epc: 1.45,
    om: 6,
    omGrowth: 0.02, // $/W-DC to build; $/kW-DC a year to run
    option: 50000,
    rent: 900,
    rentGrowth: 0.015, // $ paid in year 0; $/acre a year
    ixFee: 0.005,
    devFee: 0.1,
    devCost: 400, // share of interconnection cost a year; $/W-DC; $000s
    abatement: 0.6,
    millage: 0.0244,
    degradation: 0.003,
    itc: 0.3,
    taxRate: 0.21,
    discount: 0.07,
    years: 30,
    startYear: 2029,
    taxProfits: false, // the team's model only counts tax savings; true also charges tax on profits
  };
  // Share of the original value still taxed each year (schedule from the course), and 5-year MACRS.
  const VALUE_LEFT = [
    0.94, 0.9, 0.86, 0.81, 0.79, 0.76, 0.7, 0.66, 0.64, 0.6, 0.59, 0.54, 0.49, 0.43, 0.36, 0.29, 0.22, 0.15,
  ];
  const MACRS = [0.2, 0.32, 0.192, 0.1152, 0.1152, 0.0576];

  function irr(cf) {
    const f = (r) => cf.reduce((s, x, t) => s + x / (1 + r) ** t, 0);
    let a = -0.9,
      b = 1;
    if (!(f(a) * f(b) < 0)) return null;
    for (let i = 0; i < 200; i++) {
      const m = (a + b) / 2;
      if (f(a) * f(m) <= 0) b = m;
      else a = m;
    }
    return (a + b) / 2;
  }

  function cashFlow(p) {
    const epcCost = p.epc * p.kwDc,
      fee = p.devFee * p.kwDc,
      itc = (epcCost + fee) * p.itc;
    const depreciable = epcCost + fee - 0.5 * itc;
    const cf = [-p.option / 1000 - (epcCost + p.interconnection / 1000) - p.devCost - fee + itc];
    const revenue = [0];
    for (let t = 1; t <= p.years; t++) {
      const kwh = p.kwhYear1 * (1 - p.degradation) ** (t - 1);
      const price =
        t <= p.ppaYears
          ? p.ppa * (1 + p.ppaGrowth) ** (t - 1)
          : p.later * (1 + p.laterGrowth) ** (t - p.ppaYears - 1);
      const rev = (kwh * price) / 1000 + ((kwh / 1000) * p.rec * (1 + p.recGrowth) ** (t - 1)) / 1000;
      const cost =
        (p.om * p.kwDc * (1 + p.omGrowth) ** (t - 1)) / 1000 +
        (p.rent * p.leaseAcres * (1 + p.rentGrowth) ** (t - 1)) / 1000 +
        (p.interconnection * p.ixFee) / 1000 +
        epcCost * p.millage * (1 - p.abatement) * (VALUE_LEFT[t - 1] ?? 0.08);
      const income = rev - cost,
        loss = depreciable * (MACRS[t - 1] ?? 0) - income,
        taxLoss = p.taxProfits ? loss : Math.max(0, loss);
      revenue.push(rev);
      cf.push(income + taxLoss * p.taxRate);
    }
    return { cf, revenue, epcCost, fee, itc };
  }
  const npvOf = (cf, r) => cf.reduce((s, x, t) => s + x / (1 + r) ** t, 0);

  function run(site, inputs = {}) {
    const p = { ...DEFAULTS, ...SITES[site], ...inputs };
    const { cf, revenue, epcCost, fee, itc } = cashFlow(p);
    let c = 0;
    const cum = cf.map((x) => (c += x));
    const paid = cum.findIndex((v, t) => t > 0 && v >= 0 && cum[t - 1] < 0);
    // Contract price that makes NPV zero (bisection; the later price stays put)
    const at = (x) => npvOf(cashFlow({ ...p, ppa: x }).cf, p.discount);
    let lo = -1,
      hi = 2;
    for (let i = 0; i < 200; i++) {
      const m = (lo + hi) / 2;
      if (at(m) > 0) hi = m;
      else lo = m;
    }
    return {
      cf,
      cum,
      revenue,
      npv: npvOf(cf, p.discount),
      irr: irr(cf),
      paybackYear: paid < 0 ? null : p.startYear + paid,
      breakeven: (lo + hi) / 2,
      capex: epcCost + p.interconnection / 1000,
      fee,
      itc,
      ixPerWatt: p.interconnection / p.kwDc / 1000,
    };
  }
  const api = { SITES, DEFAULTS, run };
  if (typeof module !== 'undefined') module.exports = api;
  else root.OldLine = api;
})(this);
