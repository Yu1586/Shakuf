# Site surface inventory (Phase 1)

Snapshot of `site/` on branch `redesign/phase-1` at commit `6e8453e` (2026-12-06). Read-only inventory: no site file was changed to produce it.

**Method notes**

- Line numbers are `file:line` in the repo as of this commit. Pages are under `site/`, so `index.html:131` means `site/index.html:131`.
- **Word counts.** "Prose" counts whitespace-separated tokens of visible text in each `<section>`. It excludes `<pre>` code, `aria-hidden` subtrees (the hero drawing, outcome samples), `.sr-only` text and code-bar labels. Code-block words are given separately as `+N code`. Raw counts (all text) are in brackets where they differ a lot.
- **Measurements.** Headless Chrome 1x, served by a throwaway local static server outside the repo. The server injected a measuring script into the HTML responses only. Viewports measured: 768, 1024, 1280, 1440 and 1920 CSS px. Headless Chrome would not go below a 518px viewport, so 320 and 375 are **computed from the CSS, not measured**.
- Root font size is the browser default (16px); `body` is 17px. All rem values below assume 16px.

---

## 0. Site map

| URL | File | Lines | `<html>` | `<body>` / `<main>` class | Prose words in `<main>` | Partials injected |
|---|---|---|---|---|---|---|
| `/` | `site/index.html` | 422 | `lang="he" dir="rtl"` | `has-motion` / none | 562 (raw 725) | HEAD_ASSETS, HEADER, COMPLIANCE_TABLE, FOOTER |
| `/setup/` | `site/setup/index.html` | 714 | he / rtl | none / none | 1,958 + 520 code (raw 2,625) | HEAD_ASSETS, HEADER, FOOTER |
| `/changelog/` | `site/changelog/index.html` | 755 | he / rtl | none / `prose` | 3,119 | HEAD_ASSETS, HEADER, FOOTER |
| `/disclaimer/` | `site/disclaimer/index.html` | 271 | he / rtl | none / `prose` | 497 | HEAD_ASSETS, HEADER, COMPLIANCE_TABLE, FOOTER |
| `/terms/` | `site/terms/index.html` | 306 | he / rtl | none / `prose` | 770 | HEAD_ASSETS, HEADER, FOOTER |
| `/accessibility/` | `site/accessibility/index.html` | 200 | he / rtl | none / `prose` | 382 | HEAD_ASSETS, HEADER, FOOTER |
| `/en/` | `site/en/index.html` | 212 | `lang="en" dir="ltr"` | none / `prose` | 418 + 3 code | HEAD_ASSETS only (own header and footer, hand-written) |
| 404 (any unknown path) | `site/404.html` | 110 | he / rtl | none / none | 20 | HEAD_ASSETS, HEADER, FOOTER |
| `/_og/` (not a page) | `site/_og/index.html` | 55 | he / rtl | n/a | n/a | none; renders the 1200x630 share image |

Other files in `site/`: `style.css` (703 lines, the only stylesheet), `app.js` (186 lines), `shakuf.js` (the widget bundle v0.4.2, 478 lines minified) + `shakuf.js.map`, `_headers`, `robots.txt`, `sitemap.xml`, `llms.txt`, `favicon.svg`, `favicon-48.png` (48x48), `apple-touch-icon.png` (180x180), `og/home.png` (1200x630), `fonts/` (5 woff2 + 3 OFL licences), `_partials/` (4 partials).

Every page ends with the same two scripts, both `defer`, in this order: `/app.js?v=f9478d54`, then `/shakuf.js` with `data-statement-url="/accessibility/" data-accent="#1e4fd8"`. Example: `index.html:419-420`.

---

## 1. Global chrome (shared by every page)

### 1.1 Skip link
- `<a class="skip" href="#main">דילוג לתוכן</a>`, the first element in `<body>` on every page (`index.html:81`). On /en/ it reads `Skip to content` (`en/index.html:46`).
- **States.** Off-screen at `top:-80px`. On `:focus` it moves to `top:12px`, inline-start 12px, `z-index:60`, ink background, white bold text (`style.css:116-121`). The global `:focus-visible` rule at `style.css:129` comes later at equal specificity, so the focused skip link's radius becomes 6px, not the 12px set at :118.
- Target: `<main id="main">` on all pages.

### 1.2 Site header (partial `site/_partials/header.html`)
Injected into 7 pages (all but /en/). The 7 copies are byte-identical to the partial, ignoring the per-page `aria-current`.

Source order: brand → checkbox `#nav-open` → `label.nav-toggle` → `nav#site-nav` (link list + motion toggle) → install button. The partial comment describes this order at `header.html:9-12`.

| Element | Markup / copy | Target | Notes |
|---|---|---|---|
| Brand | `a.brand` with an SVG mark (circle in thirds: `#1e4fd8`, `currentColor`, `#dfe7ff`) and `<b>שקוף</b>` | `/` | Never gets `aria-current` (`build-site-partials.mjs:85-90`). Hover keeps the ink colour (`style.css:175`). |
| Menu state | `<input type="checkbox" id="nav-open" class="nav-state">` | n/a | `display:none` above 760px. At ≤760px it is visually hidden but still in the tab order when JS is off. With JS: `tabIndex=-1` and `aria-hidden="true"` (`app.js:153-154`). |
| Menu toggle | `<label for="nav-open" class="nav-toggle">` hamburger SVG + `תפריט` | toggles `#nav-open` | `display:none` above 760px. With JS it is replaced by a `<button aria-controls="site-nav" aria-expanded>` with the same class and children (`app.js:141-169`). |
| Nav list | `nav.site-nav#site-nav aria-label="ניווט ראשי"` → `ראשי` (`/`), `מדריך התקנה` (`/setup/`), `יומן גרסאות` (`/changelog/`), `קוד מקור` (`https://github.com/Yu1586/Shakuf`, `.ext`, with an sr-only ` (GitHub, קישור חיצוני)` and an arrow SVG) | | `aria-current="page"` is added at build time to the link whose href equals the page URL. |
| Motion pause | `<label class="btn btn-sm btn-line motion-toggle" id="motion-toggle"><input type="checkbox" id="motion-pause"> עצירת תנועה</label>`, inside the `<nav>` | n/a | Shown only when `body.has-motion` (homepage only) (`style.css:193-194`). Hidden under `prefers-reduced-motion` (`:693`) and in print (`:701`). |
| Install | `a.btn.btn-sm.btn-solid.header-cta` `התקנה` | `/setup/` | On /setup/ it also receives `aria-current="page"` (`setup/index.html:64`) and is drawn ink-filled (`style.css:188`). |

**Header states**
- **Sticky.** `position:sticky; top:env(safe-area-inset-top)`, `z-index:40`, 2px ink bottom border. Background `rgba(244,245,247,.94)`, or `.82` with an 8px backdrop blur where `@supports (backdrop-filter)` (`style.css:165-172`).
- **Bar.** `min-height:72px`, `flex-wrap:wrap`. Measured height 72px (one row) at 768, 1024, 1280, 1440 and 1920 on all 8 pages.
- **≤760px (phone).** Bar `min-height:60px`. Brand text 22px and mark 26px. The toggle and the install button share the end of row 1. The nav is `display:none` until `html:has(#nav-open:checked)`, then a full-width column. Links become 48px bordered cards with a 12px radius; the motion toggle is aligned to the start (`style.css:195-222`).
- **Menu open.** The toggle turns ink-filled with white text (`:215`). With JS, `aria-expanded="true"`. Escape closes it when focus is on the toggle or inside the nav, and returns focus to the toggle (`app.js:163-168`). No handler closes it on outside click or on link activation.
- **Toggle focus.** 3px blue ring at offset 3, on the label via `html:has(#nav-open:focus-visible)` (no JS) or on the button (JS) (`style.css:212-214`).
- **`max-height:500px`.** The header becomes `position:static` and `scroll-padding-top` drops to 16px (`style.css:225-228`).
- **Nav link states.** Pill, 44px min-height, 16px/500. Hover: tint background. Current: ink background, white text (`style.css:182-187`).
- **Print.** Header hidden (`style.css:701`).

### 1.3 Motion pause control (homepage only)
- A native checkbox inside a button-styled label. With no JS, a screen reader announces `עצירת תנועה, checkbox` (comment at `style.css:679-680`).
- **Checked.** `html:has(#motion-pause:checked) .hero * { animation-play-state: paused !important }` freezes every hero loop in place, resumable (`style.css:677`). The box turns ink with a white tick and the label gets a tint background (`:683-687`).
- **Focus.** The input's own outline is removed; the ring is drawn on the label through `:has(input:focus-visible)` (`:685-686`).
- The state is not persisted: there is no script for it, so it resets on reload.

### 1.4 Footer (partial `site/_partials/footer.html`)
Injected into 7 pages (not /en/); all copies are identical to the partial.
- `footer.site-footer` > `.wrap` > `nav aria-label="קישורי האתר"` > `ul.foot-links` with 7 pill links: `מדריך התקנה` /setup/, `הבהרה` /disclaimer/, `תנאי שימוש` /terms/, `הצהרת נגישות` /accessibility/, `יומן גרסאות` /changelog/, `קוד מקור` → GitHub (`.ext`), `רישיון Apache 2.0` → `https://cdn.jsdelivr.net/npm/@shakuf-widget/widget/LICENSE` (`.ext`, sr-only ` (קישור חיצוני)`).
- Disclaimer paragraph: `שקוף מתאים את התצוגה בלבד ואינו מבטיח עמידה בת״י 5568. הנגשה מלאה מחייבת תיקונים באתר עצמו, פרסום הצהרת נגישות, מינוי רכז נגישות ובדיקה של מורשה נגישות. האחריות לעמידה בדין חלה על בעל האתר בלבד.` (`footer.html:21-25`, 33 words).
- **Styling.** Card (white) background, 2px ink top border, `padding-block: 40px 64px`, `--dim` text at 15px. Pills: 40px min-height, 2px ink border, 999px radius; hover tint (`style.css:663-668`).
- Footer links never get `aria-current`; the build marks the header only.

### 1.5 The live widget (`site/shakuf.js`)
- Loaded on every page with `data-statement-url="/accessibility/"` and `data-accent="#1e4fd8"`. It adds its own launcher (fixed, bottom corner) and its panel in Shadow DOM, plus a `<style>` in `<head>`.
- Visitor choices are written as `html[data-shakuf-*]` attributes. The bundle contains `contrast`, `saturation`, `motion`, `cursor`, `images`, `focus`, `font`, `align`, `letter`, `line`, `word` and `links`. These restyle the site itself.
- The site CSS reacts to only one of them: `html[data-shakuf-motion="off"]` hides the demo state pill and pointer (`style.css:698`). The widget's injected rule runs the loops to their final frame.
- On /en/ the panel renders in English, because `<html lang="en">` (`en/index.html:10-11`).
- `html { scroll-padding-bottom: 96px }` exists so keyboard focus scrolls clear of the launcher (`style.css:92-98`).

