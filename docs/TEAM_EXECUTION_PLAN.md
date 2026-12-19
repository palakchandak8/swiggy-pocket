# Team Execution Plan: Swiggy POCKET

Owner of this document: Palak Chandak (integration and deployment). Reviewers: Palak Nagar, Rahee Bhoomkar.

**Team:** Palak Chandak (PC), Palak Nagar (PN), Rahee Bhoomkar (RB).

> **Rules that apply to everything below**
> 1. Every commit and every pull request (PR) is made by one of the three teammates, from their own computer, under their own Git identity.
> 2. The AI assistant is not a team member, contributor or co-author. It never commits, pushes, opens PRs or merges.
> 3. Nothing here is verified on GitHub yet. There is no repository URL in this plan. You create the repository and replace `<REPO_URL>` yourselves.
> 4. Nobody claims a PR is merged until they have seen it merged on GitHub.
> 5. Check the challenge's rules on AI-assisted work and disclose as required. Each person must read, run and be able to explain every file they commit.

---

## 1. How three separate computers work together

```
  PC's computer           PN's computer           RB's computer
  C:\...\swiggy-pocket    C:\...\swiggy-pocket    C:\...\swiggy-pocket
  (own clone)             (own clone)             (own clone)
        \                       |                       /
         \  git push / pull     |     git push / pull  /
          +---------------------+---------------------+
                                |
                       GitHub repository
                  main (protected by team rule: PRs only)
                  + one branch per task
```

- **Each person has their own clone** of the same GitHub repository. Nobody shares a computer, a folder or a login.
- **GitHub is the only meeting point.** You exchange work with `git push` and `git pull`, never by sending files, except the one-time starter bundle below.
- **One owner per file.** You only edit files you own. If you need a change in someone else's file, ask the owner on the PR or in an issue.
- **`main` is always runnable.** The site builds and the API starts after every merge, because pages and API routes register themselves (see `docs/TECHNICAL_ARCHITECTURE.md`). A screen that is not merged yet shows "not merged yet".

### The starter bundle

The project files were prepared in a single bundle (`swiggy-pocket-source.zip`). Each of you gets the same bundle and unzips it to a **reference folder**. Then you build the repository **in small commits**, copying only the files you own onto your branch. The reference folder is never committed.

## 2. Ownership

### 2.1 Code and data

