"use client";

/* #48 生成过程显示耗时和累计积分。按问题拆：
   ① 看不到每次生成用了多久、扣了多少 → 结果卡写「耗时 · 积分」
   ② 普通对话也在扣积分，界面没提示 → 每条回复下方小字写本轮消耗
   ③ 看不到整个会话累计 → 顶栏常驻累计，点开看明细
   ④ 整条重出前不提醒 → 先报价，推荐只改一段
   ⑤ 共享工作区看不出谁花的 → 待讨论 */

import { CircleAlert, Clock, Scissors, RefreshCw, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, CreditIcon, MEDIA, Media, SHADOW_CARD, SHADOW_FLOAT, Tag, UserMsg } from "../kit";
import { AgentComposer, ScrollEnd } from "./_agent";
import { GroupedHistory } from "./s22";

const P1 = "① 看不到每次生成用了多久、扣了多少积分";
const P2 = "② Agent 普通对话也在扣积分，界面没有任何提示";
const P3 = "③ 看不到整个会话累计用了多久、花了多少（同事用了一小时、2,000 多积分）";
const P4 = "④ 改一处就整条视频重出（Retry 直接扣 1,041），之前不提醒";
const P5 = "⑤ 共享工作区的余额看不出是谁、做了什么花的";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "结果卡标题右侧写这次的耗时和实扣积分「3m 12s · 1,680」", problem: P1 },
    { id: "chat", label: "每条回复下方用小字写本轮消耗「6s · 3 credits」", problem: P2 },
    { id: "usage", label: "顶栏常驻「This chat · 1h 04m · 2,148」，点开按类型看明细", problem: P3 },
    { id: "warn", label: "先报价，推荐只改一段「Edit just shot 4 · ~340」，整条重出放第二", problem: P4 },
    { id: "team", ui: false, label: "待讨论：会话里只算本人的消耗;按成员 / 项目查看团队用量要在 Settings → Usage 另做，范围较大，先和 Ryan 对齐是否本期做。", problem: P5 },
  ],
  feature: [
    "问题 ①：每张生成结果卡的标题行右侧写「3m 12s · 1,680」（实际耗时 + 实扣积分）。耗时从点 Generate 开始算到结果出现，排队时间也算进去，和用户的体感一致。",
    "问题 ②：Agent 的纯文字回复也扣积分，在回复下方用灰色小字写本轮消耗「6s · 3 credits」，不打扰阅读。",
    "问题 ③：顶栏常驻这个会话的累计「This chat · 1h 04m · 2,148」，每次生成或回复完成后实时累加。点开浮层按类型（Video / Voiceover / Images / Chat & planning）列次数、耗时和积分，失败退回的单列一行写「refunded」，底部写当前余额。",
    "问题 ④：用户要重做整条视频（或其他单次超过 500 积分的操作）时，Agent 先回一张报价卡「Regenerating the whole video costs about 1,680 credits」，列两个做法：「Edit just shot 4 · ~340」（推荐，放前面）和「Regenerate whole video · ~1,680」。用户选了才开始生成。",
    "问题 ⑤：待讨论，本期会话里只显示本人的消耗。",
  ],
  edge: [
    "生成失败：结果卡写「Failed after 2m 40s · 46 credits refunded」，累计里不计入这笔积分。",
    "会话跨天：累计时间只算生成和对话的实际处理时间，不算用户离开的空闲时间。",
    "大额提示的阈值（500 积分）可在设置里改，用户也可以勾「Don't ask again for this chat」。",
    "只改一段做不到（比如要换整条的画幅）：报价卡只给整条重出一个选项，照样先报价。",
  ],
  refs: [
    {
      name: "Higgsfield",
      how: "账户里的 Usage 页逐条列出每次生成扣了多少积分、失败退回的积分单独记一行，用户能看到钱花在哪。我们照这个做会话累计的明细浮层，退款单列一行。",
      url: "https://higgsfield.ai/help",
    },
    {
      name: "Claude Code",
      how: "每次任务结束显示本轮耗时，/cost 命令列出这个会话累计的花费和时长。我们照这个在结果卡写耗时，在顶栏常驻会话累计。",
      url: "https://docs.anthropic.com/en/docs/claude-code/costs",
      shot: "48-claude-code.png",
    },
  ],
};

