"use client";

// 素材库：三大类——图片、视频(BuzzVideo 生成的单条素材，带 assets.presslogic.com 链接)、成片(Claude 剪辑过的宣传片/成片，原视频库)。
// 顺序：视频 / 图片 / 成片 / 音频(默认开视频)。地址带 ?tab=image|video|films|audio。
// 做页面、教程、视频前先来这里找能复用的素材，没有再生成(省 token 和积分)。页面直接用 BuzzVideo 链接渲染，不走 Vercel Blob。
// 清单由 scripts/material-library/build.py 扫桌面各工程 + 原型仓库生成，并按任务 ID 反查 prompt / 模型 / 参数。
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AudioLines, Check, Clapperboard, ChevronLeft, ChevronRight, Copy, Download, ExternalLink, Film, ImageIcon, Play, Search, X } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import data from "./assets.json";
import FilmLibrary, { FILM_COUNT } from "../video-library/Library";

type Asset = {
  id: string; url: string; type: "image" | "video" | "audio"; ext: string; date: string;
  projects: string[]; labels: string[]; prompt: string; model: string; mode: string;
  ratio: string; res: string; dur: number | null; cost: number | null; sources: string[]; used: string[]; w?: number; h?: number;
};
const ALL = (data as unknown as { generated: string; assets: Asset[] }).assets;
const GENERATED = (data as unknown as { generated: string }).generated;

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';
type AssetType = Asset["type"];
type Tab = AssetType | "films";
const COUNT = { image: 0, video: 0, audio: 0 } as Record<AssetType, number>;
ALL.forEach((a) => { COUNT[a.type] += 1; });
/* 2026-12-02 Monica：素材库分三大类——图片 / 视频 / 宣传片·成片(Claude 剪辑过的) */
const TABS: { v: Tab; label: string; hint: string; icon: typeof Film; n: number; unit: string }[] = [
  { v: "video", label: "视频", hint: "BuzzVideo 生成的单条视频", icon: Film, n: COUNT.video, unit: "条" },
  { v: "image", label: "图片", hint: "BuzzVideo 生成的图片", icon: ImageIcon, n: COUNT.image, unit: "张" },
  { v: "films", label: "宣传片 / 成片", hint: "剪辑好的成片和历史版本", icon: Clapperboard, n: FILM_COUNT, unit: "支" },
  { v: "audio", label: "音频", hint: "配音、音效和音乐", icon: AudioLines, n: COUNT.audio, unit: "段" },
];
const isTab = (v: string | null): v is Tab => v === "image" || v === "video" || v === "films" || v === "audio";
const UNIT: Record<AssetType, string> = { image: "张图片", video: "条视频", audio: "段音频" };

/** 图片缩略图走 CDN 缩放(原图常有 5MB+)。 */
const thumb = (u: string, w = 640) => u.replace("https://assets.presslogic.com/", `https://assets.presslogic.com/cdn-cgi/image/width=${w},quality=78,format=auto,fit=scale-down/`);
const haystack = (a: Asset) => [a.prompt, a.labels.join(" "), a.model, a.projects.join(" "), a.used.join(" "), a.sources.join(" "), a.date, a.ext].join(" ").toLowerCase();
const INDEX = ALL.map(haystack);
/** 标题：优先用读得懂的标签；标签只是 t_v06 这类键名时改用 prompt 开头。 */
const keyLike = (l: string) => !/\s/.test(l) && /^[a-z0-9_.\-/]{1,24}$/i.test(l) && !/[a-z]{4,}-[a-z]{3,}/i.test(l);
const title = (a: Asset) => {
  const lab = a.labels.find((l) => !keyLike(l));
  return lab || (a.prompt ? a.prompt.slice(0, 70) : a.labels[0] || a.url.split("/").pop() || "");
};
const short = (p: string) => p.replace(/^~\/Desktop\//, "").replace(/^src\/app\/prototypes\//, "");

function useCopy() {
  const [done, setDone] = useState<string | null>(null);
  const copy = useCallback((key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setDone(key);
      window.setTimeout(() => setDone((d) => (d === key ? null : d)), 1400);
    });
  }, []);
  return { done, copy };
}