| Person | Owns (exact paths) |
|---|---|
| **PC** | `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `vercel.json`, `api/index.js`, `README.md`<br>`frontend/index.html`, `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.js`<br>`frontend/src/main.jsx`, `App.jsx`, `index.css`<br>`frontend/src/components/Layout.jsx`, `components/ui/index.jsx`<br>`frontend/src/state/store.jsx`, `lib/api.js`, `lib/format.js`<br>`frontend/src/pages/Landing.jsx`, `Meals.jsx`, `Results.jsx`<br>`backend/src/services/recommender.js`, `nlParser.js`, `backend/src/routes/meals.js`<br>`tests/recommender.test.js` |
| **PN** | `backend/src/app.js`, `server.js`, `data.js`, `middleware/validate.js`<br>`backend/src/services/tiffin.js`, `orders.js`<br>`backend/src/routes/tiffin.js`, `misc.js`<br>`frontend/src/pages/Tiffin.jsx`, `Cart.jsx`, `Confirmation.jsx`<br>`data/restaurants.json`, `menu-items.json`, `tiffin.json`, `bundles.json`, `image-sources.json`<br>`tests/tiffin-orders.test.js` |
| **RB** | `backend/src/services/splitCalc.js`, `backend/src/routes/split.js`<br>`frontend/src/pages/SplitBite.jsx`, `StudyFuel.jsx`, `Admin.jsx`<br>`data/kpis.json`<br>`tests/split.test.js`, `tests/api.test.js`, `tests/smoke-deployed.mjs` |

### 2.2 Documents and business work

| Person | Owns | Business contribution (can defend in Q and A) |
|---|---|---|
| **PC** | `docs/TECHNICAL_ARCHITECTURE.md`, `docs/USER_JOURNEYS.md`, `docs/TEAM_EXECUTION_PLAN.md`, `README.md` | Case solution sections 6, 7, 8, 10, 12: product design, recommendation logic, SplitBite flow, Swiggy strategic fit |
| **PN** | `docs/PRODUCT_REQUIREMENTS.md`, `submission/CHECKLIST.md` | Case solution sections 9, 11, 15, 16, 17: tiffin model, StudyFuel, operations, merchant and provider onboarding, risks. Leads the provider and restaurant interviews |
| **RB** | `docs/CASE_SOLUTION.md` (whole file), `docs/VALIDATION_PLAN.md`, `docs/PITCH_SCRIPT.md`, `docs/PITCH_DECK_OUTLINE.md`, the PDF | Case solution sections 1 to 5, 13, 14, 18 to 21: problem, research, competitors, revenue and unit economics, pilot, metrics. Leads the survey and student interviews |

### 2.3 Rough size of each share (for fairness)

Lines of hand-written code, tests and config, excluding the machine-generated `data/tiffin.json`:

| | Code, tests, config | Mock data files | Documents owned | Other |
|---|---|---|---|---|
| PC | 1,533 | none | 4 | Integration, deployment, final QA |
| PN | 1,186 | 679 lines (580 of them generated tiffin data) | 2 | Backend core, provider and restaurant research |
| RB | 1,157 | 34 | 4 | Survey, interviews, evidence log, PDF |

These are exact line counts of the files each person owns in the starter bundle, so they measure volume, not difficulty. If the team feels the split is uneven, move a file (for example a page) between owners before the first commit, and update this table.

### 2.4 Shared files (change only through the owner)

`package.json`, `vercel.json`, `frontend/src/App.jsx`, `state/store.jsx`, `components/ui/index.jsx`, `index.css` are owned by **PC**. If you need a change, open a GitHub issue titled "Request: ..." and tag PC.

## 3. Branches, reviewers and merge owner

| PR | Branch | Author | Reviewer | Depends on |
|---|---|---|---|---|
| D0 | `main` (first commit only) | PC | none | none |
| PR-1 | `chore/scaffold-pc` | PC | PN | D0 |
| PR-2 | `feat/backend-core-data-pn` | PN | RB | PR-1 |
| PR-3 | `feat/ai-meals-pc` | PC | PN | PR-1, PR-2 |
| PR-4 | `feat/tiffin-cart-ui-pn` | PN | RB | PR-1, PR-2 |
| PR-5 | `feat/splitbite-rb` | RB | PC | PR-1, PR-2 |
| PR-6 | `feat/study-admin-rb` | RB | PC | PR-1, PR-2 |
| PR-7 | `test/api-journeys-rb` | RB | PN | PR-2, PR-3, PR-5, PR-6 |
| D1 | `docs/case-solution-rb` | RB | PC | D0 |
| D2 | `docs/requirements-pn` | PN | RB | D0 |
| D3 | `docs/architecture-pc` | PC | PN | D0 |
| D4 | `docs/case-refine-pn` | PN | RB | D1 |
| D5 | `docs/case-refine-pc` | PC | RB | D1 |
| PR-8 | `chore/release-pc` | PC | PN | everything above |

**Review rotation:** PC's work is reviewed by PN, PN's by RB, RB's by PC.
**Merge owner:** PC merges approved PRs into `main` in the order above. PN merges PC's own PRs, after approving them. Use **merge commits** (not squash) so each commit and its author stay visible.

## 4. Dependencies

```
D0 initial commit
  |
PR-1 scaffold (PC) ---------------------------------------+
  |                                                       |
PR-2 backend core + data (PN) -----+------------+---------+
  |                                |            |
PR-3 AI Meals (PC)             PR-4 Tiffin   PR-5 SplitBite (RB)    D1 case (RB) -> D4, D5 refine
  |                              + Cart (PN)   PR-6 Study+Admin (RB)  D2 PRD (PN)
  +----------------+--------------+------------+                     D3 architecture (PC)
                   |
             PR-7 API journeys (RB)
                   |
             PR-8 release: README, deploy, smoke test (PC)
