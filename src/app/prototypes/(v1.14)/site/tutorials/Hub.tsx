"use client";
/* 教程中心首页(v1.14,2026-11-30 第三版：SEO / GEO 效果导向)。
   Monica:「这里出现的视频都是 YouTube 会出现的，发布成功后给链接」「这个页面要做到 SEO/GEO 效果最大化」「从用户角度去设计」,
     结构参考 openart.ai/tutorials(标题 + 搜索 + 分类标签 + 按分类分行的 YouTube 视频卡片)。
   这页 = YouTube 频道在官网上的镜像。所有视频来自 videos.ts 这一份清单：
     - 有 youtubeId:卡片用 YouTube 封面 + 时长，置顶预告片可在页面里直接播放;
     - 没有：用代码画的封面 + Coming soon(第二期的标 Written guide),不放假播放器。
   和 OpenArt 不同的地方(为了 SEO / GEO,故意):
     - 卡片点进去是站内教程页(嵌 YouTube + 分步文字 + FAQ),不直接跳走。OpenArt 的卡片全部跳 YouTube,站内没有可读内容;
     - 每个分类的 H2 用真实搜索说法(How to make AI video ads…),下面一段直接回答的话，AI 可以单独摘走;
     - 输出结构化数据:ItemList(全部教程)+ 已发布视频的 VideoObject(时长 / 发布日期 / 封面 / 章节)+ FAQPage。
       OpenArt 只有 WebPage + BreadcrumbList。
   视觉沿用上一版 Monica 认可的样子：深色底 #131416、Space Grotesk 全大写标题、品牌橙(照 higgsfield.ai/academy 实测)。
   主持人：UAT 画布定稿的 3D 卡通形象，名字还没定，页面上不写名字。 */
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Play, Plus, Search } from "lucide-react";
import { Space_Grotesk } from "@/app/fonts/google/space-grotesk";
import type { OnLink } from "../../../(v1.13)/site-nav/SiteNavHeader";
import { SIGNUP_CREDITS } from "../../../(v1.13)/site/tools/credits";
import { TUTORIALS } from "./content";
import { CATEGORIES, CHANNEL_URL, TRAILER, VIDEOS, clock, embedUrl, hasVideo, thumbUrl, videoLd, watchUrl, type Category, type TutorialVideo } from "./videos";

