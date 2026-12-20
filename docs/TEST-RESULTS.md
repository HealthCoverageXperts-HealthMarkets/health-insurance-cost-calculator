# Test results: v1.3.1

Run on 2026-12-20 with Node v26.15.0, Google Chrome 159.0.8154.58 (headless) and axe-core 4.14.1, on Linux. These are the actual outputs; unit-test timings are trimmed.

## Summary

| Command | Result |
|---|---|
| `npm test` | **20 passed, 0 failed** |
| `npm run test:ui` | **156 passed, 0 failed**, plus no console errors |
| `AXE_PATH=… npm run test:e2e` | **52 passed, 0 failed**, including 12 axe-core WCAG 2.2 A/AA audits with 0 violations |
| `npm run screenshots` | 14 screenshots; no console errors, exceptions or failed requests |
| `npm run build:hosting` | 13 files, 284 KB; all 12 local references resolve. The built folder was also loaded in headless Chrome: flow worked, images loaded, no errors |
| External links | 15 of 15 return HTTP 200, including `disclosures/#healthmarkets` (the anchor exists) and `privacy/` |

The UI runner was checked against a broken browser (`CHROME=/bin/false npm run test:ui`). It now prints `FAIL browser run did not complete` and exits 1. Before this fix it could print `PASS no console errors` in that case.

## `npm test`

```
✔ strict currency parsing accepts well-formed amounts
✔ malformed currency is rejected as format errors
✔ negative amounts get their own message
✔ extreme and non-finite values are rejected
✔ blank required fields are errors, never treated as zero
✔ deductible and out-of-pocket limit are optional
✔ explicit zero entries are valid
✔ annual premium is 12 × monthly without float drift
✔ deductible and out-of-pocket limit are never added to the total (no double counting)
✔ comparePlans reports lower plan and difference per scenario
✔ warnings: estimate above limit and deductible above limit
✔ reset state: blank amounts, default names, comparison disabled
✔ sample data is complete and valid
✔ warns when low, moderate and high estimates are out of order
✔ calculations are consistent: totals = premiums + out-of-pocket, difference = |A − B|, for random valid inputs
✔ long plan names do not affect calculations
✔ inline summary logo matches the stored brand asset
✔ summary carries the brand hierarchy, totals and disclosures
✔ blank optional fields show as not entered; sample label only for sample data
✔ plan names are escaped
ℹ tests 20
ℹ pass 20
ℹ fail 0
```

## `npm run test:ui`

This runs in-page checks on the real `index.html` in iframes, plus `tests/embed-mock.html`, a mock host website with conflicting CSS that injects the real app block.

