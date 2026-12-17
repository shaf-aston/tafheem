"""The Hadith module: browsing a collection by book, and searching its text.

Built against a hand-made database of three hadiths rather than the app's real
one, the way test_daleel_books.py tests Daleel's index: the tests say what
they mean and do not change answer when a collection is fetched.
"""
from __future__ import annotations

import json
import sqlite3
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.config import get_settings  # noqa: E402
from backend.main import app  # noqa: E402
from backend.scripts.hadith.build_hadith_index import _SCHEMA, index_text  # noqa: E402
from backend.scripts.hadith import build_hadith_meaning  # noqa: E402
from backend.services.text import spelling  # noqa: E402
from backend.services.sarf import engine
from backend.services.hadith import loader, meaning, search, words  # noqa: E402

_ROWS = [
    # collection_id, book_number, number, part, arabic, english
    ("bukhari", 1, 1, "", "إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ", "Actions are judged by intentions"),
    ("bukhari", 1, 2, "", "كَيْفَ كَانَ بَدْءُ الْوَحْيِ", "How the revelation began"),
    ("bukhari", 2, 3, "", "الصَّلَاةُ نُورٌ وَالصَّدَقَةُ بُرْهَانٌ", "Prayer is light and charity is proof"),
]
_BOOKS = [("bukhari", 1, "Revelation", "كتاب بدء الوحى"), ("bukhari", 2, "Faith", "")]
_COLLECTIONS = [("bukhari", "Sahih al-Bukhari", "صحيح البخاري", "البخاري", "https://sunnah.com/bukhari:{number}")]


@pytest.fixture()
def db(tmp_path, monkeypatch):
    """A tiny two-book database, put where loader and search look for the real one."""
    path = tmp_path / "hadith.db"
    conn = sqlite3.connect(path)
    conn.executescript(_SCHEMA)
    conn.executemany("INSERT INTO collection (id, name, arabic, arabic_short, cite) VALUES (?, ?, ?, ?, ?)", _COLLECTIONS)
    conn.executemany("INSERT INTO book (collection_id, number, name, arabic) VALUES (?, ?, ?, ?)", _BOOKS)
    conn.executemany(
        "INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) VALUES (?, ?, ?, ?, ?, ?)",
        _ROWS,
    )
    index_text(conn)
    conn.execute("""UPDATE hadith SET grades = '[{"by": "Al-Albani", "grade": "Sahih"}]' WHERE number = 3""")
    conn.commit()
    conn.close()

    monkeypatch.setattr(loader, "data_path", lambda _key: path)
    # No meaning index unless a test builds one, so a real one on disk never leaks in.
    monkeypatch.setattr(meaning, "data_path", lambda _key: tmp_path / "hadith_meaning.db")
    return path


def test_no_database_means_not_built(tmp_path, monkeypatch):
    monkeypatch.setattr(loader, "data_path", lambda _key: tmp_path / "nothing.db")
    assert loader.is_built() is False
    assert loader.collections() == []
    assert search.search("النور").hits == []


def test_collections_and_books_are_listed(db):
    assert loader.collections() == [("bukhari", "Sahih al-Bukhari", "", "صحيح البخاري", "البخاري", False)]
    assert loader.books("bukhari") == [
        {"number": 1, "name": "Revelation", "arabic": "كتاب بدء الوحى", "count": 2},
        {"number": 2, "name": "Faith", "arabic": "", "count": 1},
    ]


def test_hadiths_of_a_book_carry_their_cite_link(db):
    found = loader.hadiths("bukhari", 1)
    assert [h["number"] for h in found] == [1, 2]
    assert found[0]["cite"] == "https://sunnah.com/bukhari:1"
    assert found[0]["arabic"].startswith("إِنَّمَا")


def test_hadiths_of_a_book_carry_their_place_in_it(db):
    conn = sqlite3.connect(db)
    conn.execute("UPDATE hadith SET in_book = number")
    conn.commit()
    conn.close()
    assert [h["in_book"] for h in loader.hadiths("bukhari", 1)] == [1, 2]


