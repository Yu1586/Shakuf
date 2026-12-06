# Decision log

Newest first. Each entry: date, decision, who decided, why, what it affects.

## 2026-12-06 · Redesign work lives on branch `redesign/phase-1`

- **Decided by:** Claude, per the brief ("dedicated branch, small reviewable commits, no merge or deploy without approval").
- **Why:** `main` is what Cloudflare Pages deploys. Nothing on this branch is pushed or merged without Yuval's approval.

## 2026-12-06 · The brief applies to Shakuf, adapted

- **Decided by:** Yuval, answering "which project is this brief for?" (options were Robells, Shakuf adapted, or both). Answer: Shakuf, adapted.
- **Why it was asked:** the brief describes a task-management SaaS (sign-up, sidebar, console, Linear/Jira as competitors), which matches Robells, not Shakuf.
- **Affects:** every phase. The mapping is in [00-scope.md](00-scope.md). Earlier design decisions (direction "בהיר", Karantina, widget-in-hero, all-Hebrew site) are open for review; the round-1 questions ask how far.