```

| Task | Cannot start until | Why |
|---|---|---|
| Any backend route file | PR-2 merged | Needs `data.js`, `validate.js` |
| Any page | PR-1 merged | Needs the ui kit, store, API client |
| PR-3 recommender | PR-2 merged | Imports `data.js` and `validate.js` |
| PR-5, PR-6 pages | PR-2 merged | Need the restaurant, bundle and analytics endpoints |
| PR-7 | PR-3, PR-5, PR-6 merged | The journey tests call every router |
| Deployment | PR-7 merged | The deployed site should contain everything |

Documents (D1 to D3) do not depend on code, so you can write and review them while code PRs wait.

**Suggested schedule (stretch or compress to your deadline; the order is what matters):**

| When | Work |
|---|---|
| Setup (about 1 hour) | Section 5 for all three; PC does D0 |
| Day 1 | PR-1, PR-2; D1, D2, D3 drafts |
| Day 2 | PR-3, PR-4, PR-5, PR-6 in parallel; reviews; D4, D5 |
| Day 3 | PR-7; PR-8; deploy; PDF; pitch rehearsal |

## 5. One-time setup (each person, on their own computer)

Open **Windows PowerShell**. Install the tools if needed:

```powershell
winget install --id Git.Git -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id GitHub.cli -e
```

Close and reopen PowerShell, then check the versions (Node must be 20 or higher):

```powershell
git --version
node -v
npm -v
gh --version
```

Set your own identity (use your own name and the email on your GitHub account):

```powershell
git config --global user.name "Your Full Name"
git config --global user.email "your-github-email@example.com"
gh auth login
```

Unzip the starter bundle to a reference folder and define two shortcuts. **Paste the shortcut block into every new PowerShell window** you use for this project:

```powershell
Expand-Archive -Path "$HOME\Downloads\swiggy-pocket-source.zip" -DestinationPath "$HOME\Documents\swiggy-pocket-source"
```

```powershell
$SRC  = "$HOME\Documents\swiggy-pocket-source"   # read-only reference copy, never committed
$REPO = "$HOME\Documents\swiggy-pocket"          # your git clone

