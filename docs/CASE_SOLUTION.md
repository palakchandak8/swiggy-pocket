# Swiggy POCKET: Complete Case Solution

**More food. Less budget stress.**

Food for Thought Challenge 2.0 | Team: Palak Chandak, Palak Nagar, Rahee Bhoomkar

> **Status of this document.** POCKET is a student concept for Swiggy. It is not an announced or launched Swiggy product. The prototype uses mock restaurants, mock tiffin providers and simulated payments. No campus research has been done yet, so every statement about student behaviour is a hypothesis, and the team says so throughout. This document does not contain any market-size or survey statistic, because we have none.

## How to read the evidence labels

Every important claim in this document carries one of three labels.

| Label | Meaning | Example |
|---|---|---|
| **[Evidence]** | Verified from a cited public source, or from the prototype's own code and automated tests. | "Swiggy Daily launched in 2019 as a subscription app for homestyle meals." |
| **[Assumption]** | A number or condition the team chose so the model can be calculated. It is not a fact and it must be validated. | "Commission is 20 percent of food value." |
| **[Hypothesis]** | A belief about students, merchants or operations that the team has not tested yet. | "Students learn the real total only at checkout and find that stressful." |

If a sentence has no label, it is a definition, a design decision or a description of the prototype.

---

## 1. Executive summary

Indian college students order food with a fixed amount in mind, but food apps ask them to choose a restaurant and a dish first and reveal the total, with fees, last. **[Hypothesis]** POCKET reverses the order. The student states a budget, and the app shows only meals where *item price plus delivery fee* is at or below that budget.

POCKET is one loop, not four features:

> **Set a budget, get a meal, subscribe if it repeats, split it if friends join.**

- **Pocket AI Meals** turns a budget (slider or plain text such as "veg lunch under 120, quick") into three ranked meals, each with item price, delivery fee, total and the reason it was picked. **[Evidence]** The prototype never returns an item whose total exceeds the budget, and an automated test checks more than 1,000 budget and preference combinations.
- **Pocket Tiffin** moves repeat meals to weekly or monthly plans from local providers, with pause and resume.
- **SplitBite** lets a group order together, gives each person an individual bill, and handles the friend who has not paid.
- **StudyFuel** (optional) offers curated bundles for exams, hackathons, project deadlines and group study.

**The key business insight.** Our illustrative model (section 14) suggests that a single small delivery order can lose money for the platform, while a shared group delivery and a tiffin subscription can earn a positive contribution. **[Assumption]** So POCKET is designed so that AI Meals acts as the friendly entry point, and the product steers repeat and group demand toward the formats with better economics. That claim depends on assumed costs and must be confirmed with real Swiggy cost data.

**The ask.** A time-boxed campus pilot at one campus (section 18) with explicit go and no-go gates, before any wider rollout.

---

## 2. Problem statement

**Students have limited and unpredictable food budgets, yet the discovery flow of food apps starts from browsing, not from affordability.**

Three problems follow from that:

1. **Price comes last.** **[Hypothesis]** A student must open restaurants, add items and reach checkout before learning the real total including delivery and fees. If it is too high, the effort is wasted.
2. **Small orders are expensive per rupee.** **[Hypothesis]** Delivery fees and minimum order values weigh more heavily on a 60 to 120 rupee meal than on a larger order. **[Evidence]** In the prototype's mock data, delivery fees of 10 to 30 rupees are about 17 to 50 percent of a 60 rupee item. These fees are illustrative, not Swiggy's real fees.
3. **Group ordering is socially awkward.** **[Hypothesis]** One person pays and then chases friends for their share, and small groups give up. **[Evidence]** Swiggy has a Group Ordering feature, but the Swiggy blog post we read does not describe per-person payment splitting (section 13). We have not verified the current app.

**What we do not claim.** We do not claim how many students feel this, how often, or how much they spend. That is what the validation plan is for.

---

## 3. Student personas

> These are **proto-personas**. They are **[Hypothesis]**: they were written from the team's own experience as students, not from interviews. Part of the validation plan is to confirm, merge, split or discard them using real interviews.

