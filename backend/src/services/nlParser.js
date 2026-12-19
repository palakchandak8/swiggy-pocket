// Rule-based natural language parser for the AI Meals search box.
// It needs no API key. It extracts budget, diet, meal type, hunger and a time limit.

const NOT_TIME = '(?!\\s*(?:min|mins|minute|minutes|hr|hrs|hour|hours)\\b)';

const BUDGET_PATTERNS = [
  new RegExp(`(?:under|below|within|upto|up to|max(?:imum)?|budget(?:\\s+of|\\s+is)?|less than|around|about|only|for)\\s*(?:₹|rs\\.?|inr)?\\s*(\\d{2,4})${NOT_TIME}`, 'i'),
  new RegExp(`(?:₹|rs\\.?\\s*|inr\\s*)(\\d{2,4})${NOT_TIME}`, 'i'),
  new RegExp(`(\\d{2,4})\\s*(?:rs|rupees|inr|₹)`, 'i'),
];

export function parseQuery(text) {
  const out = {};
  const matched = [];
  if (typeof text !== 'string' || !text.trim()) return { fields: out, matched };
  const q = text.toLowerCase();

  for (const re of BUDGET_PATTERNS) {
    const m = q.match(re);
    if (m) {
      out.budget = Number(m[1]);
      matched.push(`budget ${out.budget}`);
      break;
    }
  }

  const timeMatch = q.match(/(?:in|within|under|less than|by)\s*(\d{1,3})\s*(?:min|mins|minutes)\b/);
  if (timeMatch) {
    out.maxMinutes = Number(timeMatch[1]);
    matched.push(`within ${out.maxMinutes} minutes`);
  } else if (/\b(quick|quickly|fast|hurry|urgent|asap|rushed|late for class)\b/.test(q)) {
    out.maxMinutes = 30;
    matched.push('quick delivery');
  }

  if (/non[\s-]?veg|chicken|mutton|fish|egg|meat/.test(q)) {
    out.diet = 'nonveg';
    matched.push('non-veg');
  } else if (/\bveg\b|vegetarian|pure veg|jain|paneer/.test(q)) {
    out.diet = 'veg';
    matched.push('veg');
  }

  if (/breakfast|brunch|morning/.test(q)) out.mealType = 'breakfast';
  else if (/lunch|afternoon/.test(q)) out.mealType = 'lunch';
  else if (/dinner|supper|late night|night/.test(q)) out.mealType = 'dinner';
  else if (/snack|chaat|munchies|evening|tea time/.test(q)) out.mealType = 'snack';
  if (out.mealType) matched.push(out.mealType);

  if (/starving|very hungry|super hungry|ravenous|heavy|filling|full meal|proper meal|big meal|stuffed/.test(q)) {
    out.hunger = 'heavy';
  } else if (/not (?:too |very )?hungry|light|small|little|tiny|just a bite|bite/.test(q)) {
    out.hunger = 'light';
  } else if (/\bhungry\b|decent|regular/.test(q)) {
    out.hunger = 'medium';
  }
  if (out.hunger) matched.push(`${out.hunger} hunger`);

  return { fields: out, matched };
}
