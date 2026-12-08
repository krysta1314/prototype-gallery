"use client";

/* #32 视频局部修改：结果预览里点 Edit → 在画面上框出要改的东西 + 写修改要求 → 时间轴上只选要重做的几秒,
   其余画面不动;按钮写清本次积分并对比整条重做;结果存成新版本 V2;文字 / 字幕问题引导去字幕编辑。 */

import { ArrowUp, Captions, Check, ChevronDown, Download, Loader2, Pause, PenLine, Sparkles, X } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, IconBtn, MEDIA, Media, SHADOW_FLOAT, Tag, Toast } from "../kit";
import { CreditsInline, ModelLogo } from "./_quality";
import { useState } from "react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：框选区域 + 写修改要求 + 只重做 3–5 秒" },
    { id: "processing", label: "修改中：只重做选中的 2 秒" },
    { id: "done", label: "完成：存为 V2，可切回 V1 对比" },
    { id: "caption", label: "要改的是字幕：引导去字幕编辑，不扣积分" },
  ],
  feature: [
    "视频结果预览（双击节点打开）顶栏新增 Edit。点 Edit 后视频暂停，鼠标在画面上拖出一个框（橙色实线框，可拖角调整大小，可再框第二处），框旁弹出输入框「What should change in this area?」，写完按回车。",
    "下方时间轴：默认选中当前帧前后 2 秒，拖两端手柄调整只重做哪一段（如 0:03–0:05），时间轴外的部分保持原样。",
    "右侧 Edit this video 面板汇总本次修改：Area、Time、Rest of the video（Unchanged）、使用的编辑模型（只列支持视频编辑的模型）。Apply 按钮写清本次积分，下面一行对比「整条重做需要 227 credits」。",
    "点 Apply → 选中的时间段显示进度，其他操作可继续；完成后结果存为 V2，原视频保留为 V1，顶栏 Versions 下拉可切回，节点上也显示 V2。",
    "修改要求里出现 text / caption / subtitle / typo 等字样，或框选区域是画面上的字幕：面板改为推荐「Edit as captions」（后期叠字，不重绘、不扣积分），仍保留「Edit with AI anyway」。",
  ],
  edge: [
    "没框选区域就写了要求：按整帧修改处理，Area 显示「Whole frame」，积分相应提高。",
    "选的时间段超过模型上限（如编辑模型单次最多 5 秒）：手柄拖不过去，提示「Up to 5s per edit」。",
    "当前视频的模型 / 分辨率不支持编辑：Edit 按钮置灰，悬停说明原因并给「Upscale to 720p first」之类的出口。",
    "编辑失败：自动退回积分，面板显示失败原因和 Try again，原视频不受影响。",
    "积分不足：Apply 置灰并显示差多少，给 Get credits 入口。",
    "哪些模型支持视频编辑 / 局部重绘还待盘点，图中模型名和 45 积分为示意；227 积分是销售反馈里单镜头重做的成本。",
  ],
  refs: [
    { name: "Pika", how: "Pikaswaps：在视频上用画笔刷出要替换的区域，再用文字或参考图描述换成什么，只改刷到的部分。照此做「框选 + 修改要求」。", url: "https://fal.ai/models/fal-ai/pika/v2/pikaswaps/api", shot: "32-pika.png" },
    { name: "Kling", how: "Kling O1 的 Multi-Elements 视频编辑：上传视频后在画面上点选 / 框选主体，再选 Swap / Add / Remove 并写描述，只改选中的元素。", url: "https://kling.ai/document-api/api/video/multi-elements.md" },
    { name: "Runway", how: "Aleph：对已有视频用一句「动作 + 对象」的指令做局部修改（add / remove / restyle），不用重新生成整段。", url: "https://help.runwayml.com/hc/en-us/articles/52150503729171-Aleph-2-0-Prompting-Guide" },
    { name: "CapCut", how: "视频里的字用 AI remove / 文字工具在后期处理，不重新生成画面。照此把字幕类问题引导到字幕编辑。", url: "https://capcut.com/resource/remove-text-in-video", shot: "32-capcut.png" },
  ],
};

const BOX = { left: "54%", top: "46%", width: "30%", height: "32%" };
const CAP_BOX = { left: "8%", top: "80%", width: "84%", height: "9%" };

