"use client";

/* #122 模型选择指引(2026-12-16 从 #33 拆出):模型说明改大白话 + 每行积分 + 悬停模型卡。
   全部字段和素材的对照表:/prototypes/model-guide */

import { useState } from "react";
import { Check, ChevronDown, Settings2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CreditIcon, MEDIA, Media } from "../kit";
import { Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { creditsLine, creditsShort, guideByCompany, guideOf, type GuideKind } from "./_model-guide";
import { GuideLogo, ModelCard } from "./_model-card";

export const spec: ScreenSpec = {
  states: [
    {
      id: "hover",
      label:
        "模型说明改成大白话，每行右侧直接显示每秒多少积分；鼠标移到模型上，下拉右边弹出模型卡：示例视频铺满顶部（画面上不压字），下面是模型名、每秒积分单价、能做什么、最佳使用场景（带例子），最下面是标签。备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型",
      problem:
        "不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
    {
      id: "hover-image",
      label:
        "图片节点同一套:下拉列出后台启用的全部图片模型,每个一句大白话;悬停弹模型卡,顶部是这个模型生成的示例图",
      problem:
        "不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
    {
      id: "hover-audio",
      label:
        "音频节点同一套:同样按公司分组,下拉里每个模型的简介前标 Voiceover / Music / Sound effects,模型卡上不标;模型卡顶部是可以点播的示例音频",
      problem:
        "不知道该用哪个模型：Renee「although there're descriptions, but dont know when to use which AI model」；同事反映各模型积分差很多（Kling 3.0 1080p 每 4 秒 108 credits，Seedance 2.5 要 683）",
    },
  ],
  feature: [
    "模型下面的说明文字改成一句大白话，鼠标移上去再弹示例卡，用户对比着选。",
    "备注：做了 Canvas Agent 之后画布体验会更好，Agent 会自动选择合适的模型，用户不用自己挑。",
    "说明文字：每个模型下面的灰字从技术描述改成一句大白话，写清用它能做什么（照即梦的写法）。",
    "下拉显示积分：每个模型名字右侧直接写积分，视频写每秒多少（如「46.4 / s」），图片写每张；和模型卡里是同一个数，切换清晰度时一起变。查不到价的不显示。",
    "悬停模型卡：鼠标移到某个模型上，下拉右边弹出卡片——示例（视频 / 图片 / 可点播的音频）铺满顶部，画面上不压字 → 模型名 → 积分（视频写每秒单价，如「46.4 credits / s at 720p」，按当前选中的清晰度显示；图片写每张）→ What it can do 能做什么 → Best for 最佳使用场景，每条带一个具体例子 → 最下面是标签（小圆角：成本档 Low / Mid / High cost 由积分自动算，排第一个、底色最深，绿 / 琥珀 / 橙；其余用浅色：快 / 适合打草稿浅绿，画质和克隆音色浅紫，粤语浅粉，输入模式浅蓝，其他浅灰；配音模型依次标 English、Cantonese（只标适合的，和 Best for 一致；其他不写）、支持多少种语言；能用克隆音色的标 Voice cloning；能选几个预设音色写在 What it can do）。",
    "覆盖范围：后台（dev）现在启用的全部 51 个生成模型都配了卡片——视频 20、图片 18、音频 13（配音 8、音乐 4、音效 1）。视频、图片、音频节点的模型下拉用同一套；下拉按公司分组（ByteDance / Kling / Alibaba / MiniMax / Google…），组头写公司名和模型数、滚动时吸顶；音频也按公司分组，下拉里简介前标 Voiceover / Music / Sound effects，模型卡上不标。全部卡片的对照页：/prototypes/model-guide（开发和运营照这页配置）。",
    "内容来源：模式、时长、分辨率、参考素材上限取自后台模型配置；积分取自线上定价接口（线上还没有的模型用 dev 报价，对照页上标了 dev）；示例用官网模型页里该模型真实生成的成片。这套字段以后也喂给 Canvas Agent，用来推荐最合适的模型。",
  ],
  edge: [
    "卡片里的积分是 2026-12-11 的数：定价改了要跟着更新，最好直接读定价接口；标 dev 的 16 个模型上线前按正式定价再核一次。上新模型时这些字段必填。",
    "51 个模型都有示例，全部是该模型自己生成的（2026-12-16 补齐）。配音模型多数按字数计费、要选了声音才有价，卡片上先不写积分。",
  ],
  refs: [
    {
      name: "即梦",
      how: "视频模型下拉分「推荐模型」组，每个模型下面一排短标签（SOTA / 快速生成 / 超高性价比）加时长和分辨率；对应下拉里的模型说明。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-list.png",
    },
    {
      name: "即梦",
      how: "鼠标移到模型上，显示分辨率和价格（单秒低至 5 分钱）；对应悬停卡里的成本标签。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-hover.png",
    },
    {
      name: "即梦",
      how: "生成页给场景卡片（日系青春短片 / 高燃汉堡宣传视频），卡片上写用的哪个模型，点「试一试」直接套用；对应悬停卡顶部的示例视频。",
      url: "https://jimeng.jianying.com/ai-tool/video/generate",
      shot: "33-jimeng-cards.png",
    },
    {
      name: "Higgsfield",
      how: "下拉只有 Featured models 分组、TOP 标记和规格标签（4K / 4s–30s），没有用途说明；说明光有规格不够，要写适合做什么。",
      url: "https://higgsfield.ai",
      shot: "33-higgsfield.png",
    },
  ],
};

/* ---------- 模型选择：以 UAT 画布 + Model Settings 下拉为底 ----------
   模型卡内容在 _model-guide.ts(后台启用的全部 51 个模型),卡片组件在 _model-card.tsx;
   全量对照页:/prototypes/model-guide */

const IMG33 = { x: 40, y: 150, w: 180 };
const V33 = { x: 250, y: 150, w: 200 };

const SCENE: Record<GuideKind, { node: string; selected: string; hovered: string }> = {
  video: { node: "Shot 1 · Video", selected: "kling-3-0", hovered: "kling-4-0" },
  image: { node: "Key visual · Image", selected: "nano-banana-2-1", hovered: "nano-banana-pro" },
  audio: { node: "Voiceover · Audio", selected: "elevenlabs-v4", hovered: "seed-audio-1-0" },
};

export default function Screen({ state }: ScreenProps) {
  const kind: GuideKind = state === "hover-image" ? "image" : state === "hover-audio" ? "audio" : "video";
  const scene = SCENE[kind];
  const models = guideOf(kind);
  /* 鼠标真的移到别的模型上就换卡;没动鼠标时显示这个状态默认悬停的那个 */
  const [over, setOver] = useState<{ kind: GuideKind; id: string } | null>(null);
  const hovId = over && over.kind === kind ? over.id : scene.hovered;
  const hov = models.find((m) => m.id === hovId);
  const sel = models.find((m) => m.id === scene.selected)!;

  return (
    <Board title="LUMEA Serum Launch">
      <Wire
        from={[IMG33.x + IMG33.w + 6, IMG33.y + 26 + 138]}
        to={[V33.x - 6, V33.y + 26 + (kind === "video" ? 200 : kind === "image" ? 138 : 60)]}
      />
      <Node
        {...IMG33}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...V33} title={scene.node} icon={NODE_ICON[kind]} selected z={20}>
        <EmptyBody kind={kind} h={kind === "video" ? 400 : kind === "image" ? 250 : 120} />
      </Node>

      <div
        className="absolute z-30 w-[380px] rounded-xl border border-[#E8E8E8] bg-white p-4 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]"
        style={{ left: V33.x + V33.w + 24, top: 104 }}
      >
        <div className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#250B03]">
          <Settings2 size={16} className="text-[#6F6C6C]" /> Model Settings
        </div>
        <div className="mb-1.5 text-[13px] text-[#6F6C6C]">Model</div>
        <div className="flex h-10 items-center gap-2 rounded-lg border border-[#FF5E1A] px-3 text-[14px] font-medium text-[#250B03] ring-[3px] ring-[#FF5E1A]/12">
          <GuideLogo m={sel} size={18} />
          {sel.name}
          <ChevronDown size={16} className="ml-auto text-[#6F6C6C]" />
        </div>

        {/* 模型多了以后列表在下拉里滚动;按公司分组,组头吸顶。音频的说明文字前面标 配音 / 音乐 / 音效 */}
        <div className="mt-1.5 max-h-[540px] overflow-y-auto rounded-lg border border-[#E8E8E8] px-1 pb-1">
          {guideByCompany(kind).map((g) => (
            <div key={g.company}>
              <div className="sticky top-0 z-10 flex items-center gap-1.5 bg-white px-2.5 pt-2.5 pb-1.5 text-[12px] font-semibold text-[#6F6C6C]">
                {g.company}
                <span className="font-medium text-[#9E9E9E]">{g.models.length}</span>
              </div>
              {g.models.map((m) => {
                const on = m.id === sel.id;
                return (
                  <div
                    key={m.id}
                    onMouseEnter={() => setOver({ kind, id: m.id })}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 transition-colors duration-150 ${on ? "bg-[#F5F5F5]" : "hover:bg-[#FAFAFA]"}`}
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F5F5F5]">
                      <GuideLogo m={m} size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-[#250B03]">
                        {m.name}
                        {/* 积分放在名字这一行,说明文字用满整行不被挤断 */}
                        {creditsShort(m) ? (
                          <span aria-label={creditsLine(m)} className="ml-auto flex shrink-0 items-center gap-1 text-[12px] font-medium whitespace-nowrap text-[#6F6C6C] tabular-nums">
                            <CreditIcon size={11} />
                            {creditsShort(m)}
                          </span>
                        ) : null}
                        {/* 勾固定占位,选中与否积分都对齐 */}
                        <span className={`w-[15px] shrink-0 ${creditsShort(m) ? "" : "ml-auto"}`}>{on ? <Check size={15} className="text-[#FF5E1A]" /> : null}</span>
                      </div>
                      <div className="line-clamp-2 text-[12px] leading-[18px] text-[#6F6C6C]">
                        {m.sub ? <span className="font-semibold">{m.sub} · </span> : null}
                        {m.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 悬停模型卡 */}
      {hov ? (
        <div className="absolute z-40 w-[400px]" style={{ left: V33.x + V33.w + 24 + 380 + 8, top: 48 }}>
          <ModelCard m={hov} className="shadow-[0_12px_32px_rgb(37_11_3/0.14),0_1px_2px_rgb(0_0_0/0.05)]" />
        </div>
      ) : null}
    </Board>
  );
}
