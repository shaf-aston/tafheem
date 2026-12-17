"""Ear bench: the maths and the keep rule, on tiny sets checked by hand."""
import json
from pathlib import Path

import pytest

from backend.scripts.ear_bench import keep, measures
from backend.scripts.ear_bench.measures import Word
from backend.services.recitation.listen import aggregate


def _words(rows, rec="r"):
    return [Word(rec, i, s, slip) for i, (s, slip) in enumerate(rows)]


FOUR = _words([(0.1, True), (0.2, False), (0.3, True), (0.9, False)])


def test_perfect_separation_is_one():
    assert measures.auc(_words([(0.1, True), (0.2, True), (0.8, False), (0.9, False)])) == 1.0


def test_equal_sureness_is_half():
    assert measures.auc(_words([(0.5, True), (0.5, False), (0.5, False), (0.5, True)])) == 0.5


def test_at_cut_by_hand():
    # cut 0.25 reds words 0 and 1: one slip caught of two, one right word red of two
    got = measures.at_cut(FOUR, 0.25)
    assert (got.precision, got.recall, got.false_red) == (0.5, 0.5, 0.5)
    assert got.f1 == 0.5


def test_best_f1_finds_cut():
    f1, cut = measures.best_f1(FOUR)
    assert f1 == pytest.approx(0.8)  # red the first three: p 2/3, r 1
    assert 0.3 < cut < 0.9


def test_duplicate_word_raises():
    dup = FOUR + [FOUR[0]]
    with pytest.raises(ValueError):
        measures.unique(dup)
    with pytest.raises(ValueError):
        measures.gain(dup, dup, measures.auc, 10, 1)


def test_gain_mismatched_keys_raises():
    with pytest.raises(ValueError):
        measures.gain(FOUR, FOUR[:3] + [Word("r", 9, 0.9, False)], measures.auc, 10, 1)


def test_gain_against_itself_is_zero():
    two = FOUR + _words([(0.2, True), (0.8, False)], rec="s")
    assert measures.gain(two, two, measures.auc, 50, 1) == (0.0, 0.0)


FEWEST = 20
BASE = keep.Grade(0.8, 0.5, 0.05, 30)


def _gains(auc=(0.05, 0.15), f1=(0.01, 0.2), false_red=(-0.02, -0.01)):
    return keep.Gains(auc, f1, false_red)


def test_verdict_keeps_clear_winner():
    assert keep.verdict(BASE, keep.Grade(0.90, 0.60, 0.04, 30), _gains(), FEWEST) == (True, [])


def test_verdict_too_few_slips_single_reason():
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.05, 5), _gains(), FEWEST)
    assert not ok and why == ["too few slips to judge: 5, needs 20"]


def test_verdict_refuses_when_gain_includes_zero():
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.05, 30), _gains(auc=(-0.02, 0.1)), FEWEST)
    assert not ok and len(why) == 1 and why[0].startswith("AUC gain could be chance")


def test_verdict_refuses_surely_more_right_words_red():
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.06, 30), _gains(false_red=(0.001, 0.02)), FEWEST)
    assert not ok and len(why) == 1 and why[0].startswith("surely marks more right words red: 0.060 vs 0.050")


def test_verdict_keeps_when_extra_red_is_within_noise():
    """A point estimate a hair higher, its range across zero: noise must not block a surely better ear."""
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.051, 30), _gains(false_red=(-0.01, 0.012)), FEWEST)
    assert ok, why


def test_verdict_keeps_when_f1_dip_is_within_noise():
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.49, 0.05, 30), _gains(f1=(-0.05, 0.03)), FEWEST)
    assert ok, why


def _set(slips, right, n=40):
    """n slipped words cycling through the sureness values `slips`, then n right words at `right`."""
    return ([Word(f"s{i}", 0, slips[i % len(slips)], True) for i in range(n)]
            + [Word(f"r{i}", 0, right, False) for i in range(n)])


CUT = json.loads((Path(__file__).parents[1] / "frontend" / "src" / "recite.json").read_text(encoding="utf-8"))["wrong-below"]
MIDDLING = _set([CUT / 2, 0.99], 0.97)  # half its slips are caught; no right word red at the app's cut


def _bench(monkeypatch, tmp_path, new_sets):
    """Run ear_bench's main on two ears. `old` is middling on both sets; `new` is {set name: words}."""
    import sys

    from backend.scripts.ear_bench import __main__ as bench

    old = {bench.DECIDES: MIDDLING, "guard": MIDDLING}
    by = {"old": old, "new": new_sets(bench.DECIDES)}
    monkeypatch.setattr(bench, "sets", lambda ayahs, m: by[m])
    monkeypatch.setattr(bench, "REPORT", tmp_path / "bench.txt")
    monkeypatch.setattr(bench, "data_path", lambda name: tmp_path / "ayahs.json")
    (tmp_path / "ayahs.json").write_text("{}")
    monkeypatch.setattr(sys, "argv", ["ear_bench", "old", "new"])
    bench.main()
    return (tmp_path / "bench.txt").read_text(encoding="utf-8")


