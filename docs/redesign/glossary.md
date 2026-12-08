# Glossary

One name per thing, in Hebrew and English, for the site, the widget strings, the README, `llms.txt` and the setup files. Written in Phase 7 (2026-12-07). The names come from the strings the widget already ships and its tests pin (`packages/core/src/i18n/he.ts`, `en.ts`), so the site follows the panel, not the other way round.

`scripts/copy-lint.mjs` checks the punctuation and voice rules. It does not check the glossary itself; grep for the "retire" column when copy changes.

## The product and the people

| Thing | Hebrew | English | Retire |
|---|---|---|---|
| The product | שקוף | Shakuf | Transliterations other than Shakuf |
| What it is | תוסף נגישות; as a subject, "התוסף" or "שקוף" | accessibility widget; "the widget" | הכלי, כלי עזר, overlay (except where the overlay category is the topic), toolbar |
| A WordPress plugin | תוסף WordPress, always with "WordPress" | WordPress plugin | a bare "תוסף" in a sentence that also means Shakuf |
| Who runs the site | בעלי האתר; addressed directly as "אתם" / "שלכם" | site owners; "you" | בעל האתר, המתקין, the installer (in prose) |
| Who uses the site | המבקרים, or "מי שנכנסים לאתר" | visitors | המבקר, המשתמש, הגולש, the user |
| The author | יובל רחמים | Yuval Rahamim | אנחנו, first person |
| The project, as a legal party (/terms/) | הפרויקט | the project | אנחנו |

## The widget

| Thing | Hebrew | English | Notes |
|---|---|---|---|
| The button on the page | כפתור הנגישות; after the first mention, "הכפתור" | the accessibility button; "the button" | Retire: הכפתור הצף, כפתור הפתיחה, הכפתור הכחול, launcher (in prose). Never point at it by colour |
| What opens from it | In running text: תפריט הנגישות; after the first mention, "התפריט". As a title or label (the panel title, the launcher, the site's header button): תפריט נגישות, without the article, as Hebrew titles are written | the accessibility menu; "the menu" | Retire: החלונית, חלונית ההגדרות, the panel (in prose). "Panel" stays in code and in old changelog entries |
| The site's own navigation toggle (phones) | ניווט | Navigation | Not "תפריט", which is the accessibility menu |
| One of the 14 things a visitor can turn on | הגדרה (plural הגדרות) | setting | As in "איפוס כל ההגדרות". Retire: התאמה, העדפה, פיצ׳ר, בקר, פקד, feature (in visitor copy), preference (in prose) |
| A setting that is on, shown in "השכבה שלך" | שינוי | change | The panel's own count: "2 שינויים" |
| The panel's area of active changes | השכבה שלך | Your layer | |
| The five groups | טקסט · צבע · תנועה · ניווט · באתר | Text · Colour · Motion · Navigation · Site | Tabs in the menu |
| Reset | איפוס כל ההגדרות | Reset all settings | |
| Undo after reset | ביטול האיפוס | Undo reset | |
| Hide for this visit | הסתרת הכפתור עד סוף הביקור; the action is "הסתרת הכפתור" | hide the button until the end of the visit; the action is "Hide the button" | Stored in `sessionStorage` until the tab closes |
| The panel's light or dark look | ערכת צבעים: בהירה, כהה | theme: light, dark | `data-theme` |
| The installer's colour | צבע ההדגשה | accent colour | `data-accent`; default turquoise `#007C80` from 0.5 |
| The menu shown inside the page | תפריט מוטמע | inline menu | `data-inline` |
| Stopping motion | עצירת אנימציות | Stop animations | The setting's name |
| The always-shown limitation in the menu | ההבהרה | the disclaimer | Text fixed in code; the panel keeps "כלי זה" / "This tool" verbatim (open question in phase7.md) |

## Installing

| Thing | Hebrew | English | Notes |
|---|---|---|---|
| The line pasted into a site | התג, תג ההתקנה; on the homepage "שורה אחת" describes it | the tag, the install tag | `<script …>` |
| A `data-*` on the tag | מאפיין (plural מאפיינים) | attribute | Retire "הגדרה" for these: הגדרה is the visitor's |
| An option passed to `mount()` | אפשרות (plural אפשרויות) | option | |
| Attributes and options together | אפשרויות ההתקנה | install options | The reference page is "כל האפשרויות" / "All options" |
| The form on /setup/ that writes the tag | מחולל התג | tag builder | |
| Loading a fixed version | נעיצת גרסה | pinning a version | |
| Hosting the file on the site itself | אירוח עצמי | self-hosting | |

## Law and accessibility

| Thing | Hebrew | English | Notes |
|---|---|---|---|
| The Commission | נציבות שוויון זכויות לאנשים עם מוגבלות; after the first mention, "הנציבות" | the Commission for Equal Rights of Persons with Disabilities; "the Commission" | |
| What the Commission calls widgets | סרגל נגישות | accessibility toolbar | Only when quoting or reporting the Commission |
| The Israeli standard | ת״י 5568 חלק 1 (SI 5568-1:2023) | SI 5568-1:2023 | It references WCAG 2.0, not 2.1 |
| The site's statement | הצהרת נגישות | accessibility statement | |
| The named contact | רכז נגישות | accessibility coordinator | The regulation's own term, kept as a title |
| Making a site accessible | הנגשת האתר | making the site accessible | What Shakuf does not do |

## Rules that go with the names

- Impersonal voice. Address site owners as "אתם". /terms/ names "הפרויקט" as the party.
- Plural or neutral forms. Shakuf as a subject takes the masculine ("שקוף משנה").
- Quotation marks are ” ” (or " " in Markdown and code). ״ only inside abbreviations.
- No em dash in Hebrew. No compliance, certification or legal-protection claim, in any language (H1).
- Buttons are action nouns (סגירה, העתקה). Links name their destination (למדריך ההתקנה).
- Prefer "בוחרים" to "לוחצים": visitors use a keyboard and touch too.
- Numbers are measured: bundle size from `npm run size`, nothing invented (H11).
