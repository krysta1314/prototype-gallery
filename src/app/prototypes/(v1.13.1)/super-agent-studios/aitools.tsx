"use client";

/* AI Tools:原来侧边栏里六个带二级菜单的入口(Image / Video / Voiceover / Music / Sound Effects / Avatar)收成一页，照即梦的「AI 工具」。
   封面全部用官网落地页 / 素材库现成的图和视频，没有新生成;能对比的用前后对比。
   Product Photography、Video Resize 和 Marketing Studio 的 Product photography、Video reframe 是同一件事，只留后者。 */

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MODULES, menuAction } from "../../(v1.12)/ai-tools/app/sidebarMenus";
import type { CreationType } from "../../(v1.12)/video-gen-modes/app/components/CreationTypeMenu";
import type { ModeKey, ModelKey } from "../../(v1.12)/video-gen-modes/app/capabilities";
import { ENTRY_OF } from "../../(v1.12)/video-gen-modes/app/entries";
import { TOOLS, routeOf, type Attach } from "./data";
import { useStart } from "./home";
import { IMG } from "./media";
import { useStudio } from "./store";
import { StudioSidebar } from "./sidebar";
import { Clip, FOCUS, Pic } from "./ui";

const P = "/prototypes/site/pages";
const EX = "/prototypes/ai-tools/guide";
/** one = 一张图;wipe = 同一画面的前后对比(悬停扫到「之后」);duo = 两张并排;clip = 悬停播放 */
type Cover = { one: string; pos?: string } | { wipe: [string, string]; zoom?: number; pos?: string } | { duo: [string, string]; pos?: [string, string] } | { clip: { src: string; poster: string }; pos?: string };
type Card = { name: string; desc: string; cover: Cover; mtool?: string };
const pair = (d: string, n: string, x = {}): Cover => ({ wipe: [`${P}/${d}/${n}-before.webp`, `${P}/${d}/${n}-after.webp`], ...x });
const clip = (d: string, n: string, poster = `${n}-poster`): Cover => ({ clip: { src: `${P}/${d}/${n}.mp4`, poster: `${P}/${d}/${poster}.webp` } });
const SKATE = "https://assets.presslogic.com/aigc/tasks/images/f12a2d26-35f1-4902-b6dc-724149abac7f/2026-11-25/";

const market = (id: string): Card => {
  const t = TOOLS.find((x) => x.id === id)!;
  const solo = t.toVid && (id === "ad" || t.from === t.to);
  return { name: t.name, desc: t.desc, mtool: id, cover: solo ? { clip: t.toVid! } : { duo: [t.from, t.to] } };
};