def test_a_build_from_before_the_place_was_kept_still_reads(db):
    conn = sqlite3.connect(db)
    conn.execute("ALTER TABLE hadith DROP COLUMN in_book")
    conn.commit()
    conn.close()
    assert [h["in_book"] for h in loader.hadiths("bukhari", 1)] == [0, 0]


def test_an_unknown_book_is_empty_not_an_error(db):
    assert loader.hadiths("bukhari", 99) == []


def test_search_finds_every_word_typed(db):
    # The exact word as the fixture spells it, diacritics and all: FTS5's
    # tokenizer is not asked here to normalise Arabic, only to find it.
    hits = search.search("نُورٌ", 10).hits
    assert [h.number for h in hits] == [3]

    hits = search.search("light proof", 10).hits
    assert [h.number for h in hits] == [3]


def test_search_takes_plain_arabic_and_loose_words(db):
    """Unpointed Arabic finds pointed text; a word-order-free sentence with
    words the hadith never uses still lands on it via the any-word fallback."""
    assert [h.number for h in search.search("نور", 10).hits] == [3]
    assert search.search("intention", 10).hits
    found = search.search("light nonexistentword", 10)
    assert [h.number for h in found.hits] == [3]
    assert found.unmatched == ["nonexistentword"]
    assert found.partial is False
    # Two real words no single hadith holds: the fallback says so.
    found = search.search("light revelation", 10)
    assert len(found.hits) == 2 and found.partial is True
    assert search.search("qqqq zzzz", 10).hits == []


def test_search_narrows_to_named_collections(db):
    assert search.search("intentions", 10, ("bukhari",)).hits
    assert search.search("intentions", 10, ("muslim",)).hits == []


def test_a_query_fts5_cannot_parse_finds_nothing_rather_than_500(db):
    assert search.search('"', 10).hits == []


@pytest.fixture()
def client():
    return TestClient(app)


def test_router_lists_collections(db, client):
    resp = client.get("/api/hadith/collections")
    assert resp.status_code == 200
    assert resp.json() == [{"id": "bukhari", "name": "Sahih al-Bukhari", "short": "", "arabic": "صحيح البخاري", "sahih": False,
                            "shelf": "", "count": 0}]


@pytest.fixture()
def bookshelf(db):
    """The tiny database plus Mishkat on the bookshelf, retelling Bukhari's first hadith."""
    with sqlite3.connect(db) as conn:
        conn.execute("INSERT INTO collection (id, name, short, cite, shelf) VALUES "
                     "('mishkat', 'Mishkat al-Masabih', 'Mishkat', '', 'Gathered by topic')")
        conn.execute("INSERT INTO book (collection_id, number, name) VALUES ('mishkat', 1, 'Faith')")
        conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                     "VALUES ('mishkat', 1, 1, '', 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ', 'Actions are judged by intentions')")
        for table in ("hadith_fts", "word", "deletion"):
            conn.execute(f"DELETE FROM {table}")
        index_text(conn)
    return db


def test_a_shelved_book_lists_with_its_shelf_and_count(bookshelf, client):
    found = {c["id"]: c for c in client.get("/api/hadith/collections").json()}
    assert found["bukhari"]["shelf"] == ""
    assert found["mishkat"] == {"id": "mishkat", "name": "Mishkat al-Masabih", "short": "Mishkat", "arabic": "", "sahih": False,
                                "shelf": "Gathered by topic", "count": 1}


def test_searching_everywhere_skips_the_bookshelf_but_a_picked_book_is_searched(bookshelf):
    assert [h.collection for h in search.search("intentions", 10).hits] == ["bukhari"]
    assert [h.collection for h in search.search("intentions", 10, ("mishkat",)).hits] == ["mishkat"]
    assert [h.collection for h in search.search("mishkat intentions", 10).hits] == ["mishkat"]


def test_an_index_built_before_the_bookshelf_still_lists_its_collections(db, client):
    with sqlite3.connect(db) as conn:
        conn.execute("ALTER TABLE collection DROP COLUMN shelf")
    assert [c["id"] for c in client.get("/api/hadith/collections").json()] == ["bukhari"]


def test_router_lists_books_of_a_collection(db, client):
    resp = client.get("/api/hadith/bukhari/books")
    assert resp.status_code == 200
    assert [b["number"] for b in resp.json()] == [1, 2]


