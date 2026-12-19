// Small hand written validators. Each returns an array of { field, message } errors.

export const DIETS = ['any', 'veg', 'nonveg'];
export const MEAL_TYPES = ['any', 'breakfast', 'lunch', 'snack', 'dinner'];
export const HUNGER = ['light', 'medium', 'heavy'];
export const PAYMENT_METHODS = ['upi', 'card', 'cash'];
export const BUDGET_MIN = 20;
export const BUDGET_MAX = 2000;

export function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function validateRecommendParams(p) {
  const errors = [];
  if (typeof p.budget !== 'number' || !Number.isFinite(p.budget)) {
    errors.push({ field: 'budget', message: 'Enter a budget, for example 120, or use the slider.' });
  } else if (p.budget < BUDGET_MIN || p.budget > BUDGET_MAX) {
    errors.push({ field: 'budget', message: `Budget must be between ₹${BUDGET_MIN} and ₹${BUDGET_MAX}.` });
  }
  if (!DIETS.includes(p.diet)) errors.push({ field: 'diet', message: `Diet must be one of: ${DIETS.join(', ')}.` });
  if (!MEAL_TYPES.includes(p.mealType)) errors.push({ field: 'mealType', message: `Meal type must be one of: ${MEAL_TYPES.join(', ')}.` });
  if (!HUNGER.includes(p.hunger)) errors.push({ field: 'hunger', message: `Hunger must be one of: ${HUNGER.join(', ')}.` });
  if (p.maxMinutes != null && (typeof p.maxMinutes !== 'number' || p.maxMinutes < 10 || p.maxMinutes > 180)) {
    errors.push({ field: 'maxMinutes', message: 'Time limit must be between 10 and 180 minutes.' });
  }
  return errors;
}

export function validateQty(qty, field = 'qty') {
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
    return [{ field, message: 'Quantity must be a whole number from 1 to 10.' }];
  }
  return [];
}

export function validateName(name, field = 'name') {
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 30) {
    return [{ field, message: 'Enter a name of 2 to 30 characters.' }];
  }
  return [];
}

export function sendErrors(res, errors, status = 400) {
  return res.status(status).json({ ok: false, errors });
}

export function requireBody(req, res, next) {
  if (!isPlainObject(req.body)) {
    return sendErrors(res, [{ field: 'body', message: 'Send a JSON object in the request body.' }]);
  }
  return next();
}
