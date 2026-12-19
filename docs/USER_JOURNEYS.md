# User Journeys: Swiggy POCKET

Owner of this document: Palak Chandak. Reviewers: Palak Nagar, Rahee Bhoomkar.

These journeys describe the prototype as built. Student motivations are hypotheses from the team's own experience (see `docs/CASE_SOLUTION.md`, section 3), not research findings. "Simulated" means no real money or order exists.

## The core loop

> **Set a budget, get a meal, subscribe if it repeats, split it if friends join.**

```
Landing / onboarding
        |
        v
  AI Meals  ---->  Results (3 meals, true totals)
                      |        |          |
                add to cart   "Make it    "Split this"
                      |        weekly"        |
                      v          v            v
                    Cart       Tiffin      SplitBite
                      |          |            |
                      v          v            v
              Simulated order  Simulated   Simulated group order
              confirmation     subscription  + settle-up notes
                      \          |           /
                       \         v          /
                        +--> Repeat next meal <--+
StudyFuel bundles join the same cart. Insights shows how the team would measure all of it.
```

## J1. Onboarding

**Who:** any new student. **Goal:** personalise the budget and diet in under 30 seconds.

| Step | Screen | What happens |
|---|---|---|
| 1 | Landing | Student reads the promise and the four-step loop |
| 2 | Landing form | Enters name, optional college, usual budget per meal, meals per day, diet |
| 3 | Validation | Name 2 to 30 characters; budget a whole number from 20 to 2000; errors appear beside the field |
| 4 | Save | Profile is stored on this device; student lands on AI Meals with budget and diet prefilled |

**Returning student:** the form greets by name and offers "Skip to AI Meals".
**Success looks like:** the student reaches AI Meals with the budget already set.
**Edge cases:** storage blocked in the browser (the demo still works for the session); a very high budget (allowed up to 2000).

## J2. Find a meal within budget

**Who:** Aarav (hostel first-year), Meera (day scholar). **Goal:** know what is affordable, not what exists.

| Step | Screen | What happens |
|---|---|---|
| 1 | AI Meals | Moves the slider or types an amount (20 to 2000) |
| 2 | AI Meals | Chooses hunger, diet, meal and time limit; meal type defaults from the time of day in India |
| 3 | AI Meals (optional) | Types "veg lunch under 120, quick"; a line shows what was understood; the text overrides the controls |
| 4 | Results | Sees up to three meals. Each shows item price, estimated delivery fee, total payable, budget left, why it was chosen and three sub-scores |
| 5 | Results | Adds to cart, or chooses "Make it weekly" or "Split this" |
| 6 | Results (optional) | Opens "How POCKET ranked these" to see the filters and weights |

**Success looks like:** a total the student can afford, chosen in a few taps.
**Error and empty states:**

| Situation | What the student sees |
|---|---|
| Budget empty or out of range | "Enter a budget between ₹20 and ₹2000, or use the slider." |
| Nothing fits | "No meal fits these preferences", with the lowest total for those preferences and buttons to adjust. No over-budget meal is shown. |
| Fewer than three fit | A line saying how many fit |
| Server unreachable | "Cannot reach the server. Check your connection and try again." |

## J3. Turn a repeat meal into a tiffin plan

**Who:** Kabir (shared flat), Aarav when mess food fails. **Goal:** pay less and decide less for a meal he eats often.

| Step | Screen | What happens |
|---|---|---|
| 1 | Results or Tiffin | Taps "Make it weekly" (arrives with the budget and diet as filters) or opens Tiffin directly |
| 2 | Tiffin | Filters by diet and maximum per-meal price; sees providers with area, rating, speciality and per-meal price |
| 3 | Tiffin | Selects a provider; reads the Monday to Saturday lunch and dinner menu and the pause policy |
| 4 | Tiffin | Chooses a plan (weekly or monthly; lunch, dinner or both), start date and payment method |
| 5 | Tiffin | Taps "Subscribe (simulated)". A confirmation shows the dates |
| 6 | My subscriptions | Pauses for 1 or more service days within the allowance; resumes early; or cancels |

**Rules the student feels:**

- Sundays are skipped.
- Weekly plans allow 2 pause days and monthly plans allow 6. Paused days are added to the end date.
- Resuming early gives unused pause days back.

