"use client";

import { useState } from "react";

/* #33 模型选择指引：① 模型说明改大白话 + 悬停示例卡；
   ② 并到 #06 Prompt 优化；③ 顶栏 Tutorial 入口 + Learn 面板(模板直接上手 + 视频课)。 */

import { ArrowRight, ArrowUpRight, Check, ChevronDown, GraduationCap, Play, Settings2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CreditIcon, MEDIA, Media, Modal } from "../kit";
import { Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { creditsLine, creditsShort, guideByCompany, guideOf, type GuideKind } from "./_model-guide";
import { GuideLogo, ModelCard } from "./_model-card";

export const spec: ScreenSpec = {
  states: [
    {
      id: "hover",
      label:
        "模型说明改成大白话，每行右侧直接显示每秒多少积分；鼠标移到模型上，下拉右边弹出模型卡：示例视频铺满顶部（画面上不压字），下面是模型名、每秒积分单价、能做什么、最佳使用场景（带例子），最下面是标签。备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型",
      problem:
        "① 不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
    {
      id: "hover-image",
      label:
        "图片节点同一套:下拉列出后台启用的全部图片模型,每个一句大白话;悬停弹模型卡,顶部是这个模型生成的示例图",
      problem:
        "① 不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
    {
      id: "hover-audio",
      label:
        "音频节点同一套:同样按公司分组,每个模型名后标 Voiceover / Music / Sound effects;模型卡顶部是可以点播的示例音频",
      problem:
        "① 不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
    {
      id: "template",
      ui: false,
      label:
        "不单独做界面：并到 #06「AI 帮写 / 优化 prompt」一起做，常用动作范本作为 Prompt 优化的一部分提供，具体交互在 #06 定。",
      problem:
        "② Prompt 范本：Christine「建議加入常用動作 prompt 範本」；Angeline「想要更多容易點進的罐頭 Prompt」",
    },
    {
      id: "tutorial",
      label: "画布顶栏积分左边加「Tutorial」入口，随时能点开；第一次进画布时旁边弹一句提示。教程只有这一个入口，节点上不另外加",
      problem: "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」；Ivan「still figuring out how to get the most out of them」",
    },
    {
      id: "guide",
      label: "点 Tutorial 弹出 Learn 面板：上面是 3 个能直接跑的模板（Start from a template），下面是视频课（Watch a lesson）——第一条是 2 分钟的画布基础操作，后面是 Chloe 的完整教程",
      problem: "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」；Ivan「still figuring out how to get the most out of them」",
    },
    {
      id: "lesson",
      label: "点一条课：左边播放，右边是章节和下一条；底部 Try it on the canvas 直接打开对应模板动手做。Chloe 的两条是真实成片，可以播",
      problem: "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」；Ivan「still figuring out how to get the most out of them」",
    },
    {
      id: "quickstart",
      label: "点模板（或 Try it on the canvas）：打开一张配好的画布，节点、模型、prompt 都填好了，画布上 1-2-3 编号便签告诉用户只要换图、点 Generate",
      problem: "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」；Ivan「still figuring out how to get the most out of them」",
    },
  ],
  feature: [
    "① 模型下面的说明文字改成一句大白话，鼠标移上去再弹示例卡，用户对比着选。",
    "① 备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型，用户不用自己挑。",
    "说明文字：每个模型下面的灰字从技术描述改成一句大白话，写清用它能做什么（照即梦的写法）。",
    "下拉显示积分：每个模型名字右侧直接写积分，视频写每秒多少（如「46.4 / s」），图片写每张；和模型卡里是同一个数，切换清晰度时一起变。查不到价的不显示。",
    "悬停模型卡：鼠标移到某个模型上，下拉右边弹出卡片——示例（视频 / 图片 / 可点播的音频）铺满顶部，画面上不压字 → 模型名 → 积分（视频写每秒单价，如「46.4 credits / s at 720p」，按当前选中的清晰度显示；图片写每张）→ What it can do 能做什么 → Best for 最佳使用场景，每条带一个具体例子 → 最下面是标签（小圆角：快 / 适合打草稿绿色，画质紫色，其余灰色；成本档 Low / Mid / High cost 由积分自动算，绿 / 琥珀 / 橙；模式标签 Text to Video / Omni Reference / First & Last Frame / Keyframes / Edit Video / Extend Video 用蓝色）。",
    "覆盖范围：后台（dev）现在启用的全部 51 个生成模型都配了卡片——视频 20、图片 18、音频 13（配音 8、音乐 4、音效 1）。视频、图片、音频节点的模型下拉用同一套；下拉按公司分组（ByteDance / Kling / Alibaba / MiniMax / Google…），组头写公司名和模型数、滚动时吸顶；音频也按公司分组，模型名后标 Voiceover / Music / Sound effects。全部卡片的对照页：/prototypes/model-guide（开发和运营照这页配置）。",
    "内容来源：模式、时长、分辨率、参考素材上限取自后台模型配置；积分取自线上定价接口（线上还没有的模型用 dev 报价，对照页上标了 dev）；示例用官网模型页里该模型真实生成的成片。这套字段以后也喂给 Canvas Agent，用来推荐最合适的模型。",
    "② 不单独做：常用动作 prompt 范本并到 #06「AI 帮写 / 优化 prompt」一起做。",
    "③ 思路（照即梦和 Higgsfield）：两家都不在画布里做分步弹窗，而是「从一张能直接跑的模板开始」加「视频课」。所以把原来的 4 步弹窗换成 Learn 面板：模板让用户第一分钟就出片，视频课讲清楚为什么这么做。",
    "③ 入口：画布顶栏积分左边的「Tutorial」，所有用户随时可点，教程只有这一个入口；第一次进画布时入口旁弹一句「New here? Learn the basics in 2 minutes.」（Show me / Later），点掉或看过后不再弹。",
    "③ Learn 面板 · Start from a template：3 个模板（Product photo to video / UGC ad from one photo / Edit a product image）。点 Use template → 新开一张配好的画布：节点已连好、模型和 prompt 已填，画布上有 1-2-3 编号便签（换成自己的产品图 → 想改再改 prompt → 点 Generate）。便签可以删，不影响生成。",
    "③ Learn 面板 · Watch a lesson：第一条「Canvas basics in 2 minutes」是画布基础操作的录屏（4 个章节：加节点 → 放产品图并连线 → 选模型生成 → 查看和导出），后面接 Chloe 的完整教程，现有 Image to Video 入门（3:25）和 AI UGC 广告（5:22）两条；清单和官网教程中心同一份，之后每发布一条自动多一条。右上 All tutorials 打开官网教程中心。",
    "③ 播放页：左边播放器，右边 In this lesson 章节（点章节跳到对应时间）和 Up next；底部 Back to lessons / Try it on the canvas（打开这条课对应的模板）。",
  ],
  edge: [
    "① 卡片里的积分是 2026-12-11 的数：定价改了要跟着更新，最好直接读定价接口；标 dev 的 11 个模型上线前按正式定价再核一次。上新模型时这些字段必填。",
    "① 示例素材优先用素材库里该模型真实生成过的作品（2026-12-11 补齐 15 个）。还有 4 个从没生成过、卡片暂无示例区：Kling 3.0 Omni、MiniMax H3 Max Turbo、ElevenLabs v4 Turbo、Kling TTS。配音模型多数按字数计费、要选了声音才有价，卡片上先不写积分。",
    "③「Canvas basics in 2 minutes」还没录，图中是示意画面，由运营用真实画布录制；Chloe 的两条是在 Marketing Agent 页录的，不是画布，先放着，之后出画布版再换。",
    "③ 视频看到一半关掉：下次打开这条从上次的位置继续；看完的课在列表里打勾。",
    "③ 从模板打开的画布算一个新项目，不会改动用户当前的画布；积分不够生成时照常走积分不足提示。",
    "③ Combine Video 之后会下线，教程和模板都不涉及它。",
  ],
  refs: [
    {
      name: "即梦",
      how: "首页内容流里有「即梦课堂」分类，一整墙教程视频（保姆级新手课、30 秒学会、新手教程），顶部 banner 轮播置顶新手课；对应 Learn 面板的 Watch a lesson。",
      url: "https://jimeng.jianying.com/ai-tool/home?content=course",
      shot: "33-jimeng-course.jpg",
    },
    {
      name: "即梦",
      how: "画布里没有教程按钮：模板画布自带「工作流说明」文字便签（一句话说明 / 使用步骤），新功能用气泡点在对应按钮旁；对应模板画布上的 1-2-3 便签。",
      url: "https://jimeng.jianying.com/ai-tool/canvas-home",
      shot: "33-jimeng-canvas-tips.jpg",
    },
    {
      name: "Higgsfield",
      how: "Canvas 首页 Templates 标着 Quick Start，5 个模板（Simple Seedance 2.0 / Long Video Example / Extend Video / Image Edit / StoryBoard），点开就是能跑的画布；对应 Start from a template。",
      url: "https://higgsfield.ai/canvas",
      shot: "33-higgsfield-quickstart.jpg",
    },
    {
      name: "Higgsfield",
      how: "顶栏 Learn 进 Academy：7 节课共 90 分钟，「第一节课就做出第一条视频」，先放一条 2 分钟介绍片；对应顶栏 Tutorial 入口和 2 分钟基础课排第一。",
      url: "https://higgsfield.ai/academy",
      shot: "33-higgsfield-academy.jpg",
    },
    {
      name: "Higgsfield",
      how: "Academy 的课是边看边做：Watch the lesson → Write your prompt → Click Generate → Your first generation is ready；对应播放页的 Try it on the canvas。",
      url: "https://higgsfield.ai/academy",
      shot: "33-higgsfield-steps.jpg",
    },
    {
      name: "即梦",
      how: "视频模型下拉分「推荐模型」组，每个模型下面一排短标签（SOTA / 快速生成 / 超高性价比）加时长和分辨率；对应下拉里的模型说明。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-list.png",
    },
    {
      name: "即梦",
      how: "鼠标移到模型上，显示分辨率和价格（单秒低至 5 分钱）；对应悬停卡里的成本标签。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-hover.png",
    },
    {
      name: "即梦",
      how: "生成页给场景卡片（日系青春短片 / 高燃汉堡宣传视频），卡片上写用的哪个模型，点「试一试」直接套用；对应悬停卡顶部的示例视频。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-cards.png",
    },
    {
      name: "Higgsfield",
      how: "下拉只有 Featured models 分组、TOP 标记和规格标签（4K / 4s–30s），没有用途说明；说明光有规格不够，要写适合做什么。",
      url: "https://higgsfield.ai",
      shot: "33-higgsfield.png",
    },
  ],
};

export default function Screen({ state, setState }: ScreenProps) {
  if (["tutorial", "guide", "lesson", "quickstart", "template"].includes(state))
    return <GuideScene state={state} setState={setState} />;
  return <ModelScene state={state} />;
}

/* ---------- ③ 新手教程：顶栏入口 → Learn 面板(模板直接上手 + 视频课)----------
   2026-12-11 按即梦 / Higgsfield 的做法重做:两家都不在画布里做分步弹窗,
   而是「从一张能直接跑的模板开始」+「按想做的东西分类的视频课」。
   视频课清单和官网教程中心同一份(v1.14 site/tutorials/videos.ts);Chloe 已完成的两条是真实成片,可直接播放。 */

type Lesson = {
  id: string;
  title: string;
  blurb: string;
  len: string;
  /** 真实成片;没有的是待录制(示意画面) */
  src?: string;
  poster?: string;
  chapters?: { at: string; t: string }[];
};
const A = "https://assets.presslogic.com/buzzvideo/users/271472545172074496";
const LESSONS: Lesson[] = [
  {
    id: "basics",
    title: "Canvas basics in 2 minutes",
    blurb: "Add a node, connect your product photo, pick a model and generate your first video.",
    len: "2:00",
    chapters: [
      { at: "0:00", t: "Add a node" },
      { at: "0:25", t: "Add your product and connect it" },
      { at: "0:55", t: "Pick a model and generate" },
      { at: "1:35", t: "Review and export" },
    ],
  },
  {
    id: "i2v",
    title: "Image to Video AI: Beginner Tutorial",
    blurb: "Upload a photo, choose a model, write the prompt and generate. Why long clips drift, and how to avoid it.",
    len: "3:25",
    src: `${A}/2026-12-02/386340513604755456.mp4`,
    poster: `${A}/2026-12-01/385985581462642688.jpg`,
  },
  {
    id: "ugc",
    title: "How to Make AI UGC Ads That Look Real",
    blurb: "From one product photo to a creator-style ad, step by step.",
    len: "5:22",
    src: `${A}/2026-12-02/386340520651186176.mp4`,
    poster: `${A}/2026-12-01/386120466059812864.jpg`,
  },
];

/* 模板缩略图画成「输入 → 输出」的小画布:左边产品图,右边生成结果(竖版完整显示,不裁脸) */
const TEMPLATES = [
  { t: "Product photo to video", d: "One product photo in, a 5s clip out.", from: MEDIA.serum2, to: MEDIA.ugc2, video: true },
  { t: "UGC ad from one photo", d: "A creator holds your product and talks about it.", from: MEDIA.serum1, to: MEDIA.ugc1, video: true },
  { t: "Edit a product image", d: "Change the background or the lighting of a photo.", from: MEDIA.serum3, to: MEDIA.serumSquare, video: false },
];

function TemplateThumb({ x }: { x: (typeof TEMPLATES)[number] }) {
  return (
    <span className="flex aspect-video items-center justify-center gap-3 bg-[#F7F7F7] bg-[radial-gradient(#DADADA_1px,transparent_1px)] [background-size:12px_12px]">
      <span className="block w-[64px] overflow-hidden rounded-md border border-[#E8E8E8] bg-white shadow-sm">
        <Media src={x.from} ratio="4/5" rounded="rounded-none" />
      </span>
      <span className="h-px w-5 bg-[#9E9E9E]" />
      <span className={`block overflow-hidden rounded-md border border-[#FF5E1A] bg-white shadow-sm ${x.video ? "w-[62px]" : "w-[96px]"}`}>
        <Media src={x.to} video={x.video} ratio={x.video ? "9/16" : "1/1"} rounded="rounded-none" />
      </span>
    </span>
  );
}

function TutorialButton({ active, onClick }: { active?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-8 items-center gap-1.5 rounded-full border bg-white px-3 text-[12px] font-semibold text-[#250B03] transition-colors duration-150 hover:bg-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none ${active ? "border-[#FF5E1A]" : "border-[#E8E8E8]"}`}
    >
      <GraduationCap size={15} className="text-[#6F6C6C]" />
      Tutorial
    </button>
  );
}

/** 待录制的画布操作短片:示意画面 */
function BasicsFrame({ len }: { len: string }) {
  return (
    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] bg-[radial-gradient(#DADADA_1px,transparent_1px)] [background-size:14px_14px]">
      <div className="flex items-center gap-6">
        <div className="w-[96px] overflow-hidden rounded-lg border border-[#E8E8E8] bg-white shadow-sm">
          <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
        </div>
        <div className="h-px w-8 bg-[#9E9E9E]" />
        <div className="w-[96px] overflow-hidden rounded-lg border border-[#FF5E1A] bg-white shadow-sm">
          <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
        </div>
      </div>
      <span className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full bg-[#250B03]/70 text-white">
        <Play size={20} className="ml-0.5" fill="currentColor" />
      </span>
      <span className="absolute bottom-2.5 left-2.5 inline-flex h-6 items-center rounded bg-black/55 px-2 text-[11px] font-semibold text-white tabular-nums">{len}</span>
    </div>
  );
}

function LessonThumb({ l }: { l: Lesson }) {
  return (
    <span className="relative block w-[132px] shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5]" style={{ aspectRatio: "16/9" }}>
      {l.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={l.poster} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-[#F7F7F7] bg-[radial-gradient(#DADADA_1px,transparent_1px)] [background-size:10px_10px]">
          <span className="h-9 w-7 rounded border border-[#E8E8E8] bg-white" />
          <span className="h-px w-3 bg-[#9E9E9E]" />
          <span className="h-11 w-7 rounded border border-[#FF5E1A] bg-white" />
        </span>
      )}
      <span className="absolute right-1 bottom-1 inline-flex h-[18px] items-center rounded bg-black/60 px-1.5 text-[11px] font-semibold text-white tabular-nums">{l.len}</span>
    </span>
  );
}

function Note({ n, x, y, w = 200, children }: { n: number; x: number; y: number; w?: number; children: React.ReactNode }) {
  return (
    <div className="absolute z-20 flex gap-2 rounded-lg border border-[#E8E8E8] bg-white p-2.5 shadow-[0_4px_12px_rgb(37_11_3/0.08)]" style={{ left: x, top: y, width: w }}>
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FF5E1A] text-[11px] font-bold text-white tabular-nums">{n}</span>
      <span className="text-[12px] leading-[18px] text-[#250B03]">{children}</span>
    </div>
  );
}

const QI = { x: 150, y: 230, w: 180 };
const QV = { x: 420, y: 230, w: 200 };

function GuideScene({ state, setState }: { state: string; setState: (s: string) => void }) {
  const [lessonId, setLessonId] = useState("basics");
  const lesson = LESSONS.find((l) => l.id === lessonId) ?? LESSONS[0];
  const quick = state === "quickstart";
  const openLesson = (id: string) => {
    setLessonId(id);
    setState("lesson");
  };

  return (
    <Board
      title={quick ? "Product photo to video" : "LUMEA Serum Launch"}
      topRight={
        <div className="relative">
          <TutorialButton active={state === "guide" || state === "lesson"} onClick={() => setState("guide")} />
          {state === "tutorial" ? (
            /* 第一次进画布：入口下方一句提示，点掉或看过后不再出现 */
            <div className="absolute top-10 right-0 z-30 w-[236px] rounded-lg bg-[#250B03] p-3 text-white shadow-[0_8px_24px_rgb(37_11_3/0.18)]">
              <span className="absolute -top-1 right-8 size-2.5 rotate-45 bg-[#250B03]" />
              <div className="text-[13px] font-semibold">New here?</div>
              <div className="mt-0.5 text-[12px] leading-[18px] text-white/75">Learn the basics in 2 minutes.</div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setState("guide")}
                  className="inline-flex h-7 items-center rounded-md bg-white px-2.5 text-[12px] font-semibold text-[#250B03] hover:bg-white/90"
                >
                  Show me
                </button>
                <button type="button" className="inline-flex h-7 items-center rounded-md px-2 text-[12px] font-semibold text-white/75 hover:text-white">
                  Later
                </button>
              </div>
            </div>
          ) : null}
        </div>
      }
    >
      {quick ? (
        <>
          {/* 从模板打开的画布:节点、模型、prompt 都配好了,画布上的编号便签告诉用户只要做哪三步 */}
          <Wire from={[QI.x + QI.w + 6, QI.y + 26 + 112]} to={[QV.x - 6, QV.y + 26 + 178]} />
          <Node {...QI} title="Product photo" icon={NODE_ICON.image} meta="sample.png">
            <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
          </Node>
          <Node {...QV} title="Video" icon={NODE_ICON.video} selected z={10}>
            <EmptyBody h={356} sub="Kling 3.0 · 5s · 9:16" />
          </Node>
          <Note n={1} x={QI.x - 10} y={QI.y - 96}>
            Replace this photo with your own product. Drag a file onto it.
          </Note>
          <Note n={2} x={QV.x + QV.w + 28} y={QV.y + 40} w={220}>
            The model and the prompt are already set. Change the prompt if you want a different scene.
          </Note>
          <Note n={3} x={QV.x + QV.w + 28} y={QV.y + 150} w={220}>
            Select the Video node and click <b>Generate</b>. Your first clip is ready in about a minute.
          </Note>
        </>
      ) : (
        <>
          <Wire from={[IMG33.x + IMG33.w + 6, IMG33.y + 26 + 138]} to={[V33.x - 6, V33.y + 26 + 200]} />
          <Node {...IMG33} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png">
            <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
          </Node>
          <Node {...V33} title="Shot 1 · Video" icon={NODE_ICON.video}>
            <EmptyBody h={400} />
          </Node>
        </>
      )}

      {state === "guide" ? (
        <Modal title="Learn BuzzVideo" subtitle="Start from a template that already works, or watch a short lesson." width={860} onClose={() => setState("tutorial")}>
          <div className="space-y-5">
            <section>
              <div className="mb-2.5 text-[14px] font-semibold text-[#250B03]">Start from a template</div>
              <div className="grid grid-cols-3 gap-3">
                {TEMPLATES.map((x) => (
                  <button
                    key={x.t}
                    type="button"
                    onClick={() => setState("quickstart")}
                    className="group overflow-hidden rounded-xl border border-[#E8E8E8] bg-white text-left transition-colors duration-150 hover:border-[#BDBDBD] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none"
                  >
                    <TemplateThumb x={x} />
                    <span className="block p-3">
                      <span className="block text-[13px] font-semibold text-[#250B03]">{x.t}</span>
                      <span className="mt-0.5 block text-[12px] leading-[18px] text-[#6F6C6C]">{x.d}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#FF5E1A]">
                        Use template <ArrowRight size={13} />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#250B03]">Watch a lesson</span>
                <a href="/prototypes/site/tutorials" target="_blank" className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#6F6C6C] hover:text-[#250B03]">
                  All tutorials <ArrowUpRight size={13} />
                </a>
              </div>
              <ul>
                {LESSONS.map((l) => (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => openLesson(l.id)}
                      className="flex w-full items-center gap-3.5 rounded-lg p-2 text-left transition-colors duration-150 hover:bg-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none"
                    >
                      <LessonThumb l={l} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold text-[#250B03]">{l.title}</span>
                        <span className="mt-0.5 block text-[12px] leading-[18px] text-[#6F6C6C]">{l.blurb}</span>
                      </span>
                      <Play size={15} className="mr-1 shrink-0 text-[#9E9E9E]" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </Modal>
      ) : null}

      {state === "lesson" ? (
        <Modal
          title={lesson.title}
          subtitle={lesson.blurb}
          width={860}
          onClose={() => setState("tutorial")}
          footer={
            <>
              <Btn kind="ghost" onClick={() => setState("guide")}>
                Back to lessons
              </Btn>
              <Btn kind="dark" onClick={() => setState("quickstart")}>
                Try it on the canvas
              </Btn>
            </>
          }
        >
          <div className="flex gap-5">
            <div className="min-w-0 flex-1">
              {lesson.src ? (
                <video key={lesson.src} src={lesson.src} poster={lesson.poster} controls playsInline preload="none" className="aspect-video w-full rounded-xl bg-black" />
              ) : (
                <BasicsFrame len={lesson.len} />
              )}
            </div>
            <div className="w-[236px] shrink-0">
              {lesson.chapters ? (
                <>
                  <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">In this lesson</div>
                  <ol className="mb-4">
                    {lesson.chapters.map((c, i) => (
                      <li key={c.t} className={`flex gap-2.5 rounded-md px-2 py-1.5 text-[12px] leading-[18px] ${i === 0 ? "bg-[#F5F5F5]" : ""}`}>
                        <span className="w-8 shrink-0 font-semibold text-[#6F6C6C] tabular-nums">{c.at}</span>
                        <span className="text-[#250B03]">{c.t}</span>
                      </li>
                    ))}
                  </ol>
                </>
              ) : null}
              <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Up next</div>
              <ul>
                {LESSONS.filter((l) => l.id !== lesson.id).map((l) => (
                  <li key={l.id}>
                    <button type="button" onClick={() => setLessonId(l.id)} className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-[#F5F5F5]">
                      <Play size={12} className="mt-[3px] shrink-0 text-[#9E9E9E]" />
                      <span className="min-w-0 flex-1 text-[12px] leading-[18px] text-[#250B03]">{l.title}</span>
                      <span className="shrink-0 text-[12px] leading-[18px] text-[#6F6C6C] tabular-nums">{l.len}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Modal>
      ) : null}
    </Board>
  );
}

/* ---------- ① 模型选择：以 UAT 画布 + Model Settings 下拉为底 ----------
   模型卡内容在 _model-guide.ts(后台启用的全部 51 个模型),卡片组件在 _model-card.tsx;
   全量对照页:/prototypes/model-guide */

const IMG33 = { x: 40, y: 150, w: 180 };
const V33 = { x: 250, y: 150, w: 200 };

const SCENE: Record<GuideKind, { node: string; selected: string; hovered: string }> = {
  video: { node: "Shot 1 · Video", selected: "kling-3-0", hovered: "kling-4-0" },
  image: { node: "Key visual · Image", selected: "nano-banana-2-1", hovered: "nano-banana-pro" },
  audio: { node: "Voiceover · Audio", selected: "elevenlabs-v4", hovered: "seed-audio-1-0" },
};

function ModelScene({ state }: { state: string }) {
  const kind: GuideKind = state === "hover-image" ? "image" : state === "hover-audio" ? "audio" : "video";
  const scene = SCENE[kind];
  const models = guideOf(kind);
  /* 鼠标真的移到别的模型上就换卡;没动鼠标时显示这个状态默认悬停的那个 */
  const [over, setOver] = useState<{ kind: GuideKind; id: string } | null>(null);
  const hovId = over && over.kind === kind ? over.id : scene.hovered;
  const hov = models.find((m) => m.id === hovId);
  const sel = models.find((m) => m.id === scene.selected)!;

  return (
    <Board title="LUMEA Serum Launch">
      <Wire
        from={[IMG33.x + IMG33.w + 6, IMG33.y + 26 + 138]}
        to={[V33.x - 6, V33.y + 26 + (kind === "video" ? 200 : kind === "image" ? 138 : 60)]}
      />
      <Node
        {...IMG33}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...V33} title={scene.node} icon={NODE_ICON[kind]} selected z={20}>
        <EmptyBody kind={kind} h={kind === "video" ? 400 : kind === "image" ? 250 : 120} />
      </Node>

      <div
        className="absolute z-30 w-[380px] rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]"
        style={{ left: V33.x + V33.w + 24, top: 104 }}
      >
        <div className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#250B03]">
          <Settings2 size={16} className="text-[#6F6C6C]" /> Model Settings
        </div>
        <div className="mb-1.5 text-[13px] text-[#6F6C6C]">Model</div>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-[#FF5E1A] px-3 text-[14px] font-medium text-[#250B03] ring-[3px] ring-[#FF5E1A]/12">
          <GuideLogo m={sel} size={18} />
          {sel.name}
          <ChevronDown size={16} className="ml-auto text-[#6F6C6C]" />
        </div>

        {/* 模型多了以后列表在下拉里滚动;按公司分组,组头吸顶。音频的说明文字前面标 配音 / 音乐 / 音效 */}
        <div className="mt-1.5 max-h-[540px] overflow-y-auto rounded-lg border border-[#E8E8E8] px-1 pb-1">
          {guideByCompany(kind).map((g) => (
            <div key={g.company}>
              <div className="sticky top-0 z-10 flex items-center gap-1.5 bg-white px-2.5 pt-2.5 pb-1.5 text-[12px] font-semibold text-[#6F6C6C]">
                {g.company}
                <span className="font-medium text-[#9E9E9E]">{g.models.length}</span>
              </div>
              {g.models.map((m) => {
                const on = m.id === sel.id;
                return (
                  <div
                    key={m.id}
                    onMouseEnter={() => setOver({ kind, id: m.id })}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 transition-colors duration-150 ${on ? "bg-[#F5F5F5]" : "hover:bg-[#FAFAFA]"}`}
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F5F5F5]">
                      <GuideLogo m={m} size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-[#250B03]">
                        {m.name}
                        {/* 积分放在名字这一行,说明文字用满整行不被挤断 */}
                        {creditsShort(m) ? (
                          <span aria-label={creditsLine(m)} className="ml-auto flex shrink-0 items-center gap-1 text-[12px] font-medium whitespace-nowrap text-[#6F6C6C] tabular-nums">
                            <CreditIcon size={11} />
                            {creditsShort(m)}
                          </span>
                        ) : null}
                        {/* 勾固定占位,选中与否积分都对齐 */}
                        <span className={`w-[15px] shrink-0 ${creditsShort(m) ? "" : "ml-auto"}`}>{on ? <Check size={15} className="text-[#FF5E1A]" /> : null}</span>
                      </div>
                      <div className="line-clamp-2 text-[12px] leading-[18px] text-[#6F6C6C]">
                        {m.sub ? <span className="font-semibold">{m.sub} · </span> : null}
                        {m.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 悬停模型卡 */}
      {hov ? (
        <div className="absolute z-40 w-[400px]" style={{ left: V33.x + V33.w + 24 + 380 + 8, top: 48 }}>
          <ModelCard m={hov} className="shadow-[0_12px_32px_rgb(37_11_3/0.14),0_1px_2px_rgb(0_0_0/0.05)]" />
        </div>
      ) : null}
    </Board>
  );
}
