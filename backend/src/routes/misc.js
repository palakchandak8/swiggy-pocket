import { Router } from 'express';
import { bundles, restaurants, menuItems, restaurantById, kpis, DISCLOSURE } from '../data.js';
import { bundleLines, bundlePrice, priceCart, placeOrder } from '../services/orders.js';
import { requireBody, sendErrors } from '../middleware/validate.js';

const router = Router();

// Restaurant and menu lookups. They live here, with the shared backend, so SplitBite and AI Meals
// can both use them. The URLs keep the /meals prefix.
router.get('/meals/restaurants', (_req, res) => {
  res.json({ ok: true, restaurants, disclosure: DISCLOSURE });
});

router.get('/meals/restaurants/:id/menu', (req, res) => {
  const restaurant = restaurantById[req.params.id];
  if (!restaurant) return sendErrors(res, [{ field: 'id', message: 'Restaurant not found.' }], 404);
  res.json({ ok: true, restaurant, items: menuItems.filter((i) => i.restaurantId === restaurant.id) });
});

router.get('/study/bundles', (req, res) => {
  const occasion = req.query.occasion;
  const list = bundles
    .filter((b) => !occasion || occasion === 'all' || b.occasion === occasion)
    .map((b) => {
      const lines = bundleLines(b);
      const r = restaurantById[b.restaurantId];
      return {
        ...b,
        restaurant: { id: r.id, name: r.name },
        lines: lines.map((l) => ({ itemId: l.item.id, name: l.item.name, qty: l.qty, price: l.item.price })),
        price: bundlePrice(b),
        available: lines.every((l) => l.item.available),
      };
    });
  res.json({ ok: true, bundles: list, disclosure: DISCLOSURE });
});

router.post('/cart/price', requireBody, (req, res) => {
  const result = priceCart(req.body.cart);
  if (!result.ok) return sendErrors(res, result.errors);
  res.json(result);
});

router.post('/orders/simulate', requireBody, (req, res) => {
  const result = placeOrder(req.body);
  if (!result.ok) return sendErrors(res, result.errors, result.status || 400);
  res.json(result);
});

router.get('/analytics', (_req, res) => {
  res.json({ ok: true, ...kpis, disclosure: 'Illustrative numbers only. Not real data.' });
});

export default router;
