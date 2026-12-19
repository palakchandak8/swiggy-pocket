// Pocket AI Meals recommendation engine.
// Hard rule: an item is only ever returned when itemPrice + deliveryFee <= budget.
// Ranking: 35 percent affordability, 45 percent relevance, 20 percent availability.

import { restaurants, menuItems, restaurantById, deliveryFeeFor } from '../data.js';
import { parseQuery } from './nlParser.js';
import { validateRecommendParams } from '../middleware/validate.js';

const HUNGER_LEVEL = { light: 1, medium: 2, heavy: 3 };
const WEIGHTS = { affordability: 0.35, relevance: 0.45, availability: 0.2 };

export const DEFAULTS = { hunger: 'medium', diet: 'any', mealType: 'any', maxMinutes: null };

// Merge structured controls with the free text query. Text wins when it states a value.
export function resolveInput(input = {}) {
  const params = { ...DEFAULTS };
  for (const key of ['budget', 'hunger', 'diet', 'mealType', 'maxMinutes']) {
    if (input[key] !== undefined && input[key] !== null && input[key] !== '') params[key] = input[key];
  }
  if (typeof params.budget === 'string') params.budget = Number(params.budget);
  if (typeof params.maxMinutes === 'string') params.maxMinutes = Number(params.maxMinutes);

  const { fields, matched } = parseQuery(input.query);
  Object.assign(params, fields);
  return { params, interpreted: fields, matched };
}

export function estimatedMinutes(item, restaurant) {
  // Restaurant ETA plus extra preparation time for slower dishes.
  return restaurant.etaMin + Math.max(0, item.prepMin - 10);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function hungerFit(item, hunger) {
  const gap = Math.abs(item.portion - HUNGER_LEVEL[hunger]);
  return gap === 0 ? 1 : gap === 1 ? 0.5 : 0;
}

function buildReason(c, p) {
  const parts = [];
  parts.push(c.budgetLeft === 0 ? `Uses your full ₹${p.budget} budget` : `₹${c.budgetLeft} under your ₹${p.budget} budget`);
  if (c.deliveryFee === 0) parts.push('free delivery');
  if (c.item.portion === HUNGER_LEVEL[p.hunger]) {
    parts.push({ light: 'a light bite as asked', medium: 'a balanced portion', heavy: 'a filling portion for a big appetite' }[p.hunger]);
  } else if (c.item.portion > HUNGER_LEVEL[p.hunger]) {
    parts.push('a little more food than you asked for');
  } else {
    parts.push('a lighter portion than you asked for');
  }
  if (p.mealType !== 'any') parts.push(`suits ${p.mealType}`);
  if (p.diet === 'veg') parts.push('vegetarian');
  parts.push(`arrives in about ${c.minutes} min`);
  if (c.item.stock === 'limited') parts.push('limited stock today');
  const sentence = parts.join(', ');
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
}

export function recommend(input, data = { restaurants, menuItems, restaurantById }) {
  const { params, interpreted, matched } = resolveInput(input);
  const errors = validateRecommendParams(params);
  if (errors.length) return { ok: false, errors };

  const byId = data.restaurantById || Object.fromEntries(data.restaurants.map((r) => [r.id, r]));
  const base = [];
  for (const item of data.menuItems) {
    const restaurant = byId[item.restaurantId];
    if (!restaurant || !item.available) continue;
    const deliveryFee = deliveryFeeFor(restaurant, item.price);
    const total = item.price + deliveryFee;
    base.push({ item, restaurant, deliveryFee, total, minutes: estimatedMinutes(item, restaurant) });
  }

  // Filters that do not involve the budget. Used to explain empty results.
  const passesPreferences = (c) =>
    (params.diet === 'any' || (params.diet === 'veg' ? c.item.veg : !c.item.veg)) &&
    (params.mealType === 'any' || c.item.mealTypes.includes(params.mealType)) &&
    (params.maxMinutes == null || c.minutes <= params.maxMinutes);

  const preferred = base.filter(passesPreferences);
  const candidates = preferred.filter((c) => c.total <= params.budget); // the hard budget rule

  const scored = candidates.map((c) => {
    const affordability = Math.min(1, (params.budget - c.total) / params.budget);
    const ratingNorm = Math.max(0, Math.min(1, (c.restaurant.rating - 3.5) / 1.5));
    const mealFit = params.mealType === 'any' ? 0.7 : 1;
    const relevance = 0.5 * hungerFit(c.item, params.hunger) + 0.3 * mealFit + 0.2 * ratingNorm;
    const stockScore = c.item.stock === 'limited' ? 0.7 : 1;
    const availability = 0.6 * stockScore + 0.4 * (1 - Math.min(c.minutes, 60) / 60);
    const score =
      WEIGHTS.affordability * affordability + WEIGHTS.relevance * relevance + WEIGHTS.availability * availability;
    return { ...c, affordability, relevance, availability, score };
  });

  scored.sort((a, b) => b.score - a.score || a.total - b.total || a.item.id.localeCompare(b.item.id));

  // Prefer variety: first one meal per restaurant, then fill remaining places.
  const picked = [];
  const seen = new Set();
  for (const c of scored) {
    if (picked.length === 3) break;
    if (!seen.has(c.restaurant.id)) {
      picked.push(c);
      seen.add(c.restaurant.id);
    }
  }
  for (const c of scored) {
    if (picked.length === 3) break;
    if (!picked.includes(c)) picked.push(c);
  }
  picked.sort((a, b) => b.score - a.score);

  const recommendations = picked.map((c, index) => ({
    rank: index + 1,
    itemId: c.item.id,
    name: c.item.name,
    description: c.item.description,
    image: c.item.image,
    veg: c.item.veg,
    tags: c.item.tags,
    stock: c.item.stock,
    restaurant: { id: c.restaurant.id, name: c.restaurant.name, rating: c.restaurant.rating, cuisine: c.restaurant.cuisine },
    itemPrice: c.item.price,
    deliveryFee: c.deliveryFee,
    total: c.total,
    budgetLeft: params.budget - c.total,
    etaMin: c.minutes,
    reason: buildReason({ ...c, budgetLeft: params.budget - c.total }, params),
    scores: {
      affordability: round2(c.affordability),
      relevance: round2(c.relevance),
      availability: round2(c.availability),
      overall: round2(c.score),
    },
  }));

  const result = {
    ok: true,
    params,
    interpreted,
    matched,
    recommendations,
    considered: { menuItems: data.menuItems.length, matchingPreferences: preferred.length, withinBudget: candidates.length },
    weights: WEIGHTS,
    mock: true,
  };

  if (recommendations.length === 0) {
    // Only reveals a number, never an item that is over budget.
    const cheapest = preferred.length ? Math.min(...preferred.map((c) => c.total)) : null;
    result.emptyReason =
      cheapest !== null
        ? `Nothing matches those preferences within ₹${params.budget}. The lowest total for these preferences is ₹${cheapest}. Raise the budget or relax a preference.`
        : 'Nothing matches those preferences right now. Try relaxing the meal type, diet or time limit.';
    result.minTotalForPreferences = cheapest;
  } else if (recommendations.length < 3) {
    result.note = `Only ${recommendations.length} meal${recommendations.length === 1 ? '' : 's'} fit within ₹${params.budget} with these preferences.`;
  }
  return result;
}
