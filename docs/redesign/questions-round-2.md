# Questions, round 2 (Phase 2 gate)

Asked 2026-12-06, after the research. Each question names the principle in [principles.md](principles.md) it settles, gives the options, and says which one the research supports.

## Panel

1. **Modal or non-modal panel? (principle 8)** WAI-ARIA allows a focus trap only when the page behind is inert and hidden, but the research's strongest finding is that visitors must see the page change while they adjust it.
   - **A, non-modal (recommended):** page stays visible and usable; Tab can leave the panel; the panel closes or steps aside if focus moves behind it (WCAG 2.2 2.4.11). Matches how a settings panel is used.
   - **B, modal:** keep today's focus trap, and dim the page enough to make it inert. Simpler for screen readers, but hides the effect of each change.
   - **C:** decide after the NVDA test with both prototypes.
2. **May the panel adjust the installer's accent colour to keep it readable? (principle 22)** Example: yellow `#ffd400` becomes olive `#8a730b` in light mode; in dark mode most accents become lighter with dark text on buttons. Recommended: yes, and /setup/ shows the adjusted colours live so nothing is a surprise.
3. **Target WCAG 2.2 AA instead of 2.1 AA? (principle 62)** 2.2 is the current W3C standard and the new European baseline; it adds focus-not-obscured and target-size rules. Recommended: yes (changes constraint H7).
4. **Undo for "reset all" (principle 18)** and **hide-the-launcher-for-this-session (principle 17)**: both new behaviours. Recommended: yes to both.
5. **Should installers be able to remove the default launcher and open the panel from their own button?** Intercom-style. It would drop the accessibility figure that H13 requires. Recommended: no.

## Site

6. **Replace the looping hero drawing with a real, working panel on a sample page? (principle 32)** Recommended: yes. The loop, its pointer and its crossfade contrast dips go away; visitors try the product directly.
7. **Split /setup/ into a short install page (configurator, platform steps, "check it worked", troubleshooting) and a separate reference page (all settings, API, CSP, self-hosting)? (principles 34–36)** Recommended: yes. It adds one page to the site.
8. **Agent install file: a Hebrew `/setup.md` only, or also an English one? (principle 38)** An English file would be a second English page, which H13 does not allow without your say. `llms.txt` is already English. Recommended: Hebrew `/setup.md`, plus an English one as a machine-facing file like `llms.txt`.
9. **Rubik is now the gov.il typeface.** Keep it, or treat it as a risk of looking like a government service? Recommended: move away from it; Phase 4 will show 3 font pairings side by side.

## Search and listings

10. **IndexNow** (Bing/Copilot learn about changes within hours): needs a key file at the site root and a request at deploy time. The pages themselves still make no third-party requests. Yes or no?
11. **Block AI training crawlers (`Google-Extended`, `GPTBot`)?** This does not affect Google AI Overviews or ChatGPT search citations; it is a values choice about training. Your call; no recommendation.
12. **A wordpress.org plugin listing** (a thin wrapper around the script tag). Answer engines take "free Hebrew accessibility widget" answers from directories like that. It is a new thing to maintain. In scope for this project, later, or no?

## Copy

13. **"אנחנו" or first person?** Shakuf is built by one person. Options: keep "אנחנו" for the project · switch to first person where a person is meant (yours) · avoid both.
14. **The homepage H1 refers to "המבקר" (generic masculine).** Switch to the plural or a neutral form? Recommended: yes.
15. **Quotation marks:** today the site uses gershayim (״) as quotes, which is a typographic error. Replace with ” ” or " ", choosing after hearing NVDA read both? Recommended: yes.
16. **A copy lint in `build:site`** (bans gershayim-as-quotes, em dashes in Hebrew, filler words, compliance terms in panel strings)? Recommended: yes.

## Motion (added after the source audit)

17. **How strict is H10?** H10 says every animation can be stopped three ways and nothing starts at opacity 0. Two research reports read it loosely without flagging it:
   - **Short fades under "stop":** when motion is stopped, colour changes and fades of 150 ms or less still run (WCAG and Apple/Material treat these as safe). Recommended: allow.
   - **Panel and popovers opening from opacity 0:** H10 was written for site content, so a visitor never sees a blank section. The panel opening is a different case. Recommended: allow for the panel and popovers only; site content still never starts at opacity 0.


## Answers (Yuval, 2026-12-06)

1. Non-modal. 2. Yes, adjust the accent and show it live on /setup/. 3. WCAG 2.2 AA. 4. Yes to both: undo after "reset all", hide launcher for the session. 5. No custom launcher replacement. 6. Yes, a real working panel replaces the hero loop. 7. Split /setup/ into install and reference pages. 8. Hebrew `/setup.md` plus a machine-facing English file. 9. Move away from Rubik; Phase 4 shows three pairings. 10. IndexNow: yes. 11. Allow AI training crawlers. 12. wordpress.org plugin: later, after the redesign. 13. Avoid both "אנחנו" and first person; impersonal phrasing. 14. H1 becomes plural or neutral. 15. Replace gershayim used as quotes (choice of mark after NVDA listening). 16. Copy lint in `build:site`: yes. 17. Short fades (150 ms or less) and colour changes may run when motion is stopped; the panel and popovers may open from opacity 0; site content never starts at opacity 0.
