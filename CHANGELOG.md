# Changelog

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
