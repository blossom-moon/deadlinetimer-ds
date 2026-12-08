# PR #1 · fix(deadline-card): Design QA BUG-01…03 → v1.0.0

**Branch:** `fix/dqa-deadline-card-v1.0` → `main` · **Author:** Студент Б (Design Engineer) · **Reviewers:** Студент А (Code Review), Студент Б (Design Review)

## Summary of Changes
- BUG-01 (DTQ-DQA-06, A11y, Major/P1): `h-9` → `min-h/min-w-deadline-card-button-min-size` — тач-зони 44×44 px.
- BUG-02 (DTQ-DQA-05, Responsive, Major/P2): Container Query `@container dc (max-width: 459px)` → compact-розкладка «actions actions»; `.dc-actions { flex-wrap: wrap }`.
- BUG-03 (DTQ-DQA-01, Token mismatch, Minor/P2): `text-red-700` → `text-deadline-card-text-meta-critical`.

## Visual Diff
Storybook Playground: версія `v1.0-rc` → `v1.0` (історія версій артефакту). Expected vs Actual vs Verified: `docs/evidence/bug01.png`, `bug02.png`, `bug03.png`.

## Retest
DTQ-DQA-01…06 — 6/6 Pass (`qa/design-qa-test-run.md`, розділ v1.0).