```
PASS mobile 320: no horizontal overflow on any step (long names, huge values, larger text)
PASS mobile 320: results table fits without sideways scrolling
PASS mobile 375: no horizontal overflow on any step (long names, huge values, larger text)
PASS mobile 375: results table fits without sideways scrolling
PASS tablet 768: no horizontal overflow on any step (long names, huge values, larger text)
PASS tablet 768: results table fits without sideways scrolling
PASS laptop 1024: no horizontal overflow on any step (long names, huge values, larger text)
PASS laptop 1024: results table fits without sideways scrolling
PASS desktop 1280: no horizontal overflow on any step (long names, huge values, larger text)
PASS desktop 1280: results table fits without sideways scrolling
PASS 200% zoom of 1280 (640 CSS px): no horizontal overflow on any step (long names, huge values, larger text)
PASS 200% zoom of 1280 (640 CSS px): results table fits without sideways scrolling
PASS app script loaded without errors (HCXApp exposed)
PASS starts on step 1 only
PASS progress marks step 1 current with aria-current
PASS visible "Step 1 of 4" text
PASS hero image loaded
PASS preparation image loaded
PASS "What you'll need" checklist present
PASS decorative images have empty alt
PASS same-basis explanation shown
PASS Start comparison is visible without scrolling on a 375 × 812 phone
PASS heading names health insurance cost comparison
PASS no promise that typing is never sent anywhere
PASS no dated Marketplace dollar limits
PASS affiliation and disclaimers are inside the app block (travel with an embed)
PASS no flex reversing anywhere in the app (visual order = focus order)
PASS Start comparison opens step 2 (Plan A)
PASS required amounts say (required); optional ones say (optional)
PASS amounts are stated in US dollars
PASS plan-name hint warns against personal or sensitive information
PASS each estimate has a short worked example in its hint
PASS optional reference amounts are a separate, visibly boxed group
PASS step buttons: primary first in focus order and shown first
PASS focus moves to the Plan A heading
PASS progress: step 1 done, step 2 current
PASS completed step announced in text, not color only
PASS blank required fields block Continue (stays on step 2)
PASS error summary shown and focused
PASS error summary lists the 4 required amounts only
PASS optional fields not flagged
PASS field error linked by aria-describedby
PASS field error text is plain and specific
PASS error summary link focuses its field
PASS malformed amount gets a format error
PASS negative amount rejected
PASS out-of-range amount rejected
PASS error summary clears once fixed
PASS yearly premium shows for explicit 0
PASS explicit zeros are valid: moves to step 3
PASS focus moves to the Plan B heading
PASS Plan B asks for the same care levels as Plan A
PASS hidden step controls are not reachable
PASS Back returns to Plan A
PASS values preserved after Back
PASS See results opens step 4
PASS focus moves to the results heading
PASS results match the calculation engine
PASS uses "lower estimated cost" wording
PASS never says "best" or recommends a plan
PASS long plan name shown in full
PASS table has 6 plan rows
PASS Print, Download and Edit come right after the result cards
PASS chart and table are expandable and start closed on a phone
PASS lower plan marked with a text badge, not color alone
PASS table keeps explicit table roles when stacked (rows, row headers, cells)
PASS stacked table rows show their column labels
PASS chart hidden from screen readers, table available
PASS no sample label for own numbers
PASS Edit Plan A amounts opens step 2 with values kept
PASS back to results after editing
PASS Edit Plan B amounts opens step 3 with values kept
PASS print produces the branded summary
PASS download produces the same summary as print
PASS summary has totals and disclosures
PASS summary has no sample label for own numbers
PASS summary keeps cost assumptions and all disclaimers
PASS summary sets paper margins and keeps rows whole
PASS downloaded summary fits a 320px screen without sideways scrolling
PASS downloaded summary fits a 375px screen without sideways scrolling
PASS downloaded summary fits a 800px screen without sideways scrolling
PASS Start over asks for confirmation
PASS cancel keeps everything
PASS Back from Plan A returns to welcome
PASS sample asks before replacing entered data
PASS cancel keeps entered data and step
PASS confirm loads sample and opens Plan A
PASS sample label visible
PASS sample results match known totals
PASS printed summary marks sample information
PASS editing sample switches label to edited sample
PASS downloaded summary marks edited sample
PASS estimate-order warning shown when low > moderate
PASS confirm Start over returns to welcome
PASS reset clears every amount (blank, not 0)
PASS reset restores default names
PASS reset clears the sample label
PASS reset leaves no errors showing
PASS after reset, blank fields are required again
PASS every action is a native button or link
PASS no positive tabindex
PASS every visible input has a visible label
PASS every amount has its hint linked
PASS dialog is a native modal dialog with a heading
PASS help is on the page, not in tooltips
PASS help link opens the estimating guide and focuses it
PASS header links back to HCX and to contact
PASS all app text, labels and buttons are at least 18px
PASS visible buttons, inputs and help toggles are at least 48px tall
PASS text contrast at least 4.5:1 (plan step, help open)
PASS text contrast at least 4.5:1 (results step)
PASS input borders have at least 3:1 contrast
PASS Larger text option enlarges text and reports its state
PASS ?embed=1 hides the standalone header and footer (host keeps one of each)
PASS without ?embed=1 the standalone header and footer show
PASS embed 1280: host header, nav and footer keep the host's own styles
PASS embed 1280: one header and one footer on the page
PASS embed 1280: only the welcome step shows despite host [hidden] rules
PASS embed 1280: flow works and shows the sample totals
PASS embed 1280: app controls stay at least 48px despite host button/input rules
PASS embed 1280: app text stays at least 18px despite host font rules
PASS embed 1280: no horizontal overflow
PASS embed 1280: host uppercase rules do not reach app buttons or headings
PASS embed 1280: disclosures present inside the embedded app
PASS embed 1280 in a 420px column: host header, nav and footer keep the host's own styles
PASS embed 1280 in a 420px column: one header and one footer on the page
PASS embed 1280 in a 420px column: only the welcome step shows despite host [hidden] rules
PASS embed 1280 in a 420px column: flow works and shows the sample totals
PASS embed 1280 in a 420px column: app controls stay at least 48px despite host button/input rules
PASS embed 1280 in a 420px column: app text stays at least 18px despite host font rules
PASS embed 1280 in a 420px column: no horizontal overflow
PASS embed 1280 in a 420px column: host uppercase rules do not reach app buttons or headings
PASS embed 1280 in a 420px column: result cards stack in one column to fit the column
PASS embed 1280 in a 420px column: disclosures present inside the embedded app
PASS embed 375: host header, nav and footer keep the host's own styles
PASS embed 375: one header and one footer on the page
PASS embed 375: only the welcome step shows despite host [hidden] rules
PASS embed 375: flow works and shows the sample totals
PASS embed 375: app controls stay at least 48px despite host button/input rules
PASS embed 375: app text stays at least 18px despite host font rules
PASS embed 375: no horizontal overflow
PASS embed 375: host uppercase rules do not reach app buttons or headings
PASS embed 375: disclosures present inside the embedded app
PASS logo in header and footer from assets/
PASS page shows "Thrifty Insurance Services Inc."
PASS page shows "Insurance plans available through HealthMarkets."
PASS page shows "HCX Insurance Cost Explorer"
PASS page shows "Salman Mansoor is a licensed HealthMarkets agent."
PASS never calls HCX independent
PASS all local stylesheets, icons and the social image load
PASS all asset paths are relative
PASS WebApplication schema present
PASS title and meta description present
PASS exactly one h1
PASS only local scripts (no tracking)
PASS nothing from the app stored in the browser

156 passed, 0 failed
PASS no console errors
```