### 1.6 Global no-JS behaviour
- No copy buttons.
- On /setup/, all six tab panels are visible and the six tab buttons do nothing. All six are tab stops, because the roving tabindex is set by JS.
- The phone menu works through the checkbox.
- The motion pause works (pure CSS).
- `details[data-open-wide]` stay closed at every width.
- A `#fragment` into a closed `<details>` is not opened, except by browsers that do it natively.
- The "open the panel" buttons stay `hidden`.
- The widget itself is absent (it is a script).

---

## 2. Pages

### 2.1 `/` (homepage), `site/index.html`

**Head**
- `<title>`: `שקוף · תוסף נגישות חינמי בקוד פתוח לאתרים בעברית` (:6)
- Meta description: `שקוף הוא תוסף נגישות חינמי בקוד פתוח לאתרים בעברית. המבקר מתאים לעצמו את התצוגה; בלי שרת, בלי חשבון, בלי איסוף מידע. אינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.` (:7)
- Canonical: `https://shakuf.yuvalrahamim.com/` (:8). hreflang: `he` → `/`, `en` → `/en/`, `x-default` → `/` (:9-11)
- OG: `og:type=website`, `og:site_name=שקוף`, `og:locale=he_IL`, `og:url=/`, `og:title` = the `<title>`, `og:description` = `המבקר מתאים לעצמו את התצוגה; בלי שרת, בלי חשבון, בלי איסוף מידע. אינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.` (:12-17). The shared image tags come from the partial.
- JSON-LD `@graph` (:20-62). Three nodes:
  - `SoftwareApplication` `#app`: name `שקוף`, alternateName `Shakuf`, applicationCategory `Accessibility`, OS `Web`, inLanguage `he,en`, `isAccessibleForFree`, Offer price 0 ILS, licence Apache-2.0, author → Person, sameAs GitHub and npm.
  - `Person` `https://yuvalrahamim.com/#person`: `יובל רחמים` / `Yuval Rahamim`, sameAs LinkedIn and GitHub.
  - `FAQPage` with one Question: `האם תוסף נגישות מספיק כדי לעמוד בתקנה 35?`.
- `body.has-motion` (:79). This is what reveals the motion pause control.

**Heading outline**
- H1 `#hero-h` `המבקר בוחר איך האתר נראה.` (`המבקר` wrapped in `span.accent`, blue) (:131)
  - H2 `#what-h` `כל שינוי הוא בחירה של המבקר.` (:219)
    - H3 `טקסט גדול יותר` (:230) · H3 `ניגודיות גבוהה` (:235) · H3 `עצירת אנימציות` (:240)
  - H2 `#limits-h` `שקוף לא הופך אתר לנגיש. ` + `span.soft` `אנחנו אומרים את זה קודם, בכוונה.` (:254)
  - H2 `#law-h` `האם תוסף נגישות מספיק כדי לעמוד בתקנה 35?` (:274)
  - H2 `#priv-h` `התוסף לא אוסף מידע. בכלל.` (:330)
  - H2 `#cta-h` `התקנה בשורה אחת.` (:356)
  - H2 `#who-h` `מי עומד מאחורי הכלי` (:375)

**Sections in order**

| # | Line | Section (id / classes) | Purpose | Prose words |
|---|---|---|---|---|
| 1 | 120 | `section.hero` `aria-labelledby=hero-h` | Value proposition, primary CTA, limits teaser, animated demo of the widget | 54 (raw 165, incl. the aria-hidden drawing and the sr-only caption) |
| 2 | 216 | `#how` `aria-labelledby=what-h` | What the visitor can change: three outcome tiles + "and eleven more" line | 83 |
| 3 | 252 | `#limits.band` | Dark band: the tool does not make a site accessible; FTC/accessiBe context | 79 |
| 4 | 272 | `aria-labelledby=law-h` (`.wrap-text`) | FAQ answer on regulation 35 + compliance table + `<details>` on legal exposure | 177 |
| 5 | 322 | `section.rule` `aria-labelledby=priv-h` | Privacy: three counters, statement, callout on jsDelivr | 103 |
| 6 | 352 | `#install` `style="padding-top:0"` | Blue CTA card with the install tag | 24 + 3 code |
| 7 | 372 | `aria-labelledby=who-h` `style="padding-top:0"` | Who is behind it, contact | 42 |

**Section 1: hero (lines 120-213)**
- `svg.mark`: the brand mark at 640x640, `aria-hidden`, absolutely placed `inset-inline-end:-230px; top:-150px`, `z-index:0`. It turns once per 120s (`animation: turn 120s linear infinite`) and is hidden at ≤920px (`style.css:273-275`).
- `.hero-grid` is two columns `1.1fr / .9fr`, collapsing to one at ≤920px (`style.css:259-260`).
- `.hero-copy` is a column with a 24px gap:
  - H1 `.rise.rise-2`
  - `p.lead.rise.rise-3`: `שקוף הוא תוסף נגישות חינמי בקוד פתוח לאתרים בעברית: כפתור אחד שבו כל מבקר מתאים לעצמו את התצוגה. בלי שרת, בלי חשבון, בלי איסוף מידע. מתקינים בשורה אחת.`
  - `.btn-row.rise.rise-4`:
    - `a.btn.btn-solid` `למדריך ההתקנה` → `/setup/`
    - `button.btn.btn-line[data-shakuf-open][hidden]` `פתחו את החלונית`. Unhidden and wired to `api.open()` on `shakuf:ready`.
  - `p.hero-note` (15px, `--faint`): `שקוף אינו הופך אתר לנגיש ואינו מבטיח עמידה בת״י 5568.` + link `למה אנחנו אומרים את זה קודם` → `#limits`.
- **Entrance animation.** `@keyframes rise` from `translateY(18px)` to none, .5s `cubic-bezier(.2,.8,.2,1)` `both`. Delays: `.rise-2` .06s, `.rise-3` .12s (used on the lead and on `.demo`), `.rise-4` .18s. No opacity is involved (`style.css:266-268`).
- **Demo drawing** (`.demo.rise.rise-3`, :156-211). Structure:
  - `.stage` (16px top padding for the pill) contains:
    - `.demo-state` (aria-hidden): a pill on the card's top edge. Its `.demo-reel` has four lines: `העמוד כפי שהוא` / `המבקר הגדיל את הטקסט` / `והפעיל ניגודיות גבוהה` / `והרחיב את המרווחים`.
    - `.demo-page`: the sample card, 2px ink border, 24px radius, `10px 10px 0 var(--blue)` shadow, min-height 330px, padding `26px 26px 70px`. It holds:
      - an aria-hidden block: `span.demo-tag` `sample page` (mono 12px, LTR, end-aligned); `p.demo-title` `תפריט הצהריים של השבוע`; `p` `מנות יומיות משתנות. אפשר להזמין מראש בטלפון או דרך ` + `span.demo-link` `הטופס באתר` + `.`; `p` `שעות פעילות: ימים א׳ עד ה׳, 11:30 עד 16:00.`
      - `button.demo-launcher[data-shakuf-open][hidden]` `aria-label="פתיחת תפריט נגישות"`. A 48px blue circle with the accessibility-person SVG, placed bottom 16 / inline-start 16. It is a real button and opens the real panel once the widget is ready.
    - `.mp` (aria-hidden): the mini panel, a drawn copy of the real panel at about 80%, Arial 12.5px, `width:min(264px,80%)`, `margin-top:-170px`, overlapping the card's lower corner, `z-index:2`. Contents:
      - head `תפריט נגישות` + close X
      - chip row `טקסט` `צבע` `תנועה` `ניווט` `באתר`
      - group `טקסט`: stepper `גודל טקסט` (− reel `רגיל`/`גדול` +, 4 dots) and stepper `מרווח שורות` (− reel `רגיל`/`רחב` +, 2 dots)
      - group `צבע וניגודיות`: label `ניגודיות` and 2x2 choices `רגיל` / `ניגודיות גבוהה` / `צבעים הפוכים` / `גווני אפור`
      - footer: `איפוס כל ההגדרות` + `כלי זה מתאים תצוגה בלבד ואינו מבטיח עמידה בת״י 5568 ואינו תחליף להנגשת האתר.` (first clause bold)
      - `span.cur`, the pointer arrow SVG.
  - `p.sr-only` caption (:206-210): `הדגמה: אותו עמוד כשהמבקר מגדיל טקסט, מפעיל ניגודיות גבוהה ומרחיב מרווחים, והחלונית שבה הוא עושה את זה. החלונית האמיתית נפתחת מהכפתור הכחול בפינת המסך.`
- **Animation loop.** One 16s loop shared by every animation. The keyframe grid: state 0 at 0-22%, state 1 at 25-47%, state 2 at 50-72%, state 3 at 75-95%, back to state 0 at 100% (`style.css:277-287`).

  | State | % | Card (`demo-page`) | Pill line | Panel |
  |---|---|---|---|---|
  | 0 as-is | 0-22 | 16px, white bg, ink text, lh 1.6 | `העמוד כפי שהוא` | size `רגיל`, contrast `רגיל` ticked |
  | 1 larger text | 25-47 | 19px | `המבקר הגדיל את הטקסט` | size reel → `גדול`, 2nd dot blue (`reel-from-1`, `dot-from-1`) |
  | 2 high contrast | 50-72 | 19px, black bg `#000`, white text; tag `#c9c9c9`, body `#fff`, link `#ffe600` | `והפעיל ניגודיות גבוהה` | `ניגודיות גבוהה` takes accent border, bold, tick (`choice-high`, `tick-high`); `רגיל` loses them (`choice-off`, `tick-off`) |
  | 3 wider spacing | 75-95 | as 2, plus lh 1.95, letter-spacing .06em, word-spacing .16em | `והרחיב את המרווחים` | spacing reel → `רחב`, dot blue (`reel-from-3`, `dot-from-3`) |

- **Pointer** (`.cur`, `cur-path`). It rests on the footer at `translate(212px,454px)` (0-16%). It moves to the size "+" (32,152) at 21-41%, the high-contrast choice (70,331) at 46-66%, and the spacing "+" (32,227) at 71-95%, then returns at 100%.
- **Click.** `cur-click` scales the arrow to .78 at 22.2%, 47.2% and 72.2%.
- **Hover.** `hover-1` and `hover-3` paint the "+" buttons blue with white text at 21-24% and 71-74%. `choice-high` shows a blue press flash at 46-49% (`style.css:407-430`).
- Pointer coordinates are fixed px, measured for desktop and phone widths (comment at `style.css:410-412`).
- **≤520px.** `.mp` width `min(250px,84%)`, `margin-top:-110px`, no end bleed. Card bottom padding 96px; pill font 13px (`style.css:405`).
- **Still states.**
  - `prefers-reduced-motion: reduce`: all animation and transition off, and the pill and pointer are hidden (`style.css:689-697`). The card rests on state 0. A static `.c-off` rule keeps `רגיל` chosen (`:395-397`).
  - Widget motion off (`html[data-shakuf-motion="off"]`): the loops run to their final frame (= state 0), and the pill and pointer are hidden (`:698`).
  - Page pause checked: the loops freeze wherever they are, with the pill and pointer still visible.
- **Demo launcher states.**
  - Hidden until `shakuf:ready`.
  - Hover: background `#1740b0`.
  - Focus-visible: 3px white outline at offset 0 plus a 6px ink ring drawn in box-shadow. This two-tone ring stays visible on both the white and the black card states (`style.css:305-311`).
