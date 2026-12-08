"use client";

/* 声音与配音模块(#13 #14 #15 #36 #37 #38 #39 #40)共用零件。
   - VoiceModal:照 UAT「SELECT OR ADD A VOICE」弹窗还原(大写标题 + 副标题、渐变 Clone voice、PRESET VOICE / MY VOICE 标签、
     右侧 Gender / Language / Style 筛选、声线卡片网格：彩色方块 + 描述 + 橙色大写名字 + 播放和波形)。
     画在 1280×800 画面里(absolute),不是 fixed。
   - 声线数据 + 语言别名搜索(#37:粵 / 粤 / 广东话 / 廣東話 / Cantonese / HK 都命中粤语)。
   - 画布上的 Voice / Music 节点、波形、分段控件。 */

import type { ReactNode } from "react";
import { AudioLines, Check, Pause, Play, Search, Wand2, X } from "lucide-react";
import { C, GRAD, SHADOW_FLOAT, Tag } from "../kit";

/* ---------- 声线数据 ---------- */

export type Lang = "Cantonese" | "English" | "Mandarin" | "Japanese";
export type VoiceItem = {
  id: string;
  name: string;
  gender: "Female" | "Male";
  lang: Lang;
  desc: string;
  color: string;
  style?: "Young KOL" | "Casual" | "Premium" | "Comedy" | "News" | "Narration" | "Character";
  isNew?: boolean;
  model?: string;
};

/* UAT 现有声线(英文 8 个 + 粤语 8 个，名字和描述照 UAT)+ 普通话 / 日语 + 新接入的香港粤语声线(#15) */
export const VOICES: VoiceItem[] = [
  { id: "jessica", name: "Jessica", gender: "Female", lang: "English", desc: "Playful, Bright, Warm", color: "#9B7BF4", style: "Casual" },
  { id: "siren", name: "Siren", gender: "Female", lang: "English", desc: "Natural realistic conversational voice", color: "#A78BFA", style: "Casual" },
  { id: "lauren", name: "Lauren", gender: "Female", lang: "English", desc: "Friendly, Comforting and Soft", color: "#34C77B", style: "Narration" },
  { id: "elise", name: "Elise", gender: "Female", lang: "English", desc: "Warm, Natural and Engaging", color: "#2DB67C", style: "Premium" },
  { id: "eryn", name: "Eryn", gender: "Female", lang: "English", desc: "Friendly, AI Assistant, Customer Service", color: "#22B07D", style: "Casual" },
  { id: "megan", name: "Megan", gender: "Female", lang: "English", desc: "Warm & Trusted Training", color: "#3CC48E", style: "Narration" },
  { id: "annie", name: "Annie K", gender: "Female", lang: "English", desc: "Grounded Narrator", color: "#2BB5A5", style: "Narration" },
  { id: "savvy", name: "Savvy", gender: "Female", lang: "English", desc: "Warm, Grounded & Natural", color: "#D46BE8", style: "Premium" },
  { id: "kiki", name: "Kiki", gender: "Female", lang: "Cantonese", desc: "Radio DJ", color: "#F59E42", style: "News" },
  { id: "cy", name: "CY", gender: "Male", lang: "Cantonese", desc: "Calm & Friendly", color: "#4C9BF0", style: "Casual" },
  { id: "grace", name: "Grace", gender: "Female", lang: "Cantonese", desc: "Mature, Warm", color: "#F0718A", style: "Premium" },
  { id: "henry", name: "Henry", gender: "Male", lang: "Cantonese", desc: "News Anchor", color: "#5B7CF0", style: "News" },
  { id: "rex", name: "Rex", gender: "Male", lang: "Cantonese", desc: "Sports Commentator", color: "#EF8A3C", style: "News" },
  { id: "albert", name: "Albert", gender: "Male", lang: "Cantonese", desc: "Elderly Man", color: "#8A9AAE", style: "Character" },
  { id: "timmy", name: "Timmy", gender: "Male", lang: "Cantonese", desc: "Young Boy", color: "#53B8E8", style: "Character" },
  { id: "bella", name: "Bella", gender: "Female", lang: "Cantonese", desc: "Little Girl", color: "#F28BC0", style: "Character" },
  { id: "xiaoyu", name: "Xiaoyu", gender: "Female", lang: "Mandarin", desc: "Lively, Youthful", color: "#F27C6B", style: "Young KOL" },
  { id: "chen", name: "Chen", gender: "Male", lang: "Mandarin", desc: "Steady, Trustworthy", color: "#6C8CF5", style: "Narration" },
  { id: "lin", name: "Lin", gender: "Female", lang: "Mandarin", desc: "Gentle Storyteller", color: "#E58BD6", style: "Narration" },
  { id: "haruka", name: "Haruka", gender: "Female", lang: "Japanese", desc: "Soft, Polite", color: "#7FC8A9", style: "Casual" },
];

