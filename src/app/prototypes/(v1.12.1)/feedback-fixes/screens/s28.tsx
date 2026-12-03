"use client";
/* #28 每个节点保留历史版本，切回不扣积分：节点上「‹ 2 / 3 ›」切换;版本条选定 Current;下游跟随当前版本并提示 Input changed;
   画布撤销 / 重做;Agent 里说「用回上一版」直接取回 */
import { useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Media, MEDIA, Tag, UserMsg } from "../kit";
import { Board, BottomToast, Node, NODE_ICON, Wire } from "./_canvas";
import { Check, ChevronLeft, ChevronRight, History } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：重新生成不覆盖，节点上 ‹ 3 / 3 ›" },
    { id: "strip", label: "点版本号：版本条选 Current" },
    { id: "switched", label: "切回 v1：0 积分，下游提示 Input changed" },
    { id: "agent", label: "Agent 里说「用回第一版」" },
  ],
  feature: [
    "同一个节点重新生成时，新结果不覆盖旧结果，节点底部出现「‹ 3 / 3 ›」；点左右箭头直接在节点里预览各版本。",
    "点中间的版本号 → 节点下方展开版本条：每个版本的缩略图和生成时间，当前使用的标「Current」；点某个版本 → 设为 Current。",
    "切换版本不扣积分，每个节点至少保留最近 5 个版本（版本条底部写明）。",
    "下游节点用的是上游的 Current 版本，标题下写「Input: Shot 1 · v1」；上游切换后下游标「Input changed」，不自动重跑，用户自己决定是否重新生成。",
    "顶栏撤销 / 重做按钮 + ⌘Z / ⇧⌘Z，覆盖移动、删除、连线、改 prompt、切换版本这些编辑操作；不撤销已经完成的生成。",
    "在 Marketing Agent 里说「第一版更好，用回那个」→ Agent 从版本历史取回，不重新生成，并明确告诉用户 0 积分。",
  ],
  edge: [
    "超过 5 个版本时，最早的未被 Current 使用的版本自动移除；被设为 Current 的版本不会被移除。",
    "某个版本生成失败 → 版本条里显示失败占位和原因，不能设为 Current，不计入 5 个。",
    "删除节点后 ⌘Z 恢复，版本历史一起恢复。",
    "下游正在生成时上游切换版本 → 下游当前任务照常跑完（用切换前的版本），完成后标「Input changed」。",
  ],
  refs: [
    {
      name: "FLORA",
      how: "In-node generation history：每个节点最多保存 100 次生成，在节点里左右切换查看，可设为当前结果；按 F 看详情和消耗积分。我们节点内「‹ 2 / 3 ›」和版本条参照它。",
      url: "https://flora.ai/updates/in-node-generation-history",
      shot: "28-flora.png",
    },
    {
      name: "Weavy",
      how: "整个工作流有版本历史，可以回到之前的状态。我们画布级撤销 / 重做参照它。",
      url: "https://help.weavy.ai/en/articles/16110597-version-history",
    },
    {
      name: "即梦",
      how: "生成记录里保留每次结果，可以回看并重新选用，不用为了找回上一次再花积分。",
      url: "https://jimeng.jianying.com/ai-tool/home",
    },
  ],
};

const VERSIONS = [
  { v: 1, t: "10:02", src: MEDIA.ugc2, flip: false },
  { v: 2, t: "10:09", src: MEDIA.ugc1, flip: false },
  { v: 3, t: "10:15", src: MEDIA.ugc1, flip: true },
];

const IMG = { x: 140, y: 150, w: 210 };
const V = { x: 440, y: 150, w: 220 };
const D = { x: 1010, y: 150, w: 220 };