- **Print.** `.mark` and `.demo` are hidden (`:701`).

**Section 2: `#how` (:216-249)**
- `.section-head` (max 62ch): H2 + `p.lead` `בביקור ראשון לא משתנה דבר מלבד הכפתור. כל התאמה מופעלת רק כשהמבקר בוחר בה, נשמרת בדפדפן שלו בלבד, והפיכה בלחיצה אחת. מתאים לעסק קטן עם אתר WordPress או Wix, ולסוכנות שבונה אותם.`
- `.outcomes`: 3 columns, 1 column at ≤860px. Three `article.outcome` tiles (tint bg, 20px radius, no border or shadow: "static content"). Each holds an aria-hidden `.outcome-sample` (white, 2px ink border, 14px radius, min-height 96px), then an H3 and a `p`:
  1. `.o-text` sample (21px ink) `מנות יומיות משתנות. אפשר להזמין מראש.` → `טקסט גדול יותר` / `ארבע רמות, בלי לשבור את העיצוב של העמוד.`
  2. `.o-contrast` sample (black bg, white text, `להזמין מראש` yellow `#ffe600` underlined) → `ניגודיות גבוהה` / `טקסט לבן על שחור וקישורים צהובים, גם באתר שעיצובו עדין.`
  3. `.o-motion` sample with a `.o-pause` glyph (ink square, two white bars) → `עצירת אנימציות` / `תנועה, הבהובים וניגון אוטומטי נעצרים, בלי להעלים תוכן.`
- `p.dim` (inline `margin:26px 0 0`): `ועוד אחת-עשרה התאמות, שלוש רשימות ניווט ופרטי הנגישות של האתר.` + link `הרשימה המלאה` → `/disclaimer/#does`.

**Section 3: `#limits.band` (:252-269)**
- Ink background, white text. `.band-grid` is 2 columns, 1 at ≤860px.
- Left column: the H2 (the `.soft` span is `#b9c9ff`).
- Right column:
  - `p.lead` (inline `max-width:none`): `שקוף מתאים תצוגה בלבד. הוא אינו מבטיח עמידה בת״י 5568 או בכל דין אחר, ואינו תחליף להנגשת האתר עצמו.`
  - `p.dim` (`#c9cedb` on ink): `כלים מסוג זה (״overlay״) נמכרים לא פעם כפתרון מלא. ב-2025 קנס ה-FTC האמריקאי את accessiBe במיליון דולר על טענה כזו. שקוף לא נוגע ב-ARIA, במבנה העמוד או בקורא המסך של המבקר, שלוש הפעולות שבגללן כלים כאלה פוגעים דווקא במי שהם אמורים לשרת.`
  - Link `ההבהרה המלאה, כולל למה זה כתוב כך` → `/disclaimer/#why`.
- Inside the band, links are `#b9c9ff` and the focus ring is `#b9c9ff` (`style.css:132,474`).

**Section 4: law (:272-319)**
- H2 (the FAQ question) + `p.lead` (`max-width:none`): `לא. תקנה 35 לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), תשע״ג-2013, מחייבת את האתר עצמו לעמוד בת״י 5568. חמש מתוך שש הדרישות נשארות באחריות בעל האתר; שקוף עוזר בשישית.`
- **Compliance table** (partial, :281-297): `div.tablewrap` `tabindex=0 role=region aria-label="דרישות הדין מול מה ששקוף מספק"`, inline `margin:28px 0`. sr-only caption. Columns: `הדרישה`, `האם הכלי מספק?`. Six rows: five `td.no` (red ✕ badge) and one `td.yes` (`כן, זה כל מה שהכלי עושה`, green ✓ badge, whole row green via `tr:has(td.yes) td`).
- `<details>` (closed by default) `summary` `מהי החשיפה בפועל?`. Body, three paragraphs:
  - `חוק שוויון זכויות לאנשים עם מוגבלות מאפשר פיצוי של עד 50,000 ₪ ללא הוכחת נזק. …` (the amount is bold)
  - `לעסק שקיבל פנייה יש חלון זמן מוגדר לתקן לפני שניתן לתבוע פיצויים. …`
  - `p.faint` `המידע כאן הוא רקע כללי ואינו ייעוץ משפטי. ראו תנאי השימוש.` → `/terms/`

**Section 5: privacy (:322-349)**
- `.counters`: 3 columns, 1 at ≤760px. Three `.counter` tiles (tint bg; big blue Rubik 900 number, `clamp(64px, 3rem+3vw, 112px)`, tabular numerals):
  - `0` / `בקשות רשת מהתוסף` / `אין לו שרת שיוכל לקבל משהו.`
  - `0` / `קוקיז` / `אין מה להוסיף לבאנר הקוקיז שלכם.`
  - `15` `KB` (`<small>`) / `משקל הקובץ, דחוס` / `פחות מתמונה אחת ממוצעת באתר.`
- `.split` (2 columns, 1 at ≤860px):
  - H2
  - `p.dim` with inline `<code>localStorage</code>`: `ההעדפות נשמרות ב-localStorage בדפדפן של המבקר ולא נשלחות לשום מקום. …`
  - `.callout`: `מה זה אומר עבורכם:` (bold) + text on jsDelivr + link `איך מארחים אצלכם` → `/setup/#selfhost`.

**Section 6: `#install` (:352-369)**
- `.cta`: blue card, 2px ink border, 32px radius, `--shadow-lg`. 2 columns, 1 at ≤880px.
- H2, then `p` (`#eef2ff`): `מדריך ההתקנה כולל הוראות ל-WordPress, Wix, Shopify, React ועוד, וגם פרומפט מוכן להעתקה עבור Claude Code, Cursor, Lovable ו-Base44.`
- `a.btn.btn-line` `למדריך ההתקנה` → `/setup/`.
- Code block `.code.wrap[data-copy="תג ההתקנה"]`: bar `html · before </body>`, `pre` (`tabindex=0 role=region aria-label="קוד התקנה בסיסי"`) with `<script src="https://cdn.jsdelivr.net/npm/@shakuf-widget/widget" defer></script>`. Copy button added by JS. Focus ring inside `.cta` is white (`style.css:131`).

**Section 7: who (:372-392)**
- `.disclosure`: 2px ink top border, grid `.9fr / 1.3fr`, 1 column at ≤820px. H2 at `clamp(2rem, 1.4rem+2vw, 3rem)`.
- Copy: `שקוף נבנה ומתוחזק על ידי ` + bold link `יובל רחמים` → `https://yuvalrahamim.com/` + `. הכלי חינמי, בקוד פתוח, ואין מאחוריו שירות בתשלום. …`
- Contact line `יצירת קשר:` + `mailto:shakuf@yuvalrahamim.com` (`dir=ltr`) · `תנאי שימוש` → `/terms/`.

**Links and buttons on `/` (main only; header and footer in §1)**

| Line | Text | Target | Kind |
|---|---|---|---|
| 138 | `למדריך ההתקנה` | `/setup/` | `.btn.btn-solid` |
| 139 | `פתחו את החלונית` | `api.open()` | `button.btn.btn-line`, hidden until widget ready |
| 143 | `למה אנחנו אומרים את זה קודם` | `#limits` | prose link |
| 171 | (icon) `פתיחת תפריט נגישות` | `api.open()` | `button.demo-launcher`, hidden until ready |
| 246 | `הרשימה המלאה` | `/disclaimer/#does` | prose link |
| 266 | `ההבהרה המלאה, כולל למה זה כתוב כך` | `/disclaimer/#why` | link in band |
| 300 | `מהי החשיפה בפועל?` | toggles details | `<summary>` |
| 314 | `תנאי השימוש` | `/terms/` | prose link |
| 343 | `איך מארחים אצלכם` | `/setup/#selfhost` | link in callout |
| 361 | `למדריך ההתקנה` | `/setup/` | `.btn.btn-line` on blue |
| 363 | `העתקה` | clipboard | JS `.copy-btn` |
| 379 | `יובל רחמים` | `https://yuvalrahamim.com/` | external, no `.ext` mark |
| 386 | `shakuf@yuvalrahamim.com` | `mailto:` | |
| 387 | `תנאי שימוש` | `/terms/` | |

Non-control tab stops: `.tablewrap` (:282), `pre` (:365).

**Interactive and conditional states (homepage)**
- Motion paused (header checkbox) / reduced motion / widget motion off: see the demo above. `.mark` stops in all three.
- At ≤760px the pause checkbox is inside the collapsed `#site-nav`, so it is reachable only after opening `תפריט`.
- Widget ready: two `[data-shakuf-open]` buttons appear.
- `details` closed or open; when open, the summary gets an ink bottom border.
- Phone (≤760): menu. ≤920: hero one column, `.mark` hidden. ≤880: CTA stacks. ≤860: outcomes, band and split stack. ≤820: disclosure stacks. ≤760: counters stack. ≤640: compliance cells wrap. ≤520: mini-panel resize.

---

### 2.2 `/setup/`, `site/setup/index.html`

**Head.**
- `<title>`: `התקנת תוסף הנגישות שקוף: WordPress, Wix, Shopify, React ועוד · שקוף` (:6).
- Description: `מדריך התקנה של תוסף הנגישות שקוף: תג script אחד, הוראות ל-WordPress, Wix, Shopify, React ועוד, ופרומפט מוכן להעתקה עבור Claude Code, Cursor, Lovable ו-Base44.` (:7).
- Canonical `/setup/`. No hreflang. No JSON-LD.
- OG: website / `שקוף` / `he_IL` / url `/setup/`. `og:title` = `התקנת תוסף הנגישות שקוף: WordPress, Wix, Shopify, React ועוד` (the `<title>` without the ` · שקוף` suffix). `og:description` = meta description.

**Heading outline**
- H1 `חיבור שקוף לאתר שלכם` (:74, inline `max-width:16ch`)
  - H2 `#quick-h` `ההתקנה המהירה`
  - H2 `#ai-h` `פרומפט מוכן לעורך ה-AI שלכם`
  - H2 `#plat-h` `התקנה לפי פלטפורמה`
    - H3 per step in the WordPress, Wix, Shopify and Webflow panels (12 H3s: `פתחו את עורך התבנית`, `הדביקו לפני </body>`, `שמרו ורעננו`, `Settings → Custom Code`, `Add Custom Code`, `Apply ואז Publish`, `Online Store → Themes`, `פתחו theme.liquid`, `Save`, `Project settings → Custom code`, `Footer code`, `Save ואז Publish`)
  - H2 `#cfg-h` `הגדרות`
    - H3 (inside summary) `מתי צריך data-mount`
    - H3 (inside summary) `אנימציות: כשלאתר כבר יש מצב prefers-reduced-motion משלו` (inner `span#motion-css`)
    - H3 (inside summary) `שליטה מתוך קוד`
  - H2 `#tech-h` `פרטים טכניים`
    - H3 `#selfhost` `אירוח עצמי` (inside the 4th `<details>`; inline `margin-top:32px; font-size:17px`)
  - H2 `#after-h` `מה עוד צריך כדי באמת להיות נגישים`
    - H3 ×5 step titles: `תיקון האתר עצמו`, `פרסום הצהרת נגישות`, `מינוי רכז נגישות`, `ערוץ פניות שעובד`, `בדיקה של מורשה נגישות`

