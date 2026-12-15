"use client";

/* #108 Motion Studio:挑一个动效风格 → 写要说的话 → 先看节拍方案 → 批准才扣积分 → 单个节拍可以重做 */

import { useEffect, useState } from "react";
import { AudioLines, Check, ChevronLeft, ChevronRight, Copy, Download, Film, ImagePlus, Palette, Pencil, Plus, RotateCcw, SquareArrowOutUpRight, Timer, X } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { IMG, VID } from "./media";
import { MOTION, MOTION_BY, MOTION_CATS, MOTION_IDEAS } from "./data";
import { MotionById, MotionView } from "./motion-art";
import { useProgress, useStudio } from "./store";
import { Steps } from "./marketing";
import { Btn, CARD, Choice, Cr, Dialog, FOCUS, MakeBtn, Param, Pop, RatioIcon, Shimmer, Tabs, Tag, UploadBox } from "./ui";

const SAMPLE = "Introduce LUMEA Glow Serum in 15 seconds: one drop, 15% vitamin C, visible glow. End on the logo.";
const READ_CR = 6;
const REDO_CR = 8;
const SIZES_CR = 6;

const priceOf = (style: string | null, pro: boolean) => {
  const t = style && style !== "mine" ? MOTION_BY[style] : null;
  return t ? (pro ? t.pro : t.std) : pro ? 212 : 60;
};
const styleName = (id: string | null) => (id === "mine" ? "My style · poster burst" : id ? MOTION_BY[id]!.name : null);

export function Motion() {
  const { s } = useStudio();
  return (
    <div className="mx-auto max-w-[1360px] px-6 pt-10 pb-24">
      <h1 className="mb-7 text-center text-[32px] leading-10 font-bold tracking-[-0.02em] text-balance">Make ideas move with Motion Studio</h1>
      <Composer />
      {s.oJob === "making" || s.oJob === "done" ? <Result /> : <Ideas />}
      <Gallery />
      {s.oDetail ? <Detail /> : null}
      {s.oUpload ? <UploadStyle /> : null}
      {s.oJob === "plan" ? <Plan /> : null}
    </div>
  );
}

