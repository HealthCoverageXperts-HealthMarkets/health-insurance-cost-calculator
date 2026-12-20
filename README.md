# HCX Insurance Cost Explorer (v1.3.1)

A free, step-by-step educational calculator from [Health Coverage Xperts](https://healthcoveragexperts.com/) for comparing the estimated yearly cost of two health insurance plans. It is written for beginners and older adults, and planned for open-source release once HCX approves.

Salman Mansoor is a licensed HealthMarkets agent. Insurance plans available through HealthMarkets. This tool is for educational purposes only. It does not determine eligibility, quote actual premiums, give Medicare advice, recommend a plan or guarantee savings or approval.

![Results step on a desktop screen](docs/screenshots/desktop-1280-results.webp)

## How it works

The tool has four steps, with a progress bar and "Step N of 4" text: **Welcome → Plan A → Plan B → Results**. It never moves on by itself. Back, Continue, Edit amounts and Start over are always explicit buttons, and the amounts are kept when someone goes back. On a phone, Start comparison is visible without scrolling.

For each plan, the user enters a monthly premium and their own estimate of yearly care costs for low, moderate and high use, in US dollars. Each estimate has a one-line made-up worked example, and Plan B asks for the same care levels as Plan A. The deductible and out-of-pocket limit are optional reference amounts in a separate box. The tool calculates:

```
annual estimated cost = 12 × monthly premium + estimated annual out-of-pocket costs
```

The deductible and limit are never added, so nothing is counted twice. Results show each plan's estimated cost at each level of use, with a "Lower" badge and which plan has the **lower estimated cost** and by how much. Print, Download and Edit come right after the result cards. Below them are an expandable chart and table, plus warnings when numbers look inconsistent. Print and Download produce the same branded summary, which fits one Letter or A4 page and reads well on a phone.

The welcome step has a "What you'll need" checklist and explains that both plans should cover the same people, the same 12 months and the same premium basis. "Try sample information" loads made-up numbers. If the user has already typed something, it asks before replacing it. Sample and edited-sample data are labeled on screen and in printed and downloaded summaries. Start over also asks for confirmation.

### Accessibility (target: WCAG 2.2 AA)

- At least 18px for all app text, labels, hints and buttons, and at least 48px for controls (inputs are 52px).
- Each hint sits under its label, linked with `aria-describedby`; there are no tooltip-only explanations. A focused error summary links to each problem field, and every field also shows its own error.
- Focus moves to each step's heading. Confirmation uses a native modal `<dialog>`. The header isn't sticky, so it can't cover the focused element.
- Text contrast is at least 4.5:1 and input borders at least 3:1 (measured by the tests). Progress is shown by shape and text, as well as color, and the chart uses a pattern as well as color.
- Works from 320px wide and at 200% zoom with no sideways scrolling; the table stacks when narrow. An optional "Larger text" button scales the app by about 20%. Reduced-motion preferences are respected.

## Privacy

The calculator runs in the browser. It doesn't use cookies, localStorage, analytics or third-party scripts, and it doesn't save or send what is typed. Values live only in the open page; refreshing or closing it clears them. The print and download files are built on the device.

The page wording promises only what the calculator does. The site hosting the tool may count visits (the HCX privacy notice is linked), and the web host logs ordinary requests. Session-recording tools could capture typed amounts, so they should be turned off on this page. See [docs/INTEGRATION.md](docs/INTEGRATION.md#privacy-when-hosted).

## Branding

The tool matches healthcoveragexperts.com and follows [docs/BRAND.md](docs/BRAND.md). It uses the original logo files from the live site (`assets/hcx-logo-mark.svg` and the favicons), never a redrawn version. Brand hierarchy: Health Coverage Xperts → Thrifty Insurance Services Inc. → "Insurance plans available through HealthMarkets." → HCX Insurance Cost Explorer. Future HCX tools can reuse `assets/hcx-brand.css` unchanged.

## Project layout

```
index.html                 Page: 4 steps, help, compliance text, social and WebApplication metadata
assets/hcx-brand.css       HCX brand system (scoped, reusable)
assets/hcx-logo-mark.svg   Approved logo mark (from the live site); favicons alongside
assets/*.webp, *.jpg       Supplied illustrations; social-preview.jpg is built from them
css/styles.css             App layout, scoped under .hcx-app
js/calc.js                 Calculation and validation (pure functions)
js/summary.js              Printable/downloadable summary document (pure function)
js/app.js                  Step flow, focus, validation messages, dialogs
tests/                     Unit tests, in-page browser checks, mock host page, CDP end-to-end runner, local test server
scripts/screenshots.js     Captures docs/screenshots and checks for console errors
scripts/build-hosting.js   Builds the clean hosting folder in dist/ (git-ignored)
scripts/make-social-preview.sh  Rebuilds assets/social-preview.jpg
docs/                      BRAND, METHODOLOGY, INTEGRATION, TEST-RESULTS, screenshots, v1.3 summary
```

## Setup

You need a modern browser (2023 or later, for `<dialog>` and container queries). Node.js 22+ and Chrome or Chromium are needed only for the tests, screenshots and hosting build. There are no npm dependencies, so there's nothing to install.

```bash
python3 -m http.server 8080      # or: npm start
# open http://localhost:8080/
```

Opening `index.html` straight from disk also works.

## Tests

```bash
npm test             # unit tests: calculation, validation, summary document
npm run test:ui      # in-page browser checks in headless Chrome, including a mock host website
npm run test:e2e     # real keyboard, Escape on dialogs, a11y tree, real download, print to PDF
AXE_PATH=/path/to/axe.min.js npm run test:e2e   # adds an axe-core WCAG 2.2 AA audit (axe is not a dependency)
npm run screenshots  # captures docs/screenshots/*.webp; fails on console errors or broken assets
npm run build:hosting  # dist/hcx-insurance-cost-explorer/: only the files the live page needs (deploys nothing)
```

Results from the latest run are in [docs/TEST-RESULTS.md](docs/TEST-RESULTS.md).

## Deployment and website integration

Do not publish, deploy or change repository visibility until HCX has approved the release. `npm run build:hosting` prepares the clean hosting folder. [docs/INTEGRATION.md](docs/INTEGRATION.md) covers the options: GitHub Pages, a folder on healthcoveragexperts.com, an iframe embed or an inline embed. It also covers styling and canonical and indexing choices. No deployment URL has been chosen.

## License

**Proposed: MIT, not yet in effect.** See [LICENSE-PROPOSED.md](LICENSE-PROPOSED.md). Until HCX approves public release, the repository stays private and all rights are reserved.
