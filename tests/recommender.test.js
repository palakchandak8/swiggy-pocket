import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend, resolveInput } from '../backend/src/services/recommender.js';
import { parseQuery } from '../backend/src/services/nlParser.js';
import { menuItems } from '../backend/src/data.js';

test('never returns an item whose total exceeds the budget (grid of 1,000+ combinations)', () => {
  let checked = 0;
  for (let budget = 20; budget <= 400; budget += 5) {
    for (const diet of ['any', 'veg', 'nonveg']) {
      for (const mealType of ['any', 'breakfast', 'lunch', 'snack', 'dinner']) {
        for (const hunger of ['light', 'medium', 'heavy']) {
          const r = recommend({ budget, diet, mealType, hunger });
          assert.equal(r.ok, true);
          assert.ok(r.recommendations.length <= 3);
          for (const rec of r.recommendations) {
            assert.ok(rec.total <= budget, `${rec.name} total ${rec.total} exceeds budget ${budget}`);
            assert.equal(rec.total, rec.itemPrice + rec.deliveryFee);
            assert.equal(rec.budgetLeft, budget - rec.total);
            checked += 1;
          }
        }
      }
    }
  }
  assert.ok(checked > 1000, `expected a large number of checks, got ${checked}`);
});

test('budget boundary: total equal to budget is allowed, one rupee less excludes it', () => {
  // Vada Pav (2) costs 40 plus 15 delivery at Chaat Corner = 55.
  const exact = recommend({ budget: 55, mealType: 'snack', hunger: 'light', diet: 'veg' });
  assert.ok(exact.recommendations.some((r) => r.itemId === 'm503' && r.total === 55));
  const below = recommend({ budget: 54, mealType: 'snack', hunger: 'light', diet: 'veg' });
  assert.ok(!below.recommendations.some((r) => r.itemId === 'm503'));
});

test('respects diet, meal type and availability', () => {
  const veg = recommend({ budget: 300, diet: 'veg', mealType: 'lunch' });
  assert.ok(veg.recommendations.length === 3);
  assert.ok(veg.recommendations.every((r) => r.veg === true));

  const nonveg = recommend({ budget: 300, diet: 'nonveg' });
  assert.ok(nonveg.recommendations.every((r) => r.veg === false));

  const breakfast = recommend({ budget: 150, mealType: 'breakfast' });
  for (const rec of breakfast.recommendations) {
    const item = menuItems.find((i) => i.id === rec.itemId);
    assert.ok(item.mealTypes.includes('breakfast'));
  }

  // m404 Rajma Chawal is marked unavailable and must never appear.
  for (let budget = 20; budget <= 500; budget += 5) {
    const r = recommend({ budget, diet: 'veg', hunger: 'heavy' });
    assert.ok(!r.recommendations.some((x) => x.itemId === 'm404'));
  }
});

test('time limit filters out slow deliveries', () => {
  const r = recommend({ budget: 300, maxMinutes: 25 });
  assert.ok(r.recommendations.length > 0);
  assert.ok(r.recommendations.every((x) => x.etaMin <= 25));
});

test('empty state reveals only a number, never an over-budget item', () => {
  const r = recommend({ budget: 25 });
  assert.equal(r.ok, true);
  assert.equal(r.recommendations.length, 0);
  assert.ok(typeof r.minTotalForPreferences === 'number' && r.minTotalForPreferences > 25);
  assert.ok(r.emptyReason.includes('₹25'));
  assert.equal(JSON.stringify(r).includes('"itemId"'), false);
});

test('prefers variety: three picks come from different restaurants when possible', () => {
  const r = recommend({ budget: 200, hunger: 'medium' });
  const ids = r.recommendations.map((x) => x.restaurant.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every recommendation has a reason and a score breakdown', () => {
  const r = recommend({ budget: 150, hunger: 'heavy', diet: 'veg', mealType: 'lunch' });
  for (const rec of r.recommendations) {
    assert.ok(rec.reason.length > 20);
    assert.ok(rec.reason.includes('budget'));
    assert.ok(rec.scores.overall > 0 && rec.scores.overall <= 1);
  }
  const ranks = r.recommendations.map((x) => x.rank);
  assert.deepEqual(ranks, [1, 2, 3]);
  const overall = r.recommendations.map((x) => x.scores.overall);
  assert.deepEqual(overall, [...overall].sort((a, b) => b - a));
});

test('validation errors for bad input', () => {
  assert.equal(recommend({}).ok, false);
  assert.equal(recommend({ budget: 'abc' }).ok, false);
  assert.equal(recommend({ budget: 5 }).ok, false);
  assert.equal(recommend({ budget: 99999 }).ok, false);
  assert.equal(recommend({ budget: 100, diet: 'keto' }).ok, false);
  assert.equal(recommend({ budget: 100, hunger: 'extreme' }).ok, false);
  assert.equal(recommend({ budget: 100, maxMinutes: 2 }).ok, false);
  const err = recommend({ budget: 5 }).errors[0];
  assert.equal(err.field, 'budget');
});

test('natural language parser', () => {
  assert.deepEqual(parseQuery('veg lunch under 120, quick').fields, { budget: 120, maxMinutes: 30, diet: 'veg', mealType: 'lunch' });
  assert.equal(parseQuery('I have ₹80 and I am starving').fields.budget, 80);
  assert.equal(parseQuery('I have ₹80 and I am starving').fields.hunger, 'heavy');
  assert.equal(parseQuery('chicken dinner within 150 rupees').fields.diet, 'nonveg');
  assert.equal(parseQuery('snack in 20 mins').fields.maxMinutes, 20);
  // "20 mins" must not be read as a budget.
  assert.equal(parseQuery('snack in 20 mins').fields.budget, undefined);
  assert.equal(parseQuery('just a light breakfast, rs 50').fields.hunger, 'light');
  assert.deepEqual(parseQuery('').fields, {});
  assert.deepEqual(parseQuery(null).fields, {});
});

test('text overrides the slider but structured fields fill the gaps', () => {
  const { params } = resolveInput({ budget: 200, diet: 'any', query: 'veg lunch under 120' });
  assert.equal(params.budget, 120);
  assert.equal(params.diet, 'veg');
  assert.equal(params.mealType, 'lunch');
  const { params: p2 } = resolveInput({ budget: 90, hunger: 'light', query: 'something tasty' });
  assert.equal(p2.budget, 90);
  assert.equal(p2.hunger, 'light');
});
