#!/usr/bin/env python3
"""登记一批已上传到 BuzzVideo assets 的视频：python3 rec.py <起始序号> <id> <id> ...
list.txt 第 N 行对应第 N 个 id；用远端 content-length 和本地文件大小核对，对不上的不登记。
之后打印下一批要传的线上地址（python3 rec.py next <起始序号> <数量>）。"""
import sys,os,json,subprocess,datetime,concurrent.futures as cf
H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(os.path.dirname(H))
L=[l.strip() for l in open(H+"/list.txt") if l.strip()]
MP=H+"/map.json"; M=json.load(open(MP)) if os.path.exists(MP) else {}
SITE="https://prototype-gallery-bay.vercel.app"; BASE="https://assets.presslogic.com/buzzvideo/users/271472545172074496"
def nxt(start,n):
    for i in range(start,min(len(L),start+n)): print(i,SITE+L[i][len("public"):])
def size(u):
    o=subprocess.run(["curl","-sI",u],capture_output=True,text=True).stdout.lower()
    for l in o.split("\n"):
        if l.startswith("content-length:"): return int(l.split(":")[1])
    return -1
if sys.argv[1]=="next": nxt(int(sys.argv[2]),int(sys.argv[3])); sys.exit()
if sys.argv[1]=="todo": print(len(L),"total",sum(1 for p in L if p[len("public"):] in M),"done"); print([i for i,p in enumerate(L) if p[len("public"):] not in M][:40]); sys.exit()
start=int(sys.argv[1]); ids=sys.argv[2:]; day=os.environ.get("DAY",datetime.date.today().isoformat())
def one(k):
    i=start+k; p=L[i]; ext=p.rsplit(".",1)[-1].lower(); l=os.path.getsize(os.path.join(ROOT,p))
    for e in dict.fromkeys([ext,"mp4","mov","webm"]):   # 服务端按文件真实格式定扩展名，可能和本地文件名不同
        u=f"{BASE}/{day}/{ids[k]}.{e}"; r=size(u)
        if r==l: break
    return i,p,u,r,l
bad=0
with cf.ThreadPoolExecutor(10) as ex:
    for i,p,u,r,l in ex.map(one,range(len(ids))):
        if r==l: M[p[len("public"):]]=u
        else: bad+=1; print("MISMATCH",i,p,r,l)
json.dump(M,open(MP,"w"),indent=0,ensure_ascii=False,sort_keys=True)
print("ok",len(ids)-bad,"bad",bad,"| done",len(M),"/",len(L))
