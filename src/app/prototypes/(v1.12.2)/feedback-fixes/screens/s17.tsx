"use client";
/* #17 MCP 选择工作区:BuzzVideo MCP 授权页列出所有工作区(订阅、成员、剩余积分),默认选积分最多的空间。
   设置页 Connected apps 不加切换入口(Monica 2026-12-03 去掉)。 */
import { useState } from "react";
import type React from "react";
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
    "授权页其余部分和 UAT 现在一样（标题、Recognized、权限列表、Allow / Deny、条款），只改两处：「Connect to」这一块；Allow 按钮改成品牌渐变色。",
    "每个工作区一行：头像、名称、订阅标签（和账户菜单同一套 Ultra / Enterprise 标签）、类型和成员数，右侧积分列。",
    "积分列按身份 × 额度类型显示：Owner / Admin 显示自己本月剩余(Soft / Hard cap)或 Unlimited，下方另起一行显示团队剩余;Member 只显示自己本月剩余或 Unlimited，看不到团队数字;个人空间显示个人积分。",
    "默认选中和 Recommended 由后端按真实可用积分判断（能用的最多的空间），界面只显示结果，不向 Member 暴露团队池数字。",
    "列表下方一行说明沿用 UAT 现有文案，随选中空间变化：团队空间写「use <空间名>'s team credits」，个人空间写「use your personal credits」。",
    "MCP 侧配合（界面看不到）：get_usage 返回当前工作区名称和类型；积分不足的报错写明当前连的是哪个空间、几积分，并列出还有哪个空间可用；新增 switch_workspace；list_assets 每次标明素材所属工作区。",
  ],
  edge: [
    "选中 0 积分的空间：积分显示灰色 0，不额外弹提示；Allow 仍可点（只想读素材的场景）。",
    "只有一个工作区：只显示这一行，不标 Recommended。",
    "用户在某空间被移除 / 空间到期：该空间不出现在列表里，AI 助手调用时返回明确错误。",
  ],
  refs: [],
};

/* 积分列的全部变体。mine = 自己的额度(月度剩余或 Unlimited);team 只有 Owner / Admin 能看到。 */
type Cell =
  | { k: "team"; mine: number | "unlimited"; team: number } // Owner / Admin:自己 + 团队池
  | { k: "member"; mine: number | "unlimited" } // Member:只看自己
  | { k: "own"; n: number }; // 个人空间

function CreditsCell({ c }: { c: Cell }) {
  const sub = "text-[11px] text-[#9E9E9E]";
  const mine = c.k === "own" ? c.n : c.mine;
  return (
    <div className="shrink-0 text-right">
      {mine === "unlimited" ? (
        <div className="text-[13px] font-semibold text-[#250B03]">Unlimited</div>
      ) : (
        <CreditsLine n={mine} zero={mine === 0} />
      )}
      <div className={sub}>{c.k === "own" ? "credits left" : mine === "unlimited" ? "monthly limit" : "left this month"}</div>
      {c.k === "team" ? (
        <div className="mt-1 border-t border-[#F0F0F0] pt-1 text-[11px] text-[#6F6C6C]">
          Team <b className="font-semibold text-[#250B03] tabular-nums">{c.team.toLocaleString("en-US")}</b> left
        </div>
      ) : null}
    </div>
  );
}

type Ws = (typeof WORKSPACES)[number];
function cellOf(w: Ws): Cell {
  if (w.access === "unlimited") return { k: "member", mine: "unlimited" };
  if (w.access === "cap") return { k: "member", mine: w.credits };
  if (w.access === "admin") return { k: "team", mine: w.credits, team: w.team };
  return { k: "own", n: w.credits };
}