| | **Aarav, hostel first year** | **Meera, day scholar** | **Kabir, shared flat, final year** | **Ishita, club and hackathon lead** |
|---|---|---|---|---|
| Situation | Lives in a hostel, mess food, monthly allowance | Commutes, eats on campus and at home | Shares a flat, cooks inconsistently | Organises events and study nights |
| Food budget pattern | Tight, uneven through the month | Small daily lunch and snack budget | Moderate, mixed with groceries | Spends other people's money, needs clarity |
| Main need | Cheap, filling dinner when mess fails | Predictable lunch cost | A reliable weekday meal plan | Order for 5 to 15 people without chasing money |
| Best POCKET entry | AI Meals, then Tiffin | AI Meals snack and lunch | Tiffin | SplitBite and StudyFuel |
| Key risk | Delivery fee kills the order | Delivery time versus class timetable | Tiffin quality and consistency | Unpaid shares |

## 4. Unmet needs and user journey

**Unmet needs (all [Hypothesis]).**

| # | Need | Today (hypothesis) | POCKET answer |
|---|---|---|---|
| N1 | Know the total before browsing | Browse first, total last | Budget first, totals on every result |
| N2 | Eat well on small, uneven budgets | Choice is price-blind | Ranking uses affordability, portion and availability |
| N3 | A cheaper way to eat the same meal often | Repeat single orders | Tiffin plans, with pause and resume |
| N4 | Share a delivery without awkward money chasing | One payer, manual follow-up | Individual bills, simulated individual payment, unpaid handling |
| N5 | Food for long study or event nights | Improvised orders | Curated StudyFuel bundles |

**End-to-end journey.** The full step-by-step journeys, including error states, are in `docs/USER_JOURNEYS.md`. In short:

`Onboard (budget, diet)` → `AI Meals (3 options with totals)` → `Add to cart or "Make it weekly" or "Split this"` → `Tiffin subscribe or SplitBite group` → `Simulated payment` → `Confirmation` → `Repeat`.

---

## 5. Research and validation plan (summary)

The complete plan, with interview guides, a survey template, a data log format and decision rules, is in `docs/VALIDATION_PLAN.md`.

| Stage | What | Output |
|---|---|---|
| 1. Interviews | 8 to 12 students across hostel, day scholar and shared-flat groups; 3 to 5 tiffin providers; 3 to 5 nearby restaurants | Confirmed, changed or rejected pain points |
| 2. Survey | A short form for roughly 60 to 100 students on one campus | Frequency, typical budget, fee sensitivity, interest in each feature |
| 3. Concept test | Students use the prototype with a task script | Task success, time, confusion points |
| 4. Merchant check | Merchants review the commission, pause and menu-update assumptions | Viable terms or new terms |

Evidence we collect is recorded in a shared log with date, source type, quote and the hypothesis it supports or contradicts. Nothing is reported as a finding until it is in that log.

---

## 6. Proposed solution and feature breakdown

| Feature | What the student does | Key rule | Status in prototype |
|---|---|---|---|
| **Pocket AI Meals** | Sets a budget by slider or text, picks hunger, diet, meal and time limit | Total (item plus delivery) is never above budget | Working, tested |
| **Pocket Tiffin** | Compares providers, reads weekly menus, subscribes, pauses, resumes, cancels | Pause days are limited and extend the end date | Working, tested, simulated checkout |
| **SplitBite** | Creates a group, adds friends, each adds items, sees individual bills | Individual bills sum exactly to the order total, to the paisa | Working on one device, tested |
| **StudyFuel** | Picks an occasion, adds a bundle to the same cart | Bundle price equals the sum of item prices | Working, tested |
| **Cart and confirmation** | One cart, delivery fee per restaurant, simulated payment | Failure path keeps the cart | Working, tested |
| **Insights dashboard** | Reads illustrative KPIs with definitions | Clearly labelled illustrative | Working, invented numbers |

The prototype is **[Evidence]**: the 41 automated tests and the browser journeys described in `docs/TECHNICAL_ARCHITECTURE.md` and `submission/CHECKLIST.md`.

## 7. Product architecture and workflows

A React single-page app calls a small REST API. All business rules, including budget filtering, split calculation and pause rules, run on the server, so the interface cannot bypass them. The details, with an API table, are in `docs/TECHNICAL_ARCHITECTURE.md`.

```
Student browser (React, Tailwind)
   | demo state in localStorage: profile, cart, orders, subscriptions, group
   v
REST API (Express, same code locally and as a Vercel function)
   |-- recommender.js + nlParser.js   budget-first ranking
   |-- tiffin.js                      plans, pause, resume (Mon to Sat service)
   |-- splitCalc.js                   exact bills, unpaid handling
   |-- orders.js                      cart pricing, simulated checkout
   v
Mock datasets (JSON): restaurants, menus, tiffin providers, bundles, KPIs
```

