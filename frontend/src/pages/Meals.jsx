import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Beef, Cookie, Drumstick, Infinity as InfinityIcon, Leaf, Moon, Salad, Soup, Sparkles, Sun, Sunrise, Timer, Utensils } from 'lucide-react';
import { api, ApiError } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { usePageTitle, wait } from '../lib/hooks.js';
import { Badge, Button, Choice, ErrorList, PageHead, RiderLoader } from '../components/ui/index.jsx';
import { Thali } from '../components/art.jsx';
import BudgetNote from '../components/BudgetNote.jsx';
import { useStore } from '../state/store.jsx';

function guessMealType() {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()));
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  if (hour < 19) return 'snack';
  return 'dinner';
}

const SUGGESTIONS = ['veg lunch under 120, quick', 'starving, ₹150, chicken dinner', 'light breakfast under 60', 'snack in 20 mins, ₹50'];
const QUICK = [50, 80, 120, 200];

export default function Meals() {
  usePageTitle('Meals');
  const { state, setSearch } = useStore();
  const navigate = useNavigate();
  const profile = state.profile;
  const prev = state.search ? state.search.input : null;

  const [budget, setBudget] = useState(String((prev && prev.budget) || profile.budget || 120));
  const [hunger, setHunger] = useState((prev && prev.hunger) || 'medium');
  const [diet, setDiet] = useState((prev && prev.diet) || profile.diet || 'any');
  const [mealType, setMealType] = useState((prev && prev.mealType) || guessMealType());
  const [maxMinutes, setMaxMinutes] = useState(String((prev && prev.maxMinutes) || ''));
  const [query, setQuery] = useState((prev && prev.query) || '');
  const [matched, setMatched] = useState([]);
  const [error, setError] = useState(null);
  const [budgetError, setBudgetError] = useState('');
  const [busy, setBusy] = useState(false);

  const budgetNum = Number(budget);
  const sliderValue = Number.isFinite(budgetNum) ? Math.max(20, Math.min(300, budgetNum)) : 120;

  // Live preview of how the text box is understood.
  useEffect(() => {
    if (!query.trim()) {
      setMatched([]);
      return undefined;
    }
    const t = setTimeout(() => {
      api('/api/meals/parse', { method: 'POST', body: { query } })
        .then((d) => setMatched(d.matched))
        .catch(() => setMatched([]));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    const b = Number(budget);
    const textHasBudget = matched.some((m) => m.startsWith('budget'));
    if (!textHasBudget && (!budget || !Number.isFinite(b) || b < 20 || b > 2000)) {
      setBudgetError('Pick between ₹20 and ₹2000.');
      return;
    }
    setBudgetError('');
    const input = { budget: Number.isFinite(b) && b >= 20 ? b : 120, hunger, diet, mealType, maxMinutes: maxMinutes ? Number(maxMinutes) : null, query: query.trim() };
    setBusy(true);
    try {
      const [result] = await Promise.all([api('/api/meals/recommend', { method: 'POST', body: input }), wait(900)]);
      setSearch({ input, result });
      navigate('/meals/results');
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong. Try again.' }], 0));
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead title="What's your budget?" tone="lav" art={<Thali className="w-full" />} />

      <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1.3fr_1fr]" noValidate>
        <div className="grid content-start gap-7">
          <div className="card p-5 md:p-6">
            <BudgetNote amount={Number.isFinite(budgetNum) ? budgetNum : 0} />
            <label htmlFor="budget-range" className="sr-only">Budget for this meal, all in</label>
            <input
              id="budget-range"
              type="range"
              className="budget mt-6"
              min={20}
              max={300}
              step={5}
              value={sliderValue}
              style={{ '--pct': `${((sliderValue - 20) / 280) * 100}%` }}
              onChange={(e) => setBudget(e.target.value)}
              aria-valuetext={`${sliderValue} rupees`}
            />
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {QUICK.map((q) => (
                <button key={q} type="button" className="choice" aria-pressed={budgetNum === q} onClick={() => setBudget(String(q))}>{inr(q)}</button>
              ))}
              <div className="relative ml-auto w-32">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-extrabold" aria-hidden="true">₹</span>
                <input id="budget-num" aria-label="Type an amount in rupees" className="input !pl-8" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ''))} aria-invalid={!!budgetError} />
              </div>
            </div>
            {budgetError && <p className="field-error" role="alert">{budgetError}</p>}
          </div>

          <div className="grid gap-6">
            <div>
              <span className="field-label">How hungry?</span>
              <Choice tile label="Hunger" value={hunger} onChange={setHunger} options={[{ value: 'light', label: 'Light', icon: Salad }, { value: 'medium', label: 'Medium', icon: Soup }, { value: 'heavy', label: 'Heavy', icon: Beef }]} />
            </div>
            <div>
              <span className="field-label">Food</span>
              <Choice label="Food preference" value={diet} onChange={setDiet} options={[{ value: 'any', label: 'Any', icon: Utensils }, { value: 'veg', label: 'Veg', icon: Leaf }, { value: 'nonveg', label: 'Non-veg', icon: Drumstick }]} />
            </div>
            <div>
              <span className="field-label">Meal</span>
              <Choice
                label="Meal"
                value={mealType}
                onChange={setMealType}
                options={[
                  { value: 'any', label: 'Any', icon: InfinityIcon },
                  { value: 'breakfast', label: 'Breakfast', icon: Sunrise },
                  { value: 'lunch', label: 'Lunch', icon: Sun },
                  { value: 'snack', label: 'Snack', icon: Cookie },
                  { value: 'dinner', label: 'Dinner', icon: Moon },
                ]}
              />
            </div>
            <div>
              <span className="field-label">Need it within</span>
              <Choice
                label="Delivery time"
                value={maxMinutes}
                onChange={setMaxMinutes}
                options={[{ value: '', label: 'Any time', icon: InfinityIcon }, { value: '25', label: '25 min', icon: Timer }, { value: '30', label: '30 min', icon: Timer }, { value: '45', label: '45 min', icon: Timer }]}
              />
            </div>
          </div>
        </div>

        <aside className="grid content-start gap-5">
          <div className="card bg-yellow p-5">
            <label htmlFor="nl" className="flex items-center gap-2 font-display text-2xl font-extrabold">
              <Sparkles size={24} strokeWidth={2.8} aria-hidden="true" />
              Or just type it
            </label>
            <input id="nl" className="input mt-3" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="veg lunch under 120, quick" maxLength={140} />
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Try an example">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="badge cursor-pointer transition hover:-translate-y-0.5" onClick={() => setQuery(s)}>{s}</button>
              ))}
            </div>
            <div className="mt-3 min-h-8" aria-live="polite">
              {matched.length > 0 && (
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
                  Got it:
                  {matched.map((m) => <Badge key={m} tone="brand">{m}</Badge>)}
                </p>
              )}
              {query.trim() && matched.length === 0 && <p className="text-sm font-semibold">Add an amount, like "under 100".</p>}
            </div>
          </div>

          <ErrorList error={error} />
          <Button type="submit" icon={ArrowRight} block className="!min-h-16 !text-xl" disabled={busy}>Show me 3 meals</Button>
        </aside>
      </form>
      {busy && <RiderLoader label="Finding meals that fit" />}
    </>
  );
}
