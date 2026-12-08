import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { DeadlineCard, type DeadlineCardProps } from './DeadlineCard';
import '../build/tokens.css';
import '../build/tokens.dark.css';

const BUILD = 'v1.1';

/* ============================================================
 * Частина 2 · StorybookPlayground.tsx — вітрина документації
 * ============================================================ */
const VERSIONS: [string, string][] = [['v1.0-rc', 'v1.0-rc.html'], ['v1.0', 'v1.0.html'], ['v1.1', 'index.html']];
const VERSION_NOTE: Record<string, string> = {
  'v1.0-rc': 'Перша генерація: BUG-01 кнопки 36 px, BUG-02 немає compact на 288 px, BUG-03 колір не з токена.',
  'v1.0': 'BUG-01…03 виправлено, Design QA 6/6.',
  'v1.1': 'Темна тема через семантичні токени.',
};
const STANDS = [
  { key: 'desk', label: 'Desktop (1200px)', vp: 1440, w: 1200 },
  { key: 'tl', label: 'Tablet L (960px)', vp: 1024, w: 960 },
  { key: 'tp', label: 'Tablet P (720px)', vp: 768, w: 720 },
  { key: 'ml', label: 'Mobile L (448px)', vp: 480, w: 448 },
  { key: 'mp', label: 'Mobile P Stress (288px)', vp: 320, w: 288 },
];
const hoursFromNow = (h: number) => new Date(Date.now() + h * 3600000).toISOString();
const toLocalInput = (iso: string) => { const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
// Дати рахуються в момент вибору story, щоб «59 хв» не ставало «Прострочено», поки сторінка відкрита
const baseArgs = (): Omit<DeadlineCardProps, 'onDelete' | 'onToggleDetails'> => ({ id: 'item-1', title: 'Лаба з UX', subject: 'Лабораторна №8', dueAt: hoursFromNow(54.1), progress: 40, status: 'normal', remindersCount: 2, isLoading: false, isDisabled: false, layout: 'auto' });
const stories0 = (): Record<string, Partial<DeadlineCardProps>> => ({
  'Default': {},
  'Critical (Alert)': { status: 'critical', dueAt: hoursFromNow(59.5 / 60), progress: 90 },
  'Done': { status: 'done', dueAt: hoursFromNow(-48), progress: 100 },
  'Loading': { isLoading: true },
  'Disabled': { isDisabled: true },
  'Long title (overflow)': { title: 'Курсова робота з проєктування інтерфейсів: адаптивна дизайн-система DeadlineTimer та звіт для захисту', subject: 'Інженерія програмного забезпечення · 4 курс · кафедра комп’ютерних наук' },
});
const STORY_NAMES = Object.keys(stories0());
const ARGS = [
  { name: 'status', type: "'normal' | 'critical' | 'done'", def: "'normal'", desc: 'Статус дедлайну; визначає фон, колір рядка статусу і кільця', req: true },
  { name: 'title', type: 'string', def: '—', desc: 'Назва роботи, 1–120 символів; > 2 рядків → line-clamp-2', req: true },
  { name: 'subject', type: 'string', def: '—', desc: 'Предмет, ≤ 80 символів, один рядок з ellipsis' },
  { name: 'dueAt', type: 'string (ISO 8601)', def: '—', desc: 'Дата здачі; з неї обчислюється «Залишилось…» / «Прострочено»', req: true },
  { name: 'progress', type: 'number', def: '—', desc: 'Використано часу 0–100; поза межами → clamp, NaN → 0', req: true },
  { name: 'remindersCount', type: 'number', def: '0', desc: 'Кількість нагадувань 0–10 (у «Деталях»)' },
  { name: 'layout', type: "'auto' | 'regular' | 'compact'", def: "'auto'", desc: 'auto — за шириною контейнера (@container, поріг 460 px)' },
  { name: 'isLoading', type: 'boolean', def: 'false', desc: 'Shimmer-скелетон, aria-busy' },
  { name: 'isDisabled', type: 'boolean', def: 'false', desc: 'Дії недоступні, aria-disabled, колбеки не викликаються' },
  { name: 'id', type: 'string', def: '—', desc: 'Ідентифікатор, передається в колбеки', req: true, ro: true },
  { name: 'now', type: 'Date', def: 'new Date()', desc: 'Поточний час (для тестів)', ro: true },
  { name: 'onToggleDetails', type: '(id, nextExpanded) => void', def: '—', desc: 'Розкриття / згортання «Деталей»', ro: true, ev: true },
  { name: 'onDelete', type: '(id) => void', def: '—', desc: 'Видалення; один виклик на картку', ro: true, ev: true },
];
const TOKEN_KNOBS = [
  ['--semantic-color-surface-card', 'Фон картки'],
  ['--semantic-color-feedback-error', 'Помилка / критично'],
  ['--semantic-color-text-action', 'Акцент дії'],
  ['--semantic-spacing-card-padding', 'Горизонтальний padding'],
  ['--semantic-radius-surface', 'Радіус картки'],
];
const COMP_TOKENS = ['bg-default', 'bg-critical', 'text-title', 'text-secondary', 'text-meta-critical', 'badge-bg-done', 'button-border-primary', 'button-text-danger', 'focus-ring', 'ring-indicator', 'ring-fill-safe', 'padding', 'padding-y', 'gap', 'radius', 'button-min-size'];

const Icon = {
  search: <svg className="ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#798186" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>,
  comp: <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18" /></svg>,
  story: <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3h9l3 3v15H6z" /></svg>,
  docs: <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h12l4 4v12H4z" /><path d="M8 12h8M8 16h6" /></svg>,
  desk: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8" /></svg>,
  tab: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2" /></svg>,
  mob: <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="7" y="2" width="10" height="20" rx="2" /></svg>,
};
const standIcon = (k: string) => (k === 'desk' ? Icon.desk : k.startsWith('t') ? Icon.tab : Icon.mob);

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <span className="tgl"><input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} /><span /></span>;
}

