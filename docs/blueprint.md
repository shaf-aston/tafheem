# Tafheem blueprint

The map every change follows. Read it before adding, moving or cutting a screen.
Paths are relative to `frontend/src` unless they start with `backend/` or `docs/`.

## The idea

Every screen answers one question: *what do I do next?* Tafheem has the tools
(Quran, Hadith, Dictionary, Nahw, Memorise…) but no road joining them. The plan:
draw the road, then fix each screen onto it.

Ideas borrowed from learnfahm.com (levels on one road, one page per book, a
library with search and chips, progress you can see). Nothing else is borrowed:
the name, mark, covers and words are Tafheem's own.

## The map: five stages

Every screen sits in exactly one stage. A screen that fits none should not exist.

| Stage | Question | Screens |
|---|---|---|
| 0 · Start · البداية | Where am I, what next? | Landing, Home, Level picker, **Road** (new) |
| 1 · Read · اقرأ | The texts themselves | **Library** (new), **Item page** (new), Quran, Hadith, Daleel, Timelines |
| 2 · Understand · افهم | Tools that open on a word | Dictionary, Nahw (+ Grammar), Sarf, Colloquial, Dawah |
| 3 · Practise · تدرّب | Turn reading into memory | Memorise (+ Recite), Similar, Grow |
| 4 · Keep · احفظ الأثر | See the work add up | **Progress** (new), **Record** (new), Profile |

Shared by all stages → **Core** (kit, exercises, learner, api, store, text,
theme, speech, motion, hooks). Map and Kit are hidden tabs today → each gets a
stage or is cut.

## Module map: dolls inside dolls

```
Tafheem
├─ app/            shell, nav, routes
├─ core/           ui · exercises (was quiz + practice) · learner · api · store · text · theme · speech · motion · hooks
└─ stages/
   ├─ start/       landing · onboarding · level · home · road
   ├─ read/        library · item-page · quran · hadith · daleel · timelines
   ├─ understand/  dictionary · nahw (holds grammar) · sarf · colloquial · dawah
   ├─ practise/    memorise (holds recite) · similar · grow
   └─ keep/        progress · record · profile
```

Every feature doll has the same insides:

```
stages/read/hadith/
  index.js      front door: the only file a neighbour imports
  parts/        its screens (today components/hadith)
  logic/        its rules and hooks (today lib/hadith)
  api.js        its server calls (today api/hadith.js)
  config.json   its numbers and words (today config/hadith.json)
```

The server is already built this way: one folder per feature in `backend/services/<feature>/`.

New dolls start in this layout now (the first: `stages/read/item-page/`); older
features move in later, one stage per PR.

### Four doll rules

1. **Same insides every time.** `index.js`, `parts/`, `logic/`, `api.js`, `config.json`.
2. **Neighbours use the front door only.** Never import another doll's `parts/` or `logic/`.
3. **Used by two → move up**, into the smallest doll holding both. Used across stages → `core/`.
4. **No circles.** If A imports B, B never imports A.

### What the code shows today (measured 2027-01)

- One feature lives in four folders: `components/<f>`, `lib/<f>`, `api/<f>.js`, `config/<f>.json`.
- 38 cross-feature import pairs. Top: memorise→recite 11, quran→quiz 9, nahw→grammar 8, grow→quiz 7.
- 5 circles: nahw↔grammar, quiz↔grow, quiz↔practice, quran↔grow, quran↔similar.
- Fixes in the map: quiz + practice → `core/exercises`; grammar inside nahw; recite inside memorise.

## The screen template

One frame, filled with different data. No screen draws its own version of it.

| Piece | Job |
|---|---|
| **Item** | Plain data: one surah, hadith book, Daleel book or Grow world. Each tab gives its items in this one shape. |
| **ItemPage** | The frame: back + stage, cover, level pill, title (English + Arabic), one Start/Continue action, what you get, parts list, next on the road. |
| **Library** | A list of items with one search box and chips (level, subject) with counts. |
| **Road** | Items in level order, with "you are here". Home shows the next step from it. |
| **Record** | What is done, per item. Feeds Continue, the progress grid and the finished record. |

### Item shape (the contract)

```js
// One shape for every tab. Built by the tab (lib/quran/surahItem.js), drawn by ItemPage.
{
  id: 'quran/1',                                   // '<tab>/<key>', unique across the app
  title: { en: 'Al-Fatihah', ar: 'الفاتحة' },
  facts: [{ label: 'Ayat', value: 7 }],            // short numbers under the title
  start: { label: 'Start reading', open },         // the one main action
  gets: [{ id: 'read', label, say, open }],        // what the item opens into
  parts: { label: 'Ayat', list: [{ id: '1:1', label: '1', name, done, open }] },
  next: [{ id: 'quran/2', title, say, open }],     // in road order
}
```

`open` is a target the tab acts on, not a URL: ItemPage hands it back through
`onOpen` and never reads it, so the frame knows no tab. `level`, `stage` and a
one-line `blurb` join the shape once there is real data for them (Step 3).

Levels come from `config/levels.json` (today: beginner, intermediate, advanced), never from a component.

## Rules every change follows

1. **Name the box first.** Every PR says which stage and screen it changes. No box → change the map first.
2. **Template before layout.** A new screen is the template with new data. A new layout needs a reason written here.
3. **Shared only when shared.** A part goes to `core/` once two stages use it; until then it lives with its screen.
4. **Cut by the map.** Remove a box → delete its screen, parts, data and tests in the same PR.
5. **Words and numbers in config.** Levels, labels and limits live in config files.
6. **Check on a phone.** Every screen is checked at 390px wide before it counts as done.
7. **Prototype before replacing.** A new version is first a prototype beside the live app: `docs/prototypes/`, or `/proto<N>` on the site when it should be tried there (see `docs/prototypes/README.md`). The live screen changes only once the prototype is approved.

## Build order

Thin slices, each one working on its own.

| Step | What | State |
|---|---|---|
| 0 | This map in the repo | done |
| 1 | Item shape + ItemPage, Quran surahs only | built: `stages/read/item-page/` draws, `lib/quran/surahItem.js` builds, `components/quran/SurahPage.jsx` joins them; first seen at `/proto1` |
| 2 | Library with search + chips; Hadith and Daleel books move onto it | prototype at `/proto2`, waiting for approval |
| 3 | The Road: levels from config, Home shows the next step; Grow's path moves onto it | prototype at `/proto3`, waiting for approval |
| 4 | Keep: one record per item, the weeks grid, the finished record | prototype at `/proto4`, waiting for approval; the grid needs `overview.days` to cover twelve weeks, not two |
| 5 | Landing retold as the five stages, in Tafheem's own words | prototype at `/proto5`, waiting for approval |
| — | Folder moves into `app/ core/ stages/`, one stage per PR, tests green each time | — |
