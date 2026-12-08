"use client";

/* #37 声音选择：搜「粵」找不到粤语声线。
   改法(Monica 2026-12-07):选声音弹窗整体重做，照 ElevenLabs Text to Speech 的声音库 ——
   左栏筛选(Language 可搜索下拉 / Categories / Gender / Age / Reset all filters),
   右栏 Preset voices / My voices 分段 + 搜索 + 排序 + 一行一个声音的列表(头像点了试听、名字 - 描述、国旗 + 语言)。
   所有选声音的入口(Canvas Voice、Marketing Agent Audio Gen、数字人)都打开这个弹窗。 */

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownWideNarrow,
  AudioLines,
  BookOpen,
  Check,
  ChevronDown,
  Contact,
  Film,
  GraduationCap,
  Languages,
  Mars,
  Megaphone,
  MessageSquare,
  Mic,
  Newspaper,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Smile,
  Tv,
  Venus,
  Wand2,
  X,
} from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CanvasNode, CanvasShell, Composer, Media, MEDIA, Pill, SHADOW_FLOAT, UserMsg } from "../kit";
import { AudioBody, Curve, LANG_ALIASES, langOfQuery, matchVoice, NEW_HK_VOICES, Seg, VOICES, type Lang, type VoiceItem } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "library", label: "改后：照 ElevenLabs 重做的声音库弹窗（左栏筛选 + 右栏列表）", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "language", label: "改后：Language 下拉可以搜索，输入「Cant」直接定位 Cantonese", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "search", label: "改后：搜索框搜「Cantonese」列出全部粤语声线", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "filters", label: "改后：选了语言再叠加 Categories / Gender 筛选", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "mine", label: "改后：My voices · Clone a voice 是通栏长条 CTA（渐变描边，和标题栏 Clone voice 一致）", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "agent", label: "改后：Marketing Agent 的 Audio Gen 打开同一个弹窗", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "empty", label: "异常：搜不到结果", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
    { id: "palette", label: "开发说明：头像配色（16 套渐变，随机分配）", problem: "搜「粵」找不到粤语声线，要翻完整个列表看语言" },
  ],
  feature: [
    "选声音弹窗整体重做，照 ElevenLabs Text to Speech 的声音库：左栏是筛选，右栏是一行一个声音的列表（原来是 4 列卡片网格）。Canvas Voice 节点、Marketing Agent 的 Audio Gen → Voice、数字人选声音都打开这一个弹窗。",
    "左栏从上到下：Language（可搜索的下拉）、Categories（Conversational / Narration / Characters / Social Media / Advertisement / News / Entertainment / Educational，可多选）、Gender（Male / Female）、Age（Young / Middle aged / Old），最下面 Reset all filters（没有任何筛选时置灰）。各项筛选同时生效。",
    "Language 下拉：顶部是搜索框，每个语言前有国旗，不显示数量；本期只支持英文搜索（输入 Cant / Cantonese 定位到 Cantonese）；中文 / 繁体（粵、广东话）要等 v1.13 语言国际化之后才支持。选中后触发器显示「国旗 + 语言名 + ×」，点 × 清除语言。不做口音（Accent）筛选，后台声音字段里没有口音。",
    "右栏顶部：Preset voices / My voices 分段，右边是搜索框和排序按钮（Recommended / Newest / Name A–Z）。搜索匹配名字、描述、类别和英文语言名（本期不支持中文，v1.13 国际化后再加），搜「Cantonese」列出全部粤语声线，结果上方写「Matches Cantonese」。列表上方和各下拉里都不显示声音数量。搜索框是真输入框，可以直接试。",
    "列表每行：头像（点了试听，播放时头像变暂停键）、「名字 - 描述」、国旗 + 语言（如 🇭🇰 Cantonese），不显示口音，不显示类别；悬停整行变灰底并出现 Use 按钮。点整行 = 试听：这一行保持灰底、Use 按钮常显，底栏左侧出现播放器（照 ElevenLabs）：头像外圈是进度环、中间播放 / 暂停键，右边「名字 - 描述」和「0:03 / 0:07」；再点同一行或播放器暂停。行上不打勾——试听不等于选择。只有点行上的 Use，或底栏 Use voice（用正在试听的那个），才算选好：弹窗自动收起，Voice 节点改用所选声音（节点上不显示「声音名 · 语言」那行文字），Agent 的 Voice 标签换成声音名；之后点节点可重新打开弹窗换声音。Cancel 和右上角 × 直接收起，不改原来的声音。",
    "My voices：列表上方是通栏长条 CTA「+ Clone a voice · Turn a short recording into your own AI voice」（和列表同宽、高 48、圆角 12，内容左对齐、加号和下面头像左边对齐，白底 + 1.5px 品牌渐变 #FFA73C → #FF5255 描边，橙色加号，悬停底色 #FFF6F0；不是列表行；不写时长和积分）；下面是自己克隆的声音，同样能搜索。原来弹窗顶部的大号 Clone voice 按钮移到标题栏右侧，做成渐变描边按钮（白底、1.5px 品牌渐变 #FFA73C → #FF5255 描边、橙色图标，悬停底色 #FFF6F0），比普通次要按钮显眼，但不抢底部 Use voice。",
    "筛选和搜索条件在本次弹窗内保留，关闭弹窗后重置。",
    "头像：后台 ICON 有图就用图；没有图时从 16 套渐变色里随机取一套（见「开发说明：头像配色」画板）。渐变方向 135°（左上 → 右下）。0–7 是同色系深浅渐变，8–15 是两种颜色的混色渐变，两组一眼能分开。16 套色相均匀分布、深浅一致，避开品牌橙（#FF5E1A）和灰色，不和选中态、禁用态混淆。",
  ],
  edge: [
    "搜不到结果：列表位置显示「No voices match “xxx”」，下面是可直接点的语言（Cantonese · Mandarin · English · Japanese）和 Clear search / Reset all filters，不显示空白列表。",
    "搜索词和筛选同时生效、交集为空：同样显示空状态，提示先清筛选。",
    "Language 下拉里搜不到语言：显示「No languages found」。",
    "My voices 没有克隆声音：只显示 Clone a voice 那一行和一句说明，不显示搜索空状态。",
    "声线列表加载失败：列表位置显示错误 + Retry（同 #13），左栏筛选和搜索框置灰。",
    "试听同一时间只播一个，点另一个头像会停掉前一个；关闭弹窗停止播放。",
  ],
  refs: [
    {
      name: "ElevenLabs Text to Speech",
      how: "选声音的弹窗是左栏筛选（Language 可搜索下拉、Categories 标签、Gender、Age、Reset all filters）+ 右栏 Explore / My voices 分段、搜索、排序和一行一个声音的列表（头像、名字 - 描述、国旗 + 语言 + 口音）。我们的弹窗整体照这个结构重做。",
      url: "https://elevenlabs.io/app/speech-synthesis/text-to-speech",
      shot: "37-elevenlabs-tts-explore.png",
    },
    {
      name: "ElevenLabs Text to Speech · Language",
      how: "Language 下拉顶部有搜索框，每个语言前有国旗。我们照做；中文别名（粵 / 广东话）等 v1.13 语言国际化后再支持。",
      url: "https://elevenlabs.io/app/speech-synthesis/text-to-speech",
      shot: "37-elevenlabs-tts-language.png",
    },
    {
      name: "ElevenLabs Text to Speech · My voices",
      how: "My voices 第一行是特殊入口（Auto-select voice），下面是自己的声音。我们第一行放 Clone a voice。",
      url: "https://elevenlabs.io/app/speech-synthesis/text-to-speech",
      shot: "37-elevenlabs-tts-myvoices.png",
    },
    { name: "即梦", how: "配音的音色库按语言分组筛选（普通话 / 中文方言 / 英文等），选了语言只显示该语言的声线。", url: "https://jimeng.jianying.com/ai-tool/home", shot: "37-jimeng.png" },
  ],
};

