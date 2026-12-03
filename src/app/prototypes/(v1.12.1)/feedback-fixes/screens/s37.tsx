"use client";

/* #37 声音选择：搜「粵」找不到粤语声线。
   改法：所有选声音的入口(Canvas Voice、Marketing Agent Audio Gen、数字人)用同一个弹窗 —— 照 UAT 还原，
   加搜索框(能匹配 粵 / 粤 / 广东话 / 廣東話 / Cantonese / HK),Language 补全语种并显示数量，卡片直接显示语言标签。 */

import { useEffect, useMemo, useState } from "react";
import { AudioLines, Check, ChevronDown, Film, Mic, SearchX } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CanvasNode, CanvasShell, Composer, Media, MEDIA, Pill, SHADOW_FLOAT, UserMsg } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { AudioBody, Curve, langOfQuery, matchVoice, SearchBox, VoiceCard, VoiceModal, VOICES, type Lang } from "./_audio";

export const spec: ScreenSpec = {
  states: [
    { id: "search", label: "改后：搜「粵」列出全部粤语声线" },
    { id: "language", label: "改后：Language 下拉补全语种 + 数量" },
    { id: "agent", label: "改后：Marketing Agent 入口同一个弹窗" },
    { id: "empty", label: "异常：搜不到结果" },
  ],
  feature: [
    "所有选声音的入口(Canvas Voice 节点、Marketing Agent 的 Audio Gen → Voice、数字人选声音、正式环境旧版声音列表)统一打开同一个「Select or add a voice」弹窗，筛选和搜索规则一致。",
    "标签行右侧依次是搜索框、Gender、Language、Style。搜索框在 Preset Voice 和 My Voice 两个标签下都有。",
    "搜索同时匹配声线名字、描述、风格，以及语言的中英文别名：输入 粵 / 粤 / 粵語 / 广东话 / 廣東話 / Cantonese / HK 都列出全部粤语声线；结果上方显示「Matches Cantonese · 8 voices」。可以直接在画面的搜索框里输入试试。",
    "Language 下拉补全语种(Cantonese、Mandarin、English、Japanese…),每项右侧显示声线数量；选中后只显示该语言，再搜索时在该语言里搜。",
    "每张声线卡片右上角直接显示语言标签，粤语用橙色，不用点开就知道是哪种语言。",
    "清空搜索框(点 ×)恢复完整列表；筛选和搜索条件在本次弹窗内保留，关闭弹窗后重置。",
  ],
  edge: [
    "搜不到结果：显示「No voices match “xxx”」+ 可直接点的语言建议(如 Cantonese · Mandarin · English)和 Clear search，不显示空白网格。",
    "搜索词 + 筛选同时生效、交集为空时，同样显示空状态，并提示「Try clearing filters」。",
    "My Voice 标签下搜索只搜克隆声音的名字和语言；没有克隆声音时显示 Clone voice 入口，不显示搜索空状态。",
    "声线列表加载失败：网格位置显示错误 + Retry(同 #13),搜索框和筛选置灰。",
    "Adrian 当时用的入口未确认(UAT 没有带搜索框的声音列表),本方案不等确认，按所有入口统一处理。",
  ],
  refs: [
    { name: "即梦", how: "配音的音色库按语言分组筛选（普通话 / 中文方言 / 英文等），选了语言只显示该语言的声线，不用翻完整个列表。我们的 Language 筛选照此。", url: "https://jimeng.jianying.com/ai-tool/home", shot: "37-jimeng.png" },
    {
      name: "ElevenLabs Voice Library",
      how: "声音库顶部是搜索框 + Language 筛选，选了语言后才出现 Accent(口音)筛选；声音按训练语言归类，卡片上显示语言和口音。我们照它把搜索和 Language 放在同一行，并在卡片上显示语言标签。",
      url: "https://elevenlabs.io/docs/eleven-creative/voices/voice-library",
      shot: "37-elevenlabs-voice-library.png",
    },
    {
      name: "ElevenLabs 帮助中心",
      how: "「How do I select the language and accent?」：用 Language / Accent 筛选找到某语言的母语声音。对应我们 Language 下拉补全语种。",
      url: "https://help.elevenlabs.io/hc/en-us/articles/19581255545873-How-do-I-select-the-language-and-accent",
    },
    {
      name: "MiniMax Audio",
      how: "粤语单独有落地页和声音库(Cantonese Text to Speech),把粤语当独立语言列出，不混在中文里。我们 Language 里 Cantonese 和 Mandarin 分开列。",
      url: "https://www.minimax.io/audio/text-to-speech/cantonese",
      shot: "37-minimax-audio.png",
    },
  ],
};