export const GROUPS: { id: string; label: string; cards: Card[] }[] = [
  {
    id: "marketing", label: "Marketing & product", cards: ["set", "ad", "photo", "remake", "swap", "poster", "sizes", "reframe", "vtrans", "itrans"].map(market),
  },
  {
    id: "video", label: "Video",
    cards: [
      { name: "Image to Video", desc: "Bring a still photo to life", cover: clip("image-to-video", "social-after", "social-after") },
      { name: "Text to Video", desc: "Describe a shot and watch it", cover: clip("text-to-video", "what", "what") },
      { name: "URL to Video", desc: "Turn a product page into an ad", cover: clip("url-to-video", "what") },
      { name: "Video Edit", desc: "Change the scene, keep the motion", cover: pair("ai-video-editor", "what") },
      { name: "Upscale Video", desc: "Sharpen soft or small footage", cover: { wipe: [`${EX}/video-upscale-before.jpg`, `${EX}/video-upscale-after.jpg`] } },
      { name: "Motion Control", desc: "Copy a move onto your character", cover: clip("motion-control", "hero-combined", "hero-combined") },
      { name: "3D to Video", desc: "Render a rough 3D scene as film", cover: { wipe: [`${P}/3d-to-video/use2-before-poster.webp`, `${P}/3d-to-video/use2-after-poster.webp`] } },
      { name: "Video Character Swap", desc: "New character, same performance", cover: { wipe: [`${EX}/character-swap-original.jpg`, `${EX}/character-swap-result.jpg`], pos: "50% 0%" } },
      { name: "Camera Control", desc: "Pick the camera move you want", cover: clip("ai-camera-control", "use2-after") },
    ],
  },
  {
    id: "image", label: "Image",
    cards: [
      { name: "Text to Image", desc: "Describe a picture and get it", cover: { one: `${P}/ai-image-generator/models.webp` } },
      { name: "Image Edit", desc: "Say what to change, keep the rest", cover: pair("ai-image-editor", "use2") },
      { name: "Remove Background", desc: "A clean cutout in one step", cover: pair("remove-background", "faq") },
      { name: "Resize & Expand", desc: "Fill the frame past the edges", cover: pair("ai-image-extender", "what") },
      { name: "Remove Object", desc: "Erase clutter, fill the gap", cover: pair("remove-object", "models") },
      { name: "Upscale Image", desc: "More pixels, real detail", cover: pair("upscale-image", "use1", { zoom: 1.6 }) },
      { name: "Inpaint", desc: "Brush an area and replace it", cover: pair("ai-inpainting", "what") },
      { name: "Virtual Try-On", desc: "Put a garment on a model", cover: { one: "/prototypes/site/nav/image/virtual-try-on.webp" } },
      { name: "Model Swap", desc: "Same shot, a different model", cover: { wipe: [`${SKATE}f6ea712d-8346-43af-8c3e-59e154792839.jpg`, `${SKATE}0e777261-f099-4c8d-8514-c255240119b8.jpg`], zoom: 1.5, pos: "50% 40%" } },
      { name: "Relight", desc: "Move a photo from day to night", cover: pair("ai-image-editor", "models") },
      { name: "Photo Angle Editor", desc: "See the product from another side", cover: { one: `${P}/virtual-try-on/use1.webp`, pos: "50% 20%" } },
      { name: "Image Face Swap", desc: "Place a face into another photo", cover: { duo: [`${P}/ai-face-swap/th-fs1-face.webp`, `${P}/ai-face-swap/th-fs1.webp`], pos: ["50% 30%", "50% 25%"] } },
    ],
  },
  {
    id: "avatar", label: "Avatar",
    cards: [
      { name: "UGC Avatar", desc: "A creator-style video, no shoot", cover: clip("ai-ugc-video-generator", "use3") },
      { name: "Product Avatar", desc: "A presenter holding your product", cover: clip("ai-spokesperson", "what") },
      { name: "Talking Avatar", desc: "Make one photo speak", cover: clip("talking-avatar", "use1") },
      { name: "Lip Sync", desc: "Match lips to a new voice track", cover: clip("ai-lip-sync", "what") },
    ],
  },
  {
    id: "audio", label: "Voice & music",
    cards: [
      { name: "AI Voiceover", desc: "Read a script in a natural voice", cover: { one: `${P}/ai-dubbing/models.webp`, pos: "50% 35%" } },
      { name: "Voice Clone", desc: "Speak in a voice you upload", cover: { one: "/prototypes/site/nav/audio/face-clone.webp", pos: "50% 75%" } },
      { name: "Background Music", desc: "A track for any mood or genre", cover: { one: `${P}/ai-music-video-generator/models.webp` } },
      { name: "Song with Lyrics", desc: "One idea becomes a full song", cover: { one: `${P}/ai-music-video-generator/use1-poster.webp` } },
      { name: "Sound Effects", desc: "Splashes, whooshes, clicks", cover: clip("text-to-video", "ad-no-assets", "ad-no-assets") },
    ],
  },
];

function CoverView({ c }: { c: Cover }) {
  if ("clip" in c) return <Clip vid={c.clip as Parameters<typeof Clip>[0]["vid"]} />;
  if ("one" in c) return <Pic src={c.one} w={560} style={{ objectPosition: c.pos }} />;
  if ("duo" in c)
    return (
      <span className="grid size-full grid-cols-2 gap-0.5 bg-white">
        {c.duo.map((x, i) => (
          <span key={x} className="block min-h-0 overflow-hidden bg-[#F5F5F5]"><Pic src={x} w={400} style={{ objectPosition: c.pos?.[i] }} /></span>
        ))}
      </span>
    );
  const st = { objectPosition: c.pos, transform: c.zoom ? `scale(${c.zoom})` : undefined, transformOrigin: c.pos };
  return (
    <>
      <span className="absolute inset-0 overflow-hidden"><Pic src={c.wipe[1]} w={560} style={st} /></span>
      <span className="sas-wipe absolute inset-0 overflow-hidden"><Pic src={c.wipe[0]} w={560} style={st} /></span>
      <span aria-hidden className="sas-wipe-line absolute inset-y-0 w-0.5 bg-white" />
    </>
  );
}

