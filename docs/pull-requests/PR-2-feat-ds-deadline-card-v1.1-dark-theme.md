# PR #2 · feat(ds): Dark theme через семантичні токени — DeadlineCard v1.1.0

**Branch:** `feat/ds-deadline-card-v1.1-dark-theme` → `main`
**Change Request:** підтримка темної теми DeadlineTimer без змін компонента.
**Figma:** колекція `DS · 2 Semantic` → режим **Dark**; знімок Version History «v1.1-token-update».

## Summary of Changes
- `tokens/tokens.json`: +10 примітивів (`color.indigo.300/900`, `color.red.800/900`, `color.green.800`, `color.neutral.50/300/700/800`, `color.neutral.950a50`).
- `tokens/themes/dark.json` (новий): перевизначення 19 семантичних кольорових токенів; рівні Primitive → Component не змінено.
- `build-tokens.mjs`: друга збірка Style Dictionary → `build/tokens.dark.css` із селектором `[data-ds-theme="dark"]`; компонентні змінні оголошуються повторно в області теми (custom properties резолвляться там, де оголошені).
- `src/DeadlineCard.css`: shimmer без захардкодженого `#f2f2f2` — лише `--component-deadline-card-skeleton` + opacity.
- `src/StorybookPlayground.tsx`: перемикач теми Light / Dark (атрибут `data-ds-theme` на полотні).
- Для користувача: картка дедлайнів читабельна в нічному режимі, контраст тексту ≥ 5,92:1.

## Visual Diff (Before / After)
Storybook Playground https://blossom-moon.github.io/deadlinetimer-ds/playground/ — версія `v1.0` → `v1.1` (Тема → Dark). Figma: «Завдання 6 · Change Request v1.1» (Light vs Dark).

## How to test in Storybook Playground
1. Відкрити вітрину, у лівій панелі «Тема (v1.1)» натиснути **Dark**.
2. Перемкнути stories Default → Critical (Alert) → Done → Loading → Disabled.
3. Для кожної ширини стенду 1200 / 960 / 720 / 448 / 288 px перевірити індикатор `overflow-x: none`.
4. Tab до «Деталі» — фокус-контур 2px `#8C9EFF`.
5. Повернути Light — вигляд ідентичний v1.0.

## Design Review (дизайнер) — ✅ Approved
- [x] Відповідність Figma «v1.1-token-update» (Light / Dark)
- [x] Контраст ≥ 4.5:1: title 14.51, secondary 8.42, meta critical 6.36, кнопки 7.62 / 5.92, бейдж «Здано» 9.29, % у кільці 7.25 / 9.06; фокус-контур 6.37:1 (≥ 3:1)
- [x] Стенд 1440 → 320 px без поломок у обох темах
- [x] Стани default / hover / focus / disabled / critical / done / loading

## Code Review (розробник) — ✅ Approved
- [x] Жодного HEX у компоненті; тема — лише `var(--semantic-…)`
- [x] `DeadlineCardProps` без змін → немає Breaking Changes (minor-реліз 1.1.0)
- [x] ARIA-атрибути без змін і валідні
- [x] Регресія DTQ-DQA-01…06 — 6/6 Pass; BUG-01…03 не відтворюються

## Regression Status: **Pass**
