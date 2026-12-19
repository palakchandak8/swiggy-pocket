# Pitch Script: Swiggy POCKET

Owner of this document: Rahee Bhoomkar. Reviewers: Palak Chandak, Palak Nagar.

**Target length:** 5 minutes of pitch plus 2 minutes of live demo, then Q and A. Trim to fit the time you are given.
**Speakers:** Rahee (problem and business), Palak Chandak (product and demo), Palak Nagar (operations and close). Change this if you prefer.

**Three rules for the room**

1. Say "we believe" for anything not yet researched, and "in our prototype" for anything built.
2. Say "illustrative" every time you show a number from the economics table.
3. Never say a statistic you cannot source. If asked for one, say you do not have it yet and describe how you will get it.

---

## Part 1. Problem (Rahee, about 45 seconds)

> "Think about the last time you ordered food on a tight budget. You already knew what you could spend. But the app asked you to pick a restaurant first, then a dish, and showed the real total, with fees, at the very end.
>
> We believe this is backwards for students. They decide how much to spend first. The app decides what to show first. That gap is where small orders get abandoned and where group orders get awkward.
>
> We have not run campus research yet, so this is our hypothesis. We have a plan to test it, and I will show you that plan."

## Part 2. Insight and product (Palak Chandak, about 60 seconds)

> "So we flipped the order. This is POCKET: **more food, less budget stress.**
>
> It is one loop. **Set a budget. Get a meal. Subscribe if it repeats. Split it if friends join.**
>
> Pocket AI Meals shows three meals, each with the item price, the delivery fee and the total you pay. The rule is hard: nothing whose total is above your budget is ever shown. Pocket Tiffin turns a repeat meal into a weekly or monthly plan you can pause. SplitBite lets friends order together, each with their own bill, and handles the friend who has not paid. StudyFuel adds bundles for exam and hackathon nights.
>
> Everything you will see uses mock data and simulated payments. We did not use Swiggy's systems."

## Part 3. Live demo (Palak Chandak, about 2 minutes)

Follow this order. Rehearse it until it takes under two minutes.

| Time | Do | Say |
|---|---|---|
| 0:00 | Open the landing page. Click "Find meals in my budget" (the profile is already saved) | "A student sets a budget once." |
| 0:10 | On AI Meals, type `veg lunch under 120, quick` | "Plain language works. It shows what it understood." |
| 0:25 | Press the button. On results, point at one card | "Item price, delivery fee, total. Every total is 120 or less. And it tells you why this one." |
| 0:45 | Go back, set the amount to 25 and search | "If nothing fits, it says so and shows the lowest total. It never shows something over budget." |
| 1:00 | Search again at 120, click "Make it weekly", pick a provider, Subscribe, then Pause | "If you eat this often, a plan costs less per meal, and you can pause when you go home." |
| 1:25 | Open SplitBite. Create a group, add two friends, add items for each | "Three friends, one delivery, three bills." |
| 1:45 | Pay for two. Click "Host covers" on the third. Place the order | "Nobody gets chased. The host can remind, cover the share or remove the person." |
| 2:00 | Show the confirmation, then the Insights page | "This is how we would measure it. These numbers are invented, and the page says so." |

**If something fails:** say "the data is mock and the payment is simulated, so I can reset and run it again", press "Reset demo data" in the footer, and continue. Keep a local copy running (`npm run dev`) and a set of screenshots as a backup.

## Part 4. Business model and honest economics (Rahee, about 60 seconds)

> "How does this make money? Commission on food, a delivery fee, and a small platform fee on tiffin plans. We also calculated what it might look like, and we want to be honest about it. These are **illustrative** numbers, built on assumptions that Swiggy's real data must replace.
>
> A single 100 rupee order comes out slightly **negative**, about minus 5 rupees. Four friends sharing one delivery come out at about **plus 52 rupees**. A monthly tiffin subscriber comes out at about **plus 111 rupees a month**, provided delivery is cheap or run by the provider.
>
> That is why POCKET is a loop. AI Meals is the friendly front door. The economics improve when students repeat or share. And the number that matters most is not orders, it is **extra orders compared with a control group**, so we do not just replace bigger orders with smaller ones."