export default function Screen({ state, setState }: ScreenProps) {
  const [model, setModel] = useState("klingO1");
  const caption = state === "caption";
  const processing = state === "processing";
  const done = state === "done";
  const instruction = caption ? "Fix the typo in the subtitle" : "Make the bottle pink glass with a white cap";

  return (
    <CanvasShell title="LUMEA Serum Reel">
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
        <div className={`flex h-[720px] w-[1200px] flex-col overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT}`}>
          {/* 顶栏 */}
          <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[#E8E8E8] px-5">
            <span className="text-[15px] font-bold text-[#250B03]">Shot 3 · Video</span>
            <span className="text-[12px] text-[#9E9E9E]">10s · 9:16 · 1080p</span>
            <button type="button" onClick={() => setState(done ? "default" : "done")} className="ml-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-2.5 text-[12px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]">
              {done ? "V2 · Bottle recolor" : "V1 · Original"}
              <ChevronDown size={13} className="text-[#9E9E9E]" />
            </button>
            <div className="ml-auto flex items-center gap-1.5">
              <Btn size="sm" kind="secondary" icon={<Download size={13} />}>
                Download
              </Btn>
              <button type="button" onClick={() => setState("default")} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold ${done ? "border border-[#E8E8E8] text-[#250B03]" : "bg-[#250B03] text-white"}`}>
                <PenLine size={13} /> Edit
              </button>
              <IconBtn title="Close">
                <X size={16} />
              </IconBtn>
            </div>
          </div>

          <div className="flex min-h-0 flex-1">
            {/* 画面 + 时间轴 */}
            <div className="flex min-w-0 flex-1 flex-col bg-[#F7F7F7]">
              <div className="relative flex flex-1 items-center justify-center">
                <div className="relative h-[480px]" style={{ aspectRatio: "9/16" }}>
                  <Media src={MEDIA.ugc2} video ratio="9/16" className="h-full" rounded="rounded-lg" />
                  {caption ? (
                    <span className="absolute inset-x-0 top-[81%] text-center text-[17px] font-bold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">Glowy skin in 7 dayz</span>
                  ) : null}
                  {!done ? (
                    <div className={`absolute rounded-md border-2 ${processing ? "animate-pulse border-[#FF5E1A] bg-[#FF5E1A]/15" : "border-[#FF5E1A] bg-[#FF5E1A]/5"}`} style={caption ? CAP_BOX : BOX}>
                      <span className="absolute -top-6 left-0 rounded bg-[#FF5E1A] px-1.5 py-0.5 text-[11px] font-bold text-white">Area 1</span>
                      {["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-left-1.5 -bottom-1.5", "-right-1.5 -bottom-1.5"].map((p) => (
                        <span key={p} className={`absolute size-3 rounded-sm border-2 border-[#FF5E1A] bg-white ${p}`} />
                      ))}
                    </div>
                  ) : null}
                  {done ? (
                    <span className="absolute top-3 left-3">
                      <Tag tone="green">
                        <Check size={11} /> V2 · 0:03–0:05 edited
                      </Tag>
                    </span>
                  ) : null}
                </div>
                {/* 框旁的修改输入 */}
                {!done ? (
                  <div className="absolute top-[300px] left-[calc(50%+150px)] w-[260px] rounded-xl border border-[#E8E8E8] bg-white p-2.5 shadow-[0_8px_24px_rgb(37_11_3/0.10)]">
                    <div className="text-[11px] font-semibold text-[#9E9E9E]">What should change in this area?</div>
                    <div className="mt-1 flex items-end gap-2">
                      <div className="min-h-[40px] flex-1 text-[13px] leading-5 text-[#250B03]">{instruction}</div>
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#250B03] text-white">
                        <ArrowUp size={14} />
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
              {/* 时间轴 */}
              <div className="shrink-0 border-t border-[#E8E8E8] bg-white px-5 pt-3 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-md border border-[#E8E8E8] text-[#250B03]">
                    <Pause size={14} />
                  </span>
                  <div className="relative h-12 flex-1">
                    <div className="absolute inset-0 grid grid-cols-10 gap-px overflow-hidden rounded-md bg-[#E8E8E8]">
                      {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className={`relative overflow-hidden ${i < 3 || i > 4 ? "opacity-45" : ""}`}>
                          <Media src={MEDIA.ugc2} video ratio="auto" className="absolute inset-0 size-full" rounded="rounded-none" />
                        </div>
                      ))}
                    </div>
                    {/* 选中范围 3–5s */}
                    <div className={`absolute top-[-3px] bottom-[-3px] rounded-md border-[3px] ${done ? "border-[#10A239]" : "border-[#FF5E1A]"}`} style={{ left: "30%", width: "20%" }}>
                      <span className={`absolute top-1/2 -left-[7px] h-6 w-2.5 -translate-y-1/2 rounded-sm ${done ? "bg-[#10A239]" : "bg-[#FF5E1A]"}`} />
                      <span className={`absolute top-1/2 -right-[7px] h-6 w-2.5 -translate-y-1/2 rounded-sm ${done ? "bg-[#10A239]" : "bg-[#FF5E1A]"}`} />
                    </div>
                    <span className="absolute -top-1 bottom-[-4px] w-0.5 bg-[#250B03]" style={{ left: "38%" }} />
                  </div>
                </div>
                <div className="mt-1.5 flex pl-11 text-[11px] tabular-nums text-[#9E9E9E]">
                  <span>0:00</span>
                  <span className="ml-[calc(30%-26px)] font-semibold text-[#250B03]">0:03 – 0:05 selected</span>
                  <span className="ml-auto">0:10</span>
                </div>
              </div>
            </div>

            {/* 右侧面板 */}
            <div className="flex w-[340px] shrink-0 flex-col border-l border-[#E8E8E8] p-5">
              <div className="text-[16px] font-bold text-[#250B03]">{done ? "Edit applied" : "Edit this video"}</div>
              <div className="mt-3 flex flex-col divide-y divide-[#E8E8E8] rounded-lg border border-[#E8E8E8] text-[13px]">
                {[
                  ["Area", caption ? "Area 1 · caption" : "Area 1 · bottle"],
                  ["Time", "0:03 – 0:05 only"],
                  ["Rest of the video", "Unchanged"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between px-3 py-2.5">
                    <span className="text-[#6F6C6C]">{k}</span>
                    <span className="font-semibold text-[#250B03]">{v}</span>
                  </div>
                ))}
              </div>

              {caption ? (
                <div className="mt-4 rounded-lg border border-[#E8E8E8] bg-[#F7F7F7] p-3">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#250B03]">
                    <Captions size={15} /> This looks like a caption fix
                  </div>
                  <div className="mt-1 text-[12px] leading-[18px] text-[#6F6C6C]">Edit the words as captions instead. They&apos;re added on top with real fonts — no re-render, no credits.</div>
                  <Btn size="md" kind="dark" className="mt-3 w-full">
                    Edit as captions
                  </Btn>
                  <Btn size="md" kind="ghost" className="mt-1 w-full" onClick={() => setState("default")}>
                    Edit with AI anyway
                  </Btn>
                </div>
              ) : (
                <>
                  <div className="mt-4 text-[12px] font-semibold text-[#6F6C6C]">Edit model</div>
                  <div className="mt-1.5">
                    <DropdownSelect
                      size="md"
                      label="Edit model"
                      value={model}
                      onChange={setModel}
                      icon={() => <ModelLogo m="klingO1" size={16} />}
                      options={[
                        { value: "klingO1", label: "Kling O1 Edit", hint: "Swap, add or remove objects" },
                        { value: "klingO1r", label: "Kling O1 Edit · Restyle", hint: "Change color, light or style" },
                      ]}
                    />
                  </div>
                  <div className="mt-auto">
                    {processing ? (
                      <div className="mb-3 rounded-lg bg-[#F7F7F7] p-3">
                        <div className="flex items-center gap-2 text-[13px] font-semibold text-[#250B03]">
                          <Loader2 size={14} className="animate-spin text-[#FF5E1A]" /> Editing 0:03 – 0:05…
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E8E8E8]">
                          <div className="h-full w-[45%] rounded-full bg-[#FF5E1A]" />
                        </div>
                        <div className="mt-1.5 text-[12px] text-[#6F6C6C]">About 1 min left. You can keep working.</div>
                      </div>
                    ) : null}
                    {done ? (
                      <div className="mb-3 rounded-lg bg-[#F7F7F7] p-3 text-[12px] leading-[18px] text-[#6F6C6C]">
                        <div className="text-[13px] font-semibold text-[#250B03]">Saved as V2</div>
                        The original is kept as V1. Switch versions at the top.
                      </div>
                    ) : null}
                    {done ? (
                      <Btn size="lg" kind="secondary" className="w-full" icon={<Sparkles size={14} />} onClick={() => setState("default")}>
                        Make another edit
                      </Btn>
                    ) : (
                      <button
                        type="button"
                        disabled={processing}
                        onClick={() => setState("processing")}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[linear-gradient(135deg,#FFA73C,#FF5255)] text-[14px] font-bold text-white disabled:opacity-40"
                      >
                        Apply edit · <CreditsInline n={45} />
                      </button>
                    )}
                    <div className="mt-2 text-center text-[12px] text-[#6F6C6C]">Regenerating the whole shot would cost 227 credits.</div>
                  </div>
                </>
              )}

              {!caption ? (
                <div className="mt-4 flex items-start gap-2 border-t border-[#E8E8E8] pt-3 text-[12px] leading-[18px] text-[#6F6C6C]">
                  <Captions size={14} className="mt-0.5 shrink-0" />
                  <span>
                    Fixing text or captions? <button type="button" onClick={() => setState("caption")} className="font-semibold text-[#250B03] underline underline-offset-2">Edit them as captions</button> — no credits.
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      {done ? (
        <Toast tone="dark" action={<button type="button" onClick={() => setState("default")}>Compare</button>} style={{ top: 12 }}>
          <Check size={15} /> Saved as V2 · V1 kept
        </Toast>
      ) : null}
    </CanvasShell>
  );
}
