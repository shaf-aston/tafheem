"""Application settings, overridable via .env or environment variables."""
from __future__ import annotations

import logging
from datetime import UTC, date, datetime
from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr, ValidationError, ValidationInfo, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


class Ai(BaseSettings):
    """The AI backends: which one answers, its key, model, budget and temperature."""

    # ai_backend blank: groq if a key is present, else probe ollama, else none.
    ai_backend: str = ""

    groq_api_key: SecretStr = SecretStr("")
    groq_model: str = "openai/gpt-oss-120b"
    # gpt-oss thinks and answers out of one token budget; unset, it can spend it all thinking and return nothing.
    # Blank sends no setting (for models without the knob).
    groq_reasoning_effort: str = "low"
    # SDK default is 60s plus two silent retries, and on a rate limit it sleeps as long as Groq says
    # (29s seen 2026-09-05). Ours is the only retry loop now.
    groq_timeout_seconds: float = Field(default=20.0, gt=0)

    ollama_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:3b"

    # Low so grammar answers repeat. Every AI backend reads this one.
    ai_temperature: float = 0.1
    sarf_max_tokens: int = Field(default=1500, gt=0)
    # Between two ceilings, measured 2026-09-01. Below: thinking and the ~40-line JSON share this budget;
    # at 2000 the answer was cut off, failed the count check and retried for 20-40s.
    # Above: groq free refuses requests over 8000 tokens including prompt (biggest prompt ~3500); at 6000 got 413.
    root_entry_max_tokens: int = Field(default=3500, gt=0)
    # Longest Maqayees entry is ~15,000 chars; 6000 is what the smallest local model can hold.
    root_entry_truncate_chars: int = Field(default=6000, gt=0)
    # Word by word is asked in chunks this long, one after another, each with its own reply
    # budget: a whole entry outran root_entry_max_tokens, and chunks asked all at once spent
    # the model service's tokens-per-minute together and failed on long entries (ضرب).
    root_senses_chunk_chars: int = Field(default=1000, gt=0)
    # A chunk's reply copies its Arabic twice (each word's explanation, each saying), about 2 tokens
    # per character of the chunk, so a full chunk's answer runs ~2000-2500 before any thinking: at
    # 2200 it was cut off and every try failed (ذكر, حمد, شكر). The worst prompt is ~3100, so 3500
    # stays under groq's 8000 per request, as root_entry_max_tokens does.
    root_senses_max_tokens: int = Field(default=3500, gt=0)
    # The one-line gist of a Lisan or Taj entry: a sentence back, and the opening
    # of the entry in, which is where both books state the root's senses.
    lexicon_gist_max_tokens: int = Field(default=300, gt=0)
    lexicon_gist_entry_chars: int = Field(default=4000, gt=0)

    @property
    def effective_backend(self) -> str:
        """Resolve which AI backend to use: groq | ollama | auto | none."""
        explicit = self.ai_backend.strip().lower()
        if explicit in {"groq", "ollama", "none"}:
            return explicit
        return "groq" if self.groq_api_key.get_secret_value().strip() else "auto"

    @property
    def has_groq(self) -> bool:
        return bool(self.groq_api_key.get_secret_value().strip())


class Nahw(BaseSettings):
    """The i'raab reading: longest sentence, and the CATiB parser."""

    # Longer sentences are refused (422): the parser and the rules grow with length.
    max_sentence_words: int = Field(default=160, gt=0)  # the longest ayah (2:282) is about 130 words
    # The same sentence, counted in letters: the cap every route a sentence goes to shares (2:282 is
    # about 1300), so a whole ayah the chart draws also gets its English and its practice.
    max_sentence_chars: int = Field(default=2000, gt=0)
    # Analyses a minute per visitor (POST /api/analyze); the parser costs far more than a page's own clicks.
    # The second is for everyone together, which no forged address gets past (the parser is the CPU's).
    # Every *_all_* count is kept by each server process (two run), so the machine as a whole takes twice it.
    analyze_per_minute: int = Field(default=60, gt=0)
    analyze_all_per_minute: int = Field(default=600, gt=0)
    # The same for a sentence's meaning and its practice questions (GET /api/dictionary/sentence, POST
    # /api/practice), which also run the parser and share one count (services/core/ratelimit.READ).
    sentence_per_minute: int = Field(default=60, gt=0)
    sentence_all_per_minute: int = Field(default=600, gt=0)
    # Recordings (POST /api/listen and /api/listen/check share one count, services/core/ratelimit.RECORDING).
    # A reading is one of each, and the page asks at most about one a second; this only stops a loop.
    recording_per_minute: int = Field(default=120, gt=0)
    recording_all_per_minute: int = Field(default=600, gt=0)
    # Answers filed (POST /api/progress/attempts, services/core/ratelimit.ANSWER). A quick drill is a few a
    # second at most; this stops a script walking the word list into the ranking in minutes.
    answer_per_minute: int = Field(default=120, gt=0)
    # Different usernames one visitor may name without a device token in a minute (ratelimit.NAMELESS).
    answer_address_per_minute: int = Field(default=1200, gt=0)  # every account from one address together
    names_per_minute: int = Field(default=30, gt=0)  # a classroom behind one address, on old pages
    names_all_per_minute: int = Field(default=600, gt=0)
    answer_all_per_minute: int = Field(default=6000, gt=0)
    # The page's journal batches (POST /api/journal, ratelimit.JOURNAL): one every 2s while reciting, so this only stops a loop.
    journal_per_minute: int = Field(default=120, gt=0)
    journal_all_per_minute: int = Field(default=1200, gt=0)
    # Sign-up and log-in, one count (services/core/ratelimit.ACCOUNT).
    account_per_minute: int = Field(default=10, gt=0)
    account_all_per_minute: int = Field(default=120, gt=0)
    # Calls to the model (Groq) a minute, charged in services/ai._ask for each call that would reach it
    # (services/core/ratelimit.AI): an answer already on file costs nothing. One budget for every model-backed
    # route, so a person who rarely asks ten a minute is never near it. The second is for everyone together:
    # what the Groq key can take.
    ai_per_minute: int = Field(default=20, gt=0)
    ai_all_per_minute: int = Field(default=120, gt=0)
    # Recent sentences kept read in memory: the Analyse page and its practice questions ask for the same
    # sentence one after the other, and the parser is most of each answer's time.
    analyses_kept: int = Field(default=256, ge=0)
    catib_parser_enabled: bool = True
    # A word the typed letters leave open (كتب: كَتَبَ or كُتِبَ) is read a second time the other way: the rival reading
    # is looked for among this many of the word's best-ranked readings, and at most this many rivals are swapped in at once.
    rival_ranks: int = Field(default=3, gt=0)
    rivals_read: int = Field(default=4, gt=0)
    # The top disambiguator reading comes from bare letters and can contradict typed vowels (آفِلًا for typed أَفَلَا);
    # the first of these that agrees is used. Scoring all costs nothing extra. 40 because a rare passive (أُكِلَ) can rank below the 20th.
    catib_readings: int = Field(default=40, gt=0)
    # Holds encoder.onnx (int8), scorer.onnx, tokenizer.json, labels.json, config.json, clitic_feats.csv.
    # See catib_onnx.py's docstring for sources. Relative paths resolve inside backend/.
    catib_parser_dir: str = "data/parser"
    # CAMeL's BERT disambiguator as ONNX (built by scripts/nahw/build_disambig_onnx.py, not in git):
    # model.onnx, tokenizer.json, labels.json, config.json, mle_model.json. Without it the parser
    # loads CAMeL's own torch copy instead, which ranks the same readings.
    catib_disambig_dir: str = "data/disambig"
    # Adds the parser's own links, before and after the repairs, to each /api/analyze answer:
    # how a wrong role is traced on the server, where the model lives. Off for visitors.
    show_parse: bool = False


