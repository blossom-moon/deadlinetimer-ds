# Changelog — @deadlinetimer/ds-deadline-card

Формат: [Keep a Changelog](https://keepachangelog.com/uk/1.1.0/), версії — [SemVer](https://semver.org/lang/uk/).

## [1.1.0] — 2026-12-07 · Dark theme
### Added
- Режим **Dark** для колекції `DS · 2 Semantic` (Figma) і `tokens/themes/dark.json` → `build/tokens.dark.css` (`[data-ds-theme="dark"]`).
- 10 примітивів для темної палітри.
- Перемикач теми у Storybook Playground.
### Changed
- Shimmer-скелетон використовує лише токен `--component-deadline-card-skeleton`.
### Regression
- DTQ-DQA-01…06 — Pass; BUG-01…03 — не відтворюються. Breaking Changes — немає.

## [1.0.0] — 2026-12-07 · Component Release v1.0
### Design Tokens
- Трирівнева архітектура W3C DTCG: Primitive (32) → Semantic (34) → Component (40); Style Dictionary 5 → `tokens.css`, `tailwind.tokens.js`.
- Figma Local Variables `DS · 1 Primitive / 2 Semantic / 3 Component`; усі шари DeadlineCard прив’язані до компонентних токенів (264 заливки/обведення, 311 числових властивостей).
### Props API
- `DeadlineCardProps`: `id`, `title`, `subject?`, `dueAt`, `progress`, `status`, `remindersCount?`, `isLoading?`, `isDisabled?`, `layout?`, `now?`, `onToggleDetails?`, `onDelete?` — назви = Figma Component Properties (camelCase).
- Edge cases: line-clamp-2, clamp progress 0–100, «Прострочено», блокування повторного `onDelete`.
### Accessibility
- `<article aria-labelledby>`, `aria-live="polite"`, `aria-expanded`, `role="progressbar"`, тач-зони ≥ 44×44, фокус-контур 2px.
### Responsive
- Container Query: compact при ширині картки < 460 px; стенд 1200 / 960 / 720 / 448 / 288 px без горизонтального скролу.
### Bug Fixes
- BUG-01 Тач-зони кнопок 36 → 44 px (DTQ-DQA-06).
- BUG-02 Compact-розкладка на 288 px (DTQ-DQA-05).
- BUG-03 Колір критичного статусу з токена замість `text-red-700` (DTQ-DQA-01).
### Status
- **Production-ready**: Design QA 6/6 Pass, 3/3 баги Verified / Closed.

## [1.0.0-rc.1] — 2026-12-07
- Перша генерація DeadlineCard + Storybook Playground. Design QA: 3/6 Pass (BUG-01…03).