const BASE = "/prototypes/site/tutorials";
const SITE = "https://buzzvideo.ai/tutorials";
const HOST = "/prototypes/site/tutorials/host";
const WRAP = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10"; // 2026-12-01 Monica:正文再宽一点(原 1200)
const DISPLAY = { fontFamily: "var(--font-grotesk), ui-sans-serif, system-ui, sans-serif" } as const;
const H2 = "text-[24px] font-medium uppercase leading-[1.1] tracking-[0.01em] text-white [text-wrap:balance] md:text-[28px]";
const BTN =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[12px] bg-[#FF744D] px-5 text-[16px] font-semibold text-[#240A03] shadow-[inset_0_-3px_0_0_#C9502D,0_6px_4px_rgba(0,0,0,0.25),0_32px_24px_rgba(0,0,0,0.15)] transition-[filter,transform] duration-200 hover:brightness-110 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
const TONE = {
  orange: { bg: "bg-[#FF744D]", text: "text-[#240A03]", sub: "bg-[#240A03] text-white" },
  cream: { bg: "bg-[#FFF1E8]", text: "text-[#240A03]", sub: "bg-[#FF744D] text-[#240A03]" },
  dark: { bg: "bg-[#240A03]", text: "text-white", sub: "bg-[#FF744D] text-[#240A03]" },
} as const;

const stepsOf = (slug?: string) => TUTORIALS.find((t) => t.slug === slug)?.howto?.steps.length;
/* 上首页的：全部视频(没有教程页的不可点，显示 coming soon)。2026-11-30 Monica:每个分类至少 4 个 */
const LESSONS = VIDEOS.filter((v) => v.id !== "trailer");
const LINKED = LESSONS.filter((v) => v.slug);
const START = LESSONS.filter((v) => v.startHere).sort((a, b) => a.startHere! - b.startHere!);
/* 置顶播放器：预告片还没做好时，先放第一条已经能看的新手教程(2026-12-01 第一条 Image to Video 成片先上) */
const FEATURED = hasVideo(TRAILER) ? TRAILER : (START.find(hasVideo) ?? TRAILER);

/* FAQ 问句照真实搜索说法写(第一期调研的 YouTube 联想词 + GEO 问题);答案第一句直接回答，只写核实过的事实 */
const FAQ = [
  { q: "Are BuzzVideo tutorials free?", a: "Yes. Every tutorial is free to read here and free to watch on YouTube, and you don't need an account to follow along." },
  { q: "How do I make an AI video if I have never done it before?", a: "Start with the image to video tutorial. You set one photo as the Start frame, describe the motion, pick the duration and resolution, and generate. It teaches the prompt box and the model settings that every other tutorial builds on." },
  { q: "How do I make AI UGC ads?", a: "Open UGC Avatar in BuzzVideo, upload one clear product photo, describe the creator and the hook, and confirm the plan. BuzzVideo writes the script, generates the person talking to camera with your product and adds the voice, in 9:16 for TikTok and Reels." },
  { q: "Can Claude or ChatGPT make videos?", a: "Yes, through BuzzVideo MCP. You connect it to Claude or ChatGPT once, then ask for the video in the chat. Connecting is available on every plan, and generating video through MCP needs a Starter, Pro or Ultra plan, the same as on the web." },
  { q: "Can I turn a product link into a video ad?", a: "Yes. Paste a public product page link into URL to Video, pick the length and aspect ratio, and generate. Wan 3.0 reads the page and returns a 2 to 30 second ad with sound, so there is no script to write." },
  { q: "Do I need a paid plan to follow the tutorials?", a: `Video models on BuzzVideo need a Starter, Pro or Ultra plan. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0 voiceovers, so you can try the image and voice steps for free.` },
  { q: "What is in each tutorial?", a: "A video on YouTube and a written page with the same workflow: a finished example, the steps in order, the model and settings to pick, fixes for common problems and a short FAQ." },
  { q: "Who is the host in the videos?", a: "She is an AI character made on BuzzVideo. We designed her once and keep her face, hair and outfit the same in every video. The consistent character tutorial uses her as the example." },
];

/* ── 结构化数据 ── */
function ld() {
  const out: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "AI Video Tutorials",
      url: SITE,
      description: "Free step-by-step AI video tutorials from BuzzVideo, on YouTube and as written guides.",
      publisher: { "@type": "Organization", name: "BuzzVideo", url: "https://buzzvideo.ai" },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: LINKED.length,
        itemListElement: LINKED.map((v, i) => ({ "@type": "ListItem", position: i + 1, name: v.title, url: `${SITE}/${v.slug}` })),
      },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  for (const v of VIDEOS) {
    const x = videoLd(v, v.slug ? `${SITE}/${v.slug}` : SITE);
    if (x) out.push(x);
  }
  return out;
}