class Quran(BaseSettings):
    """Qur'an search, the library of editions and tafsirs, mutashabihat and the asbab files."""

    # Quran.com's free, keyless API: ayah lookups (quran_service) and search (quran_search/remote.py).
    quran_api_base: str = "https://api.quran.com/api/v4"
    quran_timeout_seconds: float = Field(default=15.0, gt=0)
    quran_search_limit: int = Field(default=20, gt=0)
    # "auto" tries Quran.com then the local index; "online"/"local" pin one.
    # Measured 2026-08-26: Quran.com ~770ms; network unplugged it takes 15.7s to give up with nothing.
    quran_search_source: str = "auto"
    # Deliberately far below quran_timeout_seconds: waiting past a second is worse than the local answer.
    quran_search_timeout_seconds: float = Field(default=4.0, gt=0)
    # Built by backend/scripts/quran/build_quran_search_index.py, never written while serving.
    quran_search_index_path: str = "data/quran/search.db"
    # Some roots occur over a thousand times; list is capped, true total still shown.
    root_occurrence_limit: int = Field(default=50, gt=0)
    # Built by backend/scripts/quran/import_quran_editions.py, never written while serving.
    # The manifest is the only place a book is named; adding one needs no code change.
    quran_library_path: str = "data/quran/library.db"
    quran_editions_path: str = "data/quran/editions.json"
    # quran.com imlaei spelling, which the Qur'an ear writes. On 80 clean recitations the ear was
    # >=0.9 sure of 74% of right words in this spelling vs 51% in Uthmani. Fetched by fetch_recitation_checks.py.
    quran_imlaei_path: str = "data/quran/imlaei.json"
    # Verbally similar verses (mutashabihat). The catalogue is built by
    # scripts/quran/build_mutashabihat.py; the rest tune the finder in
    # services/quran/mutashabihat.py, judged by scripts/quran/score_mutashabihat.py.
    mutashabihat_path: str = "data/quran/mutashabihat.json"
    # Words per shingle. Two reached 77% pair recall over the benchmark.
    mutashabihat_shingle_size: int = Field(2, ge=1)
    # A shingle in more verses than this is a stock phrase, not a clue.
    mutashabihat_shingle_cap: int = Field(200, ge=1)
    mutashabihat_candidate_limit: int = Field(10, ge=1)
    # Shared shingles over the shorter verse's shingles, 0-1, to be proposed.
    mutashabihat_propose_min_score: float = Field(0.5, gt=0, le=1)
    mutashabihat_propose_limit: int = Field(50, ge=1)
    # Floor, not exact count: tafsirs skip ayahs (Ibn Kathir, the fullest, reaches 6,011 of 6,236).
    # Below it the download broke. A partial-coverage book (juz-thirty commentary) is added by lowering this.
    quran_tafsir_ayah_floor: int = 3000
    # Fetched once by backend/scripts/quran/build_asbab.py; timelines use it to place reports that name no event.
    quran_surah_type_path: str = "data/quran/surah-type.json"
    # Written by the same script; lets the panel say how many reports are not shown.
    asbab_unmatched_path: str = "data/quran/asbab-unmatched.json"

    @field_validator("quran_search_source", mode="after")
    @classmethod
    def _check_search_source(cls, value: str) -> str:
        """A typo would silently pin search to the last branch, so it stops startup."""
        allowed = {"auto", "online", "local"}
        if (cleaned := value.strip().lower()) not in allowed:
            raise ValueError(
                f"QURAN_SEARCH_SOURCE must be one of {', '.join(sorted(allowed))}, got {value!r}"
            )
        return cleaned


class Dictionary(BaseSettings):
    """Dictionary lookups, a typed sentence's meaning, and Ibn Faris's roots."""

    dictionary_cache_size: int = 256
    # Fuzzy scan covers every indexed key, so a one-letter query matches thousands; past this cap extra candidates cannot change what is shown.
    dictionary_fuzzy_candidates: int = Field(default=200, gt=0)
    # Without a minimum, single letters match inside every query: a search for اخذ returned alif, khaa and dhal.
    dictionary_fuzzy_min_key: int = Field(default=3, gt=0)
    # The book whose English is the sense of a whole ayah typed into the dictionary (data/quran/editions.json).
    sentence_translation: str = "saheeh-en"
    # Word by word, each piece of a word shows up to this many of CAMeL's senses.
    sentence_senses: int = Field(default=2, gt=0)
    # What the model is handed instead: a word's senses out of context, for it to choose the one the sentence needs.
    sentence_fact_senses: int = Field(default=4, gt=0)
    # One English sentence back, plus a reasoning model's thinking.
    sentence_max_tokens: int = Field(default=1200, gt=0)
    # The page reader's lines, put to the model together (POST /api/dictionary/sentences): at most this
    # many in one call, one call charged to the AI budget, and this many tokens back for all of them.
    sentence_batch_max: int = Field(default=8, gt=0)
    sentence_batch_max_tokens: int = Field(default=3000, gt=0)

    # Ibn Faris's Maqayees as {"ك ت ب": {"core_meaning", "sarf_pattern", "variances": [...]}}.
    # Not shipped; panel says so until the file exists. Relative paths resolve inside backend/.
    root_meaning_path: str = "data/maqayees/roots.json"