function StorybookPlayground() {
  const [story, setStory] = useState('Default');
  const [view, setView] = useState<'canvas' | 'docs'>('canvas');
  const [addon, setAddon] = useState<'controls' | 'actions' | 'tokens'>('controls');
  const [args, setArgs] = useState<any>(() => baseArgs());
  const [stand, setStand] = useState('desk');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [log, setLog] = useState<{ t: string; fn: string; a: string }[]>([]);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [overflow, setOverflow] = useState(0);
  const [q, setQ] = useState('');
  const [grid, setGrid] = useState(false);
  const [addonsOpen, setAddonsOpen] = useState(true);
  const [computed, setComputed] = useState<Record<string, string>>({});
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLElement>(null);
  const [canvasW, setCanvasW] = useState(0);
  useEffect(() => { const el = canvasRef.current; if (!el) return; const ro = new ResizeObserver(() => setCanvasW(el.clientWidth)); ro.observe(el); setCanvasW(el.clientWidth); return () => ro.disconnect(); }, [view]);
  const s = STANDS.find((x) => x.key === stand)!;
  const fit = canvasW ? Math.min(1, (canvasW - 48) / s.w) : 1;
  const canDark = BUILD.startsWith('v1.1');
  const set = (k: string, v: any) => setArgs((a: any) => ({ ...a, [k]: v }));
  const pick = (name: string) => { setStory(name); setArgs({ ...baseArgs(), ...stories0()[name] }); setView('canvas'); };
  const push = useCallback((fn: string, a: string) => setLog((l) => [{ t: new Date().toLocaleTimeString('uk-UA'), fn, a }, ...l].slice(0, 80)), []);
  useEffect(() => {
    const el = frameRef.current; if (!el) return;
    const measure = () => {
      setOverflow(Math.max(0, el.scrollWidth - el.clientWidth));
      const cs = getComputedStyle(el); const o: Record<string, string> = {};
      COMP_TOKENS.forEach((k) => { o[k] = cs.getPropertyValue(`--component-deadline-card-${k}`).trim(); }); setComputed(o);
    };
    const ro = new ResizeObserver(measure); ro.observe(el); el.querySelectorAll('*').forEach((n) => ro.observe(n as Element));
    const t = setTimeout(measure, 300); return () => { ro.disconnect(); clearTimeout(t); };
  }, [args, stand, theme, tokens, view]);
  const setToken = (k: string, v: string) => { setTokens((t) => ({ ...t, [k]: v })); if (v) document.documentElement.style.setProperty(k, v); else document.documentElement.style.removeProperty(k); };
  const handlers = { onToggleDetails: (id: string, nextExpanded: boolean) => push('onToggleDetails', `(id: "${id}", nextExpanded: ${nextExpanded})`), onDelete: (id: string) => push('onDelete', `(id: "${id}")`) };
  const resolve = (v: string) => { const m = /^var\((--[^)]+)\)$/.exec(v); return m ? getComputedStyle(frameRef.current || document.documentElement).getPropertyValue(m[1]).trim() : v; };

  const control = (a: typeof ARGS[number]) => {
    if (a.ev) return <span className="chip">action</span>;
    if (a.ro) return <span className="text-[#798186]">—</span>;
    switch (a.name) {
      case 'status': return <select aria-label="status" value={args.status} onChange={(e) => set('status', e.target.value)}><option>normal</option><option>critical</option><option>done</option></select>;
      case 'layout': return <select aria-label="layout" value={args.layout} onChange={(e) => set('layout', e.target.value)}><option>auto</option><option>regular</option><option>compact</option></select>;
      case 'title': return <input aria-label="title" type="text" value={args.title} maxLength={120} onChange={(e) => set('title', e.target.value)} />;
      case 'subject': return <input aria-label="subject" type="text" value={args.subject} maxLength={80} onChange={(e) => set('subject', e.target.value)} />;
      case 'dueAt': return <input aria-label="dueAt" type="datetime-local" value={toLocalInput(args.dueAt)} onChange={(e) => e.target.value && set('dueAt', new Date(e.target.value).toISOString())} />;
      case 'progress': return <span className="inline-flex items-center gap-3"><input aria-label="progress" type="range" min={0} max={100} value={args.progress} onChange={(e) => set('progress', Number(e.target.value))} /><span className="mono w-8">{args.progress}</span></span>;
      case 'remindersCount': return <input aria-label="remindersCount" type="number" min={0} max={10} value={args.remindersCount} onChange={(e) => set('remindersCount', Math.min(10, Math.max(0, Number(e.target.value))))} style={{ maxWidth: 120 }} />;
      case 'isLoading': return <Toggle label="isLoading" checked={args.isLoading} onChange={(v) => set('isLoading', v)} />;
      case 'isDisabled': return <Toggle label="isDisabled" checked={args.isDisabled} onChange={(v) => set('isDisabled', v)} />;
    }
    return null;
  };

  const stories = STORY_NAMES.filter((n) => n.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="sb-app">
      <aside className="sb-side" aria-label="Навігація">
        <div className="sb-brand"><div className="sb-logo">DT</div><div><div style={{ fontWeight: 700, fontSize: 14 }}>DeadlineTimer DS</div><div style={{ color: '#798186', fontSize: 11 }}>Design System · <span data-testid="build">{BUILD}</span></div></div></div>
        <label className="sb-search">{Icon.search}<input type="search" placeholder="Пошук stories" aria-label="Пошук stories" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="sb-group">Components</div>
        <ul className="sb-tree">
          <li><div className="sb-node" style={{ cursor: 'default', fontWeight: 600 }}>{Icon.comp}DeadlineCard</div>
            <ul className="sb-sub">
              <li><button type="button" className="sb-node" aria-current={view === 'docs'} onClick={() => setView('docs')}>{Icon.docs}Docs</button></li>
              {stories.map((n) => (<li key={n}><button type="button" className="sb-node" aria-current={view === 'canvas' && story === n} onClick={() => pick(n)}>{Icon.story}{n}</button></li>))}
            </ul></li>
        </ul>
        <div className="sb-group">Версія компонента</div>
        <div style={{ padding: '4px 12px 8px' }}>
          <div className="seg" role="group" aria-label="Версія компонента">{VERSIONS.map(([v, href]) => (
            <a key={v} href={href} aria-current={BUILD === v ? 'page' : undefined} className={BUILD === v ? 'is-on' : ''}>{v}</a>))}</div>
          <div style={{ color: '#798186', fontSize: 11, marginTop: 6, lineHeight: 1.4 }}>{VERSION_NOTE[BUILD]}</div>
        </div>
        <div className="sb-theme">
          <div className="sb-group" style={{ padding: '0 0 8px', margin: 0 }}>Тема (v1.1)</div>
          <div className="seg" role="group" aria-label="Тема">{(['light', 'dark'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} disabled={!canDark} title={canDark ? undefined : 'Доступно з v1.1'}>{t === 'light' ? 'Light' : 'Dark'}</button>))}</div>
        </div>
      </aside>

      <main className={`sb-main ${view === 'docs' ? 'is-docs' : ''} ${addonsOpen ? '' : 'addons-closed'}`}>
        <div className="sb-tabs" role="tablist" aria-label="Режим">
          <button type="button" role="tab" className="sb-tab" aria-selected={view === 'canvas'} onClick={() => setView('canvas')}>Canvas</button>
          <button type="button" role="tab" className="sb-tab" aria-selected={view === 'docs'} onClick={() => setView('docs')}>Docs</button>
          <span className="sb-crumb">Components / DeadlineCard / <b style={{ color: '#2e3438' }}>{view === 'docs' ? 'Docs' : story}</b></span>
        </div>
        {view === 'canvas' && <div className="sb-toolbar" role="toolbar" aria-label="Container Stand">
          <span className="lbl">Container Stand:</span>
          {STANDS.map((x) => (<button key={x.key} type="button" aria-pressed={stand === x.key} data-stand={x.w} className="sb-stand-btn" onClick={() => setStand(x.key)}>{standIcon(x.key)}{x.label}</button>))}
          <span className="lbl" style={{ marginLeft: 12 }}>Вигляд:</span>
          <div className="seg" role="group" aria-label="Вигляд полотна"><button type="button" aria-pressed={!grid} onClick={() => setGrid(false)}>1 картка</button><button type="button" aria-pressed={grid} onClick={() => setGrid(true)}>Сітка як у Figma</button></div>
          <span className={`sb-pill mono ${overflow ? 'bad' : 'ok'}`} data-testid="overflow">{s.w}px [{s.vp}] · overflow-x: {overflow ? `${overflow}px` : 'none'}</span>
        </div>}

        {view === 'canvas' ? (
          <section ref={canvasRef as any} className={`sb-canvas ${theme === 'dark' ? 'dark' : ''}`} aria-label="Canvas">
            {/* Якщо полотно вужче за ширину стенду, рамка масштабується (як zoom-to-fit у Storybook); ширина контейнера в CSS лишається точною */}
            <div style={{ zoom: fit }}>
            <div className="sb-ruler mono" style={{ width: s.w }}><span>0</span><span>{s.w < 500 ? `${s.w}px [${s.vp}]` : `Content Container · ${s.w}px · viewport ${s.vp}px`}{fit < 1 ? ` · масштаб ${Math.round(fit * 100)}%` : ''}{grid ? ` · ${s.w >= 720 ? '2 колонки' : '1 колонка'}` : ''}</span><span>{s.w}</span></div>
            <div ref={frameRef} data-testid="frame" data-ds-theme={theme} className="sb-canvas-frame" style={{ width: s.w, maxWidth: 'none' }}>
              {grid ? (
                <div style={{ display: 'grid', gridTemplateColumns: s.w >= 720 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', columnGap: 24, rowGap: 16 }}>
                  <DeadlineCard key={story} {...args} now={undefined} {...handlers} />
                  <DeadlineCard {...baseArgs()} {...stories0()[story === 'Critical (Alert)' ? 'Default' : 'Critical (Alert)']} id="item-2" {...handlers} />
                </div>
              ) : <DeadlineCard key={story} {...args} now={undefined} {...handlers} />}
            </div>
            </div>
          </section>
        ) : (
          <section className="sb-canvas" style={{ backgroundImage: 'none', padding: 0 }} aria-label="Docs">
            <div className="docs" data-ds-theme={theme} ref={frameRef}>
              <div className="chip" style={{ display: 'inline-block', marginBottom: 12 }}>Components / DeadlineCard</div>
              <h1>DeadlineCard</h1>
              <p>Картка дедлайну для екрана «Мої дедлайни» застосунку DeadlineTimer: назва роботи, предмет, час до здачі або статус, кільце використаного часу і дві дії. Усі кольори, відступи й радіуси беруться з компонентних токенів <code className="chip">--component-deadline-card-*</code>, назви пропсів збігаються з Component Properties у Figma.</p>
              <div className="preview"><DeadlineCard {...baseArgs()} id="docs-primary" {...handlers} /></div>
              <h2>Props</h2>
              <table className="args"><thead><tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                <tbody>{ARGS.map((a) => (<tr key={a.name}><td className="nm">{a.name}{a.req ? <span style={{ color: '#d14' }}>*</span> : null}</td><td><code>{a.type}</code></td><td><code>{a.def}</code></td><td className="ds">{a.desc}</td></tr>))}</tbody></table>
              <h2>Stories</h2>
              <div className="gallery">{STORY_NAMES.filter((n) => n !== 'Default').map((n) => (
                <figure key={n}><figcaption>{n}</figcaption><DeadlineCard {...baseArgs()} {...stories0()[n]} id={`docs-${n}`} {...handlers} /></figure>))}</div>
              <h2>Design Tokens</h2>
              <table className="args"><thead><tr><th>CSS-змінна</th><th>Значення ({theme === 'dark' ? 'Dark' : 'Light'})</th></tr></thead>
                <tbody>{COMP_TOKENS.map((k) => (<tr key={k}><td><code>--component-deadline-card-{k}</code></td><td className="mono">{/^#|rgb/.test(computed[k] || '') ? <span className="swatch" style={{ background: `var(--component-deadline-card-${k})` }} /> : null}{resolve(computed[k] || '')}</td></tr>))}</tbody></table>
            </div>
          </section>
        )}

        <section className="sb-addons" aria-label="Addons" hidden={view === 'docs'}>
          <div className="sb-addon-tabs" role="tablist" aria-label="Addons">
            <button type="button" role="tab" className="sb-tab" aria-selected={addon === 'controls'} onClick={() => { setAddon('controls'); setAddonsOpen(true); }}>Controls</button>
            <button type="button" role="tab" className="sb-tab" aria-selected={addon === 'actions'} onClick={() => { setAddon('actions'); setAddonsOpen(true); }}>Actions ({log.length})</button>
            <button type="button" role="tab" className="sb-tab" aria-selected={addon === 'tokens'} onClick={() => { setAddon('tokens'); setAddonsOpen(true); }}>Design Tokens</button>
            <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: 6 }}>
              {addon === 'actions' && addonsOpen && <button type="button" className="sb-stand-btn" onClick={() => setLog([])}>Очистити</button>}
              <button type="button" className="sb-stand-btn" aria-expanded={addonsOpen} onClick={() => setAddonsOpen((v) => !v)}>{addonsOpen ? 'Згорнути панель' : 'Розгорнути панель'}</button>
            </span>
          </div>
          <div className="sb-addon-body">
            {addon === 'controls' && (
              <table className="args ctl"><thead><tr><th>Name</th><th>Description</th><th>Default</th><th>Control</th></tr></thead>
                <tbody>{ARGS.map((a) => (<tr key={a.name}><td className="nm">{a.name}{a.req ? <span style={{ color: '#d14' }}>*</span> : null}<small className="mono">{a.type}</small></td><td className="ds">{a.desc}</td><td><code>{a.def}</code></td><td>{control(a)}</td></tr>))}</tbody></table>)}
            <section aria-label="Actions Log" hidden={addon !== 'actions'}>
              <ol className="log" data-testid="log" aria-live="polite">{log.length === 0 ? <li style={{ color: '#798186' }}>Натисніть «Деталі» або «Видалити» на картці — виклики колбеків з’являться тут.</li> : log.map((l, i) => <li key={i}><span className="t">{l.t}</span><span><span className="fn">{l.fn}</span>{l.a}</span></li>)}</ol>
            </section>
            {addon === 'tokens' && (
              <table className="args ctl"><thead><tr><th>Семантичний токен у :root</th><th>Роль</th><th>Нове значення</th></tr></thead>
                <tbody>{TOKEN_KNOBS.map(([k, l]) => (<tr key={k}><td><code>{k}</code></td><td className="ds">{l}</td><td><input type="text" aria-label={k} placeholder="напр. #FFF3C4 або 24px" value={tokens[k] || ''} onChange={(e) => setToken(k, e.target.value)} /></td></tr>))}
                  <tr><td colSpan={3} className="ds">Компонентні змінні посилаються на семантичні, тому нове значення одразу змінює картку в Canvas. Порожнє поле повертає значення з tokens.css.</td></tr></tbody></table>)}
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StorybookPlayground />);