**Sections**

| # | Line | Section | Purpose | Prose (+code) |
|---|---|---|---|---|
| 1 | 72 | `section.page-head` | H1, lead `תג script אחד. אין הרשמה, אין מפתח רישוי ואין בקשת רשת מהתוסף. עובד בכל אתר, בכל טכנולוגיה.`, in-page TOC | 33 |
| 2 | 93 | `.rule` `#quick-h` | Minimal tag, callout on accessibility details, recommended tag | 41 + 11 |
| 3 | 124 | `.rule` `#ai-h` | Copy-ready Hebrew prompt for AI coding agents, in a closed `<details>` | 70 + 317 |
| 4 | 201 | `.rule` `#plat-h` | Platform tabs (6) | 154 + 60 |
| 5 | 296 | `.rule` `#cfg-h` | Attribute table (stacked on phones) + 3 reference `<details>` | 1,034 + 102 |
| 6 | 523 | `.rule` `#tech-h` | 4 `<details>`: what it does to the page, network and privacy, CSP, size, versions and self-hosting | 532 + 30 |
| 7 | 664 | `.rule` `#after-h` | 5-step list of what the law still requires + button back to `/#limits` | 94 |

**Components**
- **TOC** `nav.toc aria-label="בעמוד זה"` (:79-88). Six pills (40px, 2px ink border, white; hover tint): `התקנה מהירה` → `#quick-h`, `פרומפט ל-AI` → `#ai-h`, `לפי פלטפורמה` → `#plat-h`, `הגדרות` → `#cfg-h`, `פרטים טכניים` → `#tech-h`, `מה עוד צריך` → `#after-h`. Landing offset `scroll-padding-top:96px` (80px at ≤760).
- **Code blocks.** 16, all `[data-copy]`, so each gets a copy button.

  | Line | Classes | data-copy | Bar label | pre aria-label |
  |---|---|---|---|---|
  | 98 | `code wrap` | `תג ההתקנה` | `html · minimal` | `קוד התקנה בסיסי` |
  | 111 | `code wrap` | `תג ההתקנה המלא` | `html · recommended` | `קוד התקנה מלא` |
  | 136 | `code rtl` | `הפרומפט` | `prompt · paste into your agent` | `פרומפט להעתקה לעורך AI` |
  | 252 | `code wrap` | `התקנה דרך npm` | `shell` | `התקנה דרך npm` |
  | 256 | `code` | `שימוש ב-React` | `App.tsx` | `קוד React` |
  | 282 | `code wrap` | `קוד HTML` | `index.html` | `קוד HTML` |
  | 342 | `code wrap` | `התקנה עם data-mount` | `html · data-mount` | `דוגמת קוד: התקנה עם data-mount` |
  | 369 | `code wrap` | `כלל הערימה` | `css` | `דוגמת קוד: העלאת התוסף מעל שכבות האתר` |
  | 408 | `code` | `מצב רגיעה לשני המסלולים` | `css` | `מצב רגיעה שמשרת גם את הגדרת מערכת ההפעלה וגם את הפקד של שקוף` |
  | 439 | `code wrap` | `data-motion-exclude` | `html` | `דוגמת קוד: data-motion-exclude` |
  | 507 | `code` | `האזנה לאירוע shakuf:ready` | `js` | `דוגמת קוד: האזנה לאירוע shakuf:ready` |
  | 569 | `code wrap` | `הנחיית CSP` | `csp` | `דוגמת CSP` |
  | 613 | `code wrap` | `נעיצת גרסה` | `html · pinned` | `נעיצת גרסה` |
  | 630 | `code` | `אירוח עצמי` | `shell` | `הורדת הקובץ לאירוח עצמי` |
  | 635 | `code wrap` | `תג לאירוח עצמי` | `html · self-hosted` | `תג script לאירוח עצמי` |
  | 648 | `code` | `חישוב hash ל-SRI` | `shell` | `חישוב hash עבור Subresource Integrity` |

  - `.code.rtl` (the prompt) sets Rubik 15px, RTL, `unicode-bidi:plaintext`, `pre-wrap`. Embedded LTR code lines are `span.ltr` blocks (mono 13px, 2px `#3a3f4b` inline-start rule) (`style.css:591-596`).
  - The pinned version is `@0.4.2` (:615, :633, :650).
- **Callouts.** 8, `div.callout` (tint, 2px ink border, 16px radius):
  - :103 `מומלץ מאוד להוסיף גם את פרטי הנגישות של האתר.`
  - :188 `סעיף 4 אינו ניסוח מקרי…`
  - :221 WordPress child theme
  - :275 Next.js App Router
  - :352 `אל תעצבו את #shakuf-root…`
  - :374 stacking context
  - :452 `החרגה היא ויתור, לא שיפור.`
  - :494 `לפני שמסנכרנים העדפות לשרת.`
- **Tabs** (`[data-tabs]` :205-291). The tablist `aria-label="פלטפורמות"` holds six `button.tab[role=tab]`: `WordPress` (`t-wp`/`p-wp`), `Wix`, `Shopify`, `Webflow`, `React`, `HTML`. Six `div.tabpanel[role=tabpanel][tabindex=0]`. Panel contents:
  - WP: 3-step `ol.steps` + callout
  - Wix: 3 steps
  - Shopify: 3 steps
  - Webflow: 3 steps
  - React: `p.dim` + 2 code blocks + callout
  - HTML: `p.dim` + 1 code block
  - **States.** Tab pill 44px, 2px ink border, 999px radius. Hover tint. Selected (`aria-selected="true"`): ink background, white text. The panel is a white card with a 20px radius.
  - **With JS.** Only the selected panel is visible. Roving tabindex. ArrowLeft = next, ArrowRight = previous (RTL), Home and End.
  - **Without JS.** All six panels are visible, all six buttons are tab stops, and WordPress shows as selected.
- **Steps list** `ol.steps`. Counter badges: 36px blue circles with white numbers. Grid `44px 1fr` at ≥640px; stacked below that. Used in 4 tab panels and in `#after-h` (:672, inline `margin-top:30px`).
- **Settings table** `div.tablewrap.stack` (:303-324): `tabindex=0 role=region aria-label="רשימת מאפייני ההגדרה של התוסף"`, explicit table, row and cell roles. Columns `attribute` / `default` / `תיאור` (headers 1 and 2 are `lang=en`). Eleven rows:

  | attribute | default |
  |---|---|
  | `data-statement-url` | — |
  | `data-coordinator-name` | — |
  | `data-coordinator-phone` | — |
  | `data-coordinator-email` | — |
  | `data-position` | `bottom-right` |
  | `data-offset` | `20` |
  | `data-accent` | `#0b5fff` |
  | `data-mount` | `body` |
  | `data-motion-exclude` | — |
  | `data-lang` | `מ-<html lang>` |
  | `data-hidden` | — |

  - Row link `ראו למטה` → `#motion-css` (:319).
  - **≤640px.** Each row becomes a block. The thead is visually hidden. The default cell becomes RTL and is prefixed with `ברירת מחדל: ` from `data-label` (`style.css:541-556`).
- **Reference `<details>`** (all `data-open-wide`, so opened by JS at ≥760px on load):
  - :329 `מתי צריך data-mount` (inline `margin-top:28px`)
  - :390 the motion recipe
  - :461 `שליטה מתוך קוד`. Contains the API table (`div.tablewrap` `aria-label="שיטות ה-API של התוסף"`, 9 rows of methods: `open() · close() · toggle()`, `hide() · show()`, `hidden`, `reset()`, `getPrefs()`, `setPrefs(prefs)`, `setLanguage(lang)`, `lang`, `destroy()`).
  - The summaries carry inline H3s at 1.45rem (`style.css:649-650`).
- **Technical `<details>`** (no `data-open-wide`):
  - :527 `מה התוסף עושה לעמוד` (has the `open` attribute)
  - :544 `בקשות רשת ופרטיות`
  - :565 `Content-Security-Policy`
  - :582 `גודל, ביצועים ונעיצת גרסה` (contains the `#selfhost` H3 and 4 code blocks)
- **Prompt `<details>`** :133 `פתיחת הפרומפט המלא`. Closed, inline `margin-top:20px`; body inline `padding:0`.
- **Closing button row** :680 `a.btn.btn-line` `פירוט הדרישות והחשיפה` → `/#limits`.

**Links on /setup/ (main):**
- TOC ×6 (above)
- `#motion-css` (:319)
- `#selfhost` (:560, :577)
- `/changelog/` `היומן` (:611)
- `/#limits` (:681)

Every in-page fragment resolves.

**Tab stops beyond links:** 6 tab buttons, 6 tabpanels, 2 `.tablewrap`, 16 `pre`, 8 `summary`, 16 copy buttons (JS).

**Conditional states**
- ≥760px with JS: the three reference groups are open at load.
- Below 760px, or with no JS: everything except `מה התוסף עושה לעמוד` is closed.
- A hash into a closed group opens it via `revealHash` (JS only).
- ≤640px: settings table stacks; td.v cells wrap.

---

### 2.3 `/changelog/`, `site/changelog/index.html`

**Head.**
- `<title>` `יומן גרסאות · שקוף`.
- Description `יומן הגרסאות של תוסף הנגישות שקוף: מה נוסף, מה תוקן ומה השתנה בכל גרסה.`
- Canonical `/changelog/`. No hreflang. No JSON-LD.
- OG title = `<title>`; OG description = meta.
- File comment (:3-9): the page is Hebrew since 0.4.0.

**Outline**
- H1 `יומן גרסאות`
- One H2 per version. No ids.
  - The date sits in an inline-styled `span.dim` (`font-weight:400; font-size:.6em`): `0.4.2 · 4 בדצמבר 2026`, `0.4.1 · 19 באוקטובר 2026`, `0.4.0 · 13 באוקטובר 2026`, `0.3.1 · 14 באוגוסט 2026`, `0.3.0 · 14 באוגוסט 2026`, `0.2.1 · לא שוחררה`, `0.2.0 · 13 באוגוסט 2026`, `0.1.1 · 12 באוגוסט 2026`, `0.1.0 · 12 באוגוסט 2026`.
  - H3 category labels under them: `תוקן`, `שונה`, `נוסף`, `פנימי`, `הערה למתקינים`, `הערה לעמודים מארחים`, `הערה למי ששומר העדפות`, `שינויים שוברים`.

**Sections**

| Line | Section | Prose words |
|---|---|---|
| 78 | page-head: H1, lead `כל גרסה שפורסמה ומה באמת השתנה בה. שינויים שוברים מסומנים במפורש.`, `p.dim` (inline 14px) with an npm link | 29 |
| 93 | 0.4.2 (Fixed ×3, Internal ×2) | 214 |
| 136 | 0.4.1 (Fixed ×1, Changed ×3, Added ×2) | 360 |
| 207 | 0.4.0 (Fixed ×12, Changed ×2, Added ×6, Note ×1, Internal ×2) | 1,260 |
| 432 | 0.3.1 (Fixed ×1, Note ×1) | 242 |
| 484 | 0.3.0 (Added ×2, Note ×1, Internal ×1) | 293 |
| 547 | 0.2.1: starts with a `.callout` `הגרסה הזו מעולם לא פורסמה ב-npm.` (Fixed ×3) | 256 |
| 597 | 0.2.0 (Added ×6, Fixed ×3, Breaking ×2) | 306 |
| 678 | 0.1.1 (3 bullets) | 69 |
| 700 | 0.1.0 (4 bullets) | 90 |

