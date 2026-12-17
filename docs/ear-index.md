# Ear index: speech to text in Tafheem

Paths are from the repo root. `B` = `backend/services/recitation/`, `F` = `frontend/src/`.

## 1. What the ear does

It turns a few seconds of recorded voice into Arabic (or English) words, and for a Qur'an recitation also says how sure it is of each page word, so the page can mark words right, doubtful or wrong.

## 2. Uses (every place that records voice)

| Use | Frontend entry | Asks for |
|---|---|---|
| Recite a page, hidden words (Memorise) | `F/components/MemorisePanel.jsx:153` `useReciting` (`F/lib/useReciting.js`) -> `F/lib/recitingSession.js` `createRecitingSession` | `/listen?recite` + `/listen/check` |
| Grow step "Say it" (ayah or phrase) | `F/components/grow/Practice.jsx:196` `MicButton recite` -> `F/lib/growKinds.js:18-21` | `/listen?recite` then `/check` (ayah) or `/check-text` (phrase) |
| Find an ayah by reciting | `F/components/QuranSearchBar.jsx:46` `MicButton match` | `/listen?match` (words + ayahs) |
| Spoken search boxes | `MicButton` (no flags) in `DaleelPanel.jsx:152`, `Dictionary.jsx:165`, `HadithSearchResults.jsx:55`, `IraabAnalyzer.jsx:85`, `SarfPanel.jsx:172` | `/listen` (words only, ar/en guessed) |

Command bar and launcher (`ui/CommandBar.jsx`): no microphone, typed only. `useRecitation.js` / `useRecitedWord.js` are audio playback timing, not the ear.
Shared: `F/components/ui/MicButton.jsx` (one-shot), `F/lib/microphone.js` (only place `getUserMedia`, line 65, and `MediaRecorder`, line 97, are used), `F/lib/dictation.js` `watchForVoice` (silence/voice meter), `F/components/ui/MicMark.jsx` (icon only).

## 3. Flows

### A. One-shot button (search boxes, Quran find, Grow)
1. `MicButton.jsx:start` -> `microphone.openMicrophone` (mono, noise cut, auto gain) -> `createRecorder`; `watchForVoice` stops it after quiet (`dictation.json` `after-speech-s` 1.2, `quiet-stop-s` 15).
2. `onstop`: refuse under `too-short-s` 0.7 s or no voice; else `api.js:listen` (line 233) POSTs multipart `audio` to `/api/listen?match&recite&fusha`.
3. `routers/listen.py:listen` (181): `_read_recording` (limit `recitation_max_mb`), empty body returns empty `Heard`, `_refuse_unless_audio` (`recording.py:kind_of` magic bytes, 415). Journal via `_filing`.
4. If a recitation and `ears.would_answer_locally()`: wait on `_turn` lock (`_my_turn`, 160), drop if page disconnected.
5. `recitation/__init__.py:hear` (105): language `ar` for recite/match else none; hint = fusha text if switch on; `transcribe` -> `ears.hear`.
6. `ears.py:hear` (222): `order()` tries ears in `listening_ears` order, skipping retired/resting: hosted keys (least recently used first) -> letters (recitations only) -> here. Failure: permanent (401/403/404, `fallback.permanent_failure`) retires the ear for the run; else `rest()` for `retry_after` or `listening_rest_s`. `Unreadable` stops the chain. No ear left raises last error.
7. Hosted: `hosted.py:_ask` Groq `audio.transcriptions.create` (verbose_json). Non-ar/en answer is asked again as `ar` (`hosted.py:transcribe`). Local: `listen.py:transcribe` -> `sound_of` (decode with PyAV, `loudness.levelled`) -> `_read` faster-whisper. Letters: `letters.py:read` (ONNX CTC).
8. If `match`: `recitation.find` -> `match.best` over `_ayahs()` -> `HeardAyah[]` (score, heard_of_ayah). Return `Heard{text, ayahs}`.
9. UI: `onHeard(heard, recording)` fills the box; Grow keeps the blob for the check (flow C).

