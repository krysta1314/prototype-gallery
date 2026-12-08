"use client";

/* HappyWan 作品集页(对应线上 buzzvideo.ai/gallery/seedance-2-5 的 HappyWan 版)。
   SEO / GEO(2026-12-08):标题和描述在 layout.tsx;这里输出结构化数据(作品列表、问答、面包屑),
   墙下面有参数速览和问答两段正文。作品墙不放在 Suspense 里,保证首屏 HTML 里就有全部内容。
   首页大屏区的「View all HappyWan videos」和竖屏卡片点进来;?v=<key> 直接打开那一条。 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronLeft, ChevronRight, Copy, ExternalLink, Link2, MessageSquare, Plus, Sparkles, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header/site-header";
import { MODEL_GEO } from "../../../(v1.13)/site/models/geo-extra";
import { SHOWCASE } from "../../mcp/content";
import { PROMPTS, PROMPT_REFS } from "./prompts";
import { HAPPYWAN_CLIPS, HAPPYWAN_TRY_HREF, WallTile, toColumns, type HappyWanClip } from "../HappyWanShowcase";

/* 艺术字标用的胖圆字(Monica 12-08 选的 4 号方案:胖圆字 + 笑脸弧线) */
const chunkyFont = localFont({ src: "../../../../fonts/google/luckiest-guy-400.woff2", weight: "400", display: "swap" });

const GALLERY_PATH = "/prototypes/homepage-happywan/gallery";

/* 作品详情(2026-12-08 Monica:照线上作品详情页的样子做):
   顶上一条深色栏放「Previous  5 / 30  Next」和关闭;下面整屏浅灰面板,左上标题,右上「新标签打开 / 复制链接 / Try it now」,
   中间是视频,右边一张白色 Prompt 卡。手机上 Prompt 卡排到视频下面。 */
/* 宣传片成片是 6 个镜头剪出来的:把 6 条镜头 prompt 按出场顺序列出来,用户照着能复刻 */
const FILM_SHOTS = ["p1-bathtub", "p2-gnomes", "p3-sushi", "p4-cat-mecha", "p5-werewolf", "p6-opera"];
const FILM_PROMPT = `This film is cut from six HappyWan shots. Generate each shot with its prompt below, then edit them together.\n\n${FILM_SHOTS.map((k, i) => `Shot ${i + 1}:\n${PROMPTS[k]}`).join("\n\n")}`;
const promptOf = (item: HappyWanClip) => (item.key === "promo" ? FILM_PROMPT : PROMPTS[item.key] ?? SHOWCASE.find((x) => x.vid === item.src)?.prompt ?? null);