/** 进入视口才加载的视频首帧；悬停播放。 */
function VideoThumb({ url, onRatio }: { url: string; onRatio?: (r: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setNear(true)), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={near ? `${url}#t=0.1` : undefined}
      preload="metadata"
      muted
      loop
      playsInline
      className="size-full object-cover"
      onLoadedMetadata={(e) => { const v = e.currentTarget; if (v.videoWidth && v.videoHeight) onRatio?.(v.videoWidth / v.videoHeight); }}
      onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
      onMouseLeave={(e) => e.currentTarget.pause()}
    />
  );
}

/** 素材本身的宽高比(宽/高)。清单里的 ratio 形如 16:9、9x16、1x1;没有就等加载后量 */
const parseRatio = (r: string) => {
  const m = /(\d+(?:\.\d+)?)\s*[:x×]\s*(\d+(?:\.\d+)?)/i.exec(r || "");
  return m ? Number(m[1]) / Number(m[2]) : 0;
};
const ratioOf = (a: Asset) => (a.w && a.h ? a.w / a.h : parseRatio(a.ratio));

/* 2026-12-01 Monica:「不要瀑布流，按照尺寸来分组」——每组内卡片同一比例、整齐网格。宽高由 scripts/material-library/dims.py 量好写进清单 */
const GROUPS = [
  { key: "9x16", name: "竖版 9:16", ratio: 9 / 16, min: 182, test: (r: number) => r > 0 && r < 0.62 },
  { key: "3x4", name: "竖版 3:4 · 4:5", ratio: 4 / 5, min: 225, test: (r: number) => r >= 0.62 && r < 0.9 },
  { key: "1x1", name: "方形 1:1", ratio: 1, min: 245, test: (r: number) => r >= 0.9 && r < 1.12 },
  { key: "4x3", name: "横版 4:3 · 3:2", ratio: 4 / 3, min: 300, test: (r: number) => r >= 1.12 && r < 1.6 },
  { key: "16x9", name: "横版 16:9", ratio: 16 / 9, min: 370, test: (r: number) => r >= 1.6 && r < 2 },
  { key: "wide", name: "超宽横幅", ratio: 21 / 9, min: 470, test: (r: number) => r >= 2 },
  { key: "audio", name: "音频", ratio: 2, min: 220, test: () => false },
  { key: "other", name: "尺寸未知", ratio: 1, min: 245, test: () => false },
] as const;
const groupOf = (a: Asset) => {
  if (a.type === "audio") return "audio";
  const r = ratioOf(a);
  return GROUPS.find((g) => g.test(r))?.key ?? "other";
};
const GROUP_PAGE = 36;

function Tile({ a, onOpen, ratio }: { a: Asset; onOpen: () => void; ratio: number }) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      onClick={onOpen}
      className="group relative block w-full overflow-hidden rounded-xl bg-[#F7F7F7] text-left outline-none transition-shadow duration-150 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2"
    >
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: String(ratio) }}>
        {broken ? (
          <div className="flex size-full items-center justify-center text-[12px] text-[#9E9E9E]">链接打不开</div>
        ) : a.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(a.url)} alt={title(a)} loading="lazy" onError={() => setBroken(true)} className="size-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]" />
        ) : a.type === "video" ? (
          <VideoThumb url={a.url} />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 bg-[#FFF6F0] text-[#FF5E1A]">
            <AudioLines className="size-8" />
            <span className="px-3 text-center text-[12px] font-medium text-[#6F6C6C]">{a.model || a.ext.toUpperCase()}</span>
          </div>
        )}
        <span className="absolute left-2 top-2 inline-flex h-6 items-center gap-1 rounded-full bg-[#250B03]/75 px-2 text-[11px] font-semibold text-white">
          {a.type === "image" ? <ImageIcon className="size-3" /> : a.type === "video" ? <Play className="size-3 fill-current" /> : <AudioLines className="size-3" />}
          {a.type === "video" && a.dur ? `${a.dur}s` : a.ext.toUpperCase()}
        </span>
      </div>
      <div className="px-2.5 pb-2.5 pt-2">
        <div className="truncate text-[13px] font-semibold text-[#250B03]">{title(a)}</div>
        <div className="mt-0.5 truncate text-[11px] text-[#6F6C6C]">
          {[a.model, a.projects[0], a.date.slice(5)].filter(Boolean).join(" · ")}
        </div>
      </div>
    </button>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-1.5 text-[13px]">
      <dt className="w-16 shrink-0 text-[#6F6C6C]">{k}</dt>
      <dd className="min-w-0 flex-1 text-[#250B03]">{children}</dd>
    </div>
  );
}

