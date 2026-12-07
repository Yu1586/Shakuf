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
| 6. Rebuild | Built 2026-12-07: widget 0.5 (20.77 KB, 373 tests, inline mode) and every site page; awaiting Yuval's review |
| 7. Copy, SEO, GEO | Not started |
| 8. Test | Not started |

Branch: `redesign/phase-1`. Nothing is pushed, merged or deployed without Yuval's approval. `main` deploys to the live site.

## Files

| File | What it holds |
|---|---|
| [00-scope.md](00-scope.md) | How the SaaS-shaped brief maps onto a widget + static site |
| [constraints.md](constraints.md) | Hard constraints (legal, privacy, budget, a11y) and earlier design decisions |
| [decision-log.md](decision-log.md) | Every decision with who made it and why |
| [codebase-map.md](codebase-map.md) | Stack, architecture, files, build, how to run |
| [test-status.md](test-status.md) | What passed before any change, and the test gaps |
| [inventory-features-widget.md](inventory-features-widget.md) | Widget feature and state inventory = the regression checklist (W-xxx rows) |
| [inventory-surfaces-site.md](inventory-surfaces-site.md) | Every site page, section, component, state, breakpoint, SEO asset |
| [current-design-tokens.md](current-design-tokens.md) | Every colour, size, radius, shadow, font, motion value in use today |
| [baseline/INDEX.md](baseline/INDEX.md) | "Before" screenshots and the script that takes them |
| [questions-round-1.md](questions-round-1.md) | Questions for Yuval at the Phase 1 gate |

**Local-only folders (gitignored, decided 2026-12-06):** `baseline/site/`, `baseline/widget/` (187 JPEGs, 37 MB), `after/`, `research/`, `audit/`. The repo is public, so only design docs and decisions are committed. These folders exist only in the main checkout on Yuval's PC; a worktree or fresh clone will not have them. The baseline can be regenerated with `node docs/redesign/baseline/capture.mjs` against `main` at `6e8453e`.

## Resuming

1. `git checkout redesign/phase-1`
2. Read the Status table above and the newest decision-log entries.
3. Check the open questions file for the current round; do not start the next phase until its gate is approved in the decision log.