function Composer() {
  const { s, set, toast } = useStudio();
  const name = styleName(s.oStyle);
  const cr = priceOf(s.oStyle, s.oPro);
  const ready = s.oText.trim().length > 0;
  return (
    <section aria-label="Describe the motion" className={`${CARD} mx-auto max-w-[920px] rounded-2xl p-4`}>
      <div className="flex gap-4 max-sm:flex-col">
        <div className="w-[208px] shrink-0">
          <div className="relative">
            <button type="button" onClick={() => (s.oStyle ? set({ oDetail: s.oStyle === "mine" ? null : s.oStyle }) : document.getElementById("motion-styles")?.scrollIntoView({ behavior: "smooth" }))} aria-label={name ? `Reference style: ${name}` : "Choose a reference style"} className={`block w-full overflow-hidden rounded-lg ${FOCUS}`}>
              {s.oStyle ? (
                <MotionById id={s.oStyle === "mine" ? "burst" : s.oStyle} />
              ) : (
                <span className="flex aspect-video w-full flex-col items-center justify-center gap-1 bg-[#F5F5F5] text-[13px] font-medium text-[#6F6C6C] transition hover:bg-[#EFEFEF]">
                  <Plus size={20} />
                  Pick a style
                </span>
              )}
            </button>
            {s.oStyle ? (
              <button type="button" aria-label="Remove style" onClick={() => set({ oStyle: null })} className={`absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-md bg-white/95 text-[#250B03] ${FOCUS}`}>
                <X size={14} />
              </button>
            ) : null}
          </div>
          <span className="mt-1.5 block text-[12px] leading-4 text-[#6F6C6C]">Reference style</span>
          <span className="block truncate text-[13px] leading-[18px] font-semibold">{name ?? "Smart, we'll choose"}</span>
        </div>
        <div className="relative flex-1">
          <textarea
            value={s.oText}
            onChange={(e) => set({ oText: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Tab" && !s.oText && !e.shiftKey) {
                e.preventDefault();
                set({ oText: s.oStyle && s.oStyle !== "mine" ? MOTION_BY[s.oStyle]!.prompt : SAMPLE });
              }
            }}
            aria-label="Describe the motion"
            placeholder={s.oStyle && s.oStyle !== "mine" ? MOTION_BY[s.oStyle]!.prompt : SAMPLE}
            className="h-[136px] w-full resize-none bg-transparent pt-1 text-[16px] leading-6 outline-none placeholder:text-[#757171]"
          />
          {!s.oText ? (
            <p className="pointer-events-none absolute bottom-0 left-0 text-[12px] text-[#6F6C6C]">
              Press <kbd className="rounded border border-[#E8E8E8] bg-[#F7F7F7] px-1.5 py-0.5 font-sans text-[11px] font-semibold">Tab</kbd> to use this example
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E8E8E8] pt-3">
        <button type="button" onClick={() => { set({ oFiles: !s.oFiles }); toast(s.oFiles ? "Material removed" : "Added logo and 2 product photos"); }} className={`rounded-md ${FOCUS}`}>
          <Param icon={<ImagePlus size={14} />} on={s.oFiles} caret={false}>{s.oFiles ? "3 files" : "Upload material"}</Param>
        </button>
        <Pop label="Ratio and length" width={300} trigger={(o) => <Param icon={s.oRatio === "Smart" ? <Timer size={14} /> : <RatioIcon r={s.oRatio} />} open={o}>{s.oRatio === "Smart" && s.oLen === "Smart" ? "Smart size" : `${s.oRatio} · ${s.oLen}`}</Param>}>
          {() => (
            <>
              <p className="mb-2 text-[13px] font-semibold">Ratio</p>
              <div className="mb-4 flex flex-wrap gap-1.5">{["Smart", "16:9", "9:16", "1:1"].map((r) => <Choice key={r} on={s.oRatio === r} onClick={() => set({ oRatio: r })}>{r}</Choice>)}</div>
              <p className="mb-2 text-[13px] font-semibold">Length</p>
              <div className="flex flex-wrap gap-1.5">{["Smart", "10s", "15s", "30s", "60s"].map((r) => <Choice key={r} on={s.oLen === r} onClick={() => set({ oLen: r })}>{r}</Choice>)}</div>
            </>
          )}
        </Pop>
        <button type="button" aria-pressed={s.oVoice} onClick={() => set({ oVoice: !s.oVoice })} className={`rounded-md ${FOCUS}`}>
          <Param icon={<AudioLines size={14} />} on={s.oVoice} caret={false}>{s.oVoice ? "Voice: Aria" : "Voice"}</Param>
        </button>
        <button type="button" aria-pressed={s.oKit} onClick={() => set({ oKit: !s.oKit })} className={`rounded-md ${FOCUS}`}>
          <Param icon={<Palette size={14} />} on={s.oKit} caret={false}>{s.oKit ? "LUMEA" : "Brand Kit"}</Param>
        </button>
        <div className="w-[216px]">
        <DropdownSelect
          size="sm"
          label="Quality"
          value={s.oPro ? "pro" : "std"}
          onChange={(v) => set({ oPro: v === "pro" })}
          options={[{ value: "pro", label: "BuzzVideo Motion Pro", hint: "Finer detail, steadier logos" }, { value: "std", label: "BuzzVideo Motion Standard", hint: "Faster and cheaper, good for drafts" }]}
        />
        </div>
        <span className="ml-auto" />
        <MakeBtn cr={cr} disabled={!ready} onClick={() => set({ oJob: "plan" })}>Make it move</MakeBtn>
      </div>
    </section>
  );
}

function Ideas() {
  const { set } = useStudio();
  return (
    <ul className="mx-auto mt-5 flex max-w-[920px] flex-wrap justify-center gap-2">
      {MOTION_IDEAS.map((i) => (
        <li key={i.text}>
          <button type="button" onClick={() => set({ oText: i.text, oStyle: i.style })} className={`inline-flex h-9 items-center gap-2 rounded-md border border-[#E8E8E8] bg-white px-3 text-[14px] transition hover:bg-[#F5F5F5] ${FOCUS}`}>
            {i.text}
            {i.tag ? <Tag tone={i.tag === "Hot" ? "orange" : "green"}>{i.tag}</Tag> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Gallery() {
  const { s, set } = useStudio();
  const list = MOTION.filter((m) => s.oCat === "all" || m.cat === s.oCat);
  return (
    <section id="motion-styles" aria-label="Styles" className="mt-12 scroll-mt-20">
      <div className="sticky top-0 z-20 mb-5 flex items-center gap-4 border-b border-[#E8E8E8] bg-white">
        <Tabs label="Style type" value={s.oCat} options={MOTION_CATS} onChange={(v) => set({ oCat: v })} />
        <Btn size="sm" className="ml-auto" icon={<Film size={14} />} onClick={() => set({ oUpload: "pick" })}>Upload a style</Btn>
      </div>
      {s.oMine ? (
        <>
          <h2 className="mb-3 text-[16px] font-bold">My styles</h2>
          <div className="mb-8 w-[calc(25%-15px)] min-w-[240px]">
            <button type="button" onClick={() => { set({ oStyle: "mine" }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`w-full rounded-xl text-left ${FOCUS}`}>
              <span className="block overflow-hidden rounded-xl"><MotionById id="burst" /></span>
              <span className="mt-2 block text-[14px] font-semibold">Poster burst</span>
              <span className="block text-[12px] text-[#6F6C6C]">From beer-festival.mp4 · also in LUMEA Brand Kit</span>
            </button>
          </div>
        </>
      ) : null}
      <div className="grid grid-cols-2 gap-x-5 gap-y-7 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((m) => (
          <button key={m.id} type="button" data-hover onClick={() => set({ oDetail: m.id })} className={`group rounded-xl text-left ${FOCUS}`}>
            <span className="block overflow-hidden rounded-xl"><MotionView t={m} /></span>
            <span className="mt-2 flex items-baseline gap-2">
              <span className="truncate text-[14px] leading-5 font-semibold group-hover:underline group-hover:underline-offset-4">{m.name}</span>
              <span className="ml-auto text-[12px] text-[#6F6C6C] tabular-nums">{m.sec}s</span>
            </span>
            <span className="flex gap-3 text-[12px] leading-[18px] text-[#6F6C6C]"><Cr n={s.oPro ? m.pro : m.std} /></span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Detail() {
  const { s, set, toast } = useStudio();
  const i = MOTION.findIndex((m) => m.id === s.oDetail);
  const m = MOTION[i]!;
  const step = (d: number) => set({ oDetail: MOTION[(i + d + MOTION.length) % MOTION.length]!.id });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const use = (kit: boolean) => {
    set({ oStyle: m.id, oDetail: null, oKit: kit || s.oKit, oText: s.oText || m.prompt });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <Dialog
      title={m.name}
      width={980}
      onClose={() => set({ oDetail: null })}
      footer={
        <>
          <Btn size="lg" icon={<ChevronLeft size={16} />} onClick={() => step(-1)}>Previous</Btn>
          <Btn size="lg" onClick={() => step(1)}>Next <ChevronRight size={16} /></Btn>
          <span className="ml-auto" />
          <Btn size="lg" icon={<Palette size={15} />} onClick={() => use(true)}>Use with Brand Kit</Btn>
          <Btn size="lg" kind="dark" onClick={() => use(false)}>Use this style</Btn>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <span className="block self-start overflow-hidden rounded-xl"><MotionView key={m.id} t={m} /></span>
        <div className="space-y-4 text-[14px] leading-6">
          <p className="flex flex-wrap items-center gap-x-3 text-[#6F6C6C]">
            <span>16:9 · {m.sec}s</span>
            <span className="inline-flex items-center gap-1">Pro <Cr n={m.pro} /></span>
            <span className="inline-flex items-center gap-1">Standard <Cr n={m.std} /></span>
          </p>
          <div>
            <h3 className="font-semibold">How to use it</h3>
            <p className="text-[#6F6C6C]">{m.guide}</p>
          </div>
          <div>
            <h3 className="font-semibold">What to bring</h3>
            <ul className="text-[#6F6C6C]">{m.materials.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Prompt</h3>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(m.prompt).catch(() => {}); toast("Prompt copied"); }} className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}><Copy size={14} /> Copy</button>
            </div>
            <p className="rounded-lg bg-[#F7F7F7] px-3 py-2.5 text-[#250B03]">{m.prompt}</p>
          </div>
        </div>
      </div>
    </Dialog>
  );
}

function UploadStyle() {
  const { s, set, spend, toast } = useStudio();
  const reading = s.oUpload === "reading";
  const p = useProgress(reading, 3000, () => set({ oUpload: "ready" }));
  const [kit, setKit] = useState(true);
  const close = () => set({ oUpload: null });
  return (
    <Dialog
      title="Upload a style"
      sub="Drop in a motion video you like. We learn its colors, type and timing, not its content."
      width={600}
      onClose={close}
      footer={
        s.oUpload === "ready" ? (
          <>
            <Btn size="lg" onClick={close}>Discard</Btn>
            <Btn size="lg" kind="dark" className="ml-auto" onClick={() => { set({ oUpload: null, oMine: true, oStyle: "mine" }); toast(kit ? "Saved to My styles and Brand Kit" : "Saved to My styles"); }}>Save and use</Btn>
          </>
        ) : undefined
      }
    >
      {s.oUpload === "pick" ? (
        <>
          <UploadBox label="Choose a video" hint="MP4 or MOV, 5 to 60 seconds, up to 200 MB" onPick={() => spend(READ_CR, "a custom style", () => set({ oUpload: "reading" }))} />
          <p className="mt-3 text-[13px] text-[#6F6C6C]">Reading a video costs {READ_CR} credits, once. Using the style later has no extra cost.</p>
        </>
      ) : (
        <div className="grid gap-5 sm:grid-cols-[240px_1fr]">
          <span className="relative block self-start overflow-hidden rounded-xl"><MotionById id="burst" /></span>
          {reading ? (
            <Steps at={p} items={["Colors and type", "How things enter and leave", "Rhythm of the cuts"]} />
          ) : (
            <div className="text-[14px] leading-6">
              <h3 className="font-semibold">What we learned</h3>
              <dl className="mt-1 mb-4 grid grid-cols-[72px_1fr] gap-y-1 text-[#6F6C6C]">
                <dt>Colors</dt>
                <dd className="flex items-center gap-1.5">{["#0B7A4B", "#F39C2C", "#FFF3D6", "#111111"].map((c) => <span key={c} title={c} className="size-5 rounded border border-black/10" style={{ background: c }} />)}</dd>
                <dt>Type</dt><dd>Heavy slanted caps, outlined</dd>
                <dt>Motion</dt><dd>Layers pop in from the center</dd>
                <dt>Rhythm</dt><dd>One change every 0.6s</dd>
              </dl>
              <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={kit} onChange={(e) => setKit(e.target.checked)} className="size-4 accent-[#FF5E1A]" />Also add to LUMEA Brand Kit</label>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}

const BEATS = [
  { t: "0–3s", title: "Open", desc: "One drop falls through frame and splits the background in two." },
  { t: "3–7s", title: "What's inside", desc: "“15% Vitamin C” builds letter by letter around the drop." },
  { t: "7–11s", title: "The change", desc: "The color field warms from grey to orange as the bottle rises." },
  { t: "11–15s", title: "Close", desc: "Everything folds into the LUMEA logo. Hold for one second." },
];
function Plan() {
  const { s, set, go, spend } = useStudio();
  const cr = priceOf(s.oStyle, s.oPro);
  const [beats, setBeats] = useState(BEATS);
  const [edit, setEdit] = useState<number | null>(null);
  const each = Math.floor(cr / 4);
  return (
    <Dialog
      title="Motion plan"
      sub={`${s.oLen === "Smart" ? "15s" : s.oLen} · ${s.oRatio === "Smart" ? "16:9" : s.oRatio} · ${styleName(s.oStyle) ?? "Style picked by us: Geometric opener"}${s.oKit ? " · LUMEA colors and logo" : ""}`}
      width={720}
      onClose={() => set({ oJob: "idle" })}
      footer={
        <>
          <Btn size="lg" icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { oJob: "idle", cFrom: { title: "LUMEA motion", back: "motion", nodes: beats.map((b, i) => ({ title: b.title, desc: b.desc, img: [VID.lumBowl.poster, VID.lumMacro.poster, VID.lumFlat.poster, IMG.serumHero][i]!, cr: i === 3 ? cr - each * 3 : each })) } })}>
            Open plan in Canvas
          </Btn>
          <span className="ml-auto text-[13px] text-[#6F6C6C] max-sm:hidden">Nothing charged yet</span>
          <MakeBtn cr={cr} onClick={() => spend(cr, "motion videos", () => set({ oJob: "making" }))}>Approve & make</MakeBtn>
        </>
      }
    >
      <div className="mb-4 flex h-1.5 gap-1" aria-hidden>{[3, 4, 4, 4].map((n, i) => <span key={i} className={`rounded-full ${edit === i ? "bg-[#FF5E1A]" : "bg-[#E0DDDD]"}`} style={{ flex: n }} />)}</div>
      <ol className="divide-y divide-[#E8E8E8]">
        {beats.map((b, i) => (
          <li key={b.title} className="grid grid-cols-[64px_120px_1fr_32px] items-start gap-3 py-3 text-[14px] leading-6">
            <span className="text-[#6F6C6C] tabular-nums">{b.t}</span>
            <span className="font-semibold">{b.title}</span>
            {edit === i ? (
              <textarea autoFocus defaultValue={b.desc} aria-label={`Edit ${b.title}`} onBlur={(e) => { const v = e.target.value; setBeats((x) => x.map((y, k) => (k === i ? { ...y, desc: v } : y))); setEdit(null); }} className="h-[60px] w-full resize-none rounded-md border border-[#FF5E1A] px-2 py-1 ring-[3px] ring-[#FF5E1A]/12 outline-none" />
            ) : (
              <span className="text-[#6F6C6C]">{b.desc}</span>
            )}
            {edit === i ? <Check size={16} className="mt-1 text-[#10A239]" /> : <button type="button" aria-label={`Edit ${b.title}`} onClick={() => setEdit(i)} className={`grid size-8 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}><Pencil size={15} /></button>}
          </li>
        ))}
      </ol>
      {s.oVoice ? <p className="mt-3 text-[14px] text-[#6F6C6C]">Aria reads the plan text. You can change the voice after it&apos;s made.</p> : null}
    </Dialog>
  );
}

function Result() {
  const { s, set, go, spend, toast } = useStudio();
  const making = s.oJob === "making";
  const p = useProgress(making, 4200, () => set({ oJob: "done" }));
  const [redo, setRedo] = useState<number | null>(null);
  useProgress(redo !== null, 2400, () => { setRedo(null); toast("Beat updated"); });
  const [sizes, setSizes] = useState(false);
  const preview = s.oStyle === "mine" ? "burst" : s.oStyle ?? "geo";
  return (
    <section aria-label="Result" className={`${CARD} sas-in mx-auto mt-6 grid max-w-[920px] gap-6 rounded-2xl p-5 md:grid-cols-[1.35fr_1fr]`}>
      <div>
        <span className="relative block overflow-hidden rounded-xl">{making ? <Shimmer className="aspect-video w-full" /> : <MotionById id={preview} brand={preview === "geo" ? "LUMEA" : undefined} />}</span>
        {!making ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn kind="dark" icon={<Download size={15} />} onClick={() => toast("Download started")}>Download</Btn>
            <Btn icon={<Pencil size={15} />} onClick={() => (window.location.href = "/prototypes/hybrid-reel/canvas")}>Open in editor</Btn>
            <Btn icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { cFrom: { title: "LUMEA motion", back: "motion", nodes: BEATS.map((b, i) => ({ title: b.title, desc: b.desc, img: [VID.lumBowl.poster, VID.lumMacro.poster, VID.lumFlat.poster, IMG.serumHero][i]!, cr: REDO_CR, made: true })) } })}>Open in Canvas</Btn>
          </div>
        ) : null}
      </div>
      {making ? (
        <div className="pt-1">
          <h2 className="text-[18px] font-bold">Making your motion video</h2>
          <p className="mt-1 mb-5 text-[14px] leading-6 text-[#6F6C6C]">Usually 3 to 5 minutes. You can leave this page.</p>
          <Steps at={p} items={BEATS.map((b) => b.title)} />
        </div>
      ) : (
        <div>
          <h2 className="mb-1 text-[18px] font-bold">LUMEA Glow Serum</h2>
          <ul className="divide-y divide-[#E8E8E8]">
            {BEATS.map((b, i) => (
              <li key={b.title} className="flex h-11 items-center gap-2 text-[14px]">
                <span className="w-14 text-[#6F6C6C] tabular-nums">{b.t}</span>
                <span className="flex-1 truncate font-medium">{b.title}</span>
                <Btn size="sm" disabled={redo !== null} icon={<RotateCcw size={13} />} onClick={() => spend(REDO_CR, "a new beat", () => setRedo(i))}>{redo === i ? "Redoing" : `Redo · ${REDO_CR} cr`}</Btn>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-[#E8E8E8] pt-4">
            <Btn className="w-full" disabled={sizes} onClick={() => spend(SIZES_CR, "more sizes", () => { setSizes(true); toast("9:16 and 1:1 are in your library"); })}>{sizes ? "9:16 and 1:1 ready" : `Make 9:16 and 1:1 · ${SIZES_CR} cr`}</Btn>
            <Btn className="w-full" onClick={() => { set({ oMine: true }); toast("Saved to My styles"); }}>Save as my style</Btn>
            <Btn className="w-full" onClick={() => go("hybrid", { hStep: "upload", hClips: false })}>Use as Hybrid Reel Studio end card</Btn>
          </div>
        </div>
      )}
    </section>
  );
}