/* #15 新接入的香港粤语声线(MiniMax / ElevenLabs),按风格打标签 */
export const NEW_HK_VOICES: VoiceItem[] = [
  { id: "yan", name: "Yan", gender: "Female", lang: "Cantonese", desc: "Upbeat beauty KOL, chatty", color: "#FF8A5B", style: "Young KOL", isNew: true, model: "MiniMax" },
  { id: "jason", name: "Jason", gender: "Male", lang: "Cantonese", desc: "Easygoing guy next door", color: "#4FA3F7", style: "Young KOL", isNew: true, model: "MiniMax" },
  { id: "mandy", name: "Mandy", gender: "Female", lang: "Cantonese", desc: "Natural, sharing tips with a friend", color: "#F2A541", style: "Casual", isNew: true, model: "ElevenLabs" },
  { id: "kelvin", name: "Kelvin", gender: "Male", lang: "Cantonese", desc: "Calm, polished brand voice", color: "#6B7FD7", style: "Premium", isNew: true, model: "ElevenLabs" },
  { id: "hailey", name: "Hailey", gender: "Female", lang: "Cantonese", desc: "Quick, witty, playful", color: "#E86FB0", style: "Comedy", isNew: true, model: "MiniMax" },
  { id: "sammy", name: "Sammy", gender: "Male", lang: "Cantonese", desc: "Light comedy, street talk", color: "#3DBE8B", style: "Comedy", isNew: true, model: "MiniMax" },
];

/* 语言的中英文别名(#37):搜索框输入任何一种写法都命中这个语言 */
export const LANG_ALIASES: Record<Lang, string[]> = {
  Cantonese: ["cantonese", "粵", "粤", "粵語", "粤语", "广东话", "廣東話", "廣府話", "hk", "hong kong", "yue"],
  Mandarin: ["mandarin", "普通话", "普通話", "国语", "國語", "中文", "putonghua"],
  English: ["english", "英文", "英语", "英語"],
  Japanese: ["japanese", "日语", "日語", "日本語"],
};

/** 搜索：名字 / 描述 / 风格包含关键词，或关键词命中语言别名 */
export function matchVoice(v: VoiceItem, q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  if (v.name.toLowerCase().includes(s) || v.desc.toLowerCase().includes(s) || (v.style ?? "").toLowerCase().includes(s)) return true;
  return LANG_ALIASES[v.lang].some((a) => a === s || (s.length >= 2 && a.startsWith(s)) || (/[^\x00-\x7F]/.test(s) && a.includes(s)));
}
/** 关键词命中的是哪个语言(用于结果提示「Matches Cantonese」) */
export function langOfQuery(q: string): Lang | null {
  const s = q.trim().toLowerCase();
  if (!s) return null;
  for (const l of Object.keys(LANG_ALIASES) as Lang[]) if (LANG_ALIASES[l].some((a) => a === s || (/[^\x00-\x7F]/.test(s) && a.includes(s)))) return l;
  return null;
}

/* ---------- 波形 ---------- */

const BARS = (n: number, seed = 1) => Array.from({ length: n }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.31 * seed + seed) * Math.cos(i * 0.47 + seed * 0.3)));

export function Wave({ n = 30, h = 18, color = "#D4D4D4", active, activeColor = C.accent, progress = 0, seed = 1, gap = 2, bar = 2, className = "" }: { n?: number; h?: number; color?: string; active?: boolean; activeColor?: string; progress?: number; seed?: number; gap?: number; bar?: number; className?: string }) {
  return (
    <span className={`flex min-w-0 items-center overflow-hidden ${className}`} style={{ height: h, gap }}>
      {BARS(n, seed).map((v, i) => (
        <span key={i} className="shrink-0 rounded-full" style={{ width: bar, height: Math.max(2, Math.round(v * h)), background: active || i / n < progress ? activeColor : color }} />
      ))}
    </span>
  );
}

