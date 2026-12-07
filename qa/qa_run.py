"""Design QA Test Run: 6 тест-кейсів DTQ-DQA-01..06 для Storybook Playground (Playwright + Chromium).
Використання: python3 qa_run.py <html> <prefix>"""
import json, sys, re, pathlib
from playwright.sync_api import sync_playwright

HTML, PREFIX = sys.argv[1], sys.argv[2]
import os
DEPS = os.environ.get('DEPS')  # офлайн: шлях до node_modules з react/react-dom/@babel/standalone
OUT = pathlib.Path('qa/out'); OUT.mkdir(parents=True, exist_ok=True)

def route(page):
    if not DEPS: return
    m = {'react.production.min.js': f'{DEPS}/react/umd/react.production.min.js',
         'react-dom.production.min.js': f'{DEPS}/react-dom/umd/react-dom.production.min.js',
         'babel.min.js': f'{DEPS}/@babel/standalone/babel.min.js'}
    page.route(re.compile(r'https://cdnjs\.cloudflare\.com/.*'), lambda r: r.fulfill(path=m[r.request.url.split('/')[-1]], content_type='application/javascript'))

RULE_JS = '''(el, prop) => { const out=[]; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules } catch(e) { continue }
  for (const r of rules) { if (r.selectorText && r.style && r.style.getPropertyValue(prop)) { try { if (el.matches(r.selectorText)) out.push(r.selectorText + ' { ' + prop + ': ' + r.style.getPropertyValue(prop) + ' }') } catch(e){} } } }
  if (el.style.getPropertyValue(prop)) out.push('style="' + prop + ': ' + el.style.getPropertyValue(prop) + '"'); return out; }'''

