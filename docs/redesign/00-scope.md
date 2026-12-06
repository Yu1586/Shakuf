# Scope: how the redesign brief maps onto Shakuf

The redesign brief (2026-12-06) was written for a SaaS product: sign-up, login, onboarding, sidebar, console, app pages, roles, plans, emails, and Linear/Jira/Monday/Asana as the comparison set. On 2026-12-06 Yuval confirmed it should be applied to Shakuf, adapted. This file records the adaptation so every later phase uses the same reading.

## Surface mapping

| Brief says | Shakuf has | Treated as |
|---|---|---|
| Logo, brand | Aperture/lens mark, favicon set, OG image, wordmark "שקוף" | In scope, full |
| Marketing site | 8 static pages in `site/` | In scope, full |
| Sign-up, login | Nothing. No accounts by design (no server, no personal data) | Not built. Adding accounts would break a core product promise; not proposed |
| Onboarding | The install path: find the snippet, paste one `<script>` tag, optionally set `data-*` (`/setup/`) | In scope as "installer onboarding": time from landing to a working widget on your own site |
| Sidebar, console, app pages | The widget panel (shadow DOM on every host site) and its launcher | In scope, full. This is "the app" |
| Dense data page | `/setup/` settings reference, `/changelog/`, the panel's navigation lists | In scope |
| Settings | The panel itself (the visitor's settings) and the installer's `data-*` settings | In scope |
| Modals, menus, toasts | Panel (dialog), phone menu, `<details>`, live-region announcements | In scope |
| Roles | Two audiences: **visitors** on a host site (use the panel) and **installers** (site owners, agencies, developers, AI coding agents) | Every journey is tested for both |
| Plans | None. Free, Apache-2.0 | Not applicable |
| Email templates | None | Not applicable |
| Error pages | `404.html`; widget error isolation per feature; missing-config state in the panel | In scope |
| Themes and modes | Site: light only (a decision of 2026-10-10). Widget: follows host language he/en, RTL/LTR, `forced-colors`, `prefers-reduced-motion`, print; the accent colour is set by the installer | All in scope |
| Competitors | Linear, Notion, Jira, Monday, Asana, ClickUp, Todoist, Google Tasks | Kept for craft reference only. The real category is accessibility widgets/overlays (UserWay, accessiBe, EqualWeb, Enable/Nagich and others), which Shakuf positions against on honesty |
| Performance | Widget bundle size on every host page (17 KB gzip budget) and site Core Web Vitals | In scope, the bundle budget is a hard constraint |

## Two things that make this project different from a normal redesign

1. **The widget's look is partly someone else's.** It renders on third-party sites with their fonts, colours and CSS around it. Its design has to hold up on any page, with any accent colour, and stay inside a shadow root and a 17 KB budget.
2. **Copy carries legal weight.** Certain claims may never be published in any language (see [constraints.md](constraints.md)). The current honest tone ("we say this first, on purpose") is an asset, not filler to be rewritten away.
