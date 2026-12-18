"""Super Agent 技能广场原型的数据:合并同事 / 即梦 / GitHub 三份清单，从素材库(assets.json)给每个技能挑封面，
写到 src/app/prototypes/(v1.12.1)/super-agent-skills/skills.json。
跑法:python3 scripts/super-agent-skills/build.py
每个技能的 q = [(素材类型, 正则), ...],按顺序在素材的 prompt / labels 里找第一条没被别的技能用过的。
"""
import json, re, os, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from catalog_team import TEAM
from catalog_market import MARKET
from removed import KEEP, HOT, USES, PIN, cats_of
from github import GITHUB
from details import D, DESC
from covers import COVER, POS, JIMENG
from zh import ZH

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
assets = json.load(open(os.path.join(ROOT, "src/app/prototypes/(video-library)/material-library/assets.json")))["assets"]
BAD = re.compile(r"教程|成片|模型卡|bar chart|YouTube thumbnail|exact first frame|as the first frame|SAME woman|Same woman|same woman|[Bb]log|博客|落地页|官网|LUMEA|serum|Edit (this|the reference)|Precise (local )?edit|Remove |DOCTYPE|name: \"|Diagnostic|diagnostic|\.mp4$|^\s*$|Three rounds|orange maps|prompt box|UI|screenshot|界面|对比图", re.I)
def text(a): return (a.get("prompt") or "") + " " + " ".join(a.get("labels") or [])
def short(a):
    try: return a["type"] != "video" or float(a.get("dur") or 0) <= 20
    except Exception: return True
pool = [a for a in assets if short(a) and a["url"].startswith("https://assets.presslogic.com/") and not BAD.search(text(a)[:300])]
# 素材库里的同一张图可能被登记多次(同 url),去重
seen_url = set(); uniq = []
for a in pool:
    if a["url"] in seen_url: continue
    seen_url.add(a["url"]); uniq.append(a)
pool = uniq

used = set()
used_p = set()  # 同一批生成的素材 prompt 开头一样，只取一张，免得满屏同一个人
FALLBACK = {"Video": [("video", ".")], "Audio": [("image", "microphone|podcast|studio")]}
def pick(skill):
    for t, rx in skill["q"] + FALLBACK.get(skill["kind"], []) + [("image", ".")]:
        r = re.compile(rx, re.I)
        for a in pool:
            key = (a.get("prompt") or "")[:45]
            if a["type"] != t or a["url"] in used or key in used_p: continue
            if r.search(text(a)):
                used.add(a["url"]); used_p.add(key)
                return {"type": a["type"], "url": a["url"], "id": a["id"], "prompt": (a.get("prompt") or "")[:120]}
    return None

# 已有封面默认沿用(素材库每天都在变，重新挑会把封面全打乱);要全部重挑加 --repick
dst = os.path.join(ROOT, "src/app/prototypes/(v1.12.1)/super-agent-skills/skills.json")
prev = {}
if os.path.exists(dst) and "--repick" not in sys.argv:
    prev = {x["id"]: x["cover"] for x in json.load(open(dst)) if x.get("cover")}
    for c in prev.values(): used.add(c["url"]); used_p.add(c.get("prompt", "")[:45])

ALL = [s["id"] for s in TEAM + MARKET]
assert KEEP <= set(ALL) and KEEP <= set(D), KEEP - set(D)  # D 里可以留撤下技能的内容，方便恢复
out = []
for s in TEAM + MARKET:
    # 12-18 Monica:同事给的技能都不放，只放市场的
    if s["src"] == "team" or s["id"] not in KEEP: continue
    s = dict(s)
    # 12-18 Monica:一个技能只放一个分类(主分类)
    s["cat"] = cats_of(s["id"])[0]; s["cats"] = [s["cat"]]
    if s["id"] in USES: s["uses"], s["hot"] = USES[s["id"]], s["id"] in HOT
    if s["id"] in D: s["about"], s["inputs"], s["steps"], s["rules"], s["checks"] = D[s["id"]]
    s["desc"] = DESC.get(s["id"], s["desc"])
    s["name_zh"], s["desc_zh"] = ZH[s["id"]]
    if s["id"] in PIN: s["pin"] = PIN.index(s["id"]) + 1
    if GITHUB.get(s["id"]): s["github"] = GITHUB[s["id"]]
    cid = COVER.get(s["id"]) or s.pop("cover_id", None); s.pop("cover_id", None)  # 指定封面(素材库 id),不参与自动挑选
    if s["id"] in JIMENG: s["cover"] = dict(JIMENG[s["id"]])  # 即梦来的用即梦原封面
    elif cid:
        a = next(x for x in assets if x["id"] == cid)
        s["cover"] = {"type": a["type"], "url": a["url"], "id": a["id"], "prompt": (a.get("prompt") or "")[:120]}
    elif s["id"] in prev: s["cover"] = prev[s["id"]]
    else: s["cover"] = pick(s)
    s["cover"].pop("pos", None)
    if s["id"] in POS and s["id"] not in JIMENG: s["cover"]["pos"] = POS[s["id"]]
    s["inputs"] = [{"label": l, "required": bool(r)} for l, r in s["inputs"]]
    s.pop("q", None)
    s.setdefault("rules", []); s.setdefault("checks", []); s.setdefault("uses", 0); s.setdefault("hot", False)
    out.append(s)

ids = [s["id"] for s in out]
dup = {i for i in ids if ids.count(i) > 1}
assert not dup, dup
# 视频封面：抽第 1 秒存成小图(按素材 id 命名，已有就跳过),页面先显示小图，悬停才加载视频
from concurrent.futures import ThreadPoolExecutor
PD = os.path.join(ROOT, "public/prototypes/super-agent-skills/posters"); os.makedirs(PD, exist_ok=True)
def poster(s):
    c = s["cover"]
    if not c or c["type"] != "video" or c.get("poster"): return
    f = os.path.join(PD, c["id"] + ".jpg")
    if not os.path.exists(f):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1", "-i", c["url"], "-frames:v", "1", "-vf", "scale='min(720,iw)':-2", "-q:v", "4", f], timeout=120)
    if os.path.exists(f): c["poster"] = f"/prototypes/super-agent-skills/posters/{c['id']}.jpg"
    else: print("没抽到封面:", s["id"])
with ThreadPoolExecutor(6) as ex: list(ex.map(poster, out))
keep = {s["cover"]["id"] + ".jpg" for s in out if s["cover"]}
for f in os.listdir(PD):
    if f.endswith(".jpg") and f not in keep: os.remove(os.path.join(PD, f))

dst = os.path.join(ROOT, "src/app/prototypes/(v1.12.1)/super-agent-skills/skills.json")
os.makedirs(os.path.dirname(dst), exist_ok=True)
json.dump(out, open(dst, "w"), ensure_ascii=False, indent=1)
print(len(out), "skills →", dst)
if "-v" in sys.argv:
    for s in out:
        c = s["cover"] or {}
        print(f'{s["id"]:24} {c.get("type","-"):5} {c.get("prompt","")[:90]}')
