## Summary of Changes
<!-- Що змінено у токенах / пропсах / стилях і навіщо це користувачеві -->

## Visual Diff (Before / After)
- Storybook Playground: <посилання> (версія до / після)
- Figma Version History: <назва знімка>

## How to test in Storybook Playground
1. …

## Design Review (заповнює дизайнер)
- [ ] Відповідність новій версії Figma (назва знімка Version History)
- [ ] Контраст тексту ≥ 4.5:1, нетекстових елементів ≥ 3:1 (WCAG 1.4.3 / 1.4.11)
- [ ] Немає візуальних поломок на стенді 1440 / 1024 / 768 / 480 / 320 px
- [ ] Усі стани (default, hover, focus, disabled, critical, done, loading) перевірено

## Code Review (заповнює розробник)
- [ ] Лише `var(--…)` з tokens.css, жодного HEX / класу палітри Tailwind у компоненті
- [ ] Props API зворотно сумісний (немає Breaking Changes у `DeadlineCardProps`)
- [ ] ARIA: `aria-labelledby`, `aria-live`, `aria-expanded`, `aria-label`, `role="progressbar"` валідні
- [ ] Design QA DTQ-DQA-01…06 — Pass, закриті баги не відтворюються
