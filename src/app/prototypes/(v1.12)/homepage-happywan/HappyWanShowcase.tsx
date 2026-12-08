"use client";

/* 首页 HappyWan 大屏区(v1.12)。参考 higgsfield.ai 首页 Happy Wan 区:上面一块可切换的大屏主片,
   下面一面视频墙,墙底的按钮进作品集页。素材先用 2026-12-07 落地页那批 HappyWan 成片,
   新的首页主片生成后换 FEATURED 即可。 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowUpRight, Sparkles, Volume2, VolumeX } from "lucide-react";

/* HappyWan 字标用的速度斜体(Monica 12-08 选的 1 号方案) */
const wordmarkFont = localFont({ src: "../../../fonts/google/montserrat-500-900-italic.woff2", weight: "500 900", style: "italic", display: "swap" });

const CDN = "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-07";
const POSTER = "/prototypes/site/models/happywan";

export type HappyWanClip = {
  key: string;
  title: string;
  /** 大屏左下角和作品集卡片上显示的一句话 */
  note: string;
  src: string;
  poster: string;
  ratio: "16:9" | "9:16";
};

const clip = (key: string, id: string, ratio: HappyWanClip["ratio"], title: string, note: string): HappyWanClip => ({
  key,
  title,
  note,
  ratio,
  src: `${CDN}/${id}.mp4`,
  poster: `${POSTER}/lp-${key}.webp`,
});

