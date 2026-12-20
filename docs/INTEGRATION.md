# Website integration guide

The tool is a static site: HTML, CSS, JavaScript and images, with no server code, no build step and no third-party requests. No final URL has been chosen, so the examples use `<FINAL-URL>` as a placeholder. **Do not deploy until HCX approves.**

## The hosting folder

```bash
npm run build:hosting
```

This creates `dist/hcx-insurance-cost-explorer/` with only the 13 files the page uses: `index.html`, `css/`, `js/` and the 8 files in `assets/` it references (284 KB). It leaves out `.git`, `.claude`, `tests/`, `scripts/`, `docs/`, Markdown and package files, and the unused source image `share-preview-background.jpg`. The build fails if the page references a file that isn't in the folder, or if the folder holds a file the page never uses. The `dist/` folder is git-ignored. Building it deploys nothing.

## Option 1: a folder on healthcoveragexperts.com (recommended)

Upload the contents of `dist/hcx-insurance-cost-explorer/` to a folder such as `/tools/insurance-cost-explorer/`. All paths are relative, so the folder name doesn't matter. This is best for search, because the tool and any links it earns count toward the main domain. Then:

1. In `index.html`, follow the comment in `<head>`: add `<link rel="canonical" href="<FINAL-URL>">` and `<meta property="og:url" content="<FINAL-URL>">`, and change `og:image` to the absolute URL of `assets/social-preview.jpg`. Social networks ignore relative image paths.
2. Add the page to the site's XML sitemap and link to it from a relevant page.

## Option 2: GitHub Pages

GitHub Pages serves a repository at `https://<org>.github.io/health-insurance-cost-calculator/`, and the relative paths work under that sub-path. Notes:

- The repository is private. Pages for a private repository needs a paid GitHub plan, and **the published site is public** even when the repository isn't. Turning Pages on is a release, so it needs HCX approval.
- Publishing from a branch publishes everything in it, including `tests/` and `docs/`. To publish only the app, publish `dist/hcx-insurance-cost-explorer/`, for example with a GitHub Actions Pages workflow that runs `npm run build:hosting` and uploads that folder. Set this up at release time.
- If the tool will also live on healthcoveragexperts.com, avoid two indexed copies. Either point the GitHub copy's canonical link to the HCX URL, or add `<meta name="robots" content="noindex">` to it.

## Option 3: iframe embed

Host the tool (Option 1 or 2), then place it in an HCX page with `?embed=1`:

```html
<iframe src="<FINAL-URL>?embed=1" title="HCX Insurance Cost Explorer: compare two health insurance plans' yearly costs"
        style="width:100%;min-height:1600px;border:0" loading="lazy"></iframe>
```

`?embed=1` hides the tool's own header and footer, so the page shows only the website's header and footer. The affiliation, licensed-agent line and disclaimers stay visible, because they are part of the app block. The iframe keeps styles fully separate. The trade-offs:

- The frame has a fixed height. The steps vary in length, so allow about 1,600px, or more for phones.
- Search engines credit the framed URL, not the host page.

## Option 4: inline embed in a site page

Use this when the tool should sit in the page itself, under the site's own header and footer.

1. Load the styles in `<head>` and the scripts before `</body>`:
   ```html
   <link rel="stylesheet" href="/tools/insurance-cost-explorer/assets/hcx-brand.css">
   <link rel="stylesheet" href="/tools/insurance-cost-explorer/css/styles.css">
   <script src="/tools/insurance-cost-explorer/js/calc.js"></script>
   <script src="/tools/insurance-cost-explorer/js/summary.js"></script>
   <script src="/tools/insurance-cost-explorer/js/app.js"></script>
   ```
2. Copy the `<div class="hcx-app hcx-scope" id="hcx-cost-explorer" data-hcx-app …>…</div>` block from `index.html` into the page, and change its image paths (`assets/…`) to the folder path. Don't copy the standalone header or footer. The block already contains the affiliation, licensed-agent line and educational disclaimers, so the page keeps one header and one footer and still carries the disclosures.
3. The welcome step's heading is the page's `<h1>`. Don't add a second `<h1>` above the tool, or change the tool's heading to `<h2>` if the page already has one.

Only one copy of the tool can be on a page, because its ids must be unique.

### Styling and conflicts

- **Nothing from the tool styles the host page.** The standalone header, footer and skip-link rules only apply under `body.hcx-page`. That covers generic class names such as `.site-header`, `.site-footer` and `.header-links`. App rules are scoped under `.hcx-app` (or `.hcx-scope`), and every class and id starts with `hcx-`. The only global declarations are the `--hcx-*` custom properties on `:root`.
- **Host rules are kept out of the tool.** The tool resets the common element rules that would otherwise leak in: font sizes on `p`/`li`/`td`, `text-transform` on headings and buttons, and `[hidden] { display: … }`. Its buttons and inputs keep their 48px+ sizes even if the site styles `button` or `input`.
- **Layout follows the tool's own width.** The tool uses container queries, so in a narrow column on a wide page its cards stack as they would on a phone.
- **Tested** against `tests/embed-mock.html`, a mock host page with conflicting rules that injects the real app block. The checks run at 1280px, at 375px and in a 420px column. They confirm the host header and footer keep their own styles, there's one header and one footer, the flow works, text stays at least 18px, controls stay at least 48px, nothing is uppercased and nothing overflows.
- **Still possible:** host rules that use `!important`, or that target the tool's own elements by id, can win. After embedding, check the page with `npm run test:ui` adapted to the real page, or by eye.

## Canonical and indexing summary

| Setup | Canonical | Index? |
|---|---|---|
| Only on healthcoveragexperts.com | Its own URL | Yes, and add it to the sitemap |
| Only on GitHub Pages | Its own URL | Yes |
| Both | Both point to the HCX URL | Mark the GitHub copy `noindex` |
| iframe on a site page | The framed URL | The host page indexes only its own text |

The page already has a descriptive title and `<h1>`, a meta description, Open Graph and Twitter tags, a `WebApplication` schema and a branded 1200×630 social image. Don't add review or rating markup unless the reviews are real.

## Privacy when hosted

The calculator itself never stores or sends what is typed: no cookies, no localStorage and no network requests. The on-page wording says exactly that ("The calculator doesn't save or send your amounts"). It deliberately doesn't promise that nothing on the page can see the amounts, because the page it runs on may add tools that can. In the help section, the wording also says the hosting site may count visits, and links to the [HCX privacy notice](https://healthcoveragexperts.com/privacy/). That notice says the site may use Google Analytics and excludes form entries.

- **Session recording, heatmaps and replay tools: turn them off on this page.** They can capture the amounts people type. As a backstop only, the app block carries `data-clarity-mask="true"`, `data-hj-suppress` and `data-private`, which ask Microsoft Clarity, Hotjar and LogRocket to mask it. Other tools need their own settings, and masking isn't guaranteed.
- **Analytics:** page views are fine. Don't send field values, plan names or results as events or URL parameters. The tool doesn't put any of these in the URL.
- **Server logs:** any host records normal request data (IP address, browser, time) when the page loads.
- **Browser extensions** can read any page and are outside HCX's control.

## Updating

- If the website's colors or logo change, update `assets/` first (see `docs/BRAND.md`), then run `npm test`, `npm run test:ui`, `npm run test:e2e` and `npm run screenshots`.
- To rebuild the social image after a title change, run `bash scripts/make-social-preview.sh`. It needs ImageMagick 7 and the Noto Sans fonts.
- The help no longer quotes yearly Marketplace dollar limits. It links to HealthCare.gov, which publishes the current figures, so there's nothing to update each year.