class Listening(BaseSettings):
    """Hearing speech and recitation: the ears, the Qur'an model, placing and judging words."""

    # Hear on Groq's machines when a key exists: the model is several sizes bigger than what fits here.
    # Measured on one English word: 450ms with no local CPU vs 2,700ms with eight cores busy.
    # Local engine stays the fallback (no internet, dead key, spent allowance).
    # False means no sound ever leaves this computer.
    listening_hosted: bool = True
    # Ear names from services/recitation/ears.py: "hosted" Groq, "here" local, "letters" local Qur'an model (recitations only).
    # "here" goes last because it needs no key or internet, so it catches the fall.
    # Unknown names are logged and skipped; "here" is always appended so a typo cannot leave the app deaf.
    listening_ears: str = "hosted,letters,here"
    # Measured, one word: turbo ~135ms, whisper-large-v3 250 to 800ms. Speed wins until the full one hears better.
    listening_model: str = "whisper-large-v3-turbo"
    # Sets register, not words. Sent only when "Prefer Fusha" is on, never to the Qur'an model:
    # with it the last word of every ayah fell to 0.90 sure and it looped on invented words; without it every real word is 1.00.
    listening_fusha_hint: str = "هذا كلامٌ بالعربية الفصحى."
    # A fixed phrase, never the page's own words (those would hide a reader's mistakes). Groq's Whisper reads it as
    # the prompt, and then writes the recitation vowelled; without it the text comes back bare.
    # Measured on al-Fatihah 1:5-1:7: this phrase gave vowelled text 3 of 3 at 0.2 to 0.3s; a 76-letter hint 2 of 3.
    # Then on 47 correct clips (7 al-Fatihah, 40 from the marked set), word error with marks folded, vowelled replies, median:
    #   no hint 36.3% 0% 160ms; this phrase 38.6% 81% 165ms; "بِسْمِ اللَّهِ" 39.4% 74% 165ms; the fusha hint it replaces 37.8% 23% 160ms.
    # Vowels cost about 2 points of word error against none, a little under 1 against the old hint. Empty sends no hint.
    # Only the hosted ear sends it (recitation.hear); the Qur'an model on this machine never gets a hint.
    recitation_hosted_hint: str = "إِيَّاكَ نَعْبُدُ"
    # Groq's Whisper hears 30s at a time and cuts longer audio blindly: on 49:2-3 (60-90s) words were lost or doubled
    # at the seam and vowelling flipped mid-text. So a longer recording is cut here first, at the quietest
    # `listening_cut_window_s` within the last `listening_cut_search_s` of each `listening_piece_s` piece.
    listening_piece_s: float = Field(default=28.0, gt=0)
    listening_cut_search_s: float = Field(default=10.0, gt=0)
    # Half a second: a stop inside a word is shorter, so it cannot win; at 0.25s one cut fell inside بعضكم.
    listening_cut_window_s: float = Field(default=0.5, gt=0)
    # Short because the local engine answers in ~3s and a slow cloud answer has already lost; Groq turbo takes ~0.5s.
    listening_timeout_s: float = Field(default=4.0, gt=0)
    # Rest for a transient failure (no internet, rate limit, bad gateway); a settled one (rejected key, missing model) retires the ear.
    # Used only when the refusal does not say how long to wait.
    listening_rest_s: float = Field(default=60.0, gt=0)
    # Comma separated, one key per Groq account: Groq counts allowance per account, so two keys from one account buy nothing.
    # Separate from GROQ_API_KEY so a long recitation cannot exhaust grammar explanations. Blank falls back to the shared key.
    listening_groq_api_keys: SecretStr = SecretStr("")
    # Groq free tier: 20/min for whisper-large-v3-turbo. Times the keys, it is the pace /api/health gives the page.
    listening_rpm_per_key: int = Field(default=20, gt=0)
    # Read only by the frontend ears benchmark via process.env; declared so a shared .env validates.
    recitation_deepgram_api_key: SecretStr = SecretStr("")

    # Chosen over plain "base" on 36 mid-surah ayahs (310 words, frontend/scripts/ears.test.js):
    # this scored 8.1% error at 2050ms/ayah on this CPU; base 42.6% at 1504ms. Groq whisper-large-v3-turbo also 8.1%.
    # Over 16 recitations "base" beat "small" (both right first 15/16; 26s vs 64s), so smaller wins; sloppy words are absorbed by the matching.
    # A folder works too. To try a model tuned by scripts/recitation/finetune_ear, put in .env:
    #   RECITATION_MODEL=data/models/finetune-ear/ear-tuned
    #   LISTENING_EARS=here          (else Groq answers first and the folder is only the fallback)
    # The tuned champion since 2026-11-07: on IqraEval at wrong-below 0.1, F1 0.68 to 0.73 and right words red
    # 12.3% to 7.2% against OdyAsh/faster-whisper-base-ar-quran (ear_bench KEEP). Reverting this line serves OdyAsh again.
    recitation_model: str = "shafTheG/quran-ear@ba7b9dca9db7dfce83de409c44a5a65d30950a0f"
    # An ear on trial: a learner who picks "On trial" under Settings > Word checker has each word checked by it;
    # Groq still writes the words down. Empty hides the choice. Loaded like recitation_model and set by hand;
    # scripts/recitation/finetune_ear/cloud.py --ship serves a kept ear as recitation_model instead.
    recitation_tuned_model: str = ""
    # Search boxes are dictation, and the Qur'an model knows no other words:
    # "knowledge" came back as ذَرَ ضِرِّ الْمُؤْمِنِينَ, "mercy" as مَسْكُوبُ, where base heard both.
    # A recording is a recitation only when its language is asked for by name.
    dictation_model: str = "base"
    # tilawa's small Qur'an model (services/recitation/letters.py); writes letters in one pass. Only places.
    recitation_letters_path: str = "data/models/tilawa"
    # The sounds ear (services/recitation/sounds.py): a wav2vec2 letter-and-vowel model, int8, built by
    # scripts/recitation/build_sounds_ear.py. Display only: it never changes a word's colour.
    recitation_sounds: bool = True
    recitation_sounds_path: str = "data/models/phoneme-ear"
    # Each ayah's expected sounds word by word, so the server needs no phonemizer.
    recitation_sounds_reference_path: str = "data/quran/phonemes.json"
    # Longer recordings are not listened to for sounds; the sureness check hears 30s at most too.
    recitation_sounds_max_seconds: float = Field(default=30, gt=0)
    recitation_device: str = "cpu"
    recitation_compute: str = "int8"
    # Pinned: a few seconds of speech is too little for language detection, and a wrong guess returns the wrong language.
    recitation_language: str = "ar"
    # Pinning search boxes to Arabic wrote English words in Arabic letters ("knowledge" as نالج).
    # Choosing only from this list stops the guess drifting to Urdu or Persian. One name pins it again.
    # Both ears read it; a new name also needs its spelling and alphabet in recitation/hosted.py _LANGUAGES.
    dictation_languages: str = "ar,en"
    # Default was 5, five times the work for the same ayah every time; matching needs close, not right. Most of the speed win.
    recitation_beam: int = Field(default=1, gt=0)
    # Browser recordings always carry silence before and after.
    recitation_trim_silence: bool = True
    # The untrimmed retry means silence reaches the model, which fills it with a real word (3s of nothing became وَالْمُؤْمِنِينَ).
    # Measured no-speech: 0.24 to 0.27 on silence and room noise, 0.00 on every ayah.
    recitation_no_speech_max: float = 0.15
    # 0 = off, the biggest saving in reciting: dropping unsure words needed word timing, most of the cost.
    # The transcript now only says where on the page you are, so dropping words just breaks the run that finds the place.
    # Measured on 30 marked recordings, 0.94 vs 0.0:
    #   2708ms vs 1292ms per recording; placed 97% vs 100%; whole ayah found 57% vs 87%; words judged 84% vs 93%.
    # See backend/scripts/recitation/time_placing.py.
    recitation_word_min: float = 0.0
    # Bring quiet recitations up before listening (services/recitation/loudness.py): voice, silence trim and word
    # sureness are all judged against a fixed idea of loudness. Target is mean level; 0.06 is an ordinary laptop-mic speaking level.
    recitation_loudness_target: float = 0.06
    # Peak cap, so nothing crackles.
    recitation_loudness_ceiling: float = 0.95
    # Below this it is left alone, so a silent room is never lifted into a word.
    recitation_loudness_floor: float = 0.002
    recitation_loudness_most: float = 20.0
    # How a word's pieces become one sureness: "worst" (its least sure piece), "mean", "worst-but-one" (forgives
    # one bad piece). "worst-but-one" also forgave a dropped silent letter, which is one bad piece: it caught 22% of
    # them. ear_bench, ear 0034c0bd, 2026-11-10, each rule at its own red cut (frontend recite.json wrong-below):
    #   IqraEval: AUC 0.918 vs 0.896 (gain 0.012 to 0.032), slips caught 81% vs 73%, right words red 7.2% both
    #   marked recordings never trained on: no sure harm (35 slips, AUC gain -0.057 to +0.037)
    # The cut sits near zero, so it moves with the ear: re-grade both together (finetune_ear/README.md).
    recitation_sure_of_word: str = "worst"
    # Decoder holds 448 pieces, ~3 per word; a ten-second recording holds far fewer than this, so more means placing went wrong.
    recitation_sure_max_words: int = Field(default=100, gt=0)
    # Frames of sound handed to the ear when scoring words; a frame is 10ms, so 1500 is 15s.
    # Padding to the ear's full 30s costs the same as sound (5s and 25s recordings both took 1,410ms over 483 checks);
    # handing the recording's length rounded up to a block cut the middle check from 967ms to 541ms over 1,950 recordings.
    # Not lower than 1500: the ear was trained only on 30s stretches, and shorter windows score lower, not just noisier.
    # At block 100 the same false-red rate caught 6.5% of vowel slips vs 17.8% at 30s.
    # At 1500: beginner 0.6% wrongly red, 19.5% slips caught (was 0.7%, 17.8%); standard 1.5%, 33.5% (was 1.6%, 31.9%).
    # Rounded so the ear sees a few sizes repeatedly. 3000 restores full 30s padding.
    # Before lowering, rerun rescore_recitation.py then sweep_sureness.py.
    recitation_window_block: int = Field(default=1500, gt=0, le=3000)
    recitation_check_ayahs_max: int = Field(default=60, gt=0)
    # POST /api/listen/check: a page is a few hundred chars; far past that no reading could have produced it.
    recitation_check_heard_max_chars: int = Field(default=2000, gt=0)
    # A recording cut inside a word (4s chunk of إياك نعبد وإياك نستعين) made the model loop: نعبد وإياك eleven times, 12s to decode.
    # 1.2 stopped the loop (2s) and changed no other reading tried; no_repeat_ngram_size misspelt الرحيم.
    recitation_repetition_penalty: float = 1.2
    # Measured on 12 recitations each, read/check ms: 4 threads 4029/1300, 8 3660/1109, 12 3147/912, 16 2717/887.
    # More is faster all the way up. 12 not 16: 16 buys 14% more and leaves nothing to draw the page while someone recites.
    recitation_threads: int = Field(default=12, gt=0)
    recitation_matches: int = Field(default=5, gt=0)
    # How much better the best place in the Qur'an must fit than the next before it is sure (locate.py).
    # 1,050 Groq readings in 4-word pieces: 0.05 placed 1,602 right and 2 wrong, 0.1 1,247 and 0, 0.15 1,012 and 0.
    recitation_place_margin: float = Field(default=0.1, gt=0, lt=1)
    # How well the best place must fit (0 to 1) before it can be sure; a lone candidate used to be sure at any fit.
    recitation_place_fit: float = Field(default=0.9, gt=0, le=1)
    # Words of an unsure reading carried in front of the next one's lookup; more drags the fit of a fresh reading down.
    recitation_place_carry_words: int = Field(default=8, gt=0)
    # Words heard in order that place a recording on the page or in the Qur'an. One shared word does not: النَّاسِ is in every ayah of an-Nas.
    recitation_place_min_words: int = Field(default=2, gt=0)
    # Starts compared letter by letter (locate.py); the rest are left out by their votes alone.
    recitation_place_keep: int = Field(default=8, gt=0)
    # Words a reading may gain or drop against the text, either side of a start (locate.py).
    recitation_place_slack: int = Field(default=2, gt=0)
    # Length of the runs the ayah matcher compares first. Three is the size SQLite's trigram index uses for the app's other Arabic search.
    recitation_match_run: int = Field(default=3, gt=0)
    # How much of an ayah having been recited counts, once it is known to hold the words. At 0 the two ayahs ending in
    # the same phrase tie; at 1 anybody stopping halfway is punished. Half of each keeps the right answer first in both.
    recitation_match_coverage: float = Field(default=0.5, gt=0, le=1)
    # Ayahs the first, cheap pass hands on to be compared properly.
    recitation_match_considered: int = Field(default=120, gt=0)
    # A minute of browser audio is about 1 MB.
    recitation_max_mb: int = Field(default=12, gt=0)
    # A reading is one window of at most 25s (frontend recite.json window-s), a long upload up to 90s (hosted ear cuts it); past this once decoded is
    # refused before any model runs, so a few huge uploads cannot keep the CPU busy for minutes.
    listen_max_seconds: float = Field(default=120, gt=0)
    # Readings that may wait for the local ear's turn (routers/listen.py); one more is refused 503 at once.
    listen_queue_max: int = Field(default=4, gt=0)
    # No default-book setting on purpose: the panel opens on the manifest's first book, then the reader's last choice.
    # A setting would be a second source that could disagree.


