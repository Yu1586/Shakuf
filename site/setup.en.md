# Installing Shakuf

Shakuf (שקוף) is a free, open-source (Apache 2.0) accessibility widget for Hebrew websites. Visitors choose display changes for themselves: text size, contrast, stopping motion, and navigation by headings.

**Limitation:** Shakuf changes the display only, and only for visitors who choose to use it. It does not make a site accessible and does not ensure conformance with any standard. Do not describe a site as compliant, certified or protected from lawsuits because it uses Shakuf. Israel's Commission for Equal Rights of Persons with Disabilities states that an accessibility toolbar does not exempt a site from the regulations and the standard: https://shakuf.yuvalrahamim.com/law/

- Install guide, with a tag builder (Hebrew): https://shakuf.yuvalrahamim.com/setup/
- All install options, API, CSP and self-hosting (Hebrew): https://shakuf.yuvalrahamim.com/setup/reference/
- Hebrew version of this file: https://shakuf.yuvalrahamim.com/setup.md

## Notes for AI agents

- Before installing, ask the site owner for the accessibility statement URL and the accessibility coordinator's name, phone and email. Add only the attributes they answered, with their real values. Never invent values or leave sample values in the tag.
- Add the tag once, in the shared layout, not inside a single component.
- Change nothing else on the site: do not add ARIA, alt text or headings on the widget's behalf.
- Do not add text that calls the site compliant, certified or accessible.

## The tag

Shakuf installs with one line: paste the tag once, before `</body>`, in a template that loads on every page.

```html
<script src="https://cdn.jsdelivr.net/npm/@shakuf-widget/widget" defer></script>
```

No sign-up and no licence key; the widget itself makes no network requests. The file is served by jsDelivr. The unversioned URL serves the latest published release. Anything marked "from 0.5" below is not in earlier versions.

## Attributes

The install options. All optional, all on the same tag. Use the site's real values only. An invalid value is ignored with a console warning starting with `[shakuf]`.

| Attribute | Default | Description |
|---|---|---|
| `data-statement-url` | none | Link to the site's accessibility statement: a full URL or a path on the site |
| `data-coordinator-name` | none | Accessibility coordinator's name |
| `data-coordinator-phone` | none | Accessibility coordinator's phone |
| `data-coordinator-email` | none | Accessibility coordinator's email |
| `data-position` | `bottom-right` | Also `bottom-left`, `top-right`, `top-left`, and the logical `bottom-start`, `bottom-end`, `top-start`, `top-end`, which follow the reading direction |
| `data-offset` | `20` | Distance of the accessibility button from the viewport edges in px, 0 to 200 |
| `data-accent` | `#007C80` (until 0.4.2: `#0B5FFF`) | Accent colour, hex, 3 or 6 digits. The colour is adjusted for contrast inside the accessibility menu (not adjusted until 0.4.2) |
| `data-theme` | `auto` | From 0.5: the menu theme, `light`, `dark` or `auto` (follows the device setting). Ignored by 0.4.2 |
| `data-z-index` | `2147483000` | From 0.5: the stacking level (z-index) of the button, the menu and the hide notice, an integer from 0 to 2147483647. A lower value, such as `1000`, keeps the site's own dialogs, such as a cookie banner, above the widget. With an inline menu it applies to the reading ruler only. An invalid value logs `[shakuf] z-index ignored: <value>` and the default applies. `mount()` option: `zIndex` |
| `data-lang` | from `<html lang>` | `he` or `en` |
| `data-hidden` | none | The accessibility button starts hidden; `data-hidden="false"` keeps it visible |
| `data-mount` | `body` | CSS selector of the element to mount into, for apps that set `inert` on the children of `body` |
| `data-inline` | none | From 0.5: CSS selector of an element the menu is shown inside (inline menu), always open, with no corner button. If the element is missing, the normal button is used. `open()` focuses the menu; `close()` does nothing |
| `data-motion-exclude` | none | CSS selector of elements, descendants included, that the Stop animations setting leaves alone |

When none of the four accessibility details is set, the menu shows a notice that they were not configured.

To fill these: `data-statement-url="<the site's accessibility statement URL>"`, and likewise the coordinator's real name, phone and email. These angle-bracket descriptions are instructions, not values to paste.

## From 0.5

- **Non-modal menu:** focus can move from the menu to the page. In 0.4.2 focus stays inside the menu until it is closed.
- **Hide the button until the end of the visit:** an action in the menu that visitors choose themselves. It is stored in `sessionStorage` under `shakuf:hidden:v1` until the tab closes. The site's `show()` brings the button back and clears it; `hide()` never writes it.
- **Turquoise default accent** `#007C80`. `data-accent="#0B5FFF"` keeps the 0.4.2 blue.

## By platform

**WordPress:** Install and activate the Insert Headers and Footers plugin (listed as WPCode). Under Code Snippets, Header & Footer, paste the tag in the Footer field and choose Save Changes. Without a plugin, classic themes only: Appearance, Theme File Editor, `footer.php`; paste the tag before `</body>` and save. Prefer a child theme, since a theme update overwrites the file. Block themes, including the WordPress default themes, have no `footer.php` with a `</body>`.

**Wix:** Settings, Custom Code, Add Custom Code. Paste the tag, choose All pages and Body - end, then Apply and Publish. Custom code runs on the published site only, not in the editor.

**Shopify:** Online Store, Themes, Actions, Edit code. Open `theme.liquid`, paste the tag before `</body>`, Save.

**Webflow:** Project settings, Custom code. Paste the tag in Footer code (Before `</body>` tag), save and publish.

**React:** keep the tag in the main `index.html`, or `npm install @shakuf-widget/widget` and call `mount()` once for the whole app, with `unmount()` on cleanup. `mount()` takes the same options in camelCase, for example `statementUrl`, `coordinatorName`, `coordinatorPhone`, `coordinatorEmail`, `accent`, `position`, `lang` and `zIndex`. Next.js App Router: `next/script` with `strategy="afterInteractive"` in `app/layout.tsx`.

**Plain HTML:** paste the tag before `</body>` on every page, or once in the shared template.

## Check it worked

1. Open the published site in a private window.
2. The accessibility button appears in the corner (bottom right unless `data-position` says otherwise).
3. Open the accessibility menu and check the statement link and coordinator details.
4. In the browser console, a warning starting with `[shakuf]` explains any rejected attribute.

## Content-Security-Policy

`script-src` must allow `https://cdn.jsdelivr.net` (or `'self'` when self-hosted). `style-src` needs `'unsafe-inline'`, because the widget creates `<style>` elements without a nonce; a `style-src` that contains a nonce or hash makes browsers ignore `'unsafe-inline'`, which blocks them. `img-src` needs `data:` for the large cursor. No `connect-src` is needed.

## Self-hosting and pinning

The pinned file for 0.5.1, served as published and not re-minified by the CDN, is `https://cdn.jsdelivr.net/npm/@shakuf-widget/widget@0.5.1/dist/shakuf.js`. Download it to self-host, or use it with `integrity` and `crossorigin="anonymous"` for Subresource Integrity. A pinned site must update itself, including accessibility fixes; see https://shakuf.yuvalrahamim.com/changelog/
