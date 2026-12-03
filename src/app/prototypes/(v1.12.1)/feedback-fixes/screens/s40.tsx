"use client";

/* #40 免版权配乐库：做节日广告找不到能商用的背景音乐。
   改法:Canvas 左侧 Music 面板加「Royalty-free library」:按节日 / 情绪 / 场景筛选、可搜索、可试听，
   一键加到画布并接到 Video Combiner;每首写明可商用(投放广告、TikTok / IG / YouTube),不需署名。
   库里找不到时引导到「Generate with AI」生成。 */

import { useEffect, useState, type ReactNode } from "react";
import { Check, Film, Layers, Music, Pause, Play, Plus, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Credits, Media, MEDIA, Pill, SHADOW_FLOAT } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { Curve, Seg, Wave } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "library", label: "改后：Music 面板 · 免版权配乐库" },
    { id: "added", label: "改后：加到画布并接上 Video Combiner" },
    { id: "empty", label: "异常：搜不到 → 引导 AI 生成" },
    { id: "generate", label: "Generate with AI 生成配乐" },
  ],
  feature: [
    "Canvas 左侧工具栏点 Music → 打开 Music 面板，顶部两个标签：Royalty-free library(默认)/ Generate with AI。",
    "库里按 Holiday(Christmas / Lunar New Year / Valentine's / Black Friday)和 Mood · Scene(Upbeat / Chill / Luxury / Beauty / Unboxing)两组标签筛选，可搜索歌名 / 情绪 / 节日。",
    "每首显示：名字、情绪标签、BPM、时长、试听波形。点 ▶ 试听(同时只播一首);点 + Add 把音乐加到画布成为「Music」节点，并自动接到当前选中的 Video Combiner。",
    "面板顶部写明授权：「Royalty-free · cleared for commercial ads」,点开看明细：TikTok / Instagram / YouTube 和付费广告都能用，不需署名，用户导出后永久有效。",
    "Duration 下拉可筛 15s / 30s / 60s;加到画布时自动按视频长度裁剪并在结尾淡出。",
    "库里找不到想要的：空结果给「Generate with AI」入口，带上搜索词作为 prompt。",
  ],
  edge: [
    "试听加载失败：该行显示「Preview unavailable」,不影响 Add。",
    "音乐比视频短：Music 节点提示「Loop to fit 0:30?」,默认循环；比视频长默认裁剪 + 淡出。",
    "同一个 Video Combiner 已有音乐：Add 时询问 Replace / Add as second track。",
    "曲库授权到期下架的曲目：已用在旧项目里的不受影响，库里不再显示。",
    "UAT 是否已有音乐生成(Generate with AI)需开发确认；没有的话这一期先只上曲库。",
  ],
  refs: [
    {
      name: "CapCut",
      how: "编辑器 Audio → Music 有大量免版权曲库，按情绪 / 场景 / 节日分类，试听后点 + 加到时间线，标注商用范围。",
      url: "https://www.capcut.com/tools/add-music-to-video",
      shot: "40-capcut.png",
    },
    {
      name: "即梦(Dreamina)",
      how: "提供 AI 生成背景音乐：输入场景描述生成配乐，可直接用于视频。",
      url: "https://dreamina.capcut.com/zh-tw/tools/background-music-for-video",
    },
    {
      name: "ElevenLabs",
      how: "Eleven Music 按文字描述生成可商用配乐，可指定时长、风格。",
      url: "https://elevenlabs.io/music",
    },
  ],
};

const HOLIDAY = ["Christmas", "Lunar New Year", "Valentine's", "Black Friday"];
const MOODS = ["Upbeat", "Chill", "Luxury", "Beauty", "Unboxing"];

