# Changelog

## 1.3.1 (2026-12-20)

A focused refinement of v1.3. The design, branding, illustrations, guided steps and calculation engine are unchanged.

**Mobile and layout**
- The welcome step is shorter on phones. Start comparison and Try sample information now come before the short facts list, and the illustrations are smaller on narrow screens. On a 375 × 812 phone, both buttons are visible without scrolling. Text sizes are unchanged.
- Results: Print, Download and Edit Plan A/B come right after the result cards. Each card marks the lower plan with a "Lower" text badge.
- The chart and the cost table are expandable sections. They start closed on phones and narrow columns, and open when the tool is wide.
- The optional deductible and out-of-pocket fields sit in their own tinted, bordered box headed "Optional reference amounts", which says they are not added to the totals.
- Step buttons no longer use `column-reverse`. The primary button comes first in both the code and the display, so the visual order matches the keyboard focus order at every width.
- The layout uses container queries, so the tool adapts to its own width, including a narrow column on a wide host page.

**Clearer entry**
- Each low, moderate and high estimate has a one-line, made-up worked example in its hint.
- Plan A asks people to picture the care they might use. Plan B asks them to use the same care for each level, so both plans are compared on the same expected use.
- Required amounts say "(required)". The steps say all amounts are in US dollars.
- The plan-name hint now says not to enter personal or sensitive information.

**Print and download**
- The summary is responsive. Below 600px each table row becomes a labeled block, and the header wraps. There's no sideways scrolling at 320px.
- Print rules fit the summary on one Letter or A4 page with set margins, and rows don't split across pages.
- The small print is larger (15px notes, 14px footer). The summary footer now carries the full disclaimer, including the federal Medicare program wording.

**Website integration and privacy**
- All standalone-page CSS (`.site-header`, `.site-footer`, `.header-links`, the skip link) is scoped under `body.hcx-page`.
- The tool resets host-site element rules that would leak in: font sizes on `p`/`li`/`td`, uppercase headings and buttons, and `[hidden]`.
- The affiliation, licensed-agent line and disclaimers now live inside the app block, so an embed keeps them under the site's single header and footer. The standalone footer no longer repeats them.
- `?embed=1` hides the standalone header and footer for iframe use.
- Privacy wording now says what the calculator does: "The calculator doesn't save or send your amounts". It notes that the hosting site may count visits, and links to the HCX privacy notice. Session-recording masking attributes are on the app block as a backstop. `docs/INTEGRATION.md` recommends turning session recording off on this page.
- New `npm run build:hosting` builds `dist/hcx-insurance-cost-explorer/` with only the 13 files the page needs, and checks every reference.

**SEO and content**
- The heading now reads "Compare the yearly cost of two health insurance plans". `og:title` matches it, and the deployment comment shows the exact canonical, `og:url` and `og:image` tags to add.
- The dated 2026/2027 Marketplace dollar limits are removed. The help links to HealthCare.gov, which publishes the current limits.
- All 15 external links were checked (HTTP 200), including the `#healthmarkets` anchor on the HCX disclosures page.

**Accessibility fixes found by testing**
- The logo link's `aria-label` didn't contain its visible text (axe: label-content-name-mismatch, WCAG 2.5.3). It now uses its visible text plus a screen-reader-only "(home page)".
- The stacked mobile table now has explicit ARIA table roles, and every row has a row header for screen readers. The accessibility tree keeps the table, its 7 rows, 5 column headers and 24 cells when rows display as blocks.

**Testing**
- `npm run test:ui`: 156 checks (was 103), including a mock host website with conflicting CSS, tested at 1280px, at 375px and in a 420px column.
- The UI runner now fails when the browser doesn't launch or the page never finishes. It previously printed "PASS no console errors" in that case.
- New `npm run test:e2e`: trusted keyboard input (Tab, Enter, Space, Escape), Escape cancelling both confirmations, the accessibility tree of the mobile table, a real download opened from disk at 320, 375 and 1024px, and print-to-PDF on Letter and A4. An optional axe-core audit runs with `AXE_PATH`.
- Screenshots now include the expanded mobile results, the mock host embed and the downloaded summary at 320px and 1024px.

## 1.3.0 (2026-12-20)

A guided, senior-friendly version, ready for HCX review before website integration. The formula and validation rules are unchanged.