/* ---------- 声线卡片(照 UAT) ---------- */

export function VoiceCard({
  v,
  selected,
  playing,
  onPlay,
  onPick,
  langTag,
  extra,
  cloned,
  meta,
}: {
  v: VoiceItem;
  selected?: boolean;
  playing?: boolean;
  onPlay?: () => void;
  onPick?: () => void;
  /** #37:卡片上直接显示语言标签 */
  langTag?: boolean;
  extra?: ReactNode;
  cloned?: boolean;
  /** 覆盖描述行 */
  meta?: ReactNode;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPick}
      className={`flex flex-col gap-2 rounded-xl border bg-white p-3 text-left transition ${selected ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:border-[#C9C9C9]"}`}
    >
      <div className="flex items-start gap-1.5">
        {cloned ? (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF1E8] text-[#FF5E1A]">
            <AudioLines size={15} />
          </span>
        ) : (
          <span className="size-7 shrink-0 rounded-lg" style={{ background: v.color }} />
        )}
        <span className="ml-auto flex flex-wrap justify-end gap-1">
          {v.isNew ? <Tag tone="orange">NEW</Tag> : null}
          {langTag ? <Tag tone={v.lang === "Cantonese" ? "orange" : "neutral"}>{v.lang}</Tag> : null}
          {selected ? <Check size={15} className="text-[#FF5E1A]" /> : null}
        </span>
      </div>
      <div className="min-h-[34px] text-[12px] leading-[17px] text-[#6F6C6C] line-clamp-2">{meta ?? `${v.gender} · ${v.desc}`}</div>
      <div className="truncate text-[14px] font-bold tracking-[0.06em] text-[#FF5E1A] uppercase" style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace' }}>
        {v.name}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={playing ? "Pause preview" : "Play preview"}
          onClick={(e) => {
            e.stopPropagation();
            onPlay?.();
          }}
          className={`flex size-6 shrink-0 items-center justify-center rounded-full ${playing ? `${GRAD} text-white` : "bg-[#F5F5F5] text-[#250B03]"}`}
        >
          {playing ? <Pause size={11} /> : <Play size={11} className="ml-px" />}
        </button>
        <Wave n={26} h={16} seed={v.name.length + v.desc.length / 7} active={playing} />
      </div>
      {extra}
    </div>
  );
}

/* ---------- 声音弹窗外框(照 UAT 还原) ---------- */