## Part 5. Why Swiggy, and how we would prove it (Palak Nagar, about 60 seconds)

> "Swiggy has already built speed with Bolt, membership with One Lite, group ordering and, in the past, a daily meal subscription. POCKET is the value-led piece for students. We have read the public sources, and we have flagged what we could not verify.
>
> We propose one campus, about eight weeks live, with a control group. Before that, three weeks of interviews and a survey, using the plans we have written. We have gates: no recommendation over budget, extra orders versus control, tiffin retention, SplitBite completion, and no unresolved food-safety issue.
>
> The risks are real: delivery cost for tiffin, merchant willingness, and payment rules for splitting. We have a mitigation for each, and we have listed what is still open."

## Part 6. Close (Palak Nagar, about 20 seconds)

> "POCKET puts the total first. Everything we built works end to end, and everything we do not know yet is labelled. We would like to take it to one campus and let real students tell us where we are wrong. Thank you."

---

## Q and A preparation

Each person leads on the area they own. Answers are short on purpose. All are consistent with the case solution.

### Palak Chandak (product and technology)

| Question | Answer |
|---|---|
| How do you guarantee nothing goes over budget? | Over-budget items are removed by a hard filter before any ranking. A test checks more than 1,000 budget and preference combinations, plus the exact boundary. |
| Is the AI real? | The ranking is a transparent rule-based score with three weighted parts. We chose it so every result can explain itself and so it can never break the budget rule. The weights are our assumptions and could be tuned on real data. A language model could replace the text parser behind the same interface. |
| What is real and what is mock? | The logic, the calculations and the interface are real. Restaurants, menus, prices, fees, tiffin providers and KPIs are mock. Payments and orders are simulated. |
| Can it run on Swiggy's systems? | The rules are small and live on the server, so they could move behind real menus and pricing. We did not integrate anything. |

### Palak Nagar (operations and tiffin)

| Question | Answer |
|---|---|
| Who delivers the tiffins? | We hypothesise that local providers deliver within a small radius. If they cannot, the economics change, and we show that the platform can afford only about Rs 4.29 per meal of delivery cost in our model. This is the first thing to check with providers. |
| What about food safety? | It needs provider vetting and a licence check by Swiggy's compliance team before any real launch. We have not built it and we list it as a gate. |
| Why would restaurants join? | A hypothesis: predictable group and subscription demand could be worth a lower per-order margin. We have interview questions to test it. |
| What stops providers from quitting mid-month? | Ratings, a replace-or-refund rule and removal of poor providers. Not built yet. |

### Rahee Bhoomkar (research and business)

| Question | Answer |
|---|---|
| How many students want this? | We do not know yet. We have not done campus research. We have a plan for interviews, a survey and a pilot, and we will report counts, not guesses. |
| Is this not just discounting? | No. POCKET shows the true total and does not discount. It changes what is shown first. |
| Will lower budgets cut Swiggy's revenue per order? | That is the main risk. It is why our primary measure is extra orders versus a control group, and why we steer toward group and tiffin formats. |
| Doesn't Swiggy already have group ordering? | Yes, a Swiggy blog post describes it. The post we read does not mention splitting payment per person, but we have not verified the current app. SplitBite's focus is individual bills and unpaid handling. |
| Why did Swiggy Daily end? | We do not know whether it ended, and we have not found out why. We plan to learn from that before any pilot. |
| What is your biggest risk? | Tiffin delivery cost, and replacing bigger orders with smaller ones. Both are measured in the pilot. |

### Questions nobody should bluff

If asked for a market size, a survey result, Swiggy's real costs or a prediction of revenue, say: "We do not have that. Here is how we would get it." Then describe the step in the validation plan.