def test_router_404s_an_unknown_collection(db, client):
    assert client.get("/api/hadith/muslim/books").status_code == 404
    assert client.get("/api/hadith/muslim/books/1").status_code == 404


def test_router_404s_a_book_a_collection_does_not_have(db, client):
    assert client.get("/api/hadith/bukhari/books/99").status_code == 404


def test_router_returns_a_books_hadiths(db, client):
    resp = client.get("/api/hadith/bukhari/books/2")
    assert resp.status_code == 200
    body = resp.json()
    assert body["book"] == {"number": 2, "name": "Faith", "arabic": "", "count": 1}
    assert body["hadiths"][0]["arabic"].startswith("الصَّلَاةُ")


def test_a_books_hadith_carries_where_its_chain_is_cut(db, client):
    chained = "حَدَّثَنَا مُحَمَّدٌ، عَنْ عَائِشَةَ، قَالَتْ إِنَّ الصَّلَاةَ نُورٌ"
    with sqlite3.connect(db) as conn:
        conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                     "VALUES ('bukhari', 2, 9, '', ?, '')", (chained,))
    by_number = {h["number"]: h for h in client.get("/api/hadith/bukhari/books/2").json()["hadiths"]}
    teller_at, body_at = by_number[9]["cut"]
    assert chained[body_at:].startswith("قَالَتْ") and chained[teller_at:].startswith("عَنْ عَائِشَةَ")
    assert by_number[3]["cut"] is None


