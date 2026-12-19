import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CalendarDays, Check, Clock, Drumstick, Lightbulb, Leaf, ShoppingBag, SlidersHorizontal, Sparkles, Star, ThumbsUp, Timer, Users, Wallet } from 'lucide-react';
import { useStore } from '../state/store.jsx';
import { inr } from '../lib/format.js';
import { usePageTitle } from '../lib/hooks.js';
import { Badge, Button, EmptyState, Img, Meter, SplitBar, VegMark } from '../components/ui/index.jsx';
import { Tiffin } from '../components/art.jsx';

function Result({ rec, budget, onAdd, added, onWeekly, onSplit, index }) {
  return (
    <article className="card rise flex flex-col overflow-hidden" style={{ animationDelay: `${index * 110}ms` }}>
      <div className="relative border-b-[2.5px] border-ink">
        <Img src={rec.image} alt={rec.name} label={rec.name} ratio="16 / 10" />
        <div className="absolute left-3 top-3 flex gap-2">
          {rec.rank === 1 ? <Badge tone="warn" icon={Sparkles}>Best fit</Badge> : <Badge>Pick {rec.rank}</Badge>}
        </div>
        {rec.stock === 'limited' && <Badge tone="bad" className="absolute right-3 top-3">Few left</Badge>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="flex items-start gap-2 text-2xl"><span className="mt-1.5"><VegMark veg={rec.veg} /></span> <span>{rec.name}</span></h2>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-muted">
          <span>{rec.restaurant.name}</span>
          <span className="inline-flex items-center gap-1"><Star size={14} strokeWidth={3} className="fill-yellow" aria-hidden="true" />{rec.restaurant.rating}</span>
          <span className="inline-flex items-center gap-1"><Clock size={14} strokeWidth={3} aria-hidden="true" />{rec.etaMin} min</span>
        </p>

        <div className="mt-5 flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-5xl font-extrabold leading-none tabular">{inr(rec.total)}</p>
            <p className="mt-1 text-sm font-bold text-muted">you pay, all in</p>
          </div>
        </div>
        <div className="mt-4">
          <SplitBar
            total={budget}
            parts={[
              { label: 'Meal', value: rec.itemPrice, text: inr(rec.itemPrice), color: '#FF6B1A' },
              { label: 'Delivery', value: rec.deliveryFee, text: rec.deliveryFee === 0 ? 'free' : inr(rec.deliveryFee), color: '#FFD43B' },
              { label: 'Left', value: rec.budgetLeft, text: inr(rec.budgetLeft), color: '#19C3B0' },
            ]}
          />
        </div>

        <p className="mt-4 flex gap-2 text-sm font-semibold"><Lightbulb size={18} strokeWidth={2.8} className="mt-0.5 shrink-0 text-orange-deep" aria-hidden="true" />{rec.reason}</p>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <Meter icon={Wallet} value={rec.scores.affordability} label="Value for money" />
          <Meter icon={ThumbsUp} value={rec.scores.relevance} label="Fits your craving" />
          <Meter icon={Timer} value={rec.scores.availability} label="Fast and in stock" />
        </div>

        <div className="mt-auto grid gap-3 pt-5">
          <div className="flex gap-3">
            <Button icon={added ? Check : ShoppingBag} block onClick={() => onAdd(rec)}>{added ? 'Add another' : 'Add to cart'}</Button>
            {added && <Button to="/cart" variant="dark" aria-label="Go to cart" iconOnly icon={ShoppingBag} />}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="light" size="sm" icon={CalendarDays} onClick={() => onWeekly(rec)}>Weekly</Button>
            <Button variant="light" size="sm" icon={Users} onClick={() => onSplit(rec)}>Split</Button>
          </div>
        </div>
      </div>
    </article>
  );
}

function Funnel({ considered, weights }) {
  const rows = [
    { label: 'On the menu', value: considered.menuItems, color: '#CFC6FF' },
    { label: 'Match your taste', value: considered.matchingPreferences, color: '#FFD43B' },
    { label: 'Within budget', value: considered.withinBudget, color: '#19C3B0' },
  ];
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="mt-4 grid gap-6 md:grid-cols-2">
      <ul className="grid gap-2">
        {rows.map((r) => (
          <li key={r.label} className="grid grid-cols-[8.5rem_1fr_2rem] items-center gap-2 text-sm font-bold">
            <span>{r.label}</span>
            <span className="h-6 rounded-full border-[2.5px] border-ink bg-white"><span className="block h-full rounded-full border-r-[2.5px] border-ink" style={{ width: `${Math.max(6, (r.value / max) * 100)}%`, background: r.color }} /></span>
            <span className="text-right tabular">{r.value}</span>
          </li>
        ))}
      </ul>
      <div>
        <p className="mb-2 text-sm font-bold">How we rank them</p>
        <SplitBar
          parts={[
            { label: 'Value', value: weights.affordability, text: `${Math.round(weights.affordability * 100)}%`, color: '#FF6B1A' },
            { label: 'Fit', value: weights.relevance, text: `${Math.round(weights.relevance * 100)}%`, color: '#FFD43B' },
            { label: 'Speed', value: weights.availability, text: `${Math.round(weights.availability * 100)}%`, color: '#19C3B0' },
          ]}
        />
      </div>
    </div>
  );
}

