import { Router } from 'express';
import { calculateBills, applyMemberAction, confirmGroupOrder } from '../services/splitCalc.js';
import { requireBody, sendErrors } from '../middleware/validate.js';

const router = Router();

router.post('/calculate', requireBody, (req, res) => {
  const result = calculateBills(req.body.group);
  if (!result.ok) return sendErrors(res, result.errors);
  res.json(result);
});

router.post('/member-action', requireBody, (req, res) => {
  const { group, memberId, action } = req.body;
  const result = applyMemberAction(group, memberId, action);
  if (!result.ok) return sendErrors(res, result.errors);
  res.json(result);
});

router.post('/confirm', requireBody, (req, res) => {
  const result = confirmGroupOrder(req.body.group);
  if (!result.ok) return sendErrors(res, result.errors);
  res.json(result);
});

export default router;
