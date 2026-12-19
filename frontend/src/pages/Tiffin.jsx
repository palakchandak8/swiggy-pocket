import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Ban, Banknote, CalendarDays, Clock, CreditCard, Drumstick, Infinity as InfinityIcon, Leaf, Moon, Pause, Play, Smartphone, Star, Sun, Utensils } from 'lucide-react';
import { api, ApiError } from '../lib/api.js';
import { addDaysISO, fmtDate, inr, todayIST } from '../lib/format.js';
import { usePageTitle, wait } from '../lib/hooks.js';
import { Badge, Button, Choice, EmptyState, ErrorList, Field, Img, PageHead, RiderLoader, Section, Spinner, Toggle } from '../components/ui/index.jsx';
import { Tiffin as TiffinArt } from '../components/art.jsx';
import { useStore } from '../state/store.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DIET_LABEL = { veg: 'Pure veg', 'veg-egg': 'Veg and egg', 'veg-nonveg': 'Veg and non-veg' };
const STATUS_TONE = { active: 'ok', scheduled: 'lav', paused: 'warn', cancelled: 'bad' };

function ProviderCard({ p, selected, onSelect, maxBudget }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(p.id)}
      aria-pressed={selected}
      className={`card grid w-full grid-cols-[92px_1fr] items-center gap-4 p-3 text-left transition ${selected ? '!bg-yellow -translate-y-0.5' : 'hover:-translate-y-0.5'}`}
    >
      <Img src={p.image} alt={p.name} label={p.name} ratio="1 / 1" width={300} className="rounded-2xl border-[2.5px] border-ink" />
      <div className="min-w-0">
        <h3 className="text-xl leading-tight">{p.name}</h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-muted">
          <span className="inline-flex items-center gap-1"><Star size={14} strokeWidth={3} className="fill-yellow" aria-hidden="true" />{p.rating}</span>
          <span>{p.area}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Badge icon={p.diet === 'veg' ? Leaf : Drumstick} tone={p.diet === 'veg' ? 'lime' : 'default'}>{DIET_LABEL[p.diet]}</Badge>
          <span className="font-display text-xl font-extrabold tabular">{inr(p.perMeal)}<span className="text-sm font-bold text-muted"> /meal</span></span>
          {maxBudget && p.perMeal <= maxBudget && <Badge tone="ok">Fits budget</Badge>}
        </div>
      </div>
    </button>
  );
}

function WeekMenu({ menu }) {
  return (
    <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3 pt-1" tabIndex={0} aria-label="This week's menu">
      {DAYS.map((d) => (
        <div key={d} className="w-44 shrink-0 snap-start overflow-hidden rounded-2xl border-[2.5px] border-ink bg-white">
          <p className="border-b-[2.5px] border-ink bg-lav px-3 py-1.5 font-display text-lg font-extrabold">{d}</p>
          <p className="flex gap-2 border-b-2 border-ink/15 px-3 py-2 text-sm font-semibold"><Sun size={17} strokeWidth={2.7} className="mt-0.5 shrink-0 text-orange-deep" aria-label="Lunch" />{menu[d].lunch}</p>
          <p className="flex gap-2 px-3 py-2 text-sm font-semibold"><Moon size={17} strokeWidth={2.7} className="mt-0.5 shrink-0 text-violet" aria-label="Dinner" />{menu[d].dinner}</p>
        </div>
      ))}
    </div>
  );
}

