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

## Validation (v1.1)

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

Warnings (the calculation still runs): a deductible above the out-of-pocket limit, or a usage estimate above the out-of-pocket limit.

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

From the out-of-pocket maximum page: the limit doesn't include monthly premiums, spending on services the plan doesn't cover, out-of-network care, or costs above the allowed amount. Marketplace limits are no more than $10,600 (individual) / $21,200 (family) for plan year 2026 and $12,000 / $24,000 for plan year 2027.

**Update yearly:** check the out-of-pocket limits in `index.html` (section "What the out-of-pocket limit does not cover") against the page above when a new plan year's figures are published.

## Branding

Colors come from the live site's stylesheet (`healthcoveragexperts.com/assets/style.css`): navy `#003c71`, blue `#0065bd`, cyan `#009fda`, green `#009639` / `#007c30`. Headings use Georgia, and body text uses the system UI font, as on the site. Compliance wording follows the site's own disclosures ("licensed HealthMarkets agent", "Insurance plans available through HealthMarkets").
