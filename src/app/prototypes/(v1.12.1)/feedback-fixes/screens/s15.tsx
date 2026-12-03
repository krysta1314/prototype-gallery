"use client";

/* #15 粤语配音：声调不准、带普通话口音、声线偏老派、不能用自己的文案试听。
   改法：Voice 节点 / Audio 生成 / Agent 配音步骤可选 MiniMax / ElevenLabs,粤语文案默认推荐粤语最好的模型；
   自动带「全程地道香港廣東話」风格指令；数字单位按口语读法预处理并给用户确认；
   声音弹窗新增香港粤语声线(Young KOL / Casual / Premium / Comedy / News),粤语文案时粤语排最前，选中的声线可输入一句自己的文案试听。 */

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowRight, AudioLines, Check, ChevronDown, Film, Info, Languages, Pause, Play, Sparkles } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Credits, Media, MEDIA, Pill, PromptPanel, SHADOW_FLOAT, Tag } from "../kit";
import { AudioBody, Curve, NEW_HK_VOICES, VoiceCard, VoiceModal, VOICES, type VoiceItem } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "settings", label: "改后：粤语文案自动推荐模型 + 口语预处理" },
    { id: "model", label: "改后：音频模型可选 MiniMax / ElevenLabs" },
    { id: "voices", label: "改后：香港声线按风格筛选 + 自己文案试听" },
    { id: "too-long", label: "异常：试听文案超过 50 字" },
  ],
  feature: [
    "Canvas Voice 节点、Audio 生成页、Marketing Agent 的配音步骤都能选音频模型：MiniMax Speech 2.8 HD、ElevenLabs v3、Seed Audio 1.0。",
    "检测到文案是粤语时，模型默认选上线前盲听评分最高的一个(原型先放 MiniMax Speech 2.8 HD),菜单里该项写「Best for Cantonese」。",
    "语言为粤语时，自动加上「全程地道香港廣東話」风格指令，界面上显示「Native Hong Kong Cantonese · auto」,点 ⓘ 可看说明，用户不用自己写。",
    "数字、单位、百分比、电话号码、中英夹杂按粤语口语读法预处理，文案下方列出转换结果(如 1.5 毫米 → 一點五毫米、24 小時 → 廿四個鐘),可以逐条撤销。",
    "点 Voice 打开声音弹窗：文案是粤语时粤语声线排最前；顶部风格标签 All / Young KOL / Casual / Premium / Comedy / News；新接入的香港声线带 NEW 和来源模型。",
    "选中一个声线后，弹窗底部出现「Try with your own line」:默认填入文案第一句，可改(限 50 字),点 Try this line 免费试听，满意再 Use voice。",
    "Agent 生成带粤语对白的视频时，配音单独走音频模型(先配音 → 作为音频参考),不放进视频模型的 prompt(同 #13 的两步方案)。",
  ],
  edge: [
    "试听文案超过 50 字：计数变红，Try this line 置灰，提示缩短；不截断用户文字。",
    "试听次数：每个账号每天免费 20 次，用完后每次 1 积分，按钮上写明。",
    "所选模型不支持当前声线(如 ElevenLabs 声线配 Seed Audio):声线卡片置灰并写原因，切模型时提示声音已重置。",
    "预处理识别不了的写法(如混合单位)保留原文，不强行改写。",
    "语言识别不确定(粤普混写):不自动加粤语指令，模型保持当前选择，文案下方提示「Is this Cantonese?」让用户确认。",
    "上线前需 3–5 位香港同事盲听评分，定默认模型和默认声线；粤语声线不少于 10 个。",
  ],
  refs: [
    {
      name: "MiniMax Audio",
      how: "粤语有独立的 TTS 页面和声音库，按用途(广告、纪录片、有声书)分类，输入文案直接生成试听。我们把它作为粤语默认推荐模型，并照它做「用自己文案试听」。",
      url: "https://www.minimax.io/audio/text-to-speech/cantonese",
      shot: "15-minimax.png",
    },
    {
      name: "ElevenLabs Voice Library",
      how: "声音库按 Language → Accent 筛选，声音带用途 / 风格标签(Narrative、Social media、Advertisement 等),可试听。对应我们的风格标签和粤语优先排序。",
      url: "https://elevenlabs.io/docs/eleven-creative/voices/voice-library",
      shot: "15-elevenlabs.png",
    },
    {
      name: "即梦",
      how: "即梦的配音 / 数字人口播由剪映自研语音模型驱动，选音色时可先试听再用；作为「音色选择 + 试听」的国内参照(待主会话截图核对具体入口)。",
      url: "https://jimeng.jianying.com/", shot: "15-jimeng.png",
    },
  ],
};

const SCRIPT = "LUMEA 精華今日開賣！只需 1.5 毫米一滴，保濕 24 小時，快啲試吓啦！";
const STYLES = ["All", "Young KOL", "Casual", "Premium", "Comedy", "News"] as const;

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "voices" || state === "too-long") return <Voices state={state} setState={setState} />;
  return <Settings state={state} setState={setState} />;
}