class Speech(BaseSettings):
    """Speaking Arabic aloud: voices, pace, limits and the cache."""

    # Real reciters are played by the page, not listed here.
    speech_voices: str = "fastpitch"
    # The machine's outgoing proxy (HTTPS_PROXY), handed to edge-tts, whose aiohttp ignores it otherwise; "" is none.
    https_proxy: str = ""
    # FastPitch has four speakers; 3 was heard best by Whisper (21% letters wrong, speaker 0 41%).
    speech_fastpitch_speaker: int = Field(default=3, ge=0, le=3)
    # Silence before and after every FastPitch word. A phone wakes its speaker as a sound
    # starts and loses the first tenth of a second, which was the word's first letter.
    speech_lead_ms: int = Field(default=150, ge=0, le=1000)
    # Every made word scaled to this peak, so one is never louder than the next; and faded
    # in and out over speech_fade_ms, so it starts and stops without a click.
    speech_peak: float = Field(default=0.9, gt=0, le=1)
    speech_fade_ms: int = Field(default=8, ge=0, le=100)
    # The recording studio (services/speech_recordings.py): who may add a person's voice for a word.
    # Empty turns the studio off. A recording is at most recording_max_kb, and is saved
    # trimmed of the quiet around it, with speech_lead_ms put back on each side.
    recorder_key: SecretStr = SecretStr("")
    recording_max_kb: int = Field(default=512, gt=0)
    # Whole colloquial dialogue lines; the longest is 104.
    speech_max_chars: int = Field(default=120, gt=0)
    speech_rest_s: float = Field(default=60.0, gt=0)
    # A word is ~25 KB, a dialogue line a few hundred; the oldest go first past this.
    # Every line made ahead (scripts/speech/premake_speech.py: Colloquial, quiz words, example sentences) is ~1.9 GB, so this leaves room past it.
    speech_cache_max_mb: float = Field(default=3000.0, gt=0)
    # Asks a minute per visitor; a phrase counts one ask per speech_chars_per_ask letters.
    # The second is for everyone together (per server process, like analyze_all_per_minute).
    speech_per_minute: int = Field(default=60, gt=0)
    speech_all_per_minute: int = Field(default=600, gt=0)
    speech_chars_per_ask: int = Field(default=40, gt=0)