**Workflow rule:** the server recalculates every price from its own data. A client cannot send its own price, and tests check this.

## 8. AI recommendation logic and sample scenarios

**Step 1: read the request.** A rule-based parser extracts budget, diet, meal type, hunger and a time limit from text. Text overrides the sliders. No API key is needed, so the demo cannot fail on a network call. (A language model could replace the parser later, but the ranking would stay the same.)

**Step 2: hard filters, in this order.** Item available, matches diet, matches meal type, within the time limit, and **item price plus delivery fee at or below budget.** Anything that fails is removed before ranking, so it cannot be shown by mistake.

**Step 3: score what is left.**

| Component | Weight | Meaning |
|---|---|---|
| Affordability | 35% | Share of the budget left unspent |
| Relevance | 45% | Portion size matched to hunger, meal-type fit, restaurant rating |
| Availability | 20% | Stock level and estimated delivery time |

**Step 4: choose three.** Prefer different restaurants so the student sees variety, then order by score. Every result shows its price breakdown, a plain-language reason and its three sub-scores.

> These weights are **[Assumption]**. They are design choices that make the behaviour explainable. They have not been tuned on real data.

**Sample scenarios** (generated by the prototype; mock data):

| Input | What the engine does | Example output |
|---|---|---|
| Budget 120, veg, lunch, quick | Removes non-veg, non-lunch and slow items, then anything with total above 120 | Three veg lunches with totals from 65 to 85 (for example Dal Khichdi with Papad at 65) |
| Budget 55, snack, light, veg | Total must be 55 or less | Vada Pav (2) at exactly 55 is allowed; at budget 54 it is excluded (tested) |
| Budget 25 | Nothing fits | An empty state that says the lowest total for these preferences is higher, and shows no over-budget item |
| "starving, 150, chicken dinner" | Reads budget 150, heavy hunger, non-veg, dinner | Heavy portions only, total at most 150 |

## 9. Tiffin subscription business model

**Concept.** Local tiffin providers list daily lunch and dinner menus and weekly and monthly plans. A student subscribes, and can pause when going home or during exams.

| Element | Prototype design | Status |
|---|---|---|
| Plans | Weekly (6 service days) and monthly (26 service days); lunch, dinner or both | Design |
| Price | Per-meal price, delivery included; monthly carries an assumed 5% discount | **[Assumption]** |
| Service days | Monday to Saturday; Sundays are skipped | Design |
| Pause | Weekly 2 days, monthly 6 days; paused days extend the end date; resume early restores unused days | Design, tested |
| Order cut-off | Changes by 8:00 PM the previous day | **[Assumption]** |
| Provider fee | Platform takes 10% of plan price | **[Assumption]** |
| Delivery | Provider delivers within a small radius | **[Hypothesis]** |

**Why subscriptions matter to Swiggy (hypothesis).** A subscription turns an uncertain daily decision into a committed schedule, which can give predictable demand to providers and predictable revenue to the platform.

**Quality control (needed before any real launch).** Provider onboarding checks, a food-safety licence check by Swiggy's compliance team, daily menu upload, ratings, and a replace-or-refund rule when a meal is missed. These are not implemented and are listed as open items.

## 10. SplitBite payment and fulfilment flow

```
Host creates group -> picks one restaurant -> invites friends (code)
   -> each person adds own items (or shares an item with others)
   -> server computes bills: items + equal share of delivery, exact to the paisa
   -> each person pays own bill (simulated)
   -> UNPAID handling by host:
        remind (max 3) | host covers share (creates an "owes the host" note) | remove person and their items
   -> order can be placed only when no one with a bill is still pending
   -> confirmation shows each bill and the settle-up notes
```

**Design decisions.**

- Delivery fee and the restaurant minimum order are shared. The interface shows progress towards the minimum, since small groups often fail on it. **[Hypothesis]**
- Bills are calculated in whole paise so that individual bills always sum to the group total. **[Evidence]** (tested).
- Removing someone recalculates the order and may drop it below the minimum, which is then reported instead of silently failing. **[Evidence]** (tested).
- "Host covers" does not move money in the app. It creates a note that the friend owes the host. This is a deliberate limit, because real collection raises payment-compliance questions that Swiggy's finance and legal teams must answer.