### B. Continuous recitation (Memorise)
1. `useReciting.start` -> `recitingSession.start`: one mic stream, `MediaRecorder` chunks every `tick-s` 1.
2. A window ends on a pause (`pause-s` 0.4) or `window-s` 25 (`cutReason`); silent windows are never sent (`spokeSince`, `reading.skipped`).
3. `readyToSend` paces by last reading time, `step-s` 3, and `asks-per-minute` 18 (`allowanceLeft`); one reading in flight. Whole growing recording is re-sent each time.
4. `api.listen(blob, {recite:true, fusha, reading, signal})`, header `X-Reading-Id`. Server as A steps 3 to 7 (no ayah lookup).
5. `isOfPage` (`follow.js:187`) drops windows not from this page; `wordsHeard`, `joinWindows` merge windows.
6. Words trigger `enqueueCheck` (flow C). Marks come from `follow()` (`follow.js:232`) now; `bySound()` (329) refines when sureness arrives (`useReciting.js:44`).
7. UI: `ReciteStrip.jsx` and the page colour words by state `SAID / CHECK / WRONG / MISSED / WAITING` (`follow.js:59-67`, `lib/reciteColors.js`).

### C. Sureness check (always this machine's Whisper)
1. Page: `recitingSession.pumpChecks` (one at a time, queue max 8, timeout 20 s) -> `api.checkReading` -> `POST /api/listen/check?heard&check=1:1,1:2`. Grow phrases: `api.checkText` -> `/check-text?heard&expected`.
2. `routers/listen.py:listen_check` (264) validates ayah list (`recitation_check_ayahs_max`) and `heard` length, then always waits on `_turn`.
3. `recitation/__init__.py:check` (131): words of the ayahs from `imlaei.json` via `spelling.as_heard`; `place.reach` finds the stretch heard (2 words in a row); extend to ayah end; cap `recitation_sure_max_words`.
4. `listen.py:sureness` -> `scores` (269): Whisper encodes the sound, `model.align` gives per-piece probability; `aggregate` by `recitation_sure_of_word` ("worst-but-one" now).
5. Returns `Sureness{sure: {"1:1": [0..1 or null]}}`; `check_text` (171) skips placing and returns a flat list.
6. Page: `byPlace` maps to words, `surer` keeps the higher of two recordings, `bySound` turns numbers into red/orange using `recite.json` `levels` (beginner/standard).

## 4. Engines

| Engine | Runs where | Config | Used when |
|---|---|---|---|
| hosted | Groq API, `whisper-large-v3-turbo`, one ear per key, ~250 ms | `listening_model`, `listening_groq_api_keys` (else `groq_api_key`), `listening_hosted`, `listening_timeout_s`, `listening_rpm_per_key` | first in `listening_ears`; all uses |
| letters | server CPU, tilawa FastConformer ONNX `data/models/tilawa`, ~640 ms | `recitation_letters_path`, `recitation_threads` | recitations only, second; writes letters for placing |
| here | server CPU, faster-whisper: `OdyAsh/faster-whisper-base-ar-quran` (recitation) or `base` (dictation), ~1.6 s | `recitation_model`, `dictation_model`, `recitation_device`, `recitation_compute` | last ear, never retired; also the ONLY sureness scorer |
| sureness | same Whisper as "here" | `recitation_sure_of_word`, `recitation_window_block` | every `/check`, `/check-text` |

Server: Whisper weights download from Hugging Face on first use (`listen.py:_engine` 157). tilawa is git-tracked, so `deploy/sync.sh` copies it. `imlaei.json` is gitignored (`.gitignore:220`) and not in `deploy/copy-data.sh`.

## 5. Config knobs

`backend/config.py`: `listening_ears`, `listening_hosted`, `listening_model`, `listening_fusha_hint`, `listening_timeout_s`, `listening_rest_s`, `listening_groq_api_keys`, `listening_rpm_per_key`, `recitation_model`, `dictation_model`, `recitation_letters_path`, `recitation_device`, `recitation_compute`, `recitation_language`, `dictation_languages`, `recitation_beam`, `recitation_trim_silence`, `recitation_no_speech_max`, `recitation_word_min`, `recitation_loudness_{target,ceiling,floor,most}`, `recitation_sure_of_word`, `recitation_sure_max_words`, `recitation_window_block`, `recitation_check_ayahs_max`, `recitation_check_heard_max_chars`, `recitation_repetition_penalty`, `recitation_threads`, `recitation_warm`, `recitation_matches`, `recitation_max_mb`, `quran_imlaei_path`, `journal_path`.
`F/dictation.json`: `too-short-s`, `quiet-stop-s`, `after-speech-s`, `voice-level`, `over-room`, `level-check-ms`, `judge-s`.
`F/recite.json`: `window-s`, `pause-s`, `step-s`, `asks-per-minute`, `tick-s`, `anchor-words`, `settle-words`, `costs`, `sound-alike-groups`, `levels`, `check-timeout-s`, `check-queue-max`, `journal-*`.
Setting names in the UI: `fusha`, `reciting-level`.