function Copy-ToRepo {
  param([string[]]$Paths)
  foreach ($p in $Paths) {
    $from = Join-Path $SRC $p
    $to   = Join-Path $REPO $p
    if (-not (Test-Path $from)) { Write-Error "Missing in bundle: $p"; continue }
    New-Item -ItemType Directory -Force -Path (Split-Path $to) | Out-Null
    Copy-Item $from $to -Force
  }
}
```

Clone the repository once it exists (PC creates it in step 6; replace `<REPO_URL>` with the address GitHub shows):

```powershell
cd "$HOME\Documents"
git clone <REPO_URL> swiggy-pocket
cd $REPO
```

## 6. Day 0: PC creates the repository (PC only)

1. On GitHub, create a **new empty repository** (no README, no .gitignore, no licence). Choose a name and visibility as a team. Private is fine, and then add PN and RB as collaborators (Settings, Collaborators, Add people). They accept the emails.
2. Clone it and make the one direct commit to `main`:

```powershell
cd "$HOME\Documents"
git clone <REPO_URL> swiggy-pocket
cd $REPO
Set-Content -Path README.md -Value "# Swiggy POCKET`n`nStudent concept for the Food for Thought Challenge 2.0. Setup instructions arrive with the scaffold pull request."
git add README.md
git commit -m "docs: initialize repository"
git branch -M main
git push -u origin main
```

3. Settings, Branches: if your plan allows it, protect `main` (require a pull request and one approval). If it does not, agree as a team: **nobody pushes to main again.**
4. PN and RB: after PC says the repository exists, do the clone step in section 5 and run `git switch main; git pull`.

## 7. Everyday Git routine (everyone)

```powershell
cd $REPO
git fetch origin                      # see what changed on GitHub
git switch main
git pull origin main                  # update your main
git switch -c feat/example-branch     # start a branch (or: git switch existing-branch)
# ... work ...
git status                            # what changed?
git add path\to\file1 path\to\file2   # add files by name, not "git add ."
git commit -m "feat(scope): short message"
git push -u origin feat/example-branch
```

**Bringing in other people's merged work:**

```powershell
git switch main
git pull origin main
git switch your-branch
git merge main
```

If Git reports a conflict: run `git status`, open each listed file, keep the right lines and delete the `<<<<<<<`, `=======` and `>>>>>>>` markers, then:

```powershell
git add path\to\conflicted\file
git commit
```

Windows may warn about `LF will be replaced by CRLF`. That is harmless.

## 8. The commit sequence, branch by branch

In every block: copy only the listed files, add them by name, commit with the exact message. Run the checks before you push. Commit messages follow the Conventional Commits style (`feat`, `fix`, `docs`, `test`, `chore`).

**Checks before every push**

```powershell
npm run install:all     # first time, and after package files change
npm test                # must pass (some test files only exist after their PR)
npm run build           # must build
```

### 8.1 PR-1: `chore/scaffold-pc` (PC)

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c chore/scaffold-pc

Copy-ToRepo "package.json","package-lock.json",".gitignore",".env.example","vercel.json","api\index.js"
git add package.json package-lock.json .gitignore .env.example vercel.json api/index.js
git commit -m "chore: add root package config, gitignore, env example and Vercel config"

Copy-ToRepo "frontend\index.html","frontend\package.json","frontend\package-lock.json","frontend\vite.config.js","frontend\src\main.jsx","frontend\src\index.css"
git add frontend/index.html frontend/package.json frontend/package-lock.json frontend/vite.config.js frontend/src/main.jsx frontend/src/index.css
git commit -m "chore: scaffold Vite, React and Tailwind frontend"

Copy-ToRepo "frontend\src\components\Layout.jsx","frontend\src\components\ui\index.jsx"
git add frontend/src/components
git commit -m "feat(ui): add design system, layout and shared UI kit"

Copy-ToRepo "frontend\src\state\store.jsx","frontend\src\lib\api.js","frontend\src\lib\format.js","frontend\src\App.jsx"
git add frontend/src/state frontend/src/lib frontend/src/App.jsx
git commit -m "feat(state): add demo store with localStorage persistence, API client and page router"

npm run install:all
npm run build
git push -u origin chore/scaffold-pc
```

**PR title:** `Scaffold: shared frontend shell, design system and Vercel config`
Open the PR with the template in section 9.

### 8.2 PR-2: `feat/backend-core-data-pn` (PN), after PR-1 is merged

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c feat/backend-core-data-pn
npm run install:all

Copy-ToRepo "data\restaurants.json","data\menu-items.json","data\tiffin.json","data\bundles.json","data\kpis.json","data\image-sources.json"
git add data
git commit -m "feat(data): add mock restaurant, menu, tiffin, bundle and KPI datasets"

Copy-ToRepo "backend\src\app.js","backend\src\server.js","backend\src\data.js","backend\src\middleware\validate.js"
git add backend/src/app.js backend/src/server.js backend/src/data.js backend/src/middleware
git commit -m "feat(api): add Express app, data loader and request validation"

Copy-ToRepo "backend\src\services\orders.js"
git add backend/src/services/orders.js
git commit -m "feat(api): add cart pricing and simulated order placement"

Copy-ToRepo "backend\src\services\tiffin.js","backend\src\routes\tiffin.js"
git add backend/src/services/tiffin.js backend/src/routes/tiffin.js
git commit -m "feat(api): add tiffin subscription service with pause and resume"

Copy-ToRepo "backend\src\routes\misc.js"
git add backend/src/routes/misc.js
git commit -m "feat(api): add restaurant, StudyFuel, cart, order and analytics routes"

Copy-ToRepo "tests\tiffin-orders.test.js"
git add tests/tiffin-orders.test.js
git commit -m "test: add tiffin and order service tests"