/* ---------- 数据 ---------- */

type Category = "Conversational" | "Narration" | "Characters" | "Social Media" | "Advertisement" | "News" | "Entertainment" | "Educational";
type Age = "Young" | "Middle aged" | "Old";

const CATEGORIES: { id: Category; icon: ReactNode }[] = [
  { id: "Conversational", icon: <MessageSquare size={14} /> },
  { id: "Narration", icon: <BookOpen size={14} /> },
  { id: "Characters", icon: <Smile size={14} /> },
  { id: "Social Media", icon: <Contact size={14} /> },
  { id: "Advertisement", icon: <Megaphone size={14} /> },
  { id: "News", icon: <Newspaper size={14} /> },
  { id: "Entertainment", icon: <Tv size={14} /> },
  { id: "Educational", icon: <GraduationCap size={14} /> },
];
const STYLE_TO_CAT: Record<NonNullable<VoiceItem["style"]>, Category> = {
  "Young KOL": "Social Media",
  Casual: "Conversational",
  Premium: "Advertisement",
  News: "News",
  Narration: "Narration",
  Character: "Characters",
  Comedy: "Entertainment",
};
const LANG_META: Record<Lang, { flag: string }> = {
  Cantonese: { flag: "🇭🇰" },
  Mandarin: { flag: "🇨🇳" },
  English: { flag: "🇺🇸" },
  Japanese: { flag: "🇯🇵" },
};
const flagOf = (v: VoiceItem) => LANG_META[v.lang].flag;
const YOUNG = new Set(["jessica", "siren", "eryn", "kiki", "timmy", "bella", "xiaoyu", "haruka", "yan", "jason", "hailey", "sammy"]);
const ageOf = (v: VoiceItem): Age => (v.id === "albert" ? "Old" : YOUNG.has(v.id) ? "Young" : "Middle aged");
/* 讲解 / 培训类声音归到 Educational */
const CAT_OVERRIDE: Record<string, Category> = { megan: "Educational", chen: "Educational" };
const catOf = (v: VoiceItem): Category => CAT_OVERRIDE[v.id] ?? STYLE_TO_CAT[v.style ?? "Casual"];

