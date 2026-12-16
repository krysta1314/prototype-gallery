"use client";

/* #122 模型选择指引 · 全部模型配置表。
   给开发和运营照着配置用:默认是模型卡,和画布模型下拉里悬停弹出的那张一模一样;
   可切到表格(ModelTable,一行一个模型、全部字段 + 可播放素材)。网址 ?kind=image&view=table 直接打开某一种。数据:feedback-fixes/screens/_model-guide.ts。
   页面上的中文是给评审看的说明,不属于产品界面;卡片里的英文是产品文案。 */

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Info, Search } from "lucide-react";
import { ModelTable } from "./ModelTable";
import { ModelCard } from "../feedback-fixes/screens/_model-card";
import { GUIDE, guideOf, type GuideKind, type GuideModel } from "../feedback-fixes/screens/_model-guide";

/* 分类和后台的 Type 一致:video / image / audio(配音)/ music / sound */
type Tab = { k: string; label: string; kind: GuideKind; sub?: GuideModel["sub"] };
const TABS: Tab[] = [
  { k: "video", label: "视频", kind: "video" },
  { k: "image", label: "图片", kind: "image" },
  { k: "audio", label: "配音", kind: "audio", sub: "Voiceover" },
  { k: "music", label: "音乐", kind: "audio", sub: "Music" },
  { k: "sound", label: "音效", kind: "audio", sub: "Sound effects" },
];
const FOCUS = "focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none";
const inTab = (t: Tab) => guideOf(t.kind).filter((m) => !t.sub || m.sub === t.sub);

export default function Guide() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = TABS.find((t) => t.k === params.get("kind")) ?? TABS[0];
  const view = params.get("view") === "table" ? "table" : "card";
  const [q, setQ] = useState("");
  const [notes, setNotes] = useState(false);
  const go = (k: string, v: string) => router.replace(`?kind=${k}${v === "table" ? "&view=table" : ""}`, { scroll: false });
  const models = inTab(tab).filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()));
  const devPriced = GUIDE.filter((m) => m.credits?.src === "dev").length;
  const noSample = GUIDE.filter((m) => !m.sample).length;
  const noPrice = GUIDE.filter((m) => !m.credits).length;

  return (
    <div className="flex h-dvh flex-col bg-white text-[#1a1a2e]">
      <header className="relative z-40 flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#E3E3E9] bg-white px-3 py-2.5">
        <h1 className="text-[16px] font-bold whitespace-nowrap">#122 全部模型配置表（{GUIDE.length} 个）</h1>
        <nav className="flex items-center gap-1" aria-label="模型类型">
          {TABS.map((t) => (
            <button key={t.k} type="button" aria-pressed={tab.k === t.k} onClick={() => go(t.k, view)} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ${FOCUS} ${tab.k === t.k ? "bg-[#1a1a2e] text-white" : "text-[#3d3e4c] hover:bg-[#F4F4F7]"}`}>
              {t.label}
              <span className={`tabular-nums ${tab.k === t.k ? "text-white/75" : "text-[#5f6070]"}`}>{inTab(t).length}</span>
            </button>
          ))}
        </nav>
        <label className="flex h-8 w-[200px] items-center gap-2 rounded-md bg-[#F4F4F7] px-2.5 text-[#5f6070] focus-within:ring-2 focus-within:ring-[#FF5E1A]">
          <Search size={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜模型" aria-label="搜模型" className="min-w-0 flex-1 bg-transparent text-[13px] text-[#1a1a2e] outline-none placeholder:text-[#5f6070]" />
        </label>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" aria-expanded={notes} onClick={() => setNotes(!notes)} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-semibold text-[#3d3e4c] hover:bg-[#F4F4F7] ${FOCUS} ${notes ? "bg-[#F4F4F7]" : ""}`}>
            <Info size={14} /> 数据说明
          </button>
          <div className="flex rounded-md bg-[#F4F4F7] p-0.5">
            {[["card", "模型卡"], ["table", "表格"]].map(([v, label]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => go(tab.k, v)} className={`h-7 rounded-[5px] px-2.5 text-[13px] font-semibold transition-colors duration-150 ${FOCUS} ${view === v ? "bg-[#1a1a2e] text-white" : "text-[#3d3e4c] hover:text-[#1a1a2e]"}`}>
                {label}
              </button>
            ))}
          </div>
          <Link href="/prototypes/feedback-fixes?j=122" className={`inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-[13px] font-semibold text-[#3d3e4c] hover:bg-[#F4F4F7] ${FOCUS}`}>
            看画布里的效果 <ArrowUpRight size={14} />
          </Link>
        </div>
        {notes ? (
          <ul className="absolute top-full right-3 mt-1.5 w-[560px] max-w-[calc(100vw-24px)] list-disc space-y-2 rounded-lg bg-white py-4 pr-5 pl-8 text-[13px] leading-5 text-[#3d3e4c] shadow-[0_8px_24px_rgba(26,26,46,0.14)] ring-1 ring-black/[0.08]">
            <li>开发和运营照这页配置，切到「表格」看全部字段；上新模型时这些字段必填。</li>
            <li>模型清单按 UAT 后台核对（2026-12-16）：启用的生成模型 {GUIDE.length} 个，全部在表里。</li>
            <li>另外 10 个启用的模型不在生成下拉里，所以不配模型卡：Kling LipSync、Kling AI Avatar v2 Pro、SeedVR Upscale Video、SeedVR Upscale Image（工具）；Kling Voice Clone、MiniMax Voice Clone、Voice Replication 2.0（声音克隆）；Gemini 3.1 Pro、Gemini 3.1 Flash-Lite、Gemini 2.5 Flash（文字）。</li>
            <li>
              文案核对（2026-12-16）：Artificial Analysis 榜单 + 各模型的接口文档，逐个记在表格最右边三列。Reddit 打不开，没有读到网友原帖，所以卡片里没有引用网友评价。
            </li>
            <li>示例素材只用有生成记录、确认是该模型做出来的；查不到记录的已拿掉，标「待补示例」。</li>
            <li>时长、清晰度、比例、参考素材上限：UAT 接口（2026-12-15）。上限写的是单次生成最多能放几个。</li>
            <li>积分：线上定价接口（2026-12-11）。视频写每秒单价（720p），图片取最低一档。{devPriced} 个模型线上还没有定价，用的是 dev 报价，上线前再核。</li>
            <li>{noSample} 个模型缺示例素材；{noPrice} 个查不到价（多为按字数计费的配音模型）。</li>
          </ul>
        ) : null}
      </header>

      {view === "table" ? (
        <ModelTable key={tab.k} kind={tab.kind} sub={tab.sub} q={q} />
      ) : (
        <div className="min-h-0 flex-1 overflow-auto bg-[#F4F4F7] p-5">
          <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {models.map((m) => (
              <div key={m.id}>
                <ModelCard m={m} />
                <div className="mt-1.5 flex gap-3 text-[12px] text-[#5f6070]">
                  {m.credits?.src === "dev" ? <span>dev 报价</span> : null}
                  {!m.credits ? <span>暂无定价</span> : null}
                  {!m.sample ? <span>待补示例</span> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
