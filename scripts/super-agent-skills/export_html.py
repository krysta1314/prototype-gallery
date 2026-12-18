"""把技能广场导出成给开发的单文件 HTML(数据和视频封面小图都内嵌，双击就能打开)。
跑法:python3 scripts/super-agent-skills/export_html.py  → 桌面 SuperAgent-Skill实测/技能广场-给开发.html + public/prototypes/super-agent-skills/dev.html
先跑 build.py 更新 skills.json。"""
import json, os, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../.."))
data = json.load(open(os.path.join(ROOT, "src/app/prototypes/(v1.12.1)/super-agent-skills/skills.json")))
KEEP = ["id", "name_zh", "name", "desc_zh", "desc", "about", "cat", "cats", "kind", "ratio", "by", "src", "inputs", "steps", "rules", "checks", "uses", "hot", "pin", "github", "cover"]
out = []
for s in data:
    s = {k: s[k] for k in KEEP if k in s}
    s["src"] = "team" if s["src"] == "team" else "official"  # 来源(即梦 / GitHub)是评审信息，不给开发
    c = s.get("cover")
    if c:
        c = {k: c[k] for k in ("type", "url", "poster", "pos") if k in c}
        if c["type"] == "image" and c["url"].startswith("/"):  # 本地图片(即梦封面)也内嵌
            c["url"] = "data:image/jpeg;base64," + base64.b64encode(open(os.path.join(ROOT, "public", c["url"].lstrip("/")), "rb").read()).decode()
        if c.get("poster", "").startswith("/"):
            f = os.path.join(ROOT, "public", c["poster"].lstrip("/"))
            c["poster"] = "data:image/jpeg;base64," + base64.b64encode(open(f, "rb").read()).decode()
        s["cover"] = c
    out.append(s)
html = open(os.path.join(HERE, "gallery_template.html")).read().replace("__DATA__", json.dumps(out, ensure_ascii=False).replace("</", "<\\/"))
# 两份：桌面一份直接发开发;原型仓库一份，画廊里能点开(/prototypes/super-agent-skills/dev.html)
for dst in [os.path.expanduser("~/Desktop/SuperAgent-Skill实测/技能广场-给开发.html"), os.path.join(ROOT, "public/prototypes/super-agent-skills/dev.html")]:
    open(dst, "w").write(html)
    print(len(out), "skills →", dst, f"{os.path.getsize(dst)//1024} KB")
