# HCX brand system (v2)

The standard for every Health Coverage Xperts application. It is taken from the live site, healthcoveragexperts.com (stylesheet and rendered pages inspected 2026-12-20), and adjusted where the site's values fall short of WCAG 2.2 AA for an older audience. If the website changes, update `assets/hcx-brand.css` first, then this file.

v2 (Insurance Cost Explorer v1.3) scopes all element styles, so the file is safe to load inside the HCX website. It also uses larger minimum sizes, darker secondary text and input borders, and sentence-case labels.

## Reuse in a new HCX tool

1. Copy `assets/hcx-brand.css`, `assets/hcx-logo-mark.svg`, `assets/favicon.svg`, `assets/favicon.ico` and `assets/apple-touch-icon.png` unchanged.
2. Load `hcx-brand.css` before the tool's own CSS.
3. Put `class="hcx-scope"` on the tool's root element (and on a standalone header and footer). Element styles only apply inside `.hcx-scope`. Put standalone-page chrome rules (header, footer, skip link) under `body.hcx-page`, never on bare generic classes such as `.site-header`, so they can't touch a host website.
4. Copy the header lockup, the footer and the favicon `<link>` tags from this tool's `index.html`.
5. Write the tool's own layout under its own root class (this tool uses `.hcx-app`), using the `--hcx-*` tokens rather than raw hex values, and prefix ids with `hcx-`.
6. Keep the compliance lines (below) on every page.

## Brand hierarchy

| Level | Text | Where |
|---|---|---|
| Primary brand | **Health Coverage Xperts**. The logo reads "Health Coverage" above "Xperts." with a green period | Header and footer lockup, summary header, social image |
| Legal entity | **Thrifty Insurance Services Inc.** | Under the wordmark, in the © line |
| Affiliation | **Insurance plans available through HealthMarkets.** | Inside the tool's own disclosure block (so it stays when embedded), and in summaries. Always pair it with "Salman Mansoor is a licensed HealthMarkets agent." and links to /disclosures/ |
| Application | **HCX + plain name**, e.g. HCX Insurance Cost Explorer | App title bar, eyebrow, `<title>`, summaries, social image |

Never describe HCX as independent. Consumer tools also carry the educational disclaimer and "Not connected with or endorsed by the U.S. government…".

## Assets

| File | Use |
|---|---|
| `hcx-logo-mark.svg` | The approved ribbon "X" mark, copied from the live site. Always pair it with the wordmark text. Never redraw, recolor, stretch or rotate it. |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Copied as-is from the website. |
| `hcx-brand.css` | Tokens and shared components. |
| Illustrations (`*.webp`, `share-preview-background.jpg`) | Supplied by HCX for this tool: flat style in brand colors. Reuse them in related tools rather than adding stock photos. They're decorative, so give them `alt=""`. |
| `social-preview.jpg` | 1200×630 share image: supplied background, logo mark, wordmark and title. Rebuild with `scripts/make-social-preview.sh`. |

On dark backgrounds the mark sits in a white rounded tile (`.hcx-on-dark`). The wordmark turns white and the period turns `#9bdb6e`.

## Color

| Token | Hex | Use | Contrast on white |
|---|---|---|---|
| `--hcx-navy` | #003C71 | Footer, dark surfaces, headings in cards, first chart series | 12.6:1 |
| `--hcx-blue` | #0065BD | Wordmark, H1, links, focus ring, secondary buttons | 5.9:1 |
| `--hcx-cyan` | #009FDA | Accents and the second chart series. **Not for text** | 2.9:1 |
| `--hcx-green` | #009639 | Logo period, accent borders. **Not for body text** | 3.9:1 |
| `--hcx-green-strong` | #007C30 | Primary buttons, positive results text, H1 accent | 5.4:1 |
| `--hcx-paper` | #F7FBFD | Page background | |
| `--hcx-sky`, `--hcx-mint` | #E8F5FB, #F1FBEA | Info and success tints, table heads | |
| `--hcx-ink` | #263746 | Body text | 12.5:1 |
| `--hcx-muted` | #4A5D6B | Hints and secondary text. Darker than the site's #536675 for older readers | 6.8:1 |
| `--hcx-input-border` | #6B879C | Input and secondary-button borders. The site's #ADC2D1 fails the 3:1 non-text minimum | 3.8:1 |
| `--hcx-error` | #B13328 | Errors (always with text, never color alone) | 6.1:1 |

