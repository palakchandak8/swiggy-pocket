import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBills, applyMemberAction, confirmGroupOrder, splitPaise } from '../backend/src/services/splitCalc.js';

const members = () => [
  { id: 'a', name: 'Asha', paymentStatus: 'pending' },
  { id: 'b', name: 'Bhavya', paymentStatus: 'pending' },
  { id: 'c', name: 'Chirag', paymentStatus: 'pending' },
];

// Thali Ghar (r4): min order 99, delivery 25, free above 249.
const group = (extra = {}) => ({
  id: 'g1',
  name: 'Study group',
  restaurantId: 'r4',
  hostId: 'a',
  members: members(),
  items: [
    { id: 'i1', memberId: 'a', itemId: 'm401', qty: 1 }, // Mini Thali 99
    { id: 'i2', memberId: 'b', itemId: 'm403', qty: 1 }, // Dal Rice 69
    { id: 'i3', memberId: 'c', itemId: 'm403', qty: 1 }, // Dal Rice 69
  ],
  ...extra,
});

const sumBills = (r) => Math.round(r.bills.reduce((a, b) => a + b.total * 100, 0));

test('splitPaise always sums exactly', () => {
  for (let amount = 0; amount < 500; amount += 7) {
    for (let n = 1; n <= 7; n += 1) {
      const parts = splitPaise(amount, n);
      assert.equal(parts.reduce((a, b) => a + b, 0), amount);
      assert.ok(Math.max(...parts) - Math.min(...parts) <= 1);
    }
  }
});

test('individual bills add up to the order total and the fee is shared', () => {
  const r = calculateBills(group());
  assert.equal(r.ok, true);
  assert.equal(r.subtotal, 237);
  assert.equal(r.deliveryFee, 25); // below the 249 free delivery threshold
  assert.equal(r.grandTotal, 262);
  assert.equal(sumBills(r), 26200);
  // 25 rupees split three ways is 8.33, 8.33, 8.34 (paise handled exactly).
  const fees = r.bills.map((b) => Math.round(b.deliveryShare * 100));
  assert.equal(fees.reduce((a, b) => a + b, 0), 2500);
  assert.ok(r.bills.every((b) => b.total === b.itemsTotal + b.deliveryShare || Math.abs(b.total - b.itemsTotal - b.deliveryShare) < 0.001));
  assert.equal(r.minOrderMet, true);
});

test('delivery becomes free when the group reaches the threshold', () => {
  const g = group();
  g.items.push({ id: 'i4', memberId: 'b', itemId: 'm402', qty: 1 }); // Full Thali 139, subtotal 376
  const r = calculateBills(g);
  assert.equal(r.deliveryFee, 0);
  assert.equal(r.grandTotal, 376);
});

test('shared items are split among the sharers with exact paise', () => {
  const g = group({ items: [{ id: 'i1', memberId: 'a', itemId: 'm201', qty: 1, sharedWith: ['a', 'b', 'c'] }] });
  g.restaurantId = 'r2'; // Dum and Co: veg biryani 110, min order 149
  const r = calculateBills(g);
  assert.equal(r.ok, true);
  assert.equal(r.minOrderMet, false);
  assert.equal(r.shortBy, 39);
  const items = r.bills.map((b) => Math.round(b.itemsTotal * 100));
  assert.deepEqual(items, [3667, 3667, 3666]);
});

test('minimum order shortfall is reported', () => {
  const g = group({ items: [{ id: 'i1', memberId: 'a', itemId: 'm403', qty: 1 }] });
  const r = calculateBills(g);
  assert.equal(r.minOrderMet, false);
  assert.equal(r.shortBy, 30);
});

test('server prices come from menu data, client cannot inject prices', () => {
  const g = group();
  g.items[0].price = 1; // ignored
  const r = calculateBills(g);
  assert.equal(r.subtotal, 237);
});

test('validation catches bad groups', () => {
  assert.equal(calculateBills(group({ restaurantId: 'nope' })).ok, false);
  assert.equal(calculateBills(group({ hostId: 'zzz' })).ok, false);
  assert.equal(calculateBills(group({ items: [{ id: 'x', memberId: 'a', itemId: 'm201', qty: 1 }] })).ok, false); // wrong restaurant
  assert.equal(calculateBills(group({ items: [{ id: 'x', memberId: 'a', itemId: 'm404', qty: 1 }] })).ok, false); // unavailable
  assert.equal(calculateBills(group({ items: [{ id: 'x', memberId: 'q', itemId: 'm401', qty: 1 }] })).ok, false);
  assert.equal(calculateBills(group({ items: [{ id: 'x', memberId: 'a', itemId: 'm401', qty: 0 }] })).ok, false);
});

test('order cannot be confirmed while someone has not paid', () => {
  const r = confirmGroupOrder(group());
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.field === 'payments'));
});

test('unpaid handling: remind, cover, remove, then confirm', () => {
  let g = group();
  // Host and Bhavya pay.
  g = applyMemberAction(g, 'a', 'markPaid').group;
  g = applyMemberAction(g, 'b', 'markPaid').group;

  // Chirag has not paid: reminders are limited.
  for (let i = 0; i < 3; i += 1) g = applyMemberAction(g, 'c', 'remind').group;
  const tooMany = applyMemberAction(g, 'c', 'remind');
  assert.equal(tooMany.ok, false);

  // Host cannot remove or cover themselves.
  assert.equal(applyMemberAction(g, 'a', 'cover').ok, false);
  assert.equal(applyMemberAction(g, 'a', 'remove').ok, false);

  // Option 1: host covers Chirag's share. Order can then be confirmed and a ledger entry is created.
  const covered = applyMemberAction(g, 'c', 'cover').group;
  const placed = confirmGroupOrder(covered);
  assert.equal(placed.ok, true);
  assert.equal(placed.order.simulated, true);
  assert.equal(placed.order.ledger.length, 1);
  assert.equal(placed.order.ledger[0].from, 'Chirag');
  assert.equal(placed.order.ledger[0].to, 'Asha');
  assert.equal(placed.order.total, 262);

  // Option 2: remove Chirag. Their items drop out and the totals are recalculated.
  const removed = applyMemberAction(g, 'c', 'remove');
  assert.equal(removed.ok, true);
  assert.equal(removed.bills.bills.length, 2);
  assert.equal(removed.bills.subtotal, 168);
  assert.equal(removed.bills.deliveryFee, 25);
  assert.equal(removed.bills.grandTotal, 193);
  const placed2 = confirmGroupOrder(removed.group);
  assert.equal(placed2.ok, true);
  assert.equal(placed2.order.total, 193);
  assert.equal(placed2.order.ledger.length, 0);
});

test('removing a member can push the order below the minimum', () => {
  const g = group({ items: [{ id: 'i1', memberId: 'a', itemId: 'm403', qty: 1 }, { id: 'i2', memberId: 'b', itemId: 'm403', qty: 1 }] });
  const r = applyMemberAction(applyMemberAction(g, 'a', 'markPaid').group, 'b', 'remove');
  assert.equal(r.ok, true);
  assert.equal(r.bills.minOrderMet, false);
  const placed = confirmGroupOrder(r.group);
  assert.equal(placed.ok, false);
  assert.ok(placed.errors.some((e) => e.field === 'minOrder'));
});

test('members with no items do not need to pay', () => {
  const g = group({ items: [{ id: 'i1', memberId: 'a', itemId: 'm402', qty: 1 }] }); // 139, min order met
  const paid = applyMemberAction(g, 'a', 'markPaid').group;
  const r = confirmGroupOrder(paid);
  assert.equal(r.ok, true);
});
