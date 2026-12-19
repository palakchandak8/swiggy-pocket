import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { photo } from '../../lib/format.js';
import { C, Thali, Rider } from '../art.jsx';

const ICON = 2.75;

export function Button({ variant = 'primary', size, icon: Icon, to, className = '', children, block, iconOnly, ...rest }) {
  const cls = `btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${iconOnly ? 'btn-icon' : ''} ${block ? 'btn-block' : ''} ${className}`;
  const inner = (
    <>
      {Icon && <Icon size={size === 'sm' ? 18 : 21} strokeWidth={ICON} aria-hidden="true" />}
      {children}
    </>
  );
  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>;
  return <button type="button" className={cls} {...rest}>{inner}</button>;
}

export function Badge({ tone = 'default', icon: Icon, children, className = '' }) {
  const t = { default: '', brand: 'badge-brand', ok: 'badge-ok', warn: 'badge-warn', bad: 'badge-bad', lav: 'badge-lav', lime: 'badge-lime' }[tone];
  return (
    <span className={`badge ${t} ${className}`}>
      {Icon && <Icon size={13} strokeWidth={3} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Field({ id, label, hint, error, children }) {
  return (
    <div>
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

// Icon pill or tile buttons. Replaces text-only segmented controls.
export function Choice({ value, onChange, options, label, tile = false }) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className={`choice ${tile ? 'choice-tile' : ''}`} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.icon && <o.icon size={tile ? 26 : 18} strokeWidth={2.6} aria-hidden="true" />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 rounded-full border-[2.5px] border-ink bg-white transition-colors peer-checked:bg-teal peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:border-2 after:border-ink after:bg-yellow after:transition-transform peer-checked:after:translate-x-5" aria-hidden="true" />
      {label}
    </label>
  );
}

export function Notice({ tone = 'info', title, children, className = '' }) {
  const cls = tone === 'error' ? 'notice-error' : tone === 'ok' ? 'notice-ok' : '';
  return (
    <div className={`notice ${cls} ${className}`} role={tone === 'error' ? 'alert' : 'status'}>
      {title && <p className="font-display text-base font-extrabold">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function ErrorList({ error }) {
  if (!error) return null;
  const items = error.errors && error.errors.length ? error.errors : [{ message: error.message }];
  return (
    <Notice tone="error">
      {items.length === 1 ? <p>{items[0].message}</p> : <ul className="list-disc pl-5">{items.map((e, i) => <li key={i}>{e.message}</li>)}</ul>}
    </Notice>
  );
}

const TILE = [C.lav, C.yellow, '#8DE6DA', C.lime, '#FFC9D6', '#FFB78A'];
const hash = (s = '') => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

// Photo with a designed fallback, so a missing or blocked image never shows a broken icon.
export function Img({ src, alt, label, width = 800, ratio = '4 / 3', className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = photo(src, width);
  const bg = TILE[hash(label || alt) % TILE.length];
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ aspectRatio: ratio, background: bg }}>
      {url && !failed ? (
        <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-items-center p-3">
          <Thali className="h-full max-h-[85%] w-auto" />
        </div>
      )}
    </div>
  );
}

const TONE_BG = { lav: C.lav, yellow: C.yellow, teal: '#8DE6DA', lime: C.lime, pink: '#FFC9D6', orange: '#FFB78A' };

export function PageHead({ title, sub, art, tone = 'lav', children }) {
  return (
    <header className="border-b-[2.5px] border-ink" style={{ background: TONE_BG[tone] }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-7 md:py-10">
        <div className="min-w-0">
          <h1 className="text-4xl md:text-6xl">{title}</h1>
          {sub && <p className="mt-2 max-w-md text-lg font-bold">{sub}</p>}
          {children}
        </div>
        {art && <div className="hidden w-28 shrink-0 sm:block md:w-40">{art}</div>}
      </div>
    </header>
  );
}

export function Stepper({ value, onChange, min = 0, max = 10, label }) {
  const b = 'grid h-9 w-9 place-items-center rounded-full border-[2.5px] border-ink bg-white transition active:scale-90 disabled:opacity-35';
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={label}>
      <button type="button" className={b} aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)}><Minus size={16} strokeWidth={3.2} /></button>
      <span className="w-7 text-center font-display text-lg font-extrabold tabular" aria-live="polite">{value}</span>
      <button type="button" className={`${b} bg-yellow`} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}><Plus size={16} strokeWidth={3.2} /></button>
    </div>
  );
}

export function Meter({ value, label, icon: Icon }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="flex items-center gap-2" title={`${label} ${pct}%`}>
      {Icon && <Icon size={16} strokeWidth={2.8} aria-hidden="true" className="shrink-0" />}
      <div className="meter flex-1" role="img" aria-label={`${label} ${pct} percent`}><span style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

// Stacked bar with a value legend, used for price breakdowns instead of tables.
export function SplitBar({ parts, total }) {
  const sum = total || parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div>
      <div className="bar" role="img" aria-label={parts.map((p) => `${p.label} ${p.text}`).join(', ')}>
        {parts.filter((p) => p.value > 0).map((p) => <span key={p.label} style={{ width: `${(p.value / sum) * 100}%`, background: p.color }} />)}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-ink" style={{ background: p.color }} />
            {p.label} <span className="tabular">{p.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Avatar({ name = '?', size = 40, ring }) {
  const bg = TILE[hash(name) % TILE.length];
  const ringColor = { paid: C.teal, pending: C.yellow, covered: C.violet, removed: '#ff8a8f' }[ring];
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full border-[2.5px] border-ink font-display font-extrabold"
      style={{ width: size, height: size, background: bg, fontSize: size * 0.42, boxShadow: ringColor ? `0 0 0 4px ${ringColor}, 0 0 0 6.5px ${C.ink}` : undefined }}
      aria-hidden="true"
    >
      {name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
}

export function RiderLoader({ label = 'Working on it' }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/70 px-4" role="status" aria-live="polite">
      <div className="pop card w-full max-w-md overflow-hidden bg-paper">
        <div className="relative h-36 overflow-hidden bg-lav">
          <div className="absolute inset-x-0 bottom-0 h-7 border-t-[3px] border-ink bg-ink" />
          <div className="rider-track" style={{ bottom: 18, width: 170, animation: 'drivecard 2.2s linear infinite' }}>
            <Rider className="w-full" />
          </div>
        </div>
        <p className="px-5 py-4 text-center font-display text-xl font-extrabold">{label}</p>
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10" role="status">
      <span className="h-6 w-6 rounded-full border-[3px] border-ink border-t-orange" style={{ animation: 'spin 0.7s linear infinite' }} />
      <span className="font-display text-lg font-bold">{label}</span>
    </div>
  );
}

export function VegMark({ veg }) {
  const col = veg ? '#1b8a4b' : '#c0262f';
  return (
    <span className="inline-grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[4px] border-2 bg-white align-middle" style={{ borderColor: col }} role="img" aria-label={veg ? 'Vegetarian' : 'Non vegetarian'}>
      <span className="block h-2 w-2 rounded-full" style={{ background: col }} />
    </span>
  );
}

export function Section({ title, children, className = '' }) {
  return (
    <section className={`mx-auto max-w-6xl px-4 py-8 md:py-10 ${className}`}>
      {title && <h2 className="mb-5 text-3xl md:text-4xl">{title}</h2>}
      {children}
    </section>
  );
}

export function EmptyState({ art, title, children }) {
  return (
    <div className="card mx-auto max-w-lg px-6 py-9 text-center">
      <div className="mx-auto w-28">{art}</div>
      <h2 className="mt-3 text-3xl">{title}</h2>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
