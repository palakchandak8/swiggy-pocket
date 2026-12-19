// End to end journeys over real HTTP against the Express app (the same app Vercel runs).
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../backend/src/app.js';

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, body: await r.json() }));
const get = (path) => fetch(base + path).then(async (r) => ({ status: r.status, body: await r.json() }));

test('health and disclosure', async () => {
  const r = await get('/api/health');
  assert.equal(r.status, 200);
  assert.match(r.body.disclosure, /mock data/i);
});

test('journey 1: budget slider to meal recommendation to cart to simulated order', async () => {
  const rec = await post('/api/meals/recommend', { budget: 120, diet: 'veg', mealType: 'lunch', hunger: 'heavy' });
  assert.equal(rec.status, 200);
  assert.ok(rec.body.recommendations.length > 0);
  assert.ok(rec.body.recommendations.every((x) => x.total <= 120));
  assert.equal(rec.body.mock, true);

  const pick = rec.body.recommendations[0];
  const cart = [{ kind: 'meal', itemId: pick.itemId, qty: 1 }];
  const priced = await post('/api/cart/price', { cart });
  assert.equal(priced.body.total, pick.total);

  const order = await post('/api/orders/simulate', { cart, payment: 'upi' });
  assert.equal(order.status, 200);
  assert.equal(order.body.order.simulated, true);
  assert.equal(order.body.order.total, pick.total);
});

test('journey 1b: natural language search', async () => {
  const rec = await post('/api/meals/recommend', { budget: 300, query: 'veg lunch under 120, quick' });
  assert.equal(rec.body.params.budget, 120);
  assert.equal(rec.body.params.diet, 'veg');
  assert.ok(rec.body.recommendations.every((x) => x.total <= 120 && x.veg && x.etaMin <= 30));
});

test('journey 2: tiffin subscribe, pause, resume', async () => {
  const list = await get('/api/tiffin?diet=veg');
  assert.ok(list.body.providers.length >= 3);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const sub = await post('/api/tiffin/subscribe', { providerId: 'tf5', planId: 'monthly-both', startDate: today, payment: 'card' });
  assert.equal(sub.status, 200);
  assert.equal(sub.body.subscription.simulated, true);
  const paused = await post('/api/tiffin/subscription/action', { subscription: sub.body.subscription, action: 'pause', days: 2 });
  assert.equal(paused.body.subscription.status, 'paused');
  const resumed = await post('/api/tiffin/subscription/action', { subscription: paused.body.subscription, action: 'resume' });
  assert.equal(resumed.body.subscription.status, 'active');
});

test('journey 3: SplitBite with an unpaid friend', async () => {
  let group = {
    id: 'g', name: 'Lab group', restaurantId: 'r1', hostId: 'h',
    members: [{ id: 'h', name: 'Host', paymentStatus: 'pending' }, { id: 'f', name: 'Friend', paymentStatus: 'pending' }],
    items: [{ id: '1', memberId: 'h', itemId: 'm101', qty: 1 }, { id: '2', memberId: 'f', itemId: 'm103', qty: 1 }],
  };
  const calc = await post('/api/split/calculate', { group });
  assert.equal(calc.body.subtotal, 160);
  assert.equal(calc.body.deliveryFee, 25);

  const blocked = await post('/api/split/confirm', { group });
  assert.equal(blocked.status, 400);

  group = (await post('/api/split/member-action', { group, memberId: 'h', action: 'markPaid' })).body.group;
  group = (await post('/api/split/member-action', { group, memberId: 'f', action: 'cover' })).body.group;
  const done = await post('/api/split/confirm', { group });
  assert.equal(done.status, 200);
  assert.equal(done.body.order.total, 185);
  assert.equal(done.body.order.ledger.length, 1);
  assert.equal(done.body.order.simulated, true);
});

test('journey 4: StudyFuel bundles and analytics', async () => {
  const b = await get('/api/study/bundles?occasion=exam');
  assert.ok(b.body.bundles.length >= 2);
  assert.ok(b.body.bundles.every((x) => x.occasion === 'exam' && x.price > 0));
  const a = await get('/api/analytics');
  assert.match(a.body.label, /Illustrative/);
});

test('error handling: validation, unknown routes, bad JSON, simulated payment failure', async () => {
  const bad = await post('/api/meals/recommend', { budget: 3 });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.errors[0].field, 'budget');

  const unknown = await get('/api/nope');
  assert.equal(unknown.status, 404);

  const raw = await fetch(base + '/api/meals/recommend', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{oops' });
  assert.equal(raw.status, 400);

  const fail = await post('/api/orders/simulate', { cart: [{ kind: 'meal', itemId: 'm401', qty: 1 }], payment: 'card', simulateFailure: true });
  assert.equal(fail.status, 402);

  const empty = await post('/api/orders/simulate', { cart: [], payment: 'upi' });
  assert.equal(empty.status, 400);
});