type Track = { id: string; name: string; tags: string; bpm: number; dur: string; color: string; seed: number };
const TRACKS: Track[] = [
  { id: "t1", name: "Snowy Window", tags: "Christmas · Warm · Piano", bpm: 92, dur: "0:30", color: "#E8604C", seed: 2 },
  { id: "t2", name: "Jingle Pop", tags: "Christmas · Upbeat · Pop", bpm: 124, dur: "0:45", color: "#2F8F5B", seed: 5 },
  { id: "t3", name: "Silver Bells Lo-fi", tags: "Christmas · Chill · Lo-fi", bpm: 78, dur: "1:00", color: "#5B6CF0", seed: 9 },
  { id: "t4", name: "Gift Wrap Groove", tags: "Christmas · Unboxing · Funk", bpm: 110, dur: "0:30", color: "#C98A2E", seed: 12 },
  { id: "t5", name: "Velvet Night", tags: "Christmas · Luxury · Strings", bpm: 84, dur: "0:30", color: "#7A3E5C", seed: 15 },
  { id: "t6", name: "Glow Up Morning", tags: "Christmas · Beauty · Acoustic", bpm: 100, dur: "0:15", color: "#E58FA8", seed: 18 },
];

function Chip({ on, children, onClick }: { on?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 rounded-full border px-2.5 text-[12px] font-medium whitespace-nowrap ${on ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#C2410C]" : "border-[#E8E8E8] bg-white text-[#250B03] hover:bg-[#F5F5F5]"}`}
    >
      {children}
    </button>
  );
}

function TrackRow({ t, playing, added, onPlay, onAdd }: { t: Track; playing: boolean; added: boolean; onPlay: () => void; onAdd: () => void }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-lg px-2 py-2 ${playing ? "bg-[#F7F7F7]" : "hover:bg-[#F7F7F7]"}`}>
      <button type="button" onClick={onPlay} className="relative flex size-10 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: t.color }} title={playing ? "Pause" : "Play"}>
        {playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-semibold text-[#250B03]">{t.name}</span>
        </div>
        <div className="truncate text-[11px] text-[#6F6C6C]">
          {t.tags} · {t.bpm} BPM
        </div>
        {playing ? <Wave n={42} h={14} seed={t.seed} color="#D9D9D9" progress={0.4} className="mt-1" /> : null}
      </div>
      <span className="text-[11px] text-[#6F6C6C] tabular-nums">{t.dur}</span>
      {added ? (
        <span className="inline-flex h-8 items-center gap-1 px-2 text-[12px] font-semibold text-[#10A239]">
          <Check size={13} />
          Added
        </span>
      ) : (
        <Btn size="sm" icon={<Plus size={13} />} onClick={onAdd}>
          Add
        </Btn>
      )}
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [tab, setTab] = useState<"library" | "ai">(state === "generate" ? "ai" : "library");
  const [q, setQ] = useState(state === "empty" ? "8-bit christmas chiptune" : "");
  const [holiday, setHoliday] = useState("Christmas");
  const [mood, setMood] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(state === "library" ? "t1" : null);
  const [dur, setDur] = useState("30");
  useEffect(() => {
    setTab(state === "generate" ? "ai" : "library");
    setQ(state === "empty" ? "8-bit christmas chiptune" : "");
    setHoliday("Christmas");
    setMood(null);
    setPlaying(state === "library" ? "t1" : null);
  }, [state]);

  const added = state === "added";
  const list = TRACKS.filter((t) => (!mood || t.tags.includes(mood)) && (!q || `${t.name} ${t.tags}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <CanvasShell title="LUMEA Serum · Xmas Promo">
      {/* 画布节点 */}
      <CanvasNode x={560} y={110} w={170} title="Video 1" icon={<Film size={13} />} meta="9:16 · 0:30">
        <Media src={MEDIA.snow} video ratio="9/16" rounded="rounded-none" className="max-h-[250px] w-full" />
      </CanvasNode>
      {added ? (
        <>
          <CanvasNode x={560} y={440} w={250} title="Music 1" icon={<Music size={13} />} meta="Royalty-free" selected>
            <div className="p-3">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg text-white" style={{ background: TRACKS[0].color }}>
                  <Play size={12} className="ml-px" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-semibold text-[#250B03]">Snowy Window</div>
                  <div className="text-[11px] text-[#6F6C6C]">Trimmed to 0:30 · fade out</div>
                </div>
              </div>
              <Wave n={44} h={18} seed={2} color="#D9D9D9" className="mt-2" />
            </div>
          </CanvasNode>
          <Curve from={[810, 520]} to={[880, 200]} hl />
        </>
      ) : null}
      <Curve from={[730, 230]} to={[880, 200]} />
      <CanvasNode x={880} y={110} w={300} title="Video Combiner" icon={<Layers size={13} />} meta="9:16 · 0:30">
        <div className="p-3">
          <div className="flex h-10 overflow-hidden rounded-md">
            {[MEDIA.puffer, MEDIA.poster, MEDIA.serum1, MEDIA.serum2].map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={s} alt="" className="h-full flex-1 object-cover" />
            ))}
          </div>
          <div className={`mt-1.5 flex h-7 items-center gap-1.5 rounded-md px-2 text-[11px] ${added ? "bg-[#FFF1E8] text-[#C2410C]" : "bg-[#F7F7F7] text-[#9E9E9E]"}`}>
            <Music size={12} />
            {added ? "Snowy Window · -12 dB under voice" : "No music yet"}
          </div>
          <Btn kind="primary" size="sm" className="mt-2.5 w-full">
            Combine video
          </Btn>
        </div>
      </CanvasNode>

      {/* Music 面板 */}
      <div className={`absolute top-[72px] bottom-[64px] left-[72px] z-30 flex w-[440px] flex-col rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`}>
        <div className="flex items-center gap-2 px-4 pt-3.5">
          <span className="text-[15px] font-semibold text-[#250B03]">Music</span>
          <button type="button" className="ml-auto flex size-7 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5]" title="Close">
            <X size={15} />
          </button>
        </div>
        <div className="px-4 pt-2.5">
          <Seg
            value={tab}
            onChange={(v) => setState(v === "ai" ? "generate" : "library")}
            className="w-full"
            options={[
              { value: "library", label: "Royalty-free library" },
              { value: "ai", label: <span className="inline-flex items-center gap-1"><Sparkles size={12} />Generate with AI</span> },
            ]}
          />
        </div>

        {tab === "library" ? (
          <>
            <div className="px-4 pt-3">
              <div className="flex items-center gap-2 rounded-lg bg-[#E9F7EE] px-3 py-2 text-[12px] text-[#0B7A2B]">
                <ShieldCheck size={14} className="shrink-0" />
                <span>
                  <span className="font-semibold">Royalty-free · cleared for commercial ads.</span> TikTok, Instagram, YouTube and paid ads. No credit needed.
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <div className={`flex h-8 flex-1 items-center gap-2 rounded-md border bg-white px-2.5 ${q ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}>
                  <Search size={14} className="text-[#9E9E9E]" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search mood, genre or holiday" className="min-w-0 flex-1 bg-transparent text-[13px] text-[#250B03] outline-none placeholder:text-[#9E9E9E]" />
                  {q ? (
                    <button type="button" onClick={() => setQ("")} className="text-[#9E9E9E]" title="Clear">
                      <X size={13} />
                    </button>
                  ) : null}
                </div>
                <div className="w-[110px]">
                  <DropdownSelect size="sm" label="Duration" value={dur} onChange={setDur} options={[{ value: "15", label: "15s" }, { value: "30", label: "30s" }, { value: "60", label: "60s" }, { value: "any", label: "Any length" }]} />
                </div>
              </div>
              <div className="mt-3 text-[11px] font-semibold tracking-[0.04em] text-[#9E9E9E] uppercase">Holiday</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {HOLIDAY.map((h) => (
                  <Chip key={h} on={holiday === h} onClick={() => setHoliday(h)}>
                    {h}
                  </Chip>
                ))}
              </div>
              <div className="mt-2.5 text-[11px] font-semibold tracking-[0.04em] text-[#9E9E9E] uppercase">Mood · Scene</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <Chip key={m} on={mood === m} onClick={() => setMood(mood === m ? null : m)}>
                    {m}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="mt-3 flex items-center px-4 text-[12px] text-[#6F6C6C]">
              {list.length} tracks · {holiday}
            </div>
            <div className="min-h-0 flex-1 overflow-hidden px-2 pt-1 pb-2">
              {list.length ? (
                list.map((t) => <TrackRow key={t.id} t={t} playing={playing === t.id} added={added && t.id === "t1"} onPlay={() => setPlaying(playing === t.id ? null : t.id)} onAdd={() => setState("added")} />)
              ) : (
                <div className="flex flex-col items-center px-6 pt-8 text-center">
                  <span className="flex size-10 items-center justify-center rounded-full bg-[#F5F5F5] text-[#6F6C6C]">
                    <Music size={18} />
                  </span>
                  <div className="mt-2.5 text-[14px] font-semibold text-[#250B03]">No tracks match “{q}”</div>
                  <div className="mt-1 text-[12px] text-[#6F6C6C]">Try a broader word like “Upbeat”, or make your own track with AI.</div>
                  <Btn kind="primary" size="md" className="mt-4" icon={<Sparkles size={14} />} onClick={() => setState("generate")}>
                    Generate “{q}”
                  </Btn>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-3 pb-4">
            <div className="text-[12px] font-semibold text-[#6F6C6C]">Describe the music</div>
            <div className="mt-1.5 min-h-[96px] rounded-lg border border-[#FF5E1A] p-3 text-[13px] leading-5 text-[#250B03] ring-[3px] ring-[#FF5E1A]/12">
              8-bit Christmas chiptune, playful and bouncy, jingle bells on top, for a 30-second skincare gift set ad. No vocals.
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["No vocals", "Loopable", "Ends with a button", "Builds up"].map((c, i) => (
                <Chip key={c} on={i === 0}>
                  {c}
                </Chip>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div>
                <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Length</div>
                <DropdownSelect size="sm" label="Length" value="30" onChange={() => {}} options={[{ value: "15", label: "15s" }, { value: "30", label: "30s · match Video 1" }, { value: "60", label: "60s" }]} />
              </div>
              <div>
                <div className="mb-1.5 text-[12px] font-semibold text-[#6F6C6C]">Model</div>
                <DropdownSelect size="sm" label="Model" value="eleven" onChange={() => {}} options={[{ value: "eleven", label: "Eleven Music" }, { value: "lyria", label: "Lyria 2" }]} />
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-[#F7F7F7] px-3 py-2.5 text-[12px] leading-[18px] text-[#6F6C6C]">
              Tracks you generate are yours to use in ads — same license as the library.
            </div>
            <div className="mt-auto flex items-center gap-2 pt-4">
              <Pill>2 versions</Pill>
              <Btn kind="primary" size="md" className="ml-auto">
                Generate · <Credits n="20" className="text-white" />
              </Btn>
            </div>
          </div>
        )}
      </div>

      {added ? (
        <div className={`absolute top-4 left-1/2 z-50 flex h-11 -translate-x-1/2 items-center gap-2 rounded-xl bg-[#250B03] pr-2 pl-4 text-[13px] font-medium text-white ${SHADOW_FLOAT}`}>
          <Check size={14} />
          Snowy Window added and connected to Video Combiner
          <button type="button" onClick={() => setState("library")} className="flex h-[30px] items-center rounded-md bg-white/15 px-3 font-semibold">
            Undo
          </button>
        </div>
      ) : null}
    </CanvasShell>
  );
}