class Journal(BaseSettings):
    """The recitation journal file and its limits."""

    # See services/learner/journal.py. Relative to the project root (folder holding backend/), unlike data_path's paths: it sits beside backend.log.
    journal_path: str = "logs/recite-journal.jsonl"
    journal_max_kb: int = Field(default=5120, gt=0)
    # Older rotated files are deleted, which keeps the log folder bounded.
    journal_keep: int = Field(default=3, gt=0)
    # Page batches are capped by event count and wire size so one runaway session cannot fill the journal with an unbounded POST.
    journal_page_events_max: int = Field(default=50, gt=0)
    journal_page_bytes_max: int = Field(default=65536, gt=0)
    # Every search people type and what came back (journal.note_search). Never rotated: it is the
    # record of real questions that a search yardstick, and later any training, is built from.
    search_log_path: str = "logs/searches.jsonl"
    # The security log (services/core/audit.py): refused and failed answers and account events, one JSON
    # line each, no bodies, no typed text. Rotated by deploy/logrotate.conf, not here: two processes write it.
    security_log_path: str = "logs/security.jsonl"


class Daleel(BaseSettings):
    """Daleel search and Grow's paths."""

    # Rebuilt by backend/scripts/daleel/build_daleel_index.py, never written while serving.
    daleel_index_path: str = "data/daleel.db"
    # Hand-written: sources.json and worlds/<id>/, read once. See routers/grow.py.
    grow_dir: str = "data/grow"
    # Past a handful of passages the list is scrolled, not read.
    daleel_result_limit: int = Field(default=12, gt=0)
    # How far "Show more" may widen one page. Each passage asks the index for
    # daleel_candidate_factor rows, so 48 is the most one question reads in.
    daleel_result_limit_max: int = Field(default=48, gt=0)
    # Passages shown either side of one opened "in context"; a page or so of the book.
    daleel_context_span: int = Field(default=3, gt=0)
    # Share of the typed words a passage must hold to count as an answer; below it the search says
    # "not in these books". Measured 2026-11-24 on 16 questions: 0.6 keeps all 11 covered ones answered and
    # stops all 5 uncovered ones; the PBS's 0.5 let one word of two pass ("stock market"), 0.75 dropped covered ones.
    daleel_answer_share: float = Field(default=0.6, gt=0, le=1)
    # Arabic words typed together that make a quotation, answered only by every word of it.
    daleel_quote_words: int = Field(default=3, gt=1)
    # What a related word (synonym, translation) counts for in place of a typed one.
    daleel_related_weight: float = Field(default=0.6, gt=0, le=1)
    # A common word expands to its root family plus synonyms (hundreds for قول); capped to avoid a hundred-term search.
    daleel_root_expand_max: int = 6
    # Lower than the cap above because each translation also brings its root: six made a twelve-term search vs one to three for Arabic.
    # Measured over twelve English questions: three kept as many exact matches (more on six) and made most searches twice as fast.
    daleel_english_expand_max: int = 3
    # Terms one question may put to the trigram index. 24 to 12 kept the same twelve passages on 8 of 10
    # questions and cut "the mercy of god" from 1.7 s to 0.35 s; six lost half the passages on long questions.
    daleel_max_terms: int = Field(default=12, gt=0)
    # Two-letter words one question may put to the word index; each is an indexed lookup.
    daleel_max_short_terms: int = Field(default=6, gt=0)
    # Rows ranked per passage kept; stops a common root dragging thousands of rows into memory.
    daleel_candidate_factor: int = Field(default=20, gt=0)
    # The least each source may bring, however small the cap.
    daleel_per_source_least: int = Field(default=8, gt=0)
    # Build-time only (index/champions.py). A word in at least this many passages gets a champion list:
    # its best passages per source, scored once at build so a search reads them instead of scoring every match.
    daleel_champion_least_hits: int = Field(default=1000, gt=0)
    # How many of each source's best passages a champion list keeps. A search wanting more per source
    # (past ~3x the default page) is asked the ordinary way. Written into the index, so changing it needs a rebuild.
    daleel_champion_depth: int = Field(default=64, gt=0)
    # A champion word in at least this share of all passages is scored only where it can still change the page
    # (index/max_score.py): its IDF is near zero, so it moves scores little but costs a score for every passage.
    daleel_skip_word_share: float = Field(default=0.25, gt=0, le=1)
    # Books one search may name; a request naming hundreds is not a reader choosing.
    daleel_max_books: int = Field(default=40, gt=0)
    # Longer than the longest book name with room to spare; a longer one matches nothing.
    daleel_max_book_chars: int = Field(default=120, gt=0)
    # No minimum-word-length setting here on purpose: it is a property of SQLite's trigram tokenizer and lives in services/text/fts.py.
    # A duplicate here once switched off typo tolerance silently when only one copy changed.


