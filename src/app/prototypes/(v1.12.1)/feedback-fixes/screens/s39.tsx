"use client";

/* #39 配音不漏最后一句：长稿子生成配音时，最后一两句没读出来。
   改法:①稿子超过单次上限时自动分段生成再拼接，并显示进度;②生成完用语音识别逐句比对稿子，漏读的句子标红，
   可只重新生成那一句(只扣那一句的积分);③配音比视频长时，在合成前提醒并给出处理方式。 */

import { useEffect, useState } from "react";
import { AlertTriangle, AudioLines, Check, CircleCheck, Film, Layers, Loader2, Play, RotateCw, Scissors, Timer, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Credits, Media, MEDIA, Pill, PromptPanel, SHADOW_FLOAT, Tag } from "../kit";
import { Curve, Wave } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "chunked", label: "改后：长稿子分段生成(进度)" },
    { id: "done", label: "改后：生成完逐句核对，全部读到" },
    { id: "missing", label: "异常：最后一句没读到，单句重生成" },
    { id: "video-shorter", label: "异常：配音比视频长，合成前提醒" },
  ],
  feature: [
    "输入框底部字数显示「已用 / 上限」,超过单次上限(如 MiniMax 约 300 字)时写明「Will generate in 3 parts」,不再静默截断。",
    "点 Generate:按句号 / 换行切成几段依次生成，节点上显示「Part 2 of 3」进度和每段状态；拼接时段与段之间自动留 0.2 秒停顿。",
    "生成完：系统用语音识别把音频转回文字，逐句和稿子比对。右侧 Lines 列表每句前打勾，顶部写「12 / 12 lines read · 0:45」。",
    "有句子没读到(相似度低于 80%):该句标红「Not read」,节点上出现黄色提示「1 line was skipped」,可点「Regenerate」只补这一句(只扣这一句的积分),或 Keep as is。",
    "补好的句子自动插回原位置，字幕时间轴同步更新。",
    "合成视频时，如果配音比视频长：Video Combiner 提示「Voiceover is 3.2s longer than the video」,给三个处理方式：延长最后一个镜头 / 配音加速到 1.07× / 剪掉超出的部分(会提醒剪掉的是哪句)。",
  ],
  edge: [
    "分段中某一段生成失败：只重试那一段，已成功的段不重扣积分；连续失败 2 次时停下，显示「Part 3 failed」+ Retry part 3。",
    "语音识别把粤语认成普通话导致误判：比对时按稿子语言选识别模型；仍不确定(60–80%)时标黄「Check this line」,不自动判定漏读。",
    "稿子里有数字 / 英文 / 品牌名(LUMEA、24 小时):比对前统一转成读法再比，避免误报。",
    "所有句子都没读到或音频为空：判定为生成失败，自动退回积分。",
    "问题尚未在 UAT 稳定复现，需开发确认是模型截断还是我们拼接时丢了最后一段。",
  ],
  refs: [
    {
      name: "ElevenLabs",
      how: "长文本用 Request stitching:分段请求时把前后文一起传，保证段与段衔接自然、不丢句；Studio 里每个段落可单独重新生成。",
      url: "https://elevenlabs.io/docs/developers/guides/cookbooks/text-to-speech/request-stitching",
      shot: "39-elevenlabs.png",
    },
    {
      name: "MiniMax",
      how: "超长文本走异步长文本接口(T2A Async),一次最多十万字，生成后返回整段音频和字幕时间轴。",
      url: "https://platform.minimax.io/docs/guides/speech-t2a-async",
      shot: "39-minimax.png",
    },
    {
      name: "Synthesia",
      how: "「Match to script」:视频时长不够时自动按稿子长度延长场景，不会让旁白被截断。",
      url: "https://www.synthesia.io/updates/match-to-script",
      shot: "39-synthesia.png",
    },
  ],
};

const LINES = [
  "冬天皮膚乾到起皮？",
  "試吓 LUMEA 新出嘅 Glow Serum。",
  "一滴就夠，好快吸收。",
  "唔黐笠笠，化妝前用都得。",
  "15% 維他命 C，提亮暗啞膚色。",
  "加埋玻尿酸，保濕廿四個鐘。",
  "我自己用咗兩個禮拜，",
  "朝早起身塊面明顯光咗。",
  "敏感肌都啱用，無香料無酒精。",
  "而家網店有聖誕禮盒，",
  "限時優惠，買一送一。",
  "快啲去 LUMEA 官網睇吓啦！",
];

