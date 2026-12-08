"use client";

import { useState } from "react";

/* #33 模型选择指引：① 模型说明改大白话 + 悬停示例卡；
   ② 并到 #06 Prompt 优化；③ 顶栏 Tutorial 入口 + 4 步基础操作教程。 */

import { Check, ChevronDown, GraduationCap, Play, Settings2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, MEDIA, Media, Modal } from "../kit";
import { Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { ModelLogo, type ModelId } from "./_quality";

export const spec: ScreenSpec = {
  states: [
    {
      id: "hover",
      label:
        "模型说明改成大白话；鼠标移到模型上，下拉右边弹出模型卡：示例视频铺满顶部（画面上不压字），下面是模型名、能做什么、最佳使用场景（带例子），最下面是标签。备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型",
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
      label:
        "画布顶栏积分左边加「Tutorial」入口，随时能点开；第一次进画布时旁边弹一句提示",
      problem:
        "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」",
    },
    {
      id: "guide",
      label:
        "点 Tutorial 弹出 2 分钟分步教程：4 步教会基础操作，左边选步骤，右边看这一步的短视频",
      problem:
        "③ 新手教程：Renee「mini tutorial to teach client how to use the basic functions」；Wing「step-by-step guidance would improve the experience for first-time users」",
    },
  ],
  feature: [
    "① 模型下面的说明文字改成一句大白话，鼠标移上去再弹示例卡，用户对比着选。",
    "① 备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型，用户不用自己挑。",
    "说明文字：每个模型下面的灰字从技术描述改成一句大白话，写清用它能做什么（照即梦的写法）。",
    "悬停模型卡：鼠标移到某个模型上，下拉右边弹出卡片——示例视频铺满顶部（画面上不压字）→ 模型名 → What it can do 能做什么 → Best for 最佳使用场景，每条带一个具体例子 → 最下面是标签（小圆角：特点标签按含义上色，省钱 / 快绿色、贵橙色、画质紫色；模式标签 Text to Video / Omni Reference / First & Last Frame / Keyframes / Edit Video / Extend Video 等用蓝色）。内容依据各模型接口文档和市场调研；示例视频由运营按模型挑。这套字段以后也喂给 Canvas Agent，用来推荐最合适的模型。",
    "② 不单独做：常用动作 prompt 范本并到 #06「AI 帮写 / 优化 prompt」一起做。",
    "③ 画布顶栏积分左边加「Tutorial」入口，所有用户随时可点；第一次进画布时入口旁弹一句「New here? Learn the basics in 2 minutes.」，点掉或看过后不再弹。",
    "③ 点 Tutorial 弹出分步教程，共 4 步：加节点 → 放产品图并连线 → 选模型写 prompt 生成 → 查看和导出。左边是步骤列表，右边是这一步约 30 秒的操作短视频；底部 Back / Next，最后一步是 Start creating。",
  ],
  edge: [
    "图中的说明文字和使用场景依据各模型接口能力整理，成本标签为示意，上线前由运营按实际模型能力和计费核对；上新模型时这些字段必填。",
    "③ 教程中途关掉：下次点 Tutorial 从上次那一步继续；看完最后一步后入口照常保留。",
    "③ 教程短视频由运营用真实画布录制，图中画面为示意。",
  ],
  refs: [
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
  if (state === "tutorial" || state === "guide" || state === "template")
    return <GuideScene state={state} setState={setState} />;
  return <ModelScene state={state} />;
}

/* ---------- ③ 新手教程：顶栏入口 + 分步弹窗 ---------- */

const STEPS = [
  {
    t: "Add a node",
    d: "Double-click the canvas, or pick a tool from the left bar.",
    len: "0:25",
  },
  {
    t: "Add your product",
    d: "Upload or drag a photo onto the canvas, then connect it to a Video Generator.",
    len: "0:30",
  },
  {
    t: "Pick a model and generate",
    d: "Choose a model, write what should happen, then click Generate.",
    len: "0:40",
  },
  {
    t: "Review and export",
    d: "Preview the result, download it, or send clips to the Video Editor.",
    len: "0:25",
  },
];

function GuideScene({
  state,
  setState,
}: {
  state: string;
  setState: (s: string) => void;
}) {
  const [step, setStep] = useState(0);
  const open = state === "guide";
  const last = step === STEPS.length - 1;
  return (
    <Board
      title="LUMEA Serum Launch"
      topRight={
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setState("guide");
            }}
            className={`flex h-8 items-center gap-1.5 rounded-full border bg-white px-3 text-[12px] font-semibold text-[#250B03] transition-colors duration-150 hover:bg-[#F5F5F5] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none ${open ? "border-[#FF5E1A]" : "border-[#E8E8E8]"}`}
          >
            <GraduationCap size={15} className="text-[#6F6C6C]" />
            Tutorial
          </button>
          {state === "tutorial" ? (
            /* 第一次进画布：入口下方一句提示，点掉或看过后不再出现 */
            <div className="absolute top-10 right-0 z-30 w-[236px] rounded-lg bg-[#250B03] p-3 text-white shadow-[0_8px_24px_rgb(37_11_3/0.18)]">
              <span className="absolute -top-1 right-8 size-2.5 rotate-45 bg-[#250B03]" />
              <div className="text-[13px] font-semibold">New here?</div>
              <div className="mt-0.5 text-[12px] leading-[18px] text-white/75">
                Learn the basics in 2 minutes.
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setState("guide")}
                  className="inline-flex h-7 items-center rounded-md bg-white px-2.5 text-[12px] font-semibold text-[#250B03] hover:bg-white/90"
                >
                  Show me
                </button>
                <button
                  type="button"
                  className="inline-flex h-7 items-center rounded-md px-2 text-[12px] font-semibold text-white/75 hover:text-white"
                >
                  Later
                </button>
              </div>
            </div>
          ) : null}
        </div>
      }
    >
      <Wire
        from={[IMG33.x + IMG33.w + 6, IMG33.y + 26 + 138]}
        to={[V33.x - 6, V33.y + 26 + 200]}
      />
      <Node
        {...IMG33}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...V33} title="Shot 1 · Video" icon={NODE_ICON.video}>
        <EmptyBody h={400} />
      </Node>

      {open ? (
        <Modal
          title="Learn the basics in 2 minutes"
          subtitle={`Step ${step + 1} of ${STEPS.length}. You can open this again from Tutorial at the top.`}
          width={780}
          onClose={() => setState("tutorial")}
          footer={
            <>
              {step > 0 ? (
                <Btn kind="ghost" onClick={() => setStep(step - 1)}>
                  Back
                </Btn>
              ) : (
                <Btn kind="ghost" onClick={() => setState("tutorial")}>
                  Skip
                </Btn>
              )}
              <Btn
                kind="dark"
                onClick={() =>
                  last ? setState("tutorial") : setStep(step + 1)
                }
              >
                {last ? "Start creating" : "Next"}
              </Btn>
            </>
          }
        >
          <div className="flex gap-5">
            <ol className="flex w-[260px] shrink-0 flex-col gap-1.5">
              {STEPS.map((x, i) => (
                <li key={x.t}>
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    className={`flex w-full gap-3 rounded-lg p-3 text-left transition-colors duration-150 ${i === step ? "bg-[#F5F5F5]" : "hover:bg-[#FAFAFA]"}`}
                  >
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${i < step ? "bg-[#250B03] text-white" : i === step ? "bg-[#FF5E1A] text-white" : "border border-[#E8E8E8] bg-white text-[#6F6C6C]"}`}
                    >
                      {i < step ? <Check size={13} /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-[#250B03]">
                        {x.t}
                      </span>
                      {i === step ? (
                        <span className="mt-0.5 block text-[12px] leading-[18px] text-[#6F6C6C]">
                          {x.d}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {/* 这一步的操作短视频（示意：运营用真实画布录制） */}
            <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] bg-[radial-gradient(#DADADA_1px,transparent_1px)] [background-size:14px_14px]">
              <div className="flex items-center gap-6">
                <div className="w-[104px] overflow-hidden rounded-lg border border-[#E8E8E8] bg-white shadow-sm">
                  {step >= 1 ? (
                    <Media
                      src={MEDIA.serum2}
                      ratio="4/5"
                      rounded="rounded-none"
                    />
                  ) : (
                    <div className="aspect-[4/5]" />
                  )}
                </div>
                <div
                  className={`h-px w-8 ${step >= 1 ? "bg-[#9E9E9E]" : "bg-transparent"}`}
                />
                <div className="w-[104px] overflow-hidden rounded-lg border border-[#FF5E1A] bg-white shadow-sm">
                  {step >= 3 ? (
                    <Media
                      src={MEDIA.ugc2}
                      ratio="9/16"
                      rounded="rounded-none"
                    />
                  ) : (
                    <div className="flex aspect-[9/16] items-center justify-center text-[11px] text-[#9E9E9E]">
                      Video
                    </div>
                  )}
                </div>
              </div>
              <span className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full bg-[#250B03]/70 text-white">
                <Play size={20} className="ml-0.5" fill="currentColor" />
              </span>
              <span className="absolute bottom-2.5 left-2.5 inline-flex h-6 items-center rounded bg-black/55 px-2 text-[11px] font-semibold text-white tabular-nums">
                {STEPS[step].len}
              </span>
            </div>
          </div>
        </Modal>
      ) : null}
    </Board>
  );
}

/* ---------- ① 模型选择：以 UAT 画布 + Model Settings 下拉为底 ---------- */

type VUse = { title: string; example: string };
type VModel = {
  id: string;
  logo: ModelId;
  name: string;
  /** 下拉里的一句大白话 */
  desc: string;
  /** 能力：这个模型能做到什么 */
  can: string[];
  /** 最佳使用场景，带一个具体例子 */
  best: VUse[];
  /** 模式标签：支持的全部生成模式 */
  modes?: string[];
  /** 特点标签：成本、速度、画质、时长等，可多个 */
  tags: string[];
  sample: string;
};
/* 能力和场景依据：各模型 SKILL.md（后台模型目录 + fal / BytePlus 接口）+ 2026-12 市场调研
   （Kling 官方博客、Higgsfield、Pollo、Zeely、WaveSpeed 对 Kling 4.0 / 3.0 的评测；ByteDance Seed、BytePlus、Dreamina 的 Seedance 2.5 介绍；
   Alibaba Cloud、Scenario、Pollo 的 Wan 3.0 介绍）。Seedance 2.5 Flash 没有公开资料，只按 UAT 现有说明写。
   成本类标签为示意，上线前由运营按实际计费核对。这套字段以后也喂给 Canvas Agent，用来推荐最合适的模型。 */
const VMODELS: VModel[] = [
  {
    id: "sd25",
    logo: "seedance",
    name: "Seedance 2.5",
    desc: "Our best quality. Mix many product photos, clips and music into one ad up to 30s.",
    can: [
      "One continuous take up to 30s",
      "Use up to 30 images, 10 clips and 10 audio files as references",
      "Native sound that can follow the beat of your music",
      "Edit or extend a clip you already have",
    ],
    best: [
      { title: "Ads built from a full product shoot", example: "Feed in every pack shot and model photo, get one polished 30s ad" },
      { title: "Music-driven montages", example: "Cuts land on the beat of your track" },
      { title: "Fixing part of a finished video", example: "Swap the background or extend the ending without re-shooting" },
      { title: "Testing ad variations", example: "Same product, different hooks and scenes" },
    ],
    modes: ["Text to Video", "Omni Reference", "First & Last Frame", "Edit Video", "Extend Video"],
    tags: ["Best quality", "High cost", "Up to 30s", "With audio", "Many references"],
    sample: MEDIA.ugc2,
  },
  {
    id: "sd25f",
    logo: "seedance",
    name: "Seedance 2.5 Flash",
    desc: "Same Seedance look, faster and cheaper. Good for drafts and lots of variations.",
    can: ["The Seedance 2.5 look, generated faster and at a lower cost"],
    best: [
      { title: "Drafts before the final version", example: "Check the motion and framing, then switch to Seedance 2.5" },
      { title: "High-volume variations", example: "Many versions of one idea for A/B testing" },
    ],
    tags: ["Fast", "Economical", "Great for drafts"],
    sample: MEDIA.ugc2,
  },
  {
    id: "k3",
    logo: "kling3",
    name: "Kling 3.0",
    desc: "Bring one product or character photo to life, up to 6 shots with sound. Offers 4K.",
    can: [
      "Bring a still photo to life from the first frame",
      "Up to 6 shots in one clip of up to 15s",
      "Keep up to 3 characters or products consistent",
      "Native 4K output, with sound",
    ],
    best: [
      { title: "E-commerce product clips", example: "Turn a white-background pack shot into a lively product video" },
      { title: "Short UGC-style ads under 15s", example: "A creator picks up the product and reacts" },
      { title: "4K hero shots", example: "Website banners and big-screen visuals" },
    ],
    modes: ["Text to Video", "First & Last Frame"],
    tags: ["Cost-effective", "4K", "With audio", "Multi-shot"],
    sample: MEDIA.ugc1,
  },
  {
    id: "k4",
    logo: "kling4",
    name: "Kling 4.0",
    desc: "Plan an ad shot by shot, up to 30s, with the same person or product in every shot.",
    can: [
      "Up to 30s in one go, planned shot by shot",
      "Pin key moments: start, end and up to 8 frames in between",
      "Keep the same person or product across every shot",
      "Mix product photos, reference clips and saved voices in one shot",
      "Edit a finished clip with a prompt",
    ],
    best: [
      { title: "Product commercials", example: "Lifestyle scenes cut with close-ups of your product" },
      { title: "Story ads with a recurring host", example: "The same creator or mascot from the first shot to the last" },
      { title: "Ads where timing matters", example: "The logo lands exactly at 0:08, the product turns at 0:15" },
      { title: "Changing a finished clip", example: "Swap the product or the scene, keep the rest" },
    ],
    modes: ["Text to Video", "Omni Reference", "First & Last Frame", "Keyframes", "Edit Video"],
    tags: ["Mid cost", "Up to 30s", "Multi-shot", "Consistent characters"],
    sample: MEDIA.ugc1,
  },
  {
    id: "wan",
    logo: "wan",
    name: "Wan 3.0 Prime",
    desc: "Paste a product page or brief and get an ad, fast.",
    can: [
      "Read a product page or document and turn it into an ad",
      "Up to 30s with sound",
      "Use images, clips and audio together as references",
      "The faster version of Wan 3.0",
    ],
    best: [
      { title: "Product page to ad", example: "Paste your store link, get a first-draft ad" },
      { title: "Short-form ads and product demos", example: "Explain what the product does in under 30s" },
      { title: "Quick drafts", example: "Try the idea fast, then finish it on another model" },
    ],
    modes: ["Text to Video", "Omni Reference", "First & Last Frame", "From a web page"],
    tags: ["Fast", "Budget-friendly", "Up to 30s", "With audio"],
    sample: MEDIA.snow,
  },
];

const IMG33 = { x: 40, y: 150, w: 180 };
const V33 = { x: 250, y: 150, w: 200 };

function ModelScene({
  state,
}: {
  state: string;
}) {
  const sel = "k3";
  const order = ["sd25", "sd25f", "k3", "k4", "wan"];
  const hovered = state === "hover" ? "k4" : null;
  const hov = VMODELS.find((m) => m.id === hovered);

  return (
    <Board title="LUMEA Serum Launch">
      <Wire
        from={[IMG33.x + IMG33.w + 6, IMG33.y + 26 + 138]}
        to={[V33.x - 6, V33.y + 26 + 200]}
      />
      <Node
        {...IMG33}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node
        {...V33}
        title="Shot 1 · Video"
        icon={NODE_ICON.video}
        selected
        z={20}
      >
        <EmptyBody h={400} />
      </Node>

      <div
        className={`absolute z-30 w-[380px] rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]`}
        style={{ left: V33.x + V33.w + 24, top: 104 }}
      >
        <div className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#250B03]">
          <Settings2 size={16} className="text-[#6F6C6C]" /> Model Settings
        </div>
        <div className="mb-1.5 text-[13px] text-[#6F6C6C]">Model</div>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-[#FF5E1A] px-3 text-[14px] font-medium text-[#250B03] ring-[3px] ring-[#FF5E1A]/12">
          <ModelLogo m="kling3" size={18} />
          Kling 3.0
          <ChevronDown size={16} className="ml-auto text-[#6F6C6C]" />
        </div>

        <div className="mt-1.5 rounded-lg border border-[#E8E8E8] p-1">
          {order.map((id) => {
            const m = VMODELS.find((x) => x.id === id)!;
            const on = sel === id;
            return (
              <div key={id}>
                <div
                  className={`flex items-start gap-2.5 rounded-md px-2.5 py-2 ${on ? "bg-[#F5F5F5]" : ""}`}
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F5F5F5]">
                    <ModelLogo m={m.logo} size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#250B03]">
                      {m.name}
                    </div>
                    {m.desc ? (
                      <div className="line-clamp-2 text-[12px] leading-[18px] text-[#6F6C6C]">
                        {m.desc}
                      </div>
                    ) : null}
                  </div>
                  {on ? (
                    <Check size={15} className="mt-1 text-[#FF5E1A]" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 悬停模型卡：示例视频铺满顶部（画面上不压字）→ 模型名 → 能做什么 → 最佳场景（带例子）→ 标签 */}
      {hov ? (
        <div
          className="absolute z-40 w-[400px] overflow-hidden rounded-xl border border-[#E8E8E8] bg-white shadow-[0_12px_32px_rgb(37_11_3/0.14),0_1px_2px_rgb(0_0_0/0.05)]"
          style={{ left: V33.x + V33.w + 24 + 380 + 8, top: 48 }}
        >
          <Media src={hov.sample} video ratio="16/9" rounded="rounded-none" />
          <div className="px-4 pt-2.5 pb-3">
            <div className="mb-2 flex items-center gap-1.5 text-[17px] font-semibold text-[#250B03]">
              <ModelLogo m={hov.logo} size={18} />
              {hov.name}
            </div>
            <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">What it can do</div>
            <CanList m={hov} />
            <div className="mt-3 border-t border-[#F0F0F0] pt-2.5">
              <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Best for</div>
              <ul className="space-y-1.5">
                {hov.best.map((u) => (
                  <li key={u.title} className="text-[12px] leading-[18px]">
                    <span className="font-semibold text-[#250B03]">{u.title}</span>
                    <span className="text-[#6F6C6C]"> · {u.example}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-3 border-t border-[#F0F0F0] pt-3">
              <TagRow m={hov} />
            </div>
          </div>
        </div>
      ) : null}

    </Board>
  );
}

function TagRow({ m }: { m: VModel }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {m.tags.map((t) => (
        <span key={t} className={`inline-flex h-5 items-center rounded-[4px] px-1.5 text-[11px] font-semibold ${tagTone(t)}`}>
          {t}
        </span>
      ))}
      {m.modes?.map((x) => (
        <span key={x} className="inline-flex h-5 items-center rounded-[4px] bg-[#EFF4FF] px-1.5 text-[11px] font-semibold text-[#2F5BD3]">
          {x}
        </span>
      ))}
    </div>
  );
}

function CanList({ m }: { m: VModel }) {
  return (
    <ul className="space-y-1">
      {m.can.map((x) => (
        <li key={x} className="flex gap-1.5 text-[12px] leading-[18px] text-[#250B03]">
          <Check size={13} className="mt-[3px] shrink-0 text-[#067647]" />
          {x}
        </li>
      ))}
    </ul>
  );
}

/* 特点标签配色：省钱 / 快的绿色，贵的橙色，中等成本琥珀色，画质紫色，其余灰色；模式标签另用蓝色 */
function tagTone(t: string) {
  if (["Cost-effective", "Economical", "Budget-friendly", "Low cost", "Fast", "Great for drafts"].includes(t)) return "bg-[#ECFDF3] text-[#067647]";
  if (t === "High cost") return "bg-[#FFF3EC] text-[#C2410C]";
  if (t === "Mid cost") return "bg-[#FFFAEB] text-[#B54708]";
  if (["Best quality", "4K"].includes(t)) return "bg-[#F4F3FF] text-[#5925DC]";
  return "bg-[#F5F5F5] text-[#525252]";
}