class Content(BaseSettings):
    """Timelines, Dawah and Colloquial data folders."""

    # library.json plus one file per section under sections/; checked on load by services/timelines.py.
    timelines_dir: str = "data/timelines"
    dawah_path: str = "data/dawah/dawah.json"

    # Model-written, checked on load by services/colloquial/loader.py.
    colloquial_dir: str = "data/colloquial"


class Hadith(BaseSettings):
    """Hadith books, search, meaning, narrators, weak points and the spelling repair."""

    # Hadith that seem to conflict, grouped by al-Tahawi's own chapters, and the
    # paragraphs the cutter could not place. Both written by build_mushkil.py.
    mushkil_path: str = "data/hadith/mushkil-tahawi.json"
    mushkil_unplaced_path: str = "data/hadith/mushkil-unplaced.json"
    # Written by scripts/hadith/fetch_hadith_collections.py.
    hadith_dir: str = "data/hadith"
    # Built from hadith_dir by scripts/hadith/build_hadith_index.py. Never written while serving.
    hadith_index_path: str = "data/hadith.db"
    # Narrators of the hadith chains, read from sunnah.com by scripts/hadith/fetch_rijal.py (knobs in rijal_dir/rijal.json).
    rijal_dir: str = "data/rijal"
    # Raw pages the fetch cached; build_rijal.py reads them, the app never does.
    rijal_pages_dir: str = "data/rijal/pages"
    # Built by scripts/hadith/build_rijal.py. Never written while serving.
    rijal_index_path: str = "data/rijal.db"
    # Narrators one search lists.
    rijal_result_limit: int = Field(default=20, gt=0)
    # Narrators one page of the narrator list shows, and the most a request may ask for.
    rijal_list_page: int = Field(default=60, gt=0)
    rijal_list_max: int = Field(default=200, gt=0)
    # Hadith one narrator's page lists, all of them behind "Show all".
    rijal_hadith_limit: int = Field(default=5000, gt=0)
    # Words of each one's text that list shows after the chain, as sunnah.com opens it.
    rijal_opening_words: int = Field(default=12, gt=0)
    # Weak points on the chains: the rule and its words, and the file built from rijal.db with them (scripts/hadith/build_usul.py).
    usul_dir: str = "data/usul"
    usul_index_path: str = "data/usul/usul.db"
    # Hadith one page of a ruling's list shows, and the most a request may ask for.
    usul_term_page: int = Field(default=60, gt=0)
    usul_term_max: int = Field(default=200, gt=0)
    # The narrator books (Taqrib, Ta'rif, Jami', Mukhtalitin) scripts/hadith/fetch_usul.py downloads; build_usul.py reads them, the app never does.
    usul_books_dir: str = "data/usul/books"
    # A hadith is read in full, so a long results page stops being read.
    hadith_result_limit: int = Field(default=20, gt=0)
    # A typed word no search knows is swapped for the likeliest meant word
    # (services/text/spelling.py): at most this many slips per letter (a quarter:
    # one in a short word, two in a long one), each slip costing this much
    # log-frequency, so a word a slip further must be that much more common.
    spelling_edits_per_letter: float = 0.25
    # Below this many letters a word is mostly particle; one edit turns it into too many others.
    spelling_min_letters: int = Field(default=3, gt=0)
    spelling_edit_cost: float = 3.0
    # How common a hadith word is: this much its share of everyday writing
    # (services/text/spelling.py everyday), the rest its share of the hadith. Everyday
    # writing keeps real words the hadith never use ("jail") from being "fixed".
    hadith_repair_everyday_weight: float = 0.9
    # English letters spell a long Arabic vowel doubled (dawood, jibreel); undoing
    # them is one slip in all (services/text/spelling.py slips), not one per letter.
    spelling_long_vowels: dict[str, str] = {"ee": "i", "oo": "u", "ou": "u", "aa": "a"}
    # A collection's name words that the hadith themselves use at least this
    # share of the time ("muslim", مسلم) read as words, not the name, unless the
    # search is only the name and a number (services/hadith/reference.py).
    # Measured: names at most 2e-5 of the text, "muslim" 6e-4.
    hadith_name_common_share: float = 1e-4
    # Words that describe the question, not the hadith: "hadith about the cat".
    # No index can count these, since the hadith never say them of themselves.
    hadith_query_framing: tuple[str, ...] = ("hadith", "hadeeth", "ahadith", "narration", "narrations",
                                             "about", "regarding", "concerning", "حديث", "احاديث")
    # Chapters offered beside the hits, counted from where the hits fall.
    hadith_chapter_hints: int = 5
    # English endings the index's stemmer keeps apart, swapped either way so a typed word also finds its kin:
    # anger/angry, greed/greedy, patience/patient, envy/envious. Only a kin at least this long that at least this
    # many hadith hold is searched, so a stray spelling ("angr") never is. -ful, -ness, -ing the stemmer joins already.
    hadith_kin_endings: tuple[tuple[str, str], ...] = (("er", "ry"), ("", "y"), ("ce", "t"), ("y", "ious"))
    hadith_kin_min_letters: int = Field(default=4, gt=0)
    hadith_kin_min_hadith: int = Field(default=3, gt=0)
    # Search by meaning (services/hadith/meaning.py). Built from hadith_index_path by
    # scripts/hadith/build_hadith_meaning.py; absent means words alone. Chosen on the
    # yardstick: mpnet-base 64/70 (loose 17/22) vs MiniLM-L12 61 (14), e5-small 60,
    # potion 55, words alone 54. Costs ~3x MiniLM to build; a search 54 -> 61ms on a desktop.
    hadith_meaning_path: str = "data/hadith_meaning.db"
    hadith_meaning_model: str = "sentence-transformers/paraphrase-multilingual-mpnet-base-v2"
    # The model was trained on 128 tokens; a long hadith is judged by its opening.
    hadith_meaning_max_tokens: int = Field(default=128, gt=0)
    # Word and meaning rankings are merged by reciprocal rank: 1/(k + rank) summed.
    # 60 is the standard constant; larger flattens the difference between ranks.
    # Measured against the yardstick's 81 (74 found then, MRR 0.76) and all lower, so left out: meaning
    # weighted 1.5-2x (65-72), k 10/30 (same), a boost for hadith retold in more books (72-73),
    # retellings pooling their scores (66-72), one retelling per hadith (73), a softer length penalty (71-73).
    hadith_meaning_fusion_k: int = Field(default=60, gt=0)
    # After the model fails to load (no network for its first fetch), searches
    # answer by words alone for this long before loading is tried again.
    hadith_meaning_retry_seconds: float = 300.0