res = []
def rec(tid, dim, steps, expected, actual, ok, shot=None):
    res.append(dict(id=tid, dim=dim, steps=steps, expected=expected, actual=actual, status='Pass' if ok else 'Fail', shot=shot))

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1640, 'height': 1000}, device_scale_factor=1)
    route(page)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('file://' + os.path.abspath(HTML)); page.wait_for_selector('article', timeout=20000); page.wait_for_timeout(500)
    story = lambda n: (page.get_by_role('button', name=n, exact=True).click(), page.wait_for_timeout(250))
    stand = lambda w: (page.locator(f'[data-stand="{w}"]').click(), page.wait_for_timeout(450))
    frame = page.locator('[data-testid="frame"]')
    shot = lambda name: (frame.screenshot(path=str(OUT / f'{PREFIX}_{name}.png')), f'{PREFIX}_{name}.png')[1]
    page.screenshot(path=str(OUT / f'{PREFIX}_full_default.png'))

    # 01 Tokens & Visual Fidelity
    story('Critical (Alert)'); stand('720')
    art = page.locator('article'); meta = page.locator('article p[aria-live] span').first
    bg = art.evaluate('e=>getComputedStyle(e).backgroundColor'); col = meta.evaluate('e=>getComputedStyle(e).color')
    rules = meta.evaluate(RULE_JS, 'color'); bgr = art.evaluate(RULE_JS, 'background-color')
    ok = col == 'rgb(180, 35, 24)' and bg == 'rgb(253, 236, 234)' and any('var(--component-deadline-card-text-meta-critical)' in r for r in rules)
    rec('DTQ-DQA-01', 'Tokens & Visual Fidelity', 'Story «Critical (Alert)», стенд 720 px → DevTools → Computed: color у metaText і background-color у <article>; Styles: джерело значення',
        'metaText color = var(--component-deadline-card-text-meta-critical) → #B42318 (rgb(180, 35, 24)); фон = var(--component-deadline-card-bg-critical) → #FDECEA',
        f'metaText color = {col}; правило: {"; ".join(rules)}; фон = {bg} ({"; ".join(bgr)})', ok, shot('01_tokens'))

    # 02 Layout & Box Model
    story('Default'); stand('720')
    cs = art.evaluate('e=>{const s=getComputedStyle(e);return [s.paddingTop,s.paddingLeft,s.borderTopLeftRadius,s.columnGap,s.rowGap]}')
    apt = page.locator('.dc-actions').evaluate('e=>getComputedStyle(e).paddingTop')
    btn = page.get_by_role('button', name='Деталі')
    br = btn.evaluate('e=>getComputedStyle(e).borderTopLeftRadius'); bgap = page.locator('.dc-actions').evaluate('e=>getComputedStyle(e).columnGap')
    ok = cs[:4] == ['12px', '16px', '16px', '12px'] and br == '8px' and bgap == '8px' and apt == '4px'
    rec('DTQ-DQA-02', 'Layout & Box Model', 'Story «Default», стенд 720 px → Inspect <article> і .dc-actions → Computed: padding, border-radius, column-gap, padding-top кнопок; кнопка «Деталі» → border-radius',
        'padding 12 px по вертикалі (deadlineCard.paddingY) і 16 px по горизонталі (deadlineCard.padding), radius 16 px, gap 12 px (deadlineCard.gap), відступ над кнопками 4 px, радіус кнопки 8 px, gap кнопок 8 px; похибка ≤ 1 px',
        f'padding {cs[0]} / {cs[1]}, radius {cs[2]}, column-gap {cs[3]}, row-gap {cs[4]}; відступ над кнопками {apt}; кнопка radius {br}; gap кнопок {bgap}', ok, shot('02_layout'))

    # 03 States & Variants
    st = {}
    story('Critical (Alert)'); st['critical'] = page.locator('article').get_attribute('data-status')
    story('Done'); st['done'] = (page.locator('article').get_attribute('data-status'), page.locator('[role=progressbar]').get_attribute('aria-valuenow'), page.locator('article').inner_text().count('Здано')); s3 = shot('03_done')
    story('Loading'); st['loading'] = page.locator('article').get_attribute('aria-busy'); s3l = shot('03_loading')
    story('Disabled'); st['disabled'] = page.locator('article').evaluate('e=>getComputedStyle(e).opacity')
    ok = st['critical'] == 'critical' and st['done'] == ('done', '100', 1) and st['loading'] == 'true' and st['disabled'] == '0.5'
    rec('DTQ-DQA-03', 'States & Variants', 'Перемкнути stories Critical → Done → Loading → Disabled (аналог Controls: status / isLoading / isDisabled); Inspect <article>',
        'data-status = critical | done; Done: бейдж «Здано», aria-valuenow = 100; Loading: aria-busy="true", shimmer, кнопки відсутні; Disabled: opacity 0.5 (deadlineCard.disabledOpacity)',
        f'critical → {st["critical"]}; done → status {st["done"][0]}, valuenow {st["done"][1]}, бейдж ×{st["done"][2]}; loading → aria-busy {st["loading"]}; disabled → opacity {st["disabled"]}', ok, s3)

    # 04 Interactive Behavior & Callbacks
    story('Default'); page.get_by_role('tab', name=re.compile('^Actions')).click(); page.get_by_role('button', name='Очистити').click()
    page.get_by_role('button', name='Деталі').click(); page.wait_for_timeout(150)
    exp = page.get_by_role('button', name='Деталі').get_attribute('aria-expanded')
    page.get_by_role('button', name=re.compile('Видалити дедлайн')).dblclick(); page.wait_for_timeout(200)
    log = page.locator('[data-testid="log"] li').all_inner_texts()
    s4 = shot('04_behavior'); logshot = str(OUT / f'{PREFIX}_04_log.png'); page.locator('section[aria-label="Actions Log"]').screenshot(path=logshot)
    story('Disabled'); page.get_by_role('button', name='Очистити').click(); page.get_by_role('button', name='Деталі').click(force=True); page.wait_for_timeout(150)
    log_dis = [l for l in page.locator('[data-testid="log"] li').all_inner_texts() if 'on' in l]
    n_del = sum('onDelete' in l for l in log); n_tog = sum('onToggleDetails(id: "item-1", nextExpanded: true)' in l for l in log)
    ok = exp == 'true' and n_del == 1 and n_tog == 1 and not log_dis
    rec('DTQ-DQA-04', 'Interactive Behavior & Callbacks', 'Story «Default»: вкладка Actions → клік «Деталі» → подвійний клік «Видалити» → перевірити Actions Log; Story «Disabled»: клік «Деталі»',
        'onToggleDetails(id: "item-1", nextExpanded: true) ×1, aria-expanded="true"; подвійний клік → onDelete(id: "item-1") рівно ×1; у Disabled — жодного виклику',
        f'aria-expanded={exp}; onToggleDetails ×{n_tog}; onDelete ×{n_del}; викликів у Disabled: {len(log_dis)}', ok, s4)

    # 05 Responsive & Overflow
    story('Long title (overflow)'); stand('288'); page.wait_for_timeout(400)
    ov = frame.evaluate('e=>e.scrollWidth-e.clientWidth'); cardw = page.locator('article').evaluate('e=>Math.round(e.getBoundingClientRect().width)')
    tl = page.locator('h3').evaluate('e=>{const s=getComputedStyle(e);return Math.round(e.getBoundingClientRect().height/parseFloat(s.lineHeight))}')
    areas = page.locator('article').evaluate('e=>getComputedStyle(e).gridTemplateAreas')
    bw = [round(page.get_by_role('button', name=n).bounding_box()['width']) for n in ['Деталі', re.compile('Видалити дедлайн')]]
    txtw = page.locator('.dc-text').evaluate('e=>Math.round(e.getBoundingClientRect().width)')
    s5 = shot('05_288')
    ok = ov == 0 and tl <= 2 and 'actions actions' in areas and min(bw) >= 124
    rec('DTQ-DQA-05', 'Responsive & Overflow (288 px)', 'Story «Long title (overflow)» (101 символ) → стенд «Mobile P Stress (288px)» → індикатор overflow-x; Computed <article>: grid-template-areas; ширина кнопок',
        'Картка 288 px, overflow-x = 0, title ≤ 2 рядки (line-clamp-2); layout compact (Figma, layout=compact): grid-template-areas "text ring" "actions actions", кнопки на всю ширину — кожна ≥ 124 px',
        f'картка {cardw} px; overflow-x = {ov} px; рядків title = {tl}; grid-template-areas = {areas}; кнопки {bw[0]} і {bw[1]} px; текстова колонка {txtw} px', ok, s5)

    # 06 Accessibility & Hit Areas
    story('Default'); stand('720')
    boxes = [page.get_by_role('button', name=n).bounding_box() for n in ['Деталі', re.compile('Видалити дедлайн')]]
    sizes = [f'{round(bx["width"])}×{round(bx["height"])}' for bx in boxes]
    page.locator('body').click(position={'x': 5, 'y': 5})
    focused = None
    for _ in range(30):
        page.keyboard.press('Tab')
        if page.evaluate('document.activeElement && document.activeElement.textContent') == 'Деталі': focused = True; break
    oc = page.evaluate('(()=>{const s=getComputedStyle(document.activeElement);return [s.outlineStyle,s.outlineWidth,s.outlineColor,s.outlineOffset]})()')
    s6 = shot('06_focus')
    live = page.locator('article p[aria-live="polite"]').count()
    ok = all(bx['width'] >= 44 and bx['height'] >= 44 for bx in boxes) and focused and oc == ['solid', '2px', 'rgb(29, 78, 216)', '2px'] and live == 1
    rec('DTQ-DQA-06', 'Accessibility & Hit Areas', 'Story «Default», стенд 720 px → Tab до «Деталі» → Computed: outline; Inspect кнопок: розмір box; Accessibility: aria-live у metaText',
        'Кнопки ≥ 44×44 px (deadlineCard.button.minSize); фокус: outline 2px solid #1D4ED8, offset 2px; metaText має aria-live="polite"',
        f'розміри кнопок {", ".join(sizes)}; фокус на «Деталі»: {bool(focused)}, outline {" ".join(oc)}; aria-live: {live}', ok, s6)

    b.close()

json.dump(dict(html=HTML, errors=errors, results=res), open(OUT / f'{PREFIX}_results.json', 'w'), ensure_ascii=False, indent=1)
for r in res: print(r['id'], r['status'], '|', r['actual'][:200])
print('errors:', errors)
