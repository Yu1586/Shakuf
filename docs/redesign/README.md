# Shakuf redesign: working record

Living documents for the full redesign started 2026-12-06. Any session can resume from this folder alone: read this file, then [decision-log.md](decision-log.md), then the file for the current phase.

## Status

| Phase | State |
|---|---|
| 1. Understand the product | Done 2026-12-06 |
| 2. Research | Approved 2026-12-06 (round-2 answers recorded). Was at gate since 2026-12-06: 22 reports and a gallery in `research/` (local only), two independent checks (`research/_verification.md`, `research/_source-audit.md`), adopted principles in [principles.md](principles.md), open questions in [questions-round-2.md](questions-round-2.md) |
| 3. Audit | Approved 2026-12-06 (gate answers in the decision log).: 198 findings (14 S1, 60 S2) from nine agents, verified by two more; summary and gate decisions in [audit-summary.md](audit-summary.md); full reports in `audit/` (local) |
| 4. Directions and mockups | Approved 2026-12-06: C chosen and refined over three rounds; homepage v2 picked (Heebo, ruled grid, docked panel with lens), site light only, turquoise only. Summary in [directions.md](directions.md) and the decision log; mockups local in `directions/` |
| 5. Design system | Approved 2026-12-07: [design-system.md](design-system.md) |
| 6. Rebuild | Accepted 2026-12-07: widget 0.5 and every site page (simple p1 design) |
| 7. Copy, SEO, GEO | Accepted |
| 8. Test | At gate (final-report.md) |

Branch: `redesign/phase-1`. Nothing is pushed, merged or deployed without Yuval's approval. `main` deploys to the live site.

## Files

| File | What it holds |
|---|---|
| [00-scope.md](00-scope.md) | How the SaaS-shaped brief maps onto a widget + static site |
| [constraints.md](constraints.md) | Hard constraints (legal, privacy, budget, a11y) and earlier design decisions |
| [decision-log.md](decision-log.md) | Every decision with who made it and why |
| [codebase-map.md](codebase-map.md) | Stack, architecture, files, build, how to run |
| [test-status.md](test-status.md) | What passed before any change, the characterisation tests, and the state after Phase 8 |
| [inventory-features-widget.md](inventory-features-widget.md) | Phase 1 snapshot: widget feature and state inventory = the regression checklist (W-xxx rows) |
| [inventory-surfaces-site.md](inventory-surfaces-site.md) | Phase 1 snapshot: every site page, section, component, state, breakpoint, SEO asset |
| [current-design-tokens.md](current-design-tokens.md) | Phase 1 snapshot: every colour, size, radius, shadow, font, motion value in use at `6e8453e` |
| [baseline/INDEX.md](baseline/INDEX.md) | "Before" screenshots and the script that takes them |
| [questions-round-1.md](questions-round-1.md) | Questions for Yuval at the Phase 1 gate |
| [principles.md](principles.md) | Phase 2: the adopted design principles (some later overturned; the decision log wins) |
| [questions-round-2.md](questions-round-2.md) | Phase 2: open questions and Yuval's round-2 answers |
| [audit-summary.md](audit-summary.md) | Phase 3: the audit's findings and gate decisions |
| [directions.md](directions.md) | Phase 4: the directions, the chosen one and why |
| [design-system.md](design-system.md) | Phase 5: the design system, amended in Phases 6 to 8 |
| [glossary.md](glossary.md) | Phase 7: one name per thing, Hebrew and English, and the copy rules |
| [widget-changes.md](widget-changes.md) | Every visitor- and installer-visible change from widget 0.4.2 to 0.5 |

**Local-only folders (gitignored, decided 2026-12-06):** `baseline/site/`, `baseline/widget/` (187 JPEGs, 37 MB), `after/` (Phase 6 to 8 checks, including the Phase 8 reports and `after/phase8/fixes.md`), `research/`, `audit/`, `directions/`, `design-system/`, `spike/`. The repo is public, so only design docs and decisions are committed. These folders exist only in the main checkout on Yuval's PC; a worktree or fresh clone will not have them. The baseline can be regenerated with `node docs/redesign/baseline/capture.mjs` against `main` at `6e8453e`.

## Resuming

1. `git checkout redesign/phase-1`
2. Read the Status table above and the newest decision-log entries.
3. Check the open questions file for the current round; do not start the next phase until its gate is approved in the decision log.