**Components.** Header, footer, `.page-head`, `.rule` sections with `.wrap-text`, `.prose` lists (blue markers), 1 callout, inline `<code>`. No tables, code blocks or details. Each bullet starts with a bold lead sentence.

**Links (main):**
- `https://www.npmjs.com/package/@shakuf-widget/widget` (:86; external, no `.ext` mark)
- `/setup/#motion-css` (:355)
- `/setup/#selfhost` (:400)

**States.** None beyond the global ones.

---

### 2.4 `/disclaimer/`, `site/disclaimer/index.html`

**Head.**
- `<title>` `הבהרה · שקוף`.
- Description `מה שקוף עושה ומה הוא לא עושה. הכלי אינו הופך אתר לנגיש ואינו מבטיח עמידה בת״י 5568. פירוט מלא של הדרישות שהאחריות עליהן חלה על בעל האתר.`
- Canonical `/disclaimer/`. OG title and description mirror the title and description. No hreflang. No JSON-LD.
- File comment (:3-13): the page mirrors `DISCLAIMER.md`, and the two must be edited together.

**Outline:**
- H1 `הבהרה: מה הכלי הזה עושה ומה הוא לא עושה`
  - H2 `בקצרה`
  - H2 `מה שהחוק בישראל דורש, ומה הכלי הזה מכסה`
  - H2 `#does` `מה הכלי עושה בפועל`
  - H2 `#why` `למה זה כתוב כל כך במפורש`
  - H2 `מה אסור לומר על הכלי`
  - H2 `אחריות`
  - H2 `שאלות`

**Sections**

| Line | Section | Purpose | Prose |
|---|---|---|---|
| 82 | page-head | H1; `p.lead` `עדכון אחרון: 10 באוקטובר 2026 · מפרסם: יובל רחמים`; callout `קראו את המסמך הזה לפני התקנת הכלי באתר שלכם או באתר של לקוח.` | 31 |
| 96 | בקצרה | `.notice` card (white, 2px ink border, `8px 8px 0 var(--blue)` shadow) with two paragraphs (inline margins) | 43 |
| 114 | law table | compliance table partial (:118-134) + bold line `חמש מתוך שש השורות בטבלה הזו הן באחריות בעל האתר בלבד.` | 83 |
| 141 | `#does` | 5-bullet list | 75 |
| 162 | `#why` | 4 paragraphs: overlays, FTC fine of January 2025 / final order April 2025, community view, `לכן הכלי הזה בנוי אחרת:` | 113 |
| 189 | forbidden claims | intro, 5 quoted forbidden phrases, callout `ניסוח נכון: ״כלי עזר להתאמת תצוגה, בנוסף להנגשת האתר. לא במקומה.״` | 79 |
| 212 | אחריות | AS IS under Apache 2.0, link to the LICENSE; owner responsibility; `p.dim` → `/terms/` | 58 |
| 232 | שאלות | report bugs or security issues by email; no public issue for security | 15 |

**Links (main):**
- `https://cdn.jsdelivr.net/npm/@shakuf-widget/widget/LICENSE` `Apache License 2.0` (:217)
- `/terms/` (:226)
- `mailto:shakuf@yuvalrahamim.com` (:237)

Tab stop: the compliance `.tablewrap`.

---

### 2.5 `/terms/`, `site/terms/index.html`

**Head.**
- `<title>` `תנאי שימוש · שקוף`.
- Description `תנאי השימוש באתר שקוף ובכלי עצמו. הכלי חינמי, בקוד פתוח וניתן כמות שהוא. המידע המשפטי באתר הוא מידע כללי ואינו ייעוץ משפטי.`
- Canonical `/terms/`. OG title and description mirror them. No hreflang. No JSON-LD.

**Outline:** H1 `תנאי שימוש`, then ten numbered H2s:
1. `1. הכלי ניתן חינם, כמות שהוא`
2. `2. המידע המשפטי באתר הוא מידע כללי, לא ייעוץ משפטי`
3. `3. מה הכלי לא עושה`
4. `4. מידע ופרטיות`
5. `5. מה מותר ומה אסור לעשות עם הכלי`
6. `6. אין אינטרס מסחרי`
7. `7. הגבלת אחריות`
8. `8. שינויים בתנאים`
9. `9. דין וסמכות שיפוט`
10. `10. יצירת קשר`

**Sections (prose words):**

| Section | Words |
|---|---|
| page-head | 30 (lead `עדכון אחרון: 10 באוקטובר 2026.` + scope paragraph) |
| §1 | 83 |
| §2 | 110 |
| §3 | 50 |
| §4 | 157 |
| §5 | 134 |
| §6 | 41 |
| §7 | 52 |
| §8 | 57 |
| §9 | 23 |
| §10 | 33 |

**Components.** Header, footer, page-head, `.rule` sections. No callouts, tables, code or details. Zero inline styles.

**Links (main):**
- LICENSE (:80)
- `/disclaimer/` `ההבהרה` (:82)
- `/disclaimer/` `מסמך ההבהרה` (:143)
- `mailto:` (:268)

---

### 2.6 `/accessibility/`, `site/accessibility/index.html`

**Head.**
- `<title>` `הצהרת נגישות · שקוף`.
- Description `הצהרת הנגישות של אתר שקוף: מה נבדק, מה המגבלות הידועות, ואיך מדווחים על בעיית נגישות באתר.`
- Canonical `/accessibility/`. OG mirrors. No hreflang. No JSON-LD.
- File comment (:3-13): no conformance claims, and the coordinator section is absent pending a decision.
- This page is also the `data-statement-url` target of the widget on every page.

**Outline:**
- H1 `הצהרת נגישות`
  - H2 `על האתר`
  - H2 `רמת הנגישות`
  - H2 `מה נבדק` → H3 `מה בנוי באתר`
  - H2 `מגבלות ידועות`
  - H2 `נתקלתם בבעיה?`
  - H2 `התוסף באתר הזה`

**Sections (prose):**

| Section | Words |
|---|---|
| page-head | 29 (lead `עדכון אחרון: 4 בדצמבר 2026` + callout `זו הצהרת הנגישות של האתר הזה. …`) |
| על האתר | 32 |
| רמת הנגישות | 38 |
| מה נבדק | 186 (test date line, 5 bullets of checks, 3 bullets of what is built) |
| מגבלות ידועות | 30 (2 bullets) |
| נתקלתם בבעיה? | 30 |
| התוסף באתר הזה | 37 |

**Links (main):** `mailto:shakuf@yuvalrahamim.com` (:154). No other links in main.

---

### 2.7 `/en/`, `site/en/index.html`

**Head.**
- `<title>` `Shakuf · free open-source accessibility widget for Hebrew websites`.
- Description: `Shakuf is a free, open-source accessibility widget for Hebrew websites. Visitors adjust the display themselves; no server, no account, no data collection. It does not ensure conformance with SI 5568 and is not a substitute for making the site accessible.`
- Canonical `/en/`. hreflang `en` → `/en/`, `he` → `/`, `x-default` → `/`.
- OG: `og:site_name=Shakuf`, `og:locale=en_US`, og:title = title, og:description `Visitors adjust the display themselves; no server, no account, no data collection. Does not ensure conformance with SI 5568.`
- No JSON-LD.
- The shared head partial adds the Hebrew `og:image:alt` and preloads the two **Hebrew** font files.

**Own header** (hand-written, :48-74; not the partial):
- Brand → `/en/` (`Shakuf`).
- Toggle label `Menu`.
- `nav aria-label="Main"`:
  - `English` → `/en/` (`aria-current`)
  - `עברית` → `/` (`hreflang=he lang=he`)
  - `Setup` + `span.tag` `HE` (aria-hidden, mono 11px, bordered) + sr-only `(Hebrew setup guide)` → `/setup/`
  - `Code` → GitHub (`.ext`)
- No motion toggle.
- Install button `Install` → `#install` (in-page, not /setup/).

**Outline:**
- H1 `The visitor decides how the site looks.`
  - H2s: `What it changes`, `What it does not do`, `Privacy`, `Install` (section `id="install"`), `Who is behind it`

**Sections (prose):**

| Section | Words |
|---|---|
| page-head | 70 (lead with inline `max-width:none`, plus a note that the rest of the site is Hebrew) |
| What it changes | 112 |
| What it does not do | 88 (bold disclaimer sentence; link `The full disclaimer (Hebrew)` → `/disclaimer/`) |
| Privacy | 65 |
| Install | 56 + 3 code (`.code.wrap[data-copy="install tag"]`, bar `html · before </body>`, pre `aria-label="Install tag"`; paragraph with links to `/setup/` and to npm, `.ext`) |
| Who is behind it | 27 (link `Yuval Rahamim` → `https://yuvalrahamim.com/`, `mailto:`) |

**Own footer** (:184-207):
- `nav aria-label="Site links"`:
  - `Home (Hebrew)` → `/`
  - `Setup guide`
  - `Disclaimer`
  - `Terms`
  - `Accessibility statement`
  - `Changelog`
  - `Code` → GitHub
  - `Apache 2.0 licence` → LICENSE
  - All internal links carry `hreflang=he`.
- English disclaimer paragraph (:198-205).

**Conditional.** The copy button text and its announcements are Hebrew (from app.js). The widget panel is English.

---

### 2.8 404, `site/404.html`
- **Served by** Cloudflare Pages with status 404 for any unknown path. Without this file, Pages would fall back to SPA mode (comment :3-8).
- **Head.** `<title>` `העמוד לא נמצא · שקוף`, `<meta name="robots" content="noindex">`. No description, canonical or page-specific OG. It still gets the shared og:image and twitter:card.
- **Body.** Header (no `aria-current` anywhere, since its `url` is `null`) and footer.
  - `main` (not `.prose`) → `section.page-head`
  - H1 `העמוד לא נמצא`
  - `p.lead` `הכתובת שהגעתם אליה לא קיימת באתר. אולי הקישור ישן, ואולי נפלה טעות בהקלדה.`
  - `.btn-row` (inline `margin-top:28px`): `לדף הבית` → `/` (`.btn-solid`), `למדריך ההתקנה` → `/setup/` (`.btn-line`).
- 20 words. All asset paths are absolute, because the page renders at arbitrary depths.
- **Layout.** `body` is a flex column with `min-height:100dvh` and `main { flex:1 0 auto }`, so the footer sits at the bottom of a short page (`style.css:100-113`).

### 2.9 `/_og/` (share-image source, not a visitor page)
- `site/_og/index.html`: `noindex`, `<title>og</title>`. It is rendered to `og/home.png` with headless Chrome at 1200x630 (command in the comment at :4-8).
- Inline `<style>`:
  - brand row 34px/900
  - H1 112px: `<span class="accent">המבקר</span> בוחר<br>איך האתר נראה.`
  - `p` 27px `#454a55`: `תוסף נגישות חינמי בקוד פתוח לאתרים בעברית. בלי שרת, בלי איסוף מידע.`
  - URL line `shakuf.yuvalrahamim.com` in JetBrains Mono 22px `#5c6170`
  - 14px bottom bar `#1e4fd8`
  - the large mark at 760px.