npm test
git push -u origin feat/backend-core-data-pn
```

Note: `data/kpis.json` and `data/bundles.json` are committed here because `data.js` loads every dataset. RB owns the *content* of `kpis.json` afterwards.

**Quick manual check after PR-2 merges** (any teammate):

```powershell
npm run dev:api
# in a second PowerShell window:
Invoke-RestMethod http://localhost:4000/api/health
Invoke-RestMethod http://localhost:4000/api/tiffin | Select-Object -ExpandProperty providers | Select-Object name, perMeal
```

The console will say that `routes/meals.js` and `routes/split.js` are "not merged yet". That is expected until their PRs land.

### 8.3 PR-3: `feat/ai-meals-pc` (PC), after PR-1 and PR-2 are merged

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c feat/ai-meals-pc
npm run install:all

Copy-ToRepo "backend\src\services\nlParser.js"
git add backend/src/services/nlParser.js
git commit -m "feat(api): add rule-based natural language parser"

Copy-ToRepo "backend\src\services\recommender.js","backend\src\routes\meals.js"
git add backend/src/services/recommender.js backend/src/routes/meals.js
git commit -m "feat(api): add budget-first recommendation engine and route"

Copy-ToRepo "tests\recommender.test.js"
git add tests/recommender.test.js
git commit -m "test: add recommender and parser tests including the budget rule"

Copy-ToRepo "frontend\src\pages\Landing.jsx"
git add frontend/src/pages/Landing.jsx
git commit -m "feat(ui): add landing page and student onboarding"

Copy-ToRepo "frontend\src\pages\Meals.jsx","frontend\src\pages\Results.jsx"
git add frontend/src/pages/Meals.jsx frontend/src/pages/Results.jsx
git commit -m "feat(ui): add AI Meals search and results with price breakdown"

npm test
npm run build
git push -u origin feat/ai-meals-pc
```

### 8.4 PR-4: `feat/tiffin-cart-ui-pn` (PN), after PR-1 and PR-2

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c feat/tiffin-cart-ui-pn
npm run install:all

Copy-ToRepo "frontend\src\pages\Tiffin.jsx"
git add frontend/src/pages/Tiffin.jsx
git commit -m "feat(ui): add Pocket Tiffin discovery, checkout and subscription management"

Copy-ToRepo "frontend\src\pages\Cart.jsx","frontend\src\pages\Confirmation.jsx"
git add frontend/src/pages/Cart.jsx frontend/src/pages/Confirmation.jsx
git commit -m "feat(ui): add cart and simulated order confirmation"

npm run build
git push -u origin feat/tiffin-cart-ui-pn
```

(To try it locally, run `npm run dev` and open the Tiffin and Cart pages. Adding a meal to the cart from AI Meals works after PR-3 is merged.)

### 8.5 PR-5: `feat/splitbite-rb` (RB), after PR-1 and PR-2

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c feat/splitbite-rb
npm run install:all

Copy-ToRepo "backend\src\services\splitCalc.js"
git add backend/src/services/splitCalc.js
git commit -m "feat(api): add split bill calculator with exact paise splitting and unpaid handling"

Copy-ToRepo "backend\src\routes\split.js"
git add backend/src/routes/split.js
git commit -m "feat(api): add SplitBite routes"

Copy-ToRepo "tests\split.test.js"
git add tests/split.test.js
git commit -m "test: add split calculator and unpaid participant tests"

Copy-ToRepo "frontend\src\pages\SplitBite.jsx"
git add frontend/src/pages/SplitBite.jsx
git commit -m "feat(ui): add SplitBite group ordering with individual bills"

npm test
npm run build
git push -u origin feat/splitbite-rb
```

### 8.6 PR-6: `feat/study-admin-rb` (RB), after PR-1 and PR-2

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c feat/study-admin-rb

Copy-ToRepo "frontend\src\pages\StudyFuel.jsx"
git add frontend/src/pages/StudyFuel.jsx
git commit -m "feat(ui): add StudyFuel bundles"

Copy-ToRepo "frontend\src\pages\Admin.jsx"
git add frontend/src/pages/Admin.jsx
git commit -m "feat(ui): add illustrative business insights dashboard"

npm run build
git push -u origin feat/study-admin-rb
```

### 8.7 PR-7: `test/api-journeys-rb` (RB), after PR-3, PR-5 and PR-6 are merged

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c test/api-journeys-rb

Copy-ToRepo "tests\api.test.js"
git add tests/api.test.js
git commit -m "test: add end-to-end API journey tests"

Copy-ToRepo "tests\smoke-deployed.mjs"
git add tests/smoke-deployed.mjs
git commit -m "test: add smoke test for deployed site"

npm test
git push -u origin test/api-journeys-rb
```

