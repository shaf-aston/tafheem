"""A typed sentence's i'raab, by the book's rules alone (no AI, no network).

1. CAMeL reads each word (morphology).
2. An ayah the Quranic Treebank recorded is read from that record (tarkeeb_store);
   anything else goes to the parser and the book's tree (syntax), which alone name
   each word's job and its case. A word the tree leaves unnamed stays a gap.
3. Each card is built once (cards): what the word is (rule_engine), the tree's name
   on it, then its sign. The summary is the picture's top label, so the cards, the
   line above them and the picture all come from one reading.

The Analyse page and the practice questions both read sentences through here.
"""
from __future__ import annotations

import copy
import threading
from contextlib import nullcontext
from functools import lru_cache

from backend.config import get_settings

from backend.services.text.arabic_text import strip_diacritics, words
from backend.services.nahw import card_wording
from backend.services.nahw.card_wording.reason import Reason
from backend.services.sarf import morphology
from backend.services.core import provenance
from backend.services.quran import corpus as quran_corpus
from backend.services.nahw import rule_engine
from backend.services.nahw import signs
from backend.services.nahw import syntax
from backend.services.nahw import tarkeeb_store
from backend.services.nahw import tree_columns
from backend.services.text.harakat import CASE_LETTER, CASE_NAME, no_vowels_typed, typed_case
from backend.services.nahw.book import case_of, is_object_stem, particle_names, reason, sakt_said, teacher_rules
from backend.services.nahw.roles import NAMED, role_key
from backend.services.nahw.syntax import is_built, names_a_sentence


def analyze(sentence: str, recorded: bool = True, timings=None) -> dict:
    """{words, summary, source, tree, parse, read_failed} for one sentence; `tree` is None when nothing joins.
    `recorded=False` skips the treebank and always works the sentence out. The summary is the picture's own top label, so the line above the cards and the
    picture can never name the sentence apart; with no picture, or a phrase (محمد بن عبد الله), there is none.
    A sentence read lately is answered from memory (settings analyses_kept), as a copy the caller may change;
    a failed read (the parser not up yet) is not kept, so the next ask reads it again.
    `timings` (utils.Timings), when given, gets each step of a fresh read, so a slow answer names its slow step."""
    _steps.timings = timings
    try:
        answer = _kept(sentence, recorded)
    finally:
        _steps.timings = None
    if answer["read_failed"]:
        _kept.cache_clear()
    return copy.deepcopy(answer)


_steps = threading.local()  # the caller's Timings, per thread, so the kept answers' cache key stays the sentence


def _step(name: str):
    timings = getattr(_steps, "timings", None)
    return timings.step(name) if timings else nullcontext()


@lru_cache(maxsize=get_settings().analyses_kept)
def _kept(sentence: str, recorded: bool) -> dict:
    return _read(sentence, recorded)


def _read(sentence: str, recorded: bool) -> dict:
    with _step("pick"):
        picks = morphology.pick(words(sentence), syntax.disambiguator())  # the one reading, cards and parser alike
    with _step("tag"):
        tags = morphology.analyze_sentence(sentence, picks)
    record = tarkeeb_store.for_sentence(sentence) if recorded else None
    if record:  # the treebank names every word: nothing is left to a guess
        tags = [{**tag, "assumed": None} for tag in tags]
    with _step("parse"):
        parsed = record or syntax.read(sentence, picks)
    if not record:
        with _step("rival"):
            _rivalled(sentence, picks, tags, parsed)
    tree = _drawn(record) if record else parsed["tree"]
    return {
        "words": _paused(cards(tags, parsed["roles"]), words(sentence), picks),
        "summary": label if tree and names_a_sentence(label := tree["tree"].get("label")) else None,
        "source": provenance.of("treebank" if record else "nahw"),
        "tree": tree,
        "parse": parsed.get("parse"),
        "read_failed": bool(parsed.get("failed")),
        "unvowelled": teacher_rules()["case_said"]["unvowelled"] if no_vowels_typed(words(sentence)) else None,
    }


def _rivalled(sentence: str, picks: list[dict], tags: list[dict], parsed: dict) -> None:
    """A word the typed letters leave open has a rival reading (morphology._rival). The sentence is read once more
    with the rivals swapped in (at most settings rivals_read); a word whose job is then another says so on its tag,
    `assumed` {"other": its job, "if": the rival word that makes it so}, and a verb whose voice flipped says that
    ({"vox"}). A sentence whose letters settle every word has no rival and costs no second read."""
    rivals = {i: p["rival"] for i, p in enumerate(picks) if p.get("rival")}
    rivals = dict(list(rivals.items())[:get_settings().rivals_read])
    if not rivals or parsed.get("failed") or len(parsed["roles"]) != len(tags):
        return
    second = syntax.read(sentence, [rivals.get(i, p) for i, p in enumerate(picks)])
    if second.get("failed"):
        return
    for j, (tag, one, two) in enumerate(zip(tags, parsed["roles"], second["roles"])):
        if j in rivals and rivals[j].get("pos") == picks[j].get("pos") == "verb" and rivals[j]["vox"] != picks[j]["vox"]:
            tag["assumed"] = {"vox": rivals[j]["vox"]}
        elif two["role"] and strip_diacritics(two["role"]) != strip_diacritics(one["role"] or ""):
            tag["assumed"] = {"other": two["role"], "if": min(rivals, key=lambda i: abs(i - j))}