function Detail({ a, onClose, onStep, pos }: { a: Asset; onClose: () => void; onStep: (d: number) => void; pos: string }) {
  const { done, copy } = useCopy();
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, onStep]);
  // 全屏时锁住底下页面的滚动
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  // 左右滑动切换：手机 / 平板用手指滑，电脑用触控板双指横滑。视频进度条那一条(底部)不算，免得拖进度时翻页
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let acc = 0, last = 0, sx = 0, sy = 0, ok = false;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = Date.now();
      if (now - last < 500) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 70) { onStep(acc > 0 ? 1 : -1); acc = 0; last = now; }
    };
    const start = (e: TouchEvent) => {
      const t = e.touches[0], r = el.getBoundingClientRect();
      sx = t.clientX; sy = t.clientY; ok = t.clientY < r.bottom - 90;
    };
    const end = (e: TouchEvent) => {
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (ok && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) onStep(dx < 0 ? 1 : -1);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchend", end, { passive: true });
    return () => { el.removeEventListener("wheel", wheel); el.removeEventListener("touchstart", start); el.removeEventListener("touchend", end); };
  }, [onStep]);
  // 下载：素材域名允许跨域，取回来存成文件；取不到就退回新标签打开
  const [dl, setDl] = useState<"" | "ing" | "done">("");
  const download = async () => {
    if (dl === "ing") return;
    setDl("ing");
    try {
      const blob = await (await fetch(a.url)).blob();
      const href = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = href;
      link.download = a.url.split("/").pop() || `${a.id}.${a.ext}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 4000);
      setDl("done");
      window.setTimeout(() => setDl(""), 1600);
    } catch {
      setDl("");
      window.open(a.url, "_blank", "noreferrer");
    }
  };
  const btn = "inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E8E8E8] bg-white px-3 text-[14px] font-medium text-[#250B03] transition-colors duration-150 hover:bg-[#F5F5F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]";
  return (
    <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="素材详情">
      <aside className="flex h-full w-full flex-col md:flex-row">
        {/* 2026-12-02 Monica：素材两边是半透明背景(透出底下的列表)，不要实心黑；点空白处关闭 */}
        <div ref={stage} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} className="relative flex min-h-[45vh] min-w-0 flex-1 items-center justify-center bg-[#250B03]/55 p-4 backdrop-blur-[2px] md:min-h-0 md:p-8">
          {a.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={a.id} src={thumb(a.url, 2400)} alt={title(a)} className="max-h-full max-w-full rounded-lg object-contain shadow-[0_12px_40px_rgb(0_0_0/0.35)]" />
          ) : a.type === "video" ? (
            <video key={a.id} src={a.url} controls autoPlay playsInline className="max-h-full max-w-full rounded-lg shadow-[0_12px_40px_rgb(0_0_0/0.35)]" />
          ) : (
            <div className="flex w-full max-w-md flex-col items-center gap-5 text-white">
              <AudioLines className="size-12 text-[#FF734D]" />
              <audio key={a.id} src={a.url} controls autoPlay className="w-full" />
            </div>
          )}
          <button aria-label="上一个" onClick={() => onStep(-1)} className="absolute left-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#250B03]/60 text-white transition-colors hover:bg-[#250B03]/80"><ChevronLeft className="size-5" /></button>
          <button aria-label="下一个" onClick={() => onStep(1)} className="absolute right-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#250B03]/60 text-white transition-colors hover:bg-[#250B03]/80"><ChevronRight className="size-5" /></button>
        </div>
        <div className="flex w-full shrink-0 flex-col overflow-y-auto bg-white md:w-[380px]">
          <div className="flex items-start justify-between gap-3 border-b border-[#E8E8E8] px-5 py-4">
            <div className="min-w-0">
              <h2 className="truncate text-[16px] font-semibold text-[#250B03]">{title(a)}</h2>
              <p className="mt-0.5 text-[12px] text-[#6F6C6C]">{pos}　左右滑动或 ←/→ 切换，Esc 关闭</p>
            </div>
            <button aria-label="关闭" onClick={onClose} className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#6F6C6C] transition-colors hover:bg-[#F5F5F5]"><X className="size-4" /></button>
          </div>
          <div className="flex flex-wrap gap-2 px-5 pt-4">
            <button className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#250B03] px-3 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#3a1a10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 disabled:opacity-60" onClick={download} disabled={dl === "ing"}>
              {dl === "done" ? <Check className="size-4" /> : <Download className="size-4" />}{dl === "ing" ? "下载中…" : dl === "done" ? "已下载" : "下载"}
            </button>
            <button className={btn} onClick={() => copy("url", a.url)}>
              {done === "url" ? <Check className="size-4 text-[#10A239]" /> : <Copy className="size-4" />}{done === "url" ? "已复制" : "复制链接"}
            </button>
            {a.prompt && (
              <button className={btn} onClick={() => copy("prompt", a.prompt)}>
                {done === "prompt" ? <Check className="size-4 text-[#10A239]" /> : <Copy className="size-4" />}{done === "prompt" ? "已复制" : "复制 prompt"}
              </button>
            )}
            <a className={btn} href={a.url} target="_blank" rel="noreferrer"><ExternalLink className="size-4" />原文件</a>
          </div>
          <div className="px-5 py-4">
            {a.prompt ? (
              <>
                <div className="text-[12px] font-semibold text-[#6F6C6C]">Prompt</div>
                <p className="mt-1.5 whitespace-pre-wrap rounded-xl bg-[#F7F7F7] p-3 text-[13px] leading-relaxed text-[#250B03]" lang="en">{a.prompt}</p>
              </>
            ) : (
              <p className="rounded-xl bg-[#F7F7F7] p-3 text-[13px] leading-relaxed text-[#6F6C6C]">这个素材没有查到 prompt(不是用 dev 接口生成的，或是上传的文件)。下面的来源文件里通常能找到它的用途。</p>
            )}
            <dl className="mt-4 divide-y divide-[#E8E8E8]">
              {a.model && <Row k="模型">{a.model}{a.mode && a.mode !== "standard" ? ` · ${a.mode}` : ""}</Row>}
              {(a.ratio || a.res || a.dur) && <Row k="参数">{[a.ratio, a.res, a.dur ? `${a.dur} 秒` : ""].filter(Boolean).join(" · ")}</Row>}
              <Row k="日期">{a.date || "未知"}</Row>
              <Row k="工程">{a.projects.join("、")}</Row>
              {a.labels.length > 0 && <Row k="标签">{a.labels.join(" / ")}</Row>}
              {a.used.length > 0 && (
                <Row k="已用在"><ul className="space-y-1">{a.used.map((u) => <li key={u} className="break-all font-mono text-[12px] text-[#6F6C6C]">{short(u)}</li>)}</ul></Row>
              )}
              {a.sources.length > 0 && (
                <Row k="来源"><ul className="space-y-1">{a.sources.map((u) => (
                  <li key={u}><button onClick={() => copy(u, u)} title="点击复制本机路径" className="break-all text-left font-mono text-[12px] text-[#6F6C6C] hover:text-[#250B03]">{done === u ? "已复制路径" : short(u)}</button></li>
                ))}</ul></Row>
              )}
              <Row k="链接"><span className="break-all font-mono text-[12px] text-[#6F6C6C]">{a.url}</span></Row>
            </dl>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function MaterialLibraryPage() {
  return <Suspense><MaterialLibrary /></Suspense>;
}

function MaterialLibrary() {
  const param = useSearchParams().get("tab");
  const tab: Tab = isTab(param) ? param : "video";
  const setTab = (t: Tab) => { window.history.replaceState(null, "", `?tab=${t}`); window.scrollTo({ top: 0 }); };
  return (
    <div className="min-h-screen bg-white text-[#250B03]" style={{ fontFamily: FONT }}>
      <header className="px-4 pb-5 pt-10">
        <h1 className="text-[28px] font-bold tracking-tight">素材库</h1>
        <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-[#6F6C6C]">
          图片和视频是用 BuzzVideo 生成的单个素材，带 BuzzVideo 链接，可以直接放进页面或视频里用；宣传片 / 成片是剪辑好的完整片子，带历史版本和各种格式。
          <span className="text-[#250B03]">做页面、教程、视频前先在这里搜，找不到再生成。</span>
        </p>
        <div className="mt-6 flex flex-wrap items-stretch gap-3" role="tablist" aria-label="素材大类">
          {TABS.map((t) => {
            const on = tab === t.v;
            return (
              <button key={t.v} role="tab" aria-selected={on} onClick={() => setTab(t.v)}
                className={`flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border px-4 py-3 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 sm:flex-none ${on ? "border-[#250B03] bg-[#250B03] text-white" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F7F7F7]"}`}>
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${on ? "bg-white/12 text-[#FFB48A]" : "bg-[#FFF6F0] text-[#FF5E1A]"}`}><t.icon className="size-5" /></span>
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span className="text-[16px] font-bold">{t.label}</span>
                    <span className={`text-[12px] tabular-nums ${on ? "text-white/70" : "text-[#6F6C6C]"}`}>{t.n.toLocaleString()} {t.unit}</span>
                  </span>
                  <span className={`mt-0.5 block text-[12px] ${on ? "text-white/70" : "text-[#6F6C6C]"}`}>{t.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </header>
      {tab === "films" ? <FilmLibrary embedded /> : <AssetBrowser key={tab} type={tab} />}
    </div>
  );
}

function AssetBrowser({ type }: { type: AssetType }) {
  const [q, setQ] = useState("");
  const [project, setProject] = useState("all");
  const [model, setModel] = useState("all");
  const [sort, setSort] = useState<"new" | "old">("new");
  const [size, setSize] = useState<string>("all");
  const [moreState, setMoreState] = useState<{ key: string; n: number }>({ key: "", n: GROUP_PAGE * 2 });
  const sentinel = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const projects = useMemo(() => {
    const c = new Map<string, number>();
    ALL.forEach((a) => a.type === type && a.projects.forEach((p) => c.set(p, (c.get(p) ?? 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [type]);
  const models = useMemo(() => {
    const c = new Map<string, number>();
    ALL.forEach((a) => a.type === type && a.model && c.set(a.model, (c.get(a.model) ?? 0) + 1));
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [type]);

  const shown = useMemo(() => {
    const kws = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const r = ALL.filter((a, i) =>
      a.type === type &&
      (project === "all" || a.projects.includes(project)) &&
      (model === "all" || a.model === model) &&
      kws.every((k) => INDEX[i].includes(k)));
    return sort === "new" ? r : [...r].reverse();
  }, [q, type, project, model, sort]);

  // 2026-12-02 Monica：不要「再显示 N 个」按钮，往下滚自动加载。limit = 已渲染的总数(按尺寸组的顺序往下排)；
  // 筛选条件一变就回到默认(用 key 对比，不在 effect 里 setState)
  const filterKey = [q, type, project, model, sort, size].join("|");
  const limit = moreState.key === filterKey ? moreState.n : GROUP_PAGE * 2;
  const grouped = useMemo(() => {
    const m = new Map<string, Asset[]>();
    shown.forEach((a) => { const k = groupOf(a); (m.get(k) ?? m.set(k, []).get(k)!).push(a); });
    return GROUPS.map((g) => ({ ...g, items: m.get(g.key) ?? [] })).filter((g) => g.items.length);
  }, [shown]);

  // 按组顺序分配 limit：前一组显示完才轮到下一组
  const { visible, total } = useMemo(() => {
    const gs = grouped.filter((g) => size === "all" || g.key === size);
    let left = limit;
    const out = [] as ((typeof gs)[number] & { show: number })[];
    for (const g of gs) {
      if (left <= 0) break;
      const show = Math.min(left, g.items.length);
      out.push({ ...g, show });
      left -= show;
    }
    return { visible: out, total: gs.reduce((n, g) => n + g.items.length, 0) };
  }, [grouped, size, limit]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) setMoreState({ key: filterKey, n: limit + GROUP_PAGE * 2 });
    }, { rootMargin: "900px" });
    io.observe(el);
    return () => io.disconnect();
  }, [filterKey, limit, total]);

  const openIdx = openId ? shown.findIndex((a) => a.id === openId) : -1;
  const step = useCallback((d: number) => {
    setOpenId((cur) => {
      const i = shown.findIndex((a) => a.id === cur);
      if (i < 0) return cur;
      return shown[(i + d + shown.length) % shown.length].id;
    });
  }, [shown]);
  const close = useCallback(() => setOpenId(null), []);
  const filtered = q || project !== "all" || model !== "all";

  return (
    <>
      <div className="sticky top-0 z-20 border-y border-[#E8E8E8] bg-white/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
          <label className="relative flex min-w-[260px] flex-1 items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-[#9E9E9E]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜 prompt、模型、页面或文件名，比如 serum bathroom、seedance、blog"
              className="h-8 w-full rounded-md border border-[#E8E8E8] bg-white pl-9 pr-8 text-[12px] text-[#250B03] outline-none transition-colors placeholder:text-[#6F6C6C] hover:border-[#C9C9C9] focus-visible:border-[#FF5E1A] focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/12"
            />
            {q && <button aria-label="清空搜索" onClick={() => setQ("")} className="absolute right-2 rounded-full p-0.5 text-[#6F6C6C] hover:bg-[#F5F5F5]"><X className="size-3.5" /></button>}
          </label>
          <div className="w-[160px]"><DropdownSelect size="sm" label="工程" value={project} onChange={setProject}
            options={[{ value: "all", label: "全部工程" }, ...projects.map(([p, n]) => ({ value: p, label: `${p}（${n}）` }))]} /></div>
          <div className="w-[200px]"><DropdownSelect size="sm" label="模型" value={model} onChange={setModel}
            options={[{ value: "all", label: "全部模型" }, ...models.map(([m, n]) => ({ value: m, label: `${m}（${n}）` }))]} /></div>
          <div className="w-[116px]"><DropdownSelect size="sm" label="排序" value={sort} onChange={setSort}
            options={[{ value: "new", label: "最新在前" }, { value: "old", label: "最早在前" }]} /></div>
        </div>
      </div>

      <main className="px-4 pb-20 pt-4">
        <div className="mb-3 flex items-center gap-3 text-[12px] text-[#6F6C6C]">
          <span>{filtered ? `找到 ${shown.length.toLocaleString()} ${UNIT[type]}` : `共 ${COUNT[type].toLocaleString()} ${UNIT[type]}`}，清单更新于 {GENERATED}</span>
          {filtered && (
            <button onClick={() => { setQ(""); setProject("all"); setModel("all"); }} className="font-medium text-[#FF5E1A] hover:underline">清除筛选</button>
          )}
        </div>
        {shown.length === 0 ? (
          <div className="mx-auto max-w-md py-20 text-center">
            <Film className="mx-auto size-8 text-[#9E9E9E]" />
            <p className="mt-3 text-[14px] font-semibold">没有找到能用的素材</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#6F6C6C]">
              换个英文关键词试试(prompt 都是英文)，或放宽筛选。确实没有再去生成；生成后把链接留在工程文件里，重跑
              <code className="mx-1 rounded bg-[#F7F7F7] px-1 py-0.5 font-mono text-[12px]">scripts/material-library/build.py</code>
              就会收进来。
            </p>
          </div>
        ) : (
          <>
            {type !== "audio" && <div className="mb-5 flex flex-wrap gap-1.5">
              {[{ key: "all", name: "全部尺寸", n: shown.length }, ...grouped.map((g) => ({ key: g.key as string, name: g.name as string, n: g.items.length }))].map((c) => (
                <button key={c.key} onClick={() => setSize(c.key)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] transition-colors duration-150 ${size === c.key ? "border-[#250B03] bg-[#250B03] font-semibold text-white" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F7F7F7]"}`}>
                  {c.name}<span className={size === c.key ? "text-white/70" : "text-[#9E9E9E]"}>{c.n.toLocaleString()}</span>
                </button>
              ))}
            </div>}
            {visible.map((g) => (
              <section key={g.key} className="mb-10">
                <div className={`mb-3 items-baseline gap-2 ${type === "audio" ? "hidden" : "flex"}`}>
                  <h2 className="text-[16px] font-bold">{g.name}</h2>
                  <span className="text-[12px] text-[#6F6C6C]">{g.items.length.toLocaleString()} 个</span>
                </div>
                {/* 2026-12-02 Monica：所有类型、所有尺寸组都是一行 10 个(窗口窄时才减少) */}
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10">
                  {g.items.slice(0, g.show).map((a) => <Tile key={a.id} a={a} ratio={g.ratio} onOpen={() => setOpenId(a.id)} />)}
                </div>
              </section>
            ))}
            {limit < total ? (
              <div ref={sentinel} className="py-6 text-center text-[12px] text-[#6F6C6C]">正在加载更多…（已显示 {limit.toLocaleString()} / {total.toLocaleString()}）</div>
            ) : (
              <div className="py-6 text-center text-[12px] text-[#9E9E9E]">已经到底了，共 {total.toLocaleString()} 个</div>
            )}
          </>
        )}
      </main>

      {openIdx >= 0 && <Detail a={shown[openIdx]} onClose={close} onStep={step} pos={`第 ${openIdx + 1} / ${shown.length} 个`} />}
    </>
  );
}
