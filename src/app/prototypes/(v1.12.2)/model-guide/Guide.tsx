"use client";

/* #33 模型选择指引 · 全部模型卡片对照页。
   给开发和运营照着配置用:后台启用的每个模型一张卡,和画布模型下拉里悬停弹出的那张一模一样,
   卡片上方是下拉里显示的那一句话。数据:feedback-fixes/screens/_model-guide.ts。
   页面上的中文是给评审看的说明,不属于产品界面;卡片里的英文是产品文案。 */

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ModelCard } from "../feedback-fixes/screens/_model-card";
import { GUIDE, guideOf, type GuideKind } from "../feedback-fixes/screens/_model-guide";

const TABS: { k: GuideKind; label: string }[] = [
  { k: "video", label: "视频" },
  { k: "image", label: "图片" },
  { k: "audio", label: "音频" },
];

export default function Guide() {
  const [tab, setTab] = useState<GuideKind>("video");
  const models = guideOf(tab);
  const devPriced = GUIDE.filter((m) => m.credits?.src === "dev").length;
  const noSample = GUIDE.filter((m) => !m.sample).length;
  const noPrice = GUIDE.filter((m) => !m.credits).length;

  return (
    <div className="min-h-screen bg-[#F4F4F7] text-[#1a1a2e]">
      <div className="mx-auto max-w-[1360px] px-8 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[13px] font-medium text-[#5f6070]">#33 模型选择指引</div>
            <h1 className="mt-1 text-[26px] leading-8 font-bold">全部模型卡片（{GUIDE.length} 个）</h1>
            <p className="mt-2 max-w-[820px] text-[14px] leading-6 text-[#5f6070]">
              后台现在启用的每个生成模型一张卡，和画布模型下拉里鼠标悬停弹出的那张一样。卡片上方灰字是下拉里显示的那一句话。开发和运营照这页配置；上新模型时这些字段必填。
            </p>
          </div>
          <Link
            href="/prototypes/feedback-fixes?j=33&s=hover"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3.5 text-[13px] font-semibold ring-1 ring-black/[0.08] transition-colors duration-150 hover:bg-[#FAFAFC]"
          >
            看画布里的效果 <ArrowUpRight size={15} />
          </Link>
        </div>

        <ul className="mt-5 grid gap-x-8 gap-y-1.5 text-[13px] leading-5 text-[#5f6070] md:grid-cols-2">
          <li>模型清单、模式、时长、分辨率、参考素材上限：dev 后台启用的模型（2026-12-11）。</li>
          <li>积分：线上定价接口（2026-12-11）。视频统一取「5 秒、720p」，图片取最低一档。</li>
          <li>{devPriced} 个模型线上还没有定价，用的是 dev 报价，卡片下方标了「dev 报价」，上线前再核。</li>
          <li>{noSample} 个模型还没有示例成片（卡片没有示例区）；{noPrice} 个查不到价（多为按字数计费的配音模型）。</li>
        </ul>

        <div className="mt-7 flex items-center gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setTab(t.k)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none ${tab === t.k ? "bg-[#1a1a2e] text-white" : "bg-white text-[#1a1a2e] ring-1 ring-black/[0.08] hover:bg-[#FAFAFC]"}`}
            >
              {t.label}
              <span className={`tabular-nums ${tab === t.k ? "text-white/70" : "text-[#8a8b99]"}`}>{guideOf(t.k).length}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
          {models.map((m) => (
            <div key={m.id}>
              <div className="mb-2 min-h-[40px] text-[13px] leading-5 text-[#5f6070]">{m.desc}</div>
              <ModelCard m={m} />
              <div className="mt-1.5 flex gap-3 text-[12px] text-[#8a8b99]">
                {m.credits?.src === "dev" ? <span>dev 报价</span> : null}
                {!m.credits ? <span>暂无定价</span> : null}
                {!m.sample ? <span>待补示例</span> : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
