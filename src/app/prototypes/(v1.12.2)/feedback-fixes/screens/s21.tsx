"use client";

/* #21 Regenerate 看得见、先报积分：UAT 现状是成片右上角只有一排无文字图标(收藏 / 下载 / 重新生成 / Edit in Canvas / More),
   Regenerate 只在悬停提示里出现，点了直接扣分重出。改后：成片下方加带文字的「Regenerate ⦿46」,点开先看积分、可改 prompt,
   新结果作为新版本保留(‹ 2 of 2 ›)。 */

import { ChevronLeft, ChevronRight, CircleAlert, Download, Eye, Heart, LoaderCircle, MoreHorizontal, Pencil, RefreshCw, Workflow } from "lucide-react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CreditIcon, GRAD, MEDIA, Media, SHADOW_CARD, Tag, UserMsg } from "../kit";
import { AGENT_HISTORY, AgentComposer, Collapsed, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "current", label: "现状(UAT):只有悬停出现的无文字图标，Regenerate 藏在提示里" },
    { id: "default", label: "改后：成片下方常驻带文字的 Regenerate,按钮上写积分" },
    { id: "edit", label: "点 Regenerate:先看积分，可改 prompt 再出" },
    { id: "v2", label: "新版本完成：‹ 2 of 2 › 可切回旧版" },
    { id: "failed", label: "失败：Retry + 积分已退" },
  ],
  feature: [
    "现状(UAT 已有):Marketing Agent 的成片悬停时右上角出现一排图标 Add to favorites / Download / Regenerate / Edit in Canvas / More(More 里只有 View prompt),没有文字，只有悬停提示;点 Regenerate 直接扣分重出。这排图标保留不动。",
    "改动 1:成片下方常驻一排文字按钮「Regenerate ⦿46」「Edit in Canvas」,不悬停也看得见;积分按这条成片的模型和参数算，写在按钮上。",
    "改动 2:点 Regenerate 不直接扣分，先在成片下方展开一个小面板：原 prompt(可直接改)、模型 · 比例 · 清晰度、「46 credits · Balance after 594,089」,按钮 Cancel 和「Regenerate · 46」。不改 prompt 就是原样重出。",
    "改动 3:新结果作为新版本保留在同一位置，不覆盖旧结果;右上角出现「‹ 2 of 2 ›」可以来回比较，当前看的版本就是 Download / Edit in Canvas 使用的版本。改过 prompt 的版本在版本号旁标「Edited prompt」。",
    "Image Gen / Video Gen 结果下方现有的「Edit」「Retry ⦿积分」两个按钮保留;Retry 同样先展开这个面板(可改 prompt),不再点了直接重出(UAT 视频 Retry 1,041 积分没有任何确认)。",
    "失败的成片不显示 Regenerate,显示「Retry ⦿46」和「46 credits refunded」,与 #02 失败反馈一致。",
  ],
  edge: [
    "积分不足：面板里的生成按钮换成「Top up」,写出差额，不静默失败。",
    "原 prompt 引用的参考图已被删除：面板顶部提示「bottle.png is no longer available」,让用户换图或去掉参考再出。",
    "模型已下线：面板里模型换成推荐的同类模型，积分按新模型重算并标出变化。",
    "版本最多保留 10 个，更早的移到 Assets 的历史记录里。",
    "低于 10 积分的重出(如单张低清图)可在设置里选择跳过面板直接出，默认都先展开。",
  ],
  refs: [
    {
      name: "Midjourney",
      how: "每组结果下面有带文字的「Rerun」,还有「Vary」可以先改 prompt 再出;新结果作为新任务出现，旧的保留。我们照这个让 Regenerate 常驻可见、可改 prompt,新结果当新版本保留。",
      url: "https://docs.midjourney.com/",
      shot: "21-midjourney.png",
    },
    {
      name: "ChatGPT",
      how: "重新生成后回复上出现「‹ 2/2 ›」可以切回之前的版本;编辑自己的消息后重新发送也会产生新分支。我们照这个做成片右上角的版本切换和「Edited prompt」标记。",
      url: "https://chatgpt.com/",
    },
  ],
};

function HoverIcons({ tip }: { tip?: boolean }) {
  const icons: { i: ReactNode; t: string }[] = [
    { i: <Heart size={13} />, t: "Add to favorites" },
    { i: <Download size={13} />, t: "Download" },
    { i: <RefreshCw size={13} />, t: "Regenerate" },
    { i: <Workflow size={13} />, t: "Edit in Canvas" },
    { i: <MoreHorizontal size={13} />, t: "More" },
  ];
  return (
    <div className="absolute top-2.5 right-2.5 flex gap-1.5">
      {icons.map((x) => (
        <span key={x.t} className="relative flex size-7 items-center justify-center rounded-full bg-black/45 text-white">
          {x.i}
          {tip && x.t === "Regenerate" ? <span className="absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-[#250B03] px-2 py-1 text-[11px] font-medium whitespace-nowrap">Regenerate</span> : null}
        </span>
      ))}
    </div>
  );
}