const LANGS: Lang[] = ["Cantonese", "Mandarin", "English", "Japanese"];
const count = (l: Lang) => VOICES.filter((v) => v.lang === l).length;

export default function Screen({ state, setState }: ScreenProps) {
  const initQ = state === "search" ? "粵" : state === "empty" ? "Thai" : "";
  const initLang = state === "language" || state === "agent" ? "Cantonese" : "all";
  const [q, setQ] = useState(initQ);
  const [lang, setLang] = useState<string>(initLang);
  const [gender, setGender] = useState("all");
  const [style, setStyle] = useState("all");
  const [tab, setTab] = useState<"preset" | "mine">("preset");
  const [playing, setPlaying] = useState<string | null>(state === "search" ? "kiki" : null);
  const [picked, setPicked] = useState<string | null>(state === "agent" ? "grace" : null);
  useEffect(() => {
    setQ(initQ);
    setLang(initLang);
    setGender("all");
    setStyle("all");
    setTab("preset");
    setPlaying(state === "search" ? "kiki" : null);
    setPicked(state === "agent" ? "grace" : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const shown = useMemo(
    () => VOICES.filter((v) => (lang === "all" || v.lang === lang) && (gender === "all" || v.gender === gender) && (style === "all" || v.style === style) && matchVoice(v, q)),
    [q, lang, gender, style],
  );
  const hitLang = langOfQuery(q);

  const filters = (
    <>
      <SearchBox value={q} onChange={setQ} width={220} />
      <div className="w-[128px]">
        <DropdownSelect size="sm" label="Gender" value={gender} onChange={setGender} options={[{ value: "all", label: "All genders" }, { value: "Female", label: "Female" }, { value: "Male", label: "Male" }]} />
      </div>
      <div className="relative w-[150px]">
        {state === "language" ? (
          <LanguageMenuOpen value={lang} onPick={(v) => (setLang(v), setState("search"))} />
        ) : (
          <DropdownSelect
            size="sm"
            label="Language"
            value={lang}
            onChange={setLang}
            options={[{ value: "all", label: "All languages" }, ...LANGS.map((l) => ({ value: l, label: `${l} · ${count(l)}` }))]}
          />
        )}
      </div>
      <div className="w-[104px]">
        <DropdownSelect
          size="sm"
          label="Style"
          value={style}
          onChange={setStyle}
          options={[{ value: "all", label: "All styles" }, ...["Young KOL", "Casual", "Premium", "News", "Narration", "Character"].map((s) => ({ value: s, label: s }))]}
        />
      </div>
    </>
  );

  const body =
    tab === "mine" ? (
      <div className="grid grid-cols-4 gap-3">
        {[{ id: "ryan", name: "Host clone", gender: "Male" as const, lang: "Cantonese" as const, desc: "Cloned · Dec 2", color: "#FF5E1A" }]
          .filter((v) => matchVoice(v, q))
          .map((v) => <VoiceCard key={v.id} v={v} cloned langTag meta="Cloned · Dec 2" />)}
      </div>
    ) : shown.length === 0 ? (
      <EmptyResult q={q} filtered={lang !== "all" || gender !== "all" || style !== "all"} onLang={(l) => (setQ(""), setLang(l))} onClear={() => (setQ(""), setLang("all"), setGender("all"), setStyle("all"))} />
    ) : (
      <>
        {q ? (
          <div className="mb-3 flex items-center gap-2 text-[12px] text-[#6F6C6C]">
            <span className="font-semibold text-[#250B03]">{hitLang ? `Matches ${hitLang}` : `Results for “${q}”`}</span>
            <span>·</span>
            <span>
              {shown.length} voice{shown.length > 1 ? "s" : ""}
            </span>
            {hitLang === "Cantonese" ? <span className="ml-auto text-[#9E9E9E]">Also works: 粤 · 粵語 · 广东话 · 廣東話 · Cantonese · HK</span> : null}
          </div>
        ) : lang !== "all" ? (
          <div className="mb-3 text-[12px] text-[#6F6C6C]">
            <span className="font-semibold text-[#250B03]">{lang}</span> · {shown.length} voices
          </div>
        ) : null}
        <div className="grid grid-cols-4 gap-3">
          {shown.map((v) => (
            <VoiceCard key={v.id} v={v} langTag selected={picked === v.id} playing={playing === v.id} onPlay={() => setPlaying((p) => (p === v.id ? null : v.id))} onPick={() => setPicked(v.id)} />
          ))}
        </div>
      </>
    );

  const modal = (
    <VoiceModal
      tab={tab}
      onTab={setTab}
      right={filters}
      width={980}
      footer={
        <>
          <span className="text-[12px] text-[#6F6C6C]">{picked ? `Selected: ${VOICES.find((v) => v.id === picked)?.name} · ${VOICES.find((v) => v.id === picked)?.lang}` : "Click a card to select a voice"}</span>
          <Btn size="md" kind="secondary" className="ml-auto">
            Cancel
          </Btn>
          <Btn size="md" kind="dark" disabled={!picked}>
            Use voice
          </Btn>
        </>
      }
      bodyH={392}
    >
      {body}
    </VoiceModal>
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
                  <Pill icon={<Mic size={13} />}>Voice</Pill>
                </>
              }
            />
          }
        >
          <UserMsg>Make a 15s Cantonese voiceover for the LUMEA serum launch.</UserMsg>
          <AgentMsg>Sure — pick a Cantonese voice and I&apos;ll read the script below.</AgentMsg>
        </AgentShell>
        {modal}
      </div>
    );

  return (
    <CanvasShell title="LUMEA Serum · HK Launch">
      <CanvasNode x={150} y={170} w={250} title="Video 1" icon={<Film size={13} />} meta="9:16 · 8s">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" className="max-h-[300px] w-full" />
      </CanvasNode>
      <Curve from={[400, 320]} to={[520, 300]} />
      <CanvasNode x={520} y={240} w={300} title="Voice 1" icon={<AudioLines size={13} />} meta="Seed Audio 1.0" selected>
        <AudioBody voice="No voice selected" duration="—" />
      </CanvasNode>
      {modal}
    </CanvasShell>
  );
}

/* Language 下拉展开态(和 DropdownSelect 的菜单同款样式，画在画面里方便评审看) */
function LanguageMenuOpen({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  const opts = [{ v: "all", l: "All languages", n: VOICES.length }, ...LANGS.map((l) => ({ v: l, l, n: count(l) }))];
  return (
    <>
      <button type="button" className="flex h-8 w-full items-center gap-2 rounded-md border border-[#FF5E1A] bg-white px-3 text-left text-[12px] font-medium text-[#250B03] ring-[3px] ring-[#FF5E1A]/12">
        <span className="flex-1 truncate">{value === "all" ? "All languages" : `${value} · ${count(value as Lang)}`}</span>
        <ChevronDown size={16} className="rotate-180 text-[#6F6C6C]" />
      </button>
      <div className={`absolute top-9 left-0 z-50 flex w-[200px] flex-col gap-0.5 rounded-[12px] border border-[#E8E8E8] bg-white p-1 ${SHADOW_FLOAT}`}>
        {opts.map((o) => (
          <button key={o.v} type="button" onClick={() => onPick(o.v)} className={`flex h-8 items-center gap-2 rounded-md px-2.5 text-left text-[12px] ${o.v === value ? "font-semibold" : "font-medium hover:bg-[#F5F5F5]"}`}>
            <span className="flex-1">{o.l}</span>
            <span className="tabular-nums text-[#9E9E9E]">{o.n}</span>
            <span className="w-4">{o.v === value ? <Check size={14} className="text-[#FF5E1A]" /> : null}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function EmptyResult({ q, filtered, onLang, onClear }: { q: string; filtered: boolean; onLang: (l: Lang) => void; onClear: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-[#F5F5F5] text-[#9E9E9E]">
        <SearchX size={20} />
      </span>
      <div className="mt-3 text-[15px] font-semibold text-[#250B03]">No voices match “{q}”</div>
      <div className="mt-1 text-[13px] text-[#6F6C6C]">{filtered ? "Try clearing filters, or browse by language:" : "Try a voice name, a style, or browse by language:"}</div>
      <div className="mt-3 flex gap-2">
        {LANGS.map((l) => (
          <button key={l} type="button" onClick={() => onLang(l)} className="h-8 rounded-md border border-[#E8E8E8] px-3 text-[12px] font-medium text-[#250B03] hover:bg-[#F5F5F5]">
            {l} · {count(l)}
          </button>
        ))}
      </div>
      <Btn size="sm" kind="ghost" className="mt-2" onClick={onClear}>
        Clear search
      </Btn>
    </div>
  );
}
