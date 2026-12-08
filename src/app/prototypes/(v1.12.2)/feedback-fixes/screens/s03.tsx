"use client";

/* #03 Agent 分步生成：用户一个 prompt 要配音 + 字幕 + 文字动效时，Agent 先说明为什么分步，
   方案拆成 画面(不带字)→ 配音 → 字幕(真实字体)→ 音乐合成，每步单独确认、单独扣分;Canvas 的 Video Generator 也给轻提示。 */

import { Captions, Check, Clapperboard, Film, Lightbulb, Mic, Music, Sparkles, Video, Wand2 } from "lucide-react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CanvasNode, CanvasShell, CreditIcon, GRAD, MEDIA, Media, Pill, PromptPanel, SHADOW_CARD, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Agent 说明原因，方案拆成 4 步" },
    { id: "step2", label: "第 1 步完成：画面出来了，再确认第 2 步配音" },
    { id: "canvas", label: "Canvas：Video Generator 输入框轻提示" },
  ],
  feature: [
    "用户的需求里同时有对白 / 配音、字幕、屏幕文字或文字动效时，Agent 先用一句话说明：一次生成这些内容文字容易变形(尤其中文),所以分几步做，然后给分步方案。",
    "分步方案卡(PLAN · 4 steps)按顺序列出：① Visuals(视频模型，prompt 带 no on-screen text)② Voiceover(音频模型)③ Subtitles(按配音识别时间轴，用真实字体渲染)④ Music & merge(在 Editor 里合成)。每步写模型、参数、积分，当前要执行的那一步高亮，后面的步骤是灰的「Next」。",
    "每次只执行一步：按钮写「Generate step 1 · Visuals」,只扣这一步的积分;做完一步卡片上打勾、显示结果缩略图、耗时和实扣，再出下一步的确认按钮。",
    "Agent 写给视频模型的 prompt 默认不让模型画中 / 日 / 韩文字(no on-screen text);少量英文短标题由 Agent 判断是否保留。",
    "字幕功能上线前：第 3 步显示为「Add in Editor」,Agent 在方案里说明「中文字幕由模型生成容易变形，本次默认不加，可在剪辑工具里添加」。",
    "Canvas 的 Video Generator：prompt 里同时出现对白 + 字幕 + 文字效果时，输入框下方出现一条轻提示和「Split into steps with AI」入口，点击后在画布上拆成画面 / 配音 / 字幕几个节点。用户可以点 ✕ 关掉提示照常生成。",
  ],
  edge: [
    "用户坚持一次生成(「just do it in one go」):Agent 照做，但在方案卡上提示「On-screen Chinese text may come out garbled」,不阻止。",
    "某一步失败：只重试这一步，前面已完成的步骤和积分不受影响。",
    "用户中途改需求(比如改配音语言):只重做受影响的步骤，方案卡上把要重做的步骤重新标为待确认，其余保留。",
    "只有英文短标题(如「NEW」「50% OFF」)时不触发分步提示。",
  ],
  refs: [
    {
      name: "即梦",
      how: "Agent 模式会主动拆解需求、多轮交互逐步完善，不是一次把所有要求塞进一个生成任务；每张结果可单独编辑或再转视频。我们照这个让 Agent 默认分步、每步确认。",
      url: "https://www.woshipm.com/ai/6267577.html",
    },
    {
      name: "CapCut",
      how: "字幕走「自动识别字幕」:语音转文字生成带时间轴的字幕，再用真实字体和样式渲染、可逐句改字。我们照这个把字幕做成独立一步，不让视频模型画字。",
      url: "https://www.capcut.com/help/how-to-recognise-subtitles",
      shot: "03-capcut.png",
    },
  ],
};

type Step = { n: number; icon: ReactNode; title: string; meta: string; credits: string; status: "done" | "current" | "next"; result?: ReactNode };

