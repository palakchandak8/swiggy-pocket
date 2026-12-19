import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Banknote, BookOpen, CreditCard, Smartphone, Trash2, Utensils } from 'lucide-react';
import { api, ApiError } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { usePageTitle, wait } from '../lib/hooks.js';
import { Badge, Button, Choice, EmptyState, ErrorList, RiderLoader, Section, Stepper, Toggle } from '../components/ui/index.jsx';
import { Tiffin } from '../components/art.jsx';
import { cartLineKey, useStore } from '../state/store.jsx';

export default function Cart() {
  usePageTitle('Cart');
  const { state, setQty, clearCart, addOrder } = useStore();
  const navigate = useNavigate();
  const [priced, setPriced] = useState(null);
  const [priceError, setPriceError] = useState(null);
  const [payment, setPayment] = useState('upi');
  const [fail, setFail] = useState(false);
  const [placeError, setPlaceError] = useState(null);
  const [busy, setBusy] = useState(false);
  const cart = state.cart;
  const budget = state.search ? state.search.input.budget : null;

  const apiCart = cart.map((l) => (l.kind === 'meal' ? { kind: 'meal', itemId: l.refId, qty: l.qty } : { kind: 'study', bundleId: l.refId, qty: l.qty }));

  useEffect(() => {
    if (cart.length === 0) {
      setPriced(null);
      setPriceError(null);
      return undefined;
    }
    let live = true;
    api('/api/cart/price', { method: 'POST', body: { cart: apiCart } })
      .then((d) => live && (setPriced(d), setPriceError(null)))
      .catch((e) => live && setPriceError(e));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(apiCart)]);

  async function place() {
    setPlaceError(null);
    setBusy(true);
    try {
      const [{ order }] = await Promise.all([api('/api/orders/simulate', { method: 'POST', body: { cart: apiCart, payment, simulateFailure: fail } }), wait(1100)]);
      addOrder(order);
      clearCart();
      navigate(`/confirmation/${order.id}`);
    } catch (err) {
      setPlaceError(err instanceof ApiError ? err : new ApiError([{ message: 'Something went wrong. Try again.' }], 0));
      setBusy(false);
    }
  }

  if (cart.length === 0) {
    return (
      <Section className="py-14">
        <EmptyState art={<Tiffin mood="sad" />} title="Your cart is empty">
          <Button to="/meals" icon={Utensils}>Find meals</Button>
          <Button to="/study" variant="light" icon={BookOpen}>Study bundles</Button>
        </EmptyState>
      </Section>
    );
  }

  const diff = budget && priced ? budget - priced.total : null;
  const fill = budget && priced ? Math.min(1, priced.total / budget) : 0;

  return (
    <Section>
      <h1 className="text-4xl md:text-6xl">Your cart</h1>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          {priceError && <ErrorList error={priceError} />}
          <ul className="divide-y-[2.5px] divide-ink/15">
            {(priced ? priced.lines : cart.map((l) => ({ kind: l.kind, refId: l.refId, name: l.refId, qty: l.qty, unitPrice: 0, lineTotal: 0 }))).map((l) => {
              const key = cartLineKey(l);
              return (
                <li key={key} className="flex flex-wrap items-center gap-4 py-4 first:pt-1">
                  <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-[2.5px] border-ink ${l.kind === 'study' ? 'bg-teal/60' : 'bg-lav'}`}>
                    {l.kind === 'study' ? <BookOpen size={26} strokeWidth={2.5} aria-hidden="true" /> : <Utensils size={26} strokeWidth={2.5} aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="font-display text-xl font-extrabold leading-tight">{l.name}</p>
                    <p className="text-sm font-bold text-muted">{inr(l.unitPrice)} each</p>
                  </div>
                  <Stepper value={l.qty} onChange={(q) => setQty(key, q)} label={`Quantity of ${l.name}`} />
                  <span className="ml-auto w-20 text-right font-display text-2xl font-extrabold tabular">{inr(l.lineTotal)}</span>
                </li>
              );
            })}
          </ul>
          <Button variant="ghost" size="sm" icon={Trash2} onClick={clearCart}>Clear cart</Button>
        </div>

        <div className="grid content-start gap-6">
          <div className="card p-5">
            {priced && (
              <>
                <dl className="grid gap-2 font-bold">
                  <div className="flex justify-between"><dt>Food</dt><dd className="tabular">{inr(priced.subtotal)}</dd></div>
                  {priced.fees.map((f) => (
                    <div key={f.restaurantId} className="flex justify-between">
                      <dt>Delivery<span className="block text-xs font-semibold text-muted">{f.restaurant}{f.amount > 0 ? `, free above ${inr(f.freeAbove)}` : ''}</span></dt>
                      <dd className="tabular">{f.amount === 0 ? 'Free' : inr(f.amount)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 flex items-end justify-between border-t-[2.5px] border-dashed border-ink pt-4">
                  <span className="font-display text-xl font-extrabold">You pay</span>
                  <span className="font-display text-5xl font-extrabold leading-none tabular">{inr(priced.total)}</span>
                </div>
                {diff !== null && (
                  <div className="mt-4">
                    <div className="meter" role="img" aria-label={`${Math.round(fill * 100)} percent of your ${inr(budget)} budget`}>
                      <span style={{ width: `${fill * 100}%`, background: diff < 0 ? '#ff8a8f' : undefined }} />
                    </div>
                    <p className="mt-1.5 text-sm font-bold">{diff < 0 ? `${inr(-diff)} over your ${inr(budget)} budget` : `${inr(diff)} left of your ${inr(budget)}`}</p>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="card p-5">
            <span className="field-label">Pay with</span>
            <Choice
              tile
              label="Payment method"
              value={payment}
              onChange={setPayment}
              options={[{ value: 'upi', label: 'UPI', icon: Smartphone }, { value: 'card', label: 'Card', icon: CreditCard }, { value: 'cash', label: 'Cash', icon: Banknote }]}
            />
            <div className="mt-4"><Toggle checked={fail} onChange={setFail} label="Demo: make payment fail" /></div>
            {placeError && <div className="mt-4"><ErrorList error={placeError} /></div>}
            <Button icon={ArrowRight} block className="mt-5 !min-h-16 !text-xl" onClick={place} disabled={busy || !priced}>
              {priced ? `Place order, ${inr(priced.total)}` : 'Place order'}
            </Button>
            <p className="mt-3 text-center"><Badge tone="warn">Demo: nothing is charged</Badge></p>
          </div>
        </div>
      </div>
      {busy && <RiderLoader label="Placing your order" />}
    </Section>
  );
}