function Player({ item, onClose, onGo, notify }: { item: HappyWanClip; onClose: () => void; onGo: (item: HappyWanClip) => void; notify: (msg: string) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const index = HAPPYWAN_CLIPS.indexOf(item);
  const total = HAPPYWAN_CLIPS.length;
  const prev = HAPPYWAN_CLIPS[(index - 1 + total) % total];
  const next = HAPPYWAN_CLIPS[(index + 1) % total];
  const prompt = promptOf(item);
  const refs = PROMPT_REFS[item.key] ?? [];

  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onGo(prev);
      else if (e.key === "ArrowRight") onGo(next);
    };
    window.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [onClose, onGo, prev, next]);

  const copyLink = async () => {
    const url = `${window.location.origin}${GALLERY_PATH}?v=${item.key}`;
    try { await navigator.clipboard.writeText(url); notify("Link copied"); } catch { notify("Couldn't copy the link"); }
  };

  const copyPrompt = async () => {
    if (!prompt) return;
    try { await navigator.clipboard.writeText(prompt); notify("Prompt copied"); } catch { notify("Couldn't copy the prompt"); }
  };

  const navBtn = "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white";
  const iconBtn = "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#250B03] outline-none transition hover:bg-[#fff3ed] focus-visible:ring-2 focus-visible:ring-[#FF5E1A]";

  return (
    <div role="dialog" aria-modal="true" aria-label={item.title} className="fixed inset-0 z-[60] flex flex-col bg-black/60 backdrop-blur-md">
      <div className="relative flex h-10 shrink-0 items-center justify-center gap-2" onClick={onClose}>
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => onGo(prev)} className={navBtn}><ChevronLeft className="size-3.5" /> Previous</button>
          <span aria-live="polite" className="min-w-[56px] text-center text-[13px] tabular-nums text-white/70">{index + 1} / {total}</span>
          <button type="button" onClick={() => onGo(next)} className={navBtn}>Next <ChevronRight className="size-3.5" /></button>
        </div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close video" className="absolute right-3 top-1 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/20 text-white outline-none transition hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-white">
          <X className="size-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[#f2f2f2] p-4 text-[#250B03] lg:flex-row lg:overflow-hidden">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
            <h2 className="min-w-0 text-[17px] font-semibold leading-tight">{item.title}</h2>
            <div className="flex items-center gap-2">
              <a href={item.src} target="_blank" rel="noopener noreferrer" aria-label="Open video in a new tab" className={iconBtn}><ExternalLink className="size-4" /></a>
              <button type="button" onClick={copyLink} aria-label="Copy link" className={iconBtn}><Link2 className="size-4" /></button>
              <Link href={HAPPYWAN_TRY_HREF} className="inline-flex h-9 items-center rounded-full bg-gradient-to-br from-[#FFA73C] to-[#FF5255] px-4 text-[14px] font-semibold text-white outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2">Try it now</Link>
            </div>
          </div>
          <div className="mt-3 flex min-h-[240px] flex-1 items-center justify-center lg:min-h-0">
            <video key={item.key} autoPlay controls playsInline loop poster={item.poster} src={item.src} className="max-h-full max-w-full bg-black lg:max-h-[calc(100vh-130px)]" />
          </div>
        </div>

        <aside className="shrink-0 rounded-2xl bg-white p-4 lg:w-[320px] lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-[14px] font-semibold"><MessageSquare className="size-4" /> {prompt ? "Prompt" : "About this video"}</h3>
            {prompt && (
              <button type="button" onClick={copyPrompt} className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-[#250B03] outline-none transition hover:bg-[#f5f5f5] focus-visible:ring-2 focus-visible:ring-[#FF5E1A]">
                <Copy className="size-3.5" /> Copy
              </button>
            )}
          </div>
          {refs.length > 0 && (
            <div className="mt-3">
              <p className="text-[12px] text-[#6F6C6C]">{refs.length === 1 ? "Reference image" : `Reference images, in order (image 1 to ${refs.length})`}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {refs.map((src, i) => (
                  <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open reference image ${i + 1}`} className="block size-14 overflow-hidden rounded-lg bg-[#f5f5f5] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]">
                    <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
          <p className="mt-3 whitespace-pre-line rounded-xl bg-[#f5f5f5] p-3 text-[13px] leading-relaxed text-[#4d3f39]">{prompt ?? item.note}</p>
        </aside>
      </div>
    </div>
  );
}

const SITE = "https://buzzvideo.ai";
const PAGE_URL = `${SITE}/gallery/happywan`;
const MODEL_HREF = "/prototypes/site/models/happywan";

/* 各片时长(秒),ffprobe 量的;结构化数据的 duration 用 */
const SECONDS: Record<string, number> = {
  "u1-heiress": 25, "h3-ktv": 20, "u2-fooh": 20, "e6-anime": 15, "e1-wolf": 25, "h4-recouple": 17, "f4-subway": 15, "e4-tokyo": 12, "u3-nye": 30,
  "h1-gummy": 10, "f1-one-take": 45, "e5-janitor": 16, "f5-diner": 20, "e2-podcast": 24, "h5-stag": 12, "f2-doors": 20, "e3-volta": 19, "s3-beach": 10,
  "blue-river": 15, meridew: 17, promo: 20, "p1-bathtub": 5, "p2-gnomes": 5, "p3-sushi": 5, "p4-cat-mecha": 5, "p5-werewolf": 5, "p6-opera": 5,
  "m-drama": 15, "m-ugc": 10, "m-avatar": 11, "m-shorts": 6,
};

/* 参数速览:数字和 v1.13 模型页 model-facts.ts 的 happywan 一致 */
const FACTS: { k: string; v: string }[] = [
  { k: "Length", v: "2 to 45 seconds in one generation" },
  { k: "Resolution", v: "480p, 720p or 1080p" },
  { k: "References", v: "Up to 70: 50 images, 10 videos, 10 audio clips" },
  { k: "Sound", v: "Native audio, generated with the video" },
  { k: "Editing", v: "Change a time range or an area, keep the rest" },
];

/* 问答:前三条是这页自己的(讲作品),后面接模型页那几条真实搜索问题 */
const FAQ: { q: string; a: string }[] = [
  { q: "What kinds of videos can HappyWan make?", a: "The examples on this page cover short dramas with dialogue, one-take action scenes, cel-shaded anime, fashion films, product and UGC-style ads, vlogs and surreal VFX shots, in both 16:9 and 9:16." },
  { q: "How long can a HappyWan video be?", a: "HappyWan makes videos of 2 to 45 seconds in one generation, at 480p, 720p or 1080p, with native audio. The longest example on this page, Backstage, is a single 45-second Steadicam take." },
  { q: "How do I make a video like these?", a: "Open the video generator on BuzzVideo, choose HappyWan, then describe the scene in text or add up to 70 references. You can edit a time range or an area of the result without starting over." },
  ...(MODEL_GEO.happywan?.faq ?? []),
];

const abs = (path: string) => (path.startsWith("http") ? path : `${SITE}${path}`);
const uploadDate = (src: string) => src.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? "2026-12-07";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": PAGE_URL,
      url: PAGE_URL,
      name: "HappyWan video examples",
      description: "AI video examples made for HappyWan on BuzzVideo: short dramas, action takes, anime, fashion films and ads of up to 45 seconds with native audio.",
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: "BuzzVideo", url: SITE },
      about: { "@type": "SoftwareApplication", name: "HappyWan", applicationCategory: "MultimediaApplication", operatingSystem: "Web", creator: { "@type": "Organization", name: "Alibaba" } },
      mainEntity: { "@id": `${PAGE_URL}#videos` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "BuzzVideo", item: SITE },
        { "@type": "ListItem", position: 2, name: "HappyWan", item: `${SITE}/happywan` },
        { "@type": "ListItem", position: 3, name: "Video examples", item: PAGE_URL },
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${PAGE_URL}#videos`,
      name: "HappyWan video examples",
      numberOfItems: HAPPYWAN_CLIPS.length,
      itemListElement: HAPPYWAN_CLIPS.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "VideoObject",
          name: `${c.title}: HappyWan AI video example`,
          description: c.note,
          thumbnailUrl: abs(c.poster),
          contentUrl: c.src,
          url: `${PAGE_URL}?v=${c.key}`,
          uploadDate: uploadDate(c.src),
          ...(SECONDS[c.key] ? { duration: `PT${SECONDS[c.key]}S` } : {}),
        },
      })),
    },
    { "@type": "FAQPage", mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};

/* ?v=<key> 打开播放器。只有这一小块读地址栏参数,单独包在 Suspense 里 */
function QueryPlayer({ notify }: { notify: (msg: string) => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const open = HAPPYWAN_CLIPS.find((c) => c.key === params.get("v")) ?? null;
  const onClose = useCallback(() => router.replace(GALLERY_PATH, { scroll: false }), [router]);
  const onGo = useCallback((item: HappyWanClip) => router.replace(`${GALLERY_PATH}?v=${item.key}`, { scroll: false }), [router]);
  if (!open) return null;
  return <Player item={open} onClose={onClose} onGo={onGo} notify={notify} />;
}

function Gallery() {
  const router = useRouter();
  const [toast, setToast] = useState("");
  const setOpen = (item: HappyWanClip) => router.replace(`${GALLERY_PATH}?v=${item.key}`, { scroll: false });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const columns = toColumns(HAPPYWAN_CLIPS, 4);

  return (
    <div className="min-h-screen bg-[#fff8f3] text-[#250B03]">
      <SiteHeader solid notify={setToast} />

      <header className="mx-auto flex max-w-[860px] flex-col items-center px-5 pb-8 pt-24 text-center sm:pt-28">
        {/* 艺术字标:胖圆字 HAPPY / WAN + 笑脸弧线。橙色字、白色描边、深棕硬投影,整体微微歪一点 */}
        <div aria-label="HappyWan" role="img" className={`${chunkyFont.className} -rotate-3 select-none text-[72px] uppercase leading-[0.9] text-[#FF7A2E] [-webkit-text-stroke:10px_#fff] [paint-order:stroke_fill] [text-shadow:0_8px_0_#250B03] sm:text-[104px] sm:[-webkit-text-stroke:12px_#fff] sm:[text-shadow:0_10px_0_#250B03]`}>
          <div>Happy</div>
          <div>Wan</div>
          <svg viewBox="0 0 300 64" aria-hidden className="mx-auto mt-1 block w-[200px] overflow-visible sm:mt-1 sm:w-[280px]">
            <path d="M20 14 Q150 80 280 14" fill="none" stroke="#250B03" strokeWidth="22" strokeLinecap="round" transform="translate(0 7)" />
            <path d="M20 14 Q150 80 280 14" fill="none" stroke="#fff" strokeWidth="22" strokeLinecap="round" />
            <path d="M20 14 Q150 80 280 14" fill="none" stroke="#FF7A2E" strokeWidth="10" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="mt-5 text-balance text-[18px] font-semibold leading-snug tracking-[-0.01em] sm:text-[22px]">HappyWan: 45-second AI videos with sound in one generation</h1>
        <p className="mt-2 max-w-[520px] text-[14px] leading-relaxed text-[#6F6C6C]">Alibaba&apos;s newest video model is on BuzzVideo. Make videos of up to 45 seconds from text and up to 70 references, then edit any moment without starting over.</p>
        <Link href={HAPPYWAN_TRY_HREF} className="mt-5 inline-flex h-12 items-center gap-2 rounded-[16px] bg-gradient-to-b from-[#ff5255] to-[#ffa73c] px-6 pb-0.5 text-[15px] font-bold text-white shadow-[0_4px_0_#b65a42] outline-none transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 active:translate-y-px active:shadow-none">
          <Sparkles className="size-4" /> Start creating with HappyWan
        </Link>
      </header>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <main className="mx-auto max-w-[1600px] px-3 pb-24 sm:px-5 lg:px-6">
        <h2 className="sr-only">HappyWan video examples</h2>
        <div className="grid grid-cols-2 items-start gap-3 lg:grid-cols-4">
          {columns.map((col, i) => (
            <div key={i} className={`flex-col gap-3 ${i > 1 ? "hidden lg:flex" : "flex"}`}>
              {col.map((item) => <WallTile key={item.key} item={item} onOpen={setOpen} showCaption />)}
            </div>
          ))}
          {/* 手机上只有两列:把后两列的内容接到前两列下面 */}
          {columns.slice(2).map((col, i) => (
            <div key={`m${i}`} className="flex flex-col gap-3 lg:hidden">
              {col.map((item) => <WallTile key={item.key} item={item} onOpen={setOpen} showCaption />)}
            </div>
          ))}
        </div>

        {/* 参数速览 + 问答:给搜索引擎和 AI 摘要读的正文,数字和模型页一致 */}
        <div className="mx-auto mt-20 grid max-w-[1100px] gap-x-16 gap-y-14 px-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <section aria-labelledby="hw-facts">
            <h2 id="hw-facts" className="text-[22px] font-bold leading-tight tracking-[-0.02em] sm:text-[26px]">What HappyWan can do</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#6F6C6C]">HappyWan is Alibaba&apos;s AI video model, made by its combined HappyHorse and Wan teams. On BuzzVideo it runs in the video generator on the same credits as every other model.</p>
            <dl className="mt-6 divide-y divide-[#250B03]/10 border-y border-[#250B03]/10">
              {FACTS.map(({ k, v }) => (
                <div key={k} className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 py-3.5 text-[15px]">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="text-[#4d3f39]">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={MODEL_HREF} className="mt-5 inline-flex items-center gap-1 text-[15px] font-semibold text-[#c2410c] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#FF5E1A]">
              Read the full HappyWan guide <ArrowUpRight className="size-4" />
            </Link>
          </section>

          <section aria-labelledby="hw-faq">
            <h2 id="hw-faq" className="text-[22px] font-bold leading-tight tracking-[-0.02em] sm:text-[26px]">HappyWan questions</h2>
            <div className="mt-4 divide-y divide-[#250B03]/10 border-y border-[#250B03]/10">
              {FAQ.map(({ q, a }, i) => (
                <details key={q} open={i === 0} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[16px] font-semibold leading-snug outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] [&::-webkit-details-marker]:hidden">
                    <h3>{q}</h3>
                    <Plus aria-hidden className="mt-0.5 size-4 shrink-0 text-[#c2410c] transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" />
                  </summary>
                  <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-[#4d3f39]">{a}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Suspense fallback={null}>
        <QueryPlayer notify={setToast} />
      </Suspense>
      {toast && <div role="status" className="fixed left-1/2 top-20 z-[70] -translate-x-1/2 rounded-xl bg-[#250B03] px-4 py-2.5 text-[14px] text-white shadow-lg">{toast}</div>}
    </div>
  );
}

export default function HappyWanGalleryPage() {
  return <Gallery />;
}
