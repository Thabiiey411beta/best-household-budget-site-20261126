# Rand &amp; Sense

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Thabiiey411beta/best-household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Thabiiey411beta/best-household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget planner for **South Africa**, built for the make.fun bounty
[best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457)
("Make the best household budget site"). Every figure is real, from the named
official source, with its release date on the page. Figures current to 26 November 2026.

## What the site does

- **Overview** — six headline indicators (average income R17,030/mo, median R7,981/mo,
  average spending R11,974/mo, CPI 5.2%, repo 7.25%, petrol R30.25/l), a bar chart of
  where the money goes, and the 50/30/20 rule in rand.
- **Budget planner** — add income and expenses, edit any amount, delete rows; live totals,
  a donut chart of spending, a 50/30/20 check and a plain-language verdict. Three presets
  built from real Stats SA averages (average household, median household, single person on
  R8,000). Saved in the browser only; print your budget.
- **Cost of living** — the average month category by category, a fuel-cost calculator
  (petrol R30.25/l), grants and poverty lines, provincial spending.
- **Savings goals** — target, already saved, monthly deposit and return: months to the goal,
  what you put in vs the interest, and the date you land there. Shortcuts for a 3-month
  emergency fund (R35,922), a R50,000 deposit and a R12,000 school year.
- **Debt payoff** — balance, rate (prime 10.75% by default) and monthly payment: months to
  debt-free, total interest, and a plain warning when the payment does not cover the interest.
  Shortcuts for a credit card, a personal loan and a store account.
- **Sources & dates** — every figure traced to its publication and release date.

## How it runs

Static files under `app/` — `index.html`, `styles.css`, `data.js`, `app.js`.
No build step, no network requests, no external fonts or libraries; charts are
hand-built SVG. `main.ts` (Node 22, standard library only) copies `app/` to
`$MAKEFUN_OUTPUT_DIR`, after checking the entrypoint and its files exist and
that no shipped file references an outside URL:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Headline figures and sources

| Figure | Source |
|---|---|
| Average household income R204,359/yr; median R95,770/yr | Stats SA, IES 2022/23 |
| Average household spending R143,691/yr; median R82,861/yr | Stats SA, IES 2022/23 |
| Housing 34.7%, food 16.3%, transport 15.3%, insurance 9.3% | Stats SA, IES 2022/23 |
| CPI 5.2%, Oct 2026 | Stats SA, CPI Oct 2026 (P0141), 18 Nov 2026 |
| Repo 7.25%, prime 10.75% | SARB, MPC statement, 19 Nov 2026 |
| Petrol 95 inland R30.25/l | Stats SA, CPI Oct 2026 (P0141) |
| Household food basket ≈ R5,500 | PMBEJD Household Affordability Index, June 2026 |
| Grants: old-age R2,400, child support R580 | SASSA, 2026 |

This is an independent site, not affiliated with Statistics South Africa, the
Reserve Bank, SASSA or any source named above. The IES survey ran November 2022
to November 2023; prices and rates are October–November 2026.