class Progress(BaseSettings):
    """Answers, review schedule, accounts and checked practice sentences."""

    # The only database written while serving. Created on first use; deleting the file forgets everything.
    progress_db_path: str = "data/progress.db"
    # Slower answers keep right/wrong but skip timing averages: past two minutes the question likely sat open,
    # and one such value buries every real answer around it.
    progress_timing_cap_ms: int = Field(default=120_000, gt=0)
    # FSRS-6 spaced review (services/learner/review_schedule.py): the chance of still remembering a word
    # when it comes due. Higher means more reviews; both knobs must be inside (0, 1).
    progress_review_retention: float = 0.9
    # A word counts as known once it has left learning and the chance of recalling it is at least this.
    # Below the retention target, so a word stays known a while after it falls due rather than the day it does.
    progress_known_retrievability: float = 0.8
    # A first right answer comes back after this many hours to be confirmed; a wrong one is due at once.
    # A day keeps same-session guesses out of Review and makes "known" mean right on two separate days.
    progress_learning_hours: int = Field(default=24, gt=0)
    # Without it SQLite gives up the moment two answers land together, which auto-advance makes ordinary.
    progress_busy_timeout_ms: int = Field(default=5000, gt=0)
    # An answer given with no signal waits on the phone and says how long ago it was given, so it lands on the
    # day it was given. Further back than this it lands now: a day's catch-up is honest, a week's is a made-up streak.
    progress_late_answer_max_ms: int = Field(default=172_800_000, gt=0)
    # XP per right answer, once per item per day (services/learner/rewards.py).
    rewards_xp_per_answer: int = Field(default=10, gt=0)
    # Level n needs this × n XP to reach n + 1.
    rewards_level_step: int = Field(default=100, gt=0)
    # A device's guest record with no answer for this many days is deleted at startup (lifecycle.sweep_guests).
    # Long, not Firebase's 30: spaced review brings a known word back weeks later, and that guest must find it.
    # Runs as the "guest_sweep" startup step: a startup_background set in .env must name it, or nothing is swept.
    progress_guest_days: int = Field(default=180, gt=0)
    # Accounts (services/learner/username.py): a username, no password. Longest name allowed after cleaning.
    username_max: int = Field(default=40, gt=0)
    # Largest shelf (everything the page keeps for one account) the server takes, in bytes.
    saved_max_bytes: int = Field(default=512_000, gt=0)
    # Beta testing: the log-in box lists every username so a tester can pick one. Off: the app is
    # launched, and with no password the list is every account anyone could act as. On only for a test server.
    beta_list_accounts: bool = False
    # Accounts from before device tokens (services/learner/tokens.py) have none. While claims are open, the
    # first page to log in to one claims it (trust on first use, logged as "token_claimed"), and until then its
    # name alone still reads and answers, so a page from before tokens keeps working. They close by themselves
    # at 00:00 UTC on `account_claims_until`, about a month after tokens ship (docs/plans/2026-11-11-security.md
    # §5.3): an account nobody claimed by then opens only with a code the owner makes
    # (python -m backend.scripts.recovery_code NAME). ACCOUNT_CLAIMS_UNTIL=2027-01-15 in .env moves the date;
    # ACCOUNT_CLAIMS_OPEN=false closes them now. Read both through `claims_open()`.
    account_claims_open: bool = True
    account_claims_until: date = date(2026, 12, 12)

    def claims_open(self) -> bool:
        return self.account_claims_open and datetime.now(UTC).date() < self.account_claims_until
    # The device-token cookie is __Host- and Secure. Browsers keep a Secure cookie from plain http only on
    # http://localhost, and Safari not even there. So a dev server opened on http://127.0.0.1, a LAN address
    # (http://192.168..., a phone on the same wifi), or in Safari sets COOKIE_SECURE=false in .env (the cookie is
    # then plain "tafheem"). Chrome, Edge and Firefox on http://localhost need nothing.
    cookie_secure: bool = True
    # How many accounts the leaderboard lists; the asker's own place is always sent too.
    leaderboard_size: int = Field(default=20, gt=0)
    # Circle kinds (services/learner/circles.py): each kind's members_see_details flag. True: every joined
    # member sees every other member's full overview; False: only admins (and admins of circles above) do.
    circle_kinds: dict[str, bool] = {"friends": True, "family": False, "class": False, "team": False}
    circle_name_max: int = Field(default=60, gt=0)
    # Checked practice sentences (services/learner/sentence_check.py): AI tries per request,
    # learnt words needed before asking, and particles any sentence may use.
    sentence_max_tries: int = Field(default=3, gt=0)
    sentence_min_learnt: int = Field(default=10, gt=0)
    sentence_prompt_words: int = Field(default=60, gt=0)  # a random few, so prompts stay short and vary
    sentence_free_words: list[str] = ["و", "ب", "ل", "ف", "في", "من", "على", "إلى"]

    @field_validator("progress_review_retention", "progress_known_retrievability", mode="after")
    @classmethod
    def _check_probability(cls, value: float, info: ValidationInfo) -> float:
        """A chance of 0 or 1 breaks the schedule maths, so startup stops."""
        if not 0 < value < 1:
            raise ValueError(f"{info.field_name.upper()} must be between 0 and 1 (exclusive), got {value!r}")
        return value

    @field_validator("progress_learning_hours", mode="after")
    @classmethod
    def _check_learning_hours(cls, value: int) -> int:
        """No wait would let one lucky guess count as learnt, so startup stops."""
        if value <= 0:
            raise ValueError(f"PROGRESS_LEARNING_HOURS must be above 0, got {value!r}")
        return value