def test_router_search(db, client):
    resp = client.get("/api/hadith/search", params={"q": "light"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["ready"] is True
    assert [h["number"] for h in body["hits"]] == [3]


def test_search_returns_the_root_of_a_one_word_arabic_query_and_none_for_english(db, client, monkeypatch):
    from backend.services.dictionary import roots

    monkeypatch.setattr(roots, "root_of", lambda word: "نور")
    assert client.get("/api/hadith/search", params={"q": "نُورٌ"}).json()["root"] == "نور"
    assert client.get("/api/hadith/search", params={"q": "light"}).json()["root"] == ""
    assert client.get("/api/hadith/search", params={"q": "الصلاة نور"}).json()["root"] == ""


def test_every_search_is_kept_in_the_search_log_with_what_it_found(db, client):
    client.get("/api/hadith/search", params={"q": "light"})
    client.get("/api/hadith/search", params={"q": "light"})
    lines = [json.loads(line) for line in Path(get_settings().search_log_path).read_text(encoding="utf-8").splitlines()]
    assert len(lines) == 2  # a repeated search is a second real search, kept as one
    assert lines[0]["tab"] == "hadith" and lines[0]["q"] == "light" and lines[0]["hits"][0].endswith(":3")


def test_router_search_with_no_query_says_ready_without_searching(db, client):
    resp = client.get("/api/hadith/search")
    assert resp.json() == {"query": "", "collections": [], "hits": [], "corrected": [], "unmatched": [],
                            "partial": False, "chapters": [], "reference": None, "ready": True, "source": resp.json()["source"]}


def test_router_search_before_the_database_is_built(tmp_path, monkeypatch, client):
    monkeypatch.setattr(loader, "data_path", lambda _key: tmp_path / "nothing.db")
    resp = client.get("/api/hadith/search", params={"q": "light"})
    assert resp.json()["ready"] is False


def test_grades_and_lettered_cite_reach_the_reader(db):
    conn = sqlite3.connect(db)
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic) VALUES ('bukhari', 2, 3, 'c', 'نص')")
    conn.commit()
    conn.close()
    found = {(h["number"], h["part"]): h for h in loader.hadiths("bukhari", 2)}
    assert found[(3, "")]["grades"] == [{"by": "Al-Albani", "grade": "Sahih"}]
    assert found[(3, "c")]["grades"] == []
    assert found[(3, "c")]["cite"] == "https://sunnah.com/bukhari:3c"
    assert search.search("Prayer light").hits[0].grades == [{"by": "Al-Albani", "grade": "Sahih"}]
    # A letter asked and found reads as found; the bare number shows every part.
    assert search.search("bukhari 3c").reference == ("bukhari", "3c", "3c")
    assert search.search("bukhari 3").reference == ("bukhari", "3", "3")


def test_a_misspelt_word_is_swapped_for_the_word_meant_and_said_so(db):
    """chairty is a slip no hadith holds; it still finds charity, and says so."""
    found = search.search("chairty", 10)
    assert [h.number for h in found.hits] == [3]
    assert found.corrected == [("chairty", "charity")]


def test_a_word_nothing_is_near_is_reported_not_guessed(db):
    found = search.search("xqzvw", 10)
    assert found.hits == [] and found.corrected == [] and found.unmatched == ["xqzvw"]


@pytest.mark.skipif(engine.camel is None, reason="CAMeL data not installed: the lemma joins نيات to النيات")
def test_front_particles_do_not_hide_a_word(db):
    """The fixture spells it بِالنِّيَّاتِ; typing النيات or نيات must reach it."""
    assert [h.number for h in search.search("النيات", 10).hits] == [1]
    assert [h.number for h in search.search("نيات", 10).hits] == [1]


def test_noise_words_are_not_required(db):
    """'hadith about prayer' asks about prayer; the other two words are in no fixture row and must not block it."""
    found = search.search("hadith about prayer", 10)
    assert [h.number for h in found.hits] == [3]
    assert found.unmatched == []


def test_hits_come_with_the_chapters_they_fall_in(db):
    found = search.search("light revelation", 10)
    assert sorted((c.number, c.name, c.count) for c in found.chapters) == [(1, "Revelation", 1), (2, "Faith", 1)]
    assert found.chapters[0].collection == "bukhari"


def test_words_read_numbers_as_written_out():
    assert words.tokens("Prophet said: 99 patience!") == [("Prophet", "prophet"), ("said:", "said"), ("99", "99"), ("patience!", "patience")]
    assert words.number_phrases("99")[:2] == [["99"], ["ninety", "nine"]]


def test_one_edit_covers_every_kind_of_slip():
    """Missing, added, replaced and swapped letters each count as one."""
    assert spelling.edits("chairty", "charity") == 1
    assert spelling.edits("رمظان", "رمضان") == 1
    assert spelling.edits("siwaak", "siwak") == 1
    assert spelling.edits("ستكجاري", "تجاري") == 2


def test_a_name_is_not_the_word_it_spells(db):
    """صَبْرَة the narrator's name is not الصبر patience; the dictionary form keeps them apart."""
    conn = sqlite3.connect(db)
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                 "VALUES ('bukhari', 2, 4, '', 'حَدَّثَنَا لَقِيطُ بْنُ صَبْرَةَ', 'Laqit bin Sabira narrated')")
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                 "VALUES ('bukhari', 2, 5, '', 'وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا مِنَ الصَّبْرِ', 'No gift is better than patience')")
    conn.execute("DELETE FROM hadith_fts"); conn.execute("DELETE FROM word"); conn.execute("DELETE FROM deletion")
    index_text(conn)
    conn.commit()
    conn.close()
    assert [h.number for h in search.search("الصبر", 10).hits] == [5]
    assert [h.number for h in search.search("بالصبر", 10).hits] == [5]


def test_router_search_reports_corrections_and_chapters(db, client):
    body = client.get("/api/hadith/search", params={"q": "chairty"}).json()
    assert body["corrected"] == [{"typed": "chairty", "used": "charity"}]
    assert body["chapters"] == [{"collection": "bukhari", "number": 2, "name": "Faith", "arabic": "", "count": 1}]


def test_ta_marbuta_typed_as_ha_is_the_same_word(db):
    """الصلاه and الصلاة find the same hadith, with nothing called a correction."""
    for typed in ("الصلاه", "الصلاة"):
        found = search.search(typed, 10)
        assert [h.number for h in found.hits] == [3] and found.corrected == []


def test_a_distant_word_is_not_passed_off_as_a_repair(db):
    """Sharing a few letters is not enough: ستكجاري is near nothing in the fixture."""
    found = search.search("ستكجاري", 10)
    assert found.corrected == [] and found.unmatched == ["ستكجاري"]


def test_a_real_word_no_hadith_uses_is_not_fixed_into_one_that_does(db):
    """"right" is one letter from the fixture's "light", but people write it far more, so nobody meant light."""
    found = search.search("right", 10)
    assert found.corrected == [] and found.unmatched == ["right"]


