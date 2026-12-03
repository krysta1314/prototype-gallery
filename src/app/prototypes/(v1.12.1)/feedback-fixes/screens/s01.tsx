"use client";

/* #01 追加截图不再顶掉参考图：会话里的参考图常驻输入框上方的 References;用户指出问题时附的截图标为「Feedback only」只给 Agent 看;
   方案卡列出本次用到的参考图;新附件不能用时先问，不提交任务。 */

import { CircleAlert, MessageSquareText } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, MEDIA, Media, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, Collapsed, PlanCard, PlanRow, RefChip, RefTile, ScrollEnd, SubtitleShot } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：截图只当反馈，原参考图保留" },
    { id: "ask", label: "异常：新附件不能当参考图，先问再提交" },
    { id: "replace", label: "用户明确换图：方案卡标出替换" },
  ],
  feature: [
    "会话里第一次上传的参考图会常驻在输入框上方的 References 行(缩略图 + 文件名),后续每一轮生成都默认沿用，直到用户点 ✕ 删除或在对话里明确说换图。",
    "用户之后再附文件 = 追加，不是替换。Agent 先判断附件用途：用户在指出问题(「这些字幕错了」「看这里」)时附的截图，气泡下方标「Feedback only · not used as reference」,只给 Agent 看，不进生成任务，也不进 References。",
    "方案卡(PLAN)里固定有一块「References used」,列出本次生成实际用到的参考图缩略图和文件名;和上一次相同时写「same as last time」,有增减时逐个标 New / Replaced,用户在点 Generate 之前就能看到。",
    "用户明确说「用这张换掉原来的产品图」时才替换：References 行同步更新，方案卡里旧图划掉标 Replaced、新图标 New。",
    "点 References 行的 ✕ 可以手动移除参考图;点 + Add 追加参考图(从本地或 My Assets 选)。",
  ],
  edge: [
    "Agent 已判断新附件不适合当参考图(比例极端如 1170×64、尺寸过小、格式不支持)时，不提交任务、不扣积分，先发一张「Before I start」卡片：说明哪个文件、为什么不能用，给「Keep originals」(推荐)和「Use it anyway」两个选项。",
    "Agent 无法判断附件用途时(用户只发了图、没有文字),直接问一句「Use this as a new reference or just to show me something?」,不默认替换。",
    "参考图原文件在素材库里被删除：References 里该缩略图显示为失效状态，并提示重新上传;方案卡不把它算进本次参考图。",
    "新开会话 References 为空，不继承别的会话的参考图。",
  ],
  refs: [
    {
      name: "Runway",
      how: "References 上传后留在参考栏，可以打标签保存、下次直接复用；在 prompt 里用 @ 选择本次要用哪张，不会因为再传一个文件就把原来的顶掉。我们照这个做 References 常驻行和「只有手动删 / 明确说换才移除」。",
      url: "https://help.runwayml.com/hc/en-us/articles/52963720640275-Using-reference-media-to-guide-your-generations",
      shot: "01-runway.png",
    },
    {
      name: "即梦",
      how: "Agent 模式多轮对话会保留前面设定的上下文(角色、风格),后续修改只改用户指出的部分；每张结果可查看用到的 prompt、比例、参考。我们照这个让方案卡列出本次参考图。",
      url: "https://jimeng.jianying.com/ai-tool/home",
    },
  ],
};

const host = MEDIA.puffer;
const bottle = MEDIA.serum1;

