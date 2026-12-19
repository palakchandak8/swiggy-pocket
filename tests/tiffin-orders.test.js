import test from 'node:test';
import assert from 'node:assert/strict';
import { subscribe, subscriptionAction, planEndDate, shiftServiceDays, serviceDaysBetween, isValidISODate, listProviders } from '../backend/src/services/tiffin.js';
import { priceCart, placeOrder, bundlePrice } from '../backend/src/services/orders.js';
import { bundles, tiffinProviders } from '../backend/src/data.js';

// Fixed clock: Monday 2026-12-14, 10:00 IST.
const NOW = Date.parse('2026-12-14T04:30:00Z');
const base = { providerId: 'tf1', planId: 'weekly-lunch', startDate: '2026-12-14', payment: 'upi' };

test('date helpers skip Sundays', () => {
  assert.equal(isValidISODate('2026-12-14'), true);
  assert.equal(isValidISODate('2026-02-30'), false);
  assert.equal(isValidISODate('14-12-2026'), false);
  assert.equal(planEndDate('2026-12-14', 6), '2026-12-19'); // Mon to Sat
  assert.equal(planEndDate('2026-12-14', 26), '2027-01-12'); // 4 full weeks (24 days) plus Mon 11 and Tue 12 Jan
  assert.equal(shiftServiceDays('2026-12-19', 2), '2026-12-22'); // Sat + 2 service days = Tue
  assert.equal(serviceDaysBetween('2026-12-18', '2026-12-22'), 3); // Fri, Sat, Mon
});

test('plan prices are consistent with provider per-meal prices', () => {
  for (const p of tiffinProviders) {
    const weekly = p.plans.find((x) => x.id === 'weekly-lunch');
    assert.equal(weekly.price, p.perMeal * 6);
    const monthly = p.plans.find((x) => x.id === 'monthly-lunch');
    assert.ok(monthly.price / monthly.meals < weekly.price / weekly.meals);
  }
});

test('subscription checkout succeeds and is clearly simulated', () => {
  const r = subscribe(base, { now: NOW, rand: () => 0.5 });
  assert.equal(r.ok, true);
  const s = r.subscription;
  assert.equal(s.simulated, true);
  assert.equal(s.payment.status, 'simulated_success');
  assert.equal(s.status, 'active');
  assert.equal(s.price, 360);
  assert.equal(s.endDate, '2026-12-19');
  assert.match(s.id, /^SUB-/);
});

test('future start is scheduled; Sunday start moves to Monday', () => {
  const r = subscribe({ ...base, startDate: '2026-12-20' }, { now: NOW });
  assert.equal(r.subscription.startDate, '2026-12-21');
  assert.equal(r.subscription.status, 'scheduled');
});

test('subscription validation and simulated failure', () => {
  assert.equal(subscribe({ ...base, providerId: 'x' }, { now: NOW }).ok, false);
  assert.equal(subscribe({ ...base, planId: 'x' }, { now: NOW }).ok, false);
  assert.equal(subscribe({ ...base, startDate: '2026-12-01' }, { now: NOW }).ok, false);
  assert.equal(subscribe({ ...base, startDate: '2027-03-01' }, { now: NOW }).ok, false);
  assert.equal(subscribe({ ...base, startDate: 'tomorrow' }, { now: NOW }).ok, false);
  assert.equal(subscribe({ ...base, payment: 'bitcoin' }, { now: NOW }).ok, false);
  const failed = subscribe({ ...base, simulateFailure: true }, { now: NOW });
  assert.equal(failed.ok, false);
  assert.equal(failed.status, 402);
});

test('pause extends the end date, respects the allowance, resume refunds unused days', () => {
  const sub = subscribe(base, { now: NOW }).subscription; // Mon 14 to Sat 19, allowance 2
  const paused = subscriptionAction(sub, 'pause', { days: 2 }, '2026-12-14');
  assert.equal(paused.ok, true);
  assert.equal(paused.subscription.status, 'paused');
  assert.equal(paused.subscription.pauseDaysUsed, 2);
  assert.equal(paused.subscription.endDate, '2026-12-22'); // Sat 19 + 2 service days (Mon 21, Tue 22)

  // Cannot exceed the allowance.
  const again = subscriptionAction(paused.subscription, 'pause', { days: 1 }, '2026-12-14');
  assert.equal(again.ok, false);

  // Resume the same day: nothing was missed, so the original end date returns.
  const resumed = subscriptionAction(paused.subscription, 'resume', {}, '2026-12-14');
  assert.equal(resumed.ok, true);
  assert.equal(resumed.subscription.status, 'active');
  assert.equal(resumed.subscription.pauseDaysUsed, 0);
  assert.equal(resumed.subscription.endDate, '2026-12-19');

  // Resume after one missed day keeps one day of extension.
  const resumed2 = subscriptionAction(paused.subscription, 'resume', {}, '2026-12-15');
  assert.equal(resumed2.subscription.pauseDaysUsed, 1);
  assert.equal(resumed2.subscription.endDate, '2026-12-21'); // Sat 19 + 1 service day skips Sunday
});