function Checkout({ provider }) {
  const { addSubscription, addOrder } = useStore();
  const navigate = useNavigate();
  const today = todayIST();
  const [planId, setPlanId] = useState('weekly-lunch');
  const [startDate, setStartDate] = useState(today);
  const [payment, setPayment] = useState('upi');
  const [fail, setFail] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPlanId('weekly-lunch');
    setError(null);
  }, [provider.id]);

  async function subscribe() {
    setError(null);
    setBusy(true);
    try {
      const [{ subscription }] = await Promise.all([
        api('/api/tiffin/subscribe', { method: 'POST', body: { providerId: provider.id, planId, startDate, payment, simulateFailure: fail } }),
        wait(1000),
      ]);
      addSubscription(subscription);
      addOrder({ id: subscription.id, kind: 'tiffin', subscription, total: subscription.price, placedAt: subscription.createdAt, simulated: true, payment: subscription.payment });
      navigate(`/confirmation/${subscription.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong. Try again.' }], 0));
      setBusy(false);
    }
  }

  const plan = provider.plans.find((x) => x.id === planId);

  return (
    <div className="card p-5">
      <h3 className="text-3xl">Pick a plan</h3>
      <div role="radiogroup" aria-label="Plan" className="mt-4 grid gap-3 sm:grid-cols-2">
        {provider.plans.map((pl) => (
          <button
            key={pl.id}
            type="button"
            role="radio"
            aria-checked={planId === pl.id}
            onClick={() => setPlanId(pl.id)}
            className={`rounded-2xl border-[2.5px] border-ink p-3 text-left transition ${planId === pl.id ? '-translate-y-0.5 bg-yellow shadow-[0_4px_0_#1e1b3a]' : 'bg-white hover:-translate-y-0.5'}`}
          >
            <span className="block font-display text-lg font-extrabold leading-tight">{pl.label}</span>
            <span className="mt-1 block text-sm font-bold text-muted">{pl.meals} meals</span>
            <span className="mt-2 flex items-end justify-between">
              <span className="font-display text-3xl font-extrabold leading-none tabular">{inr(pl.effectivePerMeal)}<span className="text-sm font-bold text-muted">/meal</span></span>
              <span className="font-bold tabular">{inr(pl.price)}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5">
        <Field id="start" label="Start date" error={error && error.forField('startDate')}>
          <input id="start" type="date" className="input" value={startDate} min={today} max={addDaysISO(today, 30)} onChange={(e) => setStartDate(e.target.value)} aria-invalid={!!(error && error.forField('startDate'))} />
        </Field>
        <div>
          <span className="field-label">Pay with</span>
          <Choice tile label="Payment method" value={payment} onChange={setPayment} options={[{ value: 'upi', label: 'UPI', icon: Smartphone }, { value: 'card', label: 'Card', icon: CreditCard }, { value: 'cash', label: 'Cash', icon: Banknote }]} />
        </div>
        <Toggle checked={fail} onChange={setFail} label="Demo: make payment fail" />
      </div>

      {error && <div className="mt-4"><ErrorList error={error} /></div>}
      <Button block className="mt-5 !min-h-16 !text-xl" onClick={subscribe} disabled={busy}>{plan ? `Subscribe, ${inr(plan.price)}` : 'Subscribe'}</Button>
      <p className="mt-3 text-center"><Badge tone="warn">Demo: nothing is charged</Badge></p>
      {busy && <RiderLoader label="Booking your tiffin" />}
    </div>
  );
}

function MySubscription({ sub }) {
  const { updateSubscription } = useStore();
  const left = sub.pauseDaysAllowed - sub.pauseDaysUsed;
  const [days, setDays] = useState(1);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function act(action) {
    setError(null);
    setBusy(true);
    try {
      const { subscription } = await api('/api/tiffin/subscription/action', { method: 'POST', body: { subscription: sub, action, days } });
      updateSubscription(subscription);
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong. Try again.' }], 0));
    } finally {
      setBusy(false);
    }
  }

  const live = sub.status === 'active' || sub.status === 'scheduled';
  const start = new Date(`${sub.startDate}T00:00:00Z`).getTime();
  const end = new Date(`${sub.endDate}T00:00:00Z`).getTime();
  const now = new Date(`${todayIST()}T00:00:00Z`).getTime();
  const progress = Math.max(0, Math.min(1, (now - start) / Math.max(1, end - start)));

  return (
    <li className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-xl font-extrabold leading-tight">{sub.providerName}</p>
          <p className="text-sm font-bold text-muted">{sub.planLabel}, {inr(sub.price)}</p>
        </div>
        <Badge tone={STATUS_TONE[sub.status]}>{sub.status}</Badge>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-sm font-bold"><span>{fmtDate(sub.startDate)}</span><span>{fmtDate(sub.endDate)}</span></div>
        <div className="meter mt-1" role="img" aria-label={`Plan ${Math.round(progress * 100)} percent done`}><span style={{ width: `${progress * 100}%` }} /></div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm font-bold" aria-label={`Pause days used ${sub.pauseDaysUsed} of ${sub.pauseDaysAllowed}`}>
        <Pause size={16} strokeWidth={3} aria-hidden="true" />
        {Array.from({ length: sub.pauseDaysAllowed }, (_, i) => (
          <span key={i} className={`h-4 w-4 rounded-full border-2 border-ink ${i < sub.pauseDaysUsed ? 'bg-orange' : 'bg-white'}`} />
        ))}
        {sub.pause && <span className="ml-1 text-muted">back {fmtDate(sub.pause.resumeOn)}</span>}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {live && left > 0 && (
          <>
            <label htmlFor={`d-${sub.id}`} className="sr-only">Days to pause</label>
            <select id={`d-${sub.id}`} className="input !min-h-10 !w-auto !py-1" value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {Array.from({ length: left }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} day{n > 1 ? 's' : ''}</option>)}
            </select>
            <Button size="sm" variant="light" icon={Pause} disabled={busy} onClick={() => act('pause')}>Pause</Button>
          </>
        )}
        {sub.status === 'paused' && <Button size="sm" icon={Play} disabled={busy} onClick={() => act('resume')}>Resume</Button>}
        {sub.status !== 'cancelled' && <Button size="sm" variant="ghost" icon={Ban} disabled={busy} onClick={() => act('cancel')}>Cancel</Button>}
      </div>
      {sub.status === 'cancelled' && sub.refundNote && <p className="mt-2 text-sm font-semibold text-muted">{sub.refundNote}</p>}
      {error && <div className="mt-3"><ErrorList error={error} /></div>}
    </li>
  );
}

export default function Tiffin() {
  usePageTitle('Tiffin');
  const { state } = useStore();
  const [params] = useSearchParams();
  const [diet, setDiet] = useState(params.get('diet') && params.get('diet') !== 'any' ? params.get('diet') : 'any');
  const [maxPerMeal, setMaxPerMeal] = useState(params.get('max') || '');
  const [providers, setProviders] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let live = true;
    const q = new URLSearchParams();
    if (diet !== 'any') q.set('diet', diet);
    if (maxPerMeal && Number(maxPerMeal) > 0) q.set('maxPerMeal', maxPerMeal);
    setProviders(null);
    api(`/api/tiffin?${q.toString()}`)
      .then((d) => {
        if (!live) return;
        setProviders(d.providers);
        setLoadError(null);
        setSelectedId((cur) => (d.providers.some((p) => p.id === cur) ? cur : d.providers[0] ? d.providers[0].id : null));
      })
      .catch((e) => live && setLoadError(e));
    return () => {
      live = false;
    };
  }, [diet, maxPerMeal]);

  const selected = providers && providers.find((p) => p.id === selectedId);
  const budgetNum = Number(maxPerMeal) || null;

  return (
    <>
      <PageHead title="Tiffin, your way" tone="yellow" art={<TiffinArt mood="happy" className="w-full" />} />

      <Section>
        <div className="mb-7 flex flex-wrap items-end gap-6">
          <div>
            <span className="field-label">Food</span>
            <Choice label="Food preference" value={diet} onChange={setDiet} options={[{ value: 'any', label: 'Any', icon: Utensils }, { value: 'veg', label: 'Veg only', icon: Leaf }, { value: 'nonveg', label: 'Has non-veg', icon: Drumstick }]} />
          </div>
          <div className="w-44">
            <Field id="max" label="Max per meal">
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-extrabold" aria-hidden="true">₹</span>
                <input id="max" className="input !pl-8" inputMode="numeric" value={maxPerMeal} placeholder="Any" onChange={(e) => setMaxPerMeal(e.target.value.replace(/[^\d]/g, ''))} />
              </div>
            </Field>
          </div>
        </div>

        {loadError && <ErrorList error={loadError} />}
        {!providers && !loadError && <Spinner label="Finding tiffins" />}
        {providers && providers.length === 0 && (
          <EmptyState art={<TiffinArt mood="sad" />} title="No tiffin matches">
            <Button variant="light" icon={InfinityIcon} onClick={() => { setDiet('any'); setMaxPerMeal(''); }}>Clear filters</Button>
          </EmptyState>
        )}

        {providers && providers.length > 0 && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.15fr]">
            <div className="grid grid-cols-1 content-start gap-4">
              {providers.map((p) => <ProviderCard key={p.id} p={p} selected={p.id === selectedId} onSelect={setSelectedId} maxBudget={budgetNum} />)}
            </div>

            {selected && (
              <div className="grid min-w-0 grid-cols-1 content-start gap-6">
                <div className="card min-w-0 p-5">
                  <h2 className="text-3xl">{selected.name}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-muted">
                    <span>{selected.area}</span>
                    <span className="inline-flex items-center gap-1"><Clock size={14} strokeWidth={3} aria-hidden="true" />{selected.cutoff}</span>
                  </p>
                  <div className="mt-4"><WeekMenu menu={selected.menu} /></div>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold">
                    <Pause size={16} strokeWidth={3} aria-hidden="true" />
                    Pause up to
                    <Badge tone="lav">{selected.pausePolicy.weekly} days weekly</Badge>
                    <Badge tone="lav">{selected.pausePolicy.monthly} days monthly</Badge>
                  </p>
                </div>
                <Checkout provider={selected} />
              </div>
            )}
          </div>
        )}
      </Section>

      <section className="border-t-[2.5px] border-ink bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="mb-6 flex items-center gap-3 text-4xl"><CalendarDays size={34} strokeWidth={2.6} aria-hidden="true" />My tiffins</h2>
          {state.subscriptions.length === 0 ? (
            <p className="flex items-center gap-4 font-display text-xl font-bold text-muted"><TiffinArt className="w-16" mood="sad" animate={false} />Nothing booked yet.</p>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">{state.subscriptions.map((s) => <MySubscription key={s.id} sub={s} />)}</ul>
          )}
        </div>
      </section>
    </>
  );
}
