# HCX Insurance Cost Explorer (v1.1)

A free educational calculator (planned for open-source release once HCX approves) from [Health Coverage Xperts](https://healthcoveragexperts.com/) for comparing the estimated yearly cost of two hypothetical health insurance plans.

Salman Mansoor is a licensed HealthMarkets agent. Insurance plans available through HealthMarkets. This tool is for educational purposes only. It does not determine eligibility, quote actual premiums, recommend a plan or guarantee savings or approval.

## What it does

- Compares two plans side by side.
- Takes a monthly premium (required) and shows the annual premium.
- Takes the deductible and out-of-pocket limit as **optional references** (never added to totals).
- Takes your own estimate of yearly out-of-pocket costs for low, moderate and high use (required), with a guide and a clearly hypothetical worked example.
- Blank required fields are never treated as zero. Enter `0` explicitly. Comparison and download stay locked until every required amount is valid.
- Strict amount parsing: optional `$`, correct thousands commas, up to 2 decimals, $0 to $1,000,000 per field. Anything else gets a specific inline error.
- Calculates `annual estimated total = 12 × monthly premium + estimated annual out-of-pocket expenses`.
- Shows summary cards, a stacked bar chart (premiums vs. out-of-pocket) and an accessible data table.
- Downloads a plain-text comparison summary.
- Explains key terms, with links to the HealthCare.gov glossary.
- Has a Reset button and clearly labeled sample data.

Each field shows its own error, linked to the input with `aria-describedby`, and the error list links jump focus to the field. It flags, but does not block, numbers that look inconsistent: an estimate above the plan's out-of-pocket limit (possible only for costs that don't count toward the limit) or a deductible above the limit.

## Privacy

Everything runs in the browser. There are no cookies, no storage, no analytics, no network requests and no external dependencies. Nothing typed into the form leaves the page.

## Project layout

```
index.html          Page, content, glossary, compliance text, JSON-LD
css/styles.css      Styles (HCX palette from healthcoveragexperts.com)
js/calc.js          Calculation logic only: pure functions, no DOM
js/app.js           UI: reads the form, renders results, chart, download
tests/calc.test.js  Calculation and validation tests (Node built-in test runner)
tests/ui-check.html Browser checks: layout at 320/375/768/1280px, field errors, gating, reset, keyboard
tests/ui-run.js     Runs ui-check.html in headless Chrome (no npm dependencies)
docs/METHODOLOGY.md Formula, validation rules and source references
docs/TEST-RESULTS.md Latest test output
CHANGELOG.md        Version history
```

## Setup

You need a modern browser. Node.js 18+ is needed only for the tests.

```bash
# Run locally (any static server works)
python3 -m http.server 8080
# open http://localhost:8080/
```

Opening `index.html` directly from disk also works. Both scripts are plain scripts, not modules.

## Tests

```bash
npm test          # node --test tests/calc.test.js   (13 tests)
npm run test:ui   # headless Chrome browser checks    (47 checks; needs Chrome or Chromium)
```

`npm test` covers: strict currency parsing, malformed and negative amounts, extreme and non-finite values, blank required fields (never zero), optional reference fields, valid explicit zeros, cent-exact math, **no double counting of the deductible or out-of-pocket limit**, the lower total and difference for each scenario, warnings, reset state and sample data.

`npm run test:ui` loads the real page and checks: no horizontal page overflow at 320, 375, 768 and 1280px (empty, sample and extreme values), inline field errors with `aria-invalid`/`aria-describedby`, error links that move focus, locked comparison and download until valid, explicit zeros, reset behavior and basic keyboard/label checks. You can also open `/tests/ui-check.html` from a local server to see the results in a browser.

## Deployment (after HCX approval only)

This is a static site, so any static host works. Recommended: **GitHub Pages from the private repository's `main` branch** (needs a plan that allows Pages for private repos), or **Cloudflare Pages / Netlify** connected to the repo. No build step: publish the repository root (the `tests/` folder can be left out).

Alternatively, upload the files to a path on healthcoveragexperts.com (for example `/tools/insurance-cost-explorer/`). That keeps the tool and its authority on the main domain, which is best for SEO. Once the final URL is known, add `<link rel="canonical">` and an `og:url` to `index.html` and add the page to the site's sitemap.

Do not publish or deploy until HCX has reviewed and approved the release.

## License

**Proposed: MIT, not yet in effect.** See [LICENSE-PROPOSED.md](LICENSE-PROPOSED.md). Until HCX approves public release, the repository stays private and all rights are reserved.
