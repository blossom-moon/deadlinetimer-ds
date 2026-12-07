import React, { useState, useEffect } from 'react';
import './DeadlineCard.css';
/* ============================================================
 * Частина 1 · DeadlineCard.tsx — ізольований UI-компонент
 * Контракт: Завдання 2 (TypeScript Props Interface)
 * ============================================================ */
export type DeadlineStatus = 'normal' | 'critical' | 'done';
export type DeadlineLayout = 'auto' | 'regular' | 'compact';

export interface DeadlineCardProps {
  /** Унікальний id дедлайну; передається в усі колбеки */
  id: string;
  /** Назва роботи, 1–120 символів; > 2 рядків → line-clamp-2, повний текст у title */
  title: string;
  /** Предмет, ≤ 80 символів, 1 рядок з ellipsis; порожній → рядок не рендериться */
  subject?: string;
  /** Дата здачі, ISO 8601 */
  dueAt: string;
  /** Частка використаного часу, 0–100; поза межами → clamp, NaN → 0 */
  progress: number;
  /** Статус дедлайну (визначає батьківський компонент) */
  status: DeadlineStatus;
  /** Кількість нагадувань 0–10 (показується в «Деталях») */
  remindersCount?: number;
  /** Shimmer-скелетон замість вмісту; кнопки не рендеряться */
  isLoading?: boolean;
  /** Дії недоступні: aria-disabled, колбеки не викликаються */
  isDisabled?: boolean;
  /** auto — за шириною контейнера (@container, поріг 460 px) */
  layout?: DeadlineLayout;
  /** Поточний час (для тестів і Storybook); за замовчуванням new Date() */
  now?: Date;
  /** Розкриття/згортання деталей */
  onToggleDetails?: (id: string, nextExpanded: boolean) => void;
  /** Видалення дедлайну (один виклик на картку) */
  onDelete?: (id: string) => void;
}

const clamp = (v: number) => (Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 0);

function formatLeft(dueAt: string, now: Date): { text: string; overdue: boolean } {
  const diff = new Date(dueAt).getTime() - now.getTime();
  if (!Number.isFinite(diff)) return { text: 'Дата не вказана', overdue: false };
  if (diff <= 0) return { text: 'Прострочено', overdue: true };
  const m = Math.floor(diff / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), min = m % 60;
  if (d > 0) return { text: `Залишилось ${d} дн ${h} год`, overdue: false };
  if (h > 0) return { text: `Залишилось ${h} год ${min} хв`, overdue: false };
  return { text: `${min} хв`, overdue: false };
}
const fmtDate = (iso: string) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' }) : '—'; };

