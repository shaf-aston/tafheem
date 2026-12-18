"""More than one word in the dictionary: the sense, then word by word.

The outcome a reader sees: a sentence named a sentence and a phrase a phrase,
CAMeL's word-by-word read as English, and the word-by-word still there when the
model is not. CAMeL and the model are stood in for, so this tests the module's
own decisions and runs anywhere.

Run: python -m pytest tests/nahw/test_sentence_meaning.py
"""
from __future__ import annotations

import pytest

from backend.services import ai
from backend.services.nahw import iraab
from backend.services.sarf import morphology
from backend.services.learner import attempts, progress_db
from backend.services.dictionary import sentence_meaning
from backend.services.dictionary import service as dictionary_service
from backend.services.quran import search as quran_search


def _word(word, pos, state="na", gloss=""):
    return {"word": word, "pos": pos, "state": state, "gloss": gloss}


def test_camel_gloss_reads_as_english() -> None:
    assert sentence_meaning.literal("and+write+he;it_<verb>", 2) == "and write he/it"
    assert sentence_meaning.literal("the+child;son;boy+[def.gen.]", 2) == "the child/son"


@pytest.mark.parametrize("summary, read, kind", [
    ("جُمْلَةٌ إِنْشَائِيَّةٌ اِسْتِفْهَامِيَّةٌ", [_word("هل", "part"), _word("أنت", "pron"), _word("جائع", "adj", "i")], "sentence"),
    ("جُمْلَةٌ اِسْمِيَّةٌ", [_word("محمد", "noun_prop", "i"), _word("رسول", "noun", "c"), _word("الله", "noun_prop", "i")], "sentence"),
    ("جَارٌّ وَمَجْرُوْرٌ", [_word("الحمد", "noun", "d"), _word("لله", "noun_prop", "i")], "sentence"),
    ("جَارٌّ وَمَجْرُوْرٌ", [_word("الولد", "noun", "d"), _word("في", "prep"), _word("البيت", "noun", "d")], "sentence"),
    ("مُرَكَّبٌ تَوْصِيْفِيٌّ", [_word("البيت", "noun", "d"), _word("الكبير", "adj", "d")], "phrase"),
    ("مُرَكَّبٌ إِضَافِيٌّ", [_word("رب", "noun", "c"), _word("العالمين", "noun", "d")], "phrase"),
    (None, [_word("في", "prep"), _word("البيت", "noun", "d")], "phrase"),
    ("جُمْلَةٌ اِسْمِيَّةٌ", [_word("كتاب", "noun", "i")], "word"),
])
def test_a_sentence_says_something_and_a_phrase_does_not(summary, read, kind) -> None:
    assert sentence_meaning.kind_of(summary, read) == kind


_CARDS = [
    {"word": "البيت", "role": "مبتدأ", "role_key": "mubtada", "case": "raf'", "type": "ism", "root": "بيت",
     "camel": {"gloss": "the+house", "base": "بيت", "lemma": "بَيْت", "pos": "noun", "state": "d"}},
    {"word": "كبير", "role": "خبر", "role_key": "khabar", "case": "raf'", "type": "ism", "root": "كبر",
     "camel": {"gloss": "large;great", "base": "كبير", "lemma": "كَبِير", "pos": "adj", "state": "i"}},
]


@pytest.fixture
def typed(monkeypatch, tmp_path):
    """A two-word text no ayah is, read by a stand-in i'rab reading, a fresh store, and a count of model calls."""
    monkeypatch.setattr(iraab, "analyze", lambda text: {"words": _CARDS, "summary": "جُمْلَةٌ اِسْمِيَّةٌ"})
    monkeypatch.setattr(morphology, "analyze_sentence", lambda text: [
        {**_word("البيت", "noun", "d", "the+house"), "lemma": "بَيْت"}, _word("كبير", "adj", "i", "large;great")])
    monkeypatch.setattr(quran_search, "whole_ayah", lambda text: None)
    monkeypatch.setattr(quran_search, "ayah_run", lambda text: None)
    monkeypatch.setattr(progress_db, "data_path", lambda _name: tmp_path / "progress.db")
    progress_db.reset_connection()
    asked = []
    yield asked
    progress_db.reset_connection()


def _model(typed, reply):
    return lambda text, facts: typed.append(facts) or reply


def test_words_come_from_the_iraab_cards(typed, monkeypatch) -> None:
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "x"}))
    found = sentence_meaning.translate("البيت كبير")
    assert [(w["english"], w["role"], w["case"]) for w in found["words"]] == [
        ("the house", "مبتدأ", "raf'"), ("large/great", "خبر", "raf'")]
    assert [w["root"] for w in found["words"]] == ["بيت", "كبر"]  # a word saved from a photo files under it
    assert found["kind"] == "sentence" and found["words_source"] == "camel"


def test_without_the_parser_camel_reads_alone(typed, monkeypatch) -> None:
    def missing(text):
        raise RuntimeError("parser model files are missing")

    monkeypatch.setattr(iraab, "analyze", missing)
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "x"}))
    found = sentence_meaning.translate("البيت كبير")
    assert [(w["english"], w["role"]) for w in found["words"]] == [("the house", None), ("large/great", None)]
    assert found["kind"] == "sentence"  # no summary, but a definite noun told about is still read


