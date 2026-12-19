# Technical Architecture: Swiggy POCKET

Owner of this document: Palak Chandak. Reviewers: Palak Nagar, Rahee Bhoomkar.

POCKET is a student concept for Swiggy, not an official product. Data is mock. Payments are simulated. Swiggy APIs are not used.

## 1. Overview

```
                    Browser (React 18, Vite, Tailwind CSS 4)
   +----------------------------------------------------------------+
   | Pages: Landing, Meals, Results, Tiffin, SplitBite, StudyFuel,  |
   |        Cart, Confirmation, Admin                                |
   | Shared: ui kit, Layout, API client, formatters                  |
   | State: React context + reducer, saved to localStorage           |
   +------------------------------+---------------------------------+
                                  | JSON over HTTPS  (/api/*)
                                  v
   +----------------------------------------------------------------+
   | Express API (Node 20+)       same code in two runtimes:        |
   |   local / Render:  backend/src/server.js  (also serves the site)|
   |   Vercel:          api/index.js (serverless function)           |
   |                                                                  |
   |  routes/   meals  tiffin  split  misc (study, cart, orders,     |
   |            analytics)                                            |
   |  services/ recommender  nlParser  tiffin  splitCalc  orders     |
   |  middleware/validate                                             |
   +------------------------------+---------------------------------+
                                  | static JSON imports
                                  v
   +----------------------------------------------------------------+
   | /data: restaurants, menu-items, tiffin, bundles, kpis           |
   |        (all mock or illustrative, each file says so)            |
   +----------------------------------------------------------------+
```

**Key principle:** the server owns every business rule and every price. The browser only collects input and shows results. This keeps the budget rule and the bill arithmetic out of reach of the interface.

## 2. Repository layout

```
swiggy-pocket/
  README.md  package.json  vercel.json  .env.example  .gitignore
  api/index.js                     Vercel entry (re-exports the Express app)
  backend/src/
    app.js                         builds the Express app, mounts routers
    server.js                      local and Node-host server, serves frontend/dist if built
    data.js                        loads /data, shared helpers (fees, ids, dates)
    middleware/validate.js         validators and error helper
    routes/   meals.js  tiffin.js  split.js  misc.js
    services/ recommender.js  nlParser.js  tiffin.js  splitCalc.js  orders.js
  frontend/
    index.html  vite.config.js  package.json
    src/
      main.jsx  App.jsx  index.css
      components/Layout.jsx  components/ui/index.jsx
      pages/   Landing Meals Results Tiffin SplitBite StudyFuel Cart Confirmation Admin
      state/store.jsx   lib/api.js   lib/format.js
  data/      restaurants  menu-items  tiffin  bundles  kpis  image-sources (JSON)
  tests/     recommender  split  tiffin-orders  api (node:test)  smoke-deployed.mjs
  docs/  submission/
```

## 3. API reference

All responses are JSON. Errors use one shape: `{ "ok": false, "errors": [ { "field": "budget", "message": "..." } ] }`.

| Method and path | Purpose | Main inputs | Success output |
|---|---|---|---|
| GET `/api/health` | Liveness and disclosure | none | `ok`, `disclosure` |
| POST `/api/meals/recommend` | Budget-first recommendations | `budget`, `hunger`, `diet`, `mealType`, `maxMinutes`, `query` | `recommendations[]`, `params`, `matched`, `considered`, `weights`, `emptyReason` or `note` |
| POST `/api/meals/parse` | Show how text and controls were read | same as above | `interpreted`, `matched` |
| GET `/api/meals/restaurants` | List restaurants | none | `restaurants[]` |
| GET `/api/meals/restaurants/:id/menu` | One restaurant's menu | none | `items[]` |
| GET `/api/tiffin` | List providers | `diet`, `maxPerMeal`, `q` (query string) | `providers[]` |
| GET `/api/tiffin/:id` | One provider | none | `provider` |
| POST `/api/tiffin/subscribe` | Simulated checkout | `providerId`, `planId`, `startDate`, `payment`, `simulateFailure` | `subscription` |
| POST `/api/tiffin/subscription/action` | Pause, resume, cancel | `subscription`, `action`, `days` | updated `subscription` |
| POST `/api/split/calculate` | Bills for a group | `group` | `bills[]`, totals, `minOrderMet`, `shortBy` |
| POST `/api/split/member-action` | `markPaid`, `remind`, `cover`, `remove` | `group`, `memberId`, `action` | updated `group` and `bills` |
| POST `/api/split/confirm` | Place the group order (simulated) | `group` | `order` with ledger |
| GET `/api/study/bundles` | StudyFuel bundles | `occasion` | `bundles[]` with prices |
| POST `/api/cart/price` | Price a cart | `cart[]` | `lines`, `fees`, `subtotal`, `deliveryFee`, `total` |
| POST `/api/orders/simulate` | Place an order (simulated) | `cart`, `payment`, `simulateFailure` | `order` |
| GET `/api/analytics` | Illustrative KPIs | none | KPI data with a label |

