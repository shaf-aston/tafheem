# Nahw Analyse: making the tree right

## What is going on

Tested 46 fresh sentences of my own (not ones the code was tuned on) on the live Analyse page.

- 83% of words named right; only 27 of 46 sentences fully right.
- The old "97%" was measured on sentences the rules were tuned on. Fresh sentences show the real picture.

Why it goes wrong, in one line each:

1. **The guesser is the boss, the rulebook is the helper.** A small local model guesses which word hangs off which; the nahw rules only rename what it guessed. When the guess is wrong, the rules follow it.
2. **The book's word lists are not used for typed sentences.** Tasheel al-Nahw lists every particle and governing verb by family. That list exists in the code, but only the Qur'an ayah view uses it.
3. **Eight roles do not exist in the code at all**, so they come out as a confident wrong name instead of a gap:
   مفعول فيه، معطوف، منادى، مستثنى، مفعول لأجله، توكيد، بدل، the second object of ظن.
4. **Typed harakat get overruled.** أكل الطعامَ الولدُ: the fatha is typed, still called فاعل.
5. **Cards and picture speak two vocabularies.** A card says حرف, the picture says حرف جر; some cards show leftovers like "مفعول به (منصوب)" or "harf jarr".

Examples of what the reader sees today:

| Sentence | Shown | Right |
|---|---|---|
| جاء محمد وعلي | وعلي = مجرور | معطوف |
| يا محمد اجلس | يا = حرف جر | حرف نداء، محمد منادى |
| الطالب يكتب الدرس | الطالب = فاعل | مبتدأ، the verb clause its خبر |
| كُتِبَ الدَّرْسُ | الدرس = مفعول به | نائب فاعل |
| كاد البرق يخطف | البرق = فاعل | اسم كاد |
| سافر أبي صباحا | صباحا = تمييز | مفعول فيه |
| حضر الطلاب إلا زيدا | زيدا = فعل | مستثنى |

## The fix, as a story

Think of a teacher marking a pupil's tarkeeb. The pupil (the guessing model) is quick but careless. Today the teacher only corrects spelling. The fix makes the teacher mark properly:

1. **Before the pupil starts**, the teacher says what the book already settles: و joins, يا calls, إلا excepts, كاد works like كان, a noun before a verb is a مبتدأ. The pupil is not allowed to draw a link the book forbids.
2. **The pupil fills in only what the book leaves open.**
3. **The teacher re-reads the finished tree**: one فاعل per verb, the typed vowel matches the role, every خبر has its مبتدأ. Anything that breaks a rule is drawn dashed ("not sure"), never given a confident name.

No paid AI. The rulebook is fast (a list lookup), the local model already runs in 0.2 s.

## Three designs weighed

| | Speed | Right answers | Next change cheap | Verdict |
|---|---|---|---|---|
| A. Just add more names on top of the guess | same | fixes 3 and 5, not 1 and 2 | no, patches pile up | rejected |
| **B. Book first, guess fills gaps, teacher checks** | same | fixes all five | yes, rules live in one book file | **chosen** |
| C. Rules only, drop the model | faster | measured 56% vs 81% before | yes | rejected, loses long sentences |

## Requirements (the bar)

- Fresh held-out sentences, one set per Tasheel chapter, never tuned on.
- Words named right: at least 90%. Whole sentences right: at least 80%.
- Zero confident wrong names: a word the rules cannot settle is dashed.
- Cards and picture always use the same name for a word.
- Plain typed text works; harakat help when typed and are never overruled.
- Still under 1 second a sentence.

## Plan, step by step

Each step is scored before and after; a change is kept only if wrong names drop.

1. **Yardstick.** Grow my 46 sentences to about 120, one group per Tasheel chapter, half kept hidden from tuning. A second checker marks the key blind from the book.
2. **One vocabulary.** Cards and picture print the same names; no leftovers like "(منصوب)".
3. **Book word lists.** One rules file from Tasheel: particles by family (جر، عطف، نداء، استثناء، نصب، جزم، نفي), كاد and ظن families, time and place words, توكيد words.
4. **The missing eight roles** named, coloured and drawn.
5. **Forbid impossible links** before the tree is chosen (the model's scores reach one spot, so the book can veto there).
6. **Typed harakat win** over the model's guess.
7. **Teacher check** on the finished tree; broken rules become a dashed gap with the reason.
8. **Click through** on the running app and the live site, then a design, architecture and content review.

Helpers: about 10 Sonnet agents in total (writing sentences per chapter, a blind key checker, pulling the word lists from Tasheel, the final reviewers). Well under the 23 allowed.
