import { Router } from 'express';
import { DISCLOSURE } from '../data.js';
import { recommend, resolveInput } from '../services/recommender.js';
import { requireBody, sendErrors } from '../middleware/validate.js';

const router = Router();

router.post('/recommend', requireBody, (req, res) => {
  const result = recommend(req.body);
  if (!result.ok) return sendErrors(res, result.errors);
  return res.json({ ...result, disclosure: DISCLOSURE });
});

// Shows how the text box and controls were interpreted, without running a search.
router.post('/parse', requireBody, (req, res) => {
  const { interpreted, matched } = resolveInput(req.body);
  res.json({ ok: true, interpreted, matched });
});

export default router;