**Prototype limit.** In the prototype, friends are added by the host and one device plays every role. Real joining from a friend's phone needs a shared database. That is the first production step.

## 11. StudyFuel optional extension

Six curated bundles for exams, hackathons, project deadlines and group study, using the same cart and, for group bundles, a "Split with the group" link. Bundle price equals the sum of its items, so POCKET does not discount it. Whether merchants would fund a bundle discount is a hypothesis to test in the pilot. StudyFuel is deliberately kept secondary: it should not take attention from the three core features.

---

## 12. Swiggy strategic alignment

POCKET is positioned as a student program inside Swiggy, not a separate company. The fit below is our reasoning, and it is a **[Hypothesis]** until Swiggy's own data confirms it.

| Swiggy direction (public) | How POCKET connects | Status |
|---|---|---|
| **[Evidence]** Swiggy has launched speed-led food products: Bolt (10 minute delivery, launched October 2024, 2,700+ restaurants in six cities at launch) and the Snacc app (reported January 2025) | POCKET is value-led rather than speed-led, so it targets students who may care more about the total than about minutes. Both can exist. | **[Hypothesis]** that these are different student needs |
| **[Evidence]** Swiggy offers a membership with free delivery, including Swiggy One Lite at Rs 99 (announced October 2023) | POCKET's delivery-fee transparency and shared delivery in SplitBite address the same fee pain from another angle. | Needs member-versus-non-member analysis |
| **[Evidence]** Swiggy launched Daily in 2019 for subscription homestyle meals | Pocket Tiffin revisits subscriptions with a student-specific wedge: campus-adjacent local providers and student-sized prices. | Current status of Daily not verified; the team must find out why it changed or ended, if it did |
| **[Evidence]** Swiggy has a Group Ordering feature | SplitBite extends the idea to individual bills and unpaid handling. | Must confirm whether per-person payment is already live |

**Why Swiggy might care (all hypotheses):**

1. **Early habit.** Students are at a stage when food-ordering habits form. If POCKET earns their trust at a low budget, they may keep ordering as their income grows.
2. **Frequency and off-peak demand.** Tiffin and study-night orders could fill non-peak hours for merchants.
3. **Merchant value.** Restaurants near campuses get predictable demand through subscriptions and group orders.
4. **Brand.** A transparent, student-friendly product may improve how young users see the brand.

**What POCKET must not do:** cannibalise higher-value orders without bringing new ones. The pilot must measure incremental orders, not only orders (section 19).

## 13. Competitor analysis (carefully qualified)

> Rule used here: we write only what the cited source says. "Not verified" means we did not read evidence either way. Absence of a feature in a source we read is not proof that the feature does not exist.

| Player | What public sources say **[Evidence]** | Not verified | Our position |
|---|---|---|---|
| **Swiggy Group Ordering** | Swiggy's own blog post says several people can add items to one shared order, and that people join through shared links or QR codes. The host can update the order. The post does not mention splitting payments. | Whether payment splitting exists in the current app; current limits | SplitBite focuses on individual bills, payment by each person and unpaid handling |
| **Swiggy Daily** | Launched 2019 as a subscription app for homestyle meals: daily, weekly or monthly plans, pause or skip, a zero delivery fee, meals from home chefs, tiffin services and organised vendors, first in Gurugram. | Whether it still operates, why it changed | Student-priced plans near campuses; we must learn from its history before the pilot |
| **Zomato Everyday** | Business Today (22 February 2023) reports a home-style meal service starting at Rs 89, in select areas of Gurgaon at launch. The article does not say whether it is a subscription. | Current status, price points today | Shows large platforms test home-style value food |
| **Swiggy One Lite, Bolt, Snacc** | See section 12. | Student usage | POCKET does not compete on speed |
| **Local tiffin and mess services** | No source read | Pricing, quality, delivery radius, how students find them | **[Hypothesis]** that discovery, payment and pausing are manual and informal |
| **Expense-splitting apps** | General knowledge only: expense-splitting apps exist. One headline we saw is "Want to split Swiggy bill with friends? Try Splitkaro" (NewsBytes), which we did not read in full. | Their reach among students | **[Hypothesis]** that people use outside tools because the food app does not split |
| **Other food and meal brands** | A search for budget-meal brands returned no usable source | Everything | Do not make claims until researched |

