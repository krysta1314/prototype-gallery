"use client";

/* v1.13 画布节点输入框。
   以 UAT 现有输入框为底:外框、参考格、prompt、积分、生成按钮都照线上(2026-12-15 Monica 定),
   只把「模型 · 模式 · 比例 · 清晰度 · 时长」那一颗按钮和它的 Model Settings 大弹层,按即梦拆成几颗独立按钮,各开各的小弹层。
   输入框固定在节点下方;弹层优先往下开,下面放不下才往上。 */

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight, ArrowUp, AudioLines, Check, FastForward, Film, FolderOpen, Loader2, Maximize2, Minimize2, MousePointerClick, Columns2, Paperclip, Scissors, SquarePlay, UsersRound, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { ModelCard } from "../../(v1.12.2)/feedback-fixes/screens/_model-card";
import { addable, byId, changeAssets, credits, perSecond, defaultModel, eff, fmtSecs, hasSound, labelled, limitOf, liveRefs, lyricsOf, maxChars, MODE, modelsOf, newDraft, normal, problem, ready, shotsOn, switchMode, switchModel, takesWeb, voicesOf, type Asset, type AssetKind, type AudioType, type Draft, type Kind, type Mode, type Model, type Slot } from "./data";
import { chipText, isSeg, settingsOf, valueOf, valueText, type Setting } from "./settings";
import { firstShots, ShotList } from "../../(v1.12)/video-gen-modes/app/components/ShotList";
import { VoiceModal, type Voice } from "../../(v1.5)/audio-generation/shared";
import { AddTile, Chip, DurationField, FLOAT, FOCUS, MenuRow, RangeField, Toggle, RatioGrid, ratioCols, RatioIcon, CreditIcon, RefTile, Seg, Thumb, Tip, WebForm, WebTile } from "./parts";

export const COMPOSER_W = 720;

const MODE_ICON: Record<Mode, ReactNode> = {
  omni: <SquarePlay size={15} />,
  frames: <Columns2 size={15} />,
  keyframes: <SlidersHorizontal size={15} />,
  edit: <Scissors size={15} />,
  extend: <FastForward size={15} />,
};
/* 类型菜单的文案照 UAT */
const AUDIO: Record<AudioType, { label: string; hint: string }> = {
  voice: { label: "Voiceover", hint: "Turn a script into natural-sounding voiceover with a preset or cloned voice." },
  music: { label: "Music", hint: "Background music or a full song with vocals. Models that sing ask you for the lyrics." },
  sfx: { label: "Sound Effects", hint: "Short sound effects from a description, from 0.5 to 30 seconds." },
};
/* 声音弹窗用产品现有的 Select or add a voice。声音名单按模型走,在 data.ts 的 VOICE_SETS */
const preset = (name: string, gender: Voice["gender"], style: string): Voice => ({ id: name, speakerId: name, name, gender, language: "English", style });
/* 空白配音节点的 4 个例子(标签照 UAT),点了填进输入框 */
const EXAMPLES: [string, string][] = [
  ["Product intro", "Meet the rose serum that does more with less. Two drops in the morning, and your skin feels soft all day."],
  ["Limited offer", "This weekend only, take 20% off your first bottle. Add it to your cart before Sunday night."],
  ["How-to", "Start with clean, dry skin. Press two drops between your palms, then pat gently from your cheeks outward."],
  ["Brand story", "We started in a small kitchen with one question. What if skincare could be simple again?"],
];
/* 各弹层的宽 */
const POP: Record<string, number> = { model: 440, size: 388, mode: 330, secs: 320, type: 280, more: 340, set: 260, seg: 320, variant: 220, mention: 240, add: 260, web: 326 };
/* 按内容算高度,用来决定往下还是往上开 */
function popH(id: string, m: Model, refs: number, s?: Setting, more = 0) {
  if (id === "model") return 428;
  if (id === "more") return Math.min(340, 12 + more * 44);
  if (s) return (s.hint ? 40 : 0) + (isSeg(s) ? 90 : s.type === "pick" ? 40 + Math.min(8, s.options.length) * 35 : 60);
  if (id === "size") return 24 + (m.ratios.length ? 34 + Math.ceil(m.ratios.length / ratioCols(m.ratios.length)) * 54 : 0) + (m.res.length ? 74 : 0);
  if (id === "mode") return 12 + m.modes.length * 50;
  if (id === "secs") return m.steps ? 88 : m.autoSecs ? 138 : 104;
  if (id === "mention") return Math.min(230, 12 + refs * 48);
  return { type: 236, variant: 84, add: 224, web: 164 }[id] ?? 200;
}

type Open = { id: string; left: number; top: number; bottom: number; up: boolean; slot?: Slot };