- It lives in `site/`, so it is deployed. Nothing in `robots.txt` or `_headers` excludes it, and it is not in the sitemap.

---

## 3. Cross-page component catalogue

| Component | Pages | Selectors (style.css lines) | Variants / states |
|---|---|---|---|
| Skip link | all 8 | `.skip`, `.skip:focus` (116-121) | HE / EN text |
| Site header bar | all 8 (partial ×7, hand-written on /en/) | `.site-header`, `.site-header .bar`, `.brand`, `.brand-mark`, `.brand b` (165-177, 196-198, 226) | sticky; static at max-height 500; phone 60px |
| Primary nav | all 8 | `.site-nav`, `.site-nav ul`, `.site-nav a`, `a[aria-current]` (180-187, 216-219) | pill / phone card; hover; current |
| Phone menu toggle | all 8 (≤760 only) | `.nav-state`, `.nav-toggle`, `html:has(#nav-open:checked/:focus-visible)` (191, 201-217) | label (no JS) / button (JS); open state ink |
| Motion pause | markup on 7 Hebrew pages, visible on `/` only | `#motion-toggle`, `body.has-motion #motion-toggle`, `.motion-toggle*` (193-194, 220, 677-687, 693, 701) | unchecked / checked / focus |
| Header CTA | all 8 | `.header-cta`, `.header-cta[aria-current]` (188, 199) | current on /setup/; `#install` on /en/ |
| Buttons | `/`, /setup/, 404, every header | `.btn`, `.btn-solid`, `.btn-line`, `.btn-sm`, `.btn-row` (238-255) | hover lift -3px / shadow 9px (sm: 6px); active press +3px / shadow 2px; `.btn[aria-pressed]` (unused) |
| External-link mark | all 8 | `.ext svg` (231) | |
| Language tag | /en/ | `.tag` (230) | |
| TOC pills | /setup/ | `.toc ul`, `.toc a` (233-235) | hover tint |
| Hero | `/` | `.hero`, `.hero-grid`, `.hero-copy`, `.hero-note`, `.rise*`, `.mark` (258-275) | ≤920 stacked |
| Hero demo | `/` | `.demo`, `.stage`, `.demo-page`, `.demo-tag`, `.demo-title`, `.demo-link`, `.demo-launcher`, `.demo-state`, `.demo-reel`, `.mp*`, `.r-*`, `.d-*`, `.c-*`, `.b-*`, `.cur` (288-430) | 4 loop states; paused; reduced motion; widget motion off; ≤520 |
| Section head | `/` | `.section-head` (162) | |
| Outcome tiles | `/` | `.outcomes`, `.outcome`, `.outcome-sample`, `.o-text`, `.o-contrast`, `.o-pause` (455-470) | `.o-motion` has no rule |
| Dark band | `/` | `.band*` (132, 473-479, 604, 651) | |
| Notice card | /disclaimer/ | `.notice` (482-484) | |
| Callout | `/`, /setup/ (8), /changelog/, /disclaimer/ (2), /accessibility/ | `.callout` (485-486, 646) | with or without inner `<p>` |
| Disclosure strip | `/` | `.disclosure` (487-490) | |
| Counters | `/` | `.counters`, `.counter*` (493-501) | |
| Split | `/` | `.split` (502-504) | |
| CTA card | `/` | `.cta*` (131, 507-512) | |
| Table wrapper + table | `/`, /disclaimer/ (compliance partial), /setup/ (2) | `.tablewrap`, `table`, `th`, `td`, `thead th`, `td.v`, `td.no`, `td.yes`, `tr:has(td.yes)` (515-533) | `.stack` phone layout (541-556) |
| Code block | `/` (1), /setup/ (16), /en/ (1) | `.code`, `.code-bar`, `.code pre`, `.code.wrap pre`, `.code.rtl`, `.code.rtl .ltr` (559-596) | `wrap` (wrapping), `rtl` (prose prompt), plain (scrolling with edge haze) |
| Copy button | wherever there is `[data-copy]` | `.copy-btn`, `[data-copied="true"]` (605-611) | idle / hover / copied / failed |
| Inline code | all pages except 404 | `:not(pre) > code` (599-604) | dark-surface variant (unused) |
| Tabs | /setup/ | `.tabs`, `.tab`, `.tab[aria-selected]`, `.tabpanel` (614-623) | |
| Steps | /setup/ | `.steps*` (626-637) | ≥640 grid |
| Details / summary | `/` (1), /setup/ (8) | `details`, `summary`, `details[open] summary`, `.details-body`, `summary h3` (640-651) | open / closed / hover; `data-open-wide` |
| Page head | /setup/, /changelog/, /disclaimer/, /terms/, /accessibility/, /en/, 404 | `.page-head`, `.page-head h1` (654-655) | padding overridden on `.prose` pages (see Observations) |
| Prose | /changelog/, /disclaimer/, /terms/, /accessibility/, /en/ | `.prose section`, `.prose h2`, `.prose ul/li` (656-660) | |
| Footer | all 8 (partial ×7, hand-written on /en/) | `.site-footer*`, `.foot-links` (663-668) | |
| Utilities | various | `.dim`, `.faint`, `.lead`, `.accent`, `.wrap`, `.wrap-text`, `.rule`, `.sr-only` (150-161, 670) | `.center` (unused) |
| Feature cards | **none** | `.cards`, `.card*`, `.card-icon` (433-449, 692) | dead |

---

## 4. Breakpoints

### 4.1 Every `@media` / `@supports` in `style.css`

| Line | Query | What changes |
|---|---|---|
| 170 | `@supports (backdrop-filter: blur(8px))` | Header background .94 → .82 alpha + 8px blur |
| 195-222 | `max-width: 760px` | Phone header: bar 60px; brand 22px / mark 26px; header CTA 44px / padding 0 16px; menu checkbox and toggle shown; nav hidden until checked, then a full-width column; nav links become 48px bordered cards; motion toggle start-aligned; `scroll-padding-top: 80px` |
| 225-228 | `max-height: 500px` | Header `position: static`; `scroll-padding-top: 16px` |
| 260 | `max-width: 920px` | `.hero-grid` one column |
| 275 | `max-width: 920px` | `.mark` hidden |
| 405 | `max-width: 520px` | Mini panel `width:min(250px,84%)`, `margin-top:-110px`, no end bleed; `.demo-page` bottom padding 96px; `.demo-state` 13px |
| 434 | `max-width: 960px` | `.cards` 2 columns (**dead**: no `.cards` on any page) |
| 435 | `max-width: 600px` | `.cards` 1 column (**dead**) |
| 456 | `max-width: 860px` | `.outcomes` 1 column |
| 477 | `max-width: 860px` | `.band-grid` 1 column |
| 488 | `max-width: 820px` | `.disclosure` 1 column |
| 494 | `max-width: 760px` | `.counters` 1 column |
| 503 | `max-width: 860px` | `.split` 1 column |
| 509 | `max-width: 880px` | `.cta` 1 column |
| 533 | `max-width: 640px` | `td.no`, `td.yes`, `td.v` may wrap |
| 541-556 | `max-width: 640px` | `.tablewrap.stack` rows become blocks; thead visually hidden; default cell gets the `ברירת מחדל:` label |
| 629 | `min-width: 640px` | `.steps > li` grid `44px 1fr` (number beside text) |
| 689-697 | `prefers-reduced-motion: reduce` | `scroll-behavior:auto`; every animation and transition `none !important`; no hover lift on `.btn` / `.card`; `#motion-toggle` hidden; demo pill and pointer hidden |
| 700-703 | `print` | Header, `.mark`, `.demo`, `#motion-toggle`, `.nav-toggle` hidden; body background white |

Plus one script breakpoint: `app.js:72` `matchMedia('(min-width: 760px)')` opens `details[data-open-wide]` once at load.

Distinct width thresholds: 520, 600*, 640 (max and min), 760 (×2 + JS), 820, 860 (×3), 880, 920 (×2), 960*. Height threshold: 500. (* dead)

### 4.2 Behaviour at reference widths

Fluid values below are computed from the CSS. Rows marked "measured" come from headless Chrome, which matched the computed figures at 768 and above.

| | 320 | 375 | 768 | 1024 | 1280 | 1440 | 1920 |
|---|---|---|---|---|---|---|---|
| `--pad` clamp(16px,4vw,40px) | 16 | 16 | 30.7 | 40 | 40 | 40 | 40 |
| `.wrap` width | 288 | 343 | 706.6 | 944 | 1200 | 1200 | 1200 |
| `.wrap-text` width (72ch ≈ 777px measured) | 288 | 343 | 706.6 | 777 | 777 | 777 | 777 |
| Header (measured) | phone, 60px (computed) | phone, 60px (computed) | desktop, 72px, one row | 72, one row | 72 | 72 | 72 |
| Home H1 clamp(3rem,1.6rem+5.2vw,6rem) | 48 | 48 | 65.5 | 78.8 | 92.2 | 96 | 96 |
| `.page-head h1` clamp(2.8rem,…,5rem) | 44.8 | 44.8 | 56.3 | 66.6 | 76.8 | 80 | 80 |
| H2 clamp(2.1rem,1.4rem+2.4vw,3.3rem) | 33.6 | 33.6 | 40.8 | 47 | 52.8 | 52.8 | 52.8 |
| `.prose h2` clamp(1.9rem,…,2.8rem) | 30.4 | 30.4 | 35.5 | 39.8 | 44.2 | 44.8 | 44.8 |
| `.lead` | 17.3 | 17.5 | 19.1 | 20.1 | 20.8 | 20.8 | 20.8 |
| `.counter b` | 64 | 64 | 71 | 78.7 | 86.4 | 91.2 | 105.6 |
| `section` padding-block | 56 | 56 | 61.4 | 81.9 | 102.4 | 112 | 112 |
| `.prose section` padding-block | 36 | 36 | 38.4 | 51.2 | 64 | 64 | 64 |
| `.hero` padding top / bottom | 56/48 | 56/48 | 69.1/53.8 | 92.2/71.7 | 115.2/89.6 | 120/96 | 120/96 |
| Hero layout | 1 column, no mark | same | 1 column, no mark | 2 columns + mark | same | same | same |
| Home grids (outcomes, band, split, CTA, disclosure) | all 1 column | same | all 1 column | all 2-3 columns | same | same | same |
| Counters | 1 column | 1 column | 3 columns | 3 | 3 | 3 | 3 |
| /setup/ settings table | stacked | stacked | table | table | table | table | table |
| Steps | stacked number | stacked | grid | grid | grid | grid | grid |
| Reference details (JS) | closed | closed | open | open | open | open | open |
| Mini panel | ≤520 variant | ≤520 variant | default | default | default | default | default |
| Horizontal overflow (measured, `scrollWidth`) | not measured | not measured | none, 8 pages | none | none | none | none |