**Differentiation we can defend.** Not "nobody does this". Rather: *the combination* of budget-first discovery, repeat-meal plans and group bills in one student-focused flow, built on the platform's existing restaurant and delivery network. Whether students value this combination is the thing the pilot tests.

---

## 14. Revenue model and illustrative unit economics

### Revenue sources

| Source | How it earns | Status |
|---|---|---|
| Restaurant commission | A share of food value on AI Meals, SplitBite and StudyFuel orders | **[Assumption]** 20% |
| Customer delivery fee | Per delivery; shared in SplitBite | **[Assumption]** Rs 20 single, Rs 25 group |
| Tiffin platform fee | A share of subscription price | **[Assumption]** 10% |
| Merchant-funded offers | Merchants pay to run student bundles | **[Hypothesis]**, not in the MVP |
| Sponsored placement | Not used. It would conflict with "budget first" ranking. | Excluded |

### Assumptions behind the numbers

| ID | Assumption | Value used |
|---|---|---|
| A1 | Commission on food value | 20% |
| A2 | Delivery fee paid by customer | Rs 20 single order, Rs 25 group order |
| A3 | Last-mile cost to the platform per delivery | Rs 40 |
| A4 | Payment processing cost | 1.8% of the amount charged |
| A5 | Support cost | Rs 3 single order, Rs 5 group order |
| A6 | Tiffin platform fee | 10% of plan price |
| A7 | Tiffin delivery | Provider delivers, so no platform delivery cost |
| A8 | Support cost per tiffin subscription | Rs 10 per month |
| A9 | No discount or promotion funded by Swiggy | None |

**All of these are placeholders.** Swiggy holds the real values. The table shows how the model behaves, not what it will earn.

### Results (illustrative, per the assumptions above)

| Scenario | Revenue | Cost | Contribution |
|---|---|---|---|
| **A. Single order**, food Rs 100 | Commission 20.00 + fee 20.00 = **40.00** | Delivery 40.00 + payment 2.16 + support 3.00 = **45.16** | **-5.16 per order** |
| **B. SplitBite group of 4**, food Rs 400 in total, one delivery | Commission 80.00 + fee 25.00 = **105.00** | Delivery 40.00 + payment 7.65 + support 5.00 = **52.65** | **+52.35 per order**, +13.09 per person |
| **C. Tiffin, monthly lunch plan**, price Rs 1,482 | Fee 148.20 | Payment 26.68 + support 10.00 = **36.68** | **+111.52 per subscriber per month** |

### Sensitivity

| Question | Result |
|---|---|
| Single order: commission needed to break even | About 25.2% (at 15% the loss is Rs 10.16; at 25% it is Rs 0.16; at 30% a profit of Rs 4.84) |
| Single order: effect of delivery cost | Rs 30 gives +4.84; Rs 40 gives -5.16; Rs 50 gives -15.16 |
| Group size | 2 people: Rs 15.95 per order; 3: Rs 34.15; 4: Rs 52.35; 6: Rs 88.75 |
| Tiffin fee rate | 8%: Rs 81.88 per month; 10%: Rs 111.52; 15%: Rs 185.62 |
| Tiffin delivery | Contribution before delivery is Rs 111.52 per month, or about **Rs 4.29 per meal**. If the platform pays Rs 6 per meal for last-mile, the plan loses Rs 44.48 per month. |

### What this tells us

1. **A single small order is the weakest unit.** Under these assumptions it is near break-even at best. AI Meals should therefore guide students toward group and repeat formats, instead of being the main profit source.
2. **Sharing one delivery is the strongest lever.** That is a business reason, not only a social one, for SplitBite.
3. **Tiffin is only viable if delivery is cheap or provider-run.** The platform can afford about Rs 4.29 per meal of delivery cost, so batching or provider delivery is required. This is the most important number to check.
4. **Incrementality matters more than contribution per order.** If a student would otherwise place a Rs 250 order and now places a Rs 100 order, Swiggy loses revenue. The pilot must compare against a control (section 19).

## 15. Operational feasibility