function ProgressRing({ value, status }: { value: number; status: DeadlineStatus | 'loading' }) {
  // Геометрія з Figma: кільце 72 px, innerRadius 0.82 → товщина 6.48 px; внутрішнє коло 56 px
  const sw = 36 * (1 - 0.82), r = 36 - sw / 2, c = 2 * Math.PI * r;
  const ind = status === 'critical' ? 'var(--component-deadline-card-ring-indicator-critical)' : status === 'done' ? 'var(--component-deadline-card-ring-indicator-done)' : 'var(--component-deadline-card-ring-indicator)';
  const fill = status === 'critical' ? 'var(--component-deadline-card-ring-fill-critical)' : status === 'loading' ? 'var(--component-deadline-card-skeleton)' : 'var(--component-deadline-card-ring-fill-safe)';
  return (
    <div className="dc-ring relative shrink-0" style={{ width: 72, height: 72 }}
         role={status === 'loading' ? undefined : 'progressbar'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={status === 'loading' ? undefined : value}
         aria-label={status === 'loading' ? undefined : 'Використано часу'}>
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={r} fill="none" stroke="var(--component-deadline-card-ring-track)" strokeWidth={sw} />
        {status !== 'loading' && <circle cx="36" cy="36" r={r} fill="none" stroke={ind} strokeWidth={sw} strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 36 36)" />}
        <circle cx="36" cy="36" r="28" fill={fill} />
      </svg>
      {status !== 'loading' && <span className="absolute inset-0 flex items-center justify-center font-bold text-deadline-card-body-size text-deadline-card-ring-label">{value}%</span>}
    </div>
  );
}

export function DeadlineCard(props: DeadlineCardProps) {
  const { id, title, subject, dueAt, status, remindersCount = 0, isLoading = false, isDisabled = false, layout = 'auto', now, onToggleDetails, onDelete } = props;
  const progress = clamp(status === 'done' ? 100 : props.progress);
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => { setDeleting(false); }, [id, isDisabled]);
  const titleId = `dc-title-${id}`, detailsId = `dc-details-${id}`;
  const left = formatLeft(dueAt, now ?? new Date());
  const inactive = isDisabled || deleting;

  const toggle = () => { if (inactive) return; const next = !expanded; setExpanded(next); onToggleDetails?.(id, next); };
  const remove = () => { if (inactive) return; setDeleting(true); onDelete?.(id); };

  const bg = status === 'critical' ? 'bg-deadline-card-bg-critical' : 'bg-deadline-card-bg-default';
  const btnBase = 'dc-btn inline-flex items-center justify-center min-h-deadline-card-button-min-size min-w-deadline-card-button-min-size px-deadline-card-button-padding-x rounded-deadline-card-button-radius bg-deadline-card-button-bg text-deadline-card-body-size font-medium whitespace-nowrap';
  const btnBorder = { borderWidth: 'var(--component-deadline-card-button-border-width)', borderStyle: 'solid' } as React.CSSProperties;

  if (isLoading) {
    return (
      <div className="dc-root">
        <article className="dc-card py-deadline-card-padding-y px-deadline-card-padding rounded-deadline-card-radius bg-deadline-card-bg-default" data-layout={layout} aria-busy="true" aria-label="Завантаження дедлайну">
          <div className="dc-text flex-1 min-w-0 flex flex-col gap-deadline-card-stack-gap">
            <div className="dc-shimmer h-[22px] w-40 max-w-full rounded-deadline-card-button-radius" />
            <div className="dc-shimmer h-[17px] w-28 max-w-full rounded-deadline-card-button-radius" />
            <div className="dc-shimmer h-[17px] w-36 max-w-full rounded-deadline-card-button-radius" />
          </div>
          <ProgressRing value={0} status="loading" />
          <div className="dc-actions flex gap-deadline-card-inline-gap">
            <div className="dc-btn dc-shimmer h-11 w-20 rounded-deadline-card-button-radius" />
            <div className="dc-btn dc-shimmer h-11 w-24 rounded-deadline-card-button-radius" />
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="dc-root">
      <article aria-labelledby={titleId} data-layout={layout} data-status={status}
        className={`dc-card py-deadline-card-padding-y px-deadline-card-padding rounded-deadline-card-radius ${bg} transition-shadow`}
        style={isDisabled ? { opacity: 'var(--component-deadline-card-disabled-opacity)' } : undefined}>
        <div className="dc-text flex-1 min-w-0 flex flex-col gap-deadline-card-stack-gap">
          <h3 id={titleId} title={title} className="dc-title m-0 font-semibold text-deadline-card-title-size text-deadline-card-text-title">{title}</h3>
          {subject ? <p className="dc-subject m-0 text-deadline-card-body-size text-deadline-card-text-secondary">{subject}</p> : null}
          <p className="m-0 flex flex-wrap items-center gap-deadline-card-inline-gap text-deadline-card-body-size" aria-live="polite">
            {status === 'done' ? (<>
              <span className="font-semibold rounded-deadline-card-badge-radius bg-deadline-card-badge-bg-done text-deadline-card-badge-text px-deadline-card-badge-padding-x py-deadline-card-badge-padding-y">Здано</span>
              <span className="text-deadline-card-text-secondary">{fmtDate(dueAt)}, вчасно</span>
            </>) : status === 'critical' || left.overdue ? (
              <span className={'font-semibold text-deadline-card-text-meta-critical'}>● {left.overdue ? 'Прострочено' : `Критично: ${left.text.replace('Залишилось ', '')}`}</span>
            ) : (
              <span className="text-deadline-card-text-meta">{left.text}</span>
            )}
          </p>
          {expanded && (
            <dl id={detailsId} className="m-0 grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-deadline-card-body-size text-deadline-card-text-secondary">
              <dt>Здати до</dt><dd className="m-0 text-deadline-card-text-meta">{new Date(dueAt).toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
              <dt>Нагадування</dt><dd className="m-0 text-deadline-card-text-meta">{remindersCount}</dd>
              <dt>Використано часу</dt><dd className="m-0 text-deadline-card-text-meta">{progress}%</dd>
            </dl>
          )}
        </div>
        <ProgressRing value={progress} status={status} />
        <div className="dc-actions flex gap-deadline-card-inline-gap">
          <button type="button" className={`${btnBase} text-deadline-card-button-text-primary`} style={{ ...btnBorder, borderColor: 'var(--component-deadline-card-button-border-primary)' }}
            aria-expanded={expanded} aria-controls={expanded ? detailsId : undefined} aria-disabled={inactive || undefined} onClick={toggle}>Деталі</button>
          <button type="button" className={`${btnBase} text-deadline-card-button-text-danger`} style={{ ...btnBorder, borderColor: 'var(--component-deadline-card-button-border)' }}
            aria-label={`Видалити дедлайн «${title}»`} aria-disabled={inactive || undefined} onClick={remove}>{deleting ? 'Видаляється…' : 'Видалити'}</button>
        </div>
      </article>
    </div>
  );
}