**Status codes:** 200 success; 400 validation error or malformed JSON; 402 simulated payment failure; 404 unknown route or id; 500 unexpected error with a safe message.

## 4. Recommendation engine

File: `backend/src/services/recommender.js`. Text parsing: `nlParser.js`.

**Pipeline**

1. Merge defaults, structured input and the text query (text wins when it states a value).
2. Validate (budget 20 to 2000, known diet, meal type and hunger values, time limit 10 to 180).
3. For every available menu item compute `deliveryFee` (zero when the item price reaches the restaurant's free-delivery threshold), `total = price + deliveryFee`, and `minutes = restaurant ETA + max(0, prep time - 10)`.
4. Hard filters: diet, meal type, time limit, then **`total <= budget`**.
5. Score survivors, sort, then choose three with a preference for different restaurants.

**Scores (all between 0 and 1)**

```
affordability = min(1, (budget - total) / budget)
hungerFit     = 1 if portion equals hunger level, 0.5 if one step off, else 0
ratingNorm    = clamp((rating - 3.5) / 1.5, 0, 1)
mealFit       = 1 if a meal type was chosen, 0.7 if "any"
relevance     = 0.5*hungerFit + 0.3*mealFit + 0.2*ratingNorm
availability  = 0.6*(1 if high stock else 0.7) + 0.4*(1 - min(minutes, 60)/60)
overall       = 0.35*affordability + 0.45*relevance + 0.20*availability
```

Ties are broken by lower total, then by item id, so results are deterministic.

**Why a rule-based engine and not a model:** it is explainable on screen, cannot violate the budget rule, needs no API key and runs in a serverless function in milliseconds. The weights are design assumptions, not trained values.

**Natural language parser.** Regular expressions find: a budget (words such as "under", "within", a rupee sign, "rs" or "inr"), a time limit ("in 20 mins" or "quick"), diet (veg, non-veg, chicken, egg), meal type, and hunger ("starving", "light"). A number followed by "mins" is never read as a budget (tested).

## 5. SplitBite calculation

File: `backend/src/services/splitCalc.js`.

- All amounts are integers in paise internally.
- `splitPaise(amount, n)` returns n parts that sum exactly to `amount`; the first people receive any extra paise.
- Each item's cost is split among its sharers (or charged to its owner).
- The delivery fee is zero when the food subtotal reaches the restaurant threshold, else the restaurant's fee, and is split equally among people who ordered something.
- Statuses per member: `pending`, `paid`, `covered`, `removed`.
- `applyMemberAction` returns a new group and fresh bills; it enforces: reminder limit 3, the host cannot remind, cover or remove themselves, and a removed member's items disappear.
- `confirmGroupOrder` rejects: no items, below the minimum order, or anyone with a bill still pending. Covered shares become ledger notes for the host.

## 6. Tiffin logic

File: `backend/src/services/tiffin.js`.

- Service days are Monday to Saturday. `planEndDate` and `shiftServiceDays` skip Sundays.
- A plan's end date is calculated from its service-day count (6 for weekly, 26 for monthly).
- Pause: counts service days, checks the allowance, extends the end date by the paused days.
- Resume: counts the service days actually missed, gives the unused pause days back, restores the end date.
- **The service is stateless.** The browser stores the subscription and sends it back with each action; the server recalculates dates. This suits serverless hosting but is acceptable only for a demo. A real system would store subscriptions in a database and not trust an object sent by the client.

## 7. Frontend

- **Routing:** `App.jsx` discovers `src/pages/*.jsx` automatically. A missing page shows a "not merged yet" screen, so each teammate can add a page file without editing a shared router, and the site builds at every step.
- **State:** `state/store.jsx` keeps profile, cart, orders, subscriptions, the SplitBite group and the last search in a reducer, saved to `localStorage` under `pocket.demo.v1`. Reads and writes are wrapped in try and catch, so blocked storage does not break the app.
- **API client:** `lib/api.js` turns server errors into an `ApiError` carrying field-level messages.
- **Images:** `Img` component hot-links public Unsplash photos by URL and shows a labelled tile if a photo fails to load. The photo list is in `data/image-sources.json`.
- **Accessibility:** labelled inputs, visible focus ring, aria attributes on toggles, live regions for results, reduced-motion support.

## 8. Design system

Defined in `frontend/src/index.css` (Tailwind 4 `@theme`).

| Token | Value | Use |
|---|---|---|
| brand | `#fc8019` | Badges, logo mark |
| brand-deep | `#c2410c` | Primary buttons, links, meters |
| ink | `#2b1810` | Text, dark buttons, banner |
| bark / muted | `#5c3a21` / `#6b4a33` | Secondary text |
| sand / cream | `#fbf6f0` / `#f4eadd` | Backgrounds |
| line | `#e3d3be` | Borders |

Measured contrast: white on the primary button 5.2 to 1; ink on brand orange 6.6 to 1; muted text on sand 7.4 to 1; links on sand 4.8 to 1. No gradients. Radius 3 to 4 px. One soft 1 px shadow.

## 9. Deployment

**Recommended: Vercel, one project (frontend and API together).**

`vercel.json` installs root and frontend dependencies, builds the frontend, serves `frontend/dist`, bundles `/data` and `/backend` into the serverless function, and rewrites `/api/*` to the function and all other paths to `index.html`.

```powershell
npm install -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
node tests/smoke-deployed.mjs https://YOUR-PROJECT.vercel.app
```

**Status (honest):** the configuration is written, the API logic is tested over HTTP locally, and the production build served by `backend/src/server.js` passes the smoke script. It has **not** been deployed to Vercel from this environment, so the first Vercel deployment is the real test. If the function cannot find `/data`, check the `includeFiles` setting in `vercel.json`.

**Fallback: any Node host (for example Render).** Build command: `npm install && npm install --prefix frontend && npm run build`. Start command: `npm start`. The server serves the built website and the API on one port.

**Environment variables:** none required. `.env.example` documents `PORT`, an optional `NL_PARSER_API_KEY` (unused by the built-in parser) and `VITE_API_BASE`. Never commit `.env`.

## 10. Testing

Run with `npm test` (Node's built-in test runner, 41 tests).

| File | Tests | Covers |
|---|---|---|
| `tests/recommender.test.js` | 10 | Budget rule over more than 1,000 combinations, exact-budget boundary, diet, meal type, availability, time limit, empty state, variety, reasons, validation, text parsing |
| `tests/split.test.js` | 11 | Exact paise splitting, bills sum to total, free delivery, shared items, minimum order, server-side prices, validation, unpaid flow (remind, cover, remove), confirmation rules |
| `tests/tiffin-orders.test.js` | 13 | Sunday-skipping dates, plan prices, subscribe, validation, simulated failure, pause, resume, cancel, provider filters, cart pricing, free delivery, bundle prices, order simulation |
| `tests/api.test.js` | 7 | Four end-to-end journeys over real HTTP plus error handling |
| `tests/smoke-deployed.mjs` | 10 checks | Run against any deployed URL |

Browser journeys (Playwright, run by the assistant during development, not part of `npm test`) covered onboarding validation, natural-language search, results, cart, simulated payment failure and success, empty state, tiffin subscribe, pause and resume, SplitBite from creation to confirmation with an unpaid friend, StudyFuel, the dashboard, reload persistence and sideways-scroll checks on eight screens at 390 px.

**Not tested:** a real deployment on Vercel, real devices, screen readers, Safari and Firefox, and load.

## 11. Security and privacy

| Topic | State |
|---|---|
| Secrets | None in the repository; `.env` is git-ignored |
| Input | Server-side validation on every route; request body limited to 100 kB; React escapes output |
| Authentication | None (demo). Anyone can call the API |
| CORS | Open, for the demo. Restrict it in production |
| Rate limiting | None. Add before real use |
| Personal data | Only a name and optional college, stored in the browser. No server database |
| Client trust | Prices are never taken from the client. Subscription objects are (see section 6) |

## 12. Known limitations and next steps

1. SplitBite works on one device. Real joining needs a shared store (for example a hosted database) and invite resolution.
2. Subscriptions are held by the browser. Move to server storage.
3. Mock data replaces live menus, stock and pricing.
4. No real notifications for reminders.
5. The rule-based parser misses phrasing it has not seen; a language model could be added behind the same interface.
6. Delivery fees and ETA are static numbers, not live estimates.
7. No analytics events are sent (the list is in `docs/PRODUCT_REQUIREMENTS.md`).