Notes:
- At 1920 the 1200px content column leaves 360px on each side. Nothing changes above 1440 except `.counter b`, which keeps growing until 112px at 2133px.
- Headless Chrome's minimum viewport was 518px. At 518 the header was 60px and no page overflowed horizontally. 320 and 375 are computed only.

---

## 5. `site/app.js`, function by function

A single IIFE in strict mode. ES5 syntax. No dependencies. Loaded `defer`, before `shakuf.js`.

1. **Copy buttons** (:11-50). For every `[data-copy]` element that contains a `pre`:
   - It creates `<button type="button" class="copy-btn">העתקה</button>` with `aria-label="העתקה: " + data-copy` (fallback `הקוד`).
   - On click it copies `pre.innerText` with `navigator.clipboard.writeText`.
   - Success: text `הועתק ✓`, `data-copied="true"`, and `say('הועתק ללוח')`.
   - Failure or no Clipboard API: text `ההעתקה נכשלה`, `data-copied="false"`, `say('ההעתקה נכשלה, יש להעתיק ידנית')`.
   - It resets to `העתקה` after 2600ms.
   - The button is appended to `.code-bar` when present, otherwise to the block.
2. **`say(msg)` live region** (:53-64). Lazily creates `div.sr-only[role=status][aria-live=polite]` at the end of `<body>`. Clears it, then sets the message after 60ms so a repeat message is re-announced.
3. **Reference groups** (:72-74). If `(min-width: 760px)` matches at load, sets `open` on every `details[data-open-wide]`. Runs once; not on resize.
4. **`revealHash()`** (:83-95). Runs on load and on `hashchange`. Finds the element whose id equals `location.hash`, opens every closed `<details>` ancestor, and calls `scrollIntoView()` only if it opened one.
5. **Platform tabs** (:98-131). For each `[data-tabs]` group:
   - Collects `[role=tab]` and the panels from `aria-controls`.
   - `select(i, moveFocus)` sets `aria-selected`, a roving `tabIndex` (0 or -1) and panel `hidden`.
   - Click selects. Keydown: `ArrowLeft` next, `ArrowRight` previous (RTL-aware), `Home`, `End`; focus moves on key selection.
   - Initial `select(0)`.
6. **Phone menu upgrade** (:141-169). Replaces `label.nav-toggle` with a `<button type="button">` that has the same class and moved children, plus `aria-controls="site-nav"`.
   - The checkbox gets `tabIndex=-1` and `aria-hidden="true"`.
   - `set(open)` syncs `checkbox.checked` and `aria-expanded`. Click toggles.
   - A document-level Escape handler closes the menu when it is open and focus is on the button or inside `#site-nav`, then refocuses the button.
7. **Open the real widget** (:178-185). On `document` `shakuf:ready`, takes `e.detail` as the API. If `api.open` is a function, unhides every `[data-shakuf-open]` and binds click → `api.open()`.

All visible and announced strings are Hebrew. There are no English variants.

---

## 6. SEO / GEO assets

### 6.1 `robots.txt`
`User-agent: *` / `Allow: /` / `Sitemap: https://shakuf.yuvalrahamim.com/sitemap.xml`. No disallows.

### 6.2 `sitemap.xml`
Seven `<url>` entries, all `lastmod` `2026-12-04`:

| URL |
|---|
| `/` |
| `/setup/` |
| `/disclaimer/` |
| `/terms/` |
| `/changelog/` |
| `/accessibility/` |
| `/en/` |

There are no `changefreq`, `priority` or `xhtml:link` hreflang annotations. The build regenerates the file from git dates (§7).

### 6.3 `llms.txt` (21 lines)
- H1 `# שקוף (Shakuf)`.
- A blockquote summary in English: free, open-source; one button; no server, account or data collection; adjusts display only; not SI 5568 conformance.
- Author line with `https://yuvalrahamim.com/`, Apache-2.0, npm name.
- "Pages (Hebrew unless noted)": the 7 sitemap URLs with one-line descriptions.
- "Elsewhere": GitHub, npm, and the install tag.

### 6.4 Per-page head tags

| Page | title | description | canonical | hreflang | og:type / site_name / locale | og:url / title / description | JSON-LD | robots |
|---|---|---|---|---|---|---|---|---|
| `/` | yes | yes | yes | he, en, x-default | website / שקוף / he_IL | yes / = title / shorter than meta | SoftwareApplication, Person, FAQPage | — |
| /setup/ | yes | yes | yes | — | website / שקוף / he_IL | yes / title minus ` · שקוף` / = meta | — | — |
| /changelog/ | yes | yes | yes | — | website / שקוף / he_IL | yes / = title / = meta | — | — |
| /disclaimer/ | yes | yes | yes | — | website / שקוף / he_IL | yes / = title / = meta | — | — |
| /terms/ | yes | yes | yes | — | website / שקוף / he_IL | yes / = title / = meta | — | — |
| /accessibility/ | yes | yes | yes | — | website / שקוף / he_IL | yes / = title / = meta | — | — |
| /en/ | yes | yes | yes | en, he, x-default | website / Shakuf / en_US | yes / = title / shorter than meta | — | — |
| 404 | yes | — | — | — | — | — | — | `noindex` |

Shared on all 8 (from `head-assets.html`):
- `color-scheme: light`
- `theme-color: #f4f5f7`
- `og:image` `https://shakuf.yuvalrahamim.com/og/home.png` 1200x630, with Hebrew `og:image:alt` `שקוף: המבקר בוחר איך האתר נראה. תוסף נגישות חינמי בקוד פתוח לאתרים בעברית.`
- `twitter:card = summary_large_image`. There are no `twitter:title`, `twitter:description` or `twitter:image` tags; previews fall back to OG.

### 6.5 Favicon set
- `favicon.svg` (32 viewBox): rounded paper square with the three-part mark in ink, cobalt and tint.
- `favicon-48.png` (48x48).
- `apple-touch-icon.png` (180x180).
- There is no web manifest, `mask-icon` or `.ico`.

### 6.6 `_headers` (Cloudflare Pages)
- `/*`:
  - `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()`
  - `Cross-Origin-Opener-Policy: same-origin`
- `'unsafe-inline'` in style-src exists for the widget's injected `<style>` elements (comment :8-13). The pages' 40 inline `style=` attributes also depend on it.
- Cache-Control:

  | Path | Cache-Control |
  |---|---|
  | `/shakuf.js`, `/shakuf.js.map` | `public, max-age=3600` |
  | `/style.css`, `/app.js` | `max-age=86400` (URLs are `?v=` hashed) |
  | `/fonts/*` | `max-age=31536000, immutable` |
  | `/favicon.svg`, `/favicon-48.png`, `/apple-touch-icon.png` | `max-age=86400` |
  | `/og/*` | `max-age=86400` |

  HTML, `sitemap.xml`, `robots.txt` and `llms.txt` have no explicit rule.

### 6.7 Fonts (`site/fonts/`)
- `rubik-hebrew-v31.woff2` and `rubik-latin-v31.woff2`: variable 300-900.
- `karantina-700-hebrew-v13.woff2` and `karantina-700-latin-v13.woff2`.
- `jbmono-latin.woff2`: 400-500, Latin only.
- OFL licence files for all three families.
- Preloaded on every page: Rubik Hebrew and Karantina Hebrew.

---

## 7. Build pipeline (`npm run build:site`)

`package.json:15`:
1. `npm run build`, which builds the widget workspace `@shakuf-widget/widget` into `packages/core/dist/`.
2. Copy `packages/core/dist/shakuf.js` and `shakuf.js.map` into `site/`.
3. `node scripts/build-site-partials.mjs`.

`scripts/build-site-partials.mjs`, step by step:
1. **Constants** (:50-68). `SITE_DIR=site/`, `PARTIALS_DIR=site/_partials/`, `ORIGIN=https://shakuf.yuvalrahamim.com`. `TARGETS`: the 8 page files with their URLs (404 → `null`).
2. **Read partials** (:158-175). Every `site/_partials/*.html`: header, footer, head-assets, compliance-table. The marker name comes from the filename: `compliance-table.html` → `COMPLIANCE_TABLE`. The partial's leading `<!-- … -->` doc comment is stripped (`stripLeadingComment`, also strips a BOM). The body is wrapped as `<!-- NAME:START — generated from site/_partials/x.html. Do not hand-edit; run \`npm run build:site\` after changing the source. -->` … `<!-- NAME:END -->`.
3. **Hash assets** (:100-110, :179). For `/style.css` and `/app.js`: sha1 of the file with CRLF normalised to LF, first 8 hex characters.
4. **For each target** (:181-200):
   - For each partial, regex-replace the existing `<!-- NAME:START … NAME:END -->` block, if present. Pages without a marker pair are skipped silently for that partial.
   - For HEADER only, `markCurrent()` appends `aria-current="page"` to every `<a>` whose `href` equals the page URL, except `class="brand"`.
   - `versionAssets()` rewrites `href|src="/style.css(?v=…)?"` and `/app.js` to the current `?v=<hash>`.
   - The file is written only if it changed.
5. **Guard** (:202-210). If no marker was filled anywhere, exit 1.
6. **Log** a count of markers filled and files changed.
7. **Sitemap** (:135-155). Skipped when `CF_PAGES` is set, because a shallow clone has no dates. Otherwise, for each target with a URL: `lastmod` = today if `git status --porcelain` shows the file dirty, else `git log -1 --format=%cs` for that file. Writes `sitemap.xml` only if it differs.

Properties:
- Idempotent.
- Every page is a complete, servable file with or without the build.
- `shakuf.js` is not `?v=` hashed; it relies on its 1h cache.
- Current hashes in the pages: `style.css?v=9d82b772`, `app.js?v=f9478d54`.

---

## 8. Observations (facts only)

### 8.1 Dead CSS (no element on any of the 8 pages matches)

Each selector was run with `querySelectorAll` against all 8 pages. Before the run, the elements app.js creates at runtime were injected, and `html[data-shakuf-motion]` was counted as live.
- `style.css:153-154`, `:254`. `.center`, `.center .lead`, `.center .btn-row`. No `.center` element exists.
- `style.css:255`. `.btn[aria-pressed="true"]`. No element has `aria-pressed`.
- `style.css:433-449`, `:692`. The entire `.cards` / `.card` / `.card.tint` / `.card.blue` / `.card-icon` family, plus the `.card:hover` reduced-motion override.
- `style.css:434-435`. The `max-width:960px` and `max-width:600px` queries exist only for `.cards`.
- `style.css:483`. `.notice h2`. The H2 on /disclaimer/ sits outside `.notice` (`disclaimer/index.html:98-99`).
- `style.css:604`. `.band :not(pre) > code` and `.cta :not(pre) > code`. The band has no `<code>`; the CTA's only `<code>` is inside `<pre>` (`index.html:365`).
- `style.css:637`. `.steps .code`. No step contains a code block.
- `style.css:646`. `.details-body .code:last-child`. No details body ends with a code block.
- `style.css:651`. `.band details`. The band has no `<details>`.
- The reverse case, a class used without a rule: `o-motion` at `index.html:239`.

