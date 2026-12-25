// Compares model.js with answers recalculated from the team's two Excel models. Run: node tests/parity.test.js
const { run, SITES } = require('../model.js'),
  cases = require('./cases.json');
let n = 0,
  bad = 0,
  worst = 0;
const cmp = (w, a, b, tol = 1e-6) => {
  n++;
  const d = Math.abs(a - b);
  worst = Math.max(worst, d / Math.max(1, Math.abs(b)));
  if (!(d <= tol * Math.max(1, Math.abs(b)))) {
    bad++;
    console.log('FAIL', w, a, b);
  }
};
for (const c of cases) {
  const r = run(c.site, c.inputs),
    w = `${c.site} ${c.name}`;
  cmp(w + ' npv', r.npv, c.npv);
  cmp(w + ' irr', r.irr, c.irr);
  c.cf.forEach((v, t) => cmp(`${w} cash flow year ${t}`, r.cf[t], v));
  c.revenue.forEach((v, t) => cmp(`${w} revenue year ${t}`, r.revenue[t], v));
}
const excel = [n, worst]; // the checks below use rounded figures, so keep them out of the precision number
// Figures the team reported
const L = run('large'),
  S = run('small'),
  N = run('large', { itc: 0 });
cmp('large npv', L.npv, 5896.9, 1e-4);
cmp('small npv', S.npv, 377.1, 1e-3);
cmp('no credit npv', N.npv, 1889.9, 1e-4);
cmp('no credit irr', N.irr, 0.0812, 1e-4);
cmp('large break-even price', L.breakeven, 0.04517, 1e-5);
cmp('payback', L.paybackYear, 2038);
cmp('capex', L.capex, 15141.8, 1e-4);
// Our own check, not in the Excel models: charging 21% tax on profits. Expected values come from a separate Python calculation.
cmp('large npv, profits taxed', run('large', { taxProfits: true }).npv, 3476.0241550351648, 1e-6);
cmp('small npv, profits taxed', run('small', { taxProfits: true }).npv, -366.57039532358056, 1e-6);
cmp('npv at $7.09M interconnection', run('large', { interconnection: 7.09e6 }).npv / 1000, 0, 0.02);
// Berkeley Lab's 2026 figures: $1.65 per watt and a 25% capacity factor. NPV in $000s, to the nearest $100,000.
for (const [site, want] of [
  ['large', 2700],
  ['small', -600],
]) {
  const inputs = { epc: 1.65, kwhYear1: SITES[site].mwAc * 1000 * 8760 * 0.25 };
  cmp(`${site} with Berkeley Lab inputs`, Math.round(run(site, inputs).npv / 100) * 100, want);
}
console.log(
  `${excel[0]} values compared with Excel, worst relative difference ${excel[1].toExponential(1)}; ${n - excel[0]} other figures checked; ${bad} failed`,
);
process.exit(bad ? 1 : 0);
