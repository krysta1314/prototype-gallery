#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""素材库清单：扫桌面各工程和原型仓库里所有 BuzzVideo 链接(assets.presslogic.com)，
反查 AIGC 任务拿 prompt / 模型 / 参数，输出 assets.json 给 /prototypes/material-library 用。

用法：
  python3 scripts/material-library/build.py              # 只扫描 + 用缓存
  AIGC_TOKEN=<dev token> python3 scripts/material-library/build.py   # 同时反查新任务的 prompt(token 只从环境变量读，不落盘)
加新来源：把工程文件夹加进 ROOTS。素材只要写进过任何 json / py / md / ts 文件就会被扫到。
"""
import os, re, json, sys, hashlib, datetime, urllib.request, collections, concurrent.futures as cf

HOME = os.path.expanduser('~')
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(REPO, 'src/app/prototypes/(video-library)/material-library/assets.json')
D = lambda *p: os.path.join(HOME, 'Desktop', *p)
# (文件夹, 画廊里显示的工程名)
ROOTS = [
    (D('BuzzVideo教程工程'), '教程'),
    (D('官网素材工程'), '官网落地页'),
    (D('BuzzVideo博客工程'), '博客'),
    (D('BuzzVideo-MCP-Skills工程'), 'MCP Skills'),
    (D('BuzzVideo_Demo工程'), '宣讲片 / Demo'),
    (D('HR演讲素材工程'), 'HR 演讲'),
    (os.path.join(REPO, 'src'), '原型仓库'),
    (os.path.join(REPO, 'docs'), '原型仓库'),
    (os.path.join(REPO, 'public/prototypes'), '原型仓库'),
]
SKIP_DIRS = {'node_modules', '.git', '.next', 'frames', 'out', '.venv', 'dist', 'build', '__pycache__', '_backup_pre_us'}
TEXT_EXT = ('.json', '.py', '.md', '.txt', '.mjs', '.js', '.html', '.ts', '.tsx', '.csv')
PAT = re.compile(r'https://assets\.presslogic\.com/((?:aigc|buzzvideo)/[^\s"\'\\<>)\]`,]+)')
KIND = {'jpg': 'image', 'jpeg': 'image', 'png': 'image', 'webp': 'image', 'gif': 'image',
        'mp4': 'video', 'mov': 'video', 'webm': 'video', 'mp3': 'audio', 'wav': 'audio', 'm4a': 'audio'}
UUID = re.compile(r'([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.\w+$')
API = 'https://aigc-service-dev-44941437337.asia-east1.run.app'
TOKEN = os.environ.get('AIGC_TOKEN')

assets = {}  # path -> record


def rec(path):
    path = path.split('?')[0].rstrip('.')
    ext = path.rsplit('.', 1)[-1].lower() if '.' in path.rsplit('/', 1)[-1] else ''
    if ext not in KIND or '/static/' in path or 'model-icons' in path:
        return None
    if path not in assets:
        assets[path] = {'path': path, 'type': KIND[ext], 'ext': ext, 'projects': set(), 'sources': set(), 'labels': [], 'prompt': ''}
    return assets[path]


def walk_json(o, cb, key=''):
    if isinstance(o, dict):
        cb(o, key)
        for k, v in o.items():
            walk_json(v, cb, str(k))
    elif isinstance(o, list):
        for v in o:
            walk_json(v, cb, key)


def scan_file(fp, project):
    try:
        if os.path.getsize(fp) > 30e6:
            return
        s = open(fp, encoding='utf-8', errors='ignore').read()
    except Exception:
        return
    if 'assets.presslogic.com' not in s:
        return
    short = fp.replace(HOME, '~')
    found = set()
    if fp.endswith('.json'):
        try:
            data = json.loads(s)
        except Exception:
            data = None
        if data is not None:
            def cb(d, key):
                vals = [v for v in d.values() if isinstance(v, str)]
                for v in vals:
                    for m in PAT.findall(v):
                        r = rec(m)
                        if not r:
                            continue
                        found.add(r['path'])
                        lab = next((d[k] for k in ('title', 'name', 'label', 'alt', 'caption', 'slug', 'key') if isinstance(d.get(k), str) and d[k] and 'http' not in d[k]), '') or key
                        if lab and lab not in r['labels'] and not lab.isdigit():
                            r['labels'].append(lab[:120])
                        p = d.get('prompt') or d.get('text_prompt')
                        if isinstance(p, str) and len(p) > len(r['prompt']):
                            r['prompt'] = p
            walk_json(data, cb)
    for line in s.splitlines():
        if 'assets.presslogic.com' not in line:
            continue
        for m in PAT.findall(line):
            r = rec(m)
            if not r:
                continue
            if r['path'] not in found and not fp.endswith('.json'):
                t = re.sub(r'https?://\S+', '', line).strip(' \t|,;"\'`[](){}<>:=-*#/')
                t = re.sub(r'\s+', ' ', t)[:120]
                if len(t) > 3 and t not in r['labels']:
                    r['labels'].append(t)
            found.add(r['path'])
    for p in found:
        assets[p]['projects'].add(project)
        assets[p]['sources'].add(short)


for root, project in ROOTS:
    for dp, dn, fn in os.walk(root):
        dn[:] = [d for d in dn if d not in SKIP_DIRS]
        for f in fn:
            if f.endswith(TEXT_EXT) and f != 'assets.json':
                scan_file(os.path.join(dp, f), project)
# ---------- 导入的任务表(imports/*.csv，列：result_urls, prompt；后台导出的任务清单放这里) ----------
import csv, glob
for fp in sorted(glob.glob(os.path.join(HERE, 'imports', '*.csv'))):
    n = 0
    for row in csv.DictReader(open(fp, encoding='utf-8', errors='ignore')):
        for m in PAT.findall(row.get('result_urls') or ''):
            r = rec(m)
            if not r:
                continue
            n += 1
            r['projects'].add('BuzzVideo 账号')
            r['sources'].add('scripts/material-library/imports/' + os.path.basename(fp))
            p_ = (row.get('prompt') or '').strip()
            if len(p_) > len(r['prompt']):
                r['prompt'] = p_
    print(f'导入 {os.path.basename(fp)}：{n} 个链接', flush=True)
# ---------- BuzzVideo 账号里的生成记录(imports/mcp-*.tsv：url、类型、日期、时长、宽x高、prompt 开头) ----------
ACCT = {'mcp-dev': 'BuzzVideo 账号 (dev)', 'mcp-uat': 'BuzzVideo 账号 (UAT)', 'added': '新登记'}  # added.tsv 由 add.py 追加，第 7 列可写工程名
tsv_meta = {}
for fp in sorted(glob.glob(os.path.join(HERE, 'imports', '*.tsv'))):
    n = 0
    name = ACCT.get(os.path.basename(fp)[:-4], 'BuzzVideo 账号')
    for line in open(fp, encoding='utf-8', errors='ignore'):
        c = line.rstrip('\n').split('\t')
        m = PAT.match(c[0].strip()) if c else None
        if not m:
            continue
        r = rec(m.group(1))
        if not r:
            continue
        n += 1
        c += [''] * (7 - len(c))
        r['projects'].add(c[6].strip() or name)
        tsv_meta[r['path']] = {'date': c[2], 'dur': int(float(c[3])) if c[3].replace('.', '', 1).isdigit() else None, 'size': c[4]}
        if len(c[5]) > len(r['prompt']):
            r['prompt'] = c[5].strip()
    print(f'导入 {os.path.basename(fp)}：{n} 个', flush=True)
print(f'扫描到 {len(assets)} 个素材链接', flush=True)

# ---------- 反查 AIGC 任务(文件名 = task_id) ----------
CACHE_F = os.path.join(HERE, 'tasks-cache.json')
cache = json.load(open(CACHE_F)) if os.path.exists(CACHE_F) else {}


def fetch(tid):
    req = urllib.request.Request(f'{API}/v2/tasks/{tid}', headers={'Authorization': 'Bearer ' + TOKEN})
    try:
        d = json.load(urllib.request.urlopen(req, timeout=40)).get('data') or {}
    except urllib.error.HTTPError as e:
        return tid, {'miss': e.code}
    except Exception:
        return tid, None
    ip = d.get('input_params') or {}
    return tid, {'prompt': ip.get('prompt') or ip.get('text_prompt') or '', 'model': d.get('model_alias') or ip.get('model_alias') or '', 'mode': d.get('mode') or '',
                 'ratio': ip.get('aspect_ratio') or '', 'res': ip.get('resolution') or '', 'dur': ip.get('duration_seconds'), 'cost': d.get('cost_usd'),
                 'created': (d.get('created_at') or '')[:10], 'refs': len(ip.get('reference_resources') or [])}


todo = []
for a in assets.values():
    m = UUID.search(a['path'])
    if a['path'].startswith('aigc/tasks/') and m:
        a['task'] = m.group(1)
        if a['task'] not in cache:
            todo.append(a['task'])
if TOKEN and todo:
    print(f'反查 {len(todo)} 个任务…', flush=True)
    with cf.ThreadPoolExecutor(8) as ex:
        for i, (tid, r) in enumerate(ex.map(fetch, todo)):
            if r is not None:
                cache[tid] = r
            if i % 200 == 199:
                json.dump(cache, open(CACHE_F, 'w'), ensure_ascii=False)
    json.dump(cache, open(CACHE_F, 'w'), ensure_ascii=False)
elif todo:
    print(f'有 {len(todo)} 个任务没反查过 prompt(设 AIGC_TOKEN 环境变量再跑一次即可)')

# ---------- 输出 ----------
out = []
for a in assets.values():
    t = cache.get(a.get('task') or '', {})
    if t.get('miss'):
        t = {}
    dm = re.search(r'/(20\d\d-\d\d-\d\d)/', a['path'])
    date = (dm.group(1) if dm else '') or t.get('created') or ''
    tm = tsv_meta.get(a['path'], {})
    if not t.get('dur') and tm.get('dur'):
        t = dict(t, dur=tm['dur'])
    if not t.get('res') and tm.get('size'):
        t = dict(t, res=tm['size'])
    srcs = sorted(a['sources'])
    used = sorted({re.sub(r'^.*原型设计/', '', s) for s in srcs if '/原型设计/' in s})
    prompt = (t.get('prompt') or a['prompt'] or '').strip()
    NOISE = {'output', 'url', 'video_url', 'image_url', 'audio_url', 'data', 'result', 'src', 'href', 'poster', 'video', 'image', 'cover'}
    labels = [l for l in a['labels'] if l and l.lower() not in NOISE and l != prompt[:120] and not l.startswith(('const ', 'import ', '{'))][:4]
    out.append({
        'id': hashlib.sha1(a['path'].encode()).hexdigest()[:10], 'url': 'https://assets.presslogic.com/' + a['path'], 'type': a['type'], 'ext': a['ext'], 'date': date,
        'projects': sorted(a['projects']), 'labels': labels, 'prompt': prompt[:2400], 'model': t.get('model', ''), 'mode': t.get('mode', ''),
        'ratio': t.get('ratio', ''), 'res': t.get('res', ''), 'dur': t.get('dur'), 'cost': t.get('cost'),
        'sources': [s for s in srcs if '/原型设计/' not in s][:4], 'used': used[:6],
    })
# 真实宽高（dims.py 量好缓存在 dims-cache.json；没量到的留空，页面归到「其他」）
DIMS_F = os.path.join(HERE, 'dims-cache.json')
dims = json.load(open(DIMS_F)) if os.path.exists(DIMS_F) else {}
for o in out:
    d = dims.get(o['url'])
    if d: o['w'], o['h'] = d
# 不公开的素材：hidden.txt 每行一个素材 id（仓库公开，只写 id，不写链接）
HIDE_F = os.path.join(HERE, 'hidden.txt')
hidden = {l.split('#')[0].strip() for l in open(HIDE_F, encoding='utf-8')} - {''} if os.path.exists(HIDE_F) else set()
out = [x for x in out if x['id'] not in hidden]
out.sort(key=lambda x: (x['date'], x['id']), reverse=True)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump({'generated': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'assets': out}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter(x['type'] for x in out)
print(f'{len(out)} 个素材 → {OUT.replace(REPO + "/", "")}  {dict(c)}')
print('有 prompt:', sum(1 for x in out if x['prompt']), ' 工程分布:', dict(collections.Counter(p for x in out for p in x['projects'])))
print('大小', round(os.path.getsize(OUT) / 1e6, 2), 'MB')