export default function Screen({ state, setState }: ScreenProps) {
  const replaced = state === "replace";
  return (
    <AgentShell
      history={AGENT_HISTORY}
      activeIndex={0}
      title="LUMEA serum launch Reel"
      composer={
        <AgentComposer
          refs={
            <>
              <RefChip src={host} name="host.jpg" />
              <RefChip src={replaced ? MEDIA.serum3 : bottle} name={replaced ? "bottle-2.png" : "bottle.png"} />
            </>
          }
        />
      }
    >
      <UserMsg attachments={[host, bottle]}>Make a 20s 9:16 launch Reel for LUMEA serum with this host and our bottle.</UserMsg>
      <Collapsed>
        <Media src={MEDIA.ugc1} video ratio="9/16" className="w-5" rounded="rounded" />
        20s Reel generated · Seedance 2.0 · 1,680 credits
      </Collapsed>

      {replaced ? (
        <UserMsg attachments={[MEDIA.serum3]}>Use this bottle shot instead of the old one. Keep everything else.</UserMsg>
      ) : (
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex gap-1.5">
            <SubtitleShot text="精華一滴 即刻水潤" />
            <SubtitleShot text="全新 LUMEA 煥采精華" />
          </div>
          <div className="max-w-[78%] rounded-xl bg-[#F5F5F5] px-3.5 py-2.5 text-[14px] leading-[21px]">Some of the subtitles are wrong, see these. Please fix them.</div>
          <Tag tone="blue">
            <MessageSquareText size={11} />
            Feedback only · not used as reference
          </Tag>
        </div>
      )}

      {state === "ask" ? (
        <>
          <div className="flex flex-col items-end gap-1.5">
            <Media src={MEDIA.serum2} ratio="1170/64" className="w-[300px]" rounded="rounded-md" />
            <div className="rounded-xl bg-[#F5F5F5] px-3.5 py-2.5 text-[14px] leading-[21px]">Also use this banner as a reference.</div>
          </div>
          <AgentMsg>
            <div className="rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
              <div className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFF8E1] text-[#B88600]">
                  <CircleAlert size={16} />
                </span>
                <div className="flex-1">
                  <div className="text-[14px] font-semibold">Before I start</div>
                  <p className="mt-1 text-[14px] leading-[21px] text-[#250B03]">
                    <b>banner-strip.png</b> is 1170 × 64 — too narrow to use as a reference for a 9:16 video, so I haven&apos;t submitted anything and no credits were used. Keep using
                    host.jpg and bottle.png?
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Btn kind="dark" size="md" onClick={() => setState("default")}>
                      Keep originals
                    </Btn>
                    <Btn kind="secondary" size="md">
                      Use it anyway
                    </Btn>
                  </div>
                </div>
              </div>
            </div>
          </AgentMsg>
        </>
      ) : (
        <>
          <AgentMsg>
            {replaced
              ? "Got it — I'll swap in the new bottle shot and keep the host. Here's the updated plan."
              : "Got it. I'll fix the subtitles and keep your original host and bottle photos as references."}
          </AgentMsg>
          <div className="pl-[38px]">
            <PlanCard label="1 video" total={1680} genLabel="Generate 1 video" onGenerate={() => setState("default")}>
              <PlanRow
                idx="01"
                title={replaced ? "LUMEA launch Reel · new bottle shot" : "LUMEA launch Reel · subtitles fixed"}
                meta="Seedance 2.0 · 9:16 · 20s · 720p"
                credits="1,680"
              >
                <div className="mt-3 rounded-lg bg-[#F7F7F7] p-3">
                  <div className="mb-2 text-[12px] font-semibold text-[#6F6C6C]">
                    References used (2) · {replaced ? <span className="text-[#250B03]">1 changed</span> : "same as last time"}
                  </div>
                  <div className="flex flex-wrap gap-5">
                    {replaced ? (
                      <>
                        <RefTile src={host} name="host.jpg" />
                        <RefTile src={bottle} name="bottle.png" tone="removed" />
                        <RefTile src={MEDIA.serum3} name="bottle-2.png" tone="new" />
                      </>
                    ) : (
                      <>
                        <RefTile src={host} name="host.jpg" />
                        <RefTile src={bottle} name="bottle.png" />
                      </>
                    )}
                  </div>
                </div>
              </PlanRow>
            </PlanCard>
          </div>
        </>
      )}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
