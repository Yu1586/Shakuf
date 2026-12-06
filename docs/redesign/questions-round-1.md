# Questions, round 1 (Phase 1 gate)

Asked 2026-12-06. All 16 answered by Yuval on 2026-12-06; answers are under each question and summarised in the decision log.

## A. Who the site is for

1. **Who is the primary reader of the site?** Rank them: Israeli small-business owners who manage their own site · web agencies and freelancers who install for clients · developers · AI coding agents that install on someone's behalf · disabled visitors who meet the widget on another site and click through · journalists or accessibility organisations.
   - **Answer (2026-12-06):** All of them: small-business owners, agencies and freelancers, developers, AI agents and click-through visitors. No ranking given.

2. **What does success look like a year from now?** Number of sites running it · being the answer Google and ChatGPT give to "is an accessibility widget enough for the Israeli law" · reputation for you personally · something else.
   - **Answer (2026-12-06):** Being the cited answer on the Israeli law, Yuval's reputation, and the honest-tool standard. Install count was not picked.

3. **Which competitors matter most to you, and do you admire or dislike any of them visually?** Candidates: UserWay, accessiBe, EqualWeb, Enable (נגיש בקליק), Nagich, Equally AI, any others you see on Israeli sites.
   - **Answer (2026-12-06):** Doesn't know them well. Phase 2 will show them so he can react.

4. **Craft references.** The brief names Linear, Stripe, Vercel, Raycast, Figma, Superhuman. Which do you love, which leave you cold, and is there a site or app you wish Shakuf felt like?
   - **Answer (2026-12-06):** Not sure. Phase 2 will show references visually so he can react.

## B. How much may change

5. **Earlier decisions** (full list in [constraints.md](constraints.md), E1 to E6). The brief says anything may change. Which are open? Options: everything is open · keep the light-only cobalt "בהיר" direction and push its craft further · keep specific pieces (name them: Karantina headings, the hero drawing loop, the pointer, all-Hebrew site, the nav).
   - **Answer (2026-12-06):** Everything is open (E1 to E6).

6. **Dark theme.** Site: add one, or stay light only? Widget panel: follow the visitor's `prefers-color-scheme`, follow the host page, or stay light?
   - **Answer (2026-12-06):** Both the site and the panel get a dark theme that follows the OS setting.

7. **The widget panel's own redesign.** Two constraints collide with a premium rebuild:
   - The bundle has 0.77 KB of headroom under the 17 KB gzip ceiling. May the ceiling rise for the redesign, and to what? Or must the new panel fit in the same budget?
   - Any change to what a screen reader hears first was to wait for the Hebrew NVDA test. Do we redesign the panel's structure before that test (and test after), or keep the redesign visual-only until the test happens?
   - **Answer (2026-12-06):** Bundle limit: whatever it needs, each KB justified. NVDA: redesign the panel structure now, the NVDA test checks the new panel before it ships.

8. **Name and mark.** Keep the name שקוף and the aperture mark, or is the logo open too? On host sites, should the launcher show the widely recognised accessibility figure (as today) or the Shakuf mark?
   - **Answer (2026-12-06):** Keep the name שקוף; the logo is open. The launcher keeps the accessibility figure.

9. **Domain.** Stay on `shakuf.yuvalrahamim.com`, or is a dedicated domain possible? It matters for brand and search, and the answer changes the SEO plan.
   - **Answer (2026-12-06):** Keep shakuf.yuvalrahamim.com.

10. **Languages.** Keep Hebrew site + one English page, make the whole site bilingual, or add Arabic/Russian (widget strings need a translator)?
   - **Answer (2026-12-06):** Hebrew site plus one English page, as today.

## C. Proof and content

11. **What proof exists that we may publish?** Number of installs (npm/jsDelivr counts are public), real sites running it and whether we may name them (Robells? ram-house.co.il?), feedback from disabled users or organisations. If none, the copy will make no such claims.
   - **Answer (2026-12-06):** Install counts (public npm/jsDelivr numbers) only. No named sites, no testimonials.

12. **The three explainer pages** already on the board (Regulation 35, "is a widget enough", what SI 5568 is): part of Phase 7, or separate? Two of them wait on the lawyer.
   - **Answer (2026-12-06):** Part of Phase 7; lawyer-dependent parts held until answered.

13. **Measurement.** The site has no analytics on purpose. Will you verify Google Search Console and Bing Webmaster Tools (no code on the site, DNS only) so Phase 7 can measure search results? Any cookieless analytics acceptable, or none at all?
   - **Answer (2026-12-06):** Search Console and Bing verification by DNS only. No analytics.

## D. How we work

14. **The repo is public.** Everything in `docs/redesign/` (research, audit, competitor notes, screenshots) becomes public when the branch is merged. Commit it all · commit only design-system docs and keep research/audit local (gitignored) · keep it all out of git and in private artifacts.
   - **Answer (2026-12-06):** Design docs only in git. Research, audit and screenshots stay local (gitignored).

15. **Browsers and devices you can test on.** Windows Chrome/Edge/Firefox are here. Is there an iPhone, Android phone or Mac available for Safari/VoiceOver checks, or do we rely on emulation?
   - **Answer (2026-12-06):** No other devices; rely on emulation and Windows browsers.

16. **Who else reviews?** Anyone besides you who should see the mockup rounds (a designer, a disabled tester, the lawyer for copy)?
   - **Answer (2026-12-06):** Just Yuval.
