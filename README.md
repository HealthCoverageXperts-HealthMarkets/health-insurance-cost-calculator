# HCX Insurance Cost Explorer

A free, open-source educational calculator from [Health Coverage Xperts](https://healthcoveragexperts.com/) for comparing the estimated yearly cost of two hypothetical health insurance plans.

Salman Mansoor is a licensed HealthMarkets agent. Insurance plans available through HealthMarkets. This tool is for educational purposes only. It does not determine eligibility, quote actual premiums, recommend a plan or guarantee savings or approval.

## What it does

- Compares two plans side by side.
- Takes a monthly premium and shows the annual premium.
- Takes the deductible and out-of-pocket limit **for reference only** (they are never added to totals).
- Takes your own estimate of yearly out-of-pocket costs for low, moderate and high use.
- Calculates `annual estimated total = 12 × monthly premium + estimated annual out-of-pocket expenses`.
- Shows summary cards, a stacked bar chart (premiums vs. out-of-pocket) and an accessible data table.
- Downloads a plain-text comparison summary.
- Explains key terms, with links to the HealthCare.gov glossary.
- Has a Reset button and clearly labeled sample data.

It flags, but does not block, numbers that look inconsistent: an estimate above the plan's out-of-pocket limit (possible only for costs that don't count toward the limit) or a deductible above the limit.

## Privacy

Everything runs in the browser. There are no cookies, no storage, no analytics, no network requests and no external dependencies. Nothing typed into the form leaves the page.

## Project layout

```
index.html          Page, content, glossary, compliance text, JSON-LD
css/styles.css      Styles (HCX palette from healthcoveragexperts.com)
js/calc.js          Calculation logic only: pure functions, no DOM
js/app.js           UI: reads the form, renders results, chart, download
tests/calc.test.js  Automated calculation tests (Node built-in test runner)
docs/METHODOLOGY.md Formula, assumptions and source references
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
npm test        # runs: node --test tests/
```

The tests cover: input parsing, annual premium math without floating-point drift, the total formula, **no double counting of the deductible or out-of-pocket limit**, the lower-cost result and difference for each scenario, errors for invalid or negative input, and warnings.

## Deployment (after HCX approval only)

This is a static site, so any static host works. Recommended: **GitHub Pages from the private repository's `main` branch** (needs a plan that allows Pages for private repos), or **Cloudflare Pages / Netlify** connected to the repo. No build step: publish the repository root.

Alternatively, upload the files to a path on healthcoveragexperts.com (for example `/tools/insurance-cost-explorer/`). That keeps the tool and its authority on the main domain, which is best for SEO. Once the final URL is known, add `<link rel="canonical">` and an `og:url` to `index.html` and add the page to the site's sitemap.

Do not publish or deploy until HCX has reviewed and approved the release.

## License

MIT. See [LICENSE](LICENSE).