/* ── 封面：发布后用 YouTube 封面;发布前用代码画的(两行大字 + 主持人表情) ── */
function Cover({ v, priority = false }: { v: TutorialVideo; priority?: boolean }) {
  const yt = thumbUrl(v);
  const badge = hasVideo(v) ? (v.duration ? clock(v.duration) : undefined) : v.phase === 1 ? "Coming soon" : "Written guide";
  if (yt)
    return (
      <div className="relative aspect-video overflow-hidden rounded-[14px] bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={yt} alt={v.title} width={1280} height={720} loading={priority ? "eager" : "lazy"} className="size-full object-cover" />
        {badge && <span className="absolute bottom-2.5 right-2.5 rounded-[6px] bg-black/80 px-1.5 py-0.5 text-[12px] font-semibold tabular-nums text-white">{badge}</span>}
      </div>
    );
  const t = TONE[v.cover.tone];
  return (
    <div className={`relative aspect-video overflow-hidden rounded-[14px] ${t.bg}`} style={{ containerType: "inline-size" }}>
      <div className={`absolute inset-y-0 left-0 flex w-[60%] flex-col justify-center gap-[2.5cqw] pl-[6cqw] ${t.text}`} style={DISPLAY}>
        <span className="text-[9cqw] font-bold uppercase leading-[0.92] tracking-[-0.04em]">{v.cover.words[0]}</span>
        <span className={`w-fit rounded-[1.6cqw] px-[2.4cqw] py-[1.2cqw] text-[5.8cqw] font-bold uppercase leading-none tracking-[-0.03em] ${t.sub}`}>{v.cover.words[1]}</span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${HOST}/expr-${v.cover.expr}.jpg`} alt={v.cover.exprAlt} width={640} height={540} loading={priority ? "eager" : "lazy"} className="absolute bottom-[-6%] right-[4%] aspect-square w-[38%] rounded-full bg-white object-cover object-top ring-[1.2cqw] ring-white/90" />
      {badge && <span className="absolute left-[4cqw] top-[4cqw] rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">{badge}</span>}
    </div>
  );
}

/* YouTube 播放器：先只放封面，点了才加载 iframe(不拖慢页面，也不提前给 YouTube 发请求) */
export function YouTubePlayer({ v }: { v: TutorialVideo }) {
  const [on, setOn] = useState(false);
  const src = embedUrl(v);
  if (!src && !v.videoUrl) return <Cover v={v} priority />;
  if (on && !src)
    return (
      <div className="aspect-video overflow-hidden rounded-[14px] bg-black">
        <video src={v.videoUrl} poster={v.poster} controls autoPlay playsInline className="size-full" aria-label={v.title} />
      </div>
    );
  if (on)
    return (
      <div className="aspect-video overflow-hidden rounded-[14px] bg-black">
        <iframe src={`${src}?autoplay=1&rel=0`} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="size-full" />
      </div>
    );
  return (
    <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${v.title}`} className="group relative block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF744D]">
      <Cover v={v} priority />
      <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF744D] text-[#240A03] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105">
        <Play className="size-6 fill-current" aria-hidden />
      </span>
    </button>
  );
}

function Card({ v }: { v: TutorialVideo }) {
  const n = stepsOf(v.slug);
  const body = (
    <>
      <Cover v={v} />
      <h3 className="mt-4 text-[17px] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-200 group-hover:text-[#FF744D]">{v.title}</h3>
      <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/60">{v.blurb}</p>
      <p className="mt-2.5 text-[13px] text-white/45">
        {!v.slug ? "Video and written guide coming soon" : v.phase === 1 ? "Video + written steps" : "Written steps"}
        {n && <> · {n} steps</>}
      </p>
    </>
  );
  return (
    <li>
      {v.slug ? (
        <a href={`${BASE}/${v.slug}`} className="group block">
          {body}
        </a>
      ) : (
        <div>{body}</div>
      )}
    </li>
  );
}

