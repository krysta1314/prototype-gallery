"use client";

/* #09 生成参数默认值:新节点按「上游比例 → 本画布上次用的模型和参数 → 推荐默认值」取值，不再落到 2s / 480p / Adaptive;
   换模型保留已选比例 / 分辨率 / 秒数，新模型不支持时才改成最接近的值并提示;
   生成按钮写出秒数和积分;Marketing Agent 的 Model Settings 按视频 / 图片 / 音频分开 Auto / Manual。 */

import { Check, ChevronDown, Image as ImageIcon, Info, Mic, Plus, Sparkles, Video } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CanvasShell, AgentShell, AgentMsg, UserMsg, MEDIA, Menu, Toast, Pill, IconBtn, SHADOW_FLOAT, GRAD } from "../kit";
import { Node, Wire, NodePanel, GenBtn, Fill, EmptyGen, Thumb, ParamBtn } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：新节点沿用上游比例和上次参数" },
    { id: "menu", label: "点模型：每个模型写清支持范围" },
    { id: "switched", label: "换模型：保留参数，不支持才改并提示" },
    { id: "agent", label: "Agent：Model Settings 按类型分开" },
  ],
  feature: [
    "新建 Video / Image Generator 节点时按顺序取默认值：① 有上游图片 / 视频 → 沿用上游比例；② 本画布用过视频模型 → 沿用上一次的模型、分辨率、秒数；③ 都没有才用系统推荐值 9:16 · 720p · 5s（不再是 Adaptive · 480p · 2s）。",
    "参数栏下方一行小字写明值从哪来（9:16 from Keyframe 2 · Model and settings from Shot 1），悬停 ⓘ 看完整规则。",
    "点模型 → 下拉里每个模型下方写支持的秒数和最高分辨率，当前模型打勾。一次点选立即生效。",
    "换模型时比例、分辨率、秒数原样带过去；新模型不支持某个值时改成最接近的可用值，被改的参数橙色描边 3 秒，顶部 toast 说明（Duration changed to 6s · Hailuo 03 supports 6s / 10s）。",
    "Generate 按钮上始终写出本次秒数和积分（Generate · 5s · 108），点之前就能发现「只有 2 秒」。",
    "Marketing Agent 的 Model Settings 按 Video / Image / Audio 三行分开，各自 Auto / Manual。只把 Audio 切到 Manual 选克隆声音，视频和图片仍是 Auto，面板底部写「Video and image settings unchanged」。",
    "某一类从 Auto 切到 Manual 时，初始值沿用 Auto 正在用的参数，不落到最低档。",
  ],
  edge: [
    "上游是 Adaptive / 自定义比例的图：新节点取最接近的标准比例（如 4:5），并在来源说明里写「4:5 (closest to Keyframe 2)」。",
    "上游有多张不同比例的图：取第一张（连线顺序最前）的比例，来源说明写明是哪一张。",
    "新模型不支持当前比例（如只支持 16:9）：比例改成 16:9，toast 写明；生成前 Generate 旁出现橙色小点提醒。",
    "成片时长和提交的 duration 不一致：节点上提示「This video is 2s, shorter than the 5s you set」，自动退回差额积分或免费重出（待和开发确认实现方式）。",
    "画布里有多个用过的视频模型：取最后一次成功生成的那个。",
    "Agent 发现参数明显偏离用户要求（要 20 秒 Reel，参数却是 2 秒）：在方案卡里提示，并给「Use 9:16 · 1080p · 20s」一键改回。",
  ],
  refs: [
    {
      name: "Runway",
      how: "Image to Video 时输出比例自动跟随输入图（取最接近的比例），用户仍可手动改；我们照它让新节点默认沿用上游图片的比例。",
      url: "https://docs.dev.runwayml.com/assets/inputs",
      shot: "09-runway.png",
    },
    {
      name: "Midjourney",
      how: "Create 页的设置面板里选的模型、比例会作为默认值套用到之后所有的生成，直到用户再改；对应我们「沿用本画布上次的模型和参数」，不每次重置。",
      url: "https://docs.midjourney.com/hc/en-us/articles/33390732264589",
      shot: "09-midjourney.png",
    },
  ],
};

