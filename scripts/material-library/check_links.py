# 核对导入文件里的链接是否都打得开(HEAD)。用法：python3 check_links.py imports/mcp-uat.tsv
import sys, urllib.request, concurrent.futures as cf
urls = [l.split('\t')[0].strip() for l in open(sys.argv[1], encoding='utf-8') if l.startswith('http')]
def head(u):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'}), timeout=30)
        return u, r.status
    except urllib.error.HTTPError as e: return u, e.code
    except Exception as e: return u, str(e)[:40]
bad = []
with cf.ThreadPoolExecutor(16) as ex:
    for u, s in ex.map(head, urls):
        if s != 200: bad.append((s, u))
print(len(urls), '个链接，打不开', len(bad))
for s, u in bad[:40]: print(' ', s, u)