const ALL: VoiceItem[] = [...VOICES, ...NEW_HK_VOICES];
const LANGS: Lang[] = ["Cantonese", "English", "Mandarin", "Japanese"];
const CLONED: VoiceItem[] = [
  { id: "host", name: "Host clone", gender: "Male", lang: "Cantonese", desc: "Cloned Dec 2", color: "#FF5E1A", style: "Casual" },
  { id: "monica", name: "Brand voice", gender: "Female", lang: "English", desc: "Cloned Nov 18", color: "#9B7BF4", style: "Premium" },
];

/** 本期只支持英文搜索；中文 / 繁体要等 v1.13 语言国际化之后 */
const isEn = (q: string) => /^[\x00-\x7F]*$/.test(q);
/** 搜索：名字 / 描述 / 风格 / 英文语言名，再匹配类别名 */
const match = (v: VoiceItem, q: string) => !isEn(q) ? false : matchVoice(v, q) || (q.trim().length >= 2 && catOf(v).toLowerCase().includes(q.trim().toLowerCase()));
/** Language 下拉里的搜索：语言名或别名 */
const langMatch = (l: Lang, q: string) => {
  const s = q.trim().toLowerCase();
  return !s || (isEn(s) && (l.toLowerCase().includes(s) || LANG_ALIASES[l].some((a) => isEn(a) && a.includes(s))));
};

/* ---------- 画面 ---------- */

type Filters = { lang: Lang | null; cats: Category[]; gender: VoiceItem["gender"] | null; age: Age | null };
const NO_FILTERS: Filters = { lang: null, cats: [], gender: null, age: null };

function initFor(state: string): { q: string; f: Filters; tab: "preset" | "mine"; playing: string | null; picked: string | null } {
  switch (state) {
    case "search":
      return { q: "Cantonese", f: NO_FILTERS, tab: "preset", playing: "kiki", picked: "kiki" };
    case "filters":
      return { q: "", f: { lang: "Cantonese", cats: ["Social Media", "Advertisement"], gender: "Female", age: null }, tab: "preset", playing: null, picked: "yan" };
    case "mine":
      return { q: "", f: NO_FILTERS, tab: "mine", playing: null, picked: "host" };
    case "agent":
      return { q: "", f: { ...NO_FILTERS, lang: "Cantonese" }, tab: "preset", playing: null, picked: "grace" };
    case "empty":
      return { q: "Thai", f: NO_FILTERS, tab: "preset", playing: null, picked: null };
    default:
      return { q: "", f: NO_FILTERS, tab: "preset", playing: null, picked: "kiki" };
  }
}

export default function Screen({ state }: ScreenProps) {
  // 切换演示状态时整个画面按新状态重新初始化
  if (state === "palette") return <PaletteBoard />;
  return <VoiceLibraryScreen key={state} state={state} />;
}