class Reading(BaseSettings):
    """The page reader: a picture of Arabic text read into text (services/reading)."""

    # Largest picture POST /api/read/image takes. The page shrinks a phone photo to about half a
    # megabyte before it sends it, so this only turns away what no page of text needs.
    read_max_kb: int = Field(default=8192, gt=0)
    # Tesseract's mean word confidence (0-100) at or over which its reading stands and no model is asked.
    # Measured on printed pages and screenshots: 86-91 for a clean read, 35-55 for a fully vowelled page,
    # where it takes the marks for letters.
    read_sure_confidence: int = Field(default=80, ge=0, le=100)
    # Below this, an unsure reading may be a page held sideways, worth Tesseract's orientation check (about
    # a second). An upright but unsure page (vowelled, a photo) reads well above it; a sideways one near 25.
    read_sideways_confidence: int = Field(default=40, ge=0, le=100)
    # The hosted model asked when Tesseract is unsure, on the Groq key; blank never asks one.
    # Groq's one vision model open to every key (a preview, docs checked 2026-11-21).
    read_model: str = "qwen/qwen3.8-27b"
    read_max_tokens: int = Field(default=4096, gt=0)
    # The longest Tesseract may take over one picture before the reader gives up on it.
    read_seconds: float = Field(default=20.0, gt=0)
    # Pictures a minute per visitor, and for everyone together (services/core/ratelimit.PICTURE).
    # Pictures read at the same moment, and how many more may wait for a turn (routers/read.py); one past
    # that is refused 503 at once. Each read is a core's worth of Tesseract for up to read_seconds.
    read_at_once: int = Field(default=2, gt=0)
    read_queue_max: int = Field(default=6, ge=0)
    read_per_minute: int = Field(default=12, gt=0)
    read_all_per_minute: int = Field(default=120, gt=0)


class Server(BaseSettings):
    """The port, what loads at startup, which pages may call, and the longest search query."""

    # Declared because .env sets PORT and this class forbids unknown keys; dropping it fails startup.
    # The running port comes from the --port flag start.sh passes to uvicorn.
    port: int = Field(default=8000, gt=0)
    # Startup loaders by name (services/core/startup.py STEPS). wait: done before the first request is served.
    startup_wait: list[str] = ["dictionary", "root_meanings"]
    # background: started and left to finish, so the first use finds them loaded. Drop a name on a small machine:
    # recitation ~1s, 150MB (first recitation loads it instead); nahw_parser ~110MB ONNX + CAMeL BERT, ~600MB, ~8s+;
    # colloquial reads and checks every unit, ~3s, which the first Colloquial visit after a restart waited out;
    # hadith_meaning ~2s, ~150MB model + 50MB vectors, which the first hadith search waited out;
    # sarf_reader ~4s building the verb shapes the Nahw tab reads commands with;
    # daleel ~1s, two searches, which the first Daleel search after a restart waited out (expand 823ms).
    startup_background: list[str] = [
        "recitation", "speech", "colloquial", "nahw_parser", "sarf_reader", "hadith_meaning", "daleel", "guest_sweep",
    ]

    # Longest question any search box sends (Daleel, Hadith, Dictionary, Qur'an); past it, a paste, not a search.
    search_max_query_chars: int = Field(default=200, gt=0)

    cors_origins: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:3000",
        ]
    )


class Settings(Ai, Nahw, Quran, Dictionary, Reading, Listening, Speech, Journal, Daleel, Content, Hadith, Progress, Server):
    """Every setting, one per line in the groups above. Env names are the field names: grouping changes none."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @field_validator("groq_api_key", "listening_groq_api_keys", mode="after")
    @classmethod
    def _check_key_format(cls, value: SecretStr, info: ValidationInfo) -> SecretStr:
        """Refuse a malformed key (an inline comment, a space inside it) at startup."""
        if any(" " in key.strip() or "#" in key for key in value.get_secret_value().split(",")):
            name = info.field_name.upper()
            raise ValueError(
                f"{name} appears malformed (contains spaces or '#'). "
                "Remove inline comments from .env. "
                f"Example: {name}=your_key_here"
            )
        return value

    @property
    def listening_keys(self) -> list[str]:
        """Own listening keys, else the shared one, else none. Deduplicated."""
        own = list(dict.fromkeys(key.strip() for key in self.listening_groq_api_keys.get_secret_value().split(",") if key.strip()))
        shared = self.groq_api_key.get_secret_value().strip()
        return own or ([shared] if shared else [])


@lru_cache()
def get_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as err:
        # Pydantic's own message prints each rejected value, and a rejected value can be a key.
        named = ", ".join(f"{'.'.join(map(str, e['loc']))} ({e['type']})" for e in err.errors())
        raise SystemExit(f"Invalid settings in .env or the environment (values not shown): {named}") from None


@lru_cache()
def confined(name: str, value: str) -> Path:
    """Checking half of data_path, also for a model folder named by its value (services/recitation/whisper.py); cached per value (not per name, which froze the first path a test set)."""
    base = Path(__file__).resolve().parent
    target = (base / value).resolve()
    if not target.is_relative_to(base):
        raise ValueError(f"{name} must stay inside {base}, got {value!r}")
    return target


def data_path(name: str) -> Path:
    """A configured data file, confined to backend/.

    `base / value` discards base when value is absolute, so one absolute path in .env
    could move a database anywhere, and build scripts write to these paths.
    Takes the setting's name so the error says which to fix.
    Resolving is cached: ~1ms on Windows, and ayah lookups ask three times, which cost 20x the query.
    """
    return confined(name, getattr(get_settings(), name))
