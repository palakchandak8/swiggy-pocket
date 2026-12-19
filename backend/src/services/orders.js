// Cart pricing and simulated order placement for meals and StudyFuel bundles.
// Prices are always recomputed from the menu data on the server.

import { restaurantById, itemById, bundleById, deliveryFeeFor, makeId } from '../data.js';
import { PAYMENT_METHODS } from '../middleware/validate.js';

export function bundleLines(bundle) {
  const counts = {};
  for (const id of bundle.itemIds) counts[id] = (counts[id] || 0) + 1;
  return Object.entries(counts).map(([itemId, qty]) => ({ item: itemById[itemId], qty }));
}

export function bundlePrice(bundle) {
  return bundleLines(bundle).reduce((sum, l) => sum + l.item.price * l.qty, 0);
}

export function priceCart(cart) {
  const errors = [];
  if (!Array.isArray(cart) || cart.length === 0) {
    return { ok: false, errors: [{ field: 'cart', message: 'Your cart is empty.' }] };
  }
  if (cart.length > 20) return { ok: false, errors: [{ field: 'cart', message: 'Too many lines in the cart.' }] };

  const lines = [];
  const subtotals = {}; // restaurantId -> food subtotal

  cart.forEach((line, index) => {
    const qty = line && line.qty;
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      errors.push({ field: `cart[${index}].qty`, message: 'Quantity must be a whole number from 1 to 10.' });
      return;
    }
    if (line.kind === 'meal') {
      const item = itemById[line.itemId];
      if (!item) return errors.push({ field: `cart[${index}].itemId`, message: 'That menu item no longer exists.' });
      if (!item.available) return errors.push({ field: `cart[${index}].itemId`, message: `${item.name} is not available today.` });
      lines.push({ kind: 'meal', refId: item.id, name: item.name, restaurantId: item.restaurantId, qty, unitPrice: item.price, lineTotal: item.price * qty });
      subtotals[item.restaurantId] = (subtotals[item.restaurantId] || 0) + item.price * qty;
    } else if (line.kind === 'study') {
      const bundle = bundleById[line.bundleId];
      if (!bundle) return errors.push({ field: `cart[${index}].bundleId`, message: 'That bundle no longer exists.' });
      const unavailable = bundleLines(bundle).find((l) => !l.item.available);
      if (unavailable) return errors.push({ field: `cart[${index}].bundleId`, message: `${bundle.name} is unavailable because ${unavailable.item.name} is sold out.` });
      const price = bundlePrice(bundle);
      lines.push({ kind: 'study', refId: bundle.id, name: bundle.name, restaurantId: bundle.restaurantId, qty, unitPrice: price, lineTotal: price * qty });
      subtotals[bundle.restaurantId] = (subtotals[bundle.restaurantId] || 0) + price * qty;
    } else {
      errors.push({ field: `cart[${index}].kind`, message: 'Unknown cart line type.' });
    }
  });
  if (errors.length) return { ok: false, errors };

  const fees = Object.entries(subtotals).map(([restaurantId, subtotal]) => {
    const r = restaurantById[restaurantId];
    return { restaurantId, restaurant: r.name, subtotal, amount: deliveryFeeFor(r, subtotal), freeAbove: r.freeDeliveryAbove };
  });
  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  const deliveryFee = fees.reduce((a, f) => a + f.amount, 0);
  return { ok: true, lines, fees, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

export function placeOrder({ cart, payment, simulateFailure } = {}, { now = Date.now(), rand = Math.random } = {}) {
  const priced = priceCart(cart);
  if (!priced.ok) return priced;
  if (!PAYMENT_METHODS.includes(payment)) {
    return { ok: false, errors: [{ field: 'payment', message: 'Choose a payment method.' }] };
  }
  if (simulateFailure) {
    return { ok: false, status: 402, errors: [{ field: 'payment', message: 'Simulated payment failure. Nothing was charged. Your cart is saved, so you can try again.' }] };
  }
  const eta = Math.max(...priced.fees.map((f) => restaurantById[f.restaurantId].etaMin));
  return {
    ok: true,
    order: {
      id: makeId('ORD', now, rand),
      kind: 'meal',
      lines: priced.lines,
      fees: priced.fees,
      subtotal: priced.subtotal,
      deliveryFee: priced.deliveryFee,
      total: priced.total,
      payment: { method: payment, status: 'simulated_success', note: 'No real money moved. This is a prototype.' },
      etaMin: eta,
      placedAt: new Date(now).toISOString(),
      simulated: true,
    },
  };
}
