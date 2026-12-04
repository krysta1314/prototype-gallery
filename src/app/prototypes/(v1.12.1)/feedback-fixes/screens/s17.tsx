"use client";
/* #17 MCP 选择工作区:BuzzVideo MCP 授权页列出所有工作区(订阅、成员、剩余积分),默认选积分最多的空间。
   设置页 Connected apps 不加切换入口(Monica 2026-12-03 去掉)。 */
import { useState } from "react";
import { CircleCheck, Plug } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Tag } from "../kit";
import { TierBadge } from "../../../(v1.6)/team-workspace/_shared/plan-badge";
import { CreditsLine, Radio, WORKSPACES, WsMark } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：授权页选工作区" },
    { id: "zero", label: "选了 0 积分的空间" },
  ],
  feature: [
    "授权页其余部分和 UAT 现在一样（标题、Recognized、权限列表、Allow / Deny、条款），只改「Connect to」这一块。",
    "每个工作区一行：头像、名称、订阅标签（和账户菜单同一套 Ultra / Enterprise 标签）、类型和成员数，右侧剩余积分 + credits left。",
    "默认选中剩余积分最多的空间，并标「Recommended」；点任意一行切换选择。",
    "列表下方一行说明沿用 UAT 现有文案，随选中空间变化：团队空间写「use <空间名>'s team credits」，个人空间写「use your personal credits」。",
    "MCP 侧配合（界面看不到）：get_usage 返回当前工作区名称和类型；积分不足的报错写明当前连的是哪个空间、几积分，并列出还有哪个空间可用；新增 switch_workspace；list_assets 每次标明素材所属工作区。",
  ],
  edge: [
    "选中 0 积分的空间：积分显示灰色 0，不额外弹提示；Allow 仍可点（只想读素材的场景）。",
    "只有一个工作区：只显示这一行，不标 Recommended。",
    "积分相同时按团队空间优先、再按名称排序决定默认项。",
    "用户在某空间被移除 / 空间到期：该空间不出现在列表里，AI 助手调用时返回明确错误。",
  ],
  refs: [],
};

/* 授权页:1:1 复刻 UAT 真实页面(标题 / Recognized / 权限列表 / Allow·Deny / 条款),只改「Connect to」这一块 ——
   每行加订阅标签(v1.6 TierBadge 规范)、成员数和剩余积分,默认选积分最多的空间并标 Recommended;
   下方一行说明沿用 UAT 现有文案,随选中空间变化。 */
function Consent({ sel, setSel, onAllow }: { sel: string; setSel: (s: string) => void; onAllow: () => void }) {
  const cur = WORKSPACES.find((w) => w.id === sel)!;
  return (
    <div className="flex size-full flex-col items-center overflow-y-auto bg-[#F8F7FA] pt-9 pb-8 text-[#1F1D22]">
      <div className="mb-7 flex items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototypes/ai-tools/logo.svg" alt="" className="size-7" />
        <span className="text-[18px] font-extrabold tracking-[-0.2px]">BuzzVideo AI</span>
      </div>
      <div className="w-[600px] rounded-[22px] border border-[#ECEBEF] bg-white px-8 pt-6 pb-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#EFEEF3]">
          <Plug size={22} className="text-[#3A3840]" />
        </div>
        <h1 className="text-center text-[19px] leading-[26px] font-bold">Claude wants to connect to your BuzzVideo account</h1>
        <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[13px] text-[#6B6970]">
          You&apos;ll be sent back to <b className="text-[#1F1D22]">claude.ai</b>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F7EE] px-2 py-0.5 text-[11.5px] font-semibold text-[#1E7A43]">
            <CircleCheck size={12} /> Recognized
          </span>
        </div>
        <div className="mt-5 mb-2 text-[13px] font-bold">It will be able to read</div>
        <ul className="text-[13px] leading-[25px] text-[#4A4850]">
          {["Your asset library", "Your voice library", "Your AI avatars", "Your credit balance", "Generation results and download links"].map((t) => (
            <li key={t}>· &nbsp;{t}</li>
          ))}
        </ul>
        <div className="mt-5 mb-2 text-[13px] font-bold">Connect to</div>
        <div className="flex flex-col gap-2">
          {WORKSPACES.map((w, i) => {
            const on = sel === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSel(w.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-[#FF5E1A] bg-[#FFF8F4] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] bg-white hover:bg-[#FAFAFA]"}`}
              >
                <Radio on={on} />
                <WsMark name={w.mark} color={w.color} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[14px] font-semibold text-[#250B03]">{w.name}</span>
                    <TierBadge tier={w.plan} />
                    {i === 0 ? <Tag tone="green">Recommended</Tag> : null}
                  </div>
                  <div className="mt-0.5 text-[12px] text-[#6F6C6C]">
                    {w.kind} · {w.kind === "Personal" ? "Only your own assets" : `${w.members} members · shared assets and credits`}
                  </div>
                </div>
                <div className="text-right">
                  <CreditsLine n={w.credits} zero={w.credits === 0} />
                  <div className="text-[11px] text-[#9E9E9E]">credits left</div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="mt-2 text-[12px] leading-[17px] text-[#6B6970]">
          {cur.kind === "Personal" ? "Generations through this connection use your personal credits." : `Generations through this connection use ${cur.name}'s team credits.`}
        </div>
        <button type="button" onClick={onAllow} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#1F1D22] text-[14.5px] font-semibold text-white">
          Allow
        </button>
        <div className="mt-5 text-center text-[14px] font-medium text-[#4A4850]">Deny</div>
        <div className="mt-7 text-center text-[12px] text-[#6B6970]">
          By clicking Allow, you agree to the BuzzVideo <u className="text-[#1F1D22]">Terms of Service</u>.
        </div>
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [pick, setPick] = useState("presslogic");
  const sel = state === "zero" ? "personal" : pick === "personal" ? "presslogic" : pick;
  return (
    <Consent
      sel={sel}
      setSel={(s) => {
        setPick(s);
        setState(s === "personal" ? "zero" : "default");
      }}
      onAllow={() => {}}
    />
  );
}