def test_the_model_gets_the_grammars_facts_and_gives_the_sense_once(typed, monkeypatch) -> None:
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": " The house is big. "}))
    first = sentence_meaning.translate("البيت كبير")
    assert first["meaning"] == "The house is big." and first["source"] == "ai"
    assert typed[0].splitlines() == [
        "1. البيت — بَيْت (noun, مبتدأ, raf'): the house", "2. كبير — كَبِير (adj, خبر, raf'): large/great"]
    # Another server process: nothing in memory, the same store on disk.
    progress_db.reset_connection()
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "The house is large"}))
    assert sentence_meaning.translate("البيت كبير") == first and len(typed) == 1


def test_no_model_still_gives_the_words(typed, monkeypatch) -> None:
    def down(*args):
        raise RuntimeError("No AI backend available")

    monkeypatch.setattr(ai, "translate_sentence", down)
    found = sentence_meaning.translate("البيت كبير")
    assert found["meaning"] is None and found["source"] is None
    assert [w["english"] for w in found["words"]] == ["the house", "large/great"]


def test_an_empty_answer_is_not_filed(typed, monkeypatch) -> None:
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "  "}))
    assert sentence_meaning.translate("البيت كبير")["meaning"] is None
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "The house is big"}))
    assert sentence_meaning.translate("البيت كبير")["meaning"] == "The house is big" and len(typed) == 2


def test_an_old_filing_with_picks_is_not_reused(typed, monkeypatch) -> None:
    attempts.keep_questions(module="dict", sentence="البيت كبير", source="ai",
                                  questions=[{"question": "meaning", "answer": "Old wording"}, {"question": "senses", "answer": "2,2"},
                                             {"question": "meaning2", "answer": "Made under the settled-gloss prompt"}])
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "The house is big"}))
    assert sentence_meaning.translate("البيت كبير")["meaning"] == "The house is big"


def test_the_model_is_handed_wider_senses_than_the_reader_sees(typed, monkeypatch) -> None:
    cards = [{**_CARDS[0], "camel": {**_CARDS[0]["camel"], "gloss": "the+house;home;dwelling;abode"}}, _CARDS[1]]
    monkeypatch.setattr(iraab, "analyze", lambda text: {"words": cards, "summary": "جُمْلَةٌ اِسْمِيَّةٌ"})
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "x"}))
    found = sentence_meaning.translate("البيت كبير")
    assert found["words"][0]["english"] == "the house/home"
    assert typed[0].splitlines()[0].endswith(": the house/home/dwelling/abode")


def test_a_run_from_inside_an_ayah_takes_the_quran_s_english(typed, monkeypatch) -> None:
    from backend.services.quran import meanings as quran_meanings
    from backend.services.quran.search.hit import Hit
    hit = Hit(surah=9, ayah=9, arabic_text="و البيت كبير جدا", source="corpus")
    monkeypatch.setattr(quran_search, "ayah_run", lambda text: (hit, 2))
    monkeypatch.setattr(quran_meanings, "for_ayah", lambda s, a: {1: "and", 2: "the House", 3: "(is) great", 4: "very"})
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "The House is great."}))
    found = sentence_meaning.translate("البيت كبير")
    assert [(w["english"], w["role"]) for w in found["words"]] == [("the House", "مبتدأ"), ("(is) great", "خبر")]
    assert found["words_source"] == "translation" and found["ref"] == "9:9" and found["source"] == "ai"
    assert typed[0].splitlines()[1].endswith(": (is) great")  # the model is handed the published English


def test_a_run_whose_english_is_missing_a_word_keeps_camels(typed, monkeypatch) -> None:
    from backend.services.quran import meanings as quran_meanings
    from backend.services.quran.search.hit import Hit
    monkeypatch.setattr(quran_search, "ayah_run", lambda text: (Hit(surah=9, ayah=9, arabic_text="", source="corpus"), 2))
    monkeypatch.setattr(quran_meanings, "for_ayah", lambda s, a: {2: "the House"})
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "x"}))
    found = sentence_meaning.translate("البيت كبير")
    assert found["words_source"] == "camel" and found["ref"] is None
    assert [w["english"] for w in found["words"]] == ["the house", "large/great"]


@pytest.mark.parametrize("cut, shown", [
    ("[All] praise is [due] to Allāh, Lord of the worlds -", "[All] praise is [due] to Allāh, Lord of the worlds"),
    ('Say, "He is Allāh, [who is] One,', 'Say, "He is Allāh, [who is] One"'),
    ('Nor is there to Him any equivalent."', '"Nor is there to Him any equivalent."'),
    ("and the captive, (saying)", "And the captive, (saying)"),
])
def test_an_ayah_slice_stands_on_its_own(cut, shown) -> None:
    assert sentence_meaning.standing(cut) == shown