def _paused(cards: list[dict], written: list[str], picks: list[dict]) -> list[dict]:
    """مَالِيَهْ: a card read the word as said joined (مَالِيَ, morphology.pick); it shows the word as
    written, and says what its هاء السكت is."""
    if len(cards) != len(written):
        return cards
    for card, word, picked in zip(cards, written, picks):
        if picked.get("said"):
            said = Reason.read(card["reason"])
            said.extras.append(sakt_said())
            card.update(word=word, reason=said.text())
    return cards


def ayah_tree(surah: int, ayah: int) -> dict:
    """An ayah the treebank has no record of, read as a typed sentence is: one engine,
    one set of rules, so an ayah and the same words typed are named alike."""
    text = dict(quran_corpus.ayah_texts(surah)).get(ayah)
    if not text:
        return {"words": [], "tree": None, "coverage": 0.0}
    drawn = syntax.read(text, morphology.pick(words(text), syntax.disambiguator()))["tree"]
    return drawn or {"words": words(text), "tree": None, "coverage": 0.0}


def _drawn(recorded: dict) -> dict:
    """The recorded tree, in the shape the page draws a typed sentence's in."""
    keep = ("surah", "ayah", "words", "tree", "coverage", "unwritten")
    return {**tree_columns.cut({key: recorded[key] for key in keep}), "source": provenance.of("treebank")}


def cards(tags: list[dict], roles: list[dict]) -> list[dict]:
    """One card per word, built once: what the word is (rule_engine), the job the book's
    tree names on it, then its sign from the final case (signs.settle). A word the tree
    left unnamed keeps the no-role dash; a name the teacher took back shows why."""
    entries = rule_engine.cards(tags)
    if len(roles) == len(entries):
        for entry, found, after in zip(entries, roles, roles[1:] + [{}]):
            if _my_ya(entry, found, after) or found.get("my_ya"):  # يَا قَوْمِ: the ya gone, its kasra left
                entry["camel"] = {**entry["camel"], "enclitic": "1s_poss"}
            if found.get("gap"):
                entry.update(role=rule_engine.UNNAMED, role_key=None, case=found["case"], sign=None, gap=True,
                             reason=found["gap"]["ar"], notes=found["gap"]["en"])
            elif found["role"]:
                _named(entry, found, after.get("role") == NAMED.mudaf_ilayh)
            elif found["case"] and entry["type"] not in ("fi'l", "harf", "damir", "punc"):
                entry["case"] = found["case"]  # no name yet: the vowel the reader typed, not CAMeL's guess
    words = signs.settle(entries)
    if len(roles) != len(words):
        return words
    card_wording.word(words, roles)
    return words


def _my_ya(entry: dict, found: dict, after: dict) -> bool:
    """لِأَبِي: the parser split off "my" that CAMeL left on the word, so the kasra
    belongs to the ya and the six nouns' letter is no sign here. Not in أَبِي الطَّبِيبِ,
    where a noun in jarr after it can be its مضاف إليه and the ي the six nouns' sign."""
    idafa_next = after.get("role") == NAMED.mudaf_ilayh or (after.get("case") == "jarr" and not after.get("role"))
    return (any(not piece["before"] and piece["form"] == "ي" for piece in found.get("attached", []))
            and entry.get("camel", {}).get("enclitic") in (None, "", "0") and not idafa_next)