All 41 tests should pass once every module is merged.

### 8.8 Documentation PRs

Documents can start as soon as D0 exists. Each uses the same pattern: branch, copy, commit, push, PR.

**D1: `docs/case-solution-rb` (RB)**

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c docs/case-solution-rb

Copy-ToRepo "docs\VALIDATION_PLAN.md"
git add docs/VALIDATION_PLAN.md
git commit -m "docs: add validation plan with interview guides and survey template"

Copy-ToRepo "docs\CASE_SOLUTION.md"
git add docs/CASE_SOLUTION.md
git commit -m "docs: add complete business case solution"

Copy-ToRepo "docs\PITCH_SCRIPT.md","docs\PITCH_DECK_OUTLINE.md"
git add docs/PITCH_SCRIPT.md docs/PITCH_DECK_OUTLINE.md
git commit -m "docs: add pitch script and deck outline"

git push -u origin docs/case-solution-rb
```

**D2: `docs/requirements-pn` (PN)**

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c docs/requirements-pn

Copy-ToRepo "docs\PRODUCT_REQUIREMENTS.md"
git add docs/PRODUCT_REQUIREMENTS.md
git commit -m "docs: add product requirements with acceptance criteria"

Copy-ToRepo "submission\CHECKLIST.md"
git add submission/CHECKLIST.md
git commit -m "docs: add final submission checklist"

git push -u origin docs/requirements-pn
```

**D3: `docs/architecture-pc` (PC)**

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c docs/architecture-pc

Copy-ToRepo "docs\TECHNICAL_ARCHITECTURE.md"
git add docs/TECHNICAL_ARCHITECTURE.md
git commit -m "docs: add technical architecture"

Copy-ToRepo "docs\USER_JOURNEYS.md"
git add docs/USER_JOURNEYS.md
git commit -m "docs: add user journeys"

Copy-ToRepo "docs\TEAM_EXECUTION_PLAN.md"
git add docs/TEAM_EXECUTION_PLAN.md
git commit -m "docs: add team execution plan"

git push -u origin docs/architecture-pc
```

**D4 and D5: refine your own sections of the case solution (PN and PC), after D1 is merged.**
Each of you reads the case solution, checks your sections against the prototype and the sources, and makes **real edits**: correct anything you disagree with, add what you learned from your own interviews or reading, and update labels from [Hypothesis] to [Evidence] only when your evidence log supports it. Edit only your sections (section 2.2) so the edits do not collide.

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c docs/case-refine-pn     # PC uses docs/case-refine-pc
# edit docs\CASE_SOLUTION.md (only your sections), then:
git add docs/CASE_SOLUTION.md
git commit -m "docs(case): refine tiffin model, operations, onboarding and risk sections"   # PC: "docs(case): refine product, recommendation and strategic fit sections"
git push -u origin docs/case-refine-pn
```

### 8.9 PR-8: `chore/release-pc` (PC), after everything is merged

PC updates `README.md` with the final setup steps and the live URL (after the first deployment, section 11), then:

```powershell
cd $REPO
git switch main; git pull origin main
git switch -c chore/release-pc
Copy-ToRepo "README.md"
# edit README.md: add the real deployed URL
git add README.md
git commit -m "docs: finalize README with deployment URL and setup steps"
git push -u origin chore/release-pc
```

## 9. Creating a pull request

With GitHub CLI (replace the branch, title and body):

```powershell
gh pr create --base main --head chore/scaffold-pc --title "Scaffold: shared frontend shell, design system and Vercel config" --body @"
## What
Shared frontend shell, design system and deployment config.

## Why
Every page and the API depend on this baseline.

## Files
Listed in docs/TEAM_EXECUTION_PLAN.md, section 8.1.

## How I tested
- npm run install:all
- npm test
- npm run build
- npm run dev and opened the pages in a browser

## Depends on
Initial commit on main.

## Reviewer
@their-github-username
"@
```

