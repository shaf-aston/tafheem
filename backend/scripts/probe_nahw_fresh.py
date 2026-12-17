"""Fresh Fusha sentences, my own, run through the live /api/analyze.
Key = expected role per typed word. Prints got vs expected, and a score."""
import json, sys, urllib.request, time

API = sys.argv[1] if len(sys.argv) > 1 else "https://tafheem-app.vercel.app/api/analyze"

# (topic, sentence, [expected role per word])
CASES = [
 ("mubtada-khabar", "الطالب مجتهد", ["مبتدأ", "خبر"]),
 ("mubtada-khabar vowelled", "الطَّالِبُ مُجْتَهِدٌ", ["مبتدأ", "خبر"]),
 ("idafa mubtada", "كتاب الطالب جديد", ["مبتدأ", "مضاف إليه", "خبر"]),
 ("na't", "الولد الصغير نائم", ["مبتدأ", "صفة", "خبر"]),
 ("khabar jar", "الكتاب على المكتب", ["مبتدأ", "حرف جر", "مجرور"]),
 ("fronted khabar", "في البيت رجل", ["حرف جر", "مجرور", "مبتدأ"]),
 ("verbal fa'il", "ذهب الطالب إلى المدرسة", ["فعل", "فاعل", "حرف جر", "مجرور"]),
 ("verbal obj", "كتب الولد الدرس", ["فعل", "فاعل", "مفعول به"]),
 ("verbal obj vowelled", "قَرَأَ الطَّالِبُ الْكِتَابَ", ["فعل", "فاعل", "مفعول به"]),
 ("present verb", "يشرب الرجل الماء", ["فعل", "فاعل", "مفعول به"]),
 ("verb object pronoun", "ضربه زيد", ["فعل", "فاعل"]),
 ("obj before fa'il", "أكل الطعامَ الولدُ", ["فعل", "مفعول به", "فاعل"]),
 ("passive", "كُتِبَ الدَّرْسُ", ["فعل", "نائب فاعل"]),
 ("inna", "إن الله غفور رحيم", ["حرف", "اسم إن", "خبر إن", "صفة"]),
 ("inna vowelled", "إِنَّ العِلْمَ نُورٌ", ["حرف", "اسم إن", "خبر إن"]),
 ("lakinna", "الجو بارد لكن الشمس مشرقة", ["مبتدأ", "خبر", "حرف", "اسم إن", "خبر إن"]),
 ("kana", "كان الجو باردا", ["فعل", "اسم كان", "خبر كان"]),
 ("laysa", "ليس الطالب كسولا", ["فعل", "اسم كان", "خبر كان"]),
 ("asbaha", "أصبح الجو جميلا", ["فعل", "اسم كان", "خبر كان"]),
 ("maf'ool mutlaq", "فرح الولد فرحا", ["فعل", "فاعل", "مفعول مطلق"]),
 ("haal", "جاء الطالب مسرعا", ["فعل", "فاعل", "حال"]),
 ("haal vowelled", "رَجَعَ الْجُنْدِيُّ مُنْتَصِرًا", ["فعل", "فاعل", "حال"]),
 ("tamyeez", "اشتريت عشرين كتابا", ["فعل", "مفعول به", "تمييز"]),
 ("zarf", "سافر أبي صباحا", ["فعل", "فاعل", "مفعول فيه"]),
 ("zarf makan", "جلس الولد تحت الشجرة", ["فعل", "فاعل", "مفعول فيه", "مضاف إليه"]),
 ("'atf", "جاء محمد وعلي", ["فعل", "فاعل", "معطوف"]),
 ("'atf spaced", "جاء محمد و علي", ["فعل", "فاعل", "حرف", "معطوف"]),
 ("demonstrative", "هذا كتاب", ["مبتدأ", "خبر"]),
 ("dem + noun", "هذا الرجل عالم", ["مبتدأ", "صفة", "خبر"]),
 ("question", "أين الكتاب", ["خبر", "مبتدأ"]),
 ("question verb", "ماذا تقرأ", ["مفعول به", "فعل"]),
 ("laa nafiya jins", "لا رجل في الدار", ["حرف", "اسم إن", "حرف جر", "مجرور"]),
 ("maa nafiya verb", "ما ذهب الولد", ["حرف", "فعل", "فاعل"]),
 ("lam jazm", "لم يكتب الطالب الدرس", ["حرف", "فعل", "فاعل", "مفعول به"]),
 ("an nasb", "أريد أن أسافر", ["فعل", "حرف", "فعل"]),
 ("nida", "يا محمد اجلس", ["حرف", "منادى", "فعل"]),
 ("relative", "جاء الذي نجح", ["فعل", "فاعل", "فعل"]),
 ("dhanna two objects", "ظننت الجو باردا", ["فعل", "مفعول به", "مفعول به"]),
 ("idafa chain", "باب بيت المدير مفتوح", ["مبتدأ", "مضاف إليه", "مضاف إليه", "خبر"]),
 ("na't indefinite", "رأيت رجلا كريما", ["فعل", "مفعول به", "صفة"]),
 ("khabar is verb clause", "الطالب يكتب الدرس", ["مبتدأ", "فعل", "مفعول به"]),
 ("mustathna", "حضر الطلاب إلا زيدا", ["فعل", "فاعل", "حرف", "مستثنى"]),
 ("maf'ool li-ajlih", "قمت احتراما للمعلم", ["فعل", "مفعول لأجله", "حرف جر", "مجرور"]),
 ("tawkeed", "جاء القوم كلهم", ["فعل", "فاعل", "توكيد"]),
 ("badal", "جاء الخليفة عمر", ["فعل", "فاعل", "بدل"]),
 ("kaada", "كاد البرق يخطف الأبصار", ["فعل", "اسم كان", "فعل", "مفعول به"]),
]

def post(s):
    req = urllib.request.Request(API, data=json.dumps({"sentence": s}).encode(),
                                 headers={"Content-Type": "application/json"})
    t = time.time()
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read()), time.time() - t

def plain(r):
    import unicodedata
    return "".join(c for c in (r or "") if not unicodedata.category(c).startswith("M"))

def tree_str(n, words):
    if not n: return "∅"
    if n.get("word") is not None:
        return f"{words[n['word']]}:{n.get('role') or '?'}"
    kids = " ".join(tree_str(k, words) for k in n.get("children", []))
    return f"[{n.get('label') or ''}/{n.get('role') or ''} {kids}]"

right = total = whole = 0
out = []
for topic, s, key in CASES:
    d, secs = post(s)
    got = [plain(w.get("role")) for w in d.get("words", [])]
    ok = [g == k for g, k in zip(got, key)] if len(got) == len(key) else [False] * len(key)
    right += sum(ok); total += len(key); whole += all(ok)
    tr = d.get("tree") or {}
    out.append({"topic": topic, "s": s, "key": key, "got": got, "ok": all(ok), "secs": round(secs, 1),
                "src": (d.get("source") or {}).get("label"), "summary": d.get("summary"),
                "tree": tree_str(tr.get("tree"), tr.get("words", [])) if tr else None,
                "coverage": tr.get("coverage") if tr else None})
json.dump(out, open("probe_out.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in out:
    mark = "OK " if o["ok"] else "BAD"
    print(mark, o["topic"], "|", o["s"], "| got", o["got"], "| key", o["key"], "|", o["src"], o["secs"], "s")
    if not o["ok"]:
        print("     tree:", o["tree"])
print(f"roles {right}/{total} = {right/total:.0%}; whole sentences {whole}/{len(CASES)}")
