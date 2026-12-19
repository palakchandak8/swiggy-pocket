# Pitch Deck Outline: Swiggy POCKET

Owner of this document: Rahee Bhoomkar. Reviewers: Palak Chandak, Palak Nagar.

Twelve slides for a 5 minute pitch and 2 minute demo. Build it in the tool you like (PowerPoint, Google Slides, Canva). The speaker plan matches `docs/PITCH_SCRIPT.md`.

## Design rules for the deck

- Same look as the product: orange `#fc8019` and `#c2410c`, ink brown `#2b1810`, sand `#fbf6f0`. Dark text on light backgrounds, white text on dark or deep orange.
- Headings in a serif (Fraunces or Georgia), body in a clean sans (Manrope or Calibri).
- No gradients, no pill shapes, no em dashes, no stock clip art. Use real screenshots of the prototype and square or lightly rounded corners.
- One idea per slide. At most about 30 words of body text.
- Put an evidence label on any claim: **Hypothesis**, **Assumption** or **Evidence**.
- Footer on every slide: "Student concept. Mock data, simulated payments."
- Photos: use the Unsplash photos listed in `data/image-sources.json` and credit them on the last slide.

## Slides

| # | Slide | Headline | Content | Visual | Speaker | Label |
|---|---|---|---|---|---|---|
| 1 | Title | POCKET: More food. Less budget stress. | Team names, Food for Thought Challenge 2.0, "student concept for Swiggy" | Food photo and the wordmark | Rahee | |
| 2 | Problem | Students decide the budget first. Apps decide the menu first. | Price arrives last; small orders cost more per rupee; groups chase money | Three short callouts | Rahee | Hypothesis |
| 3 | Insight | Flip the order: budget first | One sentence: show only meals whose total fits | Slider screenshot | Rahee | |
| 4 | The loop | Set a budget. Get a meal. Subscribe. Split. | The loop diagram: Meals, Tiffin, SplitBite, with StudyFuel as an optional extension | Loop from `docs/USER_JOURNEYS.md` redrawn | Palak C | |
| 5 | Demo | Live demo (2 minutes) | A title slide only, with the backup screenshots on the next slide | Screenshots as backup | Palak C | |
| 6 | Budget guarantee | Nothing over budget is ever shown | Hard filter, then rank by affordability, relevance, availability; tested on 1,000+ combinations | A result card with item price, fee, total | Palak C | Evidence (our tests) |
| 7 | Tiffin and SplitBite | Eat repeat meals for less. Share the bill fairly. | Plans with pause and resume; individual bills; remind, cover or remove | Two screenshots | Palak N | |
| 8 | Economics | Singles are thin. Shared and repeat are healthier. | Table: single order about -Rs 5; group of four about +Rs 52; monthly tiffin about +Rs 111 a month | The table from case solution section 14, labelled illustrative | Rahee | Assumption |
| 9 | Why Swiggy | Value-led, next to speed-led | Bolt (speed), One Lite (membership), Group Ordering, Daily (past subscription), with what we could not verify | Four small cards | Palak N | Evidence plus gaps |
| 10 | Validate | We will test before we claim | Interviews, survey, concept test, pilot with a control group; gates G0 and G1 | Pilot timeline | Palak N | |
| 11 | Risks | The risks, and what we do about them | Tiffin delivery cost, cannibalisation, merchants, payment rules, food safety | Short risk table | Palak N | |
| 12 | Ask and credits | One campus. Eight weeks. A control group. | The ask; the team; photo credits; link to the live demo and repository | QR code to the deployed site | Palak N | |

## Backup slides (do not present unless asked)

| Slide | Content |
|---|---|
| B1 | Recommendation scoring formula (from `docs/TECHNICAL_ARCHITECTURE.md`, section 4) |
| B2 | Unit economics assumptions A1 to A9 |
| B3 | Evidence register: evidence, assumptions and hypotheses |
| B4 | Competitor table with qualified claims |
| B5 | KPI definitions and measurement method |

## Checks before presenting

- [ ] Every number on a slide appears in `docs/CASE_SOLUTION.md` with its label.
- [ ] No statistic appears that is not in the case solution.
- [ ] "Illustrative" appears on slide 8 and on the dashboard screenshot.
- [ ] The deployed site and the local copy both open.
- [ ] Photo credits are on slide 12.
- [ ] The deck is exported to PDF as a backup.