def test_bench_exits_nonzero_when_new_ear_is_not_kept(monkeypatch, tmp_path):
    with pytest.raises(SystemExit) as stop:
        _bench(monkeypatch, tmp_path, lambda decides: {decides: MIDDLING, "guard": MIDDLING})  # same ear: gain 0
    assert stop.value.code == 1


def test_bench_keeps_a_gain_on_the_deciding_set_the_small_set_cannot_show(monkeypatch, tmp_path):
    report = _bench(monkeypatch, tmp_path, lambda decides: {decides: _set([CUT / 4], 0.99), "guard": MIDDLING})
    assert report.rstrip().endswith("KEEP")


def test_bench_drops_a_gain_that_surely_marks_more_right_words_red_elsewhere(monkeypatch, tmp_path):
    with pytest.raises(SystemExit):
        # at the app's cut the guard set's right words all turn red
        _bench(monkeypatch, tmp_path, lambda decides: {decides: _set([CUT / 4], 0.99), "guard": _set([CUT / 2, 0.99], CUT / 2)})
    assert "guard: surely marks more right words red" in (tmp_path / "bench.txt").read_text(encoding="utf-8")


# aggregate() turns a word's piece probabilities into the one "sure" number the app colours red.


@pytest.mark.parametrize("rule, probs, want", [
    ("worst", [0.9, 0.2, 0.7], 0.2),
    ("mean", [0.9, 0.3, 0.6], 0.6),
    ("worst-but-one", [0.9, 0.2, 0.7], 0.7),   # forgives the single worst piece
    ("worst-but-one", [0.4], 0.4),             # one piece: nothing to forgive
    ("worst-but-one", [0.2, 0.2, 0.9], 0.2),   # two bad pieces still sink it
    ("worst", [], 0.0),                         # nothing heard is never "sure"
    ("mean", [], 0.0),
])
def test_aggregate_rule(rule, probs, want):
    assert aggregate(probs, rule) == pytest.approx(want)


# Edges of the keep rule and the maths that the ship gate depends on.
def test_verdict_exactly_the_fewest_slips_is_judged():
    assert keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.05, FEWEST), _gains(), FEWEST)[0]


def test_verdict_gain_touching_zero_is_chance():
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.6, 0.05, 30), _gains(auc=(0.0, 0.1)), FEWEST)
    assert not ok and why[0].startswith("AUC gain could be chance")


@pytest.mark.parametrize("f1", [(-0.2, -0.001), (-0.3, -0.1)])  # range wholly below zero: surely lower
def test_verdict_refuses_f1_surely_lower(f1):
    ok, why = keep.verdict(BASE, keep.Grade(0.9, 0.4, 0.05, 30), _gains(f1=f1), FEWEST)
    assert not ok and len(why) == 1 and why[0].startswith("F1 surely lower: 0.400 vs 0.500")


def test_verdict_f1_range_touching_zero_is_not_surely_lower():
    assert keep.verdict(BASE, keep.Grade(0.9, 0.45, 0.05, 30), _gains(f1=(-0.1, 0.0)), FEWEST)[0]


def test_word_exactly_at_the_cut_is_not_red():
    got = measures.at_cut(_words([(0.25, True), (0.9, False)]), 0.25)
    assert (got.recall, got.false_red) == (0.0, 0.0)


def _recs(*recs):
    """recs: one list of (sure, slip) per recording; positions run on within a recording."""
    return [Word(f"r{n}", i, s, slip) for n, rows in enumerate(recs) for i, (s, slip) in enumerate(rows)]


def test_gain_is_positive_when_the_new_ear_is_better():
    old = _recs(*[[(0.5, True), (0.5, False)]] * 4)
    new = _recs(*[[(0.1, True), (0.9, False)]] * 4)
    lo, hi = measures.gain(old, new, measures.auc, 200, 1)
    assert 0 < lo <= hi


def test_interval_resamples_whole_recordings_and_follows_the_seed():
    words = _recs(*[[(0.1 * k, True), (0.5, False), (0.3, True), (0.2 + 0.05 * k, False)] for k in range(1, 13)])
    lo, hi = measures.interval(words, measures.auc, 300, 1)
    assert lo < hi                                              # recordings vary, so the range is not a point
    assert measures.interval(words, measures.auc, 300, 1) == (lo, hi)  # same seed, same range
    assert measures.interval(words, measures.auc, 300, 2) != (lo, hi)  # another seed draws differently


# IqraEval: which word holds the planted slip.
@pytest.mark.parametrize("said, want", [
    ("p a t u k u", 0),      # first sound
    ("b a s u k u", 1),      # t said as s: the second word, by its share of the letters
    ("b a t a k u", 1),      # its vowel
    ("b a t u q u", 2),
    ("b a t u k", None),     # only the last vowel dropped: a stop, not a slip
    ("b a t u k u", None),   # said as meant
])
def test_slipped_word(said, want):
    from backend.scripts.ear_bench.iqra import slipped_word
    row = {"phoneme_ref": "b a t u k u", "phoneme_mis": said}
    assert slipped_word(row, ["بَ", "تُ", "كُ"]) == want
