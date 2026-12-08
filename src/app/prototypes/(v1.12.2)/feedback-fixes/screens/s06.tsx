"use client";

/* #06 Canvas 生成节点里直接让 AI 帮写 / 优化 prompt:
   Prompt 面板加 Enhance(按所选模型和已连接的参考图改写,按 token 扣约 1 积分),改写结果左右对比、可撤销;
   对比区下方有一句话的 Ask AI,在当前 prompt 上继续改。 */

import { useEffect, useState } from "react";
import { AlertCircle, ArrowUp, Check, Image as ImageIcon, MessageSquare, RotateCcw, Undo2, Video, WandSparkles, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CanvasShell, MEDIA, Btn, Pill, Tag } from "../kit";
import { Node, Wire, NodePanel, GenBtn, Thumb, Fill, EmptyGen, CreditNote } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Prompt 面板有 Enhance" },
    { id: "loading", label: "点 Enhance：改写中" },
    { id: "compare", label: "改写结果对比 + Ask AI" },
    { id: "applied", label: "采用后：可一键撤销" },
    { id: "error", label: "异常：改写失败不扣积分" },
  ],
  feature: [
    "选中 Video / Image Generator 节点，下方 Prompt 面板的 Generate 左边新增「Enhance」按钮，按钮下方小字写预估积分（约 1 积分 / 次，有参考图时约 1–1.5）。",
    "点 Enhance → 输入框变为改写中（可 Cancel），约 2–4 秒后出现对比区：左边用户原文，右边改写结果，新增的描述用浅橙底标出。",
    "对比区顶部写明 AI 用了什么：已连接的参考图（Using serum.png）、按哪个模型和参数写（Written for Seedance 2.0 · 9:16 · 5s）。模型不支持的参数不写进 prompt。",
    "点「Use enhanced」→ 改写结果填入输入框，输入框上方出现「Enhanced · Undo」，点 Undo 回到原文；点「Keep mine」→ 关闭对比区，保留原文。",
    "对比区下方是 Ask AI 一句话输入（如 Make it more cinematic, add Cantonese dialogue），回车后在当前改写结果上继续改，结果同样进对比区，每次单独计费。",
    "输入框为空、但已连接参考图时，Enhance 文案变为「Write for me」，按参考图内容写一段 prompt。",
    "节点工具条上现有的「Ask AI」（针对已生成图片的编辑）改名为「Edit with AI」，避免和这里的 Ask AI 混淆。",
  ],
  edge: [
    "改写失败 / 超时：对比区换成错误提示「Couldn't enhance this prompt. No credits were charged.」+ Try again，原文不变、不扣积分。",
    "积分不足（少于 1 积分）：Enhance 置灰，悬停提示「Not enough credits」，Generate 同样置灰。",
    "输入框为空且没有连接任何参考图：Enhance 置灰，悬停提示「Type an idea or connect an image first」。",
    "原文超过模型 prompt 上限：改写结果会压缩到上限内，并在对比区写「Shortened to fit Seedance 2.0's limit」。",
    "改写中切换模型或断开参考图：取消本次改写、不扣积分，按新设置重新点 Enhance。",
    "内容审核不通过（如真人名人姓名）：提示「This prompt can't be enhanced」并说明原因，不扣积分。",
  ],
  refs: [
    {
      name: "Adobe Firefly",
      how: "视频生成的 prompt 框里有「Enhance prompt」，一键把短描述扩写成详细 prompt，扩写后可以继续手改；我们照它把按钮放在输入框里，并加上左右对比和 Undo。",
      url: "https://helpx.adobe.com/firefly/work-with-audio-and-video/work-with-video/enhance-your-prompt-for-video-generation.html",
      shot: "06-adobe-firefly.png",
    },
    {
      name: "Higgsfield",
      how: "Create Video 的 prompt 框底部有「Enhance」开关，开启后提交前自动润色 prompt；我们做成手动按钮 + 结果可见，避免用户不知道 prompt 被改了什么。",
      url: "https://higgsfield.ai/create/video",
    },
    {
      name: "Freepik Spaces",
      how: "画布里的 Assistant / Text 节点能把粗略想法改写成完整 prompt 再连到图片 / 视频节点；我们不另加节点，直接做进生成节点的 Prompt 面板，少一次连线。",
      url: "https://www.freepik.com/ai/docs/text-nodes",
      shot: "06-freepik-spaces.png",
    },
  ],
};

