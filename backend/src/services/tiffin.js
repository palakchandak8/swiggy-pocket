// Pocket Tiffin: provider filtering, subscription checkout and pause/resume rules.
// Providers serve Monday to Saturday. The service is stateless: the client keeps the
// subscription object and sends it back with an action, so it works on serverless hosting.

import { tiffinProviders, providerById, makeId, todayIST } from '../data.js';

const DAY_MS = 86400000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const parseISO = (s) => new Date(`${s}T00:00:00Z`);
const fmt = (d) => d.toISOString().slice(0, 10);
const addDays = (s, n) => fmt(new Date(parseISO(s).getTime() + n * DAY_MS));
const isSunday = (s) => parseISO(s).getUTCDay() === 0;

export function isValidISODate(s) {
  if (typeof s !== 'string' || !ISO.test(s)) return false;
  const d = parseISO(s);
  return !Number.isNaN(d.getTime()) && fmt(d) === s;
}

// First service day on or after the given date.
export function nextServiceDate(s) {
  return isSunday(s) ? addDays(s, 1) : s;
}

// Date after moving forward n service days from s (s itself is not counted).
export function shiftServiceDays(s, n) {
  let cur = s;
  let left = n;
  while (left > 0) {
    cur = addDays(cur, 1);
    if (!isSunday(cur)) left -= 1;
  }
  return cur;
}

// Last day of a plan that begins on start and covers `days` service days.
export function planEndDate(start, days) {
  return shiftServiceDays(nextServiceDate(start), days - 1);
}

// Number of service days in [from, toExclusive).
export function serviceDaysBetween(from, toExclusive) {
  let count = 0;
  for (let cur = from; cur < toExclusive; cur = addDays(cur, 1)) if (!isSunday(cur)) count += 1;
  return count;
}

export function listProviders({ diet, maxPerMeal, q } = {}) {
  return tiffinProviders.filter((p) => {
    if (diet === 'veg' && p.diet !== 'veg') return false;
    if (diet === 'nonveg' && p.diet !== 'veg-nonveg') return false;
    if (maxPerMeal && p.perMeal > Number(maxPerMeal)) return false;
    if (q && !`${p.name} ${p.area} ${p.speciality}`.toLowerCase().includes(String(q).toLowerCase())) return false;
    return true;
  });
}

export function subscribe({ providerId, planId, startDate, payment, simulateFailure } = {}, { now = Date.now(), rand = Math.random } = {}) {
  const errors = [];
  const provider = providerById[providerId];
  if (!provider) errors.push({ field: 'providerId', message: 'Choose a tiffin provider.' });
  const plan = provider && provider.plans.find((p) => p.id === planId);
  if (provider && !plan) errors.push({ field: 'planId', message: 'Choose a plan.' });
  const today = todayIST(new Date(now));
  if (!isValidISODate(startDate)) {
    errors.push({ field: 'startDate', message: 'Pick a valid start date.' });
  } else if (startDate < today) {
    errors.push({ field: 'startDate', message: 'Start date cannot be in the past.' });
  } else if (startDate > addDays(today, 30)) {
    errors.push({ field: 'startDate', message: 'Start date must be within the next 30 days.' });
  }
  if (!['upi', 'card', 'cash'].includes(payment)) errors.push({ field: 'payment', message: 'Choose a payment method.' });
  if (errors.length) return { ok: false, errors };
  if (simulateFailure) {
    return { ok: false, status: 402, errors: [{ field: 'payment', message: 'Simulated payment failure. Nothing was charged. Try again or pick another method.' }] };
  }

  const first = nextServiceDate(startDate);
  const subscription = {
    id: makeId('SUB', now, rand),
    providerId: provider.id,
    providerName: provider.name,
    planId: plan.id,
    planLabel: plan.label,
    cycle: plan.cycle,
    slot: plan.slot,
    price: plan.price,
    meals: plan.meals,
    startDate: first,
    endDate: planEndDate(first, plan.days),
    status: first > today ? 'scheduled' : 'active',
    pauseDaysAllowed: provider.pausePolicy[plan.cycle],
    pauseDaysUsed: 0,
    pause: null,
    payment: { method: payment, status: 'simulated_success' },
    createdAt: new Date(now).toISOString(),
    simulated: true,
  };
  return { ok: true, subscription };
}

// Pause, resume or cancel. The caller passes the stored subscription back in.
export function subscriptionAction(sub, action, { days } = {}, today = todayIST()) {
  if (!sub || typeof sub !== 'object' || typeof sub.id !== 'string' || !isValidISODate(sub.startDate) || !isValidISODate(sub.endDate)) {
    return { ok: false, errors: [{ field: 'subscription', message: 'Subscription is missing or invalid.' }] };
  }
  const next = JSON.parse(JSON.stringify(sub));

  // A pause that has run its course ends by itself.
  if (next.status === 'paused' && next.pause && next.pause.resumeOn <= today) {
    next.status = 'active';
    next.pause = null;
  }

  if (action === 'pause') {
    if (next.status !== 'active' && next.status !== 'scheduled') {
      return { ok: false, errors: [{ field: 'action', message: `A ${next.status} subscription cannot be paused.` }] };
    }
    if (!Number.isInteger(days) || days < 1) {
      return { ok: false, errors: [{ field: 'days', message: 'Choose how many days to pause.' }] };
    }
    const from = today < next.startDate ? next.startDate : today;
    // Count only service days in the pause window.
    let resumeOn = from;
    let served = 0;
    while (served < days) {
      if (!isSunday(resumeOn)) served += 1;
      resumeOn = addDays(resumeOn, 1);
    }
    const left = next.pauseDaysAllowed - next.pauseDaysUsed;
    if (days > left) {
      return { ok: false, errors: [{ field: 'days', message: left > 0 ? `You can pause at most ${left} more service day${left === 1 ? '' : 's'} on this plan.` : 'You have used all pause days on this plan.' }] };
    }
    next.pause = { from, resumeOn, plannedDays: days, endBefore: next.endDate };
    next.pauseDaysUsed += days;
    next.endDate = shiftServiceDays(next.endDate, days);
    next.status = 'paused';
    return { ok: true, subscription: next };
  }

  if (action === 'resume') {
    if (next.status !== 'paused' || !next.pause) {
      return { ok: false, errors: [{ field: 'action', message: 'Only a paused subscription can be resumed.' }] };
    }
    const stop = today < next.pause.resumeOn ? today : next.pause.resumeOn;
    const actual = stop > next.pause.from ? serviceDaysBetween(next.pause.from, stop) : 0;
    next.pauseDaysUsed -= next.pause.plannedDays - actual;
    next.endDate = shiftServiceDays(next.pause.endBefore, actual);
    next.status = 'active';
    next.pause = null;
    return { ok: true, subscription: next };
  }

  if (action === 'cancel') {
    if (next.status === 'cancelled') return { ok: false, errors: [{ field: 'action', message: 'Already cancelled.' }] };
    next.status = 'cancelled';
    next.pause = null;
    next.refundNote = 'Refund rules are not modelled in this prototype.';
    return { ok: true, subscription: next };
  }

  return { ok: false, errors: [{ field: 'action', message: 'Action must be pause, resume or cancel.' }] };
}
