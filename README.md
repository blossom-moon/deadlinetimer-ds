# DeadlineTimer DS · DeadlineCard

Пакет дизайн-системи DeadlineTimer (ЛР21 «Design-to-Code та Design Engineering»).

| Шар | Файл |
|---|---|
| Джерело правди (W3C DTCG) | `tokens/tokens.json`, `tokens/themes/dark.json` (v1.1) |
| Трансформація | `build-tokens.mjs` (Style Dictionary 5) |
| Згенерований код | `build/tokens.css`, `build/tokens.dark.css`, `build/tailwind.tokens.js` |
| Компонент | `src/DeadlineCard.tsx`, `src/DeadlineCard.css` |
| Вітрина | `src/StorybookPlayground.tsx`, `playground/index.html` |
| Design QA | `qa/design-qa-test-run.md`, `qa/bug-reports.md`, `qa/qa_run.py` |

```bash
npm i
npm run tokens      # tokens.json → build/*
python3 qa/qa_run.py playground/index.html local   # 6 тест-кейсів DTQ-DQA-01…06
```

Figma: секція «ЛАБОРАТОРНА №21 · Design-to-Code та Design Engineering», колекції `DS · 1 Primitive`, `DS · 2 Semantic`, `DS · 3 Component`.
Storybook Playground: https://blossom-moon.github.io/deadlinetimer-ds/playground/

Гілки: `main`, `fix/dqa-deadline-card-v1.0` → [PR #1](https://github.com/blossom-moon/deadlinetimer-ds/pull/1), `feat/ds-deadline-card-v1.1-dark-theme` → [PR #2](https://github.com/blossom-moon/deadlinetimer-ds/pull/2). Release Note — [CHANGELOG.md](CHANGELOG.md).

Вітрина з перемикачем версій v1.0-rc / v1.0 / v1.1: `playground/index.html` (відкривається в браузері без збірки).
