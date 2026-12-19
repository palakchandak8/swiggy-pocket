# Final Submission Checklist: Swiggy POCKET

Owner of this document: Palak Nagar. Reviewers: Palak Chandak, Rahee Bhoomkar.

**How to use it.** Tick a box only when a teammate has seen the result with their own eyes. The "Prepared" column says what the assistant checked while building the files, and that is **not** a substitute for your own check. A blank box means nobody has verified it yet.

Date finished: ____________  Checked by: ____________

## 1. Product

| Done | Item | Prepared |
|---|---|---|
| [ ] | All eight screens open: Landing, AI Meals, Results, Tiffin, SplitBite, StudyFuel, Cart and Confirmation, Insights | Opened in a desktop and a phone-width browser during development |
| [ ] | AI Meals never shows a total above the budget (try 120, 55, 54, 25) | Tested automatically; browser-checked at 120 and 25 |
| [ ] | Natural language works: `veg lunch under 120, quick` | Browser-checked |
| [ ] | Tiffin: subscribe, pause, resume work; payment failure shows an error | Browser-checked |
| [ ] | SplitBite: group, friends, items, unpaid friend, cover, order works | Browser-checked |
| [ ] | StudyFuel bundle goes into the cart | Browser-checked |
| [ ] | Cart: failure keeps the cart, success shows confirmation | Browser-checked |
| [ ] | Reload keeps your data; "Reset demo data" clears it | Reload checked; reset not browser-tested |
| [ ] | Every order, payment and subscription is labelled simulated | Seen in the browser |
| [ ] | Mock data and "not an official Swiggy product" notices are visible | Banner on every page |

## 2. Quality

| Done | Item | Prepared |
|---|---|---|
| [ ] | `npm test` passes on a teammate's computer (41 tests after all PRs merge) | 41 of 41 passed in the assistant's environment |
| [ ] | `npm run build` passes | Passed |
| [ ] | Phone check on a real phone: no sideways scrolling, text readable, buttons tappable | Checked only in an emulated 390 px browser |
| [ ] | Check in at least two browsers (for example Chrome and Safari or Firefox) | Chromium only |
| [ ] | Keyboard check: you can reach and use the main flows with Tab and Enter | Not done |
| [ ] | Photos load on the deployed site and on a normal network | **Not verified**: the assistant's network blocks Unsplash |
| [ ] | No em dashes, gradients or pill-shaped buttons anywhere | Scanned: none found |
| [ ] | Text contrast is acceptable | Measured: lowest pair 4.8 to 1 |

## 3. Deployment

| Done | Item | Prepared |
|---|---|---|
| [ ] | Deployed to Vercel (or another host); the link opens | **Not deployed.** Configuration written only |
| [ ] | Deep link works: open `/tiffin` directly | Passed on a local production server |
| [ ] | `node tests/smoke-deployed.mjs <URL>` shows "All checks passed" | Passed against a local production server, not against Vercel |
| [ ] | The link works in a private window and on mobile data | Not done |
| [ ] | No secrets in the repository; `.env` is not committed | `.env.example` only |
| [ ] | Backup: local copy runs with `npm run dev` | Works |
| [ ] | Deployed URL is in `README.md` | Waiting for deployment |

## 4. Repository and process

| Done | Item | Prepared |
|---|---|---|
| [ ] | Repository created by the team; link is correct (no placeholder left) | Nothing created |
| [ ] | `main` contains all merged PRs in the order in `docs/TEAM_EXECUTION_PLAN.md` | Not started |
| [ ] | Each teammate has commits under their own name | Not started |
| [ ] | No commit, author or co-author record for the AI assistant | Plan rules out |
| [ ] | Every PR was reviewed by the planned reviewer | Not started |
| [ ] | Each PR is verified as merged on GitHub before anyone says it is merged | Not started |
| [ ] | `.gitignore` works: no `node_modules`, `dist` or `.env` in the repository | Configured |

## 5. Documents

| Done | Item | Prepared |
|---|---|---|
| [ ] | `docs/CASE_SOLUTION.md` read in full by all three | Drafted |
| [ ] | PDF of the case solution generated from the final Markdown | Draft only; regenerate after your edits |
| [ ] | `docs/PRODUCT_REQUIREMENTS.md`, `USER_JOURNEYS.md`, `TECHNICAL_ARCHITECTURE.md` match the product | Drafted from the final code |
| [ ] | `docs/VALIDATION_PLAN.md` ready to use | Drafted |
| [ ] | `docs/TEAM_EXECUTION_PLAN.md` commands tested on a real Windows computer | **Not tested**: written without access to Windows or GitHub |
| [ ] | `docs/PITCH_SCRIPT.md` and the deck outline turned into slides | Outline only |
| [ ] | README setup steps work on a clean computer | Not tested on a clean computer |

## 6. Honesty check

| Done | Item |
|---|---|
| [ ] | No survey, interview or market figure appears unless it is in your evidence log |
| [ ] | Every number from the economics table is called illustrative |
| [ ] | Competitor facts re-checked against the links in section 21 of the case solution |
| [ ] | The current status of Swiggy Daily and Zomato Everyday has been looked up, or the gap is stated |
| [ ] | The dashboard figures are described as invented everywhere they appear |
| [ ] | Any research you did is added with its real counts, and labels changed from Hypothesis to Evidence only where the log supports it |
| [ ] | The challenge's rules on AI-assisted work have been read, and any required disclosure is made |

## 7. Pitch

| Done | Item |
|---|---|
| [ ] | Rehearsed twice with a timer; the demo takes under two minutes |
| [ ] | Backup screenshots and a local copy are ready |
| [ ] | Each person has practised the Q and A answers for their area |
| [ ] | Photo credits are on the last slide |

## 8. Submit

| Done | Item |
|---|---|
| [ ] | Submission form filled with the live URL, repository link, PDF and deck |
| [ ] | All three teammates have opened every link from a different computer |
| [ ] | A confirmation of submission is saved (screenshot or email) |
