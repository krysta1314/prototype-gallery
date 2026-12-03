"use client";

/* #38 配音响度统一：同一条片子里分几次生成的配音音量忽大忽小。
   改法:①每段配音生成后测出响度并标在节点上;
   ②Video Combiner 合成时默认开「Match loudness」,把所有片段对齐到同一响度；关掉时显示各段原始响度和差距提醒;
   ③目标响度可在高级设置里换(社媒 / YouTube / 广播)。 */

import { useEffect, useState } from "react";
import { AlertTriangle, AudioLines, Check, ChevronDown, Film, Layers, Play, Settings2, SlidersHorizontal } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Media, MEDIA, SHADOW_FLOAT, Switch, Tag } from "../kit";
import { Curve, Wave } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "matched", label: "改后：合成时默认统一响度(-16 LUFS)" },
    { id: "off", label: "关掉 Match loudness:显示各段差距" },
    { id: "target", label: "高级：换目标响度" },
  ],
  feature: [
    "每段配音生成后测出响度，节点底部显示(如「-21.3 LUFS」),原始文件不改，方便单独下载时保持原样。",
    "Video Combiner 的 Audio 区默认打开「Match loudness」:合成时把所有配音片段再对齐一次，写明「All clips matched to -16 LUFS · peak ≤ -1 dBFS」,下方列出每段的原始响度 → 合成后响度。",
    "关掉 Match loudness:按各段原始音量合成，并黄色提醒「Clips are up to 4.5 LU apart」,让用户知道会忽大忽小。",
    "Target 下拉可选：Social & ads -16 LUFS(默认)/ YouTube & streaming -14 LUFS / Broadcast -23 LUFS。换了之后列表里的合成后数值同步更新。",
    "时间轴上每段配音的波形高度按合成后的响度画，打开时视觉上一样高；关掉时按原始响度画，一眼看出哪段偏小。",
    "统一响度不另外扣积分，也不重新生成配音。",
  ],
  edge: [
    "用户上传的音频(不是生成的)默认也参与 Match loudness,但节点上标「Uploaded · not normalized」,直到合成时才处理。",
    "背景音乐不和配音对齐到同一响度：音乐默认比人声低 12 dB(ducking),避免盖过人声。",
    "某段音频几乎是静音(低于 -50 LUFS):不拉高，避免把底噪放大；列表里标「Too quiet to match」并建议重新生成。",
    "标准化后仍会削波(峰值超过 -1 dBFS):自动用限幅器压住，不提示用户。",
    "目标值 -16 还是 -14 LUFS 需开发和 Ryan 确认(Notion 方案里两个都写了)。",
  ],
  refs: [
    {
      name: "CapCut",
      how: "剪辑器里选中音频可开「Loudness normalization」,把多段音频统一到同一响度。",
      url: "https://www.capcut.com/tools/loudness-normalization",
      shot: "38-capcut.png",
    },
    {
      name: "ElevenLabs",
      how: "Projects / Studio 导出时有「Volume normalization」,把整本有声书 / 整个项目的各章节统一到同一响度标准。",
      url: "https://elevenlabs.io/blog/audio-normalization-in-projects",
      shot: "38-elevenlabs.png",
    },
  ],
};

type Target = { k: string; label: string; lufs: number; hint: string };
const TARGETS: Target[] = [
  { k: "social", label: "Social & ads", lufs: -16, hint: "TikTok, Instagram, Meta ads" },
  { k: "stream", label: "YouTube & streaming", lufs: -14, hint: "YouTube, Spotify" },
  { k: "broadcast", label: "Broadcast", lufs: -23, hint: "TV (EBU R128)" },
];

const CLIPS = [
  { id: "v1", name: "Voice 1", sub: "Kiki · Lines 1–3", raw: -21.3, dur: "0:11", seed: 3 },
  { id: "v2", name: "Voice 2", sub: "Kiki · Line 4", raw: -17.7, dur: "0:04", seed: 8 },
  { id: "v3", name: "Voice 3", sub: "Grace · Lines 5–7", raw: -20.2, dur: "0:09", seed: 13 },
];

