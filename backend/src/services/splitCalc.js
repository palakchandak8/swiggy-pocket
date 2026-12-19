// SplitBite bill calculation and unpaid participant handling.
// All money is handled in paise (integers) so the individual bills always add up exactly.
// Prices are always read from the menu data, never trusted from the client.

import { restaurantById, itemById, deliveryFeeFor, makeId } from '../data.js';

const toPaise = (rupees) => Math.round(rupees * 100);
const toRupees = (paise) => paise / 100;

// Split an amount across n people so the parts sum exactly. The first people get any extra paise.
export function splitPaise(amount, n) {
  if (n <= 0) return [];
  const base = Math.floor(amount / n);
  const extra = amount - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}

export const PAYMENT_STATUSES = ['pending', 'paid', 'covered', 'removed'];
export const MAX_REMINDERS = 3;

export function validateGroup(group) {
  const errors = [];
  if (!group || typeof group !== 'object') return [{ field: 'group', message: 'Group is required.' }];
  if (!restaurantById[group.restaurantId]) errors.push({ field: 'restaurantId', message: 'Pick a restaurant for the group order.' });
  if (!Array.isArray(group.members) || group.members.length < 1 || group.members.length > 12) {
    errors.push({ field: 'members', message: 'A group needs 1 to 12 members.' });
    return errors;
  }
  const ids = new Set();
  for (const m of group.members) {
    if (!m || typeof m.id !== 'string' || typeof m.name !== 'string' || !m.name.trim()) {
      errors.push({ field: 'members', message: 'Every member needs an id and a name.' });
      continue;
    }
    if (ids.has(m.id)) errors.push({ field: 'members', message: `Duplicate member id ${m.id}.` });
    ids.add(m.id);
    if (!PAYMENT_STATUSES.includes(m.paymentStatus || 'pending')) errors.push({ field: 'members', message: `Unknown payment status for ${m.name}.` });
  }
  if (!ids.has(group.hostId)) errors.push({ field: 'hostId', message: 'The host must be a member of the group.' });
  const items = Array.isArray(group.items) ? group.items : [];
  for (const it of items) {
    if (!itemById[it.itemId]) errors.push({ field: 'items', message: `Unknown menu item ${it.itemId}.` });
    else if (itemById[it.itemId].restaurantId !== group.restaurantId) errors.push({ field: 'items', message: `${itemById[it.itemId].name} is not from the group restaurant.` });
    else if (!itemById[it.itemId].available) errors.push({ field: 'items', message: `${itemById[it.itemId].name} is not available today.` });
    if (!ids.has(it.memberId)) errors.push({ field: 'items', message: 'An item belongs to someone who is not in the group.' });
    if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 10) errors.push({ field: 'items', message: 'Item quantity must be 1 to 10.' });
    if (it.sharedWith !== undefined && (!Array.isArray(it.sharedWith) || it.sharedWith.some((id) => !ids.has(id)))) {
      errors.push({ field: 'items', message: 'sharedWith must list members of the group.' });
    }
  }
  return errors;
}

export function calculateBills(group) {
  const errors = validateGroup(group);
  if (errors.length) return { ok: false, errors };

  const restaurant = restaurantById[group.restaurantId];
  const active = group.members.filter((m) => (m.paymentStatus || 'pending') !== 'removed');
  const activeIds = new Set(active.map((m) => m.id));
  const items = (group.items || []).filter((it) => activeIds.has(it.memberId));

  const itemsPaise = Object.fromEntries(active.map((m) => [m.id, 0]));
  const lines = Object.fromEntries(active.map((m) => [m.id, []]));
  let subtotalPaise = 0;

  for (const it of items) {
    const menu = itemById[it.itemId];
    const costPaise = toPaise(menu.price) * it.qty;
    subtotalPaise += costPaise;
    const sharers = (it.sharedWith && it.sharedWith.length ? it.sharedWith : [it.memberId]).filter((id) => activeIds.has(id));
    const order = active.filter((m) => sharers.includes(m.id)).map((m) => m.id);
    const parts = splitPaise(costPaise, order.length || 1);
    (order.length ? order : [it.memberId]).forEach((id, i) => {
      itemsPaise[id] += parts[i];
      lines[id].push({ itemId: menu.id, name: menu.name, qty: it.qty, shared: order.length > 1, amount: toRupees(parts[i]) });
    });
  }

  const subtotal = toRupees(subtotalPaise);
  const deliveryFee = subtotalPaise > 0 ? deliveryFeeFor(restaurant, subtotal) : 0;
  const feePaise = toPaise(deliveryFee);
  const payers = active.filter((m) => itemsPaise[m.id] > 0);
  const feeParts = splitPaise(feePaise, payers.length);
  const feeShare = Object.fromEntries(payers.map((m, i) => [m.id, feeParts[i]]));

  const bills = active.map((m) => {
    const itemsTotal = itemsPaise[m.id];
    const fee = feeShare[m.id] || 0;
    const total = itemsTotal + fee;
    const status = m.paymentStatus || 'pending';
    return {
      memberId: m.id,
      name: m.name,
      isHost: m.id === group.hostId,
      lines: lines[m.id],
      itemsTotal: toRupees(itemsTotal),
      deliveryShare: toRupees(fee),
      total: toRupees(total),
      owes: total > 0,
      paymentStatus: status,
      reminders: m.reminders || 0,
    };
  });

  const grand = toRupees(subtotalPaise + feePaise);
  const sum = (status) => bills.filter((b) => b.paymentStatus === status && b.owes).reduce((a, b) => a + toPaise(b.total), 0);
  const shortBy = Math.max(0, restaurant.minOrder - subtotal);

  return {
    ok: true,
    restaurant: { id: restaurant.id, name: restaurant.name, minOrder: restaurant.minOrder, freeDeliveryAbove: restaurant.freeDeliveryAbove },
    bills,
    subtotal,
    deliveryFee,
    grandTotal: grand,
    minOrderMet: shortBy === 0,
    shortBy,
    collected: toRupees(sum('paid')),
    coveredByHost: toRupees(sum('covered')),
    pending: toRupees(sum('pending')),
    allSettled: bills.filter((b) => b.owes).every((b) => b.paymentStatus === 'paid' || b.paymentStatus === 'covered'),
    hasItems: subtotalPaise > 0,
  };
}

