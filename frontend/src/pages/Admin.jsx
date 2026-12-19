import { useEffect, useState } from 'react';
import { ErrorList, PageHead, Section, Spinner, Badge } from '../components/ui/index.jsx';
import { Rider } from '../components/art.jsx';
import { useStore } from '../state/store.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';

const INK = '#1e1b3a';
const ORANGE = '#ff6b1a';
const TEAL = '#19c3b0';
const VIOLET = '#6c5ce7';

function Kpi({ k }) {
  const meets = k.value >= k.target;
  const display = k.unit === 'INR' ? inr(k.value) : `${k.value}${k.unit}`;
  const target = k.unit === 'INR' ? inr(k.target) : `${k.target}${k.unit}`;
  const ratio = Math.min(1, k.value / (k.target || 1));
  return (
    <div className="card p-4">
      <p className="text-sm font-bold text-muted">{k.label}</p>
      <p className="mt-1 font-display text-5xl font-extrabold leading-none tabular">{display}</p>
      <div className="meter mt-3" role="img" aria-label={`${Math.round(ratio * 100)} percent of target`}><span style={{ width: `${ratio * 100}%`, background: meets ? TEAL : '#FFD43B' }} /></div>
      <p className="mt-1.5 text-xs font-extrabold">{meets ? 'On target' : 'Below target'} {target}</p>
      <details className="mt-2 text-xs font-semibold text-muted"><summary className="cursor-pointer font-bold">Definition</summary><p className="mt-1">{k.definition}</p></details>
    </div>
  );
}

function LineChart({ labels, series, title }) {
  const W = 560;
  const H = 320;
  const pad = { l: 44, r: 96, t: 16, b: 30 };
  const max = Math.max(...series.flatMap((s) => s.values)) * 1.1;
  const x = (i) => pad.l + (i * (W - pad.l - pad.r)) / (labels.length - 1);
  const y = (v) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const ticks = [0, 0.5, 1].map((t) => Math.round(max * t));
  return (
    <figure>
      <figcaption className="mb-2 font-display text-2xl font-extrabold">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${series.map((s) => `${s.name} grows from ${s.values[0]} to ${s.values[s.values.length - 1]}`).join('. ')}.`} className="w-full">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#1e1b3a" strokeOpacity="0.15" strokeWidth="2" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fontWeight="700" fill="#55507a">{t}</text>
          </g>
        ))}
        {labels.map((l, i) => <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill="#55507a">{l}</text>)}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
            {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="5" fill="#fff" stroke={s.color} strokeWidth="3" />)}
            <text x={x(labels.length - 1) + 10} y={y(s.values[s.values.length - 1]) + 4} fontSize="13" fontWeight="800" fill={s.color === TEAL ? '#0b7f72' : s.color}>{s.name}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function BarList({ title, rows, valueKey, labelKey, suffix = '', color = ORANGE }) {
  const max = Math.max(...rows.map((r) => r[valueKey]));
  return (
    <figure>
      <figcaption className="mb-3 font-display text-2xl font-extrabold">{title}</figcaption>
      <ul className="grid gap-2.5">
        {rows.map((r) => (
          <li key={r[labelKey]} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-2 text-sm font-bold">
            <span>{r[labelKey]}</span>
            <span className="h-5 rounded-full border-[2.5px] border-ink bg-white"><span className="block h-full rounded-full border-r-[2.5px] border-ink" style={{ width: `${Math.max(4, (r[valueKey] / max) * 100)}%`, background: color }} /></span>
            <span className="text-right tabular">{r[valueKey]}{suffix}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function Admin() {
  usePageTitle('Insights');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const { state } = useStore();

  useEffect(() => {
    api('/api/analytics').then(setData).catch(setError);
  }, []);

  return (
    <>
      <PageHead title="How we'd know it works" tone="lav" art={<Rider parked className="w-full" />}>
        <p className="mt-4"><Badge tone="warn">Invented numbers, for layout only</Badge></p>
      </PageHead>
      <Section>
        {error && <ErrorList error={error} />}
        {!data && !error && <Spinner label="Crunching numbers" />}
        {data && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{data.headline.map((k) => <Kpi key={k.id} k={k} />)}</div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="card p-5">
                <LineChart
                  title="Weekly orders"
                  labels={data.weekly.labels}
                  series={[
                    { name: 'Meals', color: INK, values: data.weekly.mealOrders },
                    { name: 'SplitBite', color: ORANGE, values: data.weekly.splitOrders },
                    { name: 'Tiffin', color: VIOLET, values: data.weekly.tiffinSubscribers },
                  ]}
                />
              </div>
              <div className="card grid gap-7 p-5">
                <BarList title="Orders by budget" rows={data.budgetBands} labelKey="band" valueKey="orders" color={ORANGE} />
                <BarList title="Share by product" rows={data.mix} labelKey="label" valueKey="share" suffix="%" color={TEAL} />
              </div>
              <div className="card p-5">
                <BarList title="When a friend doesn't pay" rows={data.unpaidHandling} labelKey="label" valueKey="share" suffix="%" color="#FFD43B" />
              </div>
              <div className="card bg-yellow p-5">
                <h2 className="text-3xl">On this device</h2>
                <dl className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border-[2.5px] border-ink bg-white p-4"><dt className="text-sm font-bold text-muted">Orders</dt><dd className="font-display text-6xl font-extrabold leading-none tabular">{state.orders.length}</dd></div>
                  <div className="rounded-2xl border-[2.5px] border-ink bg-white p-4"><dt className="text-sm font-bold text-muted">Tiffins</dt><dd className="font-display text-6xl font-extrabold leading-none tabular">{state.subscriptions.length}</dd></div>
                </dl>
                <p className="mt-4 text-sm font-bold">These two are real: they count what you did in this demo.</p>
              </div>
            </div>
          </>
        )}
      </Section>
    </>
  );
}
