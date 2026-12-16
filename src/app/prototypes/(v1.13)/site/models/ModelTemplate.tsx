"use client";

/* 模型页通用模板 v4(2026-11-19,Monica:版式改成照 openart.ai/ai-image-generator,区块在 ../oa/kit.tsx;v3 是 Gemini 式)。
   顺序：首屏 → 示例与提示词 + 写法要点 → 关键功能 → 品牌色底(更多玩法 + 更多模型)→ 规格与价格 → 三步教程 → 用途 → 对比 → FAQ → 博客 → 同类模型标签 → 收尾。
   以下是 v3 的说明，SEO / GEO 规则不变:
   48 个模型(除 Kling 4.0 手写版)共用，数据来自 model-content.ts + model-media.ts。

   版式(Gemini 的骨架):居中两行大标题(白 + 品牌橙)+ 一句答案 + 提示词框 → 通栏成片舞台(轮播，带真实提示词)
     → 「What X is good for」→ 能力段(每段一个居中标题 + 一句话 + 一张大成片，有成片才放)→ 速查规格
     → 三步用法 → 写 prompt 的要点 + 真实 prompt → 价格 → 「Choose the right model」并排对比 → FAQ + 更多模型 → 收尾。
   SEO / GEO:
     - H1 = 「<模型> AI Video / Image Generator」;首段答案优先(AI 摘要最常整句引用);
     - 每个 H2 都写成这个模型的真实搜索说法(What is X good for / How to use X / X prompt / X pricing / X vs …);
     - FAQ 按这个模型被搜的问题生成(时长、分辨率、参考图、prompt、API、vs、免费、价格),答案只用核实过的数据，details 收起时答案仍在 HTML;
     - JSON-LD:BreadcrumbList、SoftwareApplication(带起价 Offer)、HowTo、FAQPage、ItemList(对比)、每条成片 VideoObject / ImageObject。
   画面规则：只放该模型真实生成的成片;没有成片的位置放参数图形卡(ModelVisuals.tsx),不放假图。
   配色只取 design.md 1.0 官方色板;CTA 渐变只给按钮和收尾通栏;不用渐变字、不在每节头顶放 kicker、标题句式大小写。 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Pause, Play } from "lucide-react";
import { MODELS, TYPE_TITLE } from "../../site-nav/models-catalog";
import { appOf, go, openWithPrompt, type OnLink } from "../../site-nav/SiteNavHeader";
import { statusOf } from "../../site-nav/nav-data";
import { HERO_LEADS } from "./hero-leads";
import { modelHref, type ModelPageData } from "./model-content";
import { EARLIER, mediaOf, type Sample } from "./model-media";
import { FeatureDiagram, diagramFor } from "./FeatureDiagrams";
import { SpecTile, StepPickModel, StepPrompt, StepResult, tilesOf } from "./ModelVisuals";
import { CopyBtn, OA_CTA, OABlog, OAChips, OACta, OADrench, OAExamples, OAFaq, OAFeatureRows, OAHero, OAPanel, OAPromptBox, OASteps, PicView, type OACard, type OARow } from "../oa/kit";
import { heroPics, isTextHeavy, pageLedger, picker, picsOf, postsFor, spreadSubjects, subjectOf, type Pic, promptFor } from "../oa/pool";
import { TOOLS_CONTENT } from "../tools/tool-content";
import { isRemoved, MERGED, resolveHref } from "../redirects";
import { pageMedia } from "../page-media";
import { AudioLanding, supportsTags } from "../audio/AudioLanding";
import { audioKindOf, FILLED } from "../audio/audio-samples";
import { CONTENT_UPDATED } from "../content-date";

const VERIFIED = "November 19, 2026";
const ctaBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FFA73C] to-[#FF5255] px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_10px_30px_rgba(255,82,85,0.28)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF744D] focus-visible:ring-offset-2 focus-visible:ring-offset-black";
const display = "font-extrabold leading-[1.02] tracking-[-0.03em] [text-wrap:balance]";
const wrap = "mx-auto max-w-[1180px] px-4 sm:px-6";
const sectionY = "py-20 md:py-28";

/* 模型页 → 对应工具页的内链(「AI video generator」这类词交给工具页) */
const TOOL_FOR = {
  video: { label: "AI video generator", href: "/ai-video-generator" },
  image: { label: "AI image generator", href: "/ai-image-generator" },
  audio: { label: "AI voice over tool", href: "/ai-voice-over" },
} as const;
const sentenceCut = (t: string, n: number) => {
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 60 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};
const ratioOf = (a: string) => {
  const [w, h] = a.split(":").map(Number);
  return w && h ? w / h : 1;
};

/* Gemini 式的居中两行标题：第一行白，第二行品牌橙 */
function Headline({ top, accent, sub, as: Tag = "h2" }: { top: string; accent?: string; sub?: string; as?: "h2" | "h1" | "h3" }) {
  return (
    <div className="mx-auto max-w-[46rem] text-center">
      <Tag className={`${display} ${Tag === "h1" ? "text-[clamp(42px,7vw,84px)]" : "text-[clamp(32px,4.8vw,58px)]"}`}>
        <span className="block">{top}</span>
        {accent && " "}
        {accent && <span className="block text-[#FF744D]">{accent}</span>}
      </Tag>
      {sub && <p className="mx-auto mt-5 max-w-[40rem] text-[17px] leading-relaxed text-[#CACACA] [text-wrap:pretty] md:text-[18px]">{sub}</p>}
    </div>
  );
}

/* 单条成片：视频静音循环(尊重减少动态效果),图片直接显示 */
function Media({ s, active = true, className = "" }: { s: Sample; active?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [active]);
  if (s.kind === "video") return <video ref={ref} src={s.src} poster={s.poster} muted loop playsInline preload="metadata" aria-label={s.alt} className={`size-full object-cover ${className}`} />;
  if (s.kind === "audio")
    return (
      <div className={`flex size-full flex-col justify-end bg-[#1C1C1C] p-6 ${className}`}>
        <p className="text-[15px] font-bold leading-snug text-white">{s.alt}</p>
        {s.prompt && <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[#9F9F9F]">{s.prompt}</p>}
        <audio src={s.src} controls className="mt-4 w-full" />
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={s.src} alt={s.alt} loading="lazy" className={`size-full object-cover ${className}`} />;
}

/* 通栏成片舞台(Gemini 的大轮播):一次一条，左右切换 + 圆点;下面是这条成片的真实提示词 */
function Stage({ samples, name }: { samples: Sample[]; name: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const s = samples[i];
  const n = samples.length;
  const tall = ratioOf(s.aspect) < 1;
  return (
    <div className="mx-auto max-w-[1080px]" aria-roledescription="carousel" aria-label={`${name} examples`}>
      <div className="relative flex h-[min(72vh,640px)] items-center justify-center overflow-hidden rounded-[28px] bg-[#111]">
        {/* 竖片放在居中舞台里，两侧用同一画面的模糊放大做底，避免大块黑边 */}
        {tall && s.poster && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.poster} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-35 blur-2xl" />
        )}
        {tall && !s.poster && s.kind === "image" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-35 blur-2xl" />
        )}
        <div className="relative h-full overflow-hidden rounded-[20px] shadow-[0_30px_80px_rgba(0,0,0,0.5)]" style={{ aspectRatio: `${ratioOf(s.aspect)}`, maxWidth: "100%" }} aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}>
          <Media key={s.src} s={s} active={!paused} />
        </div>
        {n > 1 && (
          <>
            <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous example" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:left-5">
              <ArrowLeft className="size-5" />
            </button>
            <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next example" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:right-5">
              <ArrowRight className="size-5" />
            </button>
          </>
        )}
        {s.kind === "video" && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play video" : "Pause video"} className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        )}
      </div>
      {n > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {samples.map((x, k) => (
            <button key={x.src} type="button" onClick={() => setI(k)} aria-label={`Show example ${k + 1}`} aria-current={k === i || undefined} className="grid h-6 place-items-center px-1">
              <span className={`block h-2 rounded-full transition-all ${k === i ? "w-8 bg-[#FF744D]" : "w-2 bg-white/30 hover:bg-white/60"}`} />
            </button>
          ))}
        </div>
      )}
      <p className="mx-auto mt-5 max-w-[48rem] text-center text-[14px] leading-relaxed text-[#9F9F9F]">
        Made with {name} on BuzzVideo{s.alt ? `: ${s.alt.charAt(0).toLowerCase()}${s.alt.slice(1)}` : ""}.
      </p>
    </div>
  );
}