// Unpaid participant handling. Returns a new group and fresh bills.
export function applyMemberAction(group, memberId, action) {
  const errors = validateGroup(group);
  if (errors.length) return { ok: false, errors };
  const member = group.members.find((m) => m.id === memberId);
  if (!member) return { ok: false, errors: [{ field: 'memberId', message: 'That person is not in this group.' }] };
  if (!['markPaid', 'remind', 'cover', 'remove'].includes(action)) {
    return { ok: false, errors: [{ field: 'action', message: 'Action must be markPaid, remind, cover or remove.' }] };
  }
  const status = member.paymentStatus || 'pending';
  if (status === 'removed') return { ok: false, errors: [{ field: 'memberId', message: `${member.name} has already been removed.` }] };
  const isHost = memberId === group.hostId;
  if (isHost && (action === 'cover' || action === 'remove' || action === 'remind')) {
    return { ok: false, errors: [{ field: 'action', message: 'The host cannot remind, cover or remove themselves. The host pays their own share.' }] };
  }
  if (status !== 'pending' && action !== 'markPaid') {
    return { ok: false, errors: [{ field: 'action', message: `${member.name} is already ${status}.` }] };
  }
  if (action === 'remind' && (member.reminders || 0) >= MAX_REMINDERS) {
    return { ok: false, errors: [{ field: 'action', message: `Reminder limit of ${MAX_REMINDERS} reached for ${member.name}. Cover their share or remove them.` }] };
  }

  const next = JSON.parse(JSON.stringify(group));
  const target = next.members.find((m) => m.id === memberId);
  if (action === 'markPaid') target.paymentStatus = 'paid';
  if (action === 'remind') target.reminders = (target.reminders || 0) + 1;
  if (action === 'cover') target.paymentStatus = 'covered';
  if (action === 'remove') {
    target.paymentStatus = 'removed';
    next.items = (next.items || []).filter((it) => it.memberId !== memberId);
    // Items shared with the removed person fall back to the remaining sharers.
    next.items.forEach((it) => {
      if (it.sharedWith) it.sharedWith = it.sharedWith.filter((id) => id !== memberId);
    });
  }
  return { ok: true, group: next, bills: calculateBills(next) };
}

// Final order placement. Simulated: no real payment or restaurant order happens.
export function confirmGroupOrder(group, { now = Date.now(), rand = Math.random } = {}) {
  const bills = calculateBills(group);
  if (!bills.ok) return bills;
  const errors = [];
  if (!bills.hasItems) errors.push({ field: 'items', message: 'Add at least one item before placing the order.' });
  if (bills.hasItems && !bills.minOrderMet) {
    errors.push({ field: 'minOrder', message: `${bills.restaurant.name} needs ₹${bills.restaurant.minOrder} of food. Add ₹${bills.shortBy} more.` });
  }
  const unresolved = bills.bills.filter((b) => b.owes && b.paymentStatus === 'pending');
  if (unresolved.length) {
    errors.push({
      field: 'payments',
      message: `Waiting on payment from ${unresolved.map((b) => b.name).join(', ')}. Send a reminder, cover their share or remove them.`,
    });
  }
  if (errors.length) return { ok: false, errors };

  const host = group.members.find((m) => m.id === group.hostId);
  const ledger = bills.bills
    .filter((b) => b.paymentStatus === 'covered')
    .map((b) => ({ from: b.name, to: host.name, amount: b.total, note: `${b.name} owes ${host.name} ₹${b.total}. Settle outside the app.` }));

  const restaurant = restaurantById[group.restaurantId];
  return {
    ok: true,
    order: {
      id: makeId('SPL', now, rand),
      kind: 'split',
      groupName: group.name || 'Group order',
      restaurant: { id: restaurant.id, name: restaurant.name },
      bills: bills.bills.map((b) => ({ name: b.name, total: b.total, paymentStatus: b.paymentStatus, itemsTotal: b.itemsTotal, deliveryShare: b.deliveryShare })),
      subtotal: bills.subtotal,
      deliveryFee: bills.deliveryFee,
      total: bills.grandTotal,
      ledger,
      etaMin: restaurant.etaMin,
      placedAt: new Date(now).toISOString(),
      simulated: true,
      payment: { status: 'simulated_success', note: 'No real money moved. This is a prototype.' },
    },
  };
}