| Area | Approach | Open question |
|---|---|---|
| Restaurants | Use existing partners near the campus; a "student meals" tag on items under a price cap | Will merchants accept lower-priced items being surfaced first? |
| Menu and stock | Item availability and stock level already exist in the data model | Real-time accuracy |
| Delivery | Use the existing delivery fleet; batch drops for SplitBite on one address | Hostel gate rules, handoff points |
| Tiffin providers | Lightweight onboarding; daily menu upload; Mon to Sat service; cut-off the evening before | Quality, licences, who delivers |
| Payments | Use Swiggy's existing payment stack; SplitBite collects each share before placing the order | Compliance for collecting from several payers; refunds for removed members |
| Support | Missed-meal and wrong-item flows for tiffin; unpaid-share disputes for groups | Support load |
| Technology | The prototype's rules are small enough to move into Swiggy's systems; the server already owns all business logic | Integration with live menus and pricing |

## 16. Merchant and provider onboarding

**Restaurants.**

1. Select merchants within delivery range of the pilot campus that already sell items at or below a student price band.
2. Offer: appear in budget-first results, visibility on a campus page, and participation in StudyFuel bundles. No new fees in the pilot.
3. Ask: keep stock status accurate, and honour delivery estimates.

**Tiffin providers.**

1. Identify 3 to 5 providers through campus visits and student recommendations.
2. Verify food-safety registration and kitchen hygiene (a Swiggy compliance step the team cannot perform).
3. Agree on a weekly menu format, pause policy, cut-off time and a trial week with a few students.
4. Collect feedback and ratings after each week, and remove a provider who misses quality or punctuality targets.

**Hypothesis to test with merchants:** that predictable subscription and group demand is worth a lower per-order commission. Interview questions are in `docs/VALIDATION_PLAN.md`.

## 17. Risks, limitations and mitigations

| # | Risk | Likelihood and impact (team judgement) | Mitigation |
|---|---|---|---|
| R1 | Single orders lose money (section 14) | High | Steer to group and tiffin; set a minimum item price for ranking; negotiate merchant terms |
| R2 | Cannibalisation of higher-value orders | Medium, high | Measure incrementality with a control group; stop if net orders fall |
| R3 | Merchant resistance to student pricing | Medium | Offer volume (subscriptions, groups) instead of discounts; keep the program opt-in |
| R4 | Tiffin quality or food-safety incident | Medium, severe | Provider vetting; licence checks; ratings; fast removal; refund policy |
| R5 | Tiffin delivery cost too high | Medium | Provider delivery, batching, hostel pickup points |
| R6 | Unpaid shares and disputes in SplitBite | Medium | Reminders, host cover, removal, clear "owes the host" notes; payment before order |
| R7 | Payment-collection compliance | Unknown | Legal and finance review; use Swiggy's payment partners; no custom wallet |
| R8 | Student privacy and consent | Medium | Collect the minimum data; explicit consent; follow India's data-protection law; avoid storing contact lists |
| R9 | Hostel logistics and exam-week peaks | Medium | Pickup points; predicted exam-week capacity |
| R10 | Recommendation feels like a discount trap | Low, medium | Always show the full total; no dark patterns |
| R11 | Prototype is only a prototype | Certain | Every screen says mock data and simulated payments |

**Limitations of this work.** No student or merchant research is done yet. Prices, fees and KPIs in the prototype are mock. SplitBite runs on one device. The deployed site has not been verified on Vercel at the time of writing (see `submission/CHECKLIST.md`). Competitor facts come from public articles dated 2019 to 2025 and may be out of date.

---

## 18. Campus pilot and nationwide scaling roadmap

Durations are proposals. Thresholds are **proposed team targets, not forecasts**, to be recalibrated after the baseline is measured.

| Phase | Timing (proposal) | What happens | Gate to continue |
|---|---|---|---|
| **0. Learn** | Weeks 1 to 3 | Run interviews and survey (`docs/VALIDATION_PLAN.md`); study Swiggy Daily history; refine hypotheses | **G0:** most interviewed students (proposal: 6 of 10) describe at least one core pain unprompted, and at least 2 merchants and 2 tiffin providers show interest |
| **1. Prepare** | Weeks 4 to 5 | Onboard 8 to 12 restaurants and 3 to 5 tiffin providers; connect real menus; legal and finance review of split payments | Compliance sign-off; merchant agreements |
| **2. Pilot** | Weeks 6 to 13 | Invite-only cohort at one campus (proposal: 200 to 500 students), control group on the usual app | **G1** (below) |
| **3. Cluster** | Following 3 months | Extend to 3 to 5 campuses in the same city; add self-serve provider onboarding | Unit economics positive at the cluster level |
| **4. Cities** | Following 6 to 12 months | Top student cities; local provider partnerships; ratings-driven quality | Retention and economics hold across cities |
| **5. National** | After that | A standard "student program" in the app, with campus calendars, exam-week features and partnerships | Sustained results across cities |