export const HAPPYWAN_CLIPS: HappyWanClip[] = [
  // 水蓝裙时装片(MCP 落地页 Generate video 那条),Monica 12-08 要求放到大屏第一条
  {
    key: "blue-river",
    title: "Blue River",
    note: "A fashion film where the gown becomes a river",
    ratio: "16:9",
    src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/aeda5c4a-3836-4061-bdb1-49a3c090284d.mp4",
    poster: "/prototypes/mcp/gen-video-thumb.jpg",
  },
  // 气球时装广告片(MCP 落地页第 1 张图做成的片子,结尾是后期做的虚构品牌 MERIDEW 落版)
  {
    key: "meridew",
    title: "Wear the Light",
    note: "A fashion campaign film with a brand end card",
    ratio: "16:9",
    src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388599848347164672.mp4",
    poster: "/prototypes/mcp/gen-image.jpg",
  },
  clip("u1-heiress", "388306785204756480", "16:9", "The Heiress", "Short drama scene, 30 seconds in one generation"),
  clip("h3-ktv", "388306244336672768", "16:9", "Corridor Fight", "One continuous action take, no cuts"),
  clip("u2-fooh", "388306771497771008", "16:9", "London Billboard", "CGI out-of-home ad shot like a phone video"),
  clip("e6-anime", "388306132424253440", "16:9", "Ice Dragon", "Cel-shaded anime with a moving camera"),
  clip("e1-wolf", "388306300938805248", "9:16", "Moonlit Vow", "Vertical short drama with dialogue"),
  clip("h4-recouple", "388306857938182144", "16:9", "The Recoupling", "Reality dating show, five people in one scene"),
  clip("f4-subway", "388307073802231808", "16:9", "Golden Hour Line", "35mm film look with natural light"),
  clip("e4-tokyo", "388307049164890112", "9:16", "Tokyo Date", "Handheld POV vlog in quick moments"),
  clip("u3-nye", "388306168004534272", "16:9", "Midnight Interviews", "Street interviews with a crowd and sound"),
  clip("h1-gummy", "388307323644338176", "9:16", "Gummy Lobby", "Surreal brand stunt in a hotel lobby"),
  clip("f1-one-take", "388306068788273152", "16:9", "Backstage", "A 45-second Steadicam take"),
  clip("e5-janitor", "388306968751693824", "9:16", "The Janitor", "Vertical short drama reveal"),
  clip("f5-diner", "388307354598301696", "16:9", "Diner at 2 a.m.", "Quiet two-person acting scene"),
  clip("e2-podcast", "388307383778074624", "16:9", "Three Mics", "Three-person podcast with lip-synced speech"),
  clip("h5-stag", "388306885037580288", "9:16", "White Stag", "Fantasy VFX shot in the rain"),
  clip("f2-doors", "388306825788841984", "16:9", "Five Doors", "One model, five outfits from references"),
  clip("e3-volta", "388306984459362304", "9:16", "VOLTA Rap", "Eight scenes cut to a brand rap"),
  clip("s3-beach", "388305562711941120", "9:16", "Sunset Run", "Friends and a dog on a phone camera"),
  // 12-08 首页宣传片和它用到的 6 个 1080p 镜头(Monica:今天做的 HappyWan 视频都放进作品集,接在最后)
  { key: "promo", title: "HappyWan Launch Film", note: "Six worlds in 20 seconds, cut from HappyWan footage", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388575574752288768.mp4", poster: "/video-library/posters/model-happywan.jpg" },
  { key: "p1-bathtub", title: "Bathtub Armada", note: "A naval battle in a bubble bath, with real water physics", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565449232670720.mp4", poster: "/prototypes/site/models/happywan/lp-p1-bathtub.jpg" },
  { key: "p2-gnomes", title: "Lawn War", note: "Garden gnomes charge the flamingos, shot like a war film", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565454425219072.mp4", poster: "/prototypes/site/models/happywan/lp-p2-gnomes.jpg" },
  { key: "p3-sushi", title: "Sushi Drift", note: "A street race on a conveyor belt, one continuous take", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565459261251584.mp4", poster: "/prototypes/site/models/happywan/lp-p3-sushi.jpg" },
  { key: "p4-cat-mecha", title: "Cat Mecha", note: "90s cel anime with a hard cut inside one generation", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565464185364480.mp4", poster: "/prototypes/site/models/happywan/lp-p4-cat-mecha.jpg" },
  { key: "p5-werewolf", title: "The Masquerade", note: "Supernatural drama in three quick shots", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565469327581184.mp4", poster: "/prototypes/site/models/happywan/lp-p5-werewolf.jpg" },
  { key: "p6-opera", title: "Flooded Opera", note: "A surreal push-in from wide shot to close-up", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388565474083921920.mp4", poster: "/prototypes/site/models/happywan/lp-p6-opera.jpg" },
  // 12-08 MCP 落地页做的成片(Monica:今天 MCP 里的也可以放进来)。A Day in My Life 那条没放:多它一条作品集最后一行只剩一张图
  { key: "m-drama", title: "Madam Chairwoman", note: "A 15-second short drama with dialogue and a twist", ratio: "16:9", src: "https://assets.presslogic.com/buzzvideo/users/271472545172074496/2026-12-08/388593916212994048.mp4", poster: "/prototypes/mcp/drama-thumb.jpg" },
  { key: "m-ugc", title: "Burgundy Bag", note: "Creator-style selfie ad for a shoulder bag", ratio: "16:9", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/37aeb223-9d5d-4495-a395-5290e764d0da.mp4", poster: "/prototypes/mcp/ugc-thumb.jpg" },
  { key: "m-avatar", title: "Podcast Host", note: "A presenter speaking to camera with lip sync", ratio: "16:9", src: "https://assets.presslogic.com/aigc/tasks/videos/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-12-08/94e62069-69a7-424d-9b3b-ad1238153f33.mp4", poster: "/prototypes/mcp/avatar-thumb.jpg" },
];

/** 大屏轮播的 6 条主片(都是横屏) */
const FEATURED = ["meridew", "h4-recouple", "blue-river", "h3-ktv", "e6-anime"].map((k) => HAPPYWAN_CLIPS.find((c) => c.key === k)!);

/* 外框数值照 higgsfield.ai 首页 Happy Wan 区(2026-12-08 读的线上样式):圆角 20、内边距 12、
   顶部一条亮边、底部 6px 厚边、两道斜向高光;颜色换成品牌橙,投影按浅色页面减淡 */
const FRAME_STYLE = {
  background:
    "linear-gradient(rgba(255,255,255,0.4), rgba(0,0,0,0) 14%), linear-gradient(#ff9a3d 0%, #ff5e1a 100%)",
  boxShadow: "inset 0 -6px 0 #b6480f, inset 0 2px 0 rgba(255,255,255,0.6), 0 12px 8px rgba(26,26,46,0.12), 0 48px 48px rgba(255,94,26,0.10)",
} as const;

export const HAPPYWAN_GALLERY_HREF = "/prototypes/homepage-happywan/gallery";
export const HAPPYWAN_TRY_HREF = "/prototypes/video-gen-modes";

/** 视频墙的一格:进入视口才播,移出就停(一屏 18 条同时解码太重) */
export function WallTile({ item, onOpen, showCaption = false }: { item: HappyWanClip; onOpen?: (item: HappyWanClip) => void; showCaption?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.15 });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={() => onOpen?.(item)}
      aria-label={`Play ${item.title}`}
      className={`group/tile relative block w-full cursor-pointer overflow-hidden rounded-xl bg-[#1b1512] text-left outline-none transition focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 ${item.ratio === "9:16" ? "aspect-[9/16]" : "aspect-video"}`}
    >
      <video ref={ref} muted loop playsInline preload="none" poster={item.poster} src={item.src} className="absolute inset-0 size-full object-cover transition duration-500 group-hover/tile:scale-[1.04] motion-reduce:transition-none" />
      {showCaption && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2.5 pt-8 opacity-0 transition duration-200 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
          <span className="text-[13px] font-semibold leading-tight text-white">{item.title}</span>
          <span className="text-[12px] leading-snug text-white/80">{item.note}</span>
        </span>
      )}
    </button>
  );
}

/** 把素材按高度均分到 n 列(9:16 的高度是 16:9 的 3.16 倍) */
export function toColumns(items: HappyWanClip[], n: number) {
  const cols: HappyWanClip[][] = Array.from({ length: n }, () => []);
  const heights = Array.from({ length: n }, () => 0);
  for (const item of items) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i].push(item);
    heights[i] += item.ratio === "9:16" ? 16 / 9 : 9 / 16;
  }
  return cols;
}

export function HappyWanShowcase() {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [picked, setPicked] = useState<HappyWanClip | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const current = picked ?? FEATURED[active];

  const next = () => {
    setPicked(null);
    setActive((i) => (i + 1) % FEATURED.length);
  };

  const openOnStage = (item: HappyWanClip) => {
    if (item.ratio === "9:16") {
      // 竖屏片不上横向大屏,直接去作品集看
      window.location.href = `${HAPPYWAN_GALLERY_HREF}?v=${item.key}`;
      return;
    }
    const featuredIndex = FEATURED.findIndex((c) => c.key === item.key);
    if (featuredIndex >= 0) {
      setPicked(null);
      setActive(featuredIndex);
    } else setPicked(item);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const wall = HAPPYWAN_CLIPS.filter((c) => !FEATURED.includes(c));
  const columns = toColumns(wall, 5);

  return (
    <section className="px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
      {/* 大屏和视频墙是同一个模块,不加底色(Monica:视觉上不要黑色),靠间距连在一起;大屏照 Higgsfield 首页 Happy Wan 区的做法:
          发光粗边框、右上角艺术字标、右侧竖排圆点、底部居中按钮(2026-12-08 Monica) */}
      <div className="mx-auto max-w-[1600px]">
        {/* 大屏 */}
        <div ref={stageRef} className="relative isolate rounded-[20px] p-2 pb-3 sm:p-3 sm:pb-[18px]" style={FRAME_STYLE}>
          {/* 外框动效(只在边框那一圈看得到,画面盖在上面):
              hw-glow  框外一圈跟着转的橙色光晕
              hw-hue   整圈边框的品牌色流光(橙→金→珊瑚红,慢慢转;12-08 Monica:颜色别太多)
              hw-orbit 白色高光反方向绕圈(边框「流动」)
              hw-sweep 每 5.5 秒一道斜向扫光(「闪光」)
              hw-pulse 换片那一下整圈亮一次
              系统开了「减少动态效果」时全部静止 */}
          <span aria-hidden className="hw-glow pointer-events-none absolute -inset-2 -z-10 rounded-[28px]" />
          <span aria-hidden className="hw-hue pointer-events-none absolute inset-0 rounded-[20px]" />
          <span aria-hidden className="hw-orbit pointer-events-none absolute inset-0 rounded-[20px]" />
          <span aria-hidden className="hw-sweep pointer-events-none absolute inset-0 rounded-[20px]" />
          <span aria-hidden key={current.key} className="hw-pulse pointer-events-none absolute inset-0 rounded-[20px]" />
          <div className="group/stage relative z-10 aspect-video w-full overflow-hidden rounded-[16px] bg-black sm:aspect-[21/9]">
            <video
              key={current.key}
              autoPlay
              muted={muted}
              playsInline
              poster={current.poster}
              src={current.src}
              onEnded={next}
              className="absolute inset-0 size-full object-cover motion-safe:animate-[hw-fade_500ms_ease-out]"
            />
            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_110px_30px_rgba(0,0,0,0.5)]" />

            {/* 联名字标 HappyWan × BuzzVideo(Monica 12-08:放左上角):
                两个名字同一款速度斜体,HappyWan 白、BuzzVideo 品牌橙,中间一个细 ×;Buzz logo 按 Monica 要求跟着字一起倾斜 */}
            <div aria-label="HappyWan × BuzzVideo" role="img" className={`${wordmarkFont.className} absolute left-4 top-4 flex items-center gap-[0.32em] text-[17px] font-black uppercase italic leading-none tracking-[-0.02em] [text-shadow:0_2px_16px_rgba(0,0,0,0.55)] sm:left-8 sm:top-7 sm:text-[38px]`}>
              <span className="text-white">HappyWan</span>
              {/* × 也用同一款粗斜体,和两边的字一个粗细 */}
              <span aria-hidden className="text-[0.78em] text-white">X</span>
              <span className="flex items-center gap-[0.05em] text-[#ff7a2e]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/prototypes/starter-guide/icons/buzz-video-logo.svg" alt="" className="size-[0.98em] shrink-0 -translate-y-[0.085em] -skew-x-[10deg]" />
                BuzzVideo
              </span>
            </div>

            {/* 右侧竖排圆点:切换主片 */}
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 flex-col items-center sm:right-5" role="tablist" aria-label="Featured HappyWan videos" aria-orientation="vertical">
              {FEATURED.map((item, i) => {
                const selected = !picked && i === active;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={item.title}
                    onClick={() => { setPicked(null); setActive(i); }}
                    className="group/dot flex w-6 cursor-pointer justify-center py-1 outline-none"
                  >
                    <span className={`block w-[7px] rounded-full transition-all duration-200 group-hover/dot:bg-white group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-[#FF5E1A] ${selected ? "h-7 bg-white" : "h-[7px] bg-white/60"}`} />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              aria-pressed={!muted}
              className="absolute bottom-5 right-5 inline-flex size-9 cursor-pointer opacity-0 group-hover/stage:opacity-100 focus-visible:opacity-100 items-center justify-center rounded-full bg-black/45 text-white outline-none transition hover:bg-black/65 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] sm:bottom-7 sm:right-8"
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>

            <Link
              href={HAPPYWAN_TRY_HREF}
              className="absolute bottom-5 left-1/2 -translate-x-1/2 inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] bg-gradient-to-b from-[#ff9a3d] to-[#ff7a2e] px-5 text-[14px] font-semibold text-white shadow-[0_4px_0_#b6480f] outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-white active:translate-y-[3px] active:shadow-[0_1px_0_#b6480f] sm:bottom-7"
            >
              <Sparkles className="size-4" /> Try HappyWan
            </Link>
          </div>
        </div>

        {/* 视频墙 */}
        <div className="relative mt-6 sm:mt-10">
          <div className="max-h-[440px] overflow-hidden sm:max-h-[700px]">
            <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {columns.map((col, i) => (
                <div key={i} className={`flex-col gap-3 sm:gap-4 ${i > 2 ? "hidden lg:flex" : i > 1 ? "hidden sm:flex" : "flex"}`}>
                  {col.map((item) => <WallTile key={item.key} item={item} onOpen={openOnStage} />)}
                </div>
              ))}
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-44 items-end justify-center bg-gradient-to-t from-[#fbfafc] via-[#fbfafc]/85 to-transparent pb-5">
<span className="pointer-events-auto rounded-2xl bg-white/80 p-[7px] pb-[11px] backdrop-blur">
            <Link
              href={HAPPYWAN_GALLERY_HREF}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] bg-gradient-to-b from-[#ff9a3d] to-[#ff7a2e] px-5 text-[14px] font-semibold text-white shadow-[0_4px_0_#b6480f] outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-white active:translate-y-[3px] active:shadow-[0_1px_0_#b6480f]"
            >
              View all of HappyWan <ArrowUpRight className="size-4" />
            </Link>
            </span>
          </div>
        </div>
      </div>
      <style>{`
@keyframes hw-fade{from{opacity:0}to{opacity:1}}
@property --hw-a{syntax:"<angle>";inherits:false;initial-value:0deg}
.hw-hue{background:conic-gradient(from var(--hw-a),#ff7a2e 0deg,#ffc34d 45deg,#ff9a3d 95deg,#ff5255 165deg,#ff7a2e 215deg,#ffd27a 265deg,#ff5e1a 320deg,#ff7a2e 360deg);box-shadow:inset 0 -6px 0 rgba(60,20,10,.32),inset 0 2px 0 rgba(255,255,255,.6)}
.hw-orbit{background:conic-gradient(from calc(var(--hw-a) * -2),rgba(255,255,255,0) 0deg,rgba(255,255,255,.95) 34deg,rgba(255,255,255,0) 70deg,rgba(255,255,255,0) 180deg,rgba(255,255,255,.6) 212deg,rgba(255,255,255,0) 246deg);mix-blend-mode:soft-light}
.hw-glow{background:conic-gradient(from var(--hw-a),#ff7a2e 0deg,#ffc34d 45deg,#ff9a3d 95deg,#ff5255 165deg,#ff7a2e 215deg,#ffd27a 265deg,#ff5e1a 320deg,#ff7a2e 360deg);filter:blur(22px);opacity:.5}
.hw-sweep{background:linear-gradient(112deg,rgba(255,255,255,0) 42%,rgba(255,255,255,.85) 50%,rgba(255,255,255,0) 58%) 160% 0/260% 100% no-repeat;mix-blend-mode:screen}
.hw-pulse{background:#fff;opacity:0}
@keyframes hw-spin{to{--hw-a:360deg}}
@keyframes hw-sweep{0%{background-position:160% 0}20%,100%{background-position:-60% 0}}
@keyframes hw-pulse{0%{opacity:.7}100%{opacity:0}}
@media (prefers-reduced-motion:no-preference){
  .hw-hue,.hw-orbit,.hw-glow{animation:hw-spin 9s linear infinite}
  .hw-sweep{animation:hw-sweep 5.5s cubic-bezier(.22,1,.36,1) infinite}
  .hw-pulse{animation:hw-pulse 700ms cubic-bezier(.16,1,.3,1)}
}
`}</style>
    </section>
  );
}
