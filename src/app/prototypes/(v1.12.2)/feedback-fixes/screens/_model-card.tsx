"use client";

/* #122 模型卡:画布模型下拉的悬停卡和「全部模型卡片」对照页共用。
   顺序:示例(视频 / 图片 / 音频,画面上不压字)→ 模型名 → 积分 → What it can do → Best for(带例子)→ 标签。 */

import { useEffect, useRef, useState } from "react";
import { Check, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { CreditIcon } from "../kit";
import { AUDIO_PEAKS } from "./_audio-peaks";
import { costTier, creditsLine, LOGO_DIR, type GuideModel } from "./_model-guide";

export function GuideLogo({ m, size = 16 }: { m: GuideModel; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${LOGO_DIR}/${m.logo}`} alt="" className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

/* 标签配色:成本档最醒目(底色更深、排第一个),低绿、中琥珀、高橙;其余保持浅色——快 / 适合打草稿浅绿,画质浅紫,粤语浅粉,其他浅灰 */
export function tagTone(t: string) {
  if (t === "Low cost") return "bg-[#CDF5DB] text-[#05603A]";
  if (t === "Mid cost") return "bg-[#FEE7A8] text-[#7A2E0E]";
  if (t === "High cost") return "bg-[#FFD2B8] text-[#93290A]";
  if (["Fast", "Great for drafts"].includes(t)) return "bg-[#ECFDF3] text-[#067647]";
  if (t === "Cantonese") return "bg-[#FDF2FA] text-[#C11574]";
  if (["High detail", "4K", "Up to 4K", "Up to 8K", "Expressive", "Voice cloning"].includes(t)) return "bg-[#F4F3FF] text-[#5925DC]";
  return "bg-[#F5F5F5] text-[#525252]";
}
/* 输入模式:浅蓝 */
export const MODE_TONE = "bg-[#EFF4FF] text-[#2F5BD3]";

const TAG = "inline-flex h-5 items-center rounded-[4px] px-1.5 text-[11px] font-semibold";

export function GuideTags({ m }: { m: GuideModel }) {
  const tier = costTier(m);
  const tags = tier ? [tier, ...m.tags] : m.tags;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span key={t} className={`${TAG} ${tagTone(t)}`}>
          {t}
        </span>
      ))}
      {m.modes?.map((x) => (
        <span key={x} className={`${TAG} ${MODE_TONE}`}>
          {x}
        </span>
      ))}
    </div>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* 示例音频:波形来自音频本身,播放时走进度、显示时间,点波形跳转;同一时间只放一个。粤语试听放在表格的「粤语」列。 */
function AudioSample({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const [len, bars] = AUDIO_PEAKS[src] ?? [0, []];
  const play = () => {
    const a = ref.current;
    if (!a) return;
    document.querySelectorAll<HTMLAudioElement>("[data-card-audio]").forEach((x) => x !== a && x.pause());
    document.querySelectorAll<HTMLVideoElement>("[data-card-video]").forEach((x) => (x.muted = true));
    a.volume = 1;
    void a.play().catch(() => setOn(false));
  };
  return (
    <div className="bg-[#F7F7F7] px-4 py-3">
      <div className="flex h-12 items-center gap-3">
        <button
          type="button"
          aria-label={on ? "Pause sample" : "Play sample"}
          onClick={() => (ref.current?.paused ? play() : ref.current?.pause())}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#250B03] text-white transition-colors duration-150 hover:bg-[#3A1A10] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none"
        >
          {on ? <Pause size={15} fill="currentColor" /> : <Play size={15} className="ml-0.5" fill="currentColor" />}
        </button>
        <div
          className="flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-between"
          onClick={(e) => {
            const a = ref.current;
            if (!a || !len) return;
            const r = e.currentTarget.getBoundingClientRect();
            const t = ((e.clientX - r.left) / r.width) * len;
            a.currentTime = t;
            setAt(t);
            if (a.paused) play();
          }}
        >
          {bars.map((h, i) => (
            <span key={i} className={`w-[3px] rounded-full ${at > 0 && i / bars.length <= at / len ? "bg-[#FF5E1A]" : "bg-[#BDBDBD]"}`} style={{ height: h }} />
          ))}
        </div>
        <span className="w-8 shrink-0 text-right text-[12px] text-[#6F6C6C] tabular-nums">{clock(on || at > 0 ? at : len)}</span>
      </div>
      <audio
        ref={ref}
        data-card-audio
        src={src}
        preload="none"
        onPlay={() => setOn(true)}
        onPause={() => setOn(false)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
        onEnded={() => {
          setOn(false);
          setAt(0);
        }}
      />
    </div>
  );
}

/* 示例视频:默认静音循环播放,右上角一颗声音开关;同一时间只有一张卡出声,滚出画面自动静音。没有音轨的不放开关。 */
function VideoSample({ src, silent, fit }: { src: string; silent?: boolean; fit: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.muted = true;
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.muted) {
      document.querySelectorAll<HTMLVideoElement>("[data-card-video]").forEach((x) => {
        if (x !== v) x.muted = true;
      });
      v.muted = false;
      void v.play();
    } else v.muted = true;
  };
  return (
    <>
      <video ref={ref} data-card-video src={src} muted loop autoPlay playsInline onVolumeChange={(e) => setSound(!e.currentTarget.muted)} className={`absolute inset-0 size-full ${fit}`} />
      {silent ? null : (
        <button
          type="button"
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
          aria-pressed={sound}
          onClick={toggle}
          className="absolute top-2.5 right-2.5 flex size-8 items-center justify-center rounded-full bg-black/55 text-white transition-colors duration-150 hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      )}
    </>
  );
}

function Sample({ m }: { m: GuideModel }) {
  const s = m.sample;
  if (!s) return null;
  if (s.kind === "audio") return <AudioSample key={s.src} src={s.src} />;
  /* 示例区固定 16:9;不是横图的完整显示在灰底上,不裁主体 */
  const wide = s.ratio === "16:9" || s.ratio === "4:3" || s.ratio === "3:2";
  const fit = wide ? "object-cover" : "object-contain";
  return (
    <div className="relative aspect-video bg-[#F5F5F5]">
      {s.kind === "video" ? (
        <VideoSample key={s.src} src={s.src} silent={s.silent} fit={fit} />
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