**G1 criteria (all proposals):** no recommended meal above budget (must be 100%); positive net incremental orders versus control; tiffin month-two retention and SplitBite completion at or above levels agreed with Swiggy before the pilot; student satisfaction at or above the agreed threshold; no unresolved food-safety incident; contribution per order, by format, at or above break-even on real costs.

**Stop rules.** Stop or redesign if net orders fall versus control, if a food-safety incident is mishandled, or if SplitBite disputes exceed an agreed level.

## 19. Success metrics and measurement methodology

### Metrics

| KPI | Definition | Source | Proposed use |
|---|---|---|---|
| Budget adherence | Share of recommended orders where total payable is at or below the stated budget | Order and search logs | Must equal 100% by design; any miss is a bug |
| Search-to-order conversion | Orders placed after an AI Meals search divided by searches | Event logs | Compare with usual app's browse-to-order conversion |
| Net incremental orders | Orders per student in pilot minus orders per student in control, same period | Orders for both cohorts | **Primary success measure** |
| Average order value | Mean total payable per meal order | Orders | Watch for a harmful drop (cannibalisation) |
| Weekly repeat rate | Students with 2 or more POCKET orders in a week divided by active students | Orders | Habit signal |
| Tiffin month-two retention | Monthly subscribers who renew divided by those who started | Subscriptions | Core tiffin viability |
| Tiffin pause rate | Paused days divided by plan days | Subscriptions | Understand real pause needs; tune policy |
| SplitBite completion | Group orders placed divided by groups started | Group events | Core split viability |
| Unpaid-share resolution | Share paid after reminder, covered by host, removed | Group events | Check that the unpaid flow works |
| Contribution per order by format | Revenue less variable cost, from real costs | Finance data | Confirms or rejects section 14 |
| Student satisfaction | Short in-app score and survey | Survey | Qualitative check |
| Merchant satisfaction | Interviews and renewal | Interviews | Qualitative check |

### Methodology

1. **Baseline first.** Measure the target campus's current ordering for at least 4 weeks before launch, or use the previous term.
2. **Control group.** Compare the pilot cohort with a similar group that does not get POCKET. Without a control, growth could come from seasons, exams or promotions.
3. **Instrument from day one.** Record events: search, result shown, add to cart, order, subscription start, pause, resume, group created, member added, payment, reminder, cover, remove.
4. **Separate learning from judging.** Interviews and surveys explain why. Logs show what happened. Do not report a finding from one source only.
5. **Document everything.** Every metric has a definition in this table before launch, and every change to a definition is logged.
6. **Privacy.** Use pseudonymous IDs for analysis, keep only needed fields, and ask for consent for research.

The dashboard screen in the prototype shows the layout for these metrics with **invented** numbers, clearly labelled.

---

## 20. Conclusion and pitch narrative

**The five-beat pitch (full script in `docs/PITCH_SCRIPT.md`).**

1. **Problem.** Students decide how much to spend first. Apps decide what to show first. The total comes last.
2. **Insight.** Flip the order: budget first.
3. **Product.** One loop: budget, meal, tiffin, split. Every result shows its true total, and nothing over budget is ever shown. The prototype proves that rule with more than 1,000 automated checks.
4. **Honest economics.** A single small order is thin. Shared deliveries and subscriptions are where the economics improve, and the product is built to steer toward them. The model is illustrative, and we say what Swiggy's real data must confirm.
5. **Ask.** One campus, eight to thirteen weeks, a control group and clear gates.

**Why this is credible.** It does not hide what it does not know. Every claim is labelled, every number has its assumption, and the prototype works end to end.

## 21. References and sources

Sources read or searched by the team's assistant on 17 and 18 December 2026. Facts from them were used only as stated in the evidence labels. Please re-open each link before submission and update anything that has changed.

