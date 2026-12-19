# Product Requirements: Swiggy POCKET

Owner of this document: Palak Nagar. Reviewers: Palak Chandak, Rahee Bhoomkar.

POCKET is a student concept for Swiggy, not an announced Swiggy product. All restaurant, tiffin and price data is mock data. All payments and orders are simulated. See `docs/CASE_SOLUTION.md` for the business case and evidence labels.

## 1. Goal

Help a student eat well within a stated budget by putting the total price first, then moving repeat and group demand into formats that are cheaper for the student and healthier for the platform.

**Primary outcome (to be measured in a pilot):** net incremental orders per student versus a control group, with budget adherence at 100 percent.

## 2. Users

Four proto-personas (hypotheses, see case solution section 3): hostel first-year, day scholar, shared-flat final-year student, and club or hackathon organiser. Secondary users: restaurants, tiffin providers, Swiggy operations (admin view).

## 3. Scope

**In scope (prototype):** landing and onboarding, AI Meals, results, Tiffin, SplitBite, StudyFuel, cart and confirmation, insights dashboard.
**Out of scope:** real Swiggy APIs, real payments, real accounts and authentication, real-time multi-device group sync, delivery tracking, provider and restaurant back offices, push or SMS reminders, ratings submission, refunds.

## 4. Functional requirements

Each requirement has an acceptance test. "Auto" means an automated test exists in `tests/`. "Browser" means it was checked in a real browser journey (see `submission/CHECKLIST.md`).

### 4.1 Onboarding (owner: Palak Chandak)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-O1 | Collect name, optional college, usual budget, meals per day, diet | Valid input saves a profile and opens AI Meals | Browser |
| FR-O2 | Validate input | Name must be 2 to 30 characters; budget must be a whole number from 20 to 2000; errors appear next to the field | Browser |
| FR-O3 | Keep profile on this device | Profile survives a reload; "Reset demo data" clears it | Browser |

### 4.2 Pocket AI Meals (owner: Palak Chandak)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-M1 | Budget input by slider (20 to 300, step 5) and by typing (20 to 2000) | Both stay in sync; out-of-range values show an error | Browser, Auto |
| FR-M2 | Collect hunger (light, medium, heavy), diet, meal type, time limit | All four are sent to the engine | Auto |
| FR-M3 | Natural language input | "veg lunch under 120, quick" gives budget 120, veg, lunch, 30 minutes; text overrides controls; the interface shows what was understood | Auto, Browser |
| FR-M4 | **Never recommend an item whose total exceeds the budget** | For every tested combination, total (item price plus delivery fee) is at most the budget; a total exactly equal to the budget is allowed | Auto (1,000+ combinations and a boundary test) |
| FR-M5 | Return up to three meals ranked by affordability (35%), relevance (45%), availability (20%) | Ranks 1 to 3 are in descending score; picks come from different restaurants where possible | Auto |
| FR-M6 | Each result shows item price, estimated delivery fee, total payable, budget left, reason and sub-scores | All fields visible on every card | Browser, Auto |
| FR-M7 | Exclude unavailable items and honour diet, meal type and time limit | Rajma Chawal (marked unavailable) never appears | Auto |
| FR-M8 | Empty state | If nothing fits, show the lowest total for the preferences as a number only, never an over-budget item | Auto, Browser |
| FR-M9 | Fewer than three results | Show how many fit | Auto |
| FR-M10 | Continue the journey | "Make it weekly" opens Tiffin filtered to the budget and diet; "Split this" opens SplitBite with the restaurant and meal prefilled | Browser |
| FR-M11 | Disclose mock data | A notice on results; a banner on every page | Browser |

### 4.3 Pocket Tiffin (owner: Palak Nagar)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-T1 | List providers with area, rating, diet type, speciality, per-meal price | Five mock providers shown | Browser |
| FR-T2 | Filter by diet and maximum per-meal price | Results narrow; empty state offers "clear filters" | Auto (filtering), Browser (empty state not yet exercised) |
| FR-T3 | Show the weekly lunch and dinner menu, Monday to Saturday | Table on the provider panel | Browser |
| FR-T4 | Show lunch, dinner and both plans, weekly and monthly | Six plans per provider; monthly carries the assumed 5% discount | Auto |
| FR-T5 | Simulated checkout | Choose plan, start date (today up to 30 days ahead), payment method; success creates a subscription labelled simulated | Auto, Browser |
| FR-T6 | Simulated payment failure | The checkbox "simulate a payment failure" shows an error and creates nothing | Auto |
| FR-T7 | Service days | Sundays are skipped for start and end dates | Auto |
| FR-T8 | Pause | Weekly plans allow 2 days and monthly plans allow 6; pausing extends the end date; exceeding the allowance is rejected | Auto, Browser |
| FR-T9 | Resume | Resuming early gives back unused pause days and restores the end date | Auto, Browser |
| FR-T10 | Cancel | Status becomes cancelled; a cancelled plan cannot be paused | Auto |
| FR-T11 | "My subscriptions" | Subscriptions persist on this device with status and dates | Browser |

