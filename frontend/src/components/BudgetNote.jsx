import { useCountUp } from '../lib/hooks.js';
import { inr } from '../lib/format.js';

// A rupee-note style card. Its colour follows the amount, like real notes do.
const BANDS = [
  { max: 50, bg: '#C5E86C' },
  { max: 100, bg: '#8DE6DA' },
  { max: 150, bg: '#CFC6FF' },
  { max: 250, bg: '#FFD43B' },
  { max: Infinity, bg: '#FFB78A' },
];

export default function BudgetNote({ amount, className = '' }) {
  const n = Number.isFinite(amount) ? amount : 0;
  const shown = useCountUp(n);
  const bg = BANDS.find((b) => n <= b.max).bg;
  return (
    <div
      className={`relative overflow-hidden rounded-[22px] border-[2.5px] border-ink px-5 py-5 transition-colors duration-300 ${className}`}
      style={{ background: bg, boxShadow: '5px 5px 0 #1e1b3a' }}
      role="img"
      aria-label={`Budget ${inr(n)}`}
    >
      <div className="pointer-events-none absolute inset-2 rounded-[16px] border-2 border-dashed border-ink/40" />
      <div className="pointer-events-none absolute -left-6 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full border-[2.5px] border-ink/30" />
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border-[2.5px] border-ink/20" />
      <span className="absolute left-5 top-3.5 font-display text-sm font-extrabold tabular opacity-70">{n}</span>
      <span className="absolute bottom-3.5 right-5 font-display text-sm font-extrabold tabular opacity-70">{n}</span>
      <div className="relative flex items-center justify-center gap-3 py-2">
        <span className="grid h-12 w-12 place-items-center rounded-full border-[2.5px] border-ink bg-white/70 font-display text-2xl font-extrabold">₹</span>
        <span className="font-display text-6xl font-extrabold leading-none tabular md:text-7xl" aria-hidden="true">{shown}</span>
      </div>
    </div>
  );
}