function CopyPrompt({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-white/20"
    >
      {done ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {done ? "Copied" : "Copy prompt"}
    </button>
  );
}

type Feature = { key: string; top: string; accent: string; body: string };

/** 个别模型页首屏要对调位置的两张图(下标按槽位：0 最左、1 左内、2 正中、3 右内、4 最右) */
/** 把长提示词缩成首屏能打出来的一段(≤240 字符):按句子取开头，不在引号中间断开;
    依赖参考图 / 首帧的提示词(单独看不成立)返回空串，这张图留在首屏但不打字 */
function heroShort(raw: string): string {
  const p = raw.replace(/\s+/g, " ").trim();
  if (p.length <= 240) return p;
  const parts = p.split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“])/);
  let out = "";
  let best = "";
  for (const s of parts) {
    if (out.length + s.length + 1 > 240) break;
    out = `${out} ${s}`.trim();
    const quotes = (out.match(/"/g) ?? []).length;
    if (quotes % 2 === 0 && !/\b(e\.g|i\.e|vs|approx)\.$/.test(out) && !/[:,]$/.test(out)) best = out;
  }
  /* 开头几句太短(只交代了画幅 / 场景)或第一句就超长：改在 240 字符内最后一个逗号 / 分号处收住，引号要成对 */
  if (best.length < 120) {
    const cut = p.slice(0, 238);
    for (let i = cut.length - 1; i > 100; i--) {
      if ((cut[i] === "," || cut[i] === ";") && cut[i + 1] === " " && (cut.slice(0, i).match(/"/g) ?? []).length % 2 === 0 && !/\([^)]*$/.test(cut.slice(0, i))) {
        best = `${cut.slice(0, i)}.`;
        break;
      }
    }
  }
  if (best.length < 60) return "";
  if (/reference image|uploaded|this frame|the image as|same .{0,30} as (in )?the|continue from|keep the image/i.test(best)) return "";
  return best;
}

/** 首屏图的短提示词(≤240 字符),键是文件名(不带扩展名)。没配的模型沿用原始提示词 */
const SEEDANCE_HERO_PROMPTS: Record<string, string> = {
  "sd26-cloaks": "Figures in red cloaks stand in the snow around one glowing white tree, between giant stone faces. Crane back until they are tiny, then reveal it is all playing on a screen.",
  "sd26-surf": "Sunrise surf session in three shots. A surfer paddles out, drops into a green wave, then crouches inside the barrel with one hand on the water.",
  "sd26-skaters": "Pairs figure skating in a packed arena. Macro on a blade cutting the ice, then circle the couple as he lifts her overhead. Blades, crowd and a rising cello.",
  "sd26-eyeshadow": "Luxury makeup ad in a deep red studio. A brush presses into the orange pan, sweeps over a closed lid, and the model holds the palette beside her face.",
  "sd26-pool": "One continuous drone shot. Start straight down on a blue hotel pool with one tiny swimmer, then tilt up and fly forward until the cliffs and the sea fill the frame.",
};
const HERO_SHORT_PROMPTS: Record<string, Record<string, string>> = {
  "seedance-2-6": SEEDANCE_HERO_PROMPTS,
  "seedance-3-0": SEEDANCE_HERO_PROMPTS,
  "kling-4-5": {
    "lp-07-runaway-letter": "Pencil animation on warm white paper. The wind takes a girl's red letter, and she chases it through a hill town down to the sea. Only the letter has color.",
    "lp-08-locker-party": "Live-action headphone ad, 35mm. A girl walks down a dull school hallway, puts on white headphones, and the whole hallway turns into a dance party around her.",
    "lp-01-storm-courier": "Hand-drawn 2D anime. A courier in a yellow raincoat fights a storm serpent on the rooftops with nothing but a red umbrella, then delivers her letter. She says, \"Sorry I'm late.\"",
    "lp-03-skater-knight": "1990s anime. A skateboarder launches off a castle banister at an old knight, who stops him with one hand and never drops his ice cream.",
    "lp-10-ramen-rollers": "TV cartoon with thick outlines. A roller skater carries a full bowl of ramen down a very steep street, dodging everything, without spilling a drop.",
  },
  "nano-banana-3": {
    "lp-h2-poster": "Two-color screen-print poster for a rooftop music night. Headline \"SUNDAY SOUNDS\" in bold navy capitals, a hand holding an orange vinyl record as the setting sun, city skyline below.",
    "lp-h3-can": "Summer drink ad. A hand holds a pink POMELO can against a deep blue sky. On the left, a hand-lettered headline: \"Pink.\" in retro script, \"FIZZY.\" in bold capitals, \"ZERO SUGAR.\" in a pill.",
    "lp-h1-portrait": "Editorial flash portrait of a young woman in a brown leather jacket on a city rooftop at dusk, hair in a low bun, small silver hoops, city lights soft behind her.",
    "lp-h4-stickers": "Nine die-cut stickers on a transparent background: a croissant, a disco ball, an iced matcha, cherries, a flip phone, a chrome sparkle, a banana in sunglasses, a tulip and a speech bubble that says \"ok bye\".",
    "lp-h5-brandkit": "Brand kit flat lay for a café called Fig & Fern: paper bag with an orange fig logo, menu card, business cards and three color swatches labeled with hex codes, on warm off-white paper.",
  },
};
const HERO_SWAP: Record<string, [number, number]> = { "kling-3-0": [0, 3] };
/** 个别模型页首屏固定放哪几条(按文件名，依次占槽位)。2026-11-26 Grok Imagine Video 1.5:左内的唇膏 UGC 穿帮被拿掉，
    换成本模型现成的奶奶滑板，其余四格保持原样 */
/** 示例轮播第一位。2026-11-26 Monica 在 FLUX 3 Max Video 上圈出两只狗的情景喜剧:「这个改成第一位」 */
const EXAMPLE_FIRST: Record<string, string> = { "flux-3-max-video": "ex-lp-sitcom-dogs" };
const HERO_SEQ: Record<string, string[]> = {
  "grok-imagine-video-1-5": ["lp-knight", "ex-lp-grandma-skate", "lp-puppy", "ex-lp-rose-bloom", "ex-lp-pizza-drift"],
  /* 2026-11-26 Monica 画箭头「换顺序」:Seedream 5.5 抹茶蛋糕和模特对调(蛋糕最左、模特左内),耳机在正中 */
  "seedream-5-5": ["3", "1", "lp-headphones"],
  /* GPT Image 2.6 Flare:贴纸挪到正中(输入框里的提示词就是它) */
  "gpt-image-2-6-flare": ["lp-camera", "ex-lp-brand-kit", "lp-stickers"],
};
/** 个别模型页首屏整体重排：数组第 i 项 = 新槽位 i 放原来第几张。
    2026-11-26 Monica 在 MiniMax H3 首屏画箭头「换位置」,确认是每张往右挪一格、最右的牛油果绕到最左 */
/* MiniMax H3 Max(同日):柯基挪到正中，正中的跑步镜头挪到右内，蜡烛顺延到最右 */
/* FLUX 3 Max Video(同日):汉堡挪到正中，纸杯蛋糕挪到右内，正中的电脑顺延到最右 */
/** 整页素材按位置写死(文件名不带扩展名)。2026-12-07 HappyWan:21 条素材是照「什么位置拍什么」的方案逐条生成剪辑的，
    功能行 / 用途行按 key(功能 key 或用途标题)对号入座，不走顺序分配 */
/** 成片不是在 BuzzVideo 上生成的模型(BuzzVideo 还没接入，直接用厂商 / fal 接口出的片):文案不写「on BuzzVideo」。接入后删掉对应项 */
const OFFSITE = new Set(["kling-4-5"]);
/** 模型卡不放的片子：2.6 页的后台长镜头、雨巷打斗 2026-12-16 Monica 圈出要换，底部模型卡也不再放同一段画面 */
const CARD_SKIP: Record<string, string[]> = { "seedance-2-6": ["lp-one-take", "lp-rain-duel"], "seedance-3-0": ["sd26-cloaks", "sd26-surf", "sd26-skaters", "sd26-eyeshadow", "sd26-pool", "sd26-soda"] /* 首屏和示例已经用了 */ };
/** 「How to write a prompt」旁边的示例：要照左边的要点写 */
const PROMPT_EXAMPLES: Record<string, string[]> = {
  "seedance-2-6": [
    "A pastry chef in a white apron lifts a glass dome off a chocolate tart, and steam rolls across the marble counter. The camera pushes in slowly from waist height to a close-up of the glossy top. Warm morning window light, calm and quiet. 8 s, 16:9. Sound: a soft clink of glass, no music.",
    "The woman in image 1 walks out of a hotel lobby with the bag in image 2 on her shoulder. One continuous tracking shot beside her, then the camera circles to the front as she stops and smiles. Late afternoon sun, light wind in her hair. 12 s, 16:9. Keep her face and the bag logo exactly as in the images.",
  ],
  "seedance-3-0": [
    "Scene 1, a small bakery before sunrise. MAYA: early thirties, curly black hair, flour on a blue apron.\nShot 1, 0-4 s: wide, Maya pulls a tray from the oven. Slow push in.\nShot 2, 4-8 s: over her shoulder, a man knocks on the glass door.\nShot 3, 8-12 s: close-up. Maya, in English: \"We open at seven.\"",
    "Scene 2, the same bakery, noon. Maya wears the same blue apron.\nShot 1, 0-5 s: pan left along a line of customers to the counter.\nShot 2, 5-9 s: the man from the morning, in Japanese: \"\u7d04\u675f\u901a\u308a\u3001\u6765\u307e\u3057\u305f\u3002\"\nShot 3, 9-12 s: push in on Maya as she laughs.",
  ],
};
type Pinned = { hero: string[]; examples: string[]; step: string; rows: Record<string, string> };
const PINNED: Record<string, Pinned> = {
  "seedance-2-6": { /* 2026-12-16:官方片来自 Dreamina 的 2.6 / 2.5 页和字节 Seed 的 2.0 发布文，其余是素材库里 Seedance 2.0 / 2.5 的成片;没有一条是 2.6 生成的，页面上写明了。接入后换成 2.6 的成片 */
    hero: ["sd26-cloaks", "sd26-surf", "sd26-skaters", "sd26-eyeshadow", "sd26-pool"] /* 汽水片的大字在最右会被切掉，只放示例 */,
    examples: ["sd26-skaters", "sd26-eyeshadow", "sd26-soda", "sd26-cloaks", "sd26-surf", "sd26-pool"],
    step: "sd26-balloons",
    rows: {
      duration: "sd26-opera",
      refs: "sd26-concert",
      motion: "sd26-bamboo-duel",
      edit: "sd26-edit-sofa" /* Monica 同日:用之前后期做好的那条(选框 + 提示词) */,
      extend: "sd26-cafe-extend" /* 原片 + 续写拼在一起，左上角标出哪段是加的 */,
      "Short dramas and story scenes": "sd26-barbershop",
      "Food and product close-ups": "sd26-burger",
      "Fashion and campaign films": "sd26-desert-silk",
      "Creator-style ads": "sd26-bag-selfie",
    },
  },
  "seedance-3-0": {
    hero: ["sd26-cloaks", "sd26-surf", "sd26-skaters", "sd26-eyeshadow", "sd26-pool"] /* 2026-12-16 Monica:首屏和 2.6 用一样的五条 */,
    examples: ["sd26-skaters", "sd26-eyeshadow", "sd26-soda", "sd26-cloaks", "sd26-surf", "sd26-pool"] /* 同日:示例也和 2.6 一样 */,
    step: "sd30-yellow-dress",
    rows: {
      length: "sd30-knight",
      control: "sd30-previs",
      memory: "sd30-kitchen",
      speech: "sd30-podcast",
      look: "sd30-jazz-club",
      inputs: "sd30-umbrella" /* 同日:和第 3 步的片子对调 */,
      "Full short drama episodes": "sd30-cafe-note",
      "Ads with every cutdown": "sd30-sneakers",
      "Game cutscenes and trailers": "sd30-mecha",
      "Lessons and product tours": "sd30-home-tour",
    },
  },
  "kling-4-5": { /* 2026-12-15:成片直接用 1080p 原片(Monica「不用压」),文件在 assets.presslogic.com,所以按封面文件名对号;
       辣椒油广告只出现在 draft 那条(480p 草稿 / 1080p 成片左右对照),首屏不再放，避免同页重复 */
    hero: ["lp-07-runaway-letter", "lp-08-locker-party", "lp-01-storm-courier", "lp-03-skater-knight", "lp-10-ramen-rollers"],
    examples: ["lp-02-lemon-plunge", "lp-06-sour-splash", "lp-01-storm-courier", "lp-11-bus-stop-shoes", "lp-10-ramen-rollers", "lp-09-clay-karaoke"],
    step: "lp-04-neon-pingpong",
    rows: {
      duration: "lp-12-laundromat-ghost",
      frames: "lp-13-train-heist",
      draft: "lp-14-draft-vs-1080p",
      camera: "lp-15-market-chase",
      dialogue: "lp-16-classroom-duet",
      "Anime series and fight scenes": "lp-17-claw-duel",
      "3D characters and mascots": "lp-18-hamster-bakery",
      "Cartoon shorts in any style": "lp-19-style-shift-cafeteria",
      "Action and mecha scenes": "lp-20-harbor-diver",
    },
  },
  "nano-banana-3": { /* 2026-12-09:23 条素材照「什么位置放什么」的方案用 Nano Banana 3(UAT 接口)逐条生成;功能行 / 用途行是底图 + 代码合成(工程在 ~/Desktop/官网素材工程/16-nano-banana-3/) */
    hero: ["lp-h2-poster", "lp-h3-can", "lp-h1-portrait", "lp-h4-stickers", "lp-h5-brandkit"],
    examples: ["lp-e4-editorial", "lp-e1-tins", "lp-e2-infographic", "lp-e3-busstop", "lp-e5-papercraft", "lp-e6-coast"],
    step: "lp-s1-market",
    rows: {
      edit: "lp-f-edit",
      layers: "lp-f-layers",
      svg: "lp-f-svg",
      brand: "lp-f-brand",
      text: "lp-f-text",
      refs: "lp-f-refs",
      res: "lp-f-res",
      "Product ads that stay on brand": "lp-u1-launch",
      "One ad, localized for each market": "lp-u2-languages",
      "Fast edits on approved visuals": "lp-u3-revision",
      "Stickers, cutouts and design assets": "lp-u4-stickers",
    },
  },
  happywan: { /* 2026-12-07 Monica 两轮箭头：恋综到正中(和提示词对应)、KTV 打戏左内;再把示例区的东京街头、狼人、动漫冰龙放到首屏最左、右内、最右;示例区保持原样不换(她说首屏和示例区可以重复) */
    hero: ["lp-e4-tokyo", "lp-h3-ktv", "lp-h4-recouple", "lp-e1-wolf", "lp-e6-anime"],
    examples: ["lp-e1-wolf", "lp-e2-podcast", "lp-e3-volta", "lp-e4-tokyo", "lp-e5-janitor", "lp-e6-anime", "lp-h2-asmr", "lp-h1-gummy", "lp-h5-stag"],
    step: "lp-s3-beach",
    rows: {
      duration: "lp-f1-one-take",
      refs: "lp-f2-doors",
      edit: "lp-f3-edit",
      cinematic: "lp-f4-subway",
      acting: "lp-f5-diner",
      "Live-action short dramas": "lp-u1-heiress",
      "Product ads and brand films": "lp-u2-fooh",
      "Multi-character scenes": "lp-u3-nye",
      "Fast revisions for client work": "lp-u4-revision",
    },
  },
};
const HERO_ORDER: Record<string, number[]> = { "minimax-h3": [4, 0, 1, 2, 3], "minimax-h3-max": [0, 1, 4, 2, 3], "flux-3-max-video": [0, 1, 3, 4, 2] }; /* Muse Image(同日 Monica 箭头:肉桂卷海报到正中、绿叶到左内)由 heroPics 的通用规则直接排出来，不用单独指定 */

/* 个别模型的能力段手写文案(参数之外的卖点来自该模型公开资料) */
/* 个别模型的能力段整段手写(2026-12-07 Monica:HappyWan 的 Key features 照 openart.ai/ai-model/happy-wan 的五条做，一模一样;文案自己写，不照抄) */
const FEATURE_SUB: Record<string, string> = {
  "seedance-2-6": "Seedance 2.6 improves motion, long shots, reference matching and editing. The clips below show each idea with earlier Seedance models.",
  "seedance-3-0": "Seedance 3.0 is built for long stories: scenes of 10 minutes or more, camera moves in plain language and the same cast throughout. The clips below show each idea with earlier Seedance models.",
  "kling-4-5": "Kling 4.5 is built for stories with movement: longer clips, a first and last frame you choose, and a draft you can check before the 1080p render.",
  "nano-banana-3": "Nano Banana 3 is Google's image model for precise work: it edits one part of an image, splits it into layers and keeps your brand colors, text and subjects consistent at up to 8K.",
  happywan: "HappyWan brings Alibaba's HappyHorse and Wan teams together in one video model, with 45-second generation, 70 references and precise video editing.",
};
const FEATURE_LIST: Record<string, Feature[]> = {
  /* Seedance 2.6(2026-12-16):五条照官方公布的提升方向(长镜头、参考、高动态、编辑、延长);数字来自第三方，见 model-facts.ts */
  "seedance-2-6": [
    {
      key: "duration",
      top: "Stay in one shot",
      accent: "for up to 30 seconds.",
      body: "Seedance 2.6 makes clips from 4 to 30 seconds, so a scene can play out without a cut. Here one camera move circles three opera performers for 20 seconds: a sleeve wipes the frame, the next performer appears, and it ends wide on the full stage. Write the route in order, name what the camera passes, and add \"one continuous take, no cuts\".",
    },
    {
      key: "refs",
      top: "Bring your own cast,",
      accent: "set and sound.",
      body: "Add up to 50 references to one video: 30 images, 10 videos and 10 audio clips. This concert began as a stack of pictures, with one for the hall and one for each performer. Tell the model what each file is for, such as \"image 1 is the hall, image 2 is the singer\", and keep the same set for the next video.",
    },
    {
      key: "motion",
      top: "Fast action",
      accent: "that stays readable.",
      body: "ByteDance names high-speed motion as one of the main improvements in Seedance 2.6. This duel works because each shot has one clear move: the wait, the charge, the clash. Say where the weight goes and how the move ends, then hold a beat of stillness, like the rain hanging around the blades, so viewers can follow.",
    },
    {
      key: "edit",
      top: "Change one thing,",
      accent: "keep the rest.",
      body: "The grey sofa turns pink, then cognac, then emerald. The cushions change, then the whole room becomes a garden. The camera and the furniture layout stay where they were. Upload a finished video, name the one thing to replace and list what must not move. It saves a reshoot when a client asks for another color, product or background.",
    },
    {
      key: "extend",
      top: "Keep the scene going",
      accent: "after the last frame.",
      body: "Upload a clip and describe what happens next. The first five seconds end as she pulls out a chair at the cafe. The added five bring the waiter, the latte and a slow push toward the cup, in the same street and the same light. Use it to give an ad a proper ending, or to build a longer scene one step at a time.",
    },
  ],
  /* Seedance 3.0(2026-12-16):六条照微信百科词条(超长单次生成 / 导演级运镜 / 叙事记忆链 / 四语口型 / 内置调色 + 4K / 多模态输入);Monica 同日定「就当成已经发布在做」,不写 reported;官方还没公布，上线前逐条核对 */
  "seedance-3-0": [
    {
      key: "length",
      top: "From a clip",
      accent: "to a whole episode.",
      body: "Seedance 3.0 generates more than 10 minutes of video in one go, where Seedance 2.6 stops at 30 seconds. This 12-second fantasy already has a setup, a turn and an ending: a knight crosses the forest, finds the woman he came for, and watches her change. With 3.0 it can grow into the full episode, with no clips to stitch together.",
    },
    {
      key: "control",
      top: "Direct with words",
      accent: "or a rough block-out.",
      body: "Write \"push in slowly\", \"pan left\" or \"over her shoulder, then cut to him\", and the model follows it like a camera crew. It also reads a storyboard. In this clip, plain blocks set the camera path first, and the finished animation follows the same route.",
    },
    {
      key: "memory",
      top: "The same people",
      accent: "from start to finish.",
      body: "Long stories fall apart when a sweater changes color halfway through. Seedance 3.0 uses a narrative memory chain, which keeps track of faces, clothes and rooms from scene to scene. Two people dancing in their kitchen are still the same two people ten minutes later.",
    },
    {
      key: "speech",
      top: "Dialogue in",
      accent: "four languages.",
      body: "Voices, sound effects and music come with the picture. Characters speak English, Chinese, Japanese and Korean, with lip sync matched to each speech sound, plus laughter, crying and breaths between the lines. One script can run in several markets with the same cast.",
    },
    {
      key: "look",
      top: "Pick a film look",
      accent: "before you render.",
      body: "Color grading is usually the last step. Seedance 3.0 has built-in looks, such as classic film stock, wide-screen cinema and streaming drama, with output at up to 4K. Choose the mood of the gold jazz club first, and every shot comes out in that light.",
    },
    {
      key: "inputs",
      top: "Start from a photo,",
      accent: "a clip or a song.",
      body: "Text, images, video and audio all work as inputs. Take this short: a picture of the woman sets the trench coat and the red umbrella, and a piece of music sets when the umbrella snaps open and the petals fly. Add a rough video if you want to lock the movement, then describe how the pieces fit together.",
    },
  ],
  "kling-4-5": [
    {
      key: "duration",
      top: "Tell a whole story",
      accent: "in 45 seconds.",
      body: "Kling 4.5 makes videos from 3 to 45 seconds in one generation, long enough for a beginning, a twist and an ending. This short about a laundromat owner and a lost little ghost has ten shots and follows the same two characters from the first night to the last. Write the prompt as a shot list with a time range for each shot, and the pacing follows it.",
    },
    {
      key: "frames",
      top: "Set the first frame",
      accent: "and the last.",
      body: "Upload the image you want to open on, the image you want to end on, or both, and describe what happens in between. This heist starts on a train roof and lands on a station platform, with the same scarf, catsuit and drawing style all the way through. Use it to end an ad on your exact product shot, or to join one clip to the next.",
    },
    {
      key: "draft",
      top: "Draft at 480p,",
      accent: "finish at 1080p.",
      body: "Check the idea as a 480p draft first. When it works, render the same draft at 1080p: the story, the timing and the camera stay put, and the lines and textures come out sharper. You only pay for full quality on the version you plan to post. The clip here shows one video at both settings, with the draft on the left.",
    },
    {
      key: "camera",
      top: "One camera move,",
      accent: "no cuts.",
      body: "Give the camera its own directions and Kling 4.5 follows the route. In this market race it pulls back from a cinnamon roll, swings behind two kids, drops to street level and circles the stall, all in a single shot. Write the path in order with times, and say \"one continuous camera move with no cuts\" so the scene never jumps.",
    },
    {
      key: "dialogue",
      top: "Characters who talk,",
      accent: "with sound built in.",
      body: "Kling 4.5 generates voices, music and sound effects together with the picture. In this classroom scene one friend speaks English and the other answers in Japanese, each with her own voice. Put the exact line in quotes, name who says it, and list the background sounds at the end of the prompt. Every clip comes with audio.",
    },
  ],
  /* Nano Banana 3(2026-12-09):七条照 Google DeepMind 模型页的主打能力排(局部编辑 → 拆层 → 品牌控制 → 文字和多语言 → 主体一致 → 分辨率);文案自己写，参数按官方 API 文档 */
  "nano-banana-3": [
    {
      key: "edit",
      top: "Edit just the part",
      accent: "you want.",
      body: "Nano Banana 3 changes the part of an image you point to and keeps the rest as it was. Swap a product color, replace a prop or fix one word on a label, and the lighting, the framing and the rest of the picture stay as they were. Keep refining the same image step by step: each round changes one thing, so an approved layout stays put while you polish the details.",
    },
    {
      key: "layers",
      top: "Split an image",
      accent: "into layers.",
      body: "The model separates a flat image into 3 to 6 layers: the background, each main element and the text. Move a layer, remove it, or export it on a transparent background as a clean PNG. A finished ad becomes a set of parts again, so a designer can lift the product out for a new layout or remove the headline to get the image without text.",
    },
    {
      key: "svg",
      top: "Layered SVG",
      accent: "with live, editable text.",
      body: "Ask Nano Banana 3 for an SVG and you get a layered, self-contained vector file in place of a flat picture. The headline stays live text, so you can fix a typo or swap the copy in a design tool, and each element sits in its own group. Move the vase, recolor the shelf or hide the shadow without redrawing anything, so the file is ready for a designer to finish.",
    },
    {
      key: "brand",
      top: "Stay on brand",
      accent: "with hex colors and type style.",
      body: "Set colors with hex codes and describe the font style in your prompt, and the model follows them. Add your logo, palette and past visuals as references, and it carries the same look from one image to the next. A full campaign set, from the square post to the wide banner, matches the brand system without a manual color fix on every file.",
    },
    {
      key: "text",
      top: "Crisp text",
      accent: "in the language you need.",
      body: "It renders sharp, readable text, from a poster headline down to the fine print on a label. Ask it to swap the copy into another language and it rewrites the words inside the image while the layout, type style and artwork stay in place. One approved design becomes a Spanish, French or Japanese version without rebuilding it.",
    },
    {
      key: "refs",
      top: "Up to 14 references,",
      accent: "one consistent subject.",
      body: "Add up to 14 reference images to one Nano Banana 3 generation. It keeps a character's face and outfit or a product's shape and label consistent across edits, camera angles and scenes. One product photo is enough to start: show a serum bottle on a bathroom shelf, in a model's hand and on a street ad, and it reads as the same bottle each time.",
    },
    {
      key: "res",
      top: "Production-ready output",
      accent: "up to 8K.",
      body: "Choose 1K, 2K, 4K or 8K for each image. Draft ideas at 1K, then render the final at 4K or 8K for print, out-of-home and large screens, where lighting, texture and small text still hold up. Switch between 14 aspect ratios, from 9:16 stories to 21:9 banners and extra-wide 8:1 strips, so each format is generated at its own size, not cropped from another.",
    },
  ],
  happywan: [
    {
      key: "duration",
      top: "Make native",
      accent: "45-second videos.",
      body: "HappyWan makes a video of up to 45 seconds in one generation, long enough to hold a whole scene from the first line of dialogue to the last. You get one continuous clip with no seams from stitched shorts, so the setting, the action and every character stay the same in every frame. It is the long-form video generator for stories that need room to play out.",
    },
    {
      key: "refs",
      top: "Up to 70 omni-modal",
      accent: "references.",
      body: "Add up to 70 references to one HappyWan video: 50 images, 10 videos and 10 audio clips. Give each character, outfit, product and location its own reference, and HappyWan keeps all of them the same from the first second to the last. References can be faces, whole scenes, plain 3D models or a storyboard grid, so it fits any job that has to match a brief. You spend fewer tries fixing a face or an outfit that changed halfway through.",
    },
    {
      key: "edit",
      top: "Change one moment or area",
      accent: "without starting over.",
      body: "Edit part of a HappyWan video instead of generating it again. Pick a moment on the timeline or an area of the frame, type the change, and make several changes in one edit. Everything you did not select stays exactly as it was, even on long clips with fast cuts and many references. Swap a background, relight a shot or replace a face without remaking the whole scene.",
    },
    {
      key: "cinematic",
      top: "Cinematic lighting,",
      accent: "smooth camera moves.",
      body: "HappyWan lights each shot with more polish and renders cleaner detail than earlier HappyHorse and Wan models, and its camera moves glide. A slow push in on an actor's face stays steady from start to finish, in live action or a stylized look. Choose 480p, 720p or 1080p for each video: test the shot at a lower setting, then render the final cut at 1080p.",
    },
    {
      key: "acting",
      top: "Realistic characters",
      accent: "who act.",
      body: "Characters in HappyWan look more lifelike and play emotion better than in earlier HappyHorse and Wan models. A smile or a pause before a line comes through on screen, and characters can speak in dozens of languages and dialects, with music and on-screen text to match. That matters most in live-action short dramas, where viewers watch faces up close: an argument between two people in a kitchen plays like a real scene.",
    },
  ],
};

/* 能力段：标题写成搜索说法，全部从核实过的参数拼，不写参数之外的宣传话 */
function featuresOf(d: ModelPageData): Feature[] {
  const { m, f } = d;
  if (FEATURE_LIST[m.slug]) return FEATURE_LIST[m.slug];
  const out: Feature[] = [];
  const res = f?.resolutions ?? [];
  const refs = f?.refs;
  const ratios = (f?.ratios ?? []).filter((r) => /\d/.test(r));
  const top = res.length ? res[res.length - 1].replace(/^(\d+)P$/, "$1p") : undefined;
  /* 2026-11-26 Monica:「这一块的描述写的太少了」→ 每条从 1 句扩到 2–3 句：参数 + 怎么用 + 什么场景。仍只写参数推得出的事实 */
  if (m.type === "video" && f?.durations)
    out.push({
      key: "duration",
      top: `Up to ${f.durations[1]} seconds`,
      accent: "in one take.",
      body: `${m.name} makes clips from ${f.durations[0]} to ${f.durations[1]} seconds in a single generation, so a hook, a product reveal or a full line of dialogue can play out in one continuous shot instead of being stitched from short pieces. Pick the length before you generate and the credit price updates with it. Draft a shorter clip to check the motion, then render the full length once the shot works.`,
    });
  if (refs?.images && refs.images > 1) {
    const extra = [refs.videos ? "reference videos show the motion or camera move to follow" : "", refs.audios ? "audio clips give it a voice, beat or music to match" : ""].filter(Boolean);
    out.push({
      key: "refs",
      top: `${refs.images} reference images.`,
      accent: m.type === "video" ? "One consistent look." : "One consistent product.",
      body: `Add up to ${refs.images} images${refs.videos ? `, ${refs.videos} videos` : ""}${refs.audios ? ` and ${refs.audios} audio clips` : ""} to one prompt. Images lock in what must not change, such as a product's label and shape, a person's face and outfit, or a brand's colors and style${extra.length ? `; ${extra.join(", and ")}` : ""}. Use the same references across a batch and every ${m.type === "video" ? "clip" : "image"} in the campaign keeps one consistent look.`,
    });
  }
  const quality = /Low|Medium|High/i.test(res.join());
  if (top)
    out.push(
      quality
        ? {
            key: "res",
            top: `${res.length} quality levels.`,
            accent: "Draft low, finish high.",
            body: `Choose ${res.join(", ")}. Lower levels cost fewer credits, so use them to try prompts, layouts and references while you are still exploring. Switch to the top level for the image you will publish; the prompt and references carry over, so you only change one setting.`,
          }
        : {
            key: "res",
            top: `Up to ${top}.`,
            accent: "Draft low, finish sharp.",
            body: `Generate at ${res.map((r) => r.replace(/^(\d+)P$/, "$1p")).join(", ")}. Lower settings cost fewer credits, so test the prompt, motion and framing there first, then render the keeper at ${top}.${/1080|2K|4K/i.test(top) ? " 1080p is the resolution TikTok, Instagram Reels and YouTube Shorts recommend for vertical video, so the final file is ready to upload." : ""}`,
          },
    );
  /* 2026-11-26 透明背景(接口有 background=transparent 的 5 个图片模型):单独一段，写成 AI 搜索好引用的事实句 */
  if (m.type === "image" && f?.notes?.some((n) => /transparent/i.test(n)))
    out.push({
      key: "transparent",
      top: "Transparent PNG,",
      accent: "real alpha channel.",
      body: `${m.name} can generate an image straight onto a transparent background and save it as a PNG with a real alpha channel. There is no background-removal step afterwards, so you get no white halo around the edges, and see-through parts such as glass, smoke and fine hair keep their soft, semi-transparent look. Ask for a transparent background in the prompt, then place the result on any banner, slide or product page.`,
    });
  void ratios;
  if (m.type === "video" && f)
    out.push({
      key: "sound",
      top: f.soundOff ? "Native audio," : "Sound built in,",
      accent: f.soundOff ? "on or off." : "every clip.",
      body: f.soundOff
        ? `${m.name} generates sound together with the picture, timed to what happens on screen, and you can describe the sound you want in the prompt. Keep it for social clips that play with sound on, or switch audio off when you plan to add your own voiceover and licensed music in an editor.`
        : `${m.name} generates sound together with the picture, timed to what happens on screen, so every clip comes out with audio already in sync. Describe the sound you want in the prompt, such as ambience, an effect or the mood of the music, instead of adding it in an editor afterwards.`,
    });
  return out;
}

export function ModelTemplate({ d, onLink }: { d: ModelPageData; onLink: OnLink }) {
  const { m, f } = d;
  const isNew = m.release !== "live";
  const clipModel = EARLIER[m.slug] ?? m.name;
  const samples = mediaOf(m.slug);
  const own: Pic[] = useMemo(() => [...pageMedia(m.slug), ...samples.map((s) => ({ ...s, model: clipModel, modelSlug: m.slug }))], [m.slug, clipModel, samples]); /* 2026-11-25 本页专属配图排最前 */
  const visual = own.filter((s) => s.kind !== "audio");
  /* 2026-11-26 Monica:「同一个落地页里面不要出现一样的素材」—— 本模型自己的素材按顺序各用一次，不借别的模型的素材:
     首屏 5 → 示例轮播 6 → 使用步骤 1 → Key features / Best uses;用完的位置放参数图形卡(SpecTile)。每个模型补到 12 条就能放满 */
  /* 2026-11-26 Monica 在 Nano Banana Pro 首屏圈出 4 张同一瓶香水:「首屏不要放一样的素材，下面也不要重复」——
     首屏 5 张每个主体(同一产品 / 场景的变体算一个)只放一张，本模型主体不够时用同类别的其他成片补(不带提示词，不打进输入框);
     剩下的本模型素材错开主体排：示例轮播 6 → 使用步骤 1 → Key features / Best uses,整页同一文件只用一次 */
  const pin = PINNED[m.slug];
  const byName = (n: string) => own.find((x) => x.src.endsWith(`/${n}.mp4`) || x.src.endsWith(`/${n}.webp`) || !!x.poster?.endsWith(`/${n}.webp`)); /* 成片放在素材域名时按封面文件名找 */
  const alloc = useMemo(() => {
    if (pin) {
      const list = (ns: string[]) => ns.map(byName).filter((x): x is Pic => !!x);
      const hero = list(pin.hero);
      return { hero, examples: list(pin.examples), step: byName(pin.step), rest: [] as Pic[], heroSrc: hero.flatMap((x) => (x.poster ? [x.src, x.poster] : [x.src])) };
    }
    const L = pageLedger();
    const seq = HERO_SEQ[m.slug];
    const rank = (x: Pic) => { const i = seq ? seq.findIndex((n) => x.src.endsWith(`/${n}.mp4`) || x.src.endsWith(`/${n}.webp`)) : -1; return i < 0 ? 99 : i; };
    const V = own.filter((s) => s.kind !== "audio").map((x, i) => [x, i] as const).sort((p, q) => rank(p[0]) - rank(q[0]) || p[1] - q[1]).map(([x]) => x);
    const mine = new Set(V.map((x) => x.src));
    const hero = m.type === "audio" ? [] : heroPics(m.type, V, 5, m.slug, L).map((p) => (mine.has(p.src) ? p : { ...p, prompt: "" }));
    const R0 = spreadSubjects(V.filter((p) => !L.has(p)));
    /* 2026-11-26 Monica 在 Muse Image 圈出「Ads and product visuals」配的竖版文字海报被裁得只剩半个单词:「这个图配的不好，再选一个拿来用」——
       Key features / Best uses 的配图框是 16:9,竖图进去会被裁掉大半。示例轮播按原比例完整显示，所以竖的、方的先给轮播，横的留给下面的图文行 */
    const ar = (x: Pic) => { const [w, h] = (x.aspect ?? "1:1").split(":").map(Number); return w && h ? w / h : 1; };
    const R = R0.map((x, k) => [x, k] as const).sort((p, q) => ar(p[0]) - ar(q[0]) || p[1] - q[1]).map(([x]) => x);
    const examples = R.slice(0, 6);
    /* 个别模型页示例轮播指定哪条排第一(只在这 6 条里挪位置，不换素材) */
    const lead = EXAMPLE_FIRST[m.slug];
    const li = lead ? examples.findIndex((x) => x.src.endsWith(`/${lead}.mp4`) || x.src.endsWith(`/${lead}.webp`)) : -1;
    if (li > 0) examples.unshift(...examples.splice(li, 1));
    const step = R[6];
    return { hero, examples, step, rest: R.slice(7), heroSrc: hero.flatMap((x) => (x.poster ? [x.src, x.poster] : [x.src])) };
  }, [own, m.type, m.slug]);
  const features = useMemo(() => featuresOf(d), [d]);
  const a = (label: string, rawHref: string, status = statusOf(resolveHref(rawHref)), href = resolveHref(rawHref)) => ({
    href,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      go(href, status, label, onLink);
    },
  });
  /* 落地页按钮带人进产品里的这个模型(照 Higgsfield:Header 也直接进工具) */
  const enter = () => {
    const app = appOf(modelHref(m.slug));
    if (app) window.location.href = app;
    else go("/", statusOf("/"), isNew ? "BuzzVideo" : m.name, onLink);
  };
  const toTool = { href: modelHref(m.slug), onClick: (e: React.MouseEvent) => (e.preventDefault(), enter()) };
  const withPrompts = own.filter((s) => s.prompt);
  const siblings = MODELS.filter((x) => x.slug !== m.slug && x.type === m.type);
  const chips = [
    m.name,
    m.type === "video" && f?.durations ? `${Math.min(10, f.durations[1])} s` : undefined,
    samples[0]?.aspect ?? f?.ratios?.find((r) => r === "9:16") ?? f?.ratios?.find((r) => /\d/.test(r)),
    f?.resolutions?.length ? f.resolutions[Math.min(1, f.resolutions.length - 1)].replace(/^(\d+)P$/, "$1p") : undefined,
  ].filter(Boolean) as string[];
  const [prompt, setPrompt] = useState(withPrompts[0]?.prompt ?? "");
  const placeholder = m.type === "video" ? "Describe the video you want to create…" : m.type === "image" ? "Describe the image you want to create…" : f?.audioKind === "music" ? "Describe the track you want…" : f?.audioKind === "sound effects" ? "Describe the sound you want…" : "Paste your script…";
  const hero = useMemo(() => {
    /* 音频模型没有画面素材，首屏沿用图片池;其余只放本模型分到的首屏素材 */
    const h = m.type === "audio" ? heroPics(m.type, own, 12, m.slug) : [...alloc.hero];
    /* 2026-11-26 Monica 在 Kling 3.0 首屏上画箭头「换一下」:最左的餐厅图和右内的背影图对调(槽位顺序：最左、左内、正中、右内、最右) */
    /* 2026-12-09 Monica「模板这个不是都会轮换的吗？」:首屏轮换只打 240 字以内的提示词(oa/hero.tsx PROMPT_MAX),
       素材的原始提示词太长时整页不轮换。这里给首屏图配一句短提示词，只用于首屏打字和轮换，原始提示词不变 */
    const short = HERO_SHORT_PROMPTS[m.slug] ?? {};
    for (let i = 0; i < h.length; i++) {
      const k = Object.keys(short).find((n) => h[i].src.includes(`/${n}.`) || !!h[i].poster?.includes(`/${n}.`));
      /* 手写的短句优先;没有手写的，长提示词自动取开头几句(heroShort),各模型页首屏都能轮换 */
      if (k) h[i] = { ...h[i], prompt: short[k] };
      else if (h[i].prompt && h[i].prompt.length > 240) h[i] = { ...h[i], prompt: heroShort(h[i].prompt) };
    }
    const swap = HERO_SWAP[m.slug];
    if (swap && h[swap[0]] && h[swap[1]]) [h[swap[0]], h[swap[1]]] = [h[swap[1]], h[swap[0]]];
    const order = HERO_ORDER[m.slug];
    if (order && order.every((i) => h[i])) return [...order.map((i) => h[i]), ...h.slice(order.length)];
    return h;
  }, [m.type, m.slug, own, alloc]);
  /* 2026-11-25 音频模型页照 ElevenLabs 单独做首屏和声音板块(../audio/AudioLanding.tsx),下面的 SEO 段不变 */
  const audioKind = m.type === "audio" ? audioKindOf(m.slug) : undefined;
  const lead = HERO_LEADS[m.slug] ?? d.definition.replace(/\s*On BuzzVideo it starts at .*$/, "");
  const comingChip = isNew && (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[13px] font-semibold text-[#E8E8E8] ring-1 ring-white/10">
      <span className="size-1.5 rounded-full bg-[#FFA73C]" />
      Coming next release
    </span>
  );

  const TOC: [string, string][] = (
    [
      ["overview", "Overview"],
      ["prompts", "Prompts"],
      ["features", "Features"],
      ["specs", "Specs & pricing"],
      ["how", "How to use"],
      ["good-for", "Use cases"],
      ["compare", "Compare"],
      ["faq", "FAQ"],
    ] as [string, string][]
  ).filter(([id]) => id !== "compare" || d.matchup.length > 1);

  /* 没有成片时，功能段 / 用途段的画面用真实参数画的图形卡(不借别的模型的图) */
  /* 2026-11-26 Monica:「能听就好了」—— 音频模型页的声波卡挨个接本页的真实样曲 */
  const clips = m.type === "audio" ? Object.values(FILLED[m.slug] ?? {}).map((x) => x.src) : [];
  const clipAt = (i: number) => (clips.length ? clips[i % clips.length] : undefined);
  /* 2026-11-26 Monica:「所有落地页用这种表达都不可以，claude 自己编辑做示意图吧」—— 配图按每一行的主题(功能 key / 用途标题)
     取对应的示意图(FeatureDiagrams),不再按顺序轮流取参数卡，图和旁边文案对得上。音频模型仍用能播放的声波卡 */
  const tile = (i: number, topic: string) => {
    const dk = diagramFor(topic, m, f);
    const kinds = tilesOf(m, f, d.fromCredits);
    return (
      /* 图卡固定深色底(Best uses 是浅色区),16:9 */
      dk ? (
        <div className="aspect-video">
          <FeatureDiagram kind={dk} m={m} f={f} from={d.fromCredits} />
        </div>
      ) : (
      <div className="flex aspect-video items-center justify-center bg-[#111] bg-[radial-gradient(120%_90%_at_10%_0%,rgba(255,116,77,0.22),transparent_60%)] p-4">
        {(
          <div className="h-full w-full max-w-[560px]">
            <SpecTile kind={kinds[i % kinds.length]} m={m} f={f} from={d.fromCredits} samples={[]} audio={clipAt(i + 1)} />
          </div>
        )}
      </div>
      )
    );
  };
  /* 2026-11-26 Monica:「落地页里面的这些地方全部都是 16:9」—— Key features / Best uses 配图统一 16:9(原 4:3) */
  /* 功能行 / 用途行按顺序取剩下的素材，每条只用一次;不够的放示意图 */
  const pic = (i: number, topic: string) => {
    const p = pin ? (pin.rows[topic] ? byName(pin.rows[topic]) : undefined) : alloc.rest[i];
    return p ? <div className="aspect-video"><PicView p={p} /></div> : tile(i, topic);
  };

  /* 抢词页里 2.6 现在就能做的功能行才带去 2.6,其余(超长、记忆、四语、调色)引导留邮箱 */
  /* 按钮带上旁边那条片子自己的提示词，不再统一预填首屏那条 */
  const withOwnPrompt = (key: string) => {
    const f0 = PINNED[m.slug]?.rows[key];
    const p = f0 ? own.find((x) => x.src.includes(`/${f0}.`) || x.poster?.includes(`/${f0}.`))?.prompt : undefined;
    return p ? { href: modelHref(m.slug), onClick: (e: React.MouseEvent) => (e.preventDefault(), openWithPrompt(modelHref(m.slug), p, m.name, onLink)) } : toTool;
  };
  const rows: OARow[] = features.map((ft, i) => ({ key: ft.key, title: `${ft.top} ${ft.accent}`, body: ft.body, media: pic(i, ft.key), cta: { label: isNew ? "Start free" : "Try it now", link: EARLIER[m.slug] ? withOwnPrompt(ft.key) : toTool } }));
  const uses: OARow[] = d.goodFor.map((g, i) => ({ key: g.title, title: g.title, body: g.body || m.desc, media: pic(features.length + i, g.title), cta: { label: isNew ? "Start free" : i === 0 ? `Try ${m.name}` : "Create with this model", link: EARLIER[m.slug] ? withOwnPrompt(g.title) : toTool } })) /* 2026-11-26 SEO 审核：模型名重复过多，用途行只有第一行按钮带模型名 */;

  const typeTools = TOOLS_CONTENT.filter((t) => (m.type === "audio" ? t.group === "Audio" : m.type === "image" ? t.group === "Image" : t.group === "Video" || t.group === "Ads"));
  const toolPool = picker(m.type === "audio" ? picsOf("image") : picsOf(m.type));
  /* 2026-11-26 同一页素材不重复：推荐工具卡 / 推荐模型卡也登记已用的素材，撞了就换下一张 */
  const usedSrc = new Set<string>([...own.flatMap((x) => (x.poster ? [x.src, x.poster] : [x.src])), ...alloc.heroSrc]);
  const fresh = (p?: Pic) => (p && !usedSrc.has(p.src) && !(p.poster && usedSrc.has(p.poster)) ? (usedSrc.add(p.src), p.poster && usedSrc.add(p.poster), p) : undefined);
  const poolNext = () => {
    for (let k = 0; k < 40; k++) {
      const p = fresh(toolPool());
      if (p) return p;
    }
    return undefined;
  };
  /* 2026-11-26 Monica 截图：「More AI image tools」一排连着 4 张都是 LUMEA 精华瓶(几个工具页封面恰好是同一瓶)—— 同一排同一主体只放一次，撞了就从素材池换 */
  const rowSeen = new Set<string>();
  const freshInRow = (p?: Pic) => (p && !rowSeen.has(subjectOf(p)) ? fresh(p) : undefined);
  const nextInRow = () => {
    for (let k = 0; k < 40; k++) {
      const p = poolNext();
      if (!p) return undefined;
      if (!rowSeen.has(subjectOf(p))) return p;
    }
    return undefined;
  };
  const ways: OACard[] = typeTools.slice(0, 8).map((t) => {
    /* 2026-11-27 审图：最后一张「AI Video Generator」卡是整块黑(封面是黑帧)、几张卡把图上的大字裁成半截 —— 先用那个工具落地页自己的切题素材(不用字多的图),再用封面，最后从素材池补 */
    const theirs = pageMedia(t.slug).filter((c) => c.kind !== "audio" && !isTextHeavy(c) && !/-before(-poster)?\./.test(c.src));
    const pic = theirs.map(freshInRow).find(Boolean) ?? freshInRow(t.media ? { kind: t.media.kind, src: t.media.src, poster: t.media.poster, aspect: t.media.aspect, alt: t.media.alt, prompt: "", source: "" } : undefined) ?? nextInRow();
    if (pic) rowSeen.add(subjectOf(pic)); /* 同一排同一主体只放一次 */
    return { key: t.slug, title: t.name, desc: t.h1Tail.charAt(0).toUpperCase() + t.h1Tail.slice(1), pic, link: a(t.name, `/${t.slug}`) };
  });
  /* 2026-11-26 Monica:Seedance 2.5 Flash / 2.0 Fast 卡片点了出错 —— 它们 11-25 已并进主型号页(redirects.ts MERGED),没有自己的落地页，这排只放有页面的模型 */
  /* 2026-11-26 Monica 在 Nano Banana 页圈出空白的 Nano Banana 2.1 卡:「这个没有落地页的就不推荐吧」——
     没有落地页(合并 / 删除)或这一页已经分不到它的图的模型，都不放，顺位补下一个，凑满 3 张 */
  const modelCards: OACard[] = [];
  for (const x of d.related) {
    if (modelCards.length >= 3) break;
    if (MERGED[x.slug] || isRemoved(x.slug)) continue;
    /* 和上面工具卡同一块，主体也不重复(比如工具卡已有 LUMEA 广告，Seedance 2.5 卡就别再放 LUMEA 口播) */
    const cands = mediaOf(x.slug).filter((y) => y.kind !== "audio" && !usedSrc.has(y.src) && !(CARD_SKIP[m.slug] ?? []).some((k) => y.src.includes(k)));
    const s = cands.find((y) => !rowSeen.has(subjectOf(y))) ?? cands[0];
    if (!s) continue;
    usedSrc.add(s.src);
    rowSeen.add(subjectOf(s));
    modelCards.push({ key: x.slug, title: x.name, tag: x.vendor, desc: EARLIER[x.slug] ? `${x.desc}. Clip from an earlier Seedance model` : x.desc, meta: x.release === "v1.13" ? "Next release" : undefined /* 2026-11-26 Monica 划掉模型卡上的「From X credits」 */, pic: { ...s, model: EARLIER[x.slug] ?? x.name }, link: a(x.name, modelHref(x.slug)) });
  }

  const steps = d.howTo.slice(0, 3).map((s, i) => ({
    ...s,
    visual:
      i === 0 ? (
        <StepPickModel m={m} siblings={siblings} />
      ) : i === 1 ? (
        <StepPrompt prompt={alloc.step ? promptFor(alloc.step, placeholder) : withPrompts[0]?.prompt ?? placeholder} chips={chips.slice(1).map((c) => (alloc.step?.aspect && c === samples[0]?.aspect ? alloc.step.aspect : c))} /> /* 2026-11-27 第 2 步提示词跟第 3 步成片走 */
      ) : alloc.step ? (
        <StepResult sample={alloc.step} m={EARLIER[m.slug] ? { ...m, name: EARLIER[m.slug] } : m} from={d.fromCredits} />
      ) : (
        /* 2026-11-26 Monica:「好像没显示完整」—— 这张卡是深色样式，放在浅色区里白字白图标看不见;补上深色底，音乐模型用音乐卡，并接上样曲 */
        /* 2026-11-26 Monica:「不仅高度对齐，宽度也要对齐的」—— 和前两张步骤卡同一个外框(4:3)、同一个内框(90% × 92%);
           音效模型不再写 Voiceover(用 sound 卡) */
        <div className="relative flex aspect-[4/3] items-center justify-center">
          {m.type === "audio" ? (
            <div className="h-[90%] w-[92%] overflow-hidden rounded-[14px] bg-[#111]">
              <SpecTile kind={f?.audioKind === "music" ? "music" : f?.audioKind === "sound effects" ? "sound" : "voice"} m={m} f={f} from={d.fromCredits} samples={[]} audio={clipAt(0)} />
            </div>
          ) : (
            <div className="h-[90%] w-[92%] overflow-hidden rounded-[14px]"><FeatureDiagram kind="result" m={m} f={f} from={d.fromCredits} /></div>
          )}
        </div>
      ),
  }));

  return (
    <main className="bg-black text-white">
      {/* 2026-11-19 Monica:落地页都是一级页面，不放面包屑和页内目录条 */}
      {audioKind ? (
        <div id="overview" className="scroll-mt-28">
          <AudioLanding
            slug={m.slug}
            kind={audioKind}
            title={m.name}
            lead={lead}
            chip={comingChip}
            cta={{ label: isNew ? "Start free" : "Create now", onClick: enter }}
            price={d.fromCredits !== undefined ? `${d.fromCredits} credits / s` : undefined}
            model={m.name}
            tags={supportsTags(m.slug)}
            onPrompt={setPrompt}
          />
        </div>
      ) : (
      <div id="overview" className="scroll-mt-28">
          <OAHero
          onPrompt={setPrompt}
            /* 2026-11-19 Monica:去掉「厂商 · 模型类型」标签;还没上线的模型保留一个「Coming next release」提示 */
            chip={
              isNew && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[13px] font-semibold text-[#E8E8E8] ring-1 ring-white/10">
                  <span className="size-1.5 rounded-full bg-[#FFA73C]" />
                  Coming next release
                </span>
              )
            }
            /* 2026-11-19 Monica:大标题只放模型名。「AI Image Generator」这类关键词保留在 <title>、meta 描述和首句说明里(d.h1 仍用于 metaTitle) */
            title={m.name}
            oneLine
            /* 2026-11-19 Monica:首屏不讲 credits / 美元成本(价格在下面的 Specs & pricing 和 FAQ 里) */
            lead={HERO_LEADS[m.slug] ?? d.definition.replace(/\s*On BuzzVideo it starts at .*$/, "")}
            pics={hero}
            box={
              <OAPromptBox onSubmit={enter}>
                <label htmlFor="hero-prompt" className="sr-only">
                  Prompt for {m.name}
                </label>
                <textarea
                  id="hero-prompt"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={placeholder}
                  className="thin-scroll-dark w-full resize-none bg-transparent px-1 text-[15.5px] leading-relaxed text-white placeholder:text-[#9F9F9F] focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {chips.map((c, i) => (
                    <span key={c} className={`rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${i === 0 ? "bg-white text-[#240A03]" : "bg-white/[0.08] text-[#CACACA]"}`}>
                      {c}
                    </span>
                  ))}
                  <span className="ml-auto flex items-center gap-3">
                    <button type="submit" className={OA_CTA}>
                      {isNew ? "Start free" : "Create now"}
                    </button>
                  </span>
                </div>
              </OAPromptBox>
            }
          />
        </div>
      )}

      {/* ── 示例与提示词(吃「X prompt / prompt examples」);没有成片就只放写法要点 + 模板 ── */}
      {!audioKind && alloc.examples.length > 0 && (
        <OAExamples
          title={EARLIER[m.slug] ? `${m.name} prompts to try` : `Explore ${m.name} examples and prompts`}
          sub={EARLIER[m.slug] ? `These clips were made with earlier Seedance models. Open one to see a prompt you can copy or use in ${m.name}.` : `Every example below was generated with ${m.name}${OFFSITE.has(m.slug) ? "" : " on BuzzVideo"}. Hover to read the prompt, then try it or write your own.`}
          tabs={[{ label: m.name, pics: alloc.examples }]}
          onUse={(p) => openWithPrompt(modelHref(m.slug), p, m.name, onLink)}
        />
      )}
      {/* 2026-11-26 Monica 定的顺序：首屏 → 示例和提示词 → Key features → How to use → Best uses → 提示词写法 → 对比 → 规格价格
         → 更多工具 / 更多模型 → FAQ → 博客 → Explore models → CTA → Footer。只重排，不删段落 */}
      {rows.length > 0 && <OAFeatureRows id="features" title={`Key ${m.name} features`} sub={FEATURE_SUB[m.slug] ?? `What ${m.name} can do on BuzzVideo, from its model settings. You see the credit price before you create.`} rows={rows} />}
      <OASteps title={`How to use ${m.name}`} steps={steps} />
      <OAFeatureRows id="good-for" tone="light" title={`Best uses for ${m.name}`} rows={uses} />

      <OAPanel id="prompts" title={`How to write a ${m.name} prompt`}>
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <ol className="space-y-4">
            {d.promptTips.map((t, i) => (
              <li key={t} className="flex gap-4 text-[16.5px] leading-relaxed">
                <span className="w-7 shrink-0 text-[20px] font-extrabold tabular-nums text-[#FF744D]">{i + 1}</span>
                <span className="text-[#E8E8E8]">{t}</span>
              </li>
            ))}
          </ol>
          <div className="space-y-3">
            {(PROMPT_EXAMPLES[m.slug]?.map((t) => ({ src: t, prompt: t })) ?? withPrompts.slice(0, 2)).map((s) => (
              <div key={s.src} className="rounded-[20px] bg-white/[0.05] p-5 ring-1 ring-white/[0.08]">
                <p className={`${PROMPT_EXAMPLES[m.slug] ? "" : "line-clamp-5"} whitespace-pre-line text-[14.5px] leading-relaxed text-[#E8E8E8]`}>{s.prompt}</p>
                <div className="mt-4 flex justify-end">
                  <CopyBtn text={s.prompt} />
                </div>
              </div>
            ))}
            {withPrompts.length === 0 && (
              <div className="rounded-[20px] bg-white/[0.05] p-6 ring-1 ring-white/[0.08]">
                <p className="text-[13px] font-semibold text-[#9F9F9F]">Prompt template</p>
                <p className="mt-3 text-[16px] leading-relaxed text-[#E8E8E8]">
                  {m.type === "video"
                    ? `[Subject] [does what] in [setting]. [Camera move], [light and mood]. ${f?.durations ? `${Math.min(10, f.durations[1])} s, ` : ""}${f?.ratios?.find((r) => /9:16/.test(r)) ? "9:16" : "16:9"}.`
                    : m.type === "image"
                      ? `[Product] on [surface] in [setting], [light], [framing]. Text on the image: "[headline]". Keep the label exactly the same.`
                      : f?.audioKind === "music"
                        ? "[Genre] track, [mood], [tempo], about [length]. For a [product] ad."
                        : f?.audioKind === "sound effects"
                          ? "A [short / long] [sound] for a [moment], [dry / with room echo]."
                          : "Read this in a [warm, friendly] voice, [pace]: [script]"}
                </p>
              </div>
            )}
          </div>
        </div>
      </OAPanel>

      {/* ── 对比：搜索里最常一起比的同类模型 ── */}
      {d.matchup.length > 1 && (
        <OAPanel id="compare" title={`${m.name} vs ${d.matchup.slice(1).map((x) => x.m.name).join(" vs ")}`} sub="Choose the right model for the job.">
          <div className={`grid gap-4 ${d.matchup.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
            {d.matchup.map(({ m: x, rows: r }) => {
              const self = x.slug === m.slug;
              return (
                <div key={x.slug} className={`rounded-[24px] p-6 md:p-7 ${self ? "bg-[#FF744D] text-[#240A03]" : "bg-white/[0.05] ring-1 ring-white/[0.08]"}`}>
                  <p className={`text-[13px] font-semibold ${self ? "text-[#240A03]/75" : "text-[#9F9F9F]"}`}>{r.Developer}</p>
                  <h3 className="mt-1 text-[24px] font-extrabold tracking-[-0.02em]">
                    {self ? (
                      x.name
                    ) : (
                      <a {...a(x.name, modelHref(x.slug))} className="underline decoration-white/25 decoration-2 underline-offset-4 hover:decoration-[#FF744D]">
                        {x.name}
                      </a>
                    )}
                  </h3>
                  <p className={`mt-2 text-[15px] leading-relaxed ${self ? "" : "text-[#CACACA]"}`}>{r["Best for"]}</p>
                  <dl className={`mt-5 divide-y border-t ${self ? "divide-[#240A03]/15 border-[#240A03]/15" : "divide-white/10 border-white/10"}`}>
                    {d.matchupRows
                      .filter((k) => k !== "Developer" && k !== "Best for")
                      .map((k) => (
                        <div key={k} className="flex items-baseline justify-between gap-4 py-3">
                          <dt className={`text-[14px] ${self ? "text-[#240A03]/75" : "text-[#9F9F9F]"}`}>{k}</dt>
                          <dd className="text-right text-[15px] font-bold tabular-nums">{r[k]}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              );
            })}
          </div>
        </OAPanel>
      )}

      {/* ── 规格 + 价格(GEO 最爱的结构化事实) ── */}
      <OAPanel id="specs" title={`${m.name} specs and pricing`} sub={d.priceNote}>
        <div id="pricing" className={`grid scroll-mt-28 gap-4 ${d.prices.length > 0 ? "lg:grid-cols-2" : ""}`}>
          <dl className="rounded-[24px] bg-white/[0.05] p-6 ring-1 ring-white/[0.08] md:p-8">
            {d.facts.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-b border-white/10 py-3.5 last:border-0">
                <dt className="text-[14px] text-[#9F9F9F]">{k}</dt>
                <dd className="text-right text-[15.5px] font-bold">{v}</dd>
              </div>
            ))}
            {f?.notes && f.notes.length > 0 && (
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-[#CACACA] marker:text-[#FF744D]">
                {f.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </dl>
          {/* 2026-11-26 Monica 在 HeyGen Video 价格区画「?」:没有积分价格的模型，右栏只剩一句话很空 —— 改成规格表占满整行，说明和按钮放在下面一条里 */}
          <div className={`rounded-[24px] bg-white/[0.05] p-6 ring-1 ring-white/[0.08] md:p-8 ${d.prices.length > 0 ? "" : "flex flex-wrap items-center justify-between gap-4"}`}>
            {d.prices.length > 0 ? (
              <table className="w-full text-left tabular-nums">
                <caption className="sr-only">{m.name} credits per generation</caption>
                <thead>
                  <tr className="border-b border-white/30 text-[13.5px]">
                    <th scope="col" className="pb-3 pr-4 font-bold">
                      Setting
                    </th>
                    <th scope="col" className="pl-4 pb-3 text-right font-bold">
                      Credits
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {d.prices.map((p) => (
                    <tr key={p.label} className="border-b border-white/10 last:border-0">
                      <th scope="row" className="py-3.5 pr-4 text-[15px] font-normal">
                        {p.label}
                      </th>
                      {/* 2026-11-26 Monica:「所有页面牵扯美金的都删除掉，停止出现美金成本」→ 去掉 ≈ on Pro yearly 美元列 */}
                      <td className="pl-4 py-3.5 text-right text-[15px] font-normal">{p.credits.toLocaleString("en-US")}</td>{/* 2026-11-26 Monica:「字号保持一致，不要加粗」;11-27 注释前不能留空格，否则 <tr> 里多出空白文本节点，页面报 hydration 错误(左下角「1 Issue」) */}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-[16px] leading-relaxed text-[#CACACA]">{isNew ? "Credit prices appear here and in the generator at launch." : "The exact price shows in the generator before you press Create."}</p>
            )}
            <a {...a("Pricing", "/pricing")} className={`${d.prices.length > 0 ? "mt-6" : ""} inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[15px] font-bold text-[#240A03] transition hover:bg-[#FFF3EC]`}>
              See plans <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </OAPanel>

      {!audioKind && <OADrench
        ways={{ title: `More AI ${TYPE_TITLE[m.type].replace(/ models$/, "").toLowerCase()} tools` /* 2026-11-26 Monica 问「Video AI 是什么意思」:原来拼成 create with video AI,不通;这一排是工具卡，直接叫 AI video tools */, cards: ways }}
        models={{ title: `More ${TYPE_TITLE[m.type].toLowerCase()} on BuzzVideo`, sub: `One account, every leading ${m.type} model. Pick the one that fits the job; prices are per generation.`, cards: modelCards }}
      />}
      <OAFaq items={d.faq} />
      <OABlog posts={postsFor(m.type, 3, usedSrc)} all={a("Blog", "/blog", "live")} link={(p) => a(p.title, p.href, "live")} />
      {/* 2026-11-25 Monica:Footer 去掉 All Models,改在每个模型落地页这里放「Explore all models」;并进主型号页的模型不单列(会和主型号重复) */}
      <OAChips
        title={`Explore ${TYPE_TITLE[m.type].toLowerCase()}`}
        chips={siblings.filter((x) => !MERGED[x.slug]).slice(0, 20).map((x) => ({ label: x.name, link: a(x.name, modelHref(x.slug)) }))}
        more={{ label: "Explore all models", link: a("All Models", "/models") }}
      />
      <OACta title={`Start creating with ${m.name}`} sub="Use it and every other leading model on one BuzzVideo account." cta={{ label: isNew ? "Get started for free" : `Try ${m.name}`, link: toTool }} />

      {/* 2026-11-25 Monica:「落地页都不要放这个」—— 页面底部不再显示数据来源说明;外部来源仍留在结构化数据里 */}
      <div className="pb-14" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: m.name,
              alternateName: d.h1,
              creator: { "@type": "Organization", name: m.vendor },
              applicationCategory: "MultimediaApplication",
              operatingSystem: "Web",
              description: d.definition,
              dateModified: CONTENT_UPDATED,
              publisher: { "@type": "Organization", name: "BuzzVideo AI", url: "https://buzzvideo.ai" },
              /* 价格挂在套餐上(Starter 起 $14 / 月),不输出 credits 折算出来的零点几美分 */
              ...(!isNew && !(EARLIER[m.slug]) /* 2.6 要 Pro 起，不挂 Starter 的价 */ ? { offers: { "@type": "Offer", url: "https://buzzvideo.ai/pricing", priceCurrency: "USD", price: "14.00", description: `BuzzVideo Starter plan; ${m.name} uses credits${d.fromCredits !== undefined ? `, from ${d.fromCredits} per generation` : ""}` } } : {}),
            },
            {
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: `How to use ${m.name} on BuzzVideo`,
              step: d.howTo.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.body })),
            },
            { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a } })) },
            ...(d.matchup.length > 1
              ? [
                  {
                    "@context": "https://schema.org",
                    "@type": "ItemList",
                    name: `${m.name} vs ${d.matchup.slice(1).map((x) => x.m.name).join(" vs ")}`,
                    itemListElement: d.matchup.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.m.name, url: `https://buzzvideo.ai${modelHref(x.m.slug)}` })),
                  },
                ]
              : []),
            ...samples
              .filter((s) => s.kind !== "audio")
              .map((s) => ({
                "@context": "https://schema.org",
                "@type": s.kind === "video" ? "VideoObject" : "ImageObject",
                name: s.alt,
                description: `Made with ${EARLIER[m.slug] ? "an earlier Seedance model" : m.name}${OFFSITE.has(m.slug) || EARLIER[m.slug] ? "" : " on BuzzVideo"}.${s.prompt ? ` Prompt: ${sentenceCut(s.prompt.replace(/\s+/g, " "), 300)}` : ""}`,
                contentUrl: s.src.startsWith("http") ? s.src : `https://buzzvideo.ai${s.src}`,
                ...(s.kind === "video" ? { thumbnailUrl: s.poster ? (s.poster.startsWith("http") ? s.poster : `https://buzzvideo.ai${s.poster}`) : undefined, uploadDate: s.uploaded ?? s.src.match(/20\d\d-\d\d-\d\d/)?.[0] ?? "2026-11-19", ...(s.duration ? { duration: `PT${s.duration}S` } : {}) } : {}),
                ...(EARLIER[m.slug] ? {} : { creator: { "@type": "Organization", name: "BuzzVideo AI" } }) /* 早期模型的片子有一部分不是我们做的 */,
              })),
          ]),
        }}
      />
    </main>
  );
}
