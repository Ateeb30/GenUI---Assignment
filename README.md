# Mood-Adaptive Haier Pakistan Prototype (HCI Usability Study)

A research prototype built for an IBA HCI usability study on **mood-adaptive user interfaces**. It recreates the
structure and wording of the Haier Pakistan homepage (haier.com/pk) and serves it in **four UI variants**: one faithful
"default" clone and three adaptive versions, each designed for a different mood. Built into the site are a
**task runner**, **questionnaires** (SUS and SAM valence) and **logging** of every click, with **CSV export** for analysis.

> Research prototype for an IBA HCI study. Not affiliated with Haier. All images are placeholder colour blocks or simple
> SVG drawings, the logo is a plain text wordmark, and all products, dealers and news items are dummy data.

## Live site

**https://ateeb30.github.io/GenUI---Assignment/**

| What | Link |
|---|---|
| Start a full study session | https://ateeb30.github.io/GenUI---Assignment/#/start?pid=P01 |
| Researcher panel (sessions, CSV export) | https://ateeb30.github.io/GenUI---Assignment/#/admin |

**Browse a variant (no study session, nothing logged)**

| Variant | Link |
|---|---|
| default | https://ateeb30.github.io/GenUI---Assignment/#/?variant=default |
| calm | https://ateeb30.github.io/GenUI---Assignment/#/?variant=calm |
| standard | https://ateeb30.github.io/GenUI---Assignment/#/?variant=standard |
| explore | https://ateeb30.github.io/GenUI---Assignment/#/?variant=explore |

**Single-condition links (one variant + one task set; replace `P01` with the participant ID)**

| Variant | Set A | Set B |
|---|---|---|
| default | https://ateeb30.github.io/GenUI---Assignment/#/?variant=default&pid=P01&set=A | https://ateeb30.github.io/GenUI---Assignment/#/?variant=default&pid=P01&set=B |
| calm | https://ateeb30.github.io/GenUI---Assignment/#/?variant=calm&pid=P01&set=A | https://ateeb30.github.io/GenUI---Assignment/#/?variant=calm&pid=P01&set=B |
| standard | https://ateeb30.github.io/GenUI---Assignment/#/?variant=standard&pid=P01&set=A | https://ateeb30.github.io/GenUI---Assignment/#/?variant=standard&pid=P01&set=B |
| explore | https://ateeb30.github.io/GenUI---Assignment/#/?variant=explore&pid=P01&set=A | https://ateeb30.github.io/GenUI---Assignment/#/?variant=explore&pid=P01&set=B |

Study data recorded on the live site is saved in the visitor's own browser. Export it from `#/admin` in that same browser.

---

## Contents