### 4.4 SplitBite (owner: Rahee Bhoomkar)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-S1 | Create a group | Group name 2 to 40 characters, host name 2 to 30, one restaurant; shows an invite code | Browser |
| FR-S2 | Add friends | Name 2 to 30 characters, no duplicates, up to 12 people | Browser (the 12 person limit is enforced in code but not separately tested) |
| FR-S3 | Each person adds items | "Ordering as" selects the person; quantity 1 to 10; unavailable items are blocked | Browser, Auto |
| FR-S4 | Shared items | An item can be shared equally among everyone | Auto |
| FR-S5 | Individual bills | Each bill is the person's items plus an equal share of the delivery fee; bills sum exactly to the group total (calculated in paise) | Auto |
| FR-S6 | Consolidated summary | Food subtotal, delivery, group total, paid, covered, pending | Browser |
| FR-S7 | Delivery rule and minimum order | Free delivery above the restaurant threshold; progress bar to the minimum order | Auto, Browser |
| FR-S8 | Simulated separate payments | Each person with a bill can "pay"; labelled simulated | Browser |
| FR-S9 | **Unpaid participant handling** | The host can remind (maximum 3), cover the share (creates an "owes the host" note), or remove the person (their items drop out and totals are recalculated); the host cannot remind, cover or remove themselves | Auto, Browser |
| FR-S10 | Order placement | Blocked while anyone with a bill is pending, or below the minimum order, or with no items; success shows a confirmation with each bill and any settle-up notes | Auto, Browser |
| FR-S11 | Server-side prices | The client cannot send a price | Auto |

### 4.5 StudyFuel, optional (owner: Rahee Bhoomkar)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-F1 | Curated bundles by occasion | Exam, hackathon, project and group study; six bundles | Auto, Browser |
| FR-F2 | Bundle price equals sum of its items | No hidden discount | Auto |
| FR-F3 | Add to the same cart | Bundle appears as a line in the cart | Browser |
| FR-F4 | Per-person view | Shows the approximate price per person against the student's budget | Browser |
| FR-F5 | Group bundles link to SplitBite | "Split with the group" shown when a bundle serves more than one | Browser |

### 4.6 Cart and confirmation (owner: Palak Nagar)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-C1 | One cart for meals and bundles | Quantity 1 to 10; persists on this device | Browser |
| FR-C2 | Server prices the cart | Delivery fee per restaurant; free above the restaurant's threshold; client prices ignored | Auto |
| FR-C3 | Budget awareness | Notice if the cart total is over the last search budget | Browser |
| FR-C4 | Simulated payment | UPI, card or cash; failure keeps the cart | Auto, Browser |
| FR-C5 | Confirmation | Labelled simulated; shows lines, totals, estimated time, payment method | Browser |
| FR-C6 | Empty cart | Friendly state with links | Browser |

### 4.7 Insights dashboard (owner: Rahee Bhoomkar)

| ID | Requirement | Acceptance | Verified |
|---|---|---|---|
| FR-A1 | Show KPIs with definitions | Five headline KPIs, each with a definition | Browser |
| FR-A2 | Label as illustrative | A notice at the top and in chart titles | Browser |
| FR-A3 | Charts | Weekly orders, budget bands, product mix, unpaid handling | Browser |
| FR-A4 | Live counts from this device | Simulated orders and subscriptions from this demo | Browser |

## 5. Non-functional requirements

| ID | Requirement | Status |
|---|---|---|
| NFR-1 | Responsive: desktop first, usable at 390 px wide without sideways scrolling | Checked in a browser on eight screens |
| NFR-2 | Accessibility: labelled form fields, visible keyboard focus, text contrast at least 4.5:1, state not conveyed by colour alone, reduced-motion respected | Contrast measured (lowest pair 4.8:1 after one fix); full screen-reader test not done |
| NFR-3 | Validation and error states on every form; errors in plain language | Done |
| NFR-4 | No secrets in the repository; `.env.example` only | Done |
| NFR-5 | Payments and orders always labelled simulated | Done |
| NFR-6 | Works without any external API key | Done |
| NFR-7 | Deployable to Vercel as one project | Configured, **not yet verified on Vercel** |
| NFR-8 | Performance: the production JavaScript bundle is about 75 kB gzipped | Measured at build time |

## 6. Design requirements

| Rule | How it is applied |
|---|---|
| Orange and warm brown palette | Brand orange `#fc8019`, deep orange `#c2410c` for actions, ink brown `#2b1810`, bark `#5c3a21`, sand and cream backgrounds |
| White or black text by contrast | White on deep orange (5.2:1) and on ink (16.9:1); ink on brand orange (6.6:1) |
| No gradients | None in styles or markup |
| No pill buttons, no excessive rounding | Buttons 3 px radius, cards 4 px |
| No em dashes | Scanned across all code, data and documents |
| Restrained shadows | One 1 px soft shadow on cards |
| Typography | Fraunces for headings, Manrope for body, with serif and system fallbacks |
| No floating decoration, no heavy animation | None used; motion is off with the reduced-motion setting |
| Photography | Public Unsplash food photos used by URL, with a labelled fallback tile when an image cannot load |
| Branding | Original POCKET wordmark and a visible "student concept, not an official Swiggy product" banner |

## 7. Data

Mock datasets in `/data`: `restaurants.json` (8), `menu-items.json` (36 items), `tiffin.json` (5 providers, 30 plans), `bundles.json` (6), `kpis.json` (illustrative), `image-sources.json` (photo URLs). Each file states that it is mock or illustrative.

## 8. Analytics events (for a real pilot)

`search_submitted`, `results_shown`, `result_added_to_cart`, `make_it_weekly_clicked`, `split_this_clicked`, `order_placed`, `subscription_started`, `subscription_paused`, `subscription_resumed`, `group_created`, `group_member_added`, `group_payment_made`, `group_reminder_sent`, `group_share_covered`, `group_member_removed`, `group_order_placed`. The prototype does not send events; the list defines what a pilot must record.

## 9. Open questions

1. Does Swiggy's current Group Ordering already support per-person payment?
2. Why did Swiggy Daily change or end, if it did?
3. What is the real last-mile cost for a campus delivery and for a batched tiffin drop?
4. What payment-collection rules apply to SplitBite?
5. What price cap defines a "student meal"?
6. How should reminders be delivered (push, SMS, in-app)?