- **Guided flow:** four steps (Welcome, Plan A, Plan B, Results) with a progress bar and "Step N of 4". Back, Continue, See results and Edit Plan A/B amounts are explicit buttons, and nothing advances on its own. Amounts are kept when going back. Continue checks only the plan on screen and shows a focused error summary that links to each field.
- **Sample information:** "Try sample information" asks before replacing typed amounts. Sample and edited-sample data are labeled on screen and in the printed and downloaded summaries. Start over always asks first. Both use a native modal `<dialog>`.
- **Images:** the supplied hero image on the welcome step, the "prepare your information" image beside a "What you'll need" checklist, and a new 1200×630 social preview (`assets/social-preview.jpg`, 88 KB) built from the supplied background with the approved logo (`scripts/make-social-preview.sh`). Illustrations are decorative (`alt=""`), sized and lazy-loaded below the fold.
- **Accessibility (WCAG 2.2 AA target):** at least 18px for all app and footer text, at least 48px controls (52px inputs), 4.5:1 text contrast, input borders darkened to 3.8:1, sentence-case labels instead of tiny uppercase, hints written under labels (no tooltips), a pattern as well as color in the chart, a table that stacks when narrow, works at 320px and 200% zoom, an optional "Larger text" toggle, and reduced motion. The header is no longer sticky, so it can't hide focused fields.
- **Calculator:** a new warning when low > moderate or moderate > high. Results say "has the lower estimated cost, by $X" and never recommend a plan. The same-people, same-12-months, same-premium-basis rule is explained on the welcome step, Plan B step and summary. The 2026/2027 Marketplace out-of-pocket limits were re-checked on HealthCare.gov and dated in the help.
- **Help:** an optional section with how to estimate costs, what the out-of-pocket limit doesn't cover, insurance terms and what the tool doesn't do. The header has "Return to HCX website" and "Contact HCX" links.
- **SEO and integration:** a clearer title and description, Open Graph and Twitter tags, `WebApplication` schema, relative paths, and all CSS scoped under `.hcx-scope` and `.hcx-app` with `hcx-` ids. There's no tracking. The new `docs/INTEGRATION.md` covers GitHub Pages, hosting at a path on the HCX site, iframe and inline embeds, canonical and indexing, and privacy limits once hosted. No deployment URL is set.
- **Brand system v2:** `assets/hcx-brand.css` is scoped and reusable, with a new quiet button and accessible token values. `docs/BRAND.md` is updated.
- **Tests:** 20 unit tests (+3: estimate order, 500 random consistency checks, long names) and 103 browser checks (was 62). The browser checks cover step navigation, focus, preserved values, required fields, explicit zeros, both confirmations, keyboard use, print and download content, 320/375/640/768/1024/1280px layouts, text size, target size, contrast, assets, metadata and storage. A new `npm run screenshots` captures `docs/screenshots/` and fails on console errors or broken assets.
- **Unchanged:** `12 × monthly premium + estimated out-of-pocket`, the deductible and out-of-pocket limit stay reference-only, the strict validation rules, the disclaimers, the brand hierarchy and the privacy behavior (nothing stored or sent).

## 1.2.0 (2026-12-20)

HCX branding update.

- Matches healthcoveragexperts.com: the official ribbon logo mark and "Health Coverage / Xperts." wordmark in the header and footer, the site's favicons, system sans headings with a green Georgia-italic accent, eyebrow labels, a green pill primary button and outlined secondary buttons, shadowed cards, the site's input style and a navy footer.
- Brand hierarchy shown throughout: Health Coverage Xperts → Thrifty Insurance Services Inc. → "Insurance plans available through HealthMarkets." → HCX Insurance Cost Explorer.
- Branding assets stored locally in `assets/`: `hcx-brand.css` (shared tokens and components), `hcx-logo-mark.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`.
- Consistent palette: plans in blue and green, chart series in navy and cyan, results in green, errors in the site's red.
- The download is now a branded, printable, self-contained HTML summary (was plain text), built by the new `js/summary.js`.
- Solid sticky header, plus scroll padding so error links don't land under it.
- `docs/BRAND.md`: the brand standard for future HCX apps.
- Tests: 17 unit tests (+4 for the summary), 62 browser checks (+15 for branding). The test server now serves SVG, PNG and ICO types.
- Unchanged: calculations, validation, disclaimers, sources, privacy.

## 1.1.0 (2026-12-20)

Fixes from code review.

- Blank required amounts are no longer treated as $0. Monthly premium and the three yearly estimates are required. Enter 0 explicitly. Deductible and out-of-pocket limit stay optional references.
- Comparison, chart, table and download stay locked until every required amount on both plans is valid.
- Strict currency parsing: optional `$`, correct thousands commas, up to 2 decimals, finite values from $0 to $1,000,000 per field. Malformed, negative and out-of-range values get specific messages.
- Inline field errors linked with `aria-describedby` and `aria-invalid`, an error list whose links move focus to the field, a `role="status"` progress line, `required` on required inputs, and a keyboard-focusable scroll region for the table.
- New "How to estimate low, moderate and high use" section with a clearly hypothetical worked example (HealthCare.gov source).
- Responsive fixes for 320px screens. No horizontal page overflow at 320, 375, 768 and 1280px.
- `npm test` now runs `node --test tests/calc.test.js`. 13 calculation tests (was 7), plus `npm run test:ui` with 47 headless browser checks.
- The MIT license is now marked as proposed (`LICENSE-PROPOSED.md`, `"license": "UNLICENSED"`) until HCX approves release.
- Unchanged: formula, branding, HealthCare.gov sources, privacy (no storage or network), compliance disclosures.

## 1.0.0 (2026-12-20)

First version.
