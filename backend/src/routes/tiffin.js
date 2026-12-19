import { Router } from 'express';
import { providerById, DISCLOSURE } from '../data.js';
import { listProviders, subscribe, subscriptionAction } from '../services/tiffin.js';
import { requireBody, sendErrors } from '../middleware/validate.js';

const router = Router();

router.get('/', (req, res) => {
  const providers = listProviders({ diet: req.query.diet, maxPerMeal: req.query.maxPerMeal, q: req.query.q });
  res.json({ ok: true, providers, disclosure: DISCLOSURE });
});

router.get('/:id', (req, res) => {
  const provider = providerById[req.params.id];
  if (!provider) return sendErrors(res, [{ field: 'id', message: 'Provider not found.' }], 404);
  res.json({ ok: true, provider });
});

router.post('/subscribe', requireBody, (req, res) => {
  const result = subscribe(req.body);
  if (!result.ok) return sendErrors(res, result.errors, result.status || 400);
  res.json(result);
});

router.post('/subscription/action', requireBody, (req, res) => {
  const { subscription, action, days } = req.body;
  const result = subscriptionAction(subscription, action, { days });
  if (!result.ok) return sendErrors(res, result.errors);
  res.json(result);
});

export default router;