export default function Screen({ state, setState }: ScreenProps) {
  const [peek, setPeek] = useState<number | null>(null);
  if (state === "agent") return <AgentScene />;

  const current = state === "switched" ? 1 : 3;
  const shown = peek ?? current;
  const ver = VERSIONS[shown - 1];
  const vMid = V.y + 26 + 196;

  return (
    <Board onBgClick={() => (state === "strip" ? setState("default") : null)}>
      <Wire from={[IMG.x + IMG.w + 6, IMG.y + 26 + 131]} to={[V.x - 6, vMid]} />
      <Wire from={[V.x + V.w + 6, vMid]} to={[D.x - 6, D.y + 26 + 137]} />

      <Node {...IMG} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png">
        <Media src={MEDIA.serum1} ratio="4/5" rounded="rounded-none" />
      </Node>

      <Node {...V} title="Shot 1 · Video" icon={NODE_ICON.video} meta={`v${shown} · 0:05`} selected z={20}>
        <div className="relative">
          <Media src={ver.src} video ratio="9/16" rounded="rounded-none" style={ver.flip ? { transform: "scaleX(-1)" } : undefined} />
          {/* 版本切换器 */}
          <div className="absolute bottom-2.5 left-1/2 flex h-8 -translate-x-1/2 items-center rounded-full bg-[#250B03]/75 px-1 text-[12px] font-semibold text-white backdrop-blur">
            <button type="button" className="flex size-6 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40" disabled={shown === 1} onClick={(e) => (e.stopPropagation(), setPeek(Math.max(1, shown - 1)))}>
              <ChevronLeft size={15} />
            </button>
            <button type="button" className="px-1.5 tabular-nums" onClick={(e) => (e.stopPropagation(), setState(state === "strip" ? "default" : "strip"))}>
              {shown} / 3
            </button>
            <button type="button" className="flex size-6 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40" disabled={shown === 3} onClick={(e) => (e.stopPropagation(), setPeek(Math.min(3, shown + 1)))}>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </Node>

      <Node
        {...D}
        titleSlot={
          <span className="flex min-w-0 items-center gap-1.5">
            {NODE_ICON.image}
            <span className="truncate">Cover · Image</span>
            {state === "switched" ? <Tag tone="orange">Input changed</Tag> : null}
          </span>
        }
      >
        <div className="relative">
          <Media src={MEDIA.serum4} ratio="4/5" rounded="rounded-none" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-6 pb-2.5 text-[11px] font-medium text-white">
            Input: Shot 1 · v{state === "switched" ? 1 : 3}
            {state === "switched" ? <span className="text-white/70"> · was v3</span> : null}
          </div>
        </div>
      </Node>

      {/* 版本条 */}
      {state === "strip" ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute z-30 w-[300px] rounded-xl border border-[#E8E8E8] bg-white p-3 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]"
          style={{ left: V.x + V.w + 24, top: V.y + 26 + 200 }}
        >
          <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold">
            <History size={14} className="text-[#6F6C6C]" /> Versions
          </div>
          <div className="grid grid-cols-3 gap-2">
            {VERSIONS.map((x) => {
              const cur = x.v === current;
              return (
                <button
                  key={x.v}
                  type="button"
                  onClick={() => {
                    setPeek(null);
                    setState(x.v === 1 ? "switched" : "default");
                  }}
                  className={`overflow-hidden rounded-lg border text-left ${cur ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}
                >
                  <div className="h-[64px] overflow-hidden">
                    <Media src={x.src} video ratio="1/1" rounded="rounded-none" style={x.flip ? { transform: "scaleX(-1)" } : undefined} />
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 text-[11px]">
                    <span className="font-semibold">v{x.v}</span>
                    {cur ? <Tag tone="orange">Current</Tag> : <span className="text-[#9E9E9E] tabular-nums">{x.t}</span>}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-2 text-[11px] text-[#9E9E9E]">Switching versions is free. Keeps the last 5.</div>
        </div>
      ) : null}

      {state === "switched" ? (
        <BottomToast action="Undo ⌘Z" onAction={() => setState("default")}>
          <Check size={15} className="text-[#10A239]" />
          Shot 1 is using version 1 · 0 credits used
        </BottomToast>
      ) : null}
    </Board>
  );
}

function AgentScene() {
  return (
    <AgentShell title="LUMEA serum 4-shot UGC ad">
      <AgentMsg>
        <p>Shot 1 is ready. This is version 3 — I made her turn to the other side as you asked.</p>
        <div className="mt-3 w-[110px]">
          <Media src={MEDIA.ugc1} video ratio="9/16" style={{ transform: "scaleX(-1)" }} />
        </div>
      </AgentMsg>
      <UserMsg>The first version looked better. Use that one again.</UserMsg>
      <AgentMsg>
        <p className="font-semibold">Shot 1 is back to version 1.</p>
        <p className="text-[#6F6C6C]">No new generation. 0 credits used. The cover image still uses the old input — tell me if you want it regenerated.</p>
        <div className="mt-3 flex items-end gap-3">
          <div className="w-[110px]">
            <Media src={MEDIA.ugc2} video ratio="9/16" />
          </div>
          <div className="flex flex-col items-start gap-1.5 pb-1">
            <Tag tone="orange">Current · v1</Tag>
            <span className="text-[12px] text-[#9E9E9E]">From version history · 10:02</span>
          </div>
        </div>
      </AgentMsg>
    </AgentShell>
  );
}
