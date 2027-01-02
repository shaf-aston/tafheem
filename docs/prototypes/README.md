# Prototypes

Stand-alone pages, opened straight in a browser. Nothing here is loaded by the app.
A prototype to try on the live site is served instead: `frontend/public/proto<N>.html` at `/proto<N>`
(one rewrite per page in `vercel.json`), still apart from the app.
A new version of a screen starts here, beside the live one (rule 7 in `docs/blueprint.md`),
and replaces the live screen only once it is approved.

| File | Shows | Blueprint box |
|---|---|---|
| `/proto1` → `frontend/public/proto1.html` | One Item shape drawn by one ItemPage frame: Al-Fatihah and Al-Baqarah. Approved, now in the app (a surah's own page) | Read · Item page (Step 1) |
| `/proto2` → `frontend/public/proto2.html` | One Library: all 9 Hadith collections and 50 Daleel books, one search box (English or Arabic, harakat ignored), subject chips whose counts follow the search; a book opens its page in the Step 1 frame | Read · Library (Step 2) |
| `/proto3` → `frontend/public/proto3.html` | The Road: the 3 levels of `config/levels.json` with Grow's language worlds in order (Letters, Basics, Words, Sarf, Nahw), “you are here”, and Home's next step read off it; three made-up learners to switch between | Start · Road (Step 3) |
| `/proto4` → `frontend/public/proto4.html` | Keep: a made-up learner's twelve-week grid, one record per thing they are on (done, total, due for review), and what they finished; every number in a field the app already keeps, except that the server sends two weeks of days today, not twelve | Keep · Progress, Record (Step 4) |
| `/proto5` → `frontend/public/proto5.html` | The landing page told as the five stages, each with a small working example (level picker, Al-Fatihah 1:2 with a tapped word, a Memorise gap, twelve weeks) and links into the live tabs | Start · Landing (Step 5) |
| `quran-reader.prototype.html` | One surah read top to bottom, study opening under the tapped ayah | Read · Quran |
| `quran-layouts.prototype.html` | Four ways to place the parts of one surah view | Read · Quran |
| `mutashabihat.prototype.html` | Verses that look almost the same, and what tells them apart | Practise · Similar |
| `phone-study-and-quiz.prototype.html` | The Quran study panel and the Quiz on a phone, three ways each | Practise · Exercises |
| `timelines.prototype.html` | Three timeline layouts: river, journey path, map with scrubber | Read · Timelines |
| `tab-keys.prototype.html` | The “press 1–8” tab key hint, several ways | App · nav |
