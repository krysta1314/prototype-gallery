"""把 skills.json 里的技能转成 Super Agent「New skill / Import from zip」能用的 SKILL.md。
跑法:python3 scripts/super-agent-skills/export_md.py [输出目录]"""
import json, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Desktop/SuperAgent-Skill实测/skills")
KIND = {"Image": "images", "Video": "a video", "Carousel": "a carousel (one image per slide)", "Image + Video": "images and a video", "Plan": "a written plan", "Copy": "written copy", "Audio": "audio", "Check": "a written review", "Guideline": "a written guideline", "Guide": "a written guide"}
GATE = {
    "Video": "Before generating anything, show the full script and shot list: for every shot, the visuals, the voiceover and any on-screen text. Wait for the user to approve it, then make the images, voiceover and video.",
    "Image + Video": "Before generating anything, show the plan: what each image shows, its exact text, and how it will move. Wait for the user to approve it.",
    "Carousel": "Before generating anything, show every slide: what it shows and its exact text. Wait for the user to approve it.",
    "Image": "If you will make more than one image, or any image carries text, first list what each image shows and its exact text, and wait for the user to approve it.",
    "Audio": "Before generating, show the full script and the voice you plan to use, and wait for the user to approve it.",
}
def md(s):
    desc = f"{s['desc'].rstrip('.')}. Use when the user asks for: {s['name'].lower()}. Output: {KIND[s['kind']]}" + (f", {s['ratio']}." if s["ratio"] not in ("—", "Any") else ".")
    b = [f"# {s['name']}", "", "## Goal", s["about"], "", "## Ask for first"]
    b += [f"- {i['label']} ({'required' if i['required'] else 'optional'})" for i in s["inputs"]]
    b += ["", "If a required item is missing, ask for it in one short message before doing anything that costs credits."]
    if GATE.get(s["kind"]): b += ["", GATE[s["kind"]] + " Skip this only if the user asks you to."]
    b += ["", "## Steps"]
    b += [f"{n}. {x}" for n, x in enumerate(s["steps"], 1)]
    b += ["", "## Output", f"- Type: {KIND[s['kind']]}", f"- Aspect ratio: {s['ratio'] if s['ratio'] not in ('—',) else 'not applicable'}"]
    for t, k in (("Rules", "rules"), ("Check before delivering", "checks")):
        if s[k]: b += ["", f"## {t}"] + [f"- {x}" for x in s[k]]
    return desc[:1024], "\n".join(b) + "\n"
if __name__ == "__main__":
    for s in json.load(open(os.path.join(R, "src/app/prototypes/(v1.12.1)/super-agent-skills/skills.json"))):
        d, b = md(s); p = os.path.join(out, s["id"]); os.makedirs(p, exist_ok=True)
        open(os.path.join(p, "SKILL.md"), "w").write(f"---\nname: {s['id']}\ndescription: {json.dumps(d, ensure_ascii=False)}\n---\n\n{b}")