function VoiceLibraryScreen({ state }: { state: string }) {
  const init = initFor(state);
  const [q, setQ] = useState(init.q);
  const [f, setF] = useState<Filters>(init.f);
  const [tab, setTab] = useState(init.tab);
  const [playing, setPlaying] = useState(init.playing);
  const [picked, setPicked] = useState(init.picked);
  const [langOpen, setLangOpen] = useState(state === "language");
  const [langQ, setLangQ] = useState(state === "language" ? "Cant" : "");
  const [sortOpen, setSortOpen] = useState(false);
  const [sort, setSort] = useState("Recommended");
  // 弹窗开关 + 已确认使用的声音（点 Use / Use voice 才算选择，确认后弹窗收起）
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<string | null>(null);
  const applyVoice = (id: string) => (setApplied(id), setPlaying(null), setOpen(false));
  const close = () => (setPlaying(null), setOpen(false));

  const source = tab === "mine" ? CLONED : ALL;
  const shown = useMemo(() => {
    const list = source.filter(
      (v) => (!f.lang || v.lang === f.lang) && (f.cats.length === 0 || f.cats.includes(catOf(v))) && (!f.gender || v.gender === f.gender) && (!f.age || ageOf(v) === f.age) && match(v, q),
    );
    if (sort === "Name A–Z") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "Newest") return [...list].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return list;
  }, [source, f, q, sort]);
  const hasFilters = !!(f.lang || f.cats.length || f.gender || f.age);
  const hitLang = langOfQuery(q);
  const pickedVoice = [...ALL, ...CLONED].find((v) => v.id === picked);
  const appliedVoice = [...ALL, ...CLONED].find((v) => v.id === applied);

  const sidebar = (
    <aside className="mb-3 ml-3 flex w-[324px] shrink-0 flex-col rounded-xl bg-[#F7F7F7]">
      <div className="flex-1 space-y-5 overflow-y-auto px-4 pt-4 pb-4">
        <div>
          <SideLabel>Language</SideLabel>
          <LanguagePicker
            value={f.lang}
            open={langOpen}
            q={langQ}
            onQ={setLangQ}
            onToggle={() => setLangOpen((o) => !o)}
            onPick={(l) => (setF((x) => ({ ...x, lang: l })), setLangOpen(false), setLangQ(""))}
          />
        </div>
        <div>
          <SideLabel open>Categories</SideLabel>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                icon={c.icon}
                on={f.cats.includes(c.id)}
                onClick={() => setF((x) => ({ ...x, cats: x.cats.includes(c.id) ? x.cats.filter((y) => y !== c.id) : [...x.cats, c.id] }))}
              >
                {c.id}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <SideLabel open>Gender</SideLabel>
          <div className="flex flex-wrap gap-2">
            <Chip icon={<Mars size={14} />} on={f.gender === "Male"} onClick={() => setF((x) => ({ ...x, gender: x.gender === "Male" ? null : "Male" }))}>
              Male
            </Chip>
            <Chip icon={<Venus size={14} />} on={f.gender === "Female"} onClick={() => setF((x) => ({ ...x, gender: x.gender === "Female" ? null : "Female" }))}>
              Female
            </Chip>
          </div>
        </div>
        <div>
          <SideLabel open>Age</SideLabel>
          <div className="flex flex-wrap gap-2">
            {(["Young", "Middle aged", "Old"] as Age[]).map((a) => (
              <Chip key={a} on={f.age === a} onClick={() => setF((x) => ({ ...x, age: x.age === a ? null : a }))}>
                {a}
              </Chip>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-center pb-3">
        <Btn size="md" kind="ghost" disabled={!hasFilters} icon={<RotateCcw size={14} />} onClick={() => setF(NO_FILTERS)}>
          Reset all filters
        </Btn>
      </div>
    </aside>
  );

  const list =
    tab === "preset" && shown.length === 0 ? (
      <EmptyResult
        q={q}
        filtered={hasFilters}
        onLang={(l) => (setQ(""), setF({ ...NO_FILTERS, lang: l }))}
        onClear={() => setQ("")}
        onReset={() => (setQ(""), setF(NO_FILTERS))}
      />
    ) : (
      <div className="space-y-0.5">
        {tab === "mine" ? (
          <CloneCta />
        ) : null}
        {shown.map((v) => (
          <VoiceRow
            key={v.id}
            v={v}
            current={picked === v.id}
            playing={playing === v.id}
            onPreview={() => (setPicked(v.id), setPlaying((p) => (p === v.id ? null : v.id)))}
            onUse={() => applyVoice(v.id)}
          />
        ))}
      </div>
    );

  const modal = (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
      <div className={`relative flex h-[680px] w-[1100px] flex-col overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_FLOAT}`}>
        {/* 标题栏 */}
        <div className="flex h-[60px] shrink-0 items-center gap-3 px-5">
          <div className="text-[18px] leading-6 font-bold text-[#250B03]">Select a voice</div>
          {/* Clone voice：渐变描边 CTA（白底 + 1.5px 品牌渐变边 + 渐变图标），比次要按钮显眼、又不抢 Use voice */}
          <button
            type="button"
            onClick={() => setTab("mine")}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-md border-[1.5px] border-transparent px-3 text-[14px] font-semibold text-[#250B03] transition-[filter,background] [background:linear-gradient(#fff,#fff)_padding-box,linear-gradient(135deg,#FFA73C,#FF5255)_border-box] hover:[background:linear-gradient(#FFF6F0,#FFF6F0)_padding-box,linear-gradient(135deg,#FFA73C,#FF5255)_border-box] focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/12 focus-visible:outline-none"
          >
            <Wand2 size={15} className="text-[#FF5E1A]" />
            Clone voice
          </button>
          <button type="button" aria-label="Close" onClick={close} className="flex size-8 items-center justify-center rounded-full text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]">
            <X size={16} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          {sidebar}

          {/* 右栏 */}
          <section className="flex min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 px-5 pt-1">
              <Seg
                size="md"
                value={tab}
                onChange={(t) => setTab(t)}
                options={[
                  { value: "preset", label: "Preset voices" },
                  { value: "mine", label: "My voices" },
                ]}
              />
              <label
                className={`ml-auto flex h-9 w-[320px] items-center gap-2 rounded-md border bg-white px-3 transition-colors ${q ? "border-[#250B03]" : "border-[#E8E8E8] hover:border-[#C9C9C9]"}`}
              >
                <Search size={15} className="shrink-0 text-[#6F6C6C]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search voices, styles or languages…"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-[#250B03] outline-none placeholder:text-[#9E9E9E]"
                />
                {q ? (
                  <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="text-[#9E9E9E] hover:text-[#250B03]">
                    <X size={14} />
                  </button>
                ) : null}
              </label>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Sort"
                  onClick={() => setSortOpen((o) => !o)}
                  className={`flex size-9 items-center justify-center rounded-md border bg-white text-[#250B03] hover:bg-[#F5F5F5] ${sortOpen ? "border-[#C9C9C9]" : "border-[#E8E8E8]"}`}
                >
                  <ArrowDownWideNarrow size={16} />
                </button>
                {sortOpen ? (
                  <div className={`absolute top-10 right-0 z-50 w-[180px] rounded-xl border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
                    {["Recommended", "Newest", "Name A–Z"].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => (setSort(s), setSortOpen(false))}
                        className={`flex h-9 w-full items-center rounded-md px-2.5 text-left text-[14px] text-[#250B03] hover:bg-[#F5F5F5] ${s === sort ? "font-semibold" : "font-medium"}`}
                      >
                        <span className="flex-1">{s}</span>
                        {s === sort ? <Check size={15} className="text-[#FF5E1A]" /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {q && shown.length ? (
              <div className="flex h-10 shrink-0 items-end gap-1.5 px-5 pb-1.5 text-[12px] text-[#6F6C6C]">
                <span className="font-semibold text-[#250B03]">{hitLang ? `Matches ${hitLang}` : `Results for “${q}”`}</span>
              </div>
            ) : (
              <div className="h-3 shrink-0" />
            )}

            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 [mask-image:linear-gradient(to_bottom,black_calc(100%-32px),transparent)]">{list}</div>

            <div className="flex h-[64px] shrink-0 items-center gap-2 px-5 pb-1">
              {pickedVoice ? (
                <MiniPlayer v={pickedVoice} playing={playing === pickedVoice.id} onToggle={() => setPlaying((p) => (p === pickedVoice.id ? null : pickedVoice.id))} />
              ) : (
                <span className="text-[14px] text-[#6F6C6C]">Click a voice to preview it</span>
              )}
              <Btn size="md" kind="secondary" className="ml-auto" onClick={close}>
                Cancel
              </Btn>
              <Btn size="md" kind="dark" disabled={!pickedVoice} onClick={() => pickedVoice && applyVoice(pickedVoice.id)}>
                Use voice
              </Btn>
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  if (state === "agent")
    return (
      <div className="relative size-full">
        <AgentShell
          title="Cantonese voiceover script"
          activeIndex={3}
          composer={
            <Composer
              text="Read this in Cantonese: 新品精華今日開賣，質地輕盈，一抹就吸收。"
              left={
                <>
                  <Pill icon={<AudioLines size={13} />} active>
                    Audio Gen
                  </Pill>
                  <Pill icon={<Mic size={13} />} active={!!appliedVoice}>
                    {appliedVoice ? appliedVoice.name : "Voice"}
                  </Pill>
                </>
              }
            />
          }
        >
          <UserMsg>Make a 15s Cantonese voiceover for the LUMEA serum launch.</UserMsg>
          <AgentMsg>Sure — pick a Cantonese voice and I&apos;ll read the script below.</AgentMsg>
        </AgentShell>
        {open ? modal : null}
      </div>
    );

  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={150} y={170} w={250} title="Video 1" icon={<Film size={13} />} meta="9:16 · 8s">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[300px] w-full" />
      </CanvasNode>
      <Curve from={[400, 320]} to={[520, 300]} />
      <CanvasNode x={520} y={240} w={300} title="Voice 1" icon={<AudioLines size={13} />} meta="Seed Audio 1.0" selected>
        <AudioBody hideMeta voice={appliedVoice ? `${appliedVoice.name} · ${appliedVoice.lang}` : "No voice selected"} duration={appliedVoice ? `0:0${durOf(appliedVoice)}` : "—"} />
      </CanvasNode>
      {/* 弹窗收起后点 Voice 节点可重新打开 */}
      {!open ? <button type="button" aria-label="Change voice" onClick={() => setOpen(true)} className="absolute z-30 cursor-pointer" style={{ left: 520, top: 240, width: 300, height: 170 }} /> : null}
      {open ? modal : null}
    </CanvasShell>
  );
}

/* ---------- 零件 ---------- */

function SideLabel({ children, open }: { children: ReactNode; open?: boolean }) {
  return (
    <div className="mb-2 flex items-center text-[14px] leading-5 font-semibold text-[#250B03]">
      {children}
      {open !== undefined ? <ChevronDown size={16} className="ml-auto text-[#6F6C6C]" /> : null}
    </div>
  );
}

function Chip({ children, icon, on, onClick }: { children: ReactNode; icon?: ReactNode; on?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-[14px] whitespace-nowrap transition-colors ${
        on ? "border-[#250B03] bg-white font-semibold text-[#250B03]" : "border-[#E8E8E8] bg-white font-medium text-[#6F6C6C] hover:bg-[#F5F5F5] hover:text-[#250B03]"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function LanguagePicker({
  value,
  open,
  q,
  onQ,
  onToggle,
  onPick,
}: {
  value: Lang | null;
  open: boolean;
  q: string;
  onQ: (s: string) => void;
  onToggle: () => void;
  onPick: (l: Lang | null) => void;
}) {
  const opts = LANGS.filter((l) => langMatch(l, q));
  return (
    <div className="relative">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        className={`flex h-9 w-full cursor-pointer items-center gap-2 rounded-md border bg-white px-3 text-[14px] ${open ? "border-[#250B03]" : "border-[#E8E8E8] hover:border-[#C9C9C9]"}`}
      >
        {value ? <span className="text-[15px] leading-none">{LANG_META[value].flag}</span> : <Languages size={15} className="text-[#6F6C6C]" />}
        <span className={`flex-1 truncate ${value ? "font-medium text-[#250B03]" : "text-[#6F6C6C]"}`}>{value ?? "Select language"}</span>
        {value ? (
          <button
            type="button"
            aria-label="Clear language"
            onClick={(e) => {
              e.stopPropagation();
              onPick(null);
            }}
            className="text-[#9E9E9E] hover:text-[#250B03]"
          >
            <X size={14} />
          </button>
        ) : null}
        {value ? null : <ChevronDown size={16} className={`text-[#6F6C6C] transition-transform ${open ? "rotate-180" : ""}`} />}
      </div>
      {open ? (
        <div className={`absolute top-10 left-0 z-50 w-full rounded-xl border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
          <label className="mb-1 flex h-9 items-center gap-2 px-2.5">
            <Search size={14} className="text-[#6F6C6C]" />
            <input
              autoFocus
              value={q}
              onChange={(e) => onQ(e.target.value)}
              placeholder="Search languages"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-[#250B03] outline-none placeholder:text-[#9E9E9E]"
            />
          </label>
          {opts.length === 0 ? (
            <div className="px-2.5 py-3 text-[14px] text-[#6F6C6C]">No languages found</div>
          ) : (
            opts.map((l, i) => (
              <button
                key={l}
                type="button"
                onClick={() => onPick(l)}
                className={`flex h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-[14px] text-[#250B03] hover:bg-[#F5F5F5] ${l === value ? "font-semibold" : "font-medium"} ${q && i === 0 ? "bg-[#F5F5F5]" : ""}`}
              >
                <span className="text-[15px] leading-none">{LANG_META[l].flag}</span>
                <span className="flex-1">{l}</span>
                <span className="w-4">{l === value ? <Check size={15} className="text-[#FF5E1A]" /> : null}</span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

/* 头像配色：16 套渐变，随机分配(原型里用 Speaker ID 算一个固定下标，只为截图稳定) */
const AVATAR_PALETTE = [
  /* 0–7 单色深浅：同一色相从浅到中 */
  { name: "Violet", from: "#DDD6FE", to: "#8B5CF6" },
  { name: "Blue", from: "#BFDBFE", to: "#3B82F6" },
  { name: "Cyan", from: "#A5F3FC", to: "#06B6D4" },
  { name: "Green", from: "#BBF7D0", to: "#22C55E" },
  { name: "Lime", from: "#D9F99D", to: "#84CC16" },
  { name: "Yellow", from: "#FEF08A", to: "#EAB308" },
  { name: "Rose", from: "#FECDD3", to: "#F43F5E" },
  { name: "Fuchsia", from: "#F5D0FE", to: "#D946EF" },
  /* 8–15 双色混色：两个不同色相 */
  { name: "Lagoon", from: "#5EEAD4", to: "#3B82F6" },
  { name: "Twilight", from: "#A5B4FC", to: "#D946EF" },
  { name: "Meadow", from: "#FDE047", to: "#22C55E" },
  { name: "Peony", from: "#F9A8D4", to: "#6366F1" },
  { name: "Arctic", from: "#7DD3FC", to: "#8B5CF6" },
  { name: "Orchid", from: "#C4B5FD", to: "#EC4899" },
  { name: "Mojito", from: "#86EFAC", to: "#06B6D4" },
  { name: "Spring", from: "#D9F99D", to: "#38BDF8" },
] as const;
const paletteIndex = (speakerId: string) => [...speakerId].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_PALETTE.length;
const avatarBg = (i: number) => `linear-gradient(135deg, ${AVATAR_PALETTE[i].from} 0%, ${AVATAR_PALETTE[i].to} 100%)`;

function Avatar({ v, size = 36 }: { v: VoiceItem; size?: number }) {
  return <span className="block shrink-0 rounded-full" style={{ width: size, height: size, background: avatarBg(paletteIndex(v.id)) }} />;
}

/* 开发说明画板：枚举全部配色 + 分配规则 + 示例 */
function PaletteBoard() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#F5F5F5] p-8">
      <div className="w-full max-w-[1120px] rounded-2xl bg-white p-8 shadow-[0_1px_3px_rgb(0_0_0/0.06)]">
        <div className="text-[20px] font-semibold text-[#250B03]">头像配色 · Voice avatar palette</div>
        <div className="mt-1 text-[14px] text-[#6F6C6C]">
          后台 ICON 有图用图；没图时从下面 16 套里随机取一套。
        </div>
        <div className="mt-6 grid grid-cols-8 gap-x-4 gap-y-6">
          {AVATAR_PALETTE.map((p, i) => (
            <div key={p.name} className="flex flex-col items-center gap-2">
              <span className="block size-16 rounded-full" style={{ background: avatarBg(i) }} />
              <div className="text-[14px] font-semibold text-[#250B03]">
                {i} · {p.name}
              </div>
              <div className="font-mono text-[12px] leading-5 text-[#6F6C6C]">
                <div>from {p.from}</div>
                <div>to {p.to}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-xl bg-[#F5F5F5] px-4 py-3 font-mono text-[12px] leading-5 text-[#250B03]">
          background: linear-gradient(135deg, from 0%, to 100%); border-radius: 50%; 尺寸：列表 36px · 底部已选 24px
        </div>
      </div>
    </div>
  );
}

/* 底栏试听播放器(照 ElevenLabs):头像外圈是进度环 + 暂停键，右边「名字 - 描述」和「0:03 / 0:07」 */
const durOf = (v: VoiceItem) => 6 + (v.name.length % 4);
function MiniPlayer({ v, playing, onToggle }: { v: VoiceItem; playing: boolean; onToggle: () => void }) {
  const total = durOf(v);
  const now = playing ? 3 : 0;
  const r = 19;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <button type="button" aria-label={playing ? `Pause ${v.name}` : `Play ${v.name}`} onClick={onToggle} className="relative size-11 shrink-0">
        <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
          <circle cx="22" cy="22" r={r} fill="none" stroke="#E8E8E8" strokeWidth="2.5" />
          <circle cx="22" cy="22" r={r} fill="none" stroke="#250B03" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - now / total)} />
        </svg>
        <span className="absolute inset-[6px] overflow-hidden rounded-full">
          <Avatar v={v} size={32} />
        </span>
        <span className="absolute inset-[6px] flex items-center justify-center rounded-full bg-[#250B03]/45 text-white">
          {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" className="ml-px" />}
        </span>
      </button>
      <div className="min-w-0">
        <div className="max-w-[300px] truncate text-[14px] text-[#250B03]">
          <span className="font-semibold">{v.name}</span>
          <span className="font-medium"> - {v.desc}</span>
        </div>
        <div className="text-[12px] text-[#6F6C6C] tabular-nums">
          0:{String(now).padStart(2, "0")} / 0:{String(total).padStart(2, "0")}
        </div>
      </div>
    </div>
  );
}

/* My voices 顶部：Clone a voice 是通栏长条 CTA，不是列表行 */
function CloneCta() {
  return (
    <div className="mb-2 pt-1">
      <button
        type="button"
        className="flex h-12 w-full items-center justify-start gap-2 rounded-xl px-3 border-[1.5px] border-transparent text-[14px] font-semibold text-[#250B03] transition [background:linear-gradient(#fff,#fff)_padding-box,linear-gradient(135deg,#FFA73C,#FF5255)_border-box] hover:[background:linear-gradient(#FFF6F0,#FFF6F0)_padding-box,linear-gradient(135deg,#FFA73C,#FF5255)_border-box] focus-visible:ring-[3px] focus-visible:ring-[#FF5E1A]/20 focus-visible:outline-none"
      >
        <Plus size={16} strokeWidth={2.25} className="text-[#FF5E1A]" />
        Clone a voice
        <span className="font-medium text-[#6F6C6C]">· Turn a short recording into your own AI voice</span>
      </button>
    </div>
  );
}

/* 点整行 = 试听（行变灰底、底栏出现播放器）；只有点 Use / Use voice 才算选择，选完弹窗收起 */
function VoiceRow({ v, current, playing, onPreview, onUse }: { v: VoiceItem; current?: boolean; playing?: boolean; onPreview: () => void; onUse: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPreview}
      className={`group flex h-14 cursor-pointer items-center gap-3 rounded-xl px-3 transition-colors ${current ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"}`}
    >
      <span className="relative shrink-0">
        <Avatar v={v} />
        <span
          className={`absolute inset-0 flex items-center justify-center rounded-full bg-[#250B03]/45 text-white transition-opacity ${playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
        >
          {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-px" />}
        </span>
      </span>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="truncate text-[14px] text-[#250B03]">
          <span className="font-semibold">{v.name}</span>
          <span className="font-medium"> - {v.desc}</span>
        </span>
      </div>

      <div className="flex w-[150px] shrink-0 items-center gap-1.5 text-[14px]">
        <span className="text-[15px] leading-none">{flagOf(v)}</span>
        <span className="font-medium text-[#250B03]">{v.lang}</span>
      </div>

      <span className={`flex w-[56px] shrink-0 justify-end ${current ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} onClick={(e) => e.stopPropagation()}>
        <Btn size="sm" kind="secondary" onClick={onUse}>
          Use
        </Btn>
      </span>
    </div>
  );
}

function EmptyResult({ q, filtered, onLang, onClear, onReset }: { q: string; filtered: boolean; onLang: (l: Lang) => void; onClear: () => void; onReset: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center pb-6 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-[#F5F5F5] text-[#6F6C6C]">
        <SearchX size={20} />
      </span>
      <div className="mt-3 text-[16px] font-semibold text-[#250B03]">No voices match “{q}”</div>
      <div className="mt-1 text-[14px] text-[#6F6C6C]">{filtered ? "Try clearing filters, or browse by language:" : "Try a voice name or a style, or browse by language:"}</div>
      <div className="mt-4 flex gap-2">
        {LANGS.map((l) => (
          <Chip key={l} icon={<span className="text-[15px] leading-none">{LANG_META[l].flag}</span>} onClick={() => onLang(l)}>
            {l}
          </Chip>
        ))}
      </div>
      <div className="mt-2 flex gap-1">
        <Btn size="md" kind="ghost" onClick={onClear}>
          Clear search
        </Btn>
        {filtered ? (
          <Btn size="md" kind="ghost" onClick={onReset}>
            Reset all filters
          </Btn>
        ) : null}
      </div>
    </div>
  );
}