## 6. Tests and measurement

| File | Measures |
|---|---|
| `tests/test_recitation*.py`, `test_loudness.py` | ear order and fallback, Groq call shape, letters ear, checks, spelling, magic bytes, loudness (see gap 1) |
| `F/lib/recitingSession.test.js`, `follow.test.js`, `dictation.test.js`, `microphone.test.js` | session pacing, marking, voice meter |
| `backend/scripts/fetch_recitation_checks.py` | downloads reviewer-marked recordings, writes `imlaei.json` |
| `score_recitation_checker.py` | page-by-transcript vs scored-by-sound against reviewers (1,950 clips) |
| `rescore_recitation.py` | saves per-piece probabilities, so rules can be tried offline |
| `sweep_sureness.py` | best word rule and threshold: right words marked, slips caught |
| `time_placing.py` | which ear places a recording: ms, placed, whole ayah |
| `letters_missed.py` | which letters an ear cannot write or confuses |
| `score_phoneme_checker.py` | spike: phoneme model for articulation and madd; not in the app |
| `F/scripts/ears.test.js` (+ `ears-local.js`, `ears-score.js`) | engines compared by what a reader would see on 36 ayahs |
| `F/scripts/probe-ear.mjs`, `probe-recite.mjs` | real browser, fake microphone, whole path |
| `backend/scripts/finetune_colab.ipynb` | fine-tune notebook; the newer `finetune_ear/` (Kaggle loop, README) is NOT in this tree, only in `arabic-grammar-tool/backend/scripts/finetune_ear` |

Logs: `logs/recite-journal.jsonl` (`routers/journal.py`, `services/journal`), `GET /api/health` fields `ear`, `recite_ear`, `recite_sure`, `listen_per_minute`.

## 7. Glossary (code's words)

- **ear**: anything turning sound into words (`ears.py:Ear`): hosted, letters, here.
- **hosted**: Groq, one ear per key.
- **here**: faster-whisper on this machine.
- **letters**: tilawa model, letters only, used to place.
- **reading**: one request about one recording; has a reading id.
- **window**: one recording between pauses (`window-s`).
- **place / reach**: find which words of the page a recording holds (`place.py`).
- **sureness (sure)**: 0 to 1 per page word, from Whisper's piece probabilities.
- **turn (`_turn`)**: lock so only one local reading runs at a time.
- **retire / rest**: strike an ear off for the run / pause it (`fallback.Retirable`).

## 8. Gaps and oddities seen

1. Tests stale after the `recitation_*` -> `listening_*` rename: `tests/test_recitation_ears.py:153,162,197,210`, `test_recitation_hosted.py:70,123,212`, `test_recitation_letters.py:59` set `recitation_ears/recitation_hosted/recitation_hosted_model`, which no longer exist. Run result: 24 failed, 11 errors, 98 passed.
2. Same dead names in docs/comments: `CORE-FLOW.md:86`, `docs/core-flow-detail.md:185` (`recitation_ears`), `F/recite.json:34` (`recitation_hosted_rest_s`), `F/scripts/probe-ear.mjs:9` (`RECITATION_HOSTED`), `RECITE-PLAN.md` rule 5 (`RECITATION_GROQ_API_KEY`; real is `LISTENING_GROQ_API_KEYS`).
3. Hint contradiction: `recitation/__init__.py:118` sends the fusha hint on recitations too, though its docstring (111-113) and `config.py:90-92` say recitations never get it. Groq (first ear) receives it via `hosted.py:_ask`; only the local ear drops it (`listen.py:235`).
4. `/api/health` `listen_per_minute` (`main.py:182`) is read by no frontend code; the page paces by fixed `recite.json` `asks-per-minute` 18. `healthCheck` (`api.js:190`) exists but ear fields go unused.
5. `config.py:105` `recitation_deepgram_api_key` is only for the offline benchmark `ears.test.js`, not the app.
6. `finetune_ear/README.md` says the server loads a pinned revision in `listen.py:_engine`; `_engine` (157-196) has no revision pin, and the folder is missing from this tree.
7. `__init__.py:76` decides to warm letters by substring `"letters" in listening_ears`; `ears._wanted` parses it as a list.
8. `imlaei.json` needed by `/check` (`__init__.py:_plain`) is gitignored and absent from `deploy/copy-data.sh`; not verified on the server.
9. `/check` and `/check-text` repeat the same validate, turn, run, error block (`routers/listen.py:263-376`); one mechanism with two copies.
