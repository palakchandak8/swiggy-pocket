# Swiggy POCKET

**More food. Less budget stress.**

A budget-first food concept for Indian college students, built for the Food for Thought Challenge 2.0 by Palak Chandak, Palak Nagar and Rahee Bhoomkar.

> **This is a student concept prototype.** It is not an announced or launched Swiggy product and does not use any Swiggy API. Restaurants, menus, tiffin providers, prices, fees and KPIs are **mock data**. Every payment, order and subscription is **simulated**. No real money moves and no one receives an order.

## The idea

Students decide how much to spend first. POCKET starts there.

> **Set a budget, get a meal, subscribe if it repeats, split it if friends join.**

| Feature | What it does |
|---|---|
| **Pocket AI Meals** | Budget slider or plain text ("veg lunch under 120, quick"). Returns three meals with item price, delivery fee, total and the reason. A meal is never shown if its total is above the budget. |
| **Pocket Tiffin** | Local tiffin providers with weekly menus, weekly and monthly plans, simulated checkout, pause, resume and cancel. |
| **SplitBite** | Group order with individual bills that add up exactly, simulated payments, and unpaid-participant handling (remind, host covers, remove). |
| **StudyFuel** (optional) | Curated bundles for exams, hackathons, projects and group study, using the same cart. |
| **Insights** | Business dashboard with illustrative KPIs, clearly labelled as invented. |

The business case, with evidence, assumptions and hypotheses kept separate, is in [`docs/CASE_SOLUTION.md`](docs/CASE_SOLUTION.md).

## Quick start

Requires **Node.js 20 or newer**.

```powershell
# from the project folder
npm run install:all     # installs backend and frontend dependencies
npm run dev             # starts the API on :4000 and the website on :5173
```

Open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | API and website together, with live reload |
| `npm test` | 41 automated tests (backend logic and end-to-end API journeys) |
| `npm run build` | Builds the website into `frontend/dist` |
| `npm start` | Runs the API and, if built, serves the website from one port (for example `http://localhost:4000`) |
| `npm run smoke -- <URL>` | Smoke test against a deployed copy |

Copy `.env.example` to `.env` only if you want to change a setting. **No API keys are needed**, and none are stored in this repository.

## Deploy (Vercel, one project)

```powershell
npm install -g vercel
vercel login
vercel          # preview
vercel --prod   # production
node tests/smoke-deployed.mjs https://YOUR-PROJECT.vercel.app
```

`vercel.json` builds the frontend, serves it as static files and runs the API as a serverless function at `/api`. Any Node host also works: build with `npm install && npm install --prefix frontend && npm run build`, then start with `npm start`.

**Deployment status:** _not yet deployed_. The team fills in the live URL here after the first deployment.

Live demo: _(add URL)_

## Project layout

```
api/index.js          Vercel entry for the API
backend/src/          Express app, routes and business logic
  services/           recommender, nlParser, tiffin, splitCalc, orders
frontend/src/         React app: pages, components, state, API client
data/                 Mock datasets (each file says it is mock)
tests/                Automated tests and a deployed-site smoke test
docs/                 Case solution, requirements, journeys, architecture,
                      validation plan, team plan, pitch
submission/           Final submission checklist
```

## Documents

| Document | Purpose |
|---|---|
| [`docs/CASE_SOLUTION.md`](docs/CASE_SOLUTION.md) | Complete business case |
| [`docs/PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md) | Requirements with acceptance criteria |
| [`docs/USER_JOURNEYS.md`](docs/USER_JOURNEYS.md) | Journeys and error states |
| [`docs/TECHNICAL_ARCHITECTURE.md`](docs/TECHNICAL_ARCHITECTURE.md) | Architecture, API, algorithms, deployment |
| [`docs/VALIDATION_PLAN.md`](docs/VALIDATION_PLAN.md) | How to collect and record real student feedback |
| [`docs/TEAM_EXECUTION_PLAN.md`](docs/TEAM_EXECUTION_PLAN.md) | Who owns what, Git workflow, PowerShell commands |
| [`docs/PITCH_SCRIPT.md`](docs/PITCH_SCRIPT.md), [`docs/PITCH_DECK_OUTLINE.md`](docs/PITCH_DECK_OUTLINE.md) | Pitch |
| [`submission/CHECKLIST.md`](submission/CHECKLIST.md) | Final submission checklist |

## Data and images

- All data in `data/` is mock or illustrative. `data/kpis.json` is **invented** to demonstrate the dashboard.
- Photographs are public Unsplash images referenced by URL (see `data/image-sources.json`). If an image cannot load, the page shows a labelled tile instead. Credit photographers before submission; see https://unsplash.com/license.

## What is and is not built

**Built and tested:** the budget rule, ranking, natural-language parsing, tiffin plans with pause and resume, split bills with exact paise arithmetic and unpaid handling, cart pricing, validation and error states, persistent demo state, and eight responsive screens.

**Not built:** real Swiggy integration, real payments, accounts, joining a group from a friend's phone (SplitBite runs on one device in the demo), server-side subscription storage, notifications, and any research results. See section 12 of [`docs/TECHNICAL_ARCHITECTURE.md`](docs/TECHNICAL_ARCHITECTURE.md).

## Team

Palak Chandak, Palak Nagar and Rahee Bhoomkar. See [`docs/TEAM_EXECUTION_PLAN.md`](docs/TEAM_EXECUTION_PLAN.md) for ownership.

## Look and feel (redesign)

- Visual system: ink indigo, lavender paper, orange actions, rupee-note accents. Bricolage Grotesque and Figtree, self-hosted via `@fontsource`, so there are no third-party font requests.
- Illustrations (rider, tiffin mascot, thali, friends, skyline) are inline SVG in `frontend/src/components/art.jsx`. Icons come from `lucide-react`.
- Motion respects `prefers-reduced-motion`.
- Social preview: set the `SITE_URL` env var at build time (Vercel's production URL is picked up automatically) so `og:image` is absolute.
- To regenerate `og-image.png` and the app icons, screenshot the landing hero at 1200x630 and render `public/favicon.svg` at 180, 192 and 512 px.