| # | Source | Used for |
|---|---|---|
| 1 | Swiggy blog, "Bringing order to parties: How Swiggy built the Group Ordering feature" (https://blog.swiggy.com/?p=20248) | Group Ordering description (sections 2, 12, 13) |
| 2 | YourStory, "Swiggy confirms the launch of 'Daily', an app for homestyle meals" (https://yourstory.com/2019/06/swiggy-launches-daily-meal-subscription) | Swiggy Daily launch (2019) |
| 3 | Business Today, "Zomato launches new service 'Everyday' offering home-cooked meals starting at Rs 89", 22 February 2023 (https://www.businesstoday.in/technology/news/story/zomato-launches-new-service-everyday-offering-home-cooked-meals-starting-at-rs-89-371114-2023-02-22) | Zomato Everyday |
| 4 | Swiggy press release, "Swiggy launches Swiggy One Lite membership for consumers: free delivery, extra benefits in food, grocery and more at Rs 99", 9 October 2023 (https://www.swiggy.com/corporate/press-release/swiggy-launches-swiggy-one-lite-membership-for-consumers-free-delivery-extra-benefits-in-food-grocery-and-more-at-rs-99/) | Swiggy One Lite price and headline benefits (full text not read) |
| 5 | TechCrunch, "Swiggy escalates India quick commerce battle with 10-minute meals", 4 October 2024 (https://techcrunch.com/2024/10/04/swiggy-escalates-india-quick-commerce-battle-with-10-minute-meals) | Swiggy Bolt |
| 6 | Headlines only, not read in full: Business Today, "Swiggy launches new app called Swiggy Snacc" (January 2025); NewsBytes, "Want to split Swiggy bill with friends? Try Splitkaro"; Inc42, "After Swiggy, Zomato rolls out new feature for users to place orders in groups" | Context only; the team should read them before citing |
| 7 | Unsplash photographs listed in `data/image-sources.json`; see https://unsplash.com/license | Prototype imagery |
| 8 | Prototype code and tests in this repository | All statements about prototype behaviour |

**To collect before submission:** the current status of Swiggy Daily and Zomato Everyday; Swiggy's current Group Ordering payment behaviour in the app; the team's own interview and survey results; any Swiggy public statement on student or value programs.

## Appendix A. Evidence register

### A.1 Evidence (verified)

| ID | Statement | Source |
|---|---|---|
| E1 | Swiggy Group Ordering lets several people add to one order, joined by link or QR code; the host can update the order | Source 1 |
| E2 | Swiggy Daily launched in 2019 as a subscription homestyle meal app with daily, weekly or monthly plans, pause and skip | Source 2 |
| E3 | Zomato Everyday launched in February 2023, from Rs 89, in select areas of Gurgaon | Source 3 |
| E4 | Swiggy One Lite was announced at Rs 99 with free delivery (October 2023) | Source 4 |
| E5 | Swiggy Bolt offers 10 minute delivery; launched October 2024 in six cities with 2,700+ restaurants | Source 5 |
| E6 | The prototype never returns an item whose total exceeds the budget (1,000+ combinations tested) | `tests/recommender.test.js` |
| E7 | Individual SplitBite bills sum exactly to the group total in paise | `tests/split.test.js` |
| E8 | The prototype labels data as mock and payments as simulated on every relevant screen | Browser journey check |

### A.2 Assumptions (chosen, not verified)

A1 to A9 in section 14; recommendation weights (35, 45 and 20 percent) in section 8; tiffin plan discount (5%), pause allowances (2 and 6 days) and the 8:00 PM cut-off in section 9; all mock prices and fees in `data/`.

### A.3 Hypotheses (to validate)

| ID | Hypothesis | How we will test | Status |
|---|---|---|---|
| H1 | Students dislike learning the total only at checkout | Interviews, survey item | Not tested |
| H2 | Budgets are small and uneven within a month | Interviews, survey | Not tested |
| H3 | Delivery fees and minimum orders discourage small orders | Interviews, survey, order logs in pilot | Not tested |
| H4 | Students tire of mess or home food and want cheap alternatives | Interviews | Not tested |
| H5 | Group ordering involves awkward money chasing | Interviews | Not tested |
| H6 | Students would use tiffin plans if they could pause | Interviews with students and providers | Not tested |
| H7 | Local providers can deliver at low cost within a small radius | Provider interviews | Not tested |
| H8 | Merchants accept volume instead of discounts | Merchant interviews | Not tested |
| H9 | A budget-first flow raises net orders without lowering value too much | Pilot with control group | Not tested |
| H10 | Value-led and speed-led products serve different student needs | Survey, usage comparison | Not tested |
