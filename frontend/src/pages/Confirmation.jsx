import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, Bike, CalendarDays, ChefHat, CookingPot, Home, Receipt, Users, Utensils } from 'lucide-react';
import { fmtDate, fmtDateTime, inr } from '../lib/format.js';
import { usePageTitle } from '../lib/hooks.js';
import { Avatar, Badge, Button, EmptyState, Section } from '../components/ui/index.jsx';
import { Confetti, Hostel, Rider, Shop, Tiffin } from '../components/art.jsx';
import { useStore } from '../state/store.jsx';

const STEPS = [
  { label: 'Placed', icon: Receipt },
  { label: 'Cooking', icon: ChefHat },
  { label: 'On the way', icon: Bike },
  { label: 'Delivered', icon: Home },
];
const HEADLINE = ['Order placed', 'Kitchen is cooking', 'Rider is on the way', 'Delivered. Enjoy!'];

function Tracker({ order }) {
  const age = Date.now() - new Date(order.placedAt).getTime();
  const [step, setStep] = useState(age > 90000 ? 3 : 0);

  useEffect(() => {
    if (step >= 3) return undefined;
    const t = setTimeout(() => setStep((s) => s + 1), [1600, 2200, 3600][step]);
    return () => clearTimeout(t);
  }, [step]);

  const moving = step === 2;
  const atHome = step === 3;
  return (
    <div className="card relative overflow-hidden">
      {atHome && <Confetti />}
      <div className="min-h-[8.5rem] px-5 pb-2 pt-5 md:min-h-[10rem] md:px-8">
        <h1 key={step} className="pop text-4xl md:text-6xl">{HEADLINE[step]}</h1>
        {!atHome && order.etaMin && <p className="mt-2 text-lg font-bold text-muted">About {order.etaMin} min away (demo speed: much faster)</p>}
      </div>

      <div className="relative mt-2 h-44 overflow-hidden bg-lav/60">
        <div className="absolute inset-x-0 bottom-0 h-9 border-t-[3px] border-ink bg-ink">
          <div className="absolute inset-x-0 top-3.5 h-1 opacity-80" style={{ background: 'repeating-linear-gradient(to right,#FFD43B 0 36px,transparent 36px 72px)' }} />
        </div>
        <Shop className="absolute bottom-7 left-3 h-24 w-24 md:left-8" />
        <Hostel className="absolute bottom-7 right-3 h-24 w-24 md:right-8" />
        <div className="absolute bottom-3 w-32 md:w-40" style={{ left: moving || atHome ? 'calc(100% - 18.5rem)' : '6.5rem', transition: 'left 3.6s cubic-bezier(0.45, 0, 0.55, 1)' }}>
          <Rider parked={!moving} className="w-full" />
        </div>
      </div>

      <ol className="grid grid-cols-4 border-t-[2.5px] border-ink" aria-label="Order progress">
        {STEPS.map((s, i) => {
          const done = i <= step;
          return (
            <li key={s.label} className={`flex flex-col items-center gap-1 px-1 py-3 text-center font-display text-[0.8rem] font-bold transition-colors md:text-base ${done ? 'bg-yellow' : 'bg-white text-muted'} ${i > 0 ? 'border-l-[2.5px] border-ink' : ''}`} aria-current={i === step ? 'step' : undefined}>
              <s.icon size={22} strokeWidth={2.6} aria-hidden="true" />
              {s.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Totals({ rows, label, total }) {
  return (
    <>
      <dl className="mt-3 grid gap-1.5 font-bold">
        {rows.map((r) => <div key={r.label} className="flex justify-between"><dt className="text-muted">{r.label}</dt><dd className="tabular">{r.value}</dd></div>)}
      </dl>
      <div className="mt-3 flex items-end justify-between border-t-[2.5px] border-dashed border-ink pt-3">
        <span className="font-display text-xl font-extrabold">{label}</span>
        <span className="font-display text-4xl font-extrabold leading-none tabular">{total}</span>
      </div>
    </>
  );
}

export default function Confirmation() {
  usePageTitle('Order confirmed');
  const { id } = useParams();
  const { state } = useStore();
  const order = state.orders.find((o) => o.id === id);

  if (!order) {
    return (
      <Section className="py-14">
        <EmptyState art={<Tiffin mood="sad" />} title="We can't find that order">
          <p className="w-full text-base font-semibold text-muted">Demo orders live on the device that placed them.</p>
          <Button to="/meals" icon={Utensils}>Find meals</Button>
        </EmptyState>
      </Section>
    );
  }

  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        {order.kind !== 'tiffin' ? (
          <Tracker order={order} />
        ) : (
          <div className="card relative overflow-hidden bg-yellow p-6 md:p-8">
            <Confetti />
            <div className="relative flex items-center gap-5">
              <Tiffin mood="happy" className="w-28 shrink-0" />
              <div>
                <h1 className="pop text-4xl md:text-6xl">Tiffin booked!</h1>
                <p className="mt-2 text-lg font-bold">{order.subscription.providerName}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card mb-6 mt-8 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-xl font-extrabold tabular">{order.id}</p>
            <div className="flex items-center gap-2">
              <Badge tone="warn">Demo order</Badge>
              <span className="text-sm font-bold text-muted">{fmtDateTime(order.placedAt)}</span>
            </div>
          </div>

          {order.kind === 'meal' && (
            <>
              <ul className="mt-4 divide-y-2 divide-ink/10">
                {order.lines.map((l) => (
                  <li key={`${l.kind}${l.refId}`} className="flex justify-between gap-3 py-2 font-bold"><span><span className="mr-2 inline-grid h-7 min-w-7 place-items-center rounded-full border-2 border-ink bg-lav px-1 text-sm tabular">{l.qty}</span>{l.name}</span><span className="tabular">{inr(l.lineTotal)}</span></li>
                ))}
              </ul>
              <Totals rows={[{ label: 'Food', value: inr(order.subtotal) }, { label: 'Delivery', value: order.deliveryFee === 0 ? 'Free' : inr(order.deliveryFee) }, { label: `Paid by ${order.payment.method.toUpperCase()}`, value: 'demo' }]} label="Total" total={inr(order.total)} />
            </>
          )}

          {order.kind === 'split' && (
            <>
              <p className="mt-3 font-display text-2xl font-extrabold">{order.groupName} <span className="text-base font-bold text-muted">from {order.restaurant.name}</span></p>
              <ul className="mt-3 grid gap-3">
                {order.bills.map((b) => (
                  <li key={b.name} className="flex items-center gap-3">
                    <Avatar name={b.name} ring={b.paymentStatus === 'paid' ? 'paid' : 'covered'} />
                    <span className="flex-1 font-bold">{b.name}</span>
                    <Badge tone={b.paymentStatus === 'paid' ? 'ok' : 'lav'}>{b.paymentStatus === 'paid' ? 'Paid' : 'Host covers'}</Badge>
                    <span className="w-20 text-right font-display text-xl font-extrabold tabular">{inr(b.total)}</span>
                  </li>
                ))}
              </ul>
              <Totals rows={[{ label: 'Food', value: inr(order.subtotal) }, { label: 'Delivery', value: order.deliveryFee === 0 ? 'Free' : inr(order.deliveryFee) }]} label="Group total" total={inr(order.total)} />
              {order.ledger.length > 0 && (
                <div className="panel mt-4 p-4 text-sm font-bold">
                  <p className="mb-1 flex items-center gap-2 font-display text-base font-extrabold"><Users size={18} strokeWidth={2.7} aria-hidden="true" />Settle up later</p>
                  <ul>{order.ledger.map((l) => <li key={l.from}>{l.note}</li>)}</ul>
                </div>
              )}
            </>
          )}

          {order.kind === 'tiffin' && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-3 font-display text-xl font-extrabold">
                <span className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-lav px-4 py-1.5"><CalendarDays size={20} strokeWidth={2.7} aria-hidden="true" />{fmtDate(order.subscription.startDate)}</span>
                <ArrowRight size={22} strokeWidth={3} aria-hidden="true" />
                <span className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-lav px-4 py-1.5"><CalendarDays size={20} strokeWidth={2.7} aria-hidden="true" />{fmtDate(order.subscription.endDate)}</span>
              </div>
              <p className="mt-4 flex items-center gap-2 font-bold"><CookingPot size={20} strokeWidth={2.7} aria-hidden="true" />{order.subscription.planLabel}, {order.subscription.meals} meals</p>
              <Totals rows={[{ label: `Paid by ${order.payment.method.toUpperCase()}`, value: 'demo' }]} label="Total" total={inr(order.total)} />
            </>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button to="/meals" icon={Utensils}>Order again</Button>
          <Button to="/tiffin" variant="light" icon={CookingPot}>Tiffin plans</Button>
          <Button to="/split" variant="light" icon={Users}>Split with friends</Button>
        </div>
      </div>
    </Section>
  );
}
