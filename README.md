# Old Line Solar

[![Test](https://github.com/pesinsean/old-line-solar/actions/workflows/test.yml/badge.svg)](https://github.com/pesinsean/old-line-solar/actions/workflows/test.yml)

Which of two farmland sites in Dorchester County, Maryland is worth building a small solar project on? This is a student study done by a team of six for a Duke course, Introduction to Solar Development (ENERGY 588), in fall 2026. It's a class exercise, not a proposed project.

**[Open the interactive page](https://pesinsean.github.io/old-line-solar/)**

[![The Old Line Solar page: the larger 6.7 MW site has an NPV of $5.9 million and the smaller 2.1 MW site $0.4 million](docs/screenshot.png)](https://pesinsean.github.io/old-line-solar/)

**Answer:** the larger one. It's worth about $5.9 million (net present value at 7%) and earns 11.5% a year. The smaller site is worth about $0.4 million and earns 7.7%. The larger site has three times the capacity, but connecting either one to the grid costs about $1.5 million.

## What's here

| File | What it does |
|---|---|
| `model.js` | The 30-year cash flow model for both sites |
| `index.html` | The interactive page. Open it in a browser |
| `tests/parity.test.js` | Compares `model.js` with the team's two Excel models |
| `tests/cases.json` | Excel's answers for 11 cases at each site, recalculated with LibreOffice |

## Run the tests

```bash
node tests/parity.test.js
```

The tests need Node.js (CI uses version 22) and no packages.

It compares 1,408 values (cash flow and revenue for every year, NPV and IRR) and then checks 10 other figures. The Excel files aren't included.

## Main inputs

| | Larger site | Smaller site |
|---|---|---|
| Capacity, MW (AC) | 6.7 | 2.1 |
| Capacity, kW (DC) | 9,400 | 2,940 |
| Output in year 1, kWh | 16,447,507 | 5,144,230 |
| Leased land, acres | 60.2 | 21 |
| Grid connection | $1,511,831 | $1,542,613 |

Both sites: power sold at 8.5 cents per kWh for 15 years, rising 1.75% a year, then 9.5 cents rising 2%. Building costs $1.45 per watt (DC), the development fee is $0.10 per watt, the tax credit is 30%, and the discount rate is 7%. The full list is at the top of `model.js`.

## Assumptions and limits

- The model counts the tax savings from depreciation but doesn't charge income tax on profits. Charging 21% federal tax would cut the larger site's value to $3.5 million and push the smaller site's below zero. Set `taxProfits: true` to see it. That check is new and wasn't part of the course project.
- There's no debt, and no cost for replacing inverters or removing the panels at the end.
- Power prices after the first 15 years are a forecast.
- Solar output is a PVWatts estimate, not a measurement.
- The 30% tax credit assumes the project met the July 4, 2026 safe harbor deadline and is running by the end of 2030.

## Main sources

- Later power prices: Ascend Analytics, https://www.ascendanalytics.com/blog/late-stage-project-values-and-renewable-energy-ppas
- Long-run power prices: EIA Annual Energy Outlook 2026, https://www.eia.gov/outlooks/aeo/data/browser/
- Property tax rate: Maryland Department of Assessments and Taxation, 2026-2027
- Solar output: NREL PVWatts
- Contract power price, build cost and running costs: course and team assumptions

The site research, completed Excel models and recommendation come from the team's course project. The course supplied the Excel template. Sean Pesin and Claude built `model.js`, the tests and the web page together after it was finished.