/* ---------- Voice 节点设置 ---------- */

const MODELS = [
  { k: "minimax", label: "MiniMax Speech 2.8 HD", hint: "Most natural Cantonese · 40+ languages", tag: "Best for Cantonese", c: 8 },
  { k: "eleven", label: "ElevenLabs Eleven v3", hint: "Expressive voices · 70+ languages", c: 9 },
  { k: "seed", label: "Seed Audio 1.0", hint: "Multi-speaker voiceovers · 21 languages", c: 5 },
];

function Settings({ state, setState }: ScreenProps) {
  const [model, setModel] = useState("minimax");
  const [undone, setUndone] = useState<string[]>([]);
  const m = MODELS.find((x) => x.k === model)!;
  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={120} y={110} w={230} title="Video 1" icon={<Film size={13} />} meta="9:16 · 10s">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[220px] w-full" />
      </CanvasNode>
      <Curve from={[350, 220]} to={[470, 200]} />
      <CanvasNode x={470} y={120} w={340} title="Voice 1" icon={<AudioLines size={13} />} meta={m.label} selected>
        <AudioBody voice="Yan · Cantonese · Young KOL" duration="0:09" seed={5} />
      </CanvasNode>

      <PromptPanel
        x={330}
        y={290}
        w={640}
        prompt={<span className="text-[14px] leading-6">{SCRIPT}</span>}
        footer={
          <>
            <div className="relative">
              <button
                type="button"
                onClick={() => setState(state === "model" ? "settings" : "model")}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${state === "model" ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}
              >
                <AudioLines size={13} className="text-[#FF5E1A]" />
                {m.label}
                <ChevronDown size={13} className="text-[#6F6C6C]" />
              </button>
              {state === "model" ? (
                <div className={`absolute top-10 left-0 z-50 w-[380px] rounded-[12px] border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
                  <div className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-[#9E9E9E]">Voice models</div>
                  {MODELS.map((x) => (
                    <button
                      key={x.k}
                      type="button"
                      onClick={() => (setModel(x.k), setState("settings"))}
                      className={`flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left ${x.k === model ? "" : "hover:bg-[#F5F5F5]"}`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`flex items-center gap-1.5 text-[13px] ${x.k === model ? "font-semibold" : "font-medium"}`}>
                          {x.label}
                          {x.tag ? <Tag tone="orange">{x.tag}</Tag> : null}
                        </span>
                        <span className="block text-[12px] text-[#6F6C6C]">{x.hint}</span>
                      </span>
                      <Credits n={`${x.c}`} className="mt-0.5 text-[12px] text-[#6F6C6C]" />
                      <span className="w-4">{x.k === model ? <Check size={14} className="mt-0.5 text-[#FF5E1A]" /> : null}</span>
                    </button>
                  ))}
                  <div className="mx-2.5 mt-1 mb-1.5 border-t border-[#E8E8E8] pt-2 text-[11px] leading-4 text-[#9E9E9E]">Picked for Cantonese by blind tests with Hong Kong reviewers.</div>
                </div>
              ) : null}
            </div>
            <Pill icon={<span className="size-3.5 rounded" style={{ background: "#FF8A5B" }} />}>Yan</Pill>
            <Pill>Speed 1.0×</Pill>
            <Btn kind="primary" size="sm" className="ml-auto">
              Generate · {m.c} credits
            </Btn>
          </>
        }
      >
        <div className="mt-3 flex flex-col gap-2 border-t border-[#F0F0F0] pt-3">
          <div className="flex items-center gap-2 text-[12px]">
            <Languages size={14} className="text-[#6F6C6C]" />
            <span className="font-semibold">Cantonese</span>
            <span className="text-[#9E9E9E]">detected</span>
            <span className="ml-2 inline-flex h-6 items-center gap-1 rounded-md bg-[#FFF1E8] px-2 font-semibold text-[#C2410C]">
              <Sparkles size={12} /> Native Hong Kong Cantonese · auto
            </span>
            <span title="We add “全程地道香港廣東話” to every Cantonese voiceover so it never sounds Mandarin." className="text-[#9E9E9E]">
              <Info size={13} />
            </span>
          </div>
          <div className="rounded-lg bg-[#F7F7F7] px-3 py-2.5">
            <div className="mb-1.5 text-[12px] font-semibold text-[#250B03]">Read as spoken Cantonese</div>
            <div className="flex flex-wrap gap-2">
              {[
                ["1.5 毫米", "一點五毫米"],
                ["24 小時", "廿四個鐘"],
              ].map(([a, b]) => {
                const off = undone.includes(a);
                return (
                  <span key={a} className={`inline-flex h-7 items-center gap-1.5 rounded-md border bg-white px-2 text-[12px] ${off ? "border-[#E8E8E8] text-[#9E9E9E]" : "border-[#E8E8E8]"}`}>
                    <span className={off ? "" : "text-[#6F6C6C]"}>{a}</span>
                    {off ? null : (
                      <>
                        <ArrowRight size={12} className="text-[#9E9E9E]" />
                        <span className="font-semibold">{b}</span>
                      </>
                    )}
                    <button type="button" onClick={() => setUndone((u) => (off ? u.filter((x) => x !== a) : [...u, a]))} className="ml-1 font-semibold text-[#C2410C]">
                      {off ? "Redo" : "Undo"}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </PromptPanel>
    </CanvasShell>
  );
}

/* ---------- 声音弹窗：香港声线 + 自己文案试听 ---------- */

function Voices({ state }: ScreenProps) {
  const [style, setStyle] = useState<(typeof STYLES)[number]>("All");
  const [picked, setPicked] = useState("yan");
  const [line, setLine] = useState("");
  const [trying, setTrying] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => {
    setLine(state === "too-long" ? "LUMEA 精華今日開賣！只需一點五毫米一滴，保濕廿四個鐘，早晚各用一次，連續用九日皮膚明顯更有光澤，快啲試吓啦！" : "快啲試吓啦，真係好好用！");
    setTrying(false);
  }, [state]);

  /* 粤语文案：粤语排最前(新声线在前)，其余语言在后 */
  const list = useMemo(() => {
    const all: VoiceItem[] = [...NEW_HK_VOICES, ...VOICES.filter((v) => v.lang === "Cantonese"), ...VOICES.filter((v) => v.lang !== "Cantonese")];
    return all.filter((v) => style === "All" || v.style === style);
  }, [style]);
  const len = [...line].length;
  const over = len > 50;
  const sel = list.find((v) => v.id === picked) ?? NEW_HK_VOICES[0];

  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={470} y={120} w={340} title="Voice 1" icon={<AudioLines size={13} />} meta="MiniMax Speech 2.8 HD" selected>
        <AudioBody voice="Yan · Cantonese" duration="—" />
      </CanvasNode>
      <VoiceModal
        tab="preset"
        width={960}
        bodyH={360}
        subtitle="Your script is in Cantonese, so Cantonese voices are shown first."
        right={<span className="text-[12px] text-[#6F6C6C]">Sorted for your script: Cantonese first</span>}
        footer={
          <div className="flex w-full items-center gap-3">
            <span className="size-8 shrink-0 rounded-lg" style={{ background: sel.color }} />
            <div className="w-[150px] shrink-0">
              <div className="text-[11px] text-[#6F6C6C]">Try with your own line</div>
              <div className="text-[13px] font-bold tracking-[0.06em] text-[#FF5E1A] uppercase">{sel.name}</div>
            </div>
            <div className={`flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border px-3 ${over ? "border-[#EB502D] ring-[3px] ring-[#EB502D]/12" : "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12"}`}>
              <input value={line} onChange={(e) => setLine(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
              <span className={`shrink-0 text-[12px] tabular-nums ${over ? "font-semibold text-[#C93D1C]" : "text-[#9E9E9E]"}`}>{len}/50</span>
            </div>
            <Btn
              size="lg"
              disabled={over}
              onClick={() => setTrying((t) => !t)}
              icon={trying ? <Pause size={14} /> : <Play size={14} />}
              className={trying ? "border-[#FF5E1A] text-[#C2410C]" : ""}
            >
              {trying ? "Playing…" : "Try this line · Free"}
            </Btn>
            <Btn size="lg" kind="dark">
              Use voice
            </Btn>
          </div>
        }
      >
        <div className="mb-3 flex items-center gap-1.5">
          {STYLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={`h-8 rounded-md border px-3 text-[12px] font-semibold ${style === s ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
            >
              {s === "All" ? "All styles" : s}
            </button>
          ))}
          {over ? (
            <span className="ml-auto flex items-center gap-1 text-[12px] text-[#C93D1C]">
              <AlertCircle size={13} /> Keep your test line under 50 characters
            </span>
          ) : (
            <span className="ml-auto text-[12px] text-[#9E9E9E]">20 free tries left today</span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-3">
          {list.map((v) => (
            <VoiceCard
              key={v.id}
              v={v}
              langTag
              selected={picked === v.id}
              playing={playing === v.id}
              onPlay={() => setPlaying((p) => (p === v.id ? null : v.id))}
              onPick={() => setPicked(v.id)}
              meta={
                <>
                  {v.gender} · {v.desc}
                  {v.style ? <span className="text-[#9E9E9E]"> · {v.style}</span> : null}
                  {v.model ? <span className="text-[#9E9E9E]"> · {v.model}</span> : null}
                </>
              }
            />
          ))}
        </div>
      </VoiceModal>
    </CanvasShell>
  );
}
