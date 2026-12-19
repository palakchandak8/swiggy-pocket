<div align="center">

<img src="assets/banner.svg" alt="Swiggy POCKET: More food. Less budget stress." width="100%" />

<br/>

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_POCKET-FC8019?style=for-the-badge&logo=vercel&logoColor=white)](https://swiggy-pocket-frontend.vercel.app/)
[![Concept](https://img.shields.io/badge/Swiggy-Student_Concept-FC8019?style=for-the-badge)](#-disclaimer)
[![Challenge](https://img.shields.io/badge/Food_for_Thought-Challenge_2.0-3730A3?style=for-the-badge)](#)

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node](https://img.shields.io/badge/Node.js_20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Tests](https://img.shields.io/badge/tests-41_passing-22C55E?style=flat-square)
![API Keys](https://img.shields.io/badge/API_keys-none_needed-6366F1?style=flat-square)

### **Set a budget → get a meal → subscribe if it repeats → split it if friends join.**

[**Try the live demo**](https://swiggy-pocket-frontend.vercel.app/) · [Business case](docs/CASE_SOLUTION.md) · [Quick start](#-quick-start) · [How it works](#-how-it-works)

</div>

---

> [!IMPORTANT]
> <a id="-disclaimer"></a>
> **Concept prototype.** POCKET is a student concept for Swiggy. It is not an announced or launched Swiggy product and does not use any Swiggy API. Restaurants, menus, tiffin providers, prices, fees and dashboard figures are **mock data**. Every payment, order and subscription is **simulated**. No money moves and no one receives an order.

## 💡 The idea

Students decide how much to spend first. Food apps decide what to show first, and reveal the full total last.

**POCKET reverses the order.**

| 😵 Today | 😌 With POCKET |
|---|---|
| Browse hundreds of options | Start with **your budget** |
| Fees and taxes appear at checkout | **Item + delivery = total**, shown up front |
| Over budget? Too late, you're at the payment screen | A meal above your budget is **never shown** |
| Splitting with friends happens in a chat | **Exact bills** per person, built in |
| Daily food costs add up | **Tiffin plans** for meals that repeat |

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🤖 Pocket AI Meals
A budget slider, or plain text like *"veg lunch under 120, quick"*. Returns **three ranked meals** with item price, delivery fee, total and the reason each was picked.

</td>
<td width="50%" valign="top">

### 🍱 Pocket Tiffin
Local tiffin providers with weekly menus, weekly and monthly plans, simulated checkout, and **pause, resume and cancel**.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🧾 SplitBite
Group ordering where each person's bill **adds up exactly** to the order total. Simulated payments, plus handling for a friend who hasn't paid: **remind, host covers, or remove**.

</td>
<td width="50%" valign="top">

### 📚 StudyFuel
Curated bundles for **exams, hackathons, project deadlines and group study**, using the same cart.

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### 📊 Insights
A dashboard showing **how success would be measured**, using clearly labelled illustrative figures.

</td>
</tr>
</table>

The full business case, with sources, unit economics, pilot plan and risks, is in [`docs/CASE_SOLUTION.md`](docs/CASE_SOLUTION.md).

## 🚀 Quick start

Requires **Node.js 20 or newer**.

```bash
npm run install:all     # installs backend and frontend dependencies
npm run dev             # API on :4000, website on :5173
```

Open **http://localhost:5173**. No API keys are needed and none are stored in this repository.

| Command | What it does |
|---|---|
| `npm run dev` | API and website together, with live reload |
| `npm test` | 41 automated tests: business rules and end-to-end API journeys |
| `npm run build` | Builds the website into `frontend/dist` |
| `npm start` | Runs the API and, if built, serves the website from one port |
| `npm run smoke -- <URL>` | Smoke test against a deployed copy |

## 🧠 How it works

```mermaid
flowchart TD
    A["🖥️ Browser<br/>React + Tailwind<br/><i>demo state in localStorage</i>"] --> B["⚙️ REST API<br/>Express<br/><i>same code runs locally and on Vercel</i>"]
    B --> C["recommender.js + nlParser.js<br/>budget-first ranking, text parsing"]
    B --> D["tiffin.js<br/>plans, pause, resume<br/>Mon to Sat service"]
    B --> E["splitCalc.js<br/>exact bills, unpaid handling"]
    B --> F["orders.js<br/>cart pricing, simulated checkout"]
    C --> G[("🗂️ Mock datasets (JSON)<br/>8 restaurants · 36 menu items<br/>5 tiffin providers · 6 bundles")]
    D --> G
    E --> G
    F --> G

    style A fill:#EEF2FF,stroke:#3730A3,color:#1E1B4B
    style B fill:#FFF7ED,stroke:#FC8019,color:#7C2D12
    style G fill:#F5F3FF,stroke:#6366F1,color:#1E1B4B
```

### Design guarantees

| | Guarantee | How it's enforced |
|---|---|---|
| 🔒 | **The server owns every price** | The client cannot send its own price, and tests check this. |
| 💰 | **The budget rule comes before ranking** | Item price + delivery fee must be at or below the budget. An automated test checks **1,000+ combinations** of budget, diet, meal type and hunger. |
| 🧮 | **Split bills are exact** | Amounts are calculated in whole **paise**, so individual bills always sum to the group total. |
| 🔍 | **The recommender is explainable** | Every result shows its reason and sub-scores. |

### Ranking weights

```
Affordability  ███████░░░░░░░░░░░░░  35%
Relevance      █████████░░░░░░░░░░░  45%
Availability   ████░░░░░░░░░░░░░░░░  20%
```

## 🛠️ Tech stack

| Layer | Tools |
|---|---|
| **Frontend** | React 18, React Router, Tailwind CSS, Vite, Lucide icons |
| **Backend** | Node.js 20, Express |
| **Hosting** | Vercel (static site plus serverless API) |
| **Testing** | Node's built-in test runner |

## ☁️ Deploy

The project deploys to Vercel as a single project. `vercel.json` builds the frontend, serves it as static files and runs the API as a serverless function at `/api`.

1. Import the repository in Vercel.
2. Framework Preset: **Other**. Leave Root Directory empty.
3. Deploy.

<details>
<summary><b>Command line alternative</b></summary>

```bash
npm install -g vercel
vercel --prod
node tests/smoke-deployed.mjs https://your-project.vercel.app
```

Any Node host also works: `npm install && npm install --prefix frontend && npm run build`, then `npm start`.

</details>

## 🗂️ Project layout

```
api/index.js          Vercel entry for the API
backend/src/          Express app, routes and business logic
  services/           recommender, nlParser, tiffin, splitCalc, orders
  routes/             meals, tiffin, split, misc
frontend/src/         React app: pages, components, state, API client
data/                 Mock datasets (each file says it is mock)
tests/                Automated tests and a deployed-site smoke test
docs/                 Case solution, requirements, journeys, architecture,
                      validation plan, pitch
submission/           Final submission checklist
assets/               README banner
```

## 📚 Documentation

| Document | Contents |
|---|---|
| [`docs/CASE_SOLUTION.md`](docs/CASE_SOLUTION.md) | Complete business case with sources |
| [`docs/PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md) | Requirements with acceptance criteria |
| [`docs/USER_JOURNEYS.md`](docs/USER_JOURNEYS.md) | Journeys and error states |
| [`docs/TECHNICAL_ARCHITECTURE.md`](docs/TECHNICAL_ARCHITECTURE.md) | Architecture, API, algorithms, deployment |
| [`docs/VALIDATION_PLAN.md`](docs/VALIDATION_PLAN.md) | Pilot measurement and student research plan |
| [`docs/PITCH_SCRIPT.md`](docs/PITCH_SCRIPT.md), [`docs/PITCH_DECK_OUTLINE.md`](docs/PITCH_DECK_OUTLINE.md) | Pitch |
| [`submission/CHECKLIST.md`](submission/CHECKLIST.md) | Submission checklist |

## 🎯 Scope

| ✅ Built and tested | 🗺️ Proposed for production, not in the prototype |
|---|---|
| Budget rule | Live Swiggy menus and delivery |
| Ranking and natural-language parsing | Real payments |
| Tiffin plans with pause and resume | Accounts and student verification |
| Exact split bills with unpaid handling | SplitBite joining from each friend's own phone (the demo runs one group on one device) |
| Cart pricing, validation and error states | Server-side subscription storage |
| Persistent demo state | Notifications |
| Eight responsive screens | |

Section 4 of the [case solution](docs/CASE_SOLUTION.md) describes each production item.

## 🎨 Data and images

- All data in `data/` is mock or illustrative. `data/kpis.json` is invented to demonstrate the dashboard layout.
- Photographs are public [Unsplash](https://unsplash.com/license) images referenced by URL (see `data/image-sources.json`). If an image cannot load, the page shows a labelled tile instead.
- **Visual system:** ink indigo, lavender paper, orange actions, rupee-note accents. Bricolage Grotesque and Figtree are self-hosted through `@fontsource`, so there are no third-party font requests. Illustrations are inline SVG, and motion respects `prefers-reduced-motion`.

| Ink indigo | Lavender paper | Action orange |
|:---:|:---:|:---:|
| ![#1E1B4B](https://img.shields.io/badge/-%231E1B4B-1E1B4B?style=flat-square) | ![#EEF2FF](https://img.shields.io/badge/-%23EDE9FE-EDE9FE?style=flat-square) | ![#FC8019](https://img.shields.io/badge/-%23FC8019-FC8019?style=flat-square) |

## 👩‍💻 Team

**Palak Chandak** · **Palak Nagar** · **Rahee Bhoomkar**

<div align="center">

<br/>

*Built for students who count every rupee.* 🍛

</div>