def _named(entry: dict, found: dict, annexed: bool) -> None:
    """One card takes the tree's name; the case is syntax.ending.resolve."""
    renamed = found["role"] != entry.get("role")
    # a recorded ayah names its words vowelled (فِعْلٌ، بَدَلٌ): the rules read the bare name
    plain = strip_diacritics(found["role"])
    if plain != found["role"]:
        if not found["case"] and plain != NAMED.fil and entry.get("type") in ("harf", "fi'l") \
                and not is_object_stem(entry["word"].lstrip("وَفَ")) \
                and (typed := typed_case(entry["word"])):
            found = {**found, "case": CASE_NAME[typed]}  # رَبِّ read by CAMeL as a particle: the kasra typed is its case
    entry.update(role=found["role"], book=found.get("book"), role_key=role_key(plain),
                 family=found.get("family"),  # كان، إنّ: named by what they govern (signs.settle)
                 named=found.get("named"),  # أَلَا: a reading's own name, where the family card's does not fit
                 sense=found.get("sense"),  # إنّ "indeed", not the condition's "if": the job's English (sentence_meaning)
                 name=found.get("name"),  # the picture's finer name (حرف ناسخ، فعل أمر), said on the card too
                 governor=found.get("governor"), follows=found.get("follows"),
                 compound=found.get("compound"))  # ثلاثةَ عشرَ: a part of a compound number (signs.settle)
    # a recorded ayah names a particle by what it is (حَرْفُ نَفْيٍ، لَعَلَّهُ حَرْفٌ مُشَبَّهٌ بِالْفِعْلِ)
    particle = plain in (NAMED.harf, NAMED.harf_jarr) or (plain != found["role"] and plain in particle_names())
    if plain != NAMED.fil and entry.get("type") == "fi'l":  # نَعْبُدُ keeps CAMeL's tense and mood
        # لَسِحْرًا: CAMeL's verb is the parser's noun, so the verb's case goes with it
        entry.update(type="harf" if particle else "ism", case=None, aspect=None)
    elif entry.get("type") == "harf" and found["role"] and not particle:
        entry["type"] = "ism"  # أينما: a particle's card named for a job is a built noun
    elif entry.get("type") != "harf" and particle and plain != found["role"]:
        entry.update(type="harf", case="mabni")  # لَعَلَّهُ: CAMeL's noun is the treebank's particle
    elif entry.get("type") in ("ism", "zarf") and found["role"] == NAMED.harf and (found.get("named") or found.get("name")):
        # ما عدا، ما النافية: CAMeL's relative is the particle the reading or its family names
        entry["type"] = "harf"
    camel = entry.get("camel", {})
    if entry.get("type") == "ism" and not entry.get("case") and case_of(plain) \
            and is_built({"pos_camel": camel.get("pos", ""), "num": camel.get("number"), "lemma": camel.get("lemma") or ""}):
        entry["case"] = "mabni"  # وَمَا أَدْرَاكَ: a question word or relative named for a job is built in its place
    # a recorded ayah's name brings its own case; on ياء المتكلم (سُلْطَانِيَ), or a declined word whose
    # vowel is not read (ٱلدِّينِ), only the name shows it. Not إِنَّهُمْ: the name is its built pronoun's
    unread = not entry.get("case") and not morphology.has_no_root(camel.get("pos", ""))
    own = case_of(found["role"]) or ((camel.get("enclitic") == "1s_poss" or unread) and case_of(plain))
    if not found["case"] and entry.get("case") != "mabni" and own:
        found = {**found, "case": CASE_NAME[own]}
    if found.get("built"):
        entry["case"] = "mabni"  # أكلتُ ما طبختَ: a relative the tagger took for a particle is built all the same
    moved = found["case"] and found["case"] != entry.get("case") and not found.get("built")
    if found["role"] == NAMED.fil:
        # أَقِمْ: the root made it a command; the parser, seeing only a sukun, says jazm
        if entry.get("case") == "mabni" and found["case"] == "jazm":
            moved = False
        # a word CAMeL took for a noun (ضُرِبَ، كان) or a mood the particle before settled
        # (لن يذهب), or a command CAMeL read as past (فَاتَّبِعْنِي): the card is the verb's own, by naming's tense
        if entry.get("type") != "fi'l" or moved or found.get("aspect") not in (None, entry.get("aspect")):
            aspect = found.get("aspect") or ("i" if found["case"] != "mabni" else None)
            entry.update(type="fi'l", **rule_engine.verb_card(entry["camel"]["base"], aspect, found["case"]))
        return
    if renamed:
        entry["reason"] = reason(found["role"])  # the reason must explain the new name
    if not _stands_for_own(entry, found, annexed) and moved:
        entry["case"] = found["case"]  # signs.settle writes the sign for it
    if entry["case"] == "mabni" and entry.get("type") != "harf":
        entry["reason"] = reason(found["role"], mabni=True)  # الذي، هذا: in the place of a case


def _stands_for_own(entry: dict, found: dict, annexed: bool) -> bool:
    """The typed vowel is the sign of the role's own case for this kind of word (a sound plural's kasra in nasb, a diptote's fatha in jarr): mirrors
    facts.shows_jarr / shows_nasb_by_kasra on the card's reading, so the role's case stands."""
    own = case_of(found["role"])
    typed = CASE_LETTER.get(found["case"])
    stands = teacher_rules()["signs"]["stands_for"].get(signs.kind_of(entry["camel"], annexed), {})
    if own and stands.get(typed) == own:
        entry["case"] = CASE_NAME[own]
        return True
    return False
