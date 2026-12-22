"""Second source: github.com/joeseesun/opus-video-prompts, pinned. It has no licence, so its text is downloaded to
cache/ (gitignored) instead of being committed. Only the English titles and tags below are ours."""
import json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

SHA = "7977c807781d4ba7c235247b8899a72575a30d00"
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache", f"joeseesun-{SHA[:7]}.json")
FILES = {  # file: (English title, category, tags)
    "01-inference-startup-launch": ("Launch video for an inference startup, one line", "motion", []),
    "02-motion-showreel-15s": ("15-second motion design showreel", "motion", []),
    "03-china-5000-years-lineart": ("5,000 years of Chinese history as line art, with music", "explainer", ["audio"]),
    "04-opus-1984-ad": ("30-second ad in homage to Apple's 1984", "motion", []),
    "05-transformer-explainer-js": ("What is a Transformer, explained in JavaScript", "explainer", []),
    "06-room-to-quarks-zoom": ("Continuous zoom from a room down to quarks", "explainer", []),
    "07-business-explainer-30s": ("Fill-in template: 30-second business explainer", "explainer", []),
    "08-negroni-recipe-explainer": ("Negroni cocktail recipe explainer", "explainer", []),
    "09-atmospheric-circulation-tts": ("Atmospheric circulation science explainer with voiceover and bilingual subtitles", "explainer", ["audio"]),
    "10-talking-head-to-lineart": ("Turn a talking-head video into a line-art explainer", "explainer", ["audio"]),
    "11-austerlitz-film": ("Battle of Austerlitz history film, 4 to 5 minutes", "explainer", ["webgl", "audio"]),
    "12-remotion-app-promo-1": ("App promo with Remotion, storyboard first (1)", "motion", ["remotion"]),
    "13-remotion-app-promo-2": ("App promo with Remotion, storyboard first (2)", "motion", ["remotion"]),
    "14-saas-launch-real-assets": ("SaaS launch film using the brand's real assets", "motion", []),
    "15-ui-morph-loop": ("Seamless UI morph loop, template", "motion", []),
    "16-high-end-product-video": ("High-end minimal product video, template", "motion", []),
    "17-pixel-wizard": ("Pixel art wizard casting a spell", "motion", ["canvas", "pixel"]),
    "18-prehistoric-island-threejs": ("Interactive prehistoric island", "3d", ["threejs"]),
}

def get(path):
    with urllib.request.urlopen(f"https://raw.githubusercontent.com/joeseesun/opus-video-prompts/{SHA}/{path}", timeout=20) as r:
        return r.read().decode("utf-8")

def parse(name, text):
    title, cat, tags = FILES[name]
    field = lambda k: (re.search(rf"\*\*{k}[^*]*\*\*[：:]\s*(.+)", text) or [None, ""])[1].strip()
    post = re.search(r"https?://\S+", field("原帖")); blocks = re.findall(r"```\w*\n(.*?)```", text, re.S)
    if not blocks: raise ValueError(f"no prompt found in {name}")
    return {"slug": "js-" + name, "author": field("作者"), "post_url": post[0] if post else "", "category": cat, "tech_tags": tags, "title": title,
            "prompt": max(blocks, key=len).strip(), "prompt_partial": bool(re.search("截断|只收录|转述", text))}

def load():
    """-> (prompts, cases); empty with a warning if the download fails."""
    if not os.path.exists(CACHE):
        try:
            with ThreadPoolExecutor(8) as ex:
                texts = list(ex.map(lambda n: get(f"prompts/{n}.md"), FILES)); cases = json.loads(get("cases.json"))
            data = {"prompts": [parse(n, t) for n, t in zip(FILES, texts)], "cases": cases}
            os.makedirs(os.path.dirname(CACHE), exist_ok=True)
            with open(CACHE + ".tmp", "w", encoding="utf-8") as f: json.dump(data, f, ensure_ascii=False)
            os.replace(CACHE + ".tmp", CACHE)
        except Exception as e:
            print(f"note: second source unavailable ({e}); searching the main library only", file=sys.stderr); return [], []
    with open(CACHE, encoding="utf-8") as f: d = json.load(f)
    return d["prompts"], d["cases"]

def merge(main, extra):
    """Add extras the main library lacks, matched on the original post or identical prompt text."""
    norm = lambda s: re.sub(r"\W+", "", s.lower()); pid = lambda v: (re.search(r"status/(\d+)", v["post_url"]) or [None, None])[1]
    posts, texts = {pid(v) for v in main} - {None}, {norm(v["prompt"]) for v in main}
    return main + [v for v in extra if pid(v) not in posts and norm(v["prompt"]) not in texts]