export function VoiceModal({
  tab,
  onTab,
  right,
  children,
  onClose,
  headerExtra,
  footer,
  width = 920,
  bodyH = 452,
  subtitle = "Pick a preset or clone your own voice.",
  onClone,
}: {
  tab: "preset" | "mine";
  onTab?: (t: "preset" | "mine") => void;
  /** 标签行右侧：筛选 / 搜索 */
  right?: ReactNode;
  children: ReactNode;
  onClose?: () => void;
  /** 标题区右侧(如当前工作区) */
  headerExtra?: ReactNode;
  footer?: ReactNode;
  width?: number;
  bodyH?: number;
  subtitle?: string;
  onClone?: () => void;
}) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
      <div className={`relative flex flex-col overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT}`} style={{ width }}>
        <div className="flex items-start gap-4 px-6 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <div className="text-[18px] leading-6 font-extrabold tracking-[0.06em] text-[#250B03] uppercase">Select or add a voice</div>
            <div className="mt-1 text-[13px] text-[#6F6C6C]">{subtitle}</div>
            <button type="button" onClick={onClone} className={`mt-3 inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-[14px] font-semibold text-white ${GRAD}`}>
              Clone voice <Wand2 size={14} />
            </button>
          </div>
          {headerExtra}
          <div className="flex items-end gap-[3px] self-start pt-1 pr-1" aria-hidden>
            {BARS(18, 2).map((h, i) => (
              <span key={i} className="w-[3px] rounded-full bg-[#ECECEC]" style={{ height: 6 + Math.round(h * 26) }} />
            ))}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 items-center justify-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5]">
            <X size={16} />
          </button>
        </div>
        <div className="flex h-11 items-end gap-6 border-b border-[#E8E8E8] px-6">
          {(["preset", "mine"] as const).map((t) => (
            <button key={t} type="button" onClick={() => onTab?.(t)} className={`relative h-full pt-2 text-[13px] font-bold tracking-[0.04em] uppercase ${tab === t ? "text-[#250B03]" : "text-[#9E9E9E] hover:text-[#6F6C6C]"}`}>
              {t === "preset" ? "Preset voice" : "My voice"}
              {tab === t ? <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#FF5E1A]" /> : null}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2 self-center">{right}</div>
        </div>
        <div className="overflow-y-auto px-6 py-4" style={{ height: bodyH }}>
          {children}
        </div>
        {footer ? <div className="flex items-center gap-2 border-t border-[#E8E8E8] px-6 py-3">{footer}</div> : null}
      </div>
    </div>
  );
}

/** 弹窗里的搜索框(真输入框) */
export function SearchBox({ value, onChange, placeholder = "Search voices or languages", width = 230, focused }: { value: string; onChange: (v: string) => void; placeholder?: string; width?: number; focused?: boolean }) {
  return (
    <label className={`flex h-8 items-center gap-1.5 rounded-md border bg-white px-2.5 ${focused || value ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`} style={{ width }}>
      <Search size={14} className="shrink-0 text-[#9E9E9E]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[12px] text-[#250B03] outline-none placeholder:text-[#9E9E9E]" />
      {value ? (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="text-[#9E9E9E] hover:text-[#250B03]">
          <X size={13} />
        </button>
      ) : null}
    </label>
  );
}

/* ---------- 分段控件 ---------- */

export function Seg<T extends string>({ value, options, onChange, size = "sm", className = "" }: { value: T; options: readonly { value: T; label: ReactNode }[]; onChange?: (v: T) => void; size?: "sm" | "md"; className?: string }) {
  return (
    <div className={`inline-flex rounded-md bg-[#F5F5F5] p-0.5 ${size === "sm" ? "h-8" : "h-9"} ${className}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange?.(o.value)}
          className={`flex items-center gap-1.5 rounded-[6px] px-3 text-[12px] font-semibold whitespace-nowrap ${value === o.value ? `bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]` : "text-[#6F6C6C] hover:text-[#250B03]"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- 画布上的音频节点内容 ---------- */

export function AudioBody({ voice, duration, playing, seed = 3, footer, progress = 0, hideMeta }: { voice: string; duration: string; playing?: boolean; seed?: number; footer?: ReactNode; progress?: number; hideMeta?: boolean }) {
  return (
    <div className="p-3">
      <div className="flex items-center gap-2">
        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${playing ? `${GRAD} text-white` : "bg-[#F5F5F5] text-[#250B03]"}`}>
          {playing ? <Pause size={12} /> : <Play size={12} className="ml-px" />}
        </span>
        <Wave n={34} h={26} seed={seed} color="#D9D9D9" progress={progress} className="flex-1" />
      </div>
      {hideMeta ? null : (
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6F6C6C]">
          <span className="truncate font-medium text-[#250B03]">{voice}</span>
          <span className="ml-auto tabular-nums">{duration}</span>
        </div>
      )}
      {footer}
    </div>
  );
}

/** 画布节点间的曲线连线(实线) */
export function Curve({ from, to, hl }: { from: [number, number]; to: [number, number]; hl?: boolean }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = Math.max(40, (x2 - x1) / 2);
  return (
    <svg className="pointer-events-none absolute inset-0 z-[5]" width="1280" height="800">
      <path d={`M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`} fill="none" stroke={hl ? C.accent : "#BDBDBD"} strokeWidth={hl ? 2 : 1.5} />
      <circle cx={x1} cy={y1} r={3.5} fill="#fff" stroke={hl ? C.accent : "#BDBDBD"} strokeWidth={1.5} />
      <circle cx={x2} cy={y2} r={3.5} fill="#fff" stroke={hl ? C.accent : "#BDBDBD"} strokeWidth={1.5} />
    </svg>
  );
}

/** 小号字段标签 */
export const FieldLabel = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="mb-1.5 flex items-center text-[12px] font-semibold text-[#6F6C6C]">
    {children}
    {right ? <span className="ml-auto font-normal">{right}</span> : null}
  </div>
);