const MODELS = [
  { name: "Kling 4.0", hint: "5s / 10s · up to 1080p" },
  { name: "Seedance 2.0", hint: "4–15s · up to 1080p" },
  { name: "Hailuo 03", hint: "6s / 10s · up to 1080p" },
  { name: "Wan 3.0 Prime", hint: "2–30s · up to 1080p" },
  { name: "Veo 4", hint: "4s / 6s / 8s · up to 4K" },
];

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "agent") return <AgentSettings />;

  const switched = state === "switched";
  const model = switched ? "Hailuo 03" : "Kling 4.0";
  const dur = switched ? "6s" : "5s";

  return (
    <CanvasShell title="LUMEA Serum Reel">
      {switched ? (
        <Toast action={<button onClick={() => setState("default")}>Undo</button>}>
          <Info size={15} />
          Duration changed to 6s · Hailuo 03 supports 6s / 10s
        </Toast>
      ) : null}

      {/* 上一次的视频(本画布) */}
      <Node x={100} y={96} w={180} h={300} title="Shot 1 · Video" icon={<Video size={13} />} meta="Kling 4.0">
        <Fill src={MEDIA.ugc1} video />
      </Node>
      <div className="absolute z-10 rounded-md bg-white/90 px-1.5 text-[10px] font-semibold text-[#6F6C6C]" style={{ left: 108, top: 392 }}>
        9:16 · 1080p · 5s
      </div>

      {/* Keyframe 2 → Shot 2(新建) */}
      <Node x={330} y={96} w={180} h={300} title="Keyframe 2" icon={<ImageIcon size={13} />} meta="9:16" handles="right">
        <Fill src={MEDIA.serum2} />
      </Node>
      <Wire from={[510, 96 + 26 + 150]} to={[580, 96 + 26 + 150]} hl />
      <Node x={580} y={96} w={180} h={300} title="Shot 2 · Video" icon={<Video size={13} />} meta="New" selected>
        <EmptyGen kind="video" sub="Configure settings and start generation" />
      </Node>

      {/* 参数面板 */}
      <NodePanel x={580} y={436} w={600}>
        <div className="flex min-h-[44px] items-start gap-2">
          <Thumb src={MEDIA.serum2} size={36} />
          <div className="flex-1 pt-0.5 text-[13px] leading-5 text-[#250B03]">The serum bottle rotates slowly on a marble counter, soft morning light, water droplets catching the light.</div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          <ParamBtn icon={<Video size={13} className="text-[#6F6C6C]" />} active={state === "menu"} onClick={() => setState(state === "menu" ? "default" : "menu")}>
            {model}
            <ChevronDown size={12} className="text-[#9E9E9E]" />
          </ParamBtn>
          <Pill>9:16</Pill>
          <Pill>1080p</Pill>
          <Pill active={switched}>{dur}</Pill>
          <div className="ml-auto">
            <GenBtn extra={dur} credits={switched ? 96 : 108} />
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1.5 border-t border-[#E8E8E8] pt-2 text-[11px] text-[#6F6C6C]">
          <Info size={12} className="shrink-0 text-[#9E9E9E]" />
          <span>
            <b className="font-semibold text-[#250B03]">9:16</b> from Keyframe 2 · <b className="font-semibold text-[#250B03]">Model and settings</b> from Shot 1, your last video on this canvas
          </span>
        </div>

        {state === "menu" ? (
          <Menu className="w-[260px]" style={{ left: 12, bottom: 96 }}>
            <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold tracking-wide text-[#9E9E9E]">VIDEO MODEL</div>
            {MODELS.map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => setState(m.name === "Hailuo 03" ? "switched" : "default")}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left hover:bg-[#F5F5F5] ${m.name === "Hailuo 03" ? "bg-[#F5F5F5]" : ""}`}
              >
                <span className="min-w-0 flex-1">
                  <span className={`block text-[13px] text-[#250B03] ${m.name === model ? "font-semibold" : "font-medium"}`}>{m.name}</span>
                  <span className="block text-[11px] text-[#9E9E9E]">{m.hint}</span>
                </span>
                {m.name === model ? <Check size={14} className="text-[#FF5E1A]" /> : null}
              </button>
            ))}
            <div className="mt-1 border-t border-[#E8E8E8] px-2.5 pt-1.5 pb-1 text-[11px] leading-4 text-[#9E9E9E]">Your ratio, resolution and duration carry over when the new model supports them.</div>
          </Menu>
        ) : null}
      </NodePanel>
    </CanvasShell>
  );
}