Charts use navy then cyan (with diagonal stripes, so the series differ by pattern too) on a sky track, separated by a 2px white gap. Always pair a chart with a table of the same numbers and hide the chart itself from screen readers.

## Type

- System sans (`-apple-system, BlinkMacSystemFont, 'Segoe UI'`), with no web fonts.
- Body, labels, hints and buttons are at least 18px (`1.125rem` on the tool root, `em` inside). Offer an optional "Larger text" toggle (about +20%).
- Headings are weight 600 with slight negative tracking. The H1 is blue.
- One accent per page: a few words of the H1 in *Georgia italic*, dark green (`<em>`).
- The eyebrow is sentence case, about 0.9em, weight 600, blue, with a short rule before it. **No tiny uppercase labels** in accessible tools. The website uses uppercase eyebrows. The tools don't.

## Components

- **Buttons:** pill shape, never uppercase (`text-transform: none` is set, so host-site rules can't uppercase them), at least 48px tall (52px for main actions), 2px border. Primary (`.hcx-btn`) is dark green, and there's one per view. Secondary (`.hcx-btn--secondary`) is white with blue text and a #6B879C border. Quiet (`.hcx-btn--quiet`) is an underlined text button for low-emphasis actions such as Start over.
- **Inputs** (`.hcx-input`): at least 52px tall, 2px #6B879C border, 9px radius, blue border and outline on focus. Put the label above the input, the hint under the label, then the error (prefixed "Error:") between the hint and the input, all linked with `aria-describedby`.
- **Error summary:** a 4px red border, a heading ("Please check N amounts"), one link per problem, and focus moved to it when the user tries to continue.
- **Cards:** white, 15px radius, a light border and the soft shadow `0 10px 36px rgba(0,60,113,.08)`.
- **Progress:** numbered circles. Done steps show ✓ in green, the current step is solid blue with a bold label, and there's a text "Step N of 4: Name" line. Screen readers hear "(completed)" and "(current step)".
- **Dialogs:** a native `<dialog>` opened with `showModal()`, with a heading, one sentence, Cancel (focused first) and a clearly worded confirm button.
- **Header:** white with a bottom rule. Not sticky, so it never covers focused content. The logo lockup sits on the left; "Return to HCX website" and "Contact HCX" on the right.
- **Disclosure block** (`.hcx-disclosure`, inside the tool): the affiliation, licensed-agent line, disclosure links and educational disclaimers. It travels with the tool when it's embedded, so a host page keeps its own single header and footer.
- **Footer** (standalone page only): navy, with the lockup, a one-line description, contact, disclosure and privacy links, and "© Thrifty Insurance Services Inc.". Text is at least 18px.
- **Logo link:** no `aria-label`. Its visible text is its name, plus a screen-reader-only "(home page)", which meets WCAG 2.5.3 Label in Name.
- **Badges** (`.hcx-badge`): a mint pill with dark-green text and border, at full text size, used for "Lower" in result cards. It's text, so the meaning doesn't rely on color.
- **Expandable sections:** `<details>` styled like the help items, with a summary at least 52px tall.

## Accessibility baseline (WCAG 2.2 AA)

Text contrast of at least 4.5:1 and non-text contrast of at least 3:1. A visible 3px focus ring that is never covered. Targets of at least 48px. Meaning shown by text or shape as well as color. No tooltip-only help. No horizontal scrolling from 320px wide or at 200% zoom. `prefers-reduced-motion` and `forced-colors` respected. A skip link, one H1 and labeled landmarks. Focus moved to new content on step changes. The tests in `tests/ui-check.html` measure sizes and contrast and can be reused in other tools.
