#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成完素材就登记进素材库(不用等重新拉账号)。
用法：
  python3 scripts/material-library/add.py <url> "<prompt 或说明>" [工程名] [时长秒]
  python3 scripts/material-library/add.py --build        # 只重建清单
链接必须是 assets.presslogic.com 的 BuzzVideo 链接。登记后自动重建 assets.json。
用 AIGC 接口生成、链接已写进工程文件的素材不用登记，直接 --build 即可。"""
import sys, os, re, datetime, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, 'imports', 'added.tsv')
KIND = {'jpg': 'image', 'jpeg': 'image', 'png': 'image', 'webp': 'image', 'gif': 'image', 'mp4': 'video', 'mov': 'video', 'webm': 'video', 'mp3': 'audio', 'wav': 'audio', 'm4a': 'audio'}
a = sys.argv[1:]
if a and a[0] != '--build':
    url = a[0].split('?')[0]
    ext = url.rsplit('.', 1)[-1].lower()
    if not url.startswith('https://assets.presslogic.com/') or ext not in KIND:
        sys.exit('不是可登记的 BuzzVideo 素材链接：' + url)
    have = {l.split('\t')[0] for l in open(F, encoding='utf-8')} if os.path.exists(F) else set()
    if url in have:
        print('已登记过：', url)
    else:
        clean = lambda t: re.sub(r'\s+', ' ', t).strip()
        m = re.search(r'/(20\d\d-\d\d-\d\d)/', url)
        row = [url, KIND[ext], m.group(1) if m else datetime.date.today().isoformat(), a[3] if len(a) > 3 else '', '', clean(a[1]) if len(a) > 1 else '', clean(a[2]) if len(a) > 2 else '']
        open(F, 'a', encoding='utf-8').write('\t'.join(row) + '\n')
        print('已登记：', url)
subprocess.run([sys.executable, os.path.join(HERE, 'build.py')])
# 量新素材的真实宽高，再重建一次把 w / h 写进清单（页面按尺寸分组要用）
subprocess.run([sys.executable, os.path.join(HERE, 'dims.py')])
subprocess.run([sys.executable, os.path.join(HERE, 'build.py')])