1. [What the website does](#1-what-the-website-does)
2. [The four UI variants](#2-the-four-ui-variants)
3. [How the prototype was used to collect data](#3-how-the-prototype-was-used-to-collect-data)
4. [What is measured and logged](#4-what-is-measured-and-logged)
5. [Eye-tracking design](#5-eye-tracking-design)
6. [Run it yourself (Windows / PowerShell)](#6-run-it-yourself-windows--powershell)
7. [URL list per variant and task set](#7-url-list-per-variant-and-task-set)
8. [Automated verification](#8-automated-verification)
9. [Project structure](#9-project-structure)

---

## 1. What the website does

The prototype is a single-page web app (Vite, React, TypeScript, Tailwind CSS and React Router) with no backend. All
four variants share one site map and the same pages; only the homepage and the navigation change between variants.

**Site map (shared by all variants)**

| Section | Pages |
|---|---|
| **Products** | Household: Refrigerators, Freezers, Washing Machines, Air Conditioners, LED TV, Small Appliances, Kitchen Appliance, Microwave Ovens. Business: Commercial Air Conditioners, Laptops. Each category page lists 6–8 dummy products. |
| **Buy** | Shop Now (an internal mock "Haier Mall" store; no purchases possible) and Nearest Dealers (city selector with Karachi, Lahore, Islamabad and 6 more cities, plus a dealer list). |
| **Service & Support** | Demo Videos, Troubleshooting (per category), Product Registration, Service Appointment, Warranty Declaration, Haismart App, Manual Download (per category, dummy PDFs). |
| **About Haier** | Haier Group, Haier Brand, Investor Relations, Haier Pakistan. |

The **forms** (Service Appointment, Warranty Declaration, Product Registration) never submit or store anything.
Pressing the button clears the form and shows a confirmation screen. Field values are never read by the code.

**Study screens:** a start screen for the researcher and participant, an intro before each UI, the questionnaire after
each UI, a final preference question, and a researcher panel at `/admin`.

---

## 2. The four UI variants

The variant is chosen with `?variant=default|calm|standard|explore` and is remembered for the browser session.

| Variant | For mood | Layout pattern | What it looks like |
|---|---|---|---|
| **default** | (control) | Faithful Haier PK homepage | Horizontal top bar with 4 dropdown menus (Products, Buy, Service & Support, About Haier). Text-free, auto-rotating 3-slide banner carousel. Then Flagship Products (Refrigerators "Precision Cooling System, Smart Control"; Washing Machines "Dual Drum, Double Efficiency"; Air Conditioners "Smart Clean Expert"), a 5-item News feed, Attentive Service (blurb + 2 untitled image links), Haier's Honors (50+ international standards, 38k+ patents, 170+ Red Dot/iF awards) and the footer. **No search bar.** Service & Support uses nested sub-menus (Online Service / Self Service). |
| **calm** | Frustrated | Focused & Spotlight | Muted sage palette, lots of whitespace, **no carousel, no news, no motion**. A large search bar at the top centre (live suggestions for categories, support pages, manuals, troubleshooting and dealers by city), 5 direct links (Products, Shop Now, Warranty, Support, About Haier), then 3 large task buttons: **Service Appointment, Nearest Dealers, Manuals**. A quiet product-category list sits below. |
| **standard** | Neutral | F-Type | Left-aligned content. Horizontal top bar with **labelled dropdowns**, where every item has a short description and **all support items are visible directly in the dropdown (no nested menus)**. The carousel slides carry text labels and links ("Explore Refrigerators →") and change only when the user clicks a control. Below: "Shop by category", a "Latest news" list and Haier's Honors. |
| **explore** | Delighted | Bento Box | A **mega menu with category images**. The homepage is a grid of tiles in different sizes: category tiles, a Haier Mall offer tile, a "Book a Service" tile, a "Find a Dealer" tile, a news tile and a Haismart App tile. |

All dropdown and mega menus **open on click (not hover)**. This keeps click counts deterministic and works better with
webcam eye tracking.

---

## 3. How the prototype was used to collect data

### Study design

- **Within-subjects, counterbalanced.** Each participant used two UIs: their **adaptive** UI and the **default** UI.
- **Mood → adaptive variant:** Frustrated → **calm**, Neutral → **standard**, Delighted → **explore**.
- **Counterbalancing by participant number:** odd IDs (P01, P03, …) get the adaptive UI first, even IDs (P02, P04, …)
  get the default UI first.
- **Task sets:** the first UI always uses **set A**, the second always uses **set B**, so no participant repeats a task.
- Data collection used **RealEye.io** webcam eye tracking in "live website" mode, alongside this app's own logging.

### Task sets

| Set | T1 (Product) | T2 (Service) | T3 (Buying) | T4 (Information) |
|---|---|---|---|---|
| **A** | Air Conditioners category page | Service Appointment form | Nearest Dealers with **Karachi** selected | Washing machine manual download page |
| **B** | Refrigerators category page | Warranty Declaration page | Shop Now (Haier Mall) page | AC troubleshooting page |

### Session procedure

1. **Start** (`#/start?pid=P01`): the researcher enters or confirms the participant ID. The screen shows the order that
   follows from the ID (odd/even).
2. **Pre-questionnaire:** the participant picks their mood (**Frustrated / Neutral / Delighted**) and rates **SAM
   valence** on 9 radio buttons (1 = very negative, 9 = very positive).
3. **UI 1:** an intro screen explains the tasks, then the website opens in the first variant. A small **task panel**
   at the bottom-right (outside the navigation and hero areas) shows the task, a **Start** button and a **Give up**
   button. Pressing Start resets the site to that variant's homepage and starts the timer.
   - A task **succeeds automatically** as soon as the target page is reached.
   - Each task has a **120 s limit**. On a timeout or Give up the task is recorded as a failure.
   - Between tasks a light overlay stops the participant from browsing ahead. No ticking timer is shown, so it doesn't draw gaze.
4. **After UI 1:** the **SUS** questionnaire (standard 10 items, 5-point scale) and **SAM valence** again.
5. **UI 2:** the same procedure in the other variant, with task set B, followed by SUS and SAM.
6. **Final question:** a free-text box, "Which version did you prefer and why?"
7. **Export:** the researcher opens `#/admin` and downloads the CSVs.

Each condition can also be opened as its own **direct link** (`?variant=…&pid=…&set=A|B`). That runs the 4 tasks of
one set on one variant, followed by SUS and SAM, so every condition can be used as a separate RealEye stimulus. When
both conditions of a participant are complete, the preference question appears automatically. Optional `&mood=` and
`&sam=` parameters record the pre-questionnaire answers for direct links.

**Important:** all data are kept in the browser's `localStorage`, which belongs to one browser on one computer. Run
every session on the **same laptop and browser**, and **export the CSVs before clearing browser data**.

---

## 4. What is measured and logged

### Click log (CSV 3: `clicks_*.csv`)

Every click during a session is logged with: `pid, variant, condition (adaptive/default), set, task, phase, type,
timestamp_ms (epoch ms), route, data_id (the element's data-id), x, y (viewport px), scroll_y, viewport_w, viewport_h,
counted`.
Browser **Back** and **Forward** are logged as their own event types (`back`, `forward`), along with `task_start`,
`task_success` and `task_fail` markers for syncing with the eye-tracking recording. Only clicks made while a task is
running and outside the task panel count towards the task (`counted = 1`). Form values are never logged.

### Per-task metrics (CSV 1: `tasks_*.csv`)

`pid, mood, condition, variant, set, task, success, time_s, clicks, min_clicks, errors, back_count, started_at`

| Column | Meaning |
|---|---|
| `success` | 1 if the target page was reached within 120 s, otherwise 0 |
| `time_s` | Seconds from Start to the target page; **failures are recorded as 120** |
| `clicks` | Counted clicks during the task |
| `min_clicks` | The optimal (minimum) number of clicks for **that variant and task** (defined per path in [`src/config/optimalPaths.ts`](src/config/optimalPaths.ts)) |
| `errors` | `clicks − min_clicks` (never below 0) |
| `back_count` | Back-button presses during the task |

### Per-session results (CSV 2: `sessions_*.csv`)

`pid, mood, order, variant, sus_adaptive, sus_default, sam_pre, sam_post_adaptive, sam_post_default, preference_text`

- `order` is `adaptive-first` or `default-first`; `variant` is the participant's adaptive variant.
- **SUS score** uses the standard formula: for odd items (1, 3, 5, 7, 9) take *answer − 1*; for even items
  (2, 4, 6, 8, 10) take *5 − answer*; add them up and multiply by 2.5 (range 0–100).

### Researcher panel (`#/admin`)

Lists all sessions with SUS/SAM values and task success, downloads the three CSVs, deletes one participant or clears
everything (you must type `DELETE` to confirm), lists the study links for any participant ID, and shows the
optimal-path table.

---

## 5. Eye-tracking design

- Designed for a **fixed 1366 × 768 viewport**, with a centred max-width (1280 px) container.
- **No layout shift on load:** placeholder images are inline SVG in fixed-size boxes, there are no web fonts and no
  late-loading banners or cookie pop-ups, and the scrollbar is always shown so the page width never jumps. Measured
  layout shift (CLS) on every homepage is 0.
- **Stable areas of interest (AOIs):** every page in every variant has these four regions, with fixed ids and
  `data-aoi` attributes, so the same AOIs can be drawn in RealEye for all variants:

  | id / `data-aoi` | Region |
  |---|---|
  | `nav` | Main navigation (plus the search bar in the calm variant) |
  | `hero` | Carousel / spotlight / bento hero row / page title band |
  | `content-grid` | Main content below the hero |
  | `task-panel` | The fixed task panel at the bottom-right |

- **Large targets:** every clickable target is at least **44 px tall**, because webcam gaze is only accurate to about
  110 px. This is checked automatically.

---

## 6. Run it yourself (Windows / PowerShell)

**Requirements:** [Node.js](https://nodejs.org/) 18 or newer (tested with Node 22) and Microsoft Edge (only needed
for the automated verification).

```powershell
# 1. Go to the project folder
Set-Location "C:\path\to\GenUI assignment"

# 2. Install dependencies (once)
npm install

# 3. Run the development server, then open http://localhost:5173/#/start?pid=P01
npm run dev

# 4. Local production build + preview, then open http://localhost:4173/#/start?pid=P01
npm run build
npm run preview

# 5. (Optional) Re-run the automated click-through verification (about 5 minutes, uses Edge)
npm run verify
```

If PowerShell reports that *running scripts is disabled*, use `npm.cmd` instead of `npm` (for example
`npm.cmd run dev`), or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

Stop the server with **Ctrl + C**.

---

## 7. URL list per variant and task set

The dev server runs on port **5173** (`npm run dev`); the production preview uses port **4173** (`npm run preview`).
Routes use the `#/` form. Replace `P01` with the participant ID.

**Full study flow (mood → adaptive variant, automatic counterbalancing)**

| What | URL |
|---|---|
| Start a session | http://localhost:5173/#/start?pid=P01 |
| Researcher panel | http://localhost:5173/#/admin |

**Single-condition links (one variant + one task set)**

| Variant | Set A | Set B |
|---|---|---|
| default | http://localhost:5173/#/?variant=default&pid=P01&set=A | http://localhost:5173/#/?variant=default&pid=P01&set=B |
| calm | http://localhost:5173/#/?variant=calm&pid=P01&set=A | http://localhost:5173/#/?variant=calm&pid=P01&set=B |
| standard | http://localhost:5173/#/?variant=standard&pid=P01&set=A | http://localhost:5173/#/?variant=standard&pid=P01&set=B |
| explore | http://localhost:5173/#/?variant=explore&pid=P01&set=A | http://localhost:5173/#/?variant=explore&pid=P01&set=B |

The parameters can also go before the `#` (for example `http://localhost:5173/?variant=calm&pid=P01&set=A`).
Add `&mood=Frustrated&sam=3` to record the pre-questionnaire answers for a direct link.

**Browse a variant without a study session (no logging)**

| Variant | URL |
|---|---|
| default | http://localhost:5173/#/?variant=default |
| calm | http://localhost:5173/#/?variant=calm |
| standard | http://localhost:5173/#/?variant=standard |
| explore | http://localhost:5173/#/?variant=explore |

---

## 8. Automated verification

`npm run verify` builds the app and runs three Playwright test files in Microsoft Edge at 1366 × 768:

| Test | What it checks |
|---|---|
| `tests/paths.spec.ts` | Clicks through **every optimal path on every variant** (32 paths) inside the real task runner, using real mouse clicks. Checks that each task succeeds and that the **logged `clicks` and `min_clicks` match the config** (errors = 0). |
| `tests/bfs.spec.ts` | A breadth-first search over every visible link and button from each homepage, including open menus, tabs and carousel states. It proves that **no shorter click path exists** than the configured `min_clicks`. On the calm variant, the 2-click search route is included. |
| `tests/flow.spec.ts` | The full study flow: odd/even counterbalancing, mood → variant mapping, the AOI ids, click and Back-button logging, error calculation, SUS scoring, the 120 s timeout (time_s = 120), CSV contents and quoting, and that forms store nothing. |

Last run: **all 16 tests passed** (8 path-replay tests covering all 32 paths, 4 minimality searches, 4 flow tests),
and every logged `min_clicks` matched the config.

---

## 9. Project structure

```
src/
  config/
    tasks.ts            Task sets A/B, target routes, mood → variant mapping, 120 s limit
    optimalPaths.ts     Optimal path per variant × task (source of min_clicks)
  data/
    catalog.ts          Categories, dummy products, news, dealers, troubleshooting, manuals, about texts
    search.ts           Search index + matching (calm variant)
  study/
    RunContext.tsx      Study state machine, click/back logging, target detection, timer
    TaskPanel.tsx       Bottom-right task panel + overlay
    UrlParams.tsx       ?variant / ?pid / ?set handling
    storage.ts          localStorage, CSV export, SUS formula
  components/           Headers (4 navigation styles), layout/AOI shell, art placeholders, search box
  pages/
    home/               DefaultHome, CalmHome, StandardHome, ExploreHome
    SitePages.tsx       All shared inner pages (products, buy, support, forms, about, news, search)
    study/              Start, intro, questionnaire, preference, done, admin
public/manuals/         Dummy PDF manuals (regenerate with: npm run make-pdfs)
tests/                  Playwright verification (paths, minimality search, study flow)
```