class _Meanings:
    """Stands in for the sentence model: "light" and the intentions hadith mean the same; all else differs."""

    def encode(self, texts):
        import numpy as np
        return np.array([[1.0, 0.0] if (set(t.split()) == {"light"} or "intentions" in t) else [0.0, 1.0] for t in texts])


@pytest.fixture()
def meanings(db, tmp_path, monkeypatch):
    paths = {"hadith_index_path": db, "hadith_meaning_path": tmp_path / "hadith_meaning.db"}
    monkeypatch.setattr(meaning, "encoder", _Meanings)
    monkeypatch.setattr(build_hadith_meaning, "data_path", paths.__getitem__)
    build_hadith_meaning.main()


def test_a_hadith_close_in_meaning_is_found_without_its_words(meanings):
    """Only hadith 3 says "light"; hadith 1 shares no word but means the same, so it ranks next, above unrelated 2."""
    assert [h.number for h in search.search("light", 10).hits] == [3, 1, 2]


@pytest.mark.parametrize("typed", ["ligth", "ligth ligth?"])
def test_meaning_reads_the_word_as_corrected(meanings, typed):
    """"ligth" is searched as light, so meaning must also read light (every time it is typed), or hadith 1 falls below unrelated 2."""
    found = search.search(typed, 10)
    assert found.corrected == [("ligth", "light")] and [h.number for h in found.hits] == [3, 1, 2]


def test_meaning_never_answers_a_question_whose_words_are_all_unknown(meanings):
    found = search.search("ستكجاري", 10)
    assert found.hits == [] and found.unmatched == ["ستكجاري"]


def test_a_rebuild_encodes_only_changed_hadith(meanings, db, monkeypatch):
    calls = []
    monkeypatch.setattr(meaning, "encoder", lambda: type("Spy", (), {"encode": lambda _s, t: calls.append(t) or _Meanings().encode(t)})())
    build_hadith_meaning.main()
    assert calls == []



_REAL_ENCODER = meaning.encoder


def test_a_model_that_cannot_load_costs_meaning_once_not_every_search(meanings, monkeypatch):
    """No network for the model: searches still answer by words, and loading is not retried each time."""
    tries = []

    def unreachable(*_args):
        tries.append(1)
        raise OSError("no network")

    monkeypatch.setattr(meaning, "encoder", _REAL_ENCODER)
    monkeypatch.setattr(meaning, "_OnnxSentenceModel", unreachable)
    monkeypatch.setattr(meaning, "_model", None)
    monkeypatch.setattr(meaning, "_failed_at", None)
    for _ in range(3):
        assert [h.number for h in search.search("light", 10).hits] == [3]
    assert len(tries) == 1


def test_a_name_in_the_chain_is_not_searched(db):
    """الصبر finds the hadith that says it, not the one whose chain names a narrator صبر or صبرة."""
    conn = sqlite3.connect(db)
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                 "VALUES ('bukhari', 2, 4, '', 'حدثنا صبر بن صبرة، عن أبيه، قال كان رسول الله يأكل', 'Laqit bin Sabira narrated')")
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                 "VALUES ('bukhari', 2, 5, '', 'حدثنا لقيط، قال وما أعطي أحد عطاء خيرا من الصبر', 'No gift is better than patience')")
    conn.execute("DELETE FROM hadith_fts"); conn.execute("DELETE FROM word"); conn.execute("DELETE FROM deletion")
    index_text(conn)
    conn.commit()
    conn.close()
    assert [h.number for h in search.search("الصبر", 10).hits] == [5]