function StepRow({ s }: { s: Step }) {
  const cur = s.status === "current";
  return (
    <div className={`flex gap-3 px-4 py-3 ${cur ? "bg-[#FFF8F4]" : ""}`}>
      <span
        className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${s.status === "done" ? "bg-[#E9F7EE] text-[#0B7A2B]" : cur ? "bg-[#FF5E1A] text-white" : "bg-[#F0F0F0] text-[#9E9E9E]"}`}
      >
        {s.status === "done" ? <Check size={14} /> : s.n}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={s.status === "next" ? "text-[#9E9E9E]" : "text-[#6F6C6C]"}>{s.icon}</span>
          <span className={`text-[14px] font-semibold ${s.status === "next" ? "text-[#6F6C6C]" : ""}`}>{s.title}</span>
          {s.status === "next" ? <Tag>Next</Tag> : null}
          {s.status === "done" ? <Tag tone="green">Done</Tag> : null}
          <span className="ml-auto flex items-center gap-1 text-[13px] font-semibold tabular-nums">
            {s.credits === "—" ? <span className="text-[#9E9E9E]">—</span> : (
              <>
                <CreditIcon size={12} />
                {s.credits}
              </>
            )}
          </span>
        </div>
        <div className="mt-0.5 pl-[22px] text-[12px] leading-5 text-[#6F6C6C]">{s.meta}</div>
        {s.result}
      </div>
    </div>
  );
}

function AgentPart({ state, setState }: ScreenProps) {
  const done1 = state === "step2";
  const steps: Step[] = [
    {
      n: 1,
      icon: <Video size={14} />,
      title: "Visuals",
      meta: "Seedance 2.0 · 9:16 · 20s · 720p · 4 shots · no on-screen text",
      credits: "1,200",
      status: done1 ? "done" : "current",
      result: done1 ? (
        <div className="mt-2 flex items-center gap-2 pl-[22px]">
          <Media src={MEDIA.ugc1} video ratio="9/16" className="w-9" rounded="rounded-md" />
          <Media src={MEDIA.ugc2} video ratio="9/16" className="w-9" rounded="rounded-md" />
          <span className="text-[12px] text-[#9E9E9E]">3m 12s · 1,200 credits charged</span>
        </div>
      ) : undefined,
    },
    { n: 2, icon: <Mic size={14} />, title: "Cantonese voiceover", meta: "Seed Audio 1.0 · Host clone · ~20s · 38 characters", credits: "21", status: done1 ? "current" : "next" },
    { n: 3, icon: <Captions size={14} />, title: "Subtitles", meta: "Traditional Chinese · timed to the voiceover · real font, not drawn by the model", credits: "—", status: "next" },
    { n: 4, icon: <Music size={14} />, title: "Music & merge", meta: "Royalty-free BGM · opens in Editor to merge", credits: "—", status: "next" },
  ];
  return (
    <AgentShell history={AGENT_HISTORY} activeIndex={3} title="Cantonese voiceover script" composer={<AgentComposer />}>
      <UserMsg attachments={[MEDIA.serum1]}>
        Make a 20s Cantonese ad for LUMEA serum — voiceover, Traditional Chinese subtitles, animated text for the offer, and upbeat BGM.
      </UserMsg>
      <AgentMsg>
        Doing voiceover, subtitles and animated text in one video usually garbles the text — Chinese characters especially. I&apos;ll make it in <b>4 steps</b> so each part comes out clean, and
        you confirm each one before it runs.
      </AgentMsg>
      <div className="pl-[38px]">
        <div className={`overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD}`}>
          <div className="flex h-11 items-center gap-2 border-b border-[#E8E8E8] px-4">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6F6C6C]">PLAN</span>
            <span className="text-[14px] font-semibold">4 steps</span>
            <span className="ml-auto text-[12px] text-[#9E9E9E]">Step {done1 ? 2 : 1} of 4 · charged per step</span>
          </div>
          <div className="divide-y divide-[#F0F0F0]">
            {steps.map((s) => (
              <StepRow key={s.n} s={s} />
            ))}
          </div>
          <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-4 py-3">
            <span className="text-[12px] text-[#6F6C6C]">
              {done1 ? "Used so far 1,200 · this step 21" : "This step 1,200 · all steps ≈ 1,221"}
            </span>
            <Btn kind="ghost" className="ml-auto" onClick={() => setState("default")}>
              {done1 ? "Redo step 1" : "Cancel"}
            </Btn>
            <button
              type="button"
              onClick={() => setState(done1 ? "default" : "step2")}
              className={`inline-flex h-10 items-center gap-2 rounded-md px-5 text-[14px] font-bold text-white ${GRAD}`}
            >
              <Sparkles size={15} />
              {done1 ? "Generate step 2 · Voiceover" : "Generate step 1 · Visuals"}
            </button>
          </div>
        </div>
      </div>
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}

function CanvasPart() {
  return (
    <CanvasShell title="LUMEA Cantonese ad">
      <CanvasNode x={190} y={110} w={200} title="bottle.png" icon={<Film size={13} />}>
        <Media src={MEDIA.serum1} ratio="4/5" rounded="rounded-none" />
      </CanvasNode>
      <div className="absolute z-[5] h-[1.5px] bg-[#BDBDBD]" style={{ left: 390, top: 236, width: 120 }} />
      <CanvasNode x={510} y={110} w={250} title="Video Generator" icon={<Clapperboard size={13} />} meta="Seedance 2.0" selected>
        <div className="flex aspect-[9/12] items-center justify-center bg-[#F7F7F7] text-[#C9C9C9]">
          <Video size={30} />
        </div>
      </CanvasNode>
      <PromptPanel
        x={330}
        y={500}
        w={640}
        prompt={
          <>
            20s ad for LUMEA serum. Host says in Cantonese: 「一滴就水潤」. Add Traditional Chinese subtitles at the bottom, animated text 「買一送一」 popping in at 0:15, upbeat BGM…
          </>
        }
        footer={
          <>
            <Pill>Seedance 2.0</Pill>
            <Pill>9:16</Pill>
            <Pill>20s</Pill>
            <Pill>720p</Pill>
            <span className={`ml-auto inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-[14px] font-semibold text-white ${GRAD}`}>
              <Sparkles size={14} />
              Generate · 1,200
            </span>
          </>
        }
      >
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-[#FFF8E1] px-3 py-2 text-[12px] text-[#6B5200]">
          <Lightbulb size={14} className="shrink-0" />
          <span className="flex-1">Dialogue, subtitles and text effects in one prompt often come out garbled.</span>
          <button type="button" className="inline-flex h-7 items-center gap-1 rounded-md bg-white px-2.5 font-semibold text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <Wand2 size={12} />
            Split into steps with AI
          </button>
          <span className="cursor-pointer px-1 text-[#9E8A4A]">✕</span>
        </div>
      </PromptPanel>
    </CanvasShell>
  );
}

export default function Screen(p: ScreenProps) {
  return p.state === "canvas" ? <CanvasPart /> : <AgentPart {...p} />;
}
