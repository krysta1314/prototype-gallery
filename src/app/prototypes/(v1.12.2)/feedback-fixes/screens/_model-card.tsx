"use client";

/* #33 模型卡:画布模型下拉的悬停卡和「全部模型卡片」对照页共用。
   顺序:示例(视频 / 图片 / 音频,画面上不压字)→ 模型名 → 积分 → What it can do → Best for(带例子)→ 标签。 */

import { useRef, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { CreditIcon } from "../kit";
import { costTier, creditsLine, LOGO_DIR, type GuideModel } from "./_model-guide";

export function GuideLogo({ m, size = 16 }: { m: GuideModel; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${LOGO_DIR}/${m.logo}`} alt="" className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

/* 特点标签配色:快 / 适合打草稿绿色,画质紫色,其余灰色;成本档:低绿、中琥珀、高橙;模式标签蓝色 */
function tagTone(t: string) {
  if (["Fast", "Great for drafts", "Low cost"].includes(t)) return "bg-[#ECFDF3] text-[#067647]";
  if (t === "High cost") return "bg-[#FFF3EC] text-[#C2410C]";
  if (t === "Mid cost") return "bg-[#FFFAEB] text-[#B54708]";
  if (["Best quality", "4K", "8K", "Most natural"].includes(t)) return "bg-[#F4F3FF] text-[#5925DC]";
  return "bg-[#F5F5F5] text-[#525252]";
}

const TAG = "inline-flex h-5 items-center rounded-[4px] px-1.5 text-[11px] font-semibold";

export function GuideTags({ m }: { m: GuideModel }) {
  const tier = costTier(m);
  const tags = tier ? [...m.tags.slice(0, 1), tier, ...m.tags.slice(1)] : m.tags;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span key={t} className={`${TAG} ${tagTone(t)}`}>
          {t}
        </span>
      ))}
      {m.modes?.map((x) => (
        <span key={x} className={`${TAG} bg-[#EFF4FF] text-[#2F5BD3]`}>
          {x}
        </span>
      ))}
    </div>
  );
}

const BARS = [8, 14, 22, 12, 18, 26, 16, 10, 20, 28, 14, 9, 17, 24, 13, 19, 27, 15, 11, 21, 25, 12, 16, 9, 18, 23, 14, 10, 20, 15, 8, 12];

function AudioSample({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  return (
    <div className="flex h-[72px] items-center gap-3 bg-[#F7F7F7] px-4">
      <button
        type="button"
        aria-label={on ? "Pause sample" : "Play sample"}
        onClick={() => {
          const a = ref.current;
          if (!a) return;
          if (a.paused) void a.play();
          else a.pause();
        }}
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#250B03] text-white transition-colors duration-150 hover:bg-[#3A1A10] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none"
      >
        {on ? <Pause size={15} fill="currentColor" /> : <Play size={15} className="ml-0.5" fill="currentColor" />}
      </button>
      <div className="flex h-8 flex-1 items-center gap-[3px]">
        {BARS.map((h, i) => (
          <span key={i} className="w-[3px] rounded-full bg-[#BDBDBD]" style={{ height: h }} />
        ))}
      </div>
      <audio ref={ref} src={src} preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => setOn(false)} />
    </div>
  );
}

function Sample({ m }: { m: GuideModel }) {
  const s = m.sample;
  if (!s) return null;
  if (s.kind === "audio") return <AudioSample src={s.src} />;
  /* 示例区固定 16:9;不是横图的完整显示在灰底上,不裁主体 */
  const wide = s.ratio === "16:9" || s.ratio === "4:3" || s.ratio === "3:2";
  const fit = wide ? "object-cover" : "object-contain";
  return (
    <div className="relative aspect-video bg-[#F5F5F5]">
      {s.kind === "video" ? (
        <video key={s.src} src={s.src} muted loop autoPlay playsInline className={`absolute inset-0 size-full ${fit}`} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.src} alt="" className={`absolute inset-0 size-full ${fit}`} />
      )}
    </div>
  );
}

/** credits:调用方自己算好的积分文案(v1.13 画布输入框用每秒单价),不传就用 creditsLine */
export function ModelCard({ m, className = "", credits = creditsLine(m) }: { m: GuideModel; className?: string; credits?: string | null }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${className}`}>
      <Sample m={m} />
      <div className="px-4 pt-2.5 pb-3">
        <div className="flex items-center gap-1.5 text-[17px] font-semibold text-[#250B03]">
          <GuideLogo m={m} size={18} />
          {m.name}
          {m.sub ? <span className="ml-1 text-[12px] font-medium text-[#6F6C6C]">{m.sub}</span> : null}
        </div>
        {credits ? (
          <div className="mt-1 flex items-center gap-1.5 text-[12px] leading-[18px] text-[#6F6C6C]">
            <CreditIcon size={13} />
            {credits}
          </div>
        ) : null}
        <div className="mt-2.5 mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">What it can do</div>
        <ul className="space-y-1">
          {m.can.map((x) => (
            <li key={x} className="flex gap-1.5 text-[12px] leading-[18px] text-[#250B03]">
              <Check size={13} className="mt-[3px] shrink-0 text-[#067647]" />
              {x}
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-[#F0F0F0] pt-2.5">
          <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Best for</div>
          <ul className="space-y-1.5">
            {m.best.map((u) => (
              <li key={u.title} className="text-[12px] leading-[18px]">
                <span className="font-semibold text-[#250B03]">{u.title}</span>
                <span className="text-[#6F6C6C]"> · {u.example}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-3 border-t border-[#F0F0F0] pt-3">
          <GuideTags m={m} />
        </div>
      </div>
    </div>
  );
}