### 8.2 Cascade and layout facts
- **`.code.wrap` also matches the layout `.wrap` rule** (`style.css:158`), so those blocks get `width:min(100% - 2×pad, 1200px)` and `margin-inline:auto`.
  - Measured on /setup/ at 1280 inside a 773px column: `.code.wrap` = 653px, plain `.code` = 733px, the `.code.rtl` prompt = 773px.
  - At 1024: 697px for the two quick-install blocks in a 777px column.
  - Wrapping blocks are therefore 2×`--pad` narrower than their non-wrapping siblings and centred. Affected blocks:
    - `setup/index.html:98, 111, 252, 282, 342, 369, 439, 569, 613, 635`
    - `index.html:363` (where `.cta .code{margin:0}` keeps it start-aligned but still narrower)
    - `en/index.html:152`
- **`.page-head` padding is overridden on `.prose` pages.**
  - `.prose section` (`style.css:656`, specificity 0,1,1) beats `.page-head` (`:654`, 0,1,0).
  - Measured at 1280: /terms/, /changelog/, /disclaimer/, /accessibility/ and /en/ have a page-head padding of 64px/64px, while /setup/ and 404 get the intended 88px/48px.
- **The global `:focus-visible { border-radius: 6px }`** (`style.css:129`) overrides the skip link's 12px radius (`:118`), because it comes later at equal specificity.
- **`.code pre` is declared in two separate rules** (`style.css:565-569` and `:577-585`). `html` is likewise declared twice (`:91`, `:98`).
- **Exact-pixel overlaps.**
  - At exactly 760px, CSS `max-width:760px` (phone menu, `style.css:195`) and JS `min-width:760px` (open details, `app.js:72`) both match.
  - At exactly 640px, `max-width:640px` (stacked table, `:533`, `:541`) and `min-width:640px` (steps grid, `:629`) both match.
- **`#motion-toggle` markup ships on all 7 partial-header pages** but displays only on `/`. On /en/ it is absent.
- **On phones the motion pause is behind the menu.** At ≤760px the control sits inside `nav#site-nav` (`_partials/header.html:45-48`), and that nav stays `display:none` until the menu is opened (`style.css:216-217`). So on a phone the homepage's only pause control is hidden behind `תפריט`. The accessibility statement describes it as `בכפתור ״עצירת תנועה״ שבראש העמוד` (`accessibility/index.html:128`).
- **Not every page has a highlighted nav item.** The header partial comment says the home link exists `so every page has a highlighted item` (`_partials/header.html:6-7`). The header nav has no link for /disclaimer/, /terms/ or /accessibility/, so those pages, like 404, carry no `aria-current` at all. `grep -c aria-current` gives 0 for `disclaimer/index.html`, `terms/index.html`, `accessibility/index.html` and `404.html`.
- **Two `aria-current="page"` links on /setup/**: the nav link (`setup/index.html:55`) and the header install button (`:64`). On /en/, the install button points to `#install` (`en/index.html:72`); on every other page it points to `/setup/`.

### 8.3 Links and fragments
- **No broken internal links or fragments.** Every `/path/` and `#id` on the 8 pages resolves (checked against the ids on each target page). External links were not fetched.
- **`#selfhost` sits inside a closed `<details>` that has no `data-open-wide`** (`setup/index.html:582`, `:622`). With JS, `revealHash` opens it. With JS off, the links at `index.html:343`, `changelog/index.html:400` and `setup/index.html:560, 577` land on a collapsed group. `#motion-css` (`setup/index.html:391`) sits in a `data-open-wide` group: open at ≥760px with JS.
- **No Hebrew page links to `/en/`.** The only pointer is the `hreflang` alternate in the homepage head (`index.html:10`). The header and footer partials have no language switch.
- **Changelog version headings have no ids** (`changelog/index.html:95, 138, 209, 434, 486, 549, 599, 680, 702`), so individual releases cannot be linked.
- **Terms §4 refers to a link that is not on that page.** `הקישור לאתר האישי של יובל רחמים מוביל לאתר נפרד` (`terms/index.html:173`); the link exists on `/` (`index.html:379`) and `/en/` (`en/index.html:175`), not on /terms/.

### 8.4 Copy and data inconsistencies
- **Bundle size.** The homepage counter says `15` `KB` (`index.html:327`) and /setup/ says `כ-15KB דחוס (gzip)` (`setup/index.html:586`). The changelog says the bundle grew to `15.94 KB` in 0.4.1 (`changelog/index.html:191`).
- **FTC fine date wording.** `ב-2025` (`index.html:261`) vs `בינואר 2025` … `שאושר באפריל 2025` (`disclaimer/index.html:170-172`).
- **Coordinator duty wording.**
  - The English footer qualifies it: "for many sites a designated accessibility coordinator" (`en/index.html:201`).
  - The Hebrew footer partial does not: `מינוי רכז נגישות` (`_partials/footer.html:22-24`). Neither does the AI prompt (`setup/index.html:182-183`).
  - Changelog 0.4.0 says this wording was softened to "many sites" in the README, setup guide and disclaimer (`changelog/index.html:323-326`).
- **The FAQ JSON-LD answer differs from the visible answer.** JSON-LD (`index.html:56`) lists the five duties and ends `שקוף מתאים תצוגה בלבד.` The visible text (`index.html:276-278`) ends `חמש מתוך שש הדרישות נשארות באחריות בעל האתר; שקוף עוזר בשישית.` Only the first sentence is shared.
- **`og:image:alt` is Hebrew on /en/** (`_partials/head-assets.html:26`, injected into `en/index.html`).
- **/en/ preloads only the Hebrew font subsets** (`head-assets.html:28-29`).
- **The copy button on /en/ is Hebrew.** `העתקה` / `הועתק ✓`, announced as `הועתק ללוח`, with no `lang` attribute (`app.js:18, 21, 27, 31`; block at `en/index.html:152`).
- **Hebrew in monospace contexts.** JetBrains Mono is Latin-only (`style.css:58` unicode-range). Hebrew inside mono contexts renders from fallback fonts: the `.ltr` lines of the AI prompt (`setup/index.html:158-161`), the React snippet (`:266`) and the recommended-install snippet (`:115`).
- **Stale comments**
  - `scripts/build-site-partials.mjs:56-57` says "/changelog/ is English and has no HEADER or FOOTER pair". The changelog is Hebrew and has both (`changelog/index.html:2, 42, 729`); /en/ is the page without them.
  - `_partials/head-assets.html:15-16` says "Only the Hebrew file is preloaded". Two files are preloaded: Rubik Hebrew and Karantina Hebrew (`:28-29`).
  - `style.css:3` says "heavy Rubik headings". Headings are Karantina (`style.css:143`).
  - `style.css:189-190` says the menu checkbox "stays in the tab order". app.js removes it from the tab order (`app.js:153`).
- **Head tag gaps.**
  - hreflang appears only on `/` and `/en/`.
  - JSON-LD appears only on `/`.
  - The only Twitter tag is `twitter:card`.
  - 404 has no description or canonical (`404.html:9-29`).
  - /setup/'s `og:title` drops the ` · שקוף` suffix that its `<title>` and every other page's og:title carry (`setup/index.html:6, 13`).
- **40 inline `style=` attributes**: `index.html` 7, `setup/index.html` 18, `changelog/index.html` 10, `disclaimer/index.html` 3, `en/index.html` 1, `404.html` 1.
  - The 9 changelog date spans repeat `font-weight:400;font-size:.6em`.
  - `max-width:none` on `.lead` appears 3 times (`index.html:256, 275`, `en/index.html:81`).
  - `padding-top:0` on two homepage sections (`index.html:352, 372`).
- **Compliance table inline margin.** `margin:28px 0` comes from the partial (`_partials/compliance-table.html:17`), not from CSS.

### 8.5 Copy repeated across pages

Six-word shingles found on 2 or more pages or partials. Header, footer and table partials were removed from the pages first, so the repeats are in page-authored text.

| Repeated text (first words) | Locations |
|---|---|
| `אינו הופך אתר לנגיש ואינו מבטיח עמידה בת״י 5568 או בכל דין אחר` | full sentence: `disclaimer/index.html:101-102`, `terms/index.html:137-138`. First half (`אינו הופך אתר לנגיש ואינו מבטיח עמידה בת״י 5568.`) at `index.html:142`. Second half (`מבטיח עמידה בת״י 5568 או בכל דין אחר`) at `index.html:257` |
| `האחריות לעמידת האתר בדרישות הדין חלה על בעל האתר בלבד` | `disclaimer/index.html:221`, `terms/index.html:139`; also in the footer partial (`footer.html:24`, different wording: `האחריות לעמידה בדין`) |
| `אינן נכונות, והשימוש בהן חושף אתכם לאחריות משפטית משלכם` | `disclaimer/index.html:194-195`, `terms/index.html:193` |
| `התוכנה מסופקת כמות שהיא (AS IS), ללא …` | `disclaimer/index.html:216`, `terms/index.html:97` |
| `אין לפתוח issue ציבורי בנושא אבטחה.` | `disclaimer/index.html:238`, `terms/index.html:272` |
| `העדפה כמו ״ניגודיות גבוהה״ עשויה להעיד על מוגבלות, ומידע כזה לא צריך להגיע לשרת של אף אחד` | `index.html:334-335`, `terms/index.html:161-162` |
| `התוסף עצמו אינו יוצר יחסי מעבד-מידע ואינו מוסיף דבר לבאנר הקוקיז.` | `index.html:339-340`, `setup/index.html:549-550` |
| `שקוף נבנה ומתוחזק על ידי יובל רחמים.` | `index.html:378`, `terms/index.html:211` |
| `פרסום הצהרת נגישות, מינוי רכז נגישות ובדיקה של מורשה נגישות` | `setup/index.html:182-183` (prompt), `_partials/footer.html:23` |
| `אין שרת, אין חשבון, אין מפתח רישוי` | `setup/index.html:548`, `disclaimer/index.html:154` |
| `אם מדיניות הפרטיות שלכם מונה צדדים שלישיים בשמם, jsDelivr שייך …` | `setup/index.html:557`, `changelog/index.html:398` |
| `אם אתם שומרים את הפלט של getPrefs() בפרופיל משתמש, זו החלטה שלכם … ״ניגודיות גבוהה״ או ״גופן ידידותי לדיסלקציה״ … זו הסיבה שאנחנו לא נוגעים בהם.` | `setup/index.html:496-499`, `changelog/index.html:526-529` |
| `transform, filter, perspective, contain או will-change.` (the `#shakuf-root` warning) | `setup/index.html:353`, `changelog/index.html:472-473` |
| `הכלל שלנו נוגע רק ב-animation-*, ב-transition-* וב-scroll-behavior` | `setup/index.html:404`, `changelog/index.html:351` |
| Install tag `<script src="https://cdn.jsdelivr.net/npm/@shakuf-widget/widget" defer></script>` with bar `html · before </body>` | `index.html:364-365`, `en/index.html:153-154`; the same tag (other bar) at `setup/index.html:100`; a variant in the prompt at `:157` |
| English summary sentences ("open-source accessibility widget for Hebrew websites", "It adds one button through which each visitor adjusts…", "No server, no account, no data collection", "substitute for making the site accessible") | `en/index.html:82-84, 120`, `llms.txt:3` |
| Compliance table (partial, by design) | `index.html:281-297`, `disclaimer/index.html:118-134` |