const ORIGINAL = "serum bottle on stone, slow push in";

/** 改写结果：[文字, 是否新增] */
const ENHANCED: [string, boolean][] = [
  ["A frosted glass ", true],
  ["serum bottle", false],
  [" stands on wet black ", true],
  ["stone", false],
  [", soft morning side light, water droplets on the glass. ", true],
  ["Slow", false],
  [" dolly ", true],
  ["push-in", false],
  [" from medium shot to close-up, shallow depth of field, calm and premium mood.", true],
];
const ENHANCED_TEXT = ENHANCED.map(([t]) => t).join("");

export default function Screen({ state, setState }: ScreenProps) {
  /* 改写中 → 2 秒后自动出结果 */
  /* 只有在画面里点了 Enhance / Ask AI 才自动出结果;从演示状态直接切到「改写中」时停在这一帧 */
  const [kicked, setKicked] = useState(false);
  useEffect(() => {
    if (state !== "loading" || !kicked) return;
    const t = setTimeout(() => {
      setKicked(false);
      setState("compare");
    }, 2200);
    return () => clearTimeout(t);
  }, [state, kicked, setState]);
  const [ask, setAsk] = useState("Make it more cinematic, add Cantonese dialogue");
  const run = () => {
    setKicked(true);
    setState("loading");
  };

  const applied = state === "applied";
  const prompt = applied ? ENHANCED_TEXT : ORIGINAL;
  const panelOpen = state === "compare" || state === "error";

  return (
    <CanvasShell title="Summer Serum Launch">
      {/* 参考图节点 */}
      <Node x={110} y={140} w={200} h={250} title="serum.png" icon={<ImageIcon size={13} />} handles="right">
        <Fill src={MEDIA.serum1} />
      </Node>
      <Wire from={[310, 291]} to={[420, 291]} hl />

      {/* 视频生成节点 */}
      <Node x={420} y={170} w={250} h={190} title="Shot 1 · Video" icon={<Video size={13} />} meta="Seedance 2.0" selected>
        <EmptyGen kind="video" />
      </Node>
      <Node x={760} y={170} w={250} h={190} title="Shot 2 · Video" icon={<Video size={13} />} meta="Seedance 2.0">
        <EmptyGen kind="video" />
      </Node>
      <Wire from={[670, 291]} to={[760, 291]} />

      {/* Prompt 面板 */}
      <NodePanel x={420} y={398} w={660}>
        {applied ? (
          <div className="mb-2 flex items-center gap-2">
            <Tag tone="orange">
              <WandSparkles size={11} />
              Enhanced
            </Tag>
            <span className="text-[11px] text-[#9E9E9E]">for Seedance 2.0 · 9:16 · 5s</span>
            <button type="button" onClick={() => setState("default")} className="ml-auto inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[12px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
              <Undo2 size={12} />
              Undo
            </button>
          </div>
        ) : null}

        {/* 输入框 */}
        {state === "loading" ? (
          <div className="relative min-h-[64px] overflow-hidden rounded-md">
            <div className="text-[13px] leading-5 text-[#9E9E9E]">{ORIGINAL}</div>
            <div className="mt-2 flex items-center gap-2 text-[12px] text-[#6F6C6C]">
              <WandSparkles size={13} className="animate-pulse text-[#FF5E1A]" />
              Rewriting for Seedance 2.0 using serum.png…
              <button type="button" onClick={() => setState("default")} className="ml-1 font-semibold text-[#250B03] hover:underline">
                Cancel
              </button>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-2 w-[92%] animate-pulse rounded bg-[#F0F0F0]" />
              <div className="h-2 w-[70%] animate-pulse rounded bg-[#F0F0F0]" />
            </div>
          </div>
        ) : (
          <div className="flex min-h-[44px] items-start gap-2">
            <Thumb src={MEDIA.serum1} size={36} />
            <div className="flex-1 pt-0.5 text-[13px] leading-5 text-[#250B03]">{prompt}</div>
          </div>
        )}

        {/* 对比区 */}
        {state === "compare" ? <Compare ask={ask} setAsk={setAsk} setState={setState} run={run} /> : null}
        {state === "error" ? (
          <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#F5C7BC] bg-[#FDF3F1] px-3 py-2.5">
            <AlertCircle size={15} className="shrink-0 text-[#EB502D]" />
            <div className="flex-1 text-[12px] leading-[18px]">
              <div className="font-semibold text-[#C93D1C]">Couldn&apos;t enhance this prompt. No credits were charged.</div>
              <div className="text-[#6F6C6C]">The AI service timed out. Your original prompt is unchanged.</div>
            </div>
            <Btn size="sm" kind="secondary" icon={<RotateCcw size={12} />} onClick={run}>
              Try again
            </Btn>
            <button type="button" title="Dismiss" onClick={() => setState("default")} className="flex size-7 items-center justify-center rounded-md text-[#9E9E9E] hover:bg-white">
              <X size={14} />
            </button>
          </div>
        ) : null}

        {/* 参数栏 + Enhance + Generate */}
        <div className={`flex items-center gap-1.5 ${panelOpen ? "mt-3 border-t border-[#E8E8E8] pt-3" : "mt-2.5"}`}>
          <Pill>Seedance 2.0</Pill>
          <Pill>9:16</Pill>
          <Pill>720p</Pill>
          <Pill>5s</Pill>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex flex-col items-end">
              <button
                type="button"
                onClick={run}
                disabled={state === "loading"}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-semibold whitespace-nowrap transition disabled:opacity-60 ${
                  state === "default" ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C] hover:bg-[#FFEDE2]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"
                }`}
              >
                <WandSparkles size={13} className={state === "default" ? "text-[#FF5E1A]" : "text-[#6F6C6C]"} />
                Enhance
                <span className="font-medium text-[#9E9E9E]">· ~1 credit</span>
              </button>
            </div>
            <GenBtn credits={60} disabled={state === "loading"} />
          </div>
        </div>
      </NodePanel>
    </CanvasShell>
  );
}

function Compare({ ask, setAsk, setState, run }: { ask: string; setAsk: (v: string) => void; setState: (s: string) => void; run: () => void }) {
  return (
    <div className="mt-3">
      <div className="flex items-center gap-1.5">
        <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-[#F5F5F5] pr-2 pl-0.5 text-[11px] font-medium text-[#6F6C6C]">
          <Thumb src={MEDIA.serum1} size={20} className="rounded" />
          Using serum.png
        </span>
        <span className="inline-flex h-6 items-center rounded-md bg-[#F5F5F5] px-2 text-[11px] font-medium text-[#6F6C6C]">Written for Seedance 2.0 · 9:16 · 5s</span>
        <span className="ml-auto">
          <CreditNote>0.9 credits used</CreditNote>
        </span>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_1.45fr] gap-2">
        <div className="rounded-lg border border-[#E8E8E8] p-2.5">
          <div className="text-[11px] font-semibold tracking-wide text-[#9E9E9E]">YOUR PROMPT</div>
          <div className="mt-1 text-[12px] leading-[18px] text-[#6F6C6C]">{ORIGINAL}</div>
        </div>
        <div className="rounded-lg border border-[#FFD5BF] bg-[#FFFBF8] p-2.5">
          <div className="text-[11px] font-semibold tracking-wide text-[#C2410C]">ENHANCED</div>
          <div className="mt-1 text-[12px] leading-[18px] text-[#250B03]">
            {ENHANCED.map(([t, added], i) =>
              added ? (
                <span key={i} className="rounded-[3px] bg-[#FFE6D6] px-0.5 box-decoration-clone">
                  {t}
                </span>
              ) : (
                <span key={i}>{t}</span>
              ),
            )}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Btn size="sm" kind="secondary" onClick={() => setState("default")}>
          Keep mine
        </Btn>
        <Btn size="sm" kind="dark" icon={<Check size={13} />} onClick={() => setState("applied")}>
          Use enhanced
        </Btn>
        {/* Ask AI:在当前结果上一句话继续改 */}
        <div className="ml-2 flex h-8 flex-1 items-center gap-2 rounded-md border border-[#E8E8E8] bg-white pr-1 pl-2.5 focus-within:border-[#FF5E1A] focus-within:ring-[3px] focus-within:ring-[#FF5E1A]/12">
          <MessageSquare size={13} className="shrink-0 text-[#9E9E9E]" />
          <input
            value={ask}
            onChange={(e) => setAsk(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && run()}
            placeholder="Ask AI to change it…"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-[#250B03] outline-none placeholder:text-[#9E9E9E]"
          />
          <button type="button" title="Ask AI" onClick={run} className="flex size-6 items-center justify-center rounded bg-[#250B03] text-white">
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