/* Marketing Agent:Model Settings 按类型分开 */
function AgentSettings() {
  return (
    <AgentShell
      title="LUMEA serum 4-shot UGC ad"
      composer={
        <div className="relative">
          {/* Model Settings 弹层 */}
          <div className={`absolute bottom-[calc(100%+8px)] left-12 z-30 w-[440px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT}`}>
            <div className="px-2.5 pt-1.5 pb-2 text-[13px] font-semibold">Model Settings</div>
            <TypeRow icon={<Video size={14} />} label="Video" mode="Auto" summary="Kling 4.0 · 9:16 · 1080p · 5s" />
            <TypeRow icon={<ImageIcon size={14} />} label="Image" mode="Auto" summary="GPT-image-2 · 9:16 · High" />
            <TypeRow icon={<Mic size={14} />} label="Audio" mode="Manual" summary="" voice />
            <div className="mx-1 mt-1.5 flex items-center gap-1.5 rounded-md bg-[#F1FAF4] px-2.5 py-2 text-[12px] text-[#0B7A2B]">
              <Check size={13} />
              Video and image settings unchanged
            </div>
          </div>
          <div className="rounded-xl border border-[#E8E8E8] bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <div className="min-h-[44px] text-[14px] leading-[21px] text-[#250B03]">Use my cloned voice for the voiceover.</div>
            <div className="mt-2 flex items-center gap-1.5">
              <IconBtn title="Attach">
                <Plus size={16} />
              </IconBtn>
              <Pill icon={<Sparkles size={13} />}>Agent</Pill>
              <Pill active>
                Model settings
                <span className="rounded bg-[#FF5E1A]/12 px-1 text-[10px] font-bold">1 Manual</span>
              </Pill>
              <div className="ml-auto">
                <span className={`flex size-8 items-center justify-center rounded-md ${GRAD} text-white`}>
                  <Mic size={15} />
                </span>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <UserMsg attachments={[MEDIA.serum1]}>Make a 4-shot 9:16 UGC ad for our vitamin C serum, 1080p, warm morning light.</UserMsg>
      <AgentMsg>
        <p>Here&apos;s the plan: 4 shots × 5s with Kling 4.0 at 9:16 · 1080p, a warm voiceover and soft acoustic music.</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4].map((m, i) => (
            <div key={i}>
              <div className="overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m} alt="" className="aspect-[9/16] w-full object-cover" />
              </div>
              <div className="mt-1 text-[12px] text-[#6F6C6C]">Shot {i + 1} · 5s</div>
            </div>
          ))}
        </div>
      </AgentMsg>
    </AgentShell>
  );
}

function TypeRow({ icon, label, mode, summary, voice }: { icon: React.ReactNode; label: string; mode: "Auto" | "Manual"; summary: string; voice?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-md px-2.5 py-2 hover:bg-[#FAFAFA]">
      <span className="text-[#6F6C6C]">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold">{label}</div>
        {voice ? (
          <div className="mt-1 flex h-8 w-[200px] items-center gap-2 rounded-md border border-[#E8E8E8] px-2.5 text-[12px]">
            <span className="flex size-5 items-center justify-center rounded-full bg-[#FFF1E8] text-[#FF5E1A]">
              <Mic size={11} />
            </span>
            <span className="flex-1 font-medium">My voice · Clone 1</span>
            <ChevronDown size={12} className="text-[#9E9E9E]" />
          </div>
        ) : (
          <div className="truncate text-[12px] text-[#6F6C6C]">{summary}</div>
        )}
      </div>
      <div className="flex h-8 shrink-0 items-center rounded-md bg-[#F5F5F5] p-0.5 text-[12px] font-semibold">
        {(["Auto", "Manual"] as const).map((m) => (
          <span key={m} className={`flex h-7 items-center rounded-[6px] px-2.5 ${m === mode ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#9E9E9E]"}`}>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