function Cost({ t, c }: { t: string; c: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[12px] tabular-nums text-[#6F6C6C]">
      <Clock size={12} />
      {t}
      <span className="text-[#C9C9C9]">·</span>
      <CreditIcon size={11} />
      {c}
    </span>
  );
}

function ReplyCost({ t, c }: { t: string; c: string }) {
  return <div className="mt-1.5 text-[11px] tabular-nums text-[#9E9E9E]">{t} · {c} credits</div>;
}

function SessionTotal({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-8 items-center gap-2 rounded-md border px-2.5 text-[12px] tabular-nums ${open ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}>
      <span className="text-[#9E9E9E]">This chat</span>
      <span className="flex items-center gap-1 font-semibold">
        <Clock size={12} className="text-[#6F6C6C]" />
        1h 04m
      </span>
      <span className="flex items-center gap-1 font-semibold">
        <CreditIcon size={11} />
        2,148
      </span>
    </button>
  );
}

function UsagePanel({ onClose }: { onClose: () => void }) {
  const rows = [
    { k: "Video", n: "1 generation", t: "3m 12s", c: "1,680" },
    { k: "Voiceover", n: "2 generations", t: "41s", c: "42" },
    { k: "Images", n: "8 generations", t: "6m 30s", c: "368" },
    { k: "Chat & planning", n: "14 replies", t: "2m 05s", c: "58" },
  ];
  return (
    <div className={`absolute top-[52px] right-[250px] z-40 w-[380px] rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`}>
      <div className="flex items-center border-b border-[#E8E8E8] px-4 py-3">
        <span className="text-[14px] font-semibold">This chat&apos;s usage</span>
        <button type="button" onClick={onClose} className="ml-auto flex size-7 items-center justify-center rounded-md text-[#9E9E9E] hover:bg-[#F5F5F5]">
          <X size={14} />
        </button>
      </div>
      <div className="px-4 py-2">
        {rows.map((r) => (
          <div key={r.k} className="flex items-center py-2 text-[13px]">
            <div className="flex-1">
              <div className="font-semibold">{r.k}</div>
              <div className="text-[11px] text-[#9E9E9E]">
                {r.n} · {r.t}
              </div>
            </div>
            <span className="flex items-center gap-1 font-semibold tabular-nums">
              <CreditIcon size={11} />
              {r.c}
            </span>
          </div>
        ))}
        <div className="flex items-center py-2 text-[13px]">
          <div className="flex-1">
            <div className="font-semibold text-[#6F6C6C]">Failed image</div>
            <div className="text-[11px] text-[#9E9E9E]">1 generation · refunded</div>
          </div>
          <Tag tone="green">+46 refunded</Tag>
        </div>
      </div>
      <div className="flex items-center border-t border-[#E8E8E8] px-4 py-3 text-[13px] tabular-nums">
        <span className="font-semibold">Total</span>
        <span className="ml-2 text-[#9E9E9E]">1h 04m</span>
        <span className="ml-auto flex items-center gap-1 font-bold">
          <CreditIcon size={12} />
          2,148
        </span>
      </div>
      <div className="rounded-b-xl bg-[#FAFAFA] px-4 py-2.5 text-[12px] text-[#6F6C6C]">Balance after this chat: 594,135 credits</div>
    </div>
  );
}

function VideoResult() {
  return (
    <div className={`w-[600px] overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD}`}>
      <div className="flex h-11 items-center gap-2 border-b border-[#E8E8E8] px-4">
        <span className="text-[14px] font-semibold">LUMEA launch Reel</span>
        <span className="text-[12px] text-[#9E9E9E]">Wan 3.0 Prime · 9:16 · 20s</span>
        <span className="ml-auto">
          <Cost t="3m 12s" c="1,680" />
        </span>
      </div>
      <div className="flex gap-3 p-4">
        {[MEDIA.ugc1, MEDIA.ugc2, MEDIA.serum1, MEDIA.serum3].map((m, i) => (
          <div key={i} className="w-[126px]">
            <Media src={m} video={i < 2} ratio="9/16" />
            <div className="mt-1 text-[11px] text-[#6F6C6C]">Shot {i + 1}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WarnCard({ onPick }: { onPick: () => void }) {
  return (
    <div className={`w-[600px] rounded-xl border border-[#E8E8E8] bg-white p-4 ${SHADOW_CARD}`}>
      <div className="flex items-center gap-2 text-[14px] font-semibold">
        <CircleAlert size={16} className="text-[#C2410C]" />
        Regenerating the whole video costs about 1,680 credits
      </div>
      <p className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">You only want a different ending, so redoing shot 4 is enough. The other 3 shots stay the same.</p>
      <div className="mt-3 flex flex-col gap-2">
        <button type="button" onClick={onPick} className="flex items-center gap-3 rounded-lg border border-[#FF5E1A] bg-[#FFF8F4] px-3.5 py-3 text-left">
          <Scissors size={16} className="text-[#FF5E1A]" />
          <div className="flex-1">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              Edit just shot 4 <Tag tone="orange">Recommended</Tag>
            </div>
            <div className="text-[12px] text-[#6F6C6C]">5s · about 1 min</div>
          </div>
          <span className="flex items-center gap-1 text-[14px] font-semibold tabular-nums">
            <CreditIcon size={12} />~340
          </span>
        </button>
        <button type="button" onClick={onPick} className="flex items-center gap-3 rounded-lg border border-[#E8E8E8] px-3.5 py-3 text-left hover:bg-[#F5F5F5]">
          <RefreshCw size={16} className="text-[#6F6C6C]" />
          <div className="flex-1">
            <div className="text-[14px] font-semibold">Regenerate whole video</div>
            <div className="text-[12px] text-[#6F6C6C]">20s · about 4 min</div>
          </div>
          <span className="flex items-center gap-1 text-[14px] font-semibold tabular-nums">
            <CreditIcon size={12} />
            ~1,680
          </span>
        </button>
      </div>
      <label className="mt-3 flex items-center gap-2 text-[12px] text-[#6F6C6C]">
        <span className="size-3.5 rounded border border-[#C9C9C9]" />
        Don&apos;t ask again for this chat
      </label>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const usage = state === "usage";
  const warn = state === "warn";
  return (
    <AgentShell
      sidebar={<GroupedHistory activeName="LUMEA serum launch Reel" />}
      headerBorder={false}
      title="LUMEA serum launch Reel"
      headerRight={<SessionTotal open={usage} onClick={() => setState(usage ? "default" : "usage")} />}
      composer={<AgentComposer />}
    >
      {usage ? <UsagePanel onClose={() => setState("default")} /> : null}
      {state === "chat" ? (
        <>
          <UserMsg>Which hook works better for Gen Z — &quot;one drop glow&quot; or &quot;glass skin in 7 days&quot;?</UserMsg>
          <AgentMsg>
            &quot;Glass skin in 7 days&quot; — it promises a visible result with a timeframe, which tests better on TikTok than an ingredient claim. I&apos;ll use it as the opening line.
            <ReplyCost t="6s" c="3" />
          </AgentMsg>
          <UserMsg>Write 3 caption options for the Reel, under 100 characters each.</UserMsg>
          <AgentMsg>
            1. Glass skin in 7 days? One drop, every morning. ✨
            <br />
            2. The serum your camera roll has been waiting for.
            <br />
            3. Day 1 vs day 7 — LUMEA did that.
            <ReplyCost t="9s" c="8" />
          </AgentMsg>
          <ScrollEnd dep={state} />
        </>
      ) : (
      <>
      <UserMsg>Which hook works better for Gen Z — &quot;one drop glow&quot; or &quot;glass skin in 7 days&quot;?</UserMsg>
      <AgentMsg>
        &quot;Glass skin in 7 days&quot; — it promises a visible result with a timeframe, which tests better on TikTok than an ingredient claim. I&apos;ll use it as the opening line.
        <ReplyCost t="6s" c="3" />
      </AgentMsg>
      <div className="pl-[38px]">
        <VideoResult />
      </div>
      {warn ? (
        <>
          <UserMsg>The ending feels flat. Redo the video with the bottle splashing into water at the end.</UserMsg>
          <AgentMsg>Before I start — here&apos;s what each option costs.</AgentMsg>
          <div className="pl-[38px]">
            <WarnCard onPick={() => setState("default")} />
          </div>
        </>
      ) : (
        <AgentMsg>
          Your Reel is ready. Want a different ending or a 15s cut?
          <div className="mt-2 flex gap-1.5">
            <button type="button" onClick={() => setState("warn")} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-3 text-[12px] font-semibold hover:bg-[#F5F5F5]">
              <RefreshCw size={12} />
              Redo the ending
            </button>
          </div>
        </AgentMsg>
      )}
      <ScrollEnd dep={state} />
      </>
      )}
    </AgentShell>
  );
}