def test_an_english_word_finds_its_kin_the_stemmer_keeps_apart(db):
    """anger finds "do not get angry" (the stemmer makes anger and angri); a spelling few hadith hold is not kin."""
    conn = sqlite3.connect(db)
    rows = [(4 + i, "قال لا تغضب", "Do not get angry") for i in range(3)] + [(7, "قال", "a stray angr")]
    conn.executemany("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                     "VALUES ('bukhari', 2, ?, '', ?, ?)", rows)
    conn.execute("DELETE FROM hadith_fts"); conn.execute("DELETE FROM word"); conn.execute("DELETE FROM deletion")
    index_text(conn)
    conn.commit()
    conn.close()
    assert sorted(h.number for h in search.search("anger", 10).hits) == [4, 5, 6]
    assert sorted(h.number for h in search.search("angry", 10).hits) == [4, 5, 6]


def test_a_collection_and_number_opens_that_hadith(db):
    """'bukhari 2' is the hadith numbered 2, not a word search for 'bukhari'."""
    for typed in ("bukhari 2", "Sahih al-Bukhari 2", "bukhari:2", "bukari 2", "bukhary 2", "bukhari 2.", '"bukhari" 2'):
        found = search.search(typed)
        assert [h.number for h in found.hits] == [2], typed
        assert found.reference == ("bukhari", "2", "2")


def test_a_number_the_collection_skips_shows_the_nearest_and_says_so(db):
    found = search.search("bukhari 9")
    assert [h.number for h in found.hits] == [3]
    assert found.reference == ("bukhari", "9", "3")


def test_words_that_name_no_collection_stay_a_word_search(db):
    assert search.search("prayer 2").reference is None
    # Part of a name is no name, even for a collection with no short name.
    assert search.search("sahih 2").reference is None
    # A number larger than any hadith is no hadith, not a server error.
    assert search.search("bukhari 99999999999999999999").reference is None


def test_a_long_vowel_spelt_doubled_is_one_slip(db):
    """bukhaaree is bukhari written the way it sounds: one slip, not three."""
    assert search.search("bukhaaree 2").reference == ("bukhari", "2", "2")


@pytest.fixture()
def two_collections(db):
    """The tiny database plus a Muslim collection holding its own prayer hadith."""
    conn = sqlite3.connect(db)
    conn.execute("INSERT INTO collection (id, name, short, arabic, arabic_short, cite) VALUES ('muslim', 'Sahih Muslim', 'Muslim', 'صحيح مسلم', 'مسلم', '')")
    conn.execute("INSERT INTO book (collection_id, number, name) VALUES ('muslim', 1, 'Prayer')")
    conn.execute("INSERT INTO hadith (collection_id, book_number, number, part, arabic, english) "
                 "VALUES ('muslim', 1, 8, '', 'الصلاة نور', 'Prayer is light for a Muslim')")
    conn.execute("DELETE FROM hadith_fts"); conn.execute("DELETE FROM word"); conn.execute("DELETE FROM deletion")
    index_text(conn)
    conn.commit()
    conn.close()
    return db


def test_a_collection_named_among_the_words_narrows_the_search_to_it(two_collections):
    """'bukari prayer' searches prayer in Bukhari; the misspelt name is never swapped for a text word."""
    for typed in ("bukari prayer", "sahih bukhari prayer", "Prayer, Bukhari"):
        found = search.search(typed)
        assert [(h.collection, h.number) for h in found.hits] == [("bukhari", 3)], typed
        assert found.collections == ("bukhari",)
        assert found.corrected == [] and found.unmatched == []


def test_an_everyday_word_names_a_collection_only_alone_or_with_a_number(two_collections):
    """'a muslim' is about Muslims; 'muslim 8' and 'muslim' alone mean the collection."""
    found = search.search("prayer for a muslim")
    assert found.collections == () and [h.number for h in found.hits] == [8]
    assert search.search("muslim 8").reference == ("muslim", "8", "8")
    assert search.search("muslim").reference == ("muslim", "", "")


def test_a_collection_named_in_arabic_reads_as_in_english(two_collections):
    """Arabic digits, with or without the article, and as a filter on Arabic words."""
    for typed in ("البخاري ٢", "صحيح البخاري 2", "بخاري ٢"):
        assert search.search(typed).reference == ("bukhari", "2", "2"), typed
    assert search.search("مسلم").reference == ("muslim", "", "")
    found = search.search("الصلاة في البخاري")
    assert found.collections == ("bukhari",) and [h.number for h in found.hits] == [3]


def test_a_search_that_is_only_a_collection_name_opens_it(two_collections):
    found = search.search("bukhari")
    assert found.reference == ("bukhari", "", "") and found.hits == []