export function AiTools() {
  const { go } = useStudio();
  const [cat, setCat] = useState("all");
  const top = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const cats = [{ id: "all", label: "All" }, ...GROUPS];
  const pick = (id: string) => {
    setCat(id);
    /* 已经滚到下面时，换分类回到列表开头 */
    const box = bar.current?.closest<HTMLElement>("[data-panel-scroll]");
    const y = top.current?.offsetTop ?? 0;
    if (box && box.scrollTop > y) box.scrollTo({ top: y });
  };
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 sm:px-6">
      <h1 className="pt-6 pb-7 text-center text-[32px] leading-10 font-bold tracking-[-0.02em] text-balance">Every tool for the job</h1>
      <div ref={top} />
      <div ref={bar} className="sticky top-0 z-20 -mx-4 mb-4 overflow-x-auto bg-white px-4 py-3 [scrollbar-width:none] sm:-mx-6 sm:px-6">
        <div role="group" aria-label="Tool category" className="mx-auto flex w-max gap-2">
          {cats.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => pick(c.id)} className={`h-8 shrink-0 rounded-md px-3 text-[14px] transition-colors ${FOCUS} ${cat === c.id ? "bg-[#250B03] font-semibold text-white" : "bg-[#F5F5F5] font-medium text-[#250B03] hover:bg-[#EBEBEB]"}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-12">
        {GROUPS.filter((g) => cat === "all" || g.id === cat).map((g) => (
          <section key={g.id} aria-labelledby={`tools-${g.id}`}>
            <h2 id={`tools-${g.id}`} className="mb-4 text-[20px] leading-7 font-bold">{g.label}</h2>
            <div className="grid grid-cols-2 items-start gap-x-3 gap-y-5 sm:gap-x-4 md:grid-cols-3 xl:grid-cols-4">
              {g.cards.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  data-hover
                  onClick={() => (t.mtool ? go("mtool", { tool: t.mtool, toolJob: "idle", toolFrom: "tools" }) : go("aitool", { aiTool: t.name, aiStart: null, aiView: null }))}
                  className={`group min-w-0 rounded-xl text-left ${FOCUS}`}
                >
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-[#F5F5F5]"><CoverView c={t.cover} /></span>
                  <span className="mt-2.5 block truncate text-[15px] leading-[22px] font-semibold group-hover:text-[#C2410C]">{t.name}</span>
                  <span className="line-clamp-2 text-[13px] leading-[18px] text-[#6F6C6C]">{t.desc}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ---------- 打开某个工具：装进 v1.12 现有的生成页 / 工具页，侧边栏换成新的 ---------- */

const ProductApp = dynamic(() => import("../../(v1.12)/video-gen-modes/app/ProductApp").then((m) => m.ProductApp), { ssr: false });
const ITEMS = MODULES.flatMap((m) => m.groups.flat());

/** 现有页面外面套的新侧边栏 + 共用积分 */
function useChrome() {
  const { s, set } = useStudio();
  const credits = useRef(s.credits);
  useEffect(() => {
    credits.current = s.credits;
  }, [s.credits]);
  return {
    sidebar: <StudioSidebar />,
    onMenu: () => set({ drawer: true }),
    credits: s.credits,
    onCredits: (n: number) => {
      if (n !== credits.current) set({ credits: n });
    },
  };
}

/** 侧边栏 Super Agent:就是原来的 Marketing Agent 页(Monica 2026-12-15:输入框还是用原来的),
    点 Create 后按内容自动判断做什么，进对应的方案页 / 工作室 */
export function SuperPage() {
  const { s, set, go } = useStudio();
  const chrome = useChrome();
  const start = useStart();
  return (
    <ProductApp
      initialStart={{ type: "marketing", prompt: s.text || undefined }}
      onCanvas={() => go("canvas", { cFrom: null })}
      chrome={{
        ...chrome,
        onAgentCreate: (text, files) => {
          const att: Attach[] = files.map((f) => ({ kind: f.kind === "video" ? "video" : "image", name: f.name, thumb: IMG.serumWhite }));
          set({ text, files: att, forced: null });
          start(routeOf(text, att)?.mode ?? "ad", text, att);
        },
      }}
    />
  );
}

export function AiToolApp() {
  const { s, go } = useStudio();
  const chrome = useChrome();
  const item = ITEMS.find((i) => i.label === s.aiTool);
  const act = item ? menuAction(item) : null;
  const extra = ENTRY_OF[s.aiTool];
  const start = s.aiStart
    ? (s.aiStart as { type?: CreationType; model?: ModelKey; mode?: ModeKey; imageModel?: string; audioModel?: string; prompt?: string })
    : extra
    ? { model: extra.model, mode: extra.mode, prompt: extra.prompt }
    : act?.kind === "agent"
      ? {
          /* 原来进 Marketing Agent 的几项(UGC / Product Avatar、Resize & Expand、Remove Object)改进对应的 Video Gen / Image Gen,提示词照旧 */
          type: (act.jump.mode === "marketing" ? (item!.label.includes("Avatar") ? "video" : "image") : act.jump.mode) as CreationType,
          model: act.jump.videoModel as ModelKey | undefined, mode: act.jump.videoMode as ModeKey | undefined, audioModel: act.jump.audioModel, prompt: act.jump.prompt,
        }
      : undefined;
  return (
    <ProductApp
      key={s.aiTool}
      initialView={s.aiView ? s.aiView : !s.aiStart && act?.kind === "tool" ? act.tool : "home"}
      initialStart={start}
      onCanvas={() => go("canvas", { cFrom: null })}
      chrome={chrome}
    />
  );
}
