# 量每个素材的真实宽高，缓存到 dims-cache.json（build.py 会读它写进 assets.json 的 w / h）。已量过的跳过。
# 图片：拉 CDN 64px 缩略图读比例(只存比例用的 w,h)；视频：ffprobe 读远程文件头。用法: python3 dims.py
import json, os, io, subprocess, urllib.request, concurrent.futures as cf
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '../../src/app/prototypes/(video-library)/material-library/assets.json')
CF = os.path.join(HERE, 'dims-cache.json')
cache = json.load(open(CF)) if os.path.exists(CF) else {}
todo = [a for a in json.load(open(SRC))['assets'] if a['type'] in ('image', 'video') and a['url'] not in cache]
def measure(a):
    u = a['url']
    try:
        if a['type'] == 'image':
            t = u.replace('https://assets.presslogic.com/', 'https://assets.presslogic.com/cdn-cgi/image/width=64,quality=50,format=jpeg/') if 'assets.presslogic.com' in u else u
            im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(t, headers={'User-Agent': 'Mozilla/5.0'}), timeout=25).read()))
            return u, [im.width, im.height]
        o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation', '-of', 'json', u], capture_output=True, text=True, timeout=40).stdout
        s = json.loads(o)['streams'][0]; w, h = s['width'], s['height']
        if any(abs(int(d.get('rotation', 0))) in (90, 270) for d in s.get('side_data_list', [])): w, h = h, w
        return u, [w, h]
    except Exception:
        return u, None
print('to measure', len(todo), flush=True); n = 0
with cf.ThreadPoolExecutor(24) as ex:
    for u, d in ex.map(measure, todo):
        n += 1
        if d: cache[u] = d
        if n % 400 == 0: json.dump(cache, open(CF, 'w')); print(n, flush=True)
json.dump(cache, open(CF, 'w')); print('measured', len(cache), 'failed', sum(1 for a in todo if a['url'] not in cache))