export function TutorialsHub({ onLink }: { onLink: OnLink }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const query = q.trim().toLowerCase();
  const filtering = !!query || cat !== "all";
  const results = useMemo(
    () => LESSONS.filter((v) => (cat === "all" || v.category === cat) && (!query || `${v.title} ${v.blurb} ${CATEGORIES.find((c) => c.key === v.category)?.label ?? ""}`.toLowerCase().includes(query))),
    [query, cat],
  );
  const youtube = (e: React.MouseEvent) => {
    e.preventDefault();
    onLink({ label: "BuzzVideo on YouTube", href: CHANNEL_URL, status: "new" });
  };
  const published = VIDEOS.filter((v) => v.youtubeId).length;

  return (
    <main className={`${Space_Grotesk.variable} bg-[#131416] text-white`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld()) }} />

      {/* ── 首屏：这页是什么 + 找教程 ── */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[-380px] -z-10 h-[620px] w-[1100px] -translate-x-1/2 rounded-full bg-[#FF744D]/[0.10] blur-[140px]" />
        <div className={`${WRAP} flex flex-col items-center pb-12 pt-32 text-center md:pt-40`}>
          <h1 className="text-[clamp(34px,4.4vw,56px)] font-bold uppercase leading-[1.1] tracking-[-0.04em] [text-wrap:balance]" style={DISPLAY}>
            AI video tutorials
          </h1>
          {/* 首段直答：AI 可以单独摘走这一段 */}
          <p className="mt-4 max-w-[44rem] text-[17px] leading-[1.6] text-white/70 [text-wrap:pretty]">
            Free step-by-step tutorials for making AI videos on BuzzVideo: ads, product videos, AI influencers, cartoons and faceless channels, plus guides to models like Seedance 2.5 and Kling 4.0. Each one is a short video on YouTube with a written guide: the steps in order, the model and settings to pick, and the finished result.
          </p>
          <label className="mt-8 flex w-full max-w-[560px] items-center gap-3 rounded-[14px] bg-white/[0.06] px-4 ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-[#FF744D]">
            <Search className="size-4 shrink-0 text-white/50" aria-hidden />
            <span className="sr-only">Search tutorials</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What do you want to make?" className="h-12 w-full bg-transparent text-[16px] text-white placeholder:text-white/40 focus:outline-none" />
          </label>
          <div role="tablist" aria-label="Tutorial topics" className="mt-6 flex max-w-[900px] flex-wrap justify-center gap-2">
            {[{ key: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={cat === c.key}
                onClick={() => setCat(c.key)}
                className={`shrink-0 rounded-full px-4 py-2 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF744D] ${cat === c.key ? "bg-white text-[#131416]" : "bg-white/[0.06] text-white/75 ring-1 ring-white/[0.08] hover:text-white"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {filtering ? (
        /* ── 搜索 / 筛选结果 ── */
        <section className="pb-28" aria-live="polite">
          <div className={WRAP}>
            <h2 className={H2} style={DISPLAY}>
              {cat === "all" ? "Search results" : CATEGORIES.find((c) => c.key === cat)!.h2}
            </h2>
            {cat !== "all" && !query && <p className="mt-3 max-w-[46rem] text-[16px] leading-relaxed text-white/65">{CATEGORIES.find((c) => c.key === cat)!.intro}</p>}
            {results.length ? (
              <ul className="mt-8 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {results.map((v) => (
                  <Card key={v.id} v={v} />
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-[16px] text-white/60">
                No tutorial matches &ldquo;{q.trim()}&rdquo; yet.{" "}
                <button type="button" onClick={() => { setQ(""); setCat("all"); }} className="font-medium text-[#FF744D] underline underline-offset-4">
                  See all tutorials
                </button>
              </p>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* ── 置顶：频道预告片 + 新手从哪开始 ── */}
          <section>
            <div className={`${WRAP} grid gap-x-10 gap-y-10 lg:grid-cols-[1.25fr_0.75fr]`}>
              <div>
                <YouTubePlayer v={FEATURED} />
                <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">{FEATURED.title}</p>
                <p className="mt-1.5 max-w-[40rem] text-[14.5px] leading-relaxed text-white/60">{FEATURED.blurb}</p>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  {FEATURED.slug && (
                    <a href={`${BASE}/${FEATURED.slug}`} className="group inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#FF744D] hover:underline">
                      Read the written guide <ArrowRight className="size-4" aria-hidden />
                    </a>
                  )}
                  <a href={watchUrl(FEATURED) ?? CHANNEL_URL} onClick={watchUrl(FEATURED) ? undefined : youtube} target={watchUrl(FEATURED) ? "_blank" : undefined} rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#FF744D] hover:underline">
                    {watchUrl(FEATURED) ? "Watch on YouTube" : "Subscribe on YouTube"} <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              </div>
              <div>
                <h2 className={H2} style={DISPLAY}>
                  New to AI video? Start here
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-white/65">Watch these three in order: the beginner guide, your first clip from a photo, then your first ad.</p>
                <ol className="mt-6 space-y-3">
                  {START.map((v, i) => (
                    <li key={v.id}>
                      {(() => {
                        const row = (
                          <>
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FF744D] text-[15px] font-bold text-[#240A03]" style={DISPLAY}>
                              {i + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[15.5px] font-semibold leading-snug transition-colors duration-200 group-hover:text-[#FF744D]">{v.title}</span>
                              <span className="mt-0.5 block text-[13px] text-white/45">{v.slug ? `${hasVideo(v) && v.duration ? `${clock(v.duration)} video · ` : ""}${stepsOf(v.slug)} steps` : "Coming soon"}</span>
                            </span>
                            {v.slug && <ArrowRight className="size-4 shrink-0 text-white/40 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
                          </>
                        );
                        const cls = "group flex items-center gap-4 rounded-[16px] bg-[#1B1C1F] p-3 ring-1 ring-white/[0.06]";
                        return v.slug ? (
                          <a href={`${BASE}/${v.slug}`} className={`${cls} transition-colors duration-200 hover:bg-[#232427]`}>
                            {row}
                          </a>
                        ) : (
                          <div className={cls}>{row}</div>
                        );
                      })()}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* ── 按目的分行：H2 是搜索说法，下面一段直接回答 ── */}
          {CATEGORIES.filter((c) => c.key !== "start").map((c) => {
            const list = LESSONS.filter((v) => v.category === c.key);
            return (
              <section key={c.key} id={c.key} className="scroll-mt-24 pt-24 md:pt-32">
                <div className={WRAP}>
                  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                    <h2 className={H2} style={DISPLAY}>
                      {c.h2}
                    </h2>
                    <button type="button" onClick={() => { setCat(c.key); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="group inline-flex items-center gap-1.5 text-[14.5px] font-medium text-white/70 hover:text-white">
                      {list.length} tutorials <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                    </button>
                  </div>
                  <p className="mt-3 max-w-[46rem] text-[16px] leading-relaxed text-white/65">{c.intro}</p>
                  <ul className="mt-8 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                    {list.map((v) => (
                      <Card key={v.id} v={v} />
                    ))}
                  </ul>
                </div>
              </section>
            );
          })}

          {/* 2026-11-30 Monica 删掉了「What is in every tutorial」主持人区块 */}
          {/* ── YouTube 订阅 ── */}
          <section className="pt-24 md:pt-32">
            <div className={`${WRAP} flex flex-col items-center text-center`}>
              <h2 className={H2} style={DISPLAY}>
                Watch on YouTube
              </h2>
              <p className="mt-3 max-w-[38rem] text-[16px] leading-relaxed text-white/65">
                {published ? "Every tutorial here has a video on the BuzzVideo YouTube channel. Free to watch, no account needed." : "The video versions are coming to the BuzzVideo YouTube channel. The written guides on this page are ready now."}
              </p>
              <a href={CHANNEL_URL} onClick={youtube} className={`${BTN} mt-7`}>
                <Play className="size-4 fill-current" aria-hidden /> Subscribe on YouTube
              </a>
            </div>
          </section>
        </>
      )}

      {/* ── FAQ ── */}
      <section id="faq" className="scroll-mt-24 pb-28 pt-24 md:pb-40 md:pt-32">
        <div className={WRAP}>
          <h2 className={`${H2} text-center`} style={DISPLAY}>
            Questions about the tutorials
          </h2>
          <div className="mx-auto mt-10 max-w-[880px] border-t border-white/[0.07]">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="group border-b border-white/[0.07]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-medium tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
                  <h3>{f.q}</h3>
                  <Plus className="size-4 shrink-0 text-white/50 transition-transform duration-300 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="max-w-[46rem] pb-5 text-[15.5px] leading-relaxed text-white/65">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center text-[14px] text-white/50">
            Still stuck?{" "}
            <a href="/prototypes/site/help" className="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#FF744D]">
              Visit the Help Center
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
