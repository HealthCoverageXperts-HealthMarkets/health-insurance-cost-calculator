# Methodology and sources

## Formula

For each plan and each usage level (low, moderate, high):

```
annual estimated total = 12 × monthly premium + estimated annual out-of-pocket expenses
```

- Amounts are summed in whole cents to avoid floating-point rounding errors.
- The **deductible** and **out-of-pocket limit** are reference values only. The user's out-of-pocket estimate is expected to already include deductible, copays and coinsurance, so adding the deductible again would double count it.
- The out-of-pocket estimate is **not capped** at the out-of-pocket limit. Premiums, noncovered services, out-of-network care and charges above the allowed amount don't count toward the limit, so real yearly spending can go past it. If an estimate is above the limit, the tool shows a note instead of changing the number.
- The comparison reports which plan has the lower *estimated total* in each scenario and by how much. It never calls a plan "best".

## Validation (unchanged since v1.1)

Required for both plans: monthly premium and the low, moderate and high estimates. Optional: deductible and out-of-pocket limit.

| Input | Result |
|---|---|
| Blank required field | Error "Enter an amount. Use 0 if there is none." Never treated as zero. |
| Blank optional field | Allowed. Shown as "not entered" and skipped by the warnings. |
| `0`, `0.00` | Valid zero. |
| `1200`, `1,200`, `$1,200.50`, `$ 99.9` | Valid. Optional `$`, commas only in correct thousands groups, at most 2 decimals. |
| `12.345`, `1,2345`, `.5`, `1e5`, `Infinity`, `abc`, `+5` | Format error. |
| `-5`, `$-1,200` | "Amount can't be negative." |
| Above $1,000,000 | Range error. Keeps every sum exact in whole cents. |

The comparison, chart, table and download appear only when every required field on both plans is valid. Field errors appear after the user leaves a field or types a bad value, so an untouched form isn't covered in errors.

In the guided flow (v1.3), Continue checks only the plan on screen. If anything is wrong, an error summary at the top of the step lists each problem as a link to its field, takes focus, and the step doesn't change. See results checks both plans again before showing anything.

## Warnings

Warnings appear on the results step; the calculation still runs:

- a deductible above the out-of-pocket limit
- a usage estimate above the out-of-pocket limit (possible only for costs that don't count toward it)
- low use estimate higher than moderate, or moderate higher than high (added in v1.3; equal amounts are fine)

## Results wording

Each level of use shows both estimated costs and "<Plan> has the lower estimated cost, by $X" (or "Both plans have the same estimated cost"). The difference is the absolute difference in whole cents. The tool never calls a plan best or recommends one.

## Like-for-like comparison

The welcome step, the Plan B step and the summary explain that the comparison is only fair if both plans cover the same people, the same 12 months and the same premium basis (both before savings, or both after).

## Worked examples and same-use comparison (v1.3.1)

Each estimate field's hint has a one-line, made-up worked example that matches the longer example in the help: low use $240, moderate $1,620, high $8,000 (reaching an $8,000 out-of-pocket limit). The Plan A step asks people to picture the care they might use at each level. The Plan B step asks them to use the same care for each level, so the two plans are compared on the same expected use. Only the plan's costs change.

## Required fields and currency

Required amounts are labeled "(required)" and optional ones "(optional)". Each plan step says all amounts are in US dollars and that 0 is entered when there's none. The plan-name hint asks people not to enter personal or sensitive information.

## Sample information

Sample values are made up (see `SAMPLE_PLANS` in `js/calc.js`). Status is tracked as none, sample or edited sample, and shown on the plan and results steps and in the printed and downloaded summaries. Loading the sample over typed data, and Start over, both ask for confirmation first.

## Estimating guidance

The page explains what goes into an estimate (deductible, copays, coinsurance, prescriptions, noncovered care, not premiums) and shows a clearly labeled hypothetical plan ($30 visit copay, $15 generic copay, $3,000 deductible, 20% coinsurance, $8,000 limit) giving about $240, $1,620 and $8,000 for low, moderate and high use. Source: https://www.healthcare.gov/choose-a-plan/your-total-costs/

## Not included

Eligibility, premium tax credits, cost-sharing reductions, HSA contributions or tax effects, employer contributions, network differences and plan quality. These are out of scope by design.

## Sources (HealthCare.gov, checked 2026-12-20)

| Topic | URL |
|---|---|
| Premium | https://www.healthcare.gov/glossary/premium/ |
| Deductible | https://www.healthcare.gov/glossary/deductible/ |
| Copayment | https://www.healthcare.gov/glossary/co-payment/ |
| Coinsurance | https://www.healthcare.gov/glossary/co-insurance/ |
| Out-of-pocket costs | https://www.healthcare.gov/glossary/out-of-pocket-costs/ |
| Out-of-pocket maximum/limit | https://www.healthcare.gov/glossary/out-of-pocket-maximum-limit/ |
| Excluded services | https://www.healthcare.gov/glossary/excluded-services/ |
| Your total costs for health care | https://www.healthcare.gov/choose-a-plan/your-total-costs/ |

From the out-of-pocket maximum page: the limit doesn't include monthly premiums, spending on services the plan doesn't cover, out-of-network care, or costs above the allowed amount. Since v1.3.1 the app no longer quotes the yearly Marketplace dollar limits, which change every plan year. It links to this page instead.

No yearly figures need updating. The worked examples ($240 / $1,620 / $8,000) are labeled made-up and don't depend on any plan year.

## Branding

See [BRAND.md](BRAND.md). Compliance wording follows the site's own disclosures ("licensed HealthMarkets agent", "Insurance plans available through HealthMarkets").