export default function Composer({
  kind,
  draft,
  setDraft: setRaw,
  canvasAssets,
  library,
  avatars,
  balance,
  busy,
  spaceBelow,
  initialOpen,
  onPick,
  onGenerate,
  onClose,
  onHeight,
}: {
  kind: Kind;
  draft: Draft;
  setDraft: (f: (d: Draft) => Draft) => void;
  canvasAssets: Asset[];
  library: Asset[];
  avatars: Asset[];
  balance: number;
  busy: boolean;
  /** 输入框下边到画布底部还剩多少 */
  spaceBelow: number;
  initialOpen?: string;
  onPick: (slot: Slot) => void;
  onGenerate: () => void;
  onClose: () => void;
  onHeight: (h: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [lib, setLib] = useState<"assets" | "avatars" | null>(null);
  const [voices, setVoices] = useState(false);
  const [big, setBig] = useState(false);
  const [notice, setNotice] = useState<string[] | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [poor, setPoor] = useState(false);
  const [caret, setCaret] = useState(0);
  const [pickIdx, setPickIdx] = useState(0);

  const setDraft = (f: (d: Draft) => Draft) => setRaw((d) => normal(f(d)));
  const m = eff(draft);
  const all = settingsOf(draft);
  const front = all.filter((s) => s.front);
  const more = all.filter((s) => !s.front);
  const setOf = (id?: string) => all.find((s) => `x:${s.key}` === id);
  const put1 = (s: Setting, v: string | number | boolean) =>
    setDraft((d) => {
      const next = { ...d, extra: { ...d.extra, [s.key]: v } };
      if (s.key !== "shots" || v !== "custom") return next;
      const shots = d.shots.length ? d.shots : firstShots(d.prompt);
      return { ...next, shots, secs: shots.reduce((t, x) => t + x.secs, 0) };
    });
  const byShots = shotsOn(draft);
  const lyrics = lyricsOf(draft);
  const voiceList = voicesOf(m).map(([n, g, st]) => preset(n, g, st));
  const video = kind === "video";
  const tags = useMemo(() => labelled(draft), [draft]);
  const cost = credits(draft);
  const err = problem(draft);
  const short = cost !== undefined && cost > balance;
  const can = ready(draft) && !busy;

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => onHeight(el.offsetHeight));
    ro.observe(el);
    onHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, [onHeight]);

  /* prompt 随内容长高:平时最多 5 行,展开后给足空间 */
  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(big ? 312 : 120, Math.max(big ? 240 : 52, el.scrollHeight))}px`;
  }, [draft.prompt, big]);

  const show = (id: string, el: HTMLElement, slot?: Slot) => {
    setLib(null);
    setPoor(false);
    if (open?.id === id && open.slot === slot) return setOpen(null);
    const r = root.current!;
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n && n !== r; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    const s = setOf(id);
    const w = POP[s ? (isSeg(s) ? "seg" : "set") : id];
    const h = popH(id, m, tags.length, s, more.length);
    const below = r.offsetHeight - (y + el.offsetHeight) + spaceBelow - 8;
    setPickIdx(0);
    setOpen({ id, slot, left: Math.max(0, Math.min(x, COMPOSER_W - w - 2)), top: y + el.offsetHeight + 6, bottom: r.offsetHeight - y + 6, up: below < h });
  };
  const showRef = useRef(show);
  useEffect(() => {
    showRef.current = show;
  });

  /* 评审页指定一打开就展开哪个弹层 */
  useEffect(() => {
    if (!initialOpen) return;
    const t = setTimeout(() => {
      if (initialOpen === "voice") return setVoices(true);
      const el = root.current?.querySelector<HTMLElement>(`[data-chip="${initialOpen}"]`);
      if (el) showRef.current(initialOpen.split("-")[0], el, (initialOpen.split("-")[1] as Slot) || undefined);
    }, 350);
    return () => clearTimeout(t);
  }, [initialOpen]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || voices) return;
      if (open) setOpen(null);
      else onClose();
    };
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (open && !t.closest("[data-pop]") && !t.closest("[data-chip]:not([data-chip=mention])")) setOpen(null);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", down, true);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", down, true);
    };
  }, [open, onClose, voices]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!info) return;
    const t = setTimeout(() => setInfo(null), 7000);
    return () => clearTimeout(t);
  }, [info]);

  /* ── 改设置 ── */
  const pickModel = (id: string) => {
    const { draft: next, changed } = switchModel(draft, id);
    setDraft(() => next);
    setNotice(changed.length ? changed : null);
    setOpen(null);
  };
  const put = (slot: Slot, list: Asset[]) => {
    if (!list.length) return;
    setDraft((d) => {
      if (slot === "refs") {
        const room = new Set(d.refs.map((r) => r.id));
        const next = [...d.refs];
        for (const a of list) {
          const full = next.filter((r) => r.kind === a.kind).length >= limitOf(eff(d), a.kind);
          if (!room.has(a.id) && !full) next.push(a);
        }
        return changeAssets(d, { refs: next });
      }
      if (slot === "middle") return changeAssets(d, { middle: [...d.middle, ...list] });
      return changeAssets(d, { [slot]: list[0] });
    });
  };
  const upload = (files: FileList | null) => {
    const slot = open?.slot ?? "refs";
    const ok = addable(draft, slot);
    const files_ = [...(files ?? [])].map((f): Asset => ({ id: `up-${f.name}-${f.lastModified}`, kind: f.type.split("/")[0] as AssetKind, name: f.name, url: URL.createObjectURL(f) }));
    const good = files_.filter((a) => ok.includes(a.kind));
    const left = slot === "refs" ? good.filter((a, i) => good.slice(0, i).filter((b) => b.kind === a.kind).length < limitOf(m, a.kind) - draft.refs.filter((r) => r.kind === a.kind).length) : good;
    setInfo(left.length < files_.length ? `Added ${left.length} of ${files_.length} files. ${m.name} takes ${limitText(m)}.` : null);
    put(slot, left);
    setOpen(null);
  };

  /* ── @ 引用 ── */
  const insertMention = (label: string) => {
    const before = draft.prompt.slice(0, caret).replace(/@\w*$/, "");
    const text = `${before}${before && !/\s$/.test(before) ? " " : ""}@${label} `;
    setDraft((d) => ({ ...d, prompt: text + d.prompt.slice(caret) }));
    setOpen(null);
    requestAnimationFrame(() => {
      ta.current?.focus();
      ta.current?.setSelectionRange(text.length, text.length);
      setCaret(text.length);
    });
  };
  const onType = (v: string, at: number) => {
    setCaret(at);
    setDraft((d) => ({ ...d, prompt: v }));
    const typed = /(^|\s)@$/.test(v.slice(0, at));
    const chip = root.current?.querySelector<HTMLElement>('[data-chip="mention"]');
    if (typed && chip && open?.id !== "mention") show("mention", chip);
    else if (!typed && open?.id === "mention") setOpen(null);
  };

  const submit = () => {
    if (!can) return;
    if (short) return setPoor(true);
    setOpen(null);
    onGenerate();
  };

  const hasRefs = m.refs.some((n) => n > 0);
  const placeholder = !video
    ? kind === "image"
      ? "Upload references, type a prompt, or @ a subject to describe the image you want"
      : draft.audioType === "voice"
        ? hasRefs
          ? "Upload references and type the script you want to turn into speech"
          : "Type the script you want to turn into speech"
        : draft.audioType === "music"
          ? draft.variant === "Song"
            ? "Describe the song, or paste your lyrics."
            : "Describe the mood, genre and instruments."
          : "Describe the sound, like footsteps on gravel."
    : {
        omni: "Use @ to reference uploads, such as placing the product in @Image1 into the scene of @Image2",
        frames: "Describe what happens between the two frames.",
        keyframes: "Describe how the video moves from frame to frame.",
        edit: "Describe what to change in the video.",
        extend: "Describe what happens next, or leave empty to continue the scene.",
      }[draft.mode];

  const chipOn = (id: string) => open?.id === id;
  const flash = (id: string) => !!notice?.includes(id);
  const noAdd = addable(draft, "refs").length === 0;

  return (
    <div ref={root} data-composer className={`relative rounded-[22px] p-3 ${FLOAT}`} style={{ width: COMPOSER_W }} onPointerDown={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <input ref={file} type="file" multiple={open?.slot === "refs" || open?.slot === "middle"} hidden accept={addable(draft, open?.slot ?? "refs").map((k) => `${k}/*`).join(",")} onChange={(e) => (upload(e.target.files), (e.target.value = ""))} />

      <div className="absolute top-3 right-3 z-10">
        <Tip text={big ? "Collapse" : "Expand"}>
          <button type="button" aria-label={big ? "Collapse" : "Expand"} onClick={() => setBig(!big)} className={`flex size-7 items-center justify-center rounded-lg text-[#8A8B9E] transition-colors duration-150 hover:bg-[#F2F3F5] hover:text-[#250B03] ${FOCUS}`}>
            {big ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </Tip>
      </div>

      {/* 第 1 排:参考 */}
      {hasRefs ? (
        <div className={`mb-2 flex flex-wrap items-center gap-2 pr-9 ${liveRefs(draft).length > 7 ? "thin-scroll max-h-[130px] overflow-y-auto pt-1.5" : ""}`}>
          {!video || draft.mode === "omni" ? (
            <>
              {tags.map(({ asset, label }) => (
                <RefTile key={asset.id} a={asset} label={label} badge={label.replace(/\D/g, "")} bad={isOver(draft, m, asset)} onRemove={() => setDraft((d) => changeAssets(d, { refs: d.refs.filter((r) => r.id !== asset.id) }))} />
              ))}
              {noAdd && draft.refs.length ? null : <AddTile id="add-refs" label={video ? "Reference" : undefined} open={chipOn("add")} onClick={(el) => show("add", el, "refs")} />}
              {video && takesWeb(draft) ? (
                <>
                  <span className="mx-1 h-8 w-px bg-[#ECECF1]" />
                  {draft.web ? <WebTile web={draft.web} onRemove={() => setDraft((d) => ({ ...d, web: undefined }))} /> : <AddTile id="web" label={"URL /\nDoc"} open={chipOn("web")} onClick={(el) => show("web", el)} />}
                </>
              ) : null}
            </>
          ) : draft.mode === "frames" ? (
            <>
              {slotTile("first", "First frame")}
              <Tip text="Swap frames">
                <button type="button" aria-label="Swap frames" disabled={!draft.first && !draft.last} onClick={() => setDraft((d) => ({ ...d, first: d.last, last: d.first }))} className={`flex size-7 items-center justify-center rounded-md text-[#6F6C6C] transition-colors duration-150 hover:bg-[#F5F5F5] hover:text-[#250B03] disabled:opacity-50 ${FOCUS}`}>
                  <ArrowLeftRight size={14} />
                </button>
              </Tip>
              {slotTile("last", "Last frame")}
            </>
          ) : draft.mode === "keyframes" ? (
            <>
              {slotTile("first", "First frame")}
              {draft.middle.map((a, k) => (
                <RefTile key={a.id} a={a} label={`Keyframe ${k + 2}`} badge={String(k + 2)} onRemove={() => setDraft((d) => ({ ...d, middle: d.middle.filter((r) => r.id !== a.id) }))} />
              ))}
              <AddTile id="add-middle" label={draft.middle.length ? undefined : "Keyframe"} open={open?.slot === "middle"} onClick={(el) => show("add", el, "middle")} />
              {slotTile("last", "Last frame")}
            </>
          ) : (
            <>
              {slotTile("source", draft.mode === "edit" ? "Video to edit" : "Video to extend")}
              {draft.mode === "edit" ? (
                <>
                  <span className="mx-0.5 h-6 w-px bg-[#E8E8E8]" />
                  {tags
                    .filter((t) => t.asset.id !== draft.source?.id)
                    .map(({ asset, label }) => (
                      <RefTile key={asset.id} a={asset} label={label} badge={label.replace(/\D/g, "")} onRemove={() => setDraft((d) => changeAssets(d, { refs: d.refs.filter((r) => r.id !== asset.id) }))} />
                    ))}
                  {noAdd ? null : <AddTile id="add-refs" label={tags.some((t) => t.asset.kind === "image") ? undefined : "Image"} open={open?.slot === "refs"} onClick={(el) => show("add", el, "refs")} />}
                </>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      {/* 第 2 排:prompt(@Image1 和正文同色,不做标记,2026-12-15 Monica) */}
      <div data-chip="mention" className={`relative ${hasRefs ? "" : "pr-9"}`}>
        {byShots ? (
          <div className="thin-scroll max-h-[230px] overflow-y-auto px-1 py-1">
            <ShotList shots={draft.shots} shotMax={m.secs![1]} onChange={(shots) => setRaw((d) => ({ ...d, shots, secs: shots.reduce((t, x) => t + x.secs, 0) }))} />
          </div>
        ) : null}
        <textarea
          hidden={byShots}
          ref={ta}
          aria-label="Prompt"
          value={draft.prompt}
          placeholder={placeholder}
          onChange={(e) => onType(e.target.value, e.target.selectionStart)}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={(e) => {
            if (open?.id === "mention" && tags.length) {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setPickIdx((i) => (i + (e.key === "ArrowDown" ? 1 : tags.length - 1)) % tags.length);
              } else if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                insertMention(tags[pickIdx].label);
              }
            } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
          className={`thin-scroll relative w-full resize-none bg-transparent px-2 py-1 text-[15px] leading-[24px] text-[#250B03] outline-none placeholder:text-[#8A8A8E] ${byShots ? "hidden" : "block"}`}
        />
      </div>

      {/* 音频:字数;空白配音给 4 个例子(照 UAT) */}
      {kind === "audio" ? (
        <>
          <div className={`mt-0.5 pr-11 text-right text-[12px] leading-4 tabular-nums ${draft.prompt.length > maxChars(draft) ? "text-[#C93D1C]" : "text-[#77788A]"}`}>
            {draft.prompt.length} / {maxChars(draft)}
          </div>
          {draft.audioType === "voice" && !draft.prompt ? (
            <div className="mt-1.5 flex gap-1.5 px-2">
              {EXAMPLES.map(([l, t]) => (
                <button key={l} type="button" onClick={() => setDraft((d) => ({ ...d, prompt: t }))} className={`h-7 rounded-lg border border-[#ECECF1] px-2 text-[12px] font-medium text-[#4A4B5C] transition-colors duration-150 hover:border-[#D5D5DE] ${FOCUS}`}>
                  {l}
                </button>
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      {/* 会唱的音乐模型:歌词单独一格 */}
      {lyrics ? (
        <label className="mt-1.5 block rounded-[10px] bg-[#F4F4F6] px-3 py-2">
          <span className="text-[12px] font-semibold text-[#6F6C6C]">Lyrics{lyrics === "optional" ? " (optional)" : ""}</span>
          <textarea aria-label="Lyrics" rows={3} value={draft.lyrics} onChange={(e) => setDraft((d) => ({ ...d, lyrics: e.target.value }))} placeholder="Write or paste the words to sing, one line at a time." className="thin-scroll mt-1 block w-full resize-none bg-transparent text-[14px] leading-[22px] text-[#250B03] outline-none placeholder:text-[#77788A]" />
        </label>
      ) : null}

      {/* 提示:违规 / 积分不够。换模型后改了哪项不写文字,只让那颗按钮亮一下(2026-12-15 Monica) */}
      {err || poor ? (
        <p role="status" className="mt-1.5 px-2 text-[12px] leading-[18px] text-[#C93D1C]">
          {err ?? (poor ? `This takes ${cost} credits and you have ${balance}. Add credits, or pick a shorter length or another model.` : null)}
          {!err && poor ? (
            <button type="button" className={`ml-1.5 font-semibold text-[#250B03] underline underline-offset-2 ${FOCUS}`}>
              Get credits
            </button>
          ) : null}
        </p>
      ) : null}

      {info && !err && !poor ? (
        <p role="status" className="mt-1.5 px-2 text-[12px] leading-[18px] text-[#6F6C6C]">
          {info}
        </p>
      ) : null}

      {/* 第 3 排:参数。重要的设置都单独一颗,只写当前值,不写标题(照即梦);一行放不下换第二行(2026-12-15 Monica) */}
      <div className="mt-3 flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-0.5 gap-y-1">
        {kind === "audio" ? <Chip id="type" aria={`Audio type: ${AUDIO[draft.audioType].label}`} icon={<AudioLines size={15} className="shrink-0" />} label={AUDIO[draft.audioType].label} open={chipOn("type")} onClick={(el) => show("type", el)} /> : null}
        <Chip id="model" aria={`Model: ${m.name}`} className="max-w-[260px]" icon={<ModelLogo m={m} />} label={m.name} open={chipOn("model")} onClick={(el) => show("model", el)} />
        {video ? (
          m.modes.length > 1 ? (
            <Chip id="mode" aria={`Mode: ${MODE[draft.mode].label}`} flash={flash("mode")} label={MODE[draft.mode].label} open={chipOn("mode")} onClick={(el) => show("mode", el)} />
          ) : (
            <Tip text={`The only mode ${m.name} has`}>
              <Chip id="mode" aria="Mode" caret={false} disabled flash={flash("mode")} label={MODE[draft.mode].label} />
            </Tip>
          )
        ) : null}
        {m.ratios.length || m.res.length ? (
          <Chip id="size" aria="Ratio and resolution" flash={flash("size")} icon={video || !m.ratios.length ? undefined : <RatioIcon r={draft.ratio} size={15} />} label={[m.ratios.length ? draft.ratio : "", m.res.length ? draft.res : ""].filter(Boolean).join(" · ")} open={chipOn("size")} onClick={(el) => show("size", el)} />
        ) : null}
        {m.secs && byShots ? (
          <Tip text="Adds up from your shots">
            <Chip id="secs" aria="Duration" caret={false} disabled label={fmtSecs(draft.secs)} />
          </Tip>
        ) : null}
        {m.secs && !byShots ? <Chip id="secs" aria="Duration" flash={flash("secs")} label={video && draft.mode === "extend" ? `+${fmtSecs(draft.secs)}`.replace("+Auto", "Auto") : fmtSecs(draft.secs)} open={chipOn("secs")} onClick={(el) => show("secs", el)} /> : null}
        {voiceList.length ? <Chip id="voice" aria={`Voice: ${draft.voice}`} className="max-w-[128px]" open={voices} label={draft.voice} onClick={() => (setOpen(null), setVoices(true))} /> : null}
        {m.variants ? <Chip id="variant" aria="Song or instrumental" label={draft.variant} open={chipOn("variant")} onClick={(el) => show("variant", el)} /> : null}
        {front.map((s) =>
          s.type === "switch" ? (
            <Tip key={s.key} text={s.hint ?? s.label}>
              <Chip id={`x:${s.key}`} aria={`${s.label}: ${valueText(draft, s)}`} caret={false} label={chipText(draft, s)} onClick={() => put1(s, !valueOf(draft, s))} />
            </Tip>
          ) : (
            <Chip key={s.key} id={`x:${s.key}`} aria={`${s.label}: ${valueText(draft, s)}`} label={chipText(draft, s)} open={chipOn(`x:${s.key}`)} onClick={(el) => show(`x:${s.key}`, el)} />
          ),
        )}
        {more.length ? <Chip id="more" aria="More settings" icon={<SlidersHorizontal size={15} />} label={moreText(draft, more)} open={chipOn("more")} onClick={(el) => show("more", el)} /> : null}
        {video && hasSound(draft) ? (
          <Tip text={!m.soundOff ? `${m.name} always adds sound` : draft.sound ? "Sound on" : "Sound off"}>
            <Chip id="sound" aria={draft.sound ? "Turn sound off" : "Turn sound on"} caret={false} disabled={!m.soundOff} icon={draft.sound ? <Volume2 size={16} className={m.soundOff ? "" : "opacity-50"} /> : <VolumeX size={16} />} onClick={() => setDraft((d) => ({ ...d, sound: !d.sound }))} />
          </Tip>
        ) : null}

        </div>
        <div className="flex shrink-0 items-center gap-2">
          {cost !== undefined ? (
            <span className="group/cost relative">
              <span className={`flex h-8 items-center gap-1.5 rounded-[10px] border px-2 text-[13px] font-semibold tabular-nums ${short ? "border-[#F0A795] bg-[#FFF4F1] text-[#C93D1C]" : "border-[#FFBD99] bg-[#FFFAF7] text-[#FF5E1A]"}`}>
                <CreditIcon size={16} />
                {cost}
              </span>
              {/* 悬停明细照 UAT:张数 × 单价 = 合计,和剩余积分 */}
              <span role="tooltip" className={`pointer-events-none absolute right-0 bottom-full z-[60] mb-2 flex items-center gap-2.5 rounded-full px-3.5 py-2 text-[13px] whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover/cost:opacity-100 ${FLOAT}`}>
                <span className="flex items-center gap-1.5 font-semibold text-[#250B03]">
                  <CreditIcon size={14} />1 × {cost} = {cost}
                </span>
                <span className="h-3.5 w-px bg-[#E4E4EA]" />
                <span className="text-[#77788A]">Credits left: {balance.toLocaleString("en-US")}</span>
              </span>
            </span>
          ) : null}
          <button type="button" aria-label={busy ? "Generating" : "Generate"} disabled={!can} onClick={submit} className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#FF5255,#FFA73C)] text-white transition ${can ? "hover:brightness-[1.04]" : `cursor-not-allowed ${busy ? "" : "opacity-50"}`} ${FOCUS} focus-visible:ring-offset-2`}>
            {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowUp size={18} strokeWidth={2.25} />}
          </button>
        </div>
      </div>

      {open ? (
        <div data-pop className={`absolute z-50 rounded-2xl ${FLOAT}`} style={{ left: open.left, width: lib ? 340 : POP[setOf(open.id) ? (isSeg(setOf(open.id)!) ? "seg" : "set") : open.id], ...(open.up ? { bottom: open.bottom } : { top: open.top }) }}>
          {open.id === "model" ? <ModelMenu kind={kind} draft={draft} onPick={pickModel} maxH={open.up ? 372 : Math.min(372, spaceBelow - 70)} up={open.up} /> : null}
          {open.id === "size" ? (
            <div className="space-y-3 p-3">
              {m.ratios.length ? (
                <Field label="Ratio">
                  <RatioGrid ratios={m.ratios} value={draft.ratio} onChange={(ratio) => setDraft((d) => ({ ...d, ratio }))} />
                </Field>
              ) : null}
              {m.res.length ? (
                <Field label={m.resLabel}>
                  <Seg label={m.resLabel} value={draft.res} onChange={(res) => setDraft((d) => ({ ...d, res }))} items={m.res.map((r) => ({ v: r, l: r }))} />
                </Field>
              ) : null}
            </div>
          ) : null}
          {open.id === "mode" ? (
            <div role="menu" className="p-1.5">
              {m.modes.map((x) => (
                <MenuRow key={x} icon={MODE_ICON[x]} label={MODE[x].label} hint={MODE[x].hint} on={x === draft.mode} onClick={() => (setDraft((d) => switchMode(d, x)), setOpen(null))} />
              ))}
            </div>
          ) : null}
          {open.id === "secs" ? (
            <div className="p-3">
              <Field label={video && draft.mode === "extend" ? "Extend by" : "Duration"}>
                <DurationField key={m.id} m={m} value={draft.secs} onChange={(secs) => setDraft((d) => ({ ...d, secs }))} />
              </Field>
            </div>
          ) : null}
          {open.id === "type" ? (
            <div role="menu" className="p-1.5">
              {(["voice", "music", "sfx"] as const).map((t) => (
                <MenuRow key={t} label={AUDIO[t].label} hint={AUDIO[t].hint} on={t === draft.audioType} onClick={() => (setDraft((d) => (t === d.audioType ? d : newDraft("audio", { prompt: d.prompt, refs: d.refs, model: defaultModel("audio", t).id }))), setOpen(null))} />
              ))}
            </div>
          ) : null}
          {setOf(open.id) ? <OneSetting s={setOf(open.id)!} draft={draft} onChange={(v, done) => (put1(setOf(open.id)!, v), done && setOpen(null))} /> : null}
          {open.id === "more" ? <MoreSettings list={more} draft={draft} onChange={put1} /> : null}
          {open.id === "web" ? <WebForm onAdd={(web) => (setDraft((d) => ({ ...d, web })), setOpen(null))} /> : null}
          {open.id === "variant" ? (
            <div role="menu" className="p-1.5">
              {m.variants?.map((x) => <MenuRow key={x} label={x} on={x === draft.variant} onClick={() => (setDraft((d) => ({ ...d, variant: x })), setOpen(null))} />)}
            </div>
          ) : null}
          {open.id === "mention" ? (
            <div role="menu" className="thin-scroll max-h-[230px] overflow-y-auto p-1.5">
              {tags.map(({ asset, label }, k) => (
                <button key={asset.id} type="button" role="menuitem" onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setPickIdx(k)} onClick={() => insertMention(label)} className={`flex w-full items-center gap-2.5 rounded-md p-1.5 text-left ${k === pickIdx ? "bg-[#F5F5F5]" : ""} ${FOCUS}`}>
                  <Thumb a={asset} className="size-9 shrink-0 rounded-md" />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-[#250B03]">{label}</span>
                    <span className="block truncate text-[12px] text-[#6F6C6C]">{asset.name}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          {open.id === "add" && !lib ? (
            <div role="menu" className="p-1.5">
              <MenuRow icon={<Paperclip size={16} />} label="Local Upload" hint={`Support ${addable(draft, open.slot ?? "refs").join(", ")}`} onClick={() => file.current?.click()} />
              <MenuRow icon={<FolderOpen size={16} />} label="Assets" hint="Reuse generated & uploaded file" onClick={() => setLib("assets")} />
              {addable(draft, open.slot ?? "refs").includes("image") && open.slot !== "source" ? <MenuRow icon={<UsersRound size={16} />} label="Avatar Library" hint="Use AI avatars or upload your own" onClick={() => setLib("avatars")} /> : null}
              <MenuRow icon={<MousePointerClick size={16} />} label="Select from canvas" hint="Pick a node on the canvas" onClick={() => (setOpen(null), onPick(open.slot ?? "refs"))} />
            </div>
          ) : null}
          {open.id === "add" && lib ? <Library title={lib === "avatars" ? "Avatar Library" : "Assets"} items={lib === "avatars" ? avatars : [...library, ...canvasAssets.filter((a) => !library.some((b) => b.url === a.url))]} slot={open.slot ?? "refs"} draft={draft} onAdd={(list) => (put(open.slot ?? "refs", list), setOpen(null), setLib(null))} /> : null}
        </div>
      ) : null}

      {/* 挂到 body:画布有缩放和裁切,弹窗要盖住整个窗口 */}
      {voices ? createPortal(<VoiceModal value={voiceList.find((v) => v.name === draft.voice) ?? null} presets={voiceList} filters voiceModel="minimax" allowClone={limitOf(m, "audio") > 0} onChange={(v) => (setDraft((d) => ({ ...d, voice: v.name })), setVoices(false))} onClose={() => setVoices(false)} />, document.body) : null}
    </div>
  );

  /* 首帧 / 尾帧 / 源视频的固定位置 */
  function slotTile(slot: "first" | "last" | "source", label: string) {
    const a = draft[slot];
    if (!a) return <AddTile id={`add-${slot}`} label={label} open={open?.slot === slot} onClick={(el) => show("add", el, slot)} />;
    return (
      /* 放好图后只留图本身,名字悬停才出现(2026-12-15 Monica:旁边的 First frame 去掉) */
      <RefTile a={a} label={label} badge={slot === "source" && a.secs ? `${a.secs}s` : undefined} onRemove={() => setDraft((d) => changeAssets(d, { [slot]: undefined }))} />
    );
  }
}

/** 收进去的那颗按钮也写出当前格式 */
const moreText = (d: Draft, list: Setting[]) => {
  const f = list.filter((s) => /^(format|rate|seedFormat|elFormat)$/.test(s.key)).map((s) => valueText(d, s));
  return f.length ? f.join(" · ").replace(/(kHz) \d+ kbps/, "$1").replace(/^(\w+) (\d)/, "$1 · $2") : "More";
};

/** 单个设置的小弹层:选项列表,或一条滑块 */
function OneSetting({ s, draft, onChange }: { s: Setting; draft: Draft; onChange: (v: string | number | boolean, done?: boolean) => void }) {
  const v = valueOf(draft, s);
  if (s.type === "range" || isSeg(s))
    return (
      <div className="p-3">
        <Field label={s.label}>
          {s.type === "range" ? <RangeField label={s.label} min={s.min} max={s.max} step={s.step} unit={s.unit} value={v as number} onChange={onChange} /> : s.type === "pick" ? <Seg label={s.label} value={v as string} onChange={(x) => onChange(x)} items={s.options.map(([o, l]) => ({ v: o, l }))} /> : null}
        </Field>
        {s.hint ? <p className="mt-2 text-[12px] leading-4 text-[#6F6C6C]">{s.hint}</p> : null}
      </div>
    );
  return s.type === "pick" ? (
    <div className="p-1.5">
      <p className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-[#6F6C6C]">{s.label}</p>
      <div role="menu" aria-label={s.label} className="thin-scroll max-h-[290px] overflow-y-auto">
        {s.options.map(([o, l]) => (
          <MenuRow key={o} label={l} on={o === v} onClick={() => onChange(o, true)} />
        ))}
      </div>
    </div>
  ) : null;
}

/** 少用的设置放一起:选项多的点进去选,再返回 */
function MoreSettings({ list, draft, onChange }: { list: Setting[]; draft: Draft; onChange: (s: Setting, v: string | number | boolean) => void }) {
  const [sub, setSub] = useState<string | null>(null);
  const cur = list.find((s) => s.key === sub);
  if (cur?.type === "pick")
    return (
      <div className="p-1.5">
        <button type="button" onClick={() => setSub(null)} className={`flex h-9 w-full items-center gap-1.5 rounded-[10px] px-2 text-[13px] font-semibold text-[#250B03] hover:bg-[#F7F7F9] ${FOCUS}`}>
          <ChevronLeft size={15} />
          {cur.label}
        </button>
        <div role="menu" className="thin-scroll max-h-[290px] overflow-y-auto">
          {cur.options.map(([o, l]) => (
            <MenuRow key={o} label={l} on={o === valueOf(draft, cur)} onClick={() => (onChange(cur, o), setSub(null))} />
          ))}
        </div>
      </div>
    );
  return (
    <div className="thin-scroll max-h-[340px] overflow-y-auto p-1.5">
      {list.map((s) =>
        s.type === "range" ? (
          <div key={s.key} className="flex h-11 items-center gap-3 px-2.5 text-[13px] font-medium text-[#250B03]">
            <span className="w-[76px] shrink-0">{s.label}</span>
            <div className="min-w-0 flex-1">
              <RangeField label={s.label} min={s.min} max={s.max} step={s.step} unit={s.unit} value={valueOf(draft, s) as number} onChange={(v) => onChange(s, v)} />
            </div>
          </div>
        ) : (
          <button key={s.key} type="button" role={s.type === "switch" ? "switch" : undefined} aria-checked={s.type === "switch" ? !!valueOf(draft, s) : undefined} onClick={() => (s.type === "switch" ? onChange(s, !valueOf(draft, s)) : setSub(s.key))} className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-[10px] px-2.5 py-1.5 text-left text-[13px] font-medium text-[#250B03] hover:bg-[#F7F7F9] ${FOCUS}`}>
            <span>
              {s.label}
              {s.hint ? <span className="block text-[12px] leading-4 font-normal text-[#6F6C6C]">{s.hint}</span> : null}
            </span>
            {s.type === "switch" ? (
              <Toggle on={!!valueOf(draft, s)} />
            ) : (
              <span className="flex shrink-0 items-center gap-1 text-[#6F6C6C]">
                {valueText(draft, s)}
                <ChevronRight size={14} />
              </span>
            )}
          </button>
        ),
      )}
    </div>
  );
}

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <div className="mb-2 text-[12px] font-semibold text-[#6F6C6C]">{label}</div>
    {children}
  </div>
);

export function ModelLogo({ m, size = 16 }: { m: Model; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={m.logo} alt="" className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

function limitText(m: Model) {
  const w = (n: number, s: string) => (n ? `${n} ${s}${n > 1 ? "s" : ""}` : "");
  const parts = [w(m.refs[0], "image"), w(m.refs[1], "video"), w(m.refs[2], "audio file")].filter(Boolean);
  return `Up to ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0]}`.replace(/^Up to/, "up to").replace(/^u/, "U");
}

function isOver(d: Draft, m: Model, a: Asset) {
  return d.refs.filter((r) => r.kind === a.kind).findIndex((r) => r.id === a.id) >= limitOf(m, a.kind);
}

/** 模型卡那行积分,和列表同一个数;不按时长计费的返回 undefined,用卡片原来的写法 */
const rateLine = (d: Draft) => {
  const r = perSecond(d);
  const n = credits(d);
  if (r === undefined) return byId(d.model).kind === "image" && n ? `${n} credits per image${eff(d).res.length ? ` at ${d.res}` : ""}` : undefined;
  return `${r} credits / s${d.res ? ` at ${d.res}` : ""}`;
};

/** 模型列表:能搜,按公司分组,右边是积分:视频和音效写每秒单价(照当前清晰度),图片、配音、音乐写一次多少;悬停出 v1.12.2 的模型卡 */
function ModelMenu({ kind, draft, onPick, maxH, up }: { kind: Kind; draft: Draft; onPick: (id: string) => void; maxH: number; up: boolean }) {
  const [q, setQ] = useState("");
  const [hover, setHover] = useState<Model | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const list = modelsOf(kind, kind === "audio" ? draft.audioType : undefined);
  const hit = list.filter((x) => `${x.name} ${x.company}`.toLowerCase().includes(q.trim().toLowerCase()));
  const groups: [string, Model[]][] = [];
  for (const x of hit) {
    const g = groups.find((y) => y[0] === x.company);
    if (g) g[1].push(x);
    else groups.push([x.company, [x]]);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  const current = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (current.current && box.current) box.current.scrollTop = Math.max(0, current.current.offsetTop - 80);
  }, []);
  /* 模型卡比列表高,贴着列表放会伸出画布顶部,量一下往回挪 */
  const card = useRef<HTMLDivElement>(null);
  const [flip, setFlip] = useState(false);
  useLayoutEffect(() => {
    const el = card.current;
    if (!el) return;
    el.style.translate = "";
    const r = el.getBoundingClientRect();
    const b = el.closest("[data-canvas]")!.getBoundingClientRect();
    const k = r.width / el.offsetWidth;
    /* 右边放不下就放到列表左边 */
    const list = el.parentElement!.getBoundingClientRect();
    setFlip(list.right + r.width + 16 * k > b.right);
    const dy = r.top < b.top + 8 ? b.top + 8 - r.top : r.bottom > b.bottom - 8 ? b.bottom - 8 - r.bottom : 0;
    el.style.translate = `0 ${dy / k}px`;
  }, [hover]);
  const enter = (x: Model) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHover(x), hover ? 60 : 350);
  };
  return (
    <div onMouseLeave={() => (clearTimeout(timer.current), setHover(null))}>
      <label className="mx-4 flex h-[41px] items-center gap-2.5 border-b border-[#ECECF1] text-[#6F6C6C]">
        <Search size={15} />
        <input autoFocus aria-label="Search models" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && hit[0] && onPick(hit[0].id)} placeholder="Search models" className="w-full bg-transparent text-[14px] text-[#250B03] outline-none placeholder:text-[#6F6C6C]" />
      </label>
      <div ref={box} role="menu" className="thin-scroll relative mr-0.5 overflow-y-auto overscroll-contain py-1.5 pr-0.5 pl-1" style={{ maxHeight: maxH }}>
        {groups.map(([c, ms]) => (
          <div key={c} className="mb-1 last:mb-0">
            <div className="px-3 pt-2 pb-1.5 text-[12px] font-medium text-[#6F6C6C]">{c}</div>
            {ms.map((x) => {
              const on = x.id === draft.model;
              const d = switchModel(draft, x.id).draft;
              const rate = perSecond(d);
              const n = rate ?? credits(d);
              return (
                <button key={x.id} ref={on ? current : undefined} type="button" role="menuitem" onMouseEnter={() => enter(x)} onClick={() => onPick(x.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-150 ${on ? "bg-[#F2F2F3]" : "hover:bg-[#F7F7F9]"} ${FOCUS}`}>
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] border ${on ? "border-transparent bg-[#E6E6E8]" : "border-[#ECECF1] bg-white"}`}>
                    <ModelLogo m={x} size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] leading-5 font-medium text-[#250B03]">{x.name}</span>
                    <span className="mt-0.5 block truncate text-[12px] leading-4 text-[#6F6C6C]">{x.desc}</span>
                  </span>
                  {on ? <Check size={17} className="shrink-0 text-[#250B03]" aria-label="Current model" /> : null}
                  {n !== undefined ? (
                    <span aria-label={rate === undefined ? `${n} credits` : `${n} credits per second`} className="flex min-w-12 shrink-0 items-center justify-end gap-1 text-[12px] text-[#6F6C6C] tabular-nums">
                      <CreditIcon size={11} />
                      {rate === undefined ? n : `${n} / s`}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
        {hit.length ? null : <p className="px-3 py-8 text-center text-[13px] text-[#6F6C6C]">No models match “{q}”.</p>}
      </div>
      {hover?.guide ? (
        <div ref={card} className={`pointer-events-none absolute w-[300px] ${flip ? "right-full mr-2" : "left-full ml-2"} ${up ? "bottom-0" : "top-0"}`}>
          <ModelCard m={hover.guide} credits={rateLine(switchModel(draft, hover.id).draft)} className="shadow-[0_4px_12px_rgb(37_11_3/0.08)]" />
        </div>
      ) : null}
    </div>
  );
}

function Library({ title, items, slot, draft, onAdd }: { title: string; items: Asset[]; slot: Slot; draft: Draft; onAdd: (a: Asset[]) => void }) {
  const ok = addable(draft, slot);
  const many = slot === "refs" || slot === "middle";
  const [sel, setSel] = useState<Asset[]>([]);
  const list = items.filter((a) => ok.includes(a.kind) && !draft.refs.some((r) => slot === "refs" && r.url === a.url));
  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between text-[13px] font-semibold text-[#250B03]">
        {title}
        {sel.length ? <span className="text-[12px] font-medium text-[#6F6C6C]">{sel.length} selected</span> : null}
      </div>
      <div className="thin-scroll grid max-h-[220px] grid-cols-4 gap-2 overflow-y-auto">
        {list.map((a) => {
          const on = sel.includes(a);
          return (
            <button key={a.id} type="button" aria-pressed={on} aria-label={a.name} onClick={() => (many ? setSel(on ? sel.filter((x) => x !== a) : [...sel, a]) : onAdd([a]))} className={`relative aspect-square overflow-hidden rounded-md ${FOCUS}`}>
              <Thumb a={a} className="size-full" />
              {a.kind === "video" ? <Film size={13} className="absolute right-1.5 bottom-1.5 text-white drop-shadow" /> : null}
              {on ? <span className="absolute inset-0 rounded-md ring-2 ring-[#FF5E1A] ring-inset" /> : null}
            </button>
          );
        })}
      </div>
      {list.length ? null : <p className="py-6 text-center text-[13px] text-[#6F6C6C]">Nothing here fits this slot yet.</p>}
      {many ? (
        <button type="button" disabled={!sel.length} onClick={() => onAdd(sel)} className={`mt-3 h-9 w-full rounded-md bg-[#250B03] text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#3A1A10] disabled:opacity-50 ${FOCUS}`}>
          Add{sel.length ? ` ${sel.length}` : ""}
        </button>
      ) : null}
    </div>
  );
}