function Versions({ edited }: { edited?: boolean }) {
  return (
    <div className="flex items-center gap-1 text-[12px] font-medium tabular-nums text-[#6F6C6C]">
      <button type="button" className="flex size-7 items-center justify-center rounded-md hover:bg-[#F5F5F5]">
        <ChevronLeft size={14} />
      </button>
      2 of 2
      <button type="button" className="flex size-7 items-center justify-center rounded-md text-[#C9C9C9]">
        <ChevronRight size={14} />
      </button>
      {edited ? <Tag className="ml-1">Edited prompt</Tag> : null}
    </div>
  );
}

const HISTORY = AGENT_HISTORY.map((h, i) => (i === 2 ? "Pink serum bathroom shot" : h));

const PROMPT = "Product photo of a pink glass serum dropper bottle on a marble bathroom counter, soft morning window light, white towels behind, shallow depth of field.";

function RegenPanel({ onCancel, onGo }: { onCancel: () => void; onGo: () => void }) {
  return (
    <div className={`mt-2 w-[560px] rounded-xl border border-[#E8E8E8] bg-white p-4 ${SHADOW_CARD}`}>
      <div className="flex items-center text-[14px] font-semibold">
        Regenerate this image
        <span className="ml-auto text-[12px] font-normal text-[#9E9E9E]">GPT-image-2 · 4:5 · High</span>
      </div>
      <div className="mt-2 text-[12px] font-semibold text-[#6F6C6C]">Prompt — edit it or keep as is</div>
      <div className="mt-1 rounded-lg border border-[#FF5E1A] px-3 py-2 text-[13px] leading-5 ring-[3px] ring-[#FF5E1A]/12">
        {PROMPT.replace("white towels behind", "a ceramic basin behind")}
        <span className="ml-px inline-block h-4 w-px translate-y-0.5 bg-[#250B03]" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="font-mono text-[12px] text-[#6F6C6C]">
          <CreditIcon size={11} /> 46 credits · Balance after 594,089
        </span>
        <Btn kind="ghost" className="ml-auto" onClick={onCancel}>
          Cancel
        </Btn>
        <button type="button" onClick={onGo} className={`inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-[14px] font-semibold text-white ${GRAD}`}>
          <RefreshCw size={14} />
          Regenerate · 46
        </button>
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const current = state === "current";
  const failed = state === "failed";
  const v2 = state === "v2";
  const edit = state === "edit";
  return (
    <AgentShell history={HISTORY} activeIndex={2} title="Pink serum bathroom shot" composer={<AgentComposer />}>
      <UserMsg>Make one product image of our pink serum on a bathroom counter, 4:5, high resolution.</UserMsg>
      <Collapsed>Plan confirmed · 1 image · GPT-image-2 · 4:5 · High · 46 credits</Collapsed>
      <div className="pl-[38px]">
        <div className={`flex items-end gap-3 ${current ? "pt-8" : ""}`}>
          <div className="relative w-[300px]">
            {failed ? (
              <div className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border border-[#F3C7BB] bg-[#FFF7F5] text-[#C93D1C]">
                <CircleAlert size={22} />
                <span className="text-[13px] font-medium">Generation failed</span>
                <Tag tone="green">46 credits refunded</Tag>
              </div>
            ) : (
              <>
                <Media src={v2 ? MEDIA.serum4 : MEDIA.serum2} ratio="4/5" rounded="rounded-xl" />
                {current || edit ? <HoverIcons tip={current} /> : null}
                {current ? (
                  <div className={`absolute top-11 right-2.5 w-[150px] rounded-lg bg-white p-1 ${SHADOW_CARD}`}>
                    <div className="flex h-8 items-center gap-2 rounded-md px-2 text-[12px]">
                      <Eye size={13} />
                      View prompt
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
          {v2 ? <Versions edited /> : null}
        </div>
        {current ? null : (
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setState(edit ? "default" : "edit")}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px] font-semibold ${edit ? "border-[#FF5E1A] bg-[#FFF8F4]" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}
            >
              <RefreshCw size={13} />
              {failed ? "Retry" : "Regenerate"}
              <span className="flex items-center gap-0.5 text-[#C2410C]">
                <CreditIcon size={11} />
                46
              </span>
            </button>
            {failed ? null : (
              <>
                <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-3 text-[13px] font-semibold hover:bg-[#F5F5F5]">
                  <Workflow size={13} />
                  Edit in Canvas
                </button>
                <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-3 text-[13px] font-semibold hover:bg-[#F5F5F5]">
                  <Pencil size={13} />
                  View prompt
                </button>
              </>
            )}
            <span className="ml-1 text-[12px] text-[#9E9E9E]">{v2 ? "Version 2 · 38s" : failed ? "" : "Version 1 · 41s"}</span>
          </div>
        )}
        {edit ? <RegenPanel onCancel={() => setState("default")} onGo={() => setState("v2")} /> : null}
      </div>
      {current ? (
        <AgentMsg>Here&apos;s your product shot. Hover the image for more actions.</AgentMsg>
      ) : v2 ? (
        <AgentMsg>Here&apos;s version 2 with the ceramic basin. Version 1 is still here — use ‹ › to compare.</AgentMsg>
      ) : edit ? null : (
        <AgentMsg>Here&apos;s your product shot. Not quite right? Regenerate it as is, or tweak the prompt first.</AgentMsg>
      )}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