function WsRow({ w, on, rec, cell, onClick }: { w: Ws; on: boolean; rec?: boolean; cell: Cell; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-[#FF5E1A] bg-[#FFF8F4] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] bg-white hover:bg-[#FAFAFA]"}`}
    >
      <Radio on={on} />
      <WsMark name={w.mark} color={w.color} size={34} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[14px] font-semibold text-[#250B03]">{w.name}</span>
          <TierBadge tier={w.plan} />
          {rec ? <Tag tone="green">Recommended</Tag> : null}
        </div>
        <div className="mt-0.5 truncate text-[12px] text-[#6F6C6C]">
          {w.kind} · {w.kind === "Personal" ? "Only your own assets" : `${w.members} members · shared assets and credits`}
        </div>
      </div>
      <CreditsCell c={cell} />
    </button>
  );
}

function helperOf(w: Ws) {
  return w.kind === "Personal" ? "Generations through this connection use your personal credits." : `Generations through this connection use ${w.name}'s team credits.`;
}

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
          {WORKSPACES.map((w, i) => (
            <WsRow key={w.id} w={w} on={sel === w.id} rec={i === 0} cell={cellOf(w)} onClick={() => setSel(w.id)} />
          ))}
        </div>
        <div className="mt-2 text-[12px] leading-[17px] text-[#6B6970]">
          {helperOf(cur)}
        </div>
        <button type="button" onClick={onAllow} className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[linear-gradient(135deg,#FFA73C,#FF5255)] text-[14.5px] font-bold text-white hover:brightness-105 active:brightness-[.94]">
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

/* ---------- Figma 式状态平铺：把每种身份 / 额度 / 边界情况的那一行都画出来 ---------- */

const [P, N, A] = WORKSPACES;

function Frame({ name, note, children }: { name: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline gap-2">
        <span className="text-[12px] font-semibold text-[#1a1a2e]">{name}</span>
        {note ? <span className="text-[11.5px] text-[#8a8b98]">{note}</span> : null}
      </div>
      <div className="rounded-lg bg-white p-2 ring-1 ring-black/[0.06]">{children}</div>
    </div>
  );
}

function Section({ title, cols = 2, children }: { title: string; cols?: 2 | 3; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-3 text-[13px] font-semibold text-[#5f6070]">{title}</h4>
      <div className={`grid ${cols === 3 ? "grid-cols-3" : "grid-cols-2"} gap-x-5 gap-y-4`}>{children}</div>
    </section>
  );
}

export function Board() {
  return (
    <div className="rounded-xl bg-[#F5F5F7] p-6 ring-1 ring-black/[0.05]">
      <div className="mb-5 flex items-baseline gap-3">
        <h3 className="text-[15px] font-semibold text-[#1a1a2e]">Connect to 一行的全部状态</h3>
        <span className="text-[12px] text-[#8a8b98]">积分列按「你在这个空间的身份 × 额度类型」显示;只有 Owner / Admin 能看到团队剩余</span>
      </div>
      <div className="flex flex-col gap-7 text-[#1F1D22]">
        <Section title="Owner" cols={3}>
          <Frame name="Soft cap">
            <WsRow w={P} on={false} cell={{ k: "team", mine: 90254, team: 17240 }} />
          </Frame>
          <Frame name="Hard cap">
            <WsRow w={P} on={false} cell={{ k: "team", mine: 90254, team: 17240 }} />
          </Frame>
          <Frame name="Unlimited">
            <WsRow w={P} on={false} cell={{ k: "team", mine: "unlimited", team: 17240 }} />
          </Frame>
        </Section>

        <Section title="Admin" cols={3}>
          <Frame name="Soft cap">
            <WsRow w={P} on={false} cell={{ k: "team", mine: 90254, team: 17240 }} />
          </Frame>
          <Frame name="Hard cap">
            <WsRow w={P} on={false} cell={{ k: "team", mine: 90254, team: 17240 }} />
          </Frame>
          <Frame name="Unlimited">
            <WsRow w={P} on={false} cell={{ k: "team", mine: "unlimited", team: 17240 }} />
          </Frame>
        </Section>

        <Section title="Member" cols={3}>
          <Frame name="Soft cap">
            <WsRow w={P} on={false} cell={{ k: "member", mine: 2180 }} />
          </Frame>
          <Frame name="Hard cap">
            <WsRow w={P} on={false} cell={{ k: "member", mine: 2180 }} />
          </Frame>
          <Frame name="Unlimited">
            <WsRow w={P} on={false} cell={{ k: "member", mine: "unlimited" }} />
          </Frame>
        </Section>

        <Section title="个人空间" cols={3}>
          <Frame name="有积分">
            <WsRow w={A} on={false} cell={{ k: "own", n: 3200 }} />
          </Frame>
          <Frame name="0 积分">
            <WsRow w={A} on={false} cell={{ k: "own", n: 0 }} />
          </Frame>
        </Section>

        <Section title="选中后 + 下方说明" cols={3}>
          <Frame name="选中团队空间" note="默认选中 + Recommended">
            <WsRow w={P} on rec cell={{ k: "member", mine: "unlimited" }} />
            <div className="mt-2 text-[12px] leading-[17px] text-[#6B6970]">{helperOf(P)}</div>
          </Frame>
          <Frame name="选中个人空间">
            <WsRow w={A} on cell={{ k: "own", n: 0 }} />
            <div className="mt-2 text-[12px] leading-[17px] text-[#6B6970]">{helperOf(A)}</div>
          </Frame>
          <Frame name="只有一个工作区" note="不标 Recommended">
            <WsRow w={P} on cell={{ k: "member", mine: "unlimited" }} />
            <div className="mt-2 text-[12px] leading-[17px] text-[#6B6970]">{helperOf(P)}</div>
          </Frame>
        </Section>
      </div>
    </div>
  );
}