## `npm run test:e2e` (with `AXE_PATH` set to axe-core 4.14.1)

This drives headless Chrome over the DevTools protocol. Key presses are trusted input events, as from a real keyboard. The download is saved to disk and opened from there.

```
PASS keyboard: first Tab reaches the skip link
PASS keyboard: Tab reaches Start comparison, before Try sample information
PASS keyboard: Enter on Start comparison opens Plan A and focuses its heading
PASS keyboard: Plan A fields come in reading order, then Continue
PASS keyboard: Continue with blanks keeps you on Plan A and focuses the error summary
PASS keyboard: Enter on an error link moves focus to that field
PASS keyboard: Back comes after Continue in focus order
PASS keyboard: typed amounts accepted; Plan B opens with focus on its heading
PASS keyboard: See results opens results with focus on the heading
PASS keyboard-entered amounts give the expected totals
PASS keyboard: after the results heading, focus goes Print, Download, Edit A, Edit B, Start over
PASS keyboard: the chart and table toggles come next
PASS keyboard: Enter toggles the chart section (starts open on desktop)
PASS dialog: Start over opens a modal dialog with focus on Cancel
PASS dialog: Escape closes it, keeps you on results and keeps every amount
PASS dialog: focus returns to Start over after Escape
PASS keyboard: Back from Plan A returns to the welcome step
PASS dialog: Try sample information over typed data asks first
PASS dialog: Escape cancels the sample; typed amounts kept
PASS dialog: Tab to the confirm button and Enter loads the sample
PASS keyboard: every focused control showed a visible focus ring
PASS keyboard: Space toggles Larger text
PASS a11y tree (375px, rows stacked as blocks): still one table named "Cost breakdown by level of care"
PASS a11y tree: 7 rows, 5 column headers, 24 cells
PASS a11y tree: every data row has a named row header (Low/Moderate/High use)
PASS download: pressing Download saves hcx-cost-comparison.html
PASS download: file is a self-contained HTML page with no external resources
PASS downloaded file opened from disk at 320px: no sideways scrolling
PASS downloaded file at 320px: sample label, totals and disclosures visible
PASS downloaded file at 320px: makes no network requests
PASS downloaded file opened from disk at 375px: no sideways scrolling
PASS downloaded file at 375px: sample label, totals and disclosures visible
PASS downloaded file at 375px: makes no network requests
PASS downloaded file opened from disk at 1024px: no sideways scrolling
PASS downloaded file at 1024px: sample label, totals and disclosures visible
PASS downloaded file at 1024px: makes no network requests
PASS downloaded file: smallest text is at least 14px
PASS print to PDF (Letter): 1 page(s), every total and every disclaimer is on the paper
INFO print to PDF (Letter): saved <tmp>/summary-Letter.pdf (1 page(s), widest text line 123 chars)
PASS print to PDF (A4): 1 page(s), every total and every disclaimer is on the paper
INFO print to PDF (A4): saved <tmp>/summary-A4.pdf (1 page(s), widest text line 119 chars)
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, welcome: no violations (23 rules passed)
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, plan A with errors: no violations (29 rules passed)
INFO axe 375px plan A with errors: needs manual review: color-contrast x1
INFO axe 375px plan A with errors: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, plan B (sample): no violations (26 rules passed)
INFO axe 375px plan B (sample): needs manual review: color-contrast x2
INFO axe 375px plan B (sample): best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, results, chart and table open: no violations (32 rules passed)
INFO axe 375px results, chart and table open: needs manual review: color-contrast x3
INFO axe 375px results, chart and table open: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, results, larger text: no violations (25 rules passed)
INFO axe 375px results, larger text: needs manual review: color-contrast x3
INFO axe 375px results, larger text: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 375px, confirm dialog open: no violations (14 rules passed)
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, welcome: no violations (23 rules passed)
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, plan A with errors: no violations (29 rules passed)
INFO axe 1280px plan A with errors: needs manual review: color-contrast x1
INFO axe 1280px plan A with errors: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, plan B (sample): no violations (26 rules passed)
INFO axe 1280px plan B (sample): needs manual review: color-contrast x2
INFO axe 1280px plan B (sample): best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, results, chart and table open: no violations (32 rules passed)
INFO axe 1280px results, chart and table open: needs manual review: color-contrast x3
INFO axe 1280px results, chart and table open: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, results, larger text: no violations (32 rules passed)
INFO axe 1280px results, larger text: needs manual review: color-contrast x3
INFO axe 1280px results, larger text: best-practice notes: page-has-heading-one x1
PASS axe 4.14.1 WCAG 2.2 A/AA, 1280px, confirm dialog open: no violations (14 rules passed)
PASS no console errors, exceptions or failed requests

52 passed, 0 failed
```

