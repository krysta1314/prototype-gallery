"use client";

/* #05 Web Search 说明扣积分：已登录的免费用户也默认开启 Web Explore(按积分扣，不限次);
   开关说明里写清会额外消耗积分、可随时关;联网回答标「Searched the web」+ 来源 + 本条用了多少积分;积分不够时给出路。 */

import { ExternalLink, Globe, Wallet } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CreditIcon, GRAD, SHADOW_FLOAT, Switch, Tag, UserMsg } from "../kit";
import { AgentComposer, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：免费用户联网回答，带来源和本条积分" },
    { id: "toggle", label: "点地球图标：Web Explore 说明写清会额外扣积分" },
    { id: "low", label: "积分不足：提示充值，或关掉联网继续" },
  ],
  feature: [
    "已登录的免费用户新开会话，Web Explore 默认开启(和付费用户一样),不再标「Member」;未登录访客暂不开放。",
    "免费用户也能用，但不是免费用：和付费用户一样按实际用量扣积分，不限次数。",
    "点输入框左下的地球图标 → 弹出 Web Explore 说明：开关 + 「Lets the agent search the web and read pages before creating. Each search uses extra credits — about 5–10 per question.」+ 「Turn it off for brand-only work」。",
    "Agent 用了联网的回答，顶部显示「Searched the web · 6 sources」,回答下方列出来源(站点名 + 标题，可点开),最下面一行小字写本条回复用了多少积分(如「7 credits · includes web search」)。",
    "关掉 Web Explore → 地球图标变成灰色描边，之后的回答不再联网，也不再产生搜索费用;本会话内记住这个选择。",
  ],
  edge: [
    "积分不足以完成一次搜索：Agent 不报错中断，回复里出现提示卡「Not enough credits to search the web」,写出余额和一次搜索大约要多少，给 Top up 和「Answer without web search」两个出路。",
    "搜索没有找到可靠结果：回答里明确说没找到，不编造，不扣搜索以外的额外费用。",
    "未登录访客点地球图标：提示「Sign in to let the agent search the web」(滥用风险，暂不开放)。",
    "团队管理员在后台关闭了成员的联网权限：开关置灰，说明写「Turned off by your workspace admin」。",
  ],
  refs: [
    {
      name: "ChatGPT",
      how: "免费账号也能用 Search,受各自套餐的用量限制；ChatGPT 会在问题需要时自动联网，也可以手动选择 Search,联网回答带来源链接。我们照这个对已登录免费用户默认开启，回答带来源。",
      url: "https://help.openai.com/en/articles/9237897-chatgpt-search",
      shot: "05-chatgpt.png",
    },
    {
      name: "Perplexity",
      how: "免费版每个回答都联网并在回答上方 / 下方列出编号来源，用户能逐条点开核对。我们照这个做「Searched the web · N sources」和来源列表。",
      url: "https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work",
    },
  ],
};

const SOURCES = [
  { site: "tiktok.com", title: "Creative Center: Top beauty ads this month" },
  { site: "business.tiktok.com", title: "What's working in skincare video ads" },
  { site: "glossy.co", title: "Why 'skin-fluencer' routines beat polished spots" },
];

function WebPanel({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <div className={`absolute bottom-[calc(100%+8px)] left-[84px] z-30 w-[360px] rounded-xl border border-[#E8E8E8] bg-white p-4 ${SHADOW_FLOAT}`}>
      <div className="flex items-center gap-2">
        <Globe size={16} className="text-[#6F6C6C]" />
        <span className="text-[14px] font-bold">Web Explore</span>
        <span className="ml-auto">
          <Switch on={on} onClick={onToggle} />
        </span>
      </div>
      <p className="mt-2 text-[13px] leading-5 text-[#6F6C6C]">Lets the agent search the web and read pages before creating, so the output reflects current context.</p>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#F7F7F7] px-3 py-2.5 text-[12px] leading-[18px]">
        <CreditIcon size={13} />
        <span>
          <b>Uses extra credits</b> — about 5–10 per question that needs a search. Turn it off for brand-only work.
        </span>
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const low = state === "low";
  return (
    <AgentShell
      history={["TikTok skincare ad trends", "LUMEA serum hooks", "Summer sale 9:16 video"]}
      activeIndex={0}
      title="TikTok skincare ad trends"
      headerRight={<Tag>Free plan</Tag>}
      composer={
        <AgentComposer
          webOn={state !== "off"}
          onWeb={() => setState(state === "toggle" ? "default" : "toggle")}
          popover={state === "toggle" ? <WebPanel on onToggle={() => setState("default")} /> : null}
        />
      }
    >
      <UserMsg>What skincare ad formats are working on TikTok this month? I want ideas for a LUMEA serum ad.</UserMsg>
      {low ? (
        <AgentMsg>
          <div className="w-[560px] rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
            <div className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-[#C2410C]">
                <Wallet size={15} />
              </span>
              <div className="flex-1">
                <div className="text-[14px] font-semibold">Not enough credits to search the web</div>
                <p className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">You have 3 credits. A web search for this question uses about 7. I can still answer from what I already know — it just won&apos;t include this month&apos;s data.</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" className={`inline-flex h-9 items-center rounded-md px-4 text-[14px] font-semibold text-white ${GRAD}`}>
                    Top up credits
                  </button>
                  <Btn kind="secondary" onClick={() => setState("default")}>
                    Answer without web search
                  </Btn>
                </div>
              </div>
            </div>
          </div>
        </AgentMsg>
      ) : (
        <AgentMsg>
          <div className="mb-2 inline-flex h-7 items-center gap-1.5 rounded-md bg-[#F5F5F5] px-2.5 text-[12px] font-medium text-[#6F6C6C]">
            <Globe size={13} />
            Searched the web · 6 sources
          </div>
          <p>Three formats are leading skincare ads on TikTok right now:</p>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5">
            <li>
              <b>&ldquo;Shelfie&rdquo; routine POV</b> — a hand reaches for each product in order, 8–12s, no voiceover. <span className="text-[#9E9E9E]">[1]</span>
            </li>
            <li>
              <b>Texture close-ups with a hook line</b> — the serum dropping onto skin in the first 2 seconds. <span className="text-[#9E9E9E]">[2]</span>
            </li>
            <li>
              <b>Creator before / after diaries</b> — day 1 vs day 14, filmed on a phone. <span className="text-[#9E9E9E]">[3]</span>
            </li>
          </ol>
          <p className="mt-2">For LUMEA, I&apos;d start with #2 — your pink serum reads beautifully in macro. Want me to draft a 15s script?</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {SOURCES.map((s, i) => (
              <div key={s.site} className="rounded-lg border border-[#E8E8E8] p-2.5">
                <div className="flex items-center gap-1 text-[11px] text-[#9E9E9E]">
                  <span className="tabular-nums">[{i + 1}]</span>
                  {s.site}
                  <ExternalLink size={10} className="ml-auto" />
                </div>
                <div className="mt-1 line-clamp-2 text-[12px] font-medium leading-4">{s.title}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1 text-[12px] text-[#9E9E9E]">
            <CreditIcon size={11} />7 credits · includes web search
          </div>
        </AgentMsg>
      )}
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