def test_words_with_no_arabic_are_named_not_dropped() -> None:
    from backend.services.text.arabic_text import not_arabic, words
    typed = "x كتاب hello، ١٢ ۖ"
    assert words(typed) == ["كتاب"] and not_arabic(typed) == ["x", "hello"]


@pytest.mark.parametrize("gloss, english", [
    ("", "fast/quick"),        # CAMeL has no English for مُسْرِعًا: the dictionary's first sense of the very lemma
    ("hurrying", "hurrying"),  # nearest case: CAMeL's own gloss comes first
])
def test_a_word_camel_has_no_english_for_takes_the_dictionarys(monkeypatch, gloss, english) -> None:
    monkeypatch.setattr(morphology, "_analyses", lambda word: [])
    monkeypatch.setattr(dictionary_service, "meaning_of", lambda lemma: "fast, quick, rapid" if lemma == "مسرع" else "")
    assert sentence_meaning.english({"lemma": "مسرع", "pos": "adj", "gloss": gloss}) == english
    assert sentence_meaning.english({"lemma": "مسرعا", "pos": "noun_prop", "gloss": ""}) == ""  # no near spelling


def _many(calls, reply):
    """A stand-in for ai.translate_sentences: records each call's lines, answers `reply(lines)`."""
    return lambda lines: calls.append([text for text, _ in lines]) or {"english": reply(lines)}


def test_a_pages_lines_go_to_the_model_in_one_call_and_are_filed_for_one_line_asks(typed, monkeypatch) -> None:
    calls = []
    monkeypatch.setattr(ai, "translate_sentences", _many(calls, lambda lines: [f"Line {n}." for n in range(1, len(lines) + 1)]))
    found = sentence_meaning.translate_many(["البيت كبير", "البيت جميل", "الولد كبير"])
    assert calls == [["البيت كبير", "البيت جميل", "الولد كبير"]]
    assert [f["meaning"] for f in found] == ["Line 1.", "Line 2.", "Line 3."] and {f["source"] for f in found} == {"ai"}
    assert found[0]["words"][0]["english"] == "the house" and found[0]["kind"] == "sentence"
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "never asked"}))
    assert sentence_meaning.translate("البيت جميل")["meaning"] == "Line 2." and typed == []


def test_a_line_on_file_is_not_sent_again(typed, monkeypatch) -> None:
    monkeypatch.setattr(ai, "translate_sentence", _model(typed, {"english": "The house is big."}))
    sentence_meaning.translate("البيت كبير")
    calls = []
    monkeypatch.setattr(ai, "translate_sentences", _many(calls, lambda lines: ["The boy is big."]))
    found = sentence_meaning.translate_many(["البيت كبير", "الولد كبير"])
    assert calls == [["الولد كبير"]] and [f["meaning"] for f in found] == ["The house is big.", "The boy is big."]
    calls.clear()
    sentence_meaning.translate_many(["البيت كبير", "الولد كبير"])
    assert calls == []


def test_answers_that_do_not_match_the_lines_are_all_dropped_and_not_filed(typed, monkeypatch) -> None:
    calls = []
    monkeypatch.setattr(ai, "translate_sentences", _many(calls, lambda lines: ["only one"]))
    found = sentence_meaning.translate_many(["البيت كبير", "الولد كبير"])
    assert [f["meaning"] for f in found] == [None, None] and found[1]["words"]
    sentence_meaning.translate_many(["البيت كبير", "الولد كبير"])
    assert len(calls) == 2


def test_one_answer_that_is_no_rendering_is_dropped_alone(typed, monkeypatch) -> None:
    monkeypatch.setattr(ai, "translate_sentences", _many([], lambda lines: ["The house is big.", "see https://x.y"]))
    assert [f["meaning"] for f in sentence_meaning.translate_many(["البيت كبير", "الولد كبير"])] == ["The house is big.", None]


def test_a_spent_budget_is_the_pages_answer(typed, monkeypatch) -> None:
    def spent(lines):
        raise sentence_meaning.OverBudget("Too many explanations at once")

    monkeypatch.setattr(ai, "translate_sentences", spent)
    with pytest.raises(sentence_meaning.OverBudget):
        sentence_meaning.translate_many(["البيت كبير"])


def test_the_lines_route_answers_each_line_and_refuses_too_many_or_no_arabic(typed, monkeypatch) -> None:
    from fastapi.testclient import TestClient

    from backend.config import get_settings
    from backend.main import create_app

    monkeypatch.setattr(ai, "translate_sentences", _many([], lambda lines: ["A.", "B."]))
    client = TestClient(create_app())
    answer = client.post("/api/dictionary/sentences", json={"lines": ["البيت كبير", "الولد كبير"]})
    assert answer.status_code == 200 and [r["meaning"] for r in answer.json()["results"]] == ["A.", "B."]
    many = ["البيت كبير"] * (get_settings().sentence_batch_max + 1)
    assert client.post("/api/dictionary/sentences", json={"lines": many}).status_code == 422
    assert client.post("/api/dictionary/sentences", json={"lines": ["hello there"]}).status_code == 422
    assert client.post("/api/dictionary/sentences", json={"lines": []}).status_code == 422