Or on github.com: open the repository, use "Compare and pull request" after pushing, and paste the same sections.

Then ask your reviewer (by message) to review it.

## 10. Reviewing and merging

**Reviewer steps (on the reviewer's own computer):**

```powershell
cd $REPO
git fetch origin
gh pr list
gh pr checkout 3                 # replace 3 with the PR number
npm run install:all
npm test
npm run build
npm run dev                      # open http://localhost:5173 and try the feature
```

**Review checklist**

- [ ] The author only changed files they own (check "Files changed").
- [ ] Commit messages match the plan and are in the right order.
- [ ] Tests and build pass on your computer.
- [ ] You tried the feature in the browser, including an error case.
- [ ] No secrets, no `.env`, no `node_modules`, no em dashes in text.
- [ ] Anything marked "mock" or "simulated" is still labelled.

```powershell
gh pr review 3 --approve --body "Tested locally: build and tests pass, tried the flow in the browser."
# or
gh pr review 3 --request-changes --body "Please fix: <specific item>."
```

**Merging (merge owner, only after approval):**

```powershell
gh pr merge 3 --merge --delete-branch
git switch main
git pull origin main
```

Confirm on GitHub that the PR shows "Merged" before telling the team it is merged.

## 11. Integration, testing and deployment (PC leads)

**Integration steps after each merge** (PC):

```powershell
cd $REPO
git switch main; git pull origin main
npm run install:all
npm test
npm run build
npm run dev          # click through the journeys in docs/USER_JOURNEYS.md
```

**Testing responsibilities**

| Who | Tests |
|---|---|
| PC | Recommender tests; final manual walk-through of all eight screens at desktop and phone width; runs the full `npm test` and build on `main` before deployment |
| PN | Tiffin and order service tests; checks every mock dataset renders correctly; confirms Tiffin pause and resume dates by hand on one example |
| RB | Split tests; API journey tests; smoke test against the deployed site; runs the student concept test script from the validation plan |

**Deploy to Vercel (PC):**

```powershell
npm install -g vercel
vercel login
cd $REPO
vercel                # first run: link or create the project; this gives a preview URL
vercel --prod         # production URL
node tests/smoke-deployed.mjs https://YOUR-PROJECT.vercel.app
```

Vercel can also be connected to the GitHub repository on vercel.com so every merge to `main` deploys by itself. If you do this, set the project root to the repository root and leave the other settings as in `vercel.json`.

**If Vercel fails:** read the build log. The most likely issue is the API function not finding `/data` or `/backend`; check the `includeFiles` line in `vercel.json`. As a fallback you can run the whole site on any Node host, such as Render: build command `npm install && npm install --prefix frontend && npm run build`, start command `npm start`.

Open the deployed site on a phone and a laptop, and tick every box in `submission/CHECKLIST.md`.

## 12. Final submission checklist

The full list is in `submission/CHECKLIST.md`. In short: deployed URL works and passed the smoke test; repository link is correct and contains all three teammates' commits; README, docs and PDF are final; evidence labels are honest; images load and are credited; pitch rehearsed; and the "mock data, simulated payments" notices are visible.

## 13. Troubleshooting

| Problem | Fix |
|---|---|
| `npm` is blocked: "running scripts is disabled" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then reopen PowerShell |
| `node -v` shows less than 20 | `winget upgrade OpenJS.NodeJS.LTS`, reopen PowerShell |
| `Port 4000 is already in use` | Close the other window, or `$env:PORT=4001; npm run dev:api` |
| `Copy-ToRepo` says "Missing in bundle" | Check that `$SRC` points at the unzipped folder and the file name has no typo |
| `git push` is rejected | `git pull origin <your-branch>`, resolve any conflict, push again. Never use `--force` on shared branches |
| `gh` says you are not logged in | `gh auth login` |
| Photos do not show | Unsplash is blocked on your network or a photo URL has changed. The page shows a labelled tile instead; replace the URL in the page and in `data/image-sources.json` |
| The site shows "not merged yet" for a page | That PR is not merged into your branch yet. `git merge main` after it merges |