The "needs manual review" contrast items are the three progress-step circles. axe can't measure them because they contain only ✓ or a digit. Done steps are white on #007C30 (5.4:1). Upcoming steps show a digit in the muted color on white, which passes 4.5:1. `page-has-heading-one` is a best-practice note, not a WCAG failure: on steps 2 to 4 the only `<h1>` is on the hidden welcome step, and each step's heading is an `<h2>`.

## Screenshots and manual inspection

`npm run screenshots` saved these to `docs/screenshots/`:

| File | Shows |
|---|---|
| desktop-1280-welcome, mobile-375-welcome | Welcome step. On a 375 × 812 phone, Start comparison and Try sample information are both above the fold (a test asserts this) |
| desktop-1280-plan-a-errors | Error summary and field errors |
| desktop-1024-plan-b, mobile-375-plan-a | Plan entry: (required) labels, US-dollar wording, worked examples, privacy note on the plan name, the boxed optional amounts |
| desktop-1280-results, tablet-768-results, mobile-375-results | Results: cards with "Lower" badges, then Print, Download and Edit, then the expandable chart and table |
| mobile-375-results-expanded | Chart and stacked table opened on a phone |
| mobile-320-results-larger-text | Narrowest phone with Larger text on |
| zoom-200-1280-results | 200% zoom simulated as a 640px viewport at 2× |
| embed-mock-host-1024-results | Tool inside the mock host site: host header and footer unchanged, app styling intact |
| summary-mobile-320, summary-desktop-1024 | The downloaded summary document on a phone and a desktop |

I looked at each one, and at the Letter and A4 PDFs rendered as images. Problems found that way and fixed in this release:

- Host `button { text-transform: uppercase }` turned the app's buttons into all caps.
- A host `p { font-size: 13px }` rule shrank the app's text.
- A host `[hidden] { display: block }` rule showed every step at once.
- The Plans table in the summary lost its right-aligned numbers.
- The printed summary ran onto a second page on Letter paper.

## Real browser (desktop Chrome)

The app was opened in desktop Chrome through the Claude in Chrome extension at a 1280px window. That tool can't send browser zoom shortcuts (Ctrl+=), so 200% browser zoom couldn't be set there. CSS `zoom: 2` was applied instead: no sideways scrolling on any step, and the table stacked.

That check exposed a real problem. Media queries still saw a wide window, so the result cards were squeezed into three 161px columns. The same thing would happen in a narrow column on a host page. The layout now uses container queries, and a 420px-column embed test covers it.

## Limitations (not tested)

- **Firefox and Safari:** not installed here, and Safari doesn't run on Linux. Only Chrome 159 was tested. Check both on real devices, especially iOS Safari (the `<dialog>` element, container queries and the download behavior).
- **Real browser zoom:** 200% was tested as a 640px viewport at 2× scale (headless), and as CSS zoom in desktop Chrome. Zooming with Ctrl+= wasn't tested.
- **The browser's print dialog** wasn't opened, because a print dialog would block the automation. Print output was tested with Chrome's print-to-PDF (`Page.printToPDF`, the same layout engine) on Letter and A4. The Print button's code path (a hidden iframe calling `print()`) is covered by intercepting it.
- **Screen readers:** no NVDA, JAWS, VoiceOver or TalkBack testing. The accessibility tree, roles, names, focus moves and live regions are checked, not how they're announced.
- **Real phones:** only emulated viewports.
- **Host-site CSS** that uses `!important` or targets the tool's ids can still override it. The mock host covers common element and class rules only.
- **axe-core** was downloaded to a scratch folder for this run and isn't part of the project. Without `AXE_PATH`, `test:e2e` skips the audit and says so.
