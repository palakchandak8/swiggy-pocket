// Loads the mock datasets from /data. Static JSON imports let Vercel bundle the files
// into the serverless function without extra configuration.
import restaurantsFile from '../../data/restaurants.json' with { type: 'json' };
import menuFile from '../../data/menu-items.json' with { type: 'json' };
import tiffinFile from '../../data/tiffin.json' with { type: 'json' };
import bundlesFile from '../../data/bundles.json' with { type: 'json' };
import kpisFile from '../../data/kpis.json' with { type: 'json' };

export const restaurants = restaurantsFile.restaurants;
export const menuItems = menuFile.items;
export const tiffinProviders = tiffinFile.providers;
export const bundles = bundlesFile.bundles;
export const kpis = kpisFile;

export const restaurantById = Object.fromEntries(restaurants.map((r) => [r.id, r]));
export const itemById = Object.fromEntries(menuItems.map((i) => [i.id, i]));
export const providerById = Object.fromEntries(tiffinProviders.map((p) => [p.id, p]));
export const bundleById = Object.fromEntries(bundles.map((b) => [b.id, b]));

export const DISCLOSURE =
  'Concept prototype. Restaurant, menu, tiffin and price data are mock data. Swiggy APIs are not used. All payments and orders are simulated.';

// Delivery fee for a restaurant given the food subtotal in rupees.
export function deliveryFeeFor(restaurant, subtotal) {
  if (restaurant.freeDeliveryAbove && subtotal >= restaurant.freeDeliveryAbove) return 0;
  return restaurant.deliveryFee;
}

// Today's date in India as YYYY-MM-DD.
export function todayIST(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
}

export function makeId(prefix, now = Date.now(), rand = Math.random) {
  const stamp = now.toString(36).toUpperCase().slice(-6);
  const tail = Math.floor(rand() * 36 ** 3).toString(36).toUpperCase().padStart(3, '0');
  return `${prefix}-${stamp}${tail}`;
}