function LineList({ mode, onRegen, regenDone }: { mode: "chunked" | "done" | "missing"; onRegen: () => void; regenDone?: boolean }) {
  const missing = mode === "missing" && !regenDone ? [11] : [];
  const partOf = (i: number) => (i < 4 ? 1 : i < 8 ? 2 : 3);
  return (
    <div className="max-h-[420px] overflow-hidden">
      {LINES.map((l, i) => {
        const miss = missing.includes(i);
        const pending = mode === "chunked" && partOf(i) === 3;
        const working = mode === "chunked" && partOf(i) === 2;
        return (
          <div key={i} className={`flex items-center gap-2.5 border-t border-[#E8E8E8] px-3 py-[7px] text-[13px] ${miss ? "bg-[#FDF3F0]" : ""}`}>
            <span className="w-5 shrink-0 text-right text-[11px] text-[#9E9E9E] tabular-nums">{i + 1}</span>
            <span className="w-4 shrink-0">
              {miss ? (
                <X size={14} className="text-[#EB502D]" />
              ) : pending ? (
                <span className="block size-3 rounded-full border border-[#D9D9D9]" />
              ) : working ? (
                <Loader2 size={13} className="animate-spin text-[#FF5E1A]" />
              ) : (
                <Check size={14} className="text-[#10A239]" />
              )}
            </span>
            <span className={`min-w-0 flex-1 truncate ${pending ? "text-[#9E9E9E]" : miss ? "font-medium text-[#C93D1C]" : "text-[#250B03]"}`}>{l}</span>
            {miss ? (
              <>
                <Tag tone="red">Not read</Tag>
                <button type="button" onClick={onRegen} className="inline-flex h-7 items-center gap-1 rounded-md bg-[#250B03] px-2.5 text-[11px] font-semibold text-white hover:bg-[#3a1a10]">
                  <RotateCw size={11} />
                  Regenerate
                </button>
              </>
            ) : mode === "chunked" ? (
              <span className="text-[11px] text-[#9E9E9E]">Part {partOf(i)}</span>
            ) : (
              <span className="text-[11px] text-[#9E9E9E] tabular-nums">{`0:${String(Math.round(i * 3.7)).padStart(2, "0")}`}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ScriptPanel({ over }: { over?: boolean }) {
  return (
    <PromptPanel
      x={110}
      y={290}
      w={430}
      prompt={
        <span className="block text-[13px] leading-[22px] text-[#250B03]">
          {LINES.slice(0, 8).join("")}
          <span className={over ? "text-[#9E9E9E]" : ""}>{LINES.slice(8).join("")}</span>
        </span>
      }
      footer={
        <>
          <Pill icon={<AudioLines size={13} className="text-[#FF5E1A]" />}>MiniMax 2.6 HD</Pill>
          <Pill icon={<span className="size-3.5 rounded" style={{ background: "#F5A142" }} />}>Kiki</Pill>
          <span className={`ml-auto text-[11px] tabular-nums ${over ? "text-[#C2410C]" : "text-[#9E9E9E]"}`}>
            Long script · <span className="font-semibold">generates in 3 parts</span>
          </span>
        </>
      }
    />
  );
}

function VoiceNodeBody({ mode, regenDone, onKeep }: { mode: "chunked" | "done" | "missing"; regenDone?: boolean; onKeep: () => void }) {
  if (mode === "chunked")
    return (
      <div className="p-3">
        <div className="flex items-center gap-2 text-[12px]">
          <Loader2 size={14} className="animate-spin text-[#FF5E1A]" />
          <span className="font-semibold text-[#250B03]">Generating part 2 of 3</span>
          <span className="ml-auto text-[#9E9E9E]">about 20s left</span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {[1, 0.55, 0].map((p, i) => (
            <div key={i}>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#F5F5F5]">
                <div className={`h-full rounded-full ${p === 1 ? "bg-[#10A239]" : "bg-[#FF5E1A]"}`} style={{ width: `${p * 100}%` }} />
              </div>
              <div className="mt-1 text-[11px] text-[#6F6C6C]">
                Part {i + 1} · Lines {i * 4 + 1}–{i * 4 + 4}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  const missing = mode === "missing" && !regenDone;
  return (
    <div className="p-3">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-full bg-[#F5F5F5] text-[#250B03]">
          <Play size={12} className="ml-px" />
        </span>
        <Wave n={44} h={26} seed={4} color="#D9D9D9" className="flex-1" />
        <span className="text-[11px] text-[#6F6C6C] tabular-nums">{missing ? "0:39" : "0:45"}</span>
      </div>
      {missing ? (
        <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-[#FFF8E6] px-2.5 py-2 text-[12px] leading-[18px] text-[#7A4D00]">
          <AlertTriangle size={13} className="mt-0.5 shrink-0" />
          <span className="flex-1">
            1 line was skipped: <span className="font-semibold">Line 12</span>. Regenerate just that line, or keep the audio as is.
          </span>
          <button type="button" onClick={onKeep} className="shrink-0 font-semibold text-[#250B03] hover:underline">
            Keep as is
          </button>
        </div>
      ) : (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#0B7A2B]">
          <CircleCheck size={13} />
          All 12 lines read · checked against your script
        </div>
      )}
    </div>
  );
}

function Combiner() {
  return (
    <CanvasShell title="LUMEA Serum · Xmas Promo">
      <CanvasNode x={110} y={100} w={170} title="Video 1" icon={<Film size={13} />} meta="9:16 · 0:42">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[250px] w-full" />
      </CanvasNode>
      <CanvasNode x={110} y={420} w={300} title="Voice 1" icon={<AudioLines size={13} />} meta="0:45">
        <div className="p-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#F5F5F5] text-[#250B03]">
              <Play size={12} className="ml-px" />
            </span>
            <Wave n={36} h={24} seed={4} color="#D9D9D9" className="flex-1" />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#0B7A2B]">
            <CircleCheck size={13} />
            12 / 12 lines read
          </div>
        </div>
      </CanvasNode>
      <Curve from={[280, 240]} to={[470, 200]} hl />
      <Curve from={[410, 490]} to={[470, 200]} hl />

      <CanvasNode x={470} y={100} w={700} title="Video Combiner" icon={<Layers size={13} />} meta="9:16" selected>
        <div className="p-3">
          <div className="mb-1.5 flex justify-between pl-[64px] text-[10px] text-[#9E9E9E] tabular-nums">
            {["0:00", "0:10", "0:20", "0:30", "0:40", "0:45"].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 text-[11px] font-medium text-[#6F6C6C]">Video</span>
            <div className="relative h-11 flex-1">
              <div className="flex h-full overflow-hidden rounded-md" style={{ width: "93%" }}>
                {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4, MEDIA.serum1, MEDIA.serum2, MEDIA.serum3].map((s, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={s} alt="" className="h-full flex-1 object-cover" />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="w-14 shrink-0 text-[11px] font-medium text-[#6F6C6C]">Voice</span>
            <div className="relative h-11 flex-1 rounded-md bg-[#F7F7F7]">
              <div className="absolute inset-y-1 left-0 flex items-center overflow-hidden rounded-md border border-[#FFD3BF] bg-[#FFF1E8] px-1.5" style={{ width: "93%" }}>
                <Wave n={160} h={24} seed={4} color="#FF8A5B" />
              </div>
              <div className="absolute inset-y-1 right-0 flex items-center overflow-hidden rounded-md border border-[#F3C9BD] bg-[#FDECEA] px-1" style={{ width: "6.5%" }}>
                <Wave n={6} h={24} seed={9} color="#EB502D" />
              </div>
            </div>
          </div>
          <div className="mt-1 flex justify-end pr-1 text-[10px] font-medium text-[#C93D1C]">+3.2s · Line 12</div>
        </div>

        <div className="border-t border-[#E8E8E8] p-3">
          <div className="flex items-start gap-2 rounded-lg bg-[#FFF8E6] px-3 py-2.5 text-[12px] leading-[18px] text-[#7A4D00]">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>
              <span className="font-semibold">Voiceover is 3.2s longer than the video.</span> Line 12 「快啲去 LUMEA 官網睇吓啦！」 would be cut off. Pick how to fit it:
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { k: "extend", icon: <Film size={15} />, t: "Extend last shot", d: "Hold the last frame for 3.2s", rec: true },
              { k: "speed", icon: <Timer size={15} />, t: "Speed up voice", d: "1.07× · still sounds natural" },
              { k: "trim", icon: <Scissors size={15} />, t: "Trim voiceover", d: "Cuts Line 12 — not recommended" },
            ].map((o) => (
              <div key={o.k} className={`rounded-lg border px-3 py-2.5 ${o.rec ? "border-[#FF5E1A] bg-[#FFF6F0]" : "border-[#E8E8E8]"}`}>
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#250B03]">
                  <span className="text-[#6F6C6C]">{o.icon}</span>
                  {o.t}
                  
                </div>
                {o.rec ? <Tag tone="orange" className="mt-1.5">Recommended</Tag> : null}
                <div className={`mt-1 text-[12px] ${o.k === "trim" ? "text-[#C93D1C]" : "text-[#6F6C6C]"}`}>{o.d}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[12px] text-[#9E9E9E]">Final length 0:45</span>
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

export default function Screen({ state, setState }: ScreenProps) {
  const [regenDone, setRegenDone] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  useEffect(() => {
    setRegenDone(false);
    setRegenerating(false);
  }, [state]);

  if (state === "video-shorter") return <Combiner />;
  const mode = (state === "done" || state === "missing" ? state : "chunked") as "chunked" | "done" | "missing";
  const missing = mode === "missing" && !regenDone;

  return (
    <CanvasShell title="LUMEA Serum · Xmas Promo">
      <CanvasNode x={110} y={100} w={430} title="Voice 1" icon={<AudioLines size={13} />} meta="MiniMax Speech 2.6 HD · Kiki" selected>
        <VoiceNodeBody mode={mode} regenDone={regenDone} onKeep={() => setState("done")} />
      </CanvasNode>
      <ScriptPanel over={mode === "chunked"} />

      <div className={`absolute z-20 w-[560px] overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`} style={{ left: 610, top: 100 }}>
        <div className="flex items-center gap-2 px-3 py-2.5">
          <span className="text-[13px] font-semibold text-[#250B03]">Lines</span>
          {mode === "chunked" ? (
            <span className="text-[12px] text-[#6F6C6C]">4 / 12 done · Part 2 of 3</span>
          ) : missing ? (
            <span className="text-[12px] text-[#C93D1C]">11 / 12 lines read · 0:39</span>
          ) : (
            <span className="text-[12px] text-[#0B7A2B]">12 / 12 lines read · 0:45</span>
          )}
          <span className="ml-auto text-[11px] text-[#9E9E9E]">Checked by speech recognition</span>
        </div>
        <LineList
          mode={mode}
          regenDone={regenDone}
          onRegen={() => {
            setRegenerating(true);
            setTimeout(() => (setRegenerating(false), setRegenDone(true)), 900);
          }}
        />
        {missing ? (
          <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-3 py-2.5">
            <span className="text-[12px] text-[#6F6C6C]">Only the skipped line is regenerated</span>
            <span className="ml-auto inline-flex items-center gap-1 text-[12px] text-[#6F6C6C]">
              <Credits n="1" />
            </span>
          </div>
        ) : null}
      </div>

      {regenerating ? (
        <div className={`absolute top-4 left-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-2 rounded-xl bg-[#250B03] px-4 text-[13px] font-medium text-white ${SHADOW_FLOAT}`}>
          <Loader2 size={14} className="animate-spin" />
          Regenerating Line 12…
        </div>
      ) : regenDone ? (
        <div className={`absolute top-4 left-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-2 rounded-xl bg-[#0B7A2B] px-4 text-[13px] font-medium text-white ${SHADOW_FLOAT}`}>
          <Check size={14} />
          Line 12 added back · subtitles updated
        </div>
      ) : null}
    </CanvasShell>
  );
}
