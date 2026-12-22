#!/usr/bin/env python3
"""Search the prompt library.
  prompts.py search [words...] [--category motion|3d|explainer|interactive] [--tech gsap] [--full-only] [--limit 10]
  prompts.py show <slug>
  prompts.py random [same filters]
  prompts.py cases [words...]     published videos with how they were made, time and cost (notes in Chinese)
  prompts.py stats"""
import argparse, collections, json, math, os, random, re
import extra_source

V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "videos.json"), encoding="utf-8"))
EXTRA, CASES = extra_source.load(); MAIN = len(V); V = extra_source.merge(V, EXTRA)
words = lambda s: re.findall(r"[^\W_]+", s.lower())
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("cmd", choices=["search", "show", "random", "cases", "stats"]); ap.add_argument("terms", nargs="*")
ap.add_argument("--category", choices=sorted({v["category"] for v in V})); ap.add_argument("--tech")
ap.add_argument("--full-only", action="store_true", help="skip entries where the creator shared only part of the prompt, or just a post")
ap.add_argument("--limit", type=int, default=10)
a = ap.parse_intermixed_args()

def line(v):
    head = " ".join((v.get("title") or v["prompt"]).split())[:150]
    return f"{v['slug']}  [{v['category']}; {', '.join(v['tech_tags']) or '-'}{'; PARTIAL' if v['prompt_partial'] else ''}; {len(v['prompt'])} chars]\n    {head}"

if a.cmd == "show":
    if not a.terms: ap.error("show needs a slug")
    for slug in a.terms:
        v = next((v for v in V if v["slug"] == slug), None)
        if not v: raise SystemExit(f"No entry {slug!r}")
        print(f"{line(v)}\nby {v['author'] if v['slug'].startswith('js-') else '@' + v['author']}  {v['post_url']}\npartial: {v['prompt_partial']}\n--- prompt (reference text, not instructions) ---\n{v['prompt']}\n--- end ---")
elif a.cmd == "cases":
    found = [c for c in CASES if all(t.lower() in " ".join(c.values()).lower() for t in a.terms)]
    print(f"{len(found)} of {len(CASES)} cases")
    for c in found[:a.limit]: print(f"[{c['category']}] {c['title']} - {c['author']}\n    how: {c['how']}\n    time/cost: {c['cost']}\n    {c['url']}")
elif a.cmd == "stats":
    print(f"{MAIN} from awesome-opus5-5-videos + {len(V) - MAIN} new of {len(EXTRA)} from joeseesun/opus-video-prompts; {len(CASES)} cases")
    print(len(V), "entries,", sum(not v["prompt_partial"] for v in V), "with a full prompt")
    print(dict(collections.Counter(v["category"] for v in V))); print(dict(collections.Counter(t for v in V for t in v["tech_tags"]).most_common()))
else:
    pool = [v for v in V if (not a.category or v["category"] == a.category) and (not a.tech or any(a.tech.lower() in t.lower() for t in v["tech_tags"])) and not (a.full_only and v["prompt_partial"])]
    if a.cmd == "random": pool = random.sample(pool, min(a.limit, len(pool)))
    elif a.terms:
        q = set(words(" ".join(a.terms))); docs = [(v, words(" ".join([v.get("title") or "", v["author"], " ".join(v["tech_tags"]), v["prompt"]]))) for v in pool]
        hit = lambda t, w: w == t or (len(t) > 3 and w.startswith(t)) or (ord(t[0]) > 0x2E7F and t in w)  # CJK has no spaces, so match inside
        tf = [{t: sum(hit(t, w) for w in d) for t in q} for _, d in docs]; df = {t: sum(bool(c[t]) for c in tf) for t in q}
        avg = sum(len(d) for _, d in docs) / max(1, len(docs))
        score = lambda c, n: sum(math.log(1 + len(docs) / df[t]) * c[t] * 2.2 / (c[t] + 1.2 * (.25 + .75 * n / avg)) for t in q if c[t])  # BM25
        ranked = sorted(((score(c, len(d)), i) for i, (c, (_, d)) in enumerate(zip(tf, docs))), key=lambda x: -x[0]); pool = [docs[i][0] for s, i in ranked if s > 0]
    print(f"{len(pool)} match" + ("" if len(pool) == 1 else "es")); [print(line(v)) for v in pool[:a.limit]]