function VoiceMini({ c, x, y, on, lufs }: { c: (typeof CLIPS)[number]; x: number; y: number; on: boolean; lufs: number }) {
  return (
    <CanvasNode x={x} y={y} w={260} title={c.name} icon={<AudioLines size={13} />} meta="MiniMax Speech 2.6 HD">
      <div className="px-3 pt-2.5 pb-2">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#F5F5F5] text-[#250B03]">
            <Play size={11} className="ml-px" />
          </span>
          <Wave n={30} h={20} seed={c.seed} color="#D9D9D9" className="flex-1" />
          <span className="text-[11px] text-[#6F6C6C] tabular-nums">{c.dur}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6F6C6C]">
          <span className="truncate font-medium text-[#250B03]">{c.sub}</span>
          <span className="ml-auto">
            {on ? (
              <Tag tone="green">
                <Check size={10} />
                {lufs} LUFS
              </Tag>
            ) : (
              <Tag>{c.raw} LUFS</Tag>
            )}
          </span>
        </div>
      </div>
    </CanvasNode>
  );
}

/** 时间轴一行：配音片段，波形高度按响度 */
function TrackClip({ left, width, level, label, seed, warn }: { left: number; width: number; level: number; label: string; seed: number; warn?: boolean }) {
  const h = Math.round(Math.max(8, Math.min(30, 30 - (Math.abs(level) - 14) * 2.4)));
  return (
    <div className={`absolute top-1 bottom-1 flex flex-col justify-center overflow-hidden rounded-md border px-1.5 ${warn ? "border-[#F2C46D] bg-[#FFF8E6]" : "border-[#FFD3BF] bg-[#FFF1E8]"}`} style={{ left, width }}>
      <div className="flex h-[30px] items-center">
        <Wave n={Math.round(width / 5)} h={h} seed={seed} color={warn ? "#E3A63B" : "#FF8A5B"} gap={2} bar={2} />
      </div>
      <span className="truncate text-[10px] font-medium text-[#6F6C6C]">{label}</span>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [on, setOn] = useState(state !== "off");
  const [target, setTarget] = useState<Target>(TARGETS[0]);
  useEffect(() => {
    setOn(state !== "off");
    if (state !== "target") setTarget(TARGETS[0]);
  }, [state]);
  const lufs = target.lufs;
  const spread = Math.max(...CLIPS.map((c) => c.raw)) - Math.min(...CLIPS.map((c) => c.raw));

  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <VoiceMini c={CLIPS[0]} x={110} y={90} on={false} lufs={-16} />
      <VoiceMini c={CLIPS[1]} x={110} y={210} on={false} lufs={-16} />
      <VoiceMini c={CLIPS[2]} x={110} y={330} on={false} lufs={-16} />
      <CanvasNode x={110} y={455} w={150} title="Video 1" icon={<Film size={13} />} meta="24s">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[200px] w-full" />
      </CanvasNode>
      <Curve from={[370, 150]} to={[470, 170]} hl={on} />
      <Curve from={[370, 270]} to={[470, 170]} hl={on} />
      <Curve from={[370, 390]} to={[470, 170]} hl={on} />
      <Curve from={[260, 560]} to={[470, 170]} />

      <CanvasNode x={470} y={90} w={700} title="Video Combiner" icon={<Layers size={13} />} meta="9:16 · 0:24" selected>
        {/* 时间轴 */}
        <div className="border-b border-[#E8E8E8] p-3">
          <div className="mb-1.5 flex justify-between pl-[64px] text-[10px] text-[#9E9E9E] tabular-nums">
            {["0:00", "0:05", "0:10", "0:15", "0:20", "0:24"].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-[11px] font-medium text-[#6F6C6C]">Video</span>
            <div className="relative h-11 flex-1 overflow-hidden rounded-md bg-[#F5F5F5]">
              <div className="flex h-full">
                {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4, MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4].map((s, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={s} alt="" className="h-full w-[12.5%] object-cover" />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="w-14 shrink-0 text-[11px] font-medium text-[#6F6C6C]">Voice</span>
            <div className="relative h-[52px] flex-1 rounded-md bg-[#F7F7F7]">
              {CLIPS.map((c, i) => {
                const lefts = [0, 260, 362];
                const widths = [256, 98, 246];
                const lvl = on ? lufs : c.raw;
                return <TrackClip key={c.id} left={lefts[i]} width={widths[i]} level={lvl} seed={c.seed} label={`${c.name} · ${on ? lufs : c.raw} LUFS`} warn={!on && c.raw < -19} />;
              })}
            </div>
          </div>
        </div>

        {/* Audio 设置 */}
        <div className="p-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-[#6F6C6C]" />
            <span className="text-[13px] font-semibold text-[#250B03]">Match loudness</span>
            <Switch on={on} onClick={() => setState(on ? "off" : "matched")} />
            <div className="relative ml-auto">
              <button
                type="button"
                onClick={() => setState(state === "target" ? "matched" : "target")}
                disabled={!on}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium disabled:opacity-40 ${state === "target" ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}
              >
                <Settings2 size={13} className="text-[#6F6C6C]" />
                Target · {target.label} {target.lufs} LUFS
                <ChevronDown size={13} className="text-[#6F6C6C]" />
              </button>
              {state === "target" ? (
                <div className={`absolute top-10 right-0 z-50 w-[300px] rounded-[12px] border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
                  {TARGETS.map((t) => (
                    <button
                      key={t.k}
                      type="button"
                      onClick={() => setTarget(t)}
                      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left ${t.k === target.k ? "bg-[#FFF6F0]" : "hover:bg-[#F5F5F5]"}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13px] ${t.k === target.k ? "font-semibold" : "font-medium"} text-[#250B03]`}>
                          {t.label} · {t.lufs} LUFS
                        </span>
                        <span className="block text-[12px] text-[#6F6C6C]">{t.hint}</span>
                      </span>
                      {t.k === "social" ? <Tag tone="orange">Default</Tag> : null}
                      <span className="w-4">{t.k === target.k ? <Check size={14} className="text-[#FF5E1A]" /> : null}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {on ? (
            <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-[#E9F7EE] px-3 py-2 text-[12px] text-[#0B7A2B]">
              <Check size={14} />
              All voice clips matched to {lufs} LUFS · peak ≤ -1 dBFS. Music sits 12 dB below the voice.
            </div>
          ) : (
            <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-[#FFF8E6] px-3 py-2 text-[12px] text-[#7A4D00]">
              <AlertTriangle size={14} />
              Clips are up to {spread.toFixed(1)} LU apart — some lines will sound quieter than others.
              <button type="button" onClick={() => setState("matched")} className="ml-auto font-semibold text-[#250B03] hover:underline">
                Turn on
              </button>
            </div>
          )}

          <div className="mt-2.5 overflow-hidden rounded-lg border border-[#E8E8E8]">
            <div className="grid grid-cols-[1fr_110px_110px] bg-[#F7F7F7] px-3 py-1.5 text-[11px] font-medium text-[#9E9E9E]">
              <span>Clip</span>
              <span className="text-right">Original</span>
              <span className="text-right">In final video</span>
            </div>
            {CLIPS.map((c) => (
              <div key={c.id} className="grid grid-cols-[1fr_110px_110px] items-center border-t border-[#E8E8E8] px-3 py-2 text-[12px] tabular-nums">
                <span className="text-[#250B03]">
                  <span className="font-medium">{c.name}</span> <span className="text-[#9E9E9E]">· {c.sub}</span>
                </span>
                <span className="text-right text-[#6F6C6C]">{c.raw} LUFS</span>
                <span className={`text-right font-semibold ${on ? "text-[#250B03]" : "text-[#C27A00]"}`}>{on ? lufs : c.raw} LUFS</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-[12px] text-[#9E9E9E]">Matching loudness is free</span>
            <Btn size="sm" className="ml-auto" icon={<Play size={12} />}>
              Preview
            </Btn>
            <Btn kind="primary" size="sm">
              Combine video
            </Btn>
          </div>
        </div>
      </CanvasNode>
    </CanvasShell>
  );
}