export default function Results() {
  const { state, addToCart } = useStore();
  const navigate = useNavigate();
  const [added, setAdded] = useState({});
  const search = state.search;
  const count = search && search.result ? search.result.recommendations.length : 0;
  usePageTitle(search && search.result ? `${count} meals under ${inr(search.result.params.budget)}` : 'Meals');
  if (!search || !search.result) return <Navigate to="/meals" replace />;

  const { result } = search;
  const p = result.params;

  function add(rec) {
    addToCart({ kind: 'meal', refId: rec.itemId, qty: 1 });
    setAdded((a) => ({ ...a, [rec.itemId]: true }));
  }

  return (
    <>
      <header className="border-b-[2.5px] border-ink bg-teal/40">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-8 md:py-10">
          <div>
            <h1 className="text-4xl md:text-6xl">{count > 0 ? `${count} meal${count === 1 ? '' : 's'} under ${inr(p.budget)}` : `Nothing under ${inr(p.budget)} yet`}</h1>
            <p className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="brand" icon={Wallet}>{inr(p.budget)} max</Badge>
              <Badge icon={p.diet === 'veg' ? Leaf : Drumstick}>{p.diet === 'any' ? 'any food' : p.diet === 'veg' ? 'veg' : 'non-veg'}</Badge>
              {p.mealType !== 'any' && <Badge>{p.mealType}</Badge>}
              <Badge>{p.hunger} hunger</Badge>
              {p.maxMinutes && <Badge icon={Timer}>{p.maxMinutes} min</Badge>}
            </p>
          </div>
          <Button to="/meals" variant="light" icon={SlidersHorizontal}>Change</Button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        {result.note && <p className="mb-4 text-sm font-semibold text-muted">{result.note}</p>}

        {count === 0 ? (
          <EmptyState art={<Tiffin mood="sad" />} title="Nothing fits yet">
            <p className="w-full text-base font-semibold text-muted">{result.emptyReason}</p>
            <Button to="/meals" icon={SlidersHorizontal}>Adjust search</Button>
            {result.minTotalForPreferences && <Button variant="light" onClick={() => navigate('/meals')}>Try {inr(result.minTotalForPreferences)}</Button>}
          </EmptyState>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {result.recommendations.map((rec, i) => (
              <Result
                key={rec.itemId}
                index={i}
                rec={rec}
                budget={p.budget}
                added={!!added[rec.itemId]}
                onAdd={add}
                onWeekly={() => navigate(`/tiffin?max=${p.budget}&diet=${p.diet}`)}
                onSplit={() => navigate('/split', { state: { restaurantId: rec.restaurant.id, itemId: rec.itemId } })}
              />
            ))}
          </div>
        )}

        <details className="card-flat mt-10 p-4">
          <summary className="cursor-pointer font-display text-xl font-extrabold">How we picked these</summary>
          <Funnel considered={result.considered} weights={result.weights} />
          <p className="mt-4 text-sm font-semibold text-muted">
            Anything over your budget is dropped before ranking. Menus and fees are mock data; the budget rule is real.{' '}
            <Link to="/admin" className="underline underline-offset-4">See the insights</Link>
          </p>
        </details>
      </section>
    </>
  );
}
