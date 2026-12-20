# v1.3 implementation summary

> **v1.3.1 update:** see the 1.3.1 entry in `CHANGELOG.md`. It covers mobile layout, worked examples, a responsive and printable summary, CSS isolation tested against a mock host site, corrected privacy wording, the hosting folder (`npm run build:hosting`), and new end-to-end and axe tests. The decision about dated Marketplace figures (item 5 below) is resolved: they were removed.

**What changed:** the single long form is now a four-step guided flow (Welcome → Plan A → Plan B → Results) for beginners and older adults. It uses the supplied illustrations, has a branded social preview and is ready for HCX review and website integration. The calculation engine and validation rules are the same as v1.2. Full detail is in `CHANGELOG.md`, and the design decisions are in `docs/superpowers/specs/2026-12-20-v1.3-guided-flow-design.md`.

**How it's built:** plain HTML, CSS and JavaScript, with no framework, no build step, no npm dependencies and no network calls. All steps live in one `<form>`, and each step is a `<section>` shown or hidden by `js/app.js`. Values stay in the inputs, so going back never loses them. `js/calc.js` (math and validation) and `js/summary.js` (print and download document) are pure functions and are unit-tested.

**Files touched:** `index.html`, `css/styles.css`, `assets/hcx-brand.css` (v2, scoped), `js/app.js` (rewritten), `js/calc.js` (estimate-order warning), `js/summary.js` (sample status, wording, same-basis note), `assets/social-preview.jpg` (new), `scripts/` (new), `tests/` (expanded) and all docs.

**Results:** `npm test` 20/20, `npm run test:ui` 103/103 with no console errors, and screenshots captured and inspected. See `docs/TEST-RESULTS.md`, including what was *not* tested: Safari, Firefox, real screen readers and real phones.

**Decisions for HCX before release:**

1. Where it will live: a folder on healthcoveragexperts.com (recommended), GitHub Pages or an iframe. Then add the canonical URL, `og:url` and an absolute `og:image` (`docs/INTEGRATION.md`).
2. The license (MIT is proposed only) and whether the repository stays private.
3. Whether the page will run analytics or session recording. If so, mask the inputs and update the privacy wording.
4. A review of the compliance text (affiliation, licensed-agent line, disclaimers) by whoever approves HCX marketing.
5. A yearly check of the dated Marketplace out-of-pocket figures, or removing them.