**Error states:** past or too distant start date; no payment method; simulated payment failure (nothing is created); pausing beyond the allowance ("You can pause at most 1 more service day on this plan."); no provider matches the filters (with "Clear filters").

## J4. Split an order with friends

**Who:** Ishita (organiser), Kabir with flatmates. **Goal:** one delivery, fair bills, no chasing.

| Step | Screen | What happens |
|---|---|---|
| 1 | SplitBite | Host enters group name, own name, restaurant (minimum order shown). May arrive from "Split this" with the restaurant and meal already chosen |
| 2 | SplitBite | Gets an invite code and a "Copy invite message" button |
| 3 | SplitBite | Adds friends by name (demo mode: the host adds them on this device) |
| 4 | SplitBite | Uses "Ordering as" to add each person's items; may share an item equally with everyone |
| 5 | SplitBite | Watches individual bills, the food subtotal, the shared delivery fee and a progress bar towards the minimum order |
| 6 | SplitBite | Each person "pays" their bill (simulated) |
| 7 | SplitBite | For someone unpaid, the host can **remind** (up to 3), **cover** their share, or **remove** them |
| 8 | SplitBite | Taps "Place group order (simulated)" |
| 9 | Confirmation | Sees each bill, the group total and any "owes the host" notes to settle outside the app |

**Blocked actions (with clear messages):** placing the order while someone has not paid ("Waiting on payment from Chirag. Send a reminder, cover their share or remove them."); placing it below the minimum order; reminding more than 3 times; the host reminding, covering or removing themselves.

**Honest limit:** the prototype cannot let a friend join from their own phone. That needs a shared database.

## J5. Food for a long study night (optional)

| Step | Screen | What happens |
|---|---|---|
| 1 | StudyFuel | Filters by occasion: exam, hackathon, project, group study |
| 2 | StudyFuel | Reads what is in each bundle, its food total and the approximate price per person against the budget |
| 3 | StudyFuel | Adds the bundle to the cart, or for group bundles taps "Split with the group" |

StudyFuel stays secondary on purpose. It is the fourth item in the navigation and marked optional.

## J6. Cart and simulated confirmation

| Step | Screen | What happens |
|---|---|---|
| 1 | Cart | Reviews meals and bundles, adjusts quantity (1 to 10) |
| 2 | Cart | Sees food, delivery fee per restaurant (free above that restaurant's threshold) and the total payable. If it is above the last search budget, a note says by how much |
| 3 | Cart | Picks UPI, card or cash. May tick "simulate a payment failure" for the demo |
| 4 | Cart | Places the order (simulated) |
| 5 | Confirmation | Sees "Simulated order confirmed", the lines, totals, an illustrative arrival time and links to continue |

**Failure path:** the error appears, the cart is kept and the student can try again.

## J7. Business view (Swiggy and the team)

| Step | Screen | What happens |
|---|---|---|
| 1 | Insights | Reads five headline KPIs with definitions and an illustrative target |
| 2 | Insights | Reads charts of weekly orders, budget bands, product mix and unpaid handling |
| 3 | Insights | Sees a box with live counts from this device's own demo activity |

Every figure except the last box is invented and labelled **illustrative, not real data**.

## Week in the life (storyboard for the pitch)

1. **Monday, Aarav** has Rs 90 left for dinner and sets the slider to 90. POCKET shows three options, each with a total of Rs 90 or less.
2. **Wednesday** he sees the same mess disappointment again and taps "Make it weekly", then compares two tiffin providers.
3. **Friday** he and three friends order together. Each pays their own bill, and one friend is covered by the host this time.
4. **Exam week** he pauses the tiffin for two days when he goes home, and adds a StudyFuel bundle for the last night.

This storyline is a **narrative device**, not a user study.

## Error state catalogue

| Area | Condition | Message or behaviour |
|---|---|---|
| Global | Server unreachable | "Cannot reach the server. Check your connection and try again." |
| Global | Server error | "Something went wrong on our side. Please try again." (no stack trace) |
| Global | Unknown page | "Page not found" |
| Global | Unknown order id in the link | "We cannot find that order" |
| Meals | Invalid input | Field-level message |
| Tiffin | Payment failure | "Simulated payment failure. Nothing was charged." |
| Cart | Item became unavailable | Names the item |
| SplitBite | Duplicate friend name | "Someone with that name is already in the group." |
| SplitBite | More than 12 people | "A group can have up to 12 people." |