test('pause rules: invalid days, wrong status, cancel', () => {
  const sub = subscribe(base, { now: NOW }).subscription;
  assert.equal(subscriptionAction(sub, 'pause', { days: 0 }, '2026-12-14').ok, false);
  assert.equal(subscriptionAction(sub, 'pause', { days: 3 }, '2026-12-14').ok, false);
  assert.equal(subscriptionAction(sub, 'resume', {}, '2026-12-14').ok, false);
  assert.equal(subscriptionAction(null, 'pause', { days: 1 }).ok, false);
  const cancelled = subscriptionAction(sub, 'cancel', {}, '2026-12-14');
  assert.equal(cancelled.subscription.status, 'cancelled');
  assert.equal(subscriptionAction(cancelled.subscription, 'pause', { days: 1 }, '2026-12-14').ok, false);
  assert.equal(subscriptionAction(sub, 'explode', {}, '2026-12-14').ok, false);
});

test('provider filtering', () => {
  assert.ok(listProviders({ diet: 'veg' }).every((p) => p.diet === 'veg'));
  assert.ok(listProviders({ maxPerMeal: 60 }).every((p) => p.perMeal <= 60));
  assert.equal(listProviders({ diet: 'nonveg' }).length, 1);
});

test('cart pricing groups delivery fees per restaurant and ignores client prices', () => {
  const cart = [
    { kind: 'meal', itemId: 'm501', qty: 2, price: 1 }, // Chaat Corner 50 x 2 = 100
    { kind: 'meal', itemId: 'm503', qty: 1 }, // Chaat Corner 40, subtotal 140, fee 15 (free above 149)
    { kind: 'meal', itemId: 'm401', qty: 1 }, // Thali Ghar 99, fee 25
  ];
  const p = priceCart(cart);
  assert.equal(p.ok, true);
  assert.equal(p.subtotal, 239);
  assert.equal(p.deliveryFee, 40);
  assert.equal(p.total, 279);
});

test('free delivery applies above the restaurant threshold', () => {
  const p = priceCart([{ kind: 'meal', itemId: 'm501', qty: 3 }]); // 150 at Chaat Corner, free above 149
  assert.equal(p.deliveryFee, 0);
  assert.equal(p.total, 150);
});

test('StudyFuel bundle pricing equals sum of items', () => {
  for (const b of bundles) {
    const p = priceCart([{ kind: 'study', bundleId: b.id, qty: 1 }]);
    assert.equal(p.ok, true);
    assert.equal(p.subtotal, bundlePrice(b));
  }
});

test('cart validation', () => {
  assert.equal(priceCart([]).ok, false);
  assert.equal(priceCart(null).ok, false);
  assert.equal(priceCart([{ kind: 'meal', itemId: 'zzz', qty: 1 }]).ok, false);
  assert.equal(priceCart([{ kind: 'meal', itemId: 'm404', qty: 1 }]).ok, false); // unavailable
  assert.equal(priceCart([{ kind: 'meal', itemId: 'm501', qty: 0 }]).ok, false);
  assert.equal(priceCart([{ kind: 'meal', itemId: 'm501', qty: 11 }]).ok, false);
  assert.equal(priceCart([{ kind: 'gift', itemId: 'm501', qty: 1 }]).ok, false);
});

test('order placement is simulated; failure keeps the cart usable', () => {
  const cart = [{ kind: 'meal', itemId: 'm401', qty: 1 }];
  const ok = placeOrder({ cart, payment: 'upi' }, { now: NOW });
  assert.equal(ok.ok, true);
  assert.equal(ok.order.simulated, true);
  assert.equal(ok.order.payment.status, 'simulated_success');
  assert.equal(ok.order.total, 124);
  assert.equal(placeOrder({ cart, payment: 'crypto' }).ok, false);
  const failed = placeOrder({ cart, payment: 'card', simulateFailure: true });
  assert.equal(failed.ok, false);
  assert.equal(failed.status, 402);
});
