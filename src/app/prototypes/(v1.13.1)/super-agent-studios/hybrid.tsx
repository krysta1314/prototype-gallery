"use client";

/* #109 Hybrid Reel Studio 剪辑模板：自己的素材 + AI 补的镜头。
   上传 → 看懂素材(先报价)→ 7 个问题 → 选音色 → 3 个分镜方案(标明哪镜是 AI、各多少钱)→ 只为 AI 镜头付费 → 成片和五种修改 */

import { useEffect, useRef, useState } from "react";
import { Check, Download, Pause, Play, Plus, SquareArrowOutUpRight, Upload, X } from "lucide-react";
import { QuestionCard } from "../../(v1.12)/hybrid-reel-agent/app/components/QuestionCard";
import type { Question, QuestionId } from "../../(v1.12)/hybrid-reel-agent/app/logic/questions";
import { VOICES } from "@/lib/hybrid-reel/voices";
import { ANALYZE_CR, H_BOARDS, H_CLIPS, aiShot, type HBoard } from "./data";
import { useProgress, useStudio, type State } from "./store";
import { Steps } from "./marketing";
import { Btn, CARD, Clip, Cr, FOCUS, MakeBtn, Pic, Shimmer, Tag, UploadBox } from "./ui";

const STEP: { id: string; label: string; on: State["hStep"][] }[] = [
  { id: "clips", label: "Your footage", on: ["upload", "reading"] },
  { id: "ask", label: "Questions", on: ["questions"] },
  { id: "voice", label: "Voice", on: ["voice"] },
  { id: "board", label: "Storyboard", on: ["boards"] },
  { id: "reel", label: "Reel", on: ["making", "done"] },
];
const VOICE_CR = 5;
const boardCost = (b: HBoard, each: number) => b.shots.filter((x) => x.ai).length * each + VOICE_CR;

export function Hybrid() {
  const { s } = useStudio();
  const at = STEP.findIndex((x) => x.on.includes(s.hStep));
  return (
    <div className={`mx-auto px-6 pt-10 pb-24 ${s.hStep === "boards" ? "max-w-[1180px]" : "max-w-[920px]"}`}>
      <h1 className="text-center text-[32px] leading-10 font-bold tracking-[-0.02em] text-balance">Your footage, plus the shots you missed</h1>
      <p className="mx-auto mt-2 mb-7 max-w-[60ch] text-center text-[16px] leading-6 text-[#6F6C6C]">Add your clips. Hybrid Reel Studio cuts the best parts and makes only what&apos;s missing.</p>
      <ol className="mb-7 flex flex-wrap justify-center gap-x-2 gap-y-2 text-[13px]" aria-label="Progress">
        {STEP.map((x, i) => (
          <li key={x.id} aria-current={i === at ? "step" : undefined} className={`flex items-center gap-2 ${i === at ? "font-semibold text-[#250B03]" : "text-[#6F6C6C]"}`}>
            <span className={`grid size-5 place-items-center rounded-full text-[11px] font-semibold ${i < at ? "bg-[#10A239] text-white" : i === at ? "bg-[#250B03] text-white" : "bg-[#EDEBEB]"}`}>{i < at ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
            {x.label}
            {i < STEP.length - 1 ? <span className="mx-1 h-px w-6 bg-[#D9D6D6]" /> : null}
          </li>
        ))}
      </ol>
      {s.hStep === "upload" || s.hStep === "reading" ? <Footage /> : s.hStep === "questions" ? <Ask /> : s.hStep === "voice" ? <Voice /> : s.hStep === "boards" ? <Boards /> : <Reel />}
    </div>
  );
}

/* ---------- 1 素材 ---------- */

function Footage() {
  const { s, set, spend, toast } = useStudio();
  const reading = s.hStep === "reading";
  const p = useProgress(reading, 3600, () => set({ hStep: "questions" }));
  const read = () => spend(ANALYZE_CR, "reels from your footage", () => set({ hStep: "reading" }));
  /* 三种拦截：Free 升级 / 过期续费 / 未开放自助时预约演示。都不拦上传，只拦「用我的素材」 */
  const action = !s.hSelfServe && s.plan !== "Enterprise" ? "demo" : s.expired ? "renew" : s.plan === "Free" ? "upgrade" : "go";
  const label = { demo: "Book a demo", renew: "Renew to use my footage", upgrade: "Upgrade to use my footage", go: "Read my footage" }[action];
  const why = { demo: "Hybrid Reel Studio is set up with our team on Enterprise.", renew: "Your plan ended. Your clips stay here for 30 days.", upgrade: "Using your own footage starts on Starter.", go: "" }[action];
  return (
    <>
      <section className={`${CARD} rounded-2xl p-5`} aria-label="Your footage">
        {s.hClips ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {H_CLIPS.map((c, i) => {
                const done = reading && p * 3 >= i + 0.8;
                return (
                  <div key={c.id} data-hover className="min-w-0">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#F5F5F5]">
                      <Clip vid={c.vid} />
                      <span className="absolute bottom-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[12px] font-medium text-white tabular-nums">0:{String(c.sec).padStart(2, "0")}</span>
                      {!reading ? <button type="button" aria-label={`Remove ${c.name}`} onClick={() => toast("Removed. Undo with ⌘Z")} className={`absolute top-2 right-2 grid size-7 place-items-center rounded-md bg-white/95 ${FOCUS}`}><X size={14} /></button> : null}
                    </span>
                    <span className="mt-2 block truncate text-[14px] font-semibold">{c.name}</span>
                    {reading ? done ? <span className="sas-in block text-[13px] leading-5 text-[#6F6C6C]">{c.read}</span> : <Shimmer className="mt-1.5 h-4 w-4/5 rounded" /> : null}
                  </div>
                );
              })}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E8E8E8] pt-4">
              {reading ? (
                <p className="text-[14px] text-[#6F6C6C]" aria-live="polite">Reading your footage, about a minute</p>
              ) : (
                <>
                  <Btn size="lg" icon={<Plus size={15} />} onClick={() => toast("Opens the file picker")}>Add more</Btn>
                  <span className="ml-auto text-[13px] text-[#6F6C6C]">{why || "We find the usable parts and what's missing"}</span>
                  {action === "go" ? (
                    <MakeBtn cr={ANALYZE_CR} onClick={read}>{label}</MakeBtn>
                  ) : (
                    <Btn
                      size="lg"
                      kind="dark"
                      onClick={() =>
                        set({
                          gate:
                            action === "demo"
                              ? { kind: "demo", title: "See Hybrid Reel Studio with your own footage", body: "Book 20 minutes with us. Send your clips ahead and we'll show you the finished reel on the call.", cta: "Pick a time" }
                              : action === "renew"
                                ? { kind: "renew", title: "Renew to keep going", body: "Your plan ended on Dec 10. Renew and pick up right here, with your clips and answers saved.", cta: "Renew plan" }
                                : { kind: "upgrade", title: "Use your own footage on Starter", body: "Starter makes missing shots with Kling 3.0. Pro and above use Seedance 2.5. You approve the price before anything is made.", cta: "See plans" },
                        })
                      }
                    >
                      {label}
                    </Btn>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <UploadBox label="Add your clips" hint="MP4 or MOV, up to 10 clips, 2 minutes each. Phone footage is fine." className="py-14" onPick={() => set({ hClips: true })} />
        )}
      </section>
      {!reading ? (
        <section className="mt-10 grid items-center gap-8 sm:grid-cols-[240px_1fr]" aria-label="Sample">
          <Sequence board={H_BOARDS[0]!} />
          <div>
            <h2 className="text-[20px] leading-7 font-bold">Two clips from a phone, two from AI</h2>
            <p className="mt-2 max-w-[52ch] text-[14px] leading-6 text-[#6F6C6C]">The creator and the drop on a hand are real footage. The glass bowl and the closing shot were made to fill the gaps. Same bottle, same label, same light.</p>
            <ul className="mt-4 flex gap-2">
              {H_BOARDS[0]!.shots.map((x) => (
                <li key={x.role} className="w-16">
                  <span className="block aspect-[3/4] overflow-hidden rounded-md"><Pic src={x.img} w={160} /></span>
                  <span className={`mt-1 block text-[12px] font-medium ${x.ai ? "text-[#C2410C]" : "text-[#250B03]"}`}>{x.ai ? "AI" : "Real"}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}

/* ---------- 2 提问(复用 v1.12 的提问卡) ---------- */

const q = (id: string, title: string, options: [string, string][], multi = false, defaults?: string[], note?: string): Question => ({
  id: id as QuestionId, title, multi, note,
  options: options.map(([label, description]) => ({ value: label, label, description })),
  defaults: defaults ?? [options[0]![0]],
});
const QUESTIONS: Question[] = [
  q("platform", "Which platform will this ad run on?", [["TikTok", "Vertical 9:16, hook in the first 2 seconds"], ["Instagram Reels", "Vertical 9:16, cleaner look"], ["YouTube Shorts", "Vertical 9:16, up to 60s"]]),
  q("duration", "How long should the ad be?", [["15s", "Hook, proof and one offer"], ["20s", "Room for a quick demo"], ["30s", "The full story"]], false, ["15s"], "Your footage covers about 10 seconds."),
  q("language", "What language should the subtitles be in?", [["English", "Matches the voice in your clips"], ["Spanish", "Voice stays English"], ["No subtitles", "Not recommended, most people watch muted"]]),
  q("action", "What should viewers do after watching?", [["Shop now", "Send them to the product page"], ["Learn more", "Good for a first launch"], ["Follow us", "Build the account first"]]),
  q("offer", "Is there an offer to mention?", [["No offer", "Lead with the product"], ["Free shipping", "Shown on the end card"], ["15% off first order", "Said once, shown once"]]),
  q("shots", "Your footage is missing these shots. Which should AI create?", [["Ingredient close-up", "Serum dripping into a glass bowl"], ["End card", "Bottle with empty space for the offer"], ["Splash opener", "Orange slice dropping into water"]], true, ["Ingredient close-up", "End card"], "You see the price of each one before it's made."),
  q("remember", "What's the one thing viewers should remember?", [["It replaces four products", "From your creator's own words"], ["15% vitamin C", "The strongest fact on the label"], ["Visible glow in two weeks", "Only use this if you can back it up"]]),
];

function Ask() {
  const { set } = useStudio();
  const done = () => set({ hStep: "voice" });
  return (
    <div className="mx-auto max-w-[680px]">
      <p className="mb-4 text-[16px] leading-6">I found 10 good seconds in your 3 clips. A few questions before I plan the cut. Skip any you want me to decide.</p>
      <QuestionCard questions={QUESTIONS} onSubmit={done} />
    </div>
  );
}

/* ---------- 3 音色 ---------- */

function Voice() {
  const { s, set, toast } = useStudio();
  const [play, setPlay] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const list = VOICES.slice(0, 6);
  const toggle = (id: string) => {
    const a = audio.current;
    if (!a) return;
    if (play === id) {
      a.pause();
      setPlay(null);
    } else {
      a.currentTime = 0;
      a.play().catch(() => {});
      setPlay(id);
    }
  };
  const rows = [...(s.hOwnVoice ? [{ id: "own", label: "My voice", desc: "Uploaded from my-voice.m4a" }] : []), ...list];
  return (
    <section className={`${CARD} mx-auto max-w-[680px] rounded-2xl p-5`} aria-label="Voice">
      <h2 className="text-[18px] font-bold">Who reads the lines AI writes?</h2>
      <p className="mt-1 mb-3 text-[14px] leading-5 text-[#6F6C6C]">Your creator keeps her own voice. This one covers the shots AI adds.</p>
      <audio ref={audio} src="/prototypes/ai-tools/voice-sample.mp3" onEnded={() => setPlay(null)} />
      <ul role="radiogroup" aria-label="Voice" className="divide-y divide-[#E8E8E8] border-y border-[#E8E8E8]">
        {rows.map((v) => {
          const on = s.hVoice === v.id;
          return (
            <li key={v.id} className="flex items-center gap-3 py-2">
              <button type="button" aria-label={play === v.id ? `Pause ${v.label}` : `Play ${v.label}`} onClick={() => toggle(v.id)} className={`grid size-9 shrink-0 place-items-center rounded-full bg-[#F5F5F5] hover:bg-[#EBEBEB] ${FOCUS}`}>{play === v.id ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}</button>
              <button type="button" role="radio" aria-checked={on} onClick={() => set({ hVoice: v.id })} className={`flex min-w-0 flex-1 items-center gap-3 rounded-md py-1 text-left ${FOCUS}`}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold">{v.label}</span>
                  <span className="block truncate text-[13px] text-[#6F6C6C]">{v.desc}</span>
                </span>
                <span className={`grid size-5 place-items-center rounded-full border ${on ? "border-[#FF5E1A]" : "border-[#C9C9C9]"}`}>{on ? <span className="size-2.5 rounded-full bg-[#FF5E1A]" /> : null}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        {!s.hOwnVoice ? <Btn size="lg" icon={<Upload size={15} />} onClick={() => { set({ hOwnVoice: true, hVoice: "own" }); toast("Voice added. Only your workspace can use it."); }}>Upload my voice</Btn> : null}
        <Btn size="lg" kind="dark" className="ml-auto" onClick={() => set({ hStep: "boards" })}>Show storyboards</Btn>
      </div>
    </section>
  );
}

/* ---------- 4 三个分镜 ---------- */

function Boards() {
  const { s, set, go, spend } = useStudio();
  const unit = aiShot(s.plan);
  const pick = H_BOARDS.find((b) => b.id === s.hBoard)!;
  const cost = boardCost(pick, unit.cr);
  return (
    <>
      <div role="radiogroup" aria-label="Storyboards" className="grid items-start gap-4 lg:grid-cols-3">
        {H_BOARDS.map((b) => {
          const on = b.id === s.hBoard;
          return (
            <button key={b.id} type="button" role="radio" aria-checked={on} onClick={() => set({ hBoard: b.id })} className={`rounded-2xl border bg-white p-4 text-left transition ${FOCUS} ${on ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:border-[#C9C9C9]"}`}>
              <span className="flex items-start justify-between gap-3">
                <span className="text-[16px] leading-6 font-bold">{b.name}</span>
                <Cr n={boardCost(b, unit.cr)} className="mt-0.5 text-[14px] font-semibold" />
              </span>
              <span className="mt-0.5 block min-h-10 text-[14px] leading-5 text-[#6F6C6C]">{b.idea}</span>
              <span className="mt-3 block space-y-3">
                {b.shots.map((x) => (
                  <span key={x.role + x.t} className="flex gap-3">
                    <span className="block h-[84px] w-[60px] shrink-0 overflow-hidden rounded-md"><Pic src={x.img} w={160} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[13px]">
                        <b className="font-semibold">{x.role}</b>
                        <span className="text-[#6F6C6C] tabular-nums">{x.t}</span>
                        <Tag tone={x.ai ? "orange" : "neutral"} className="ml-auto">{x.ai ? `AI · ${unit.cr}` : "Yours · free"}</Tag>
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-[18px] text-[#6F6C6C]">{x.desc}</span>
                    </span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className={`${CARD} sticky bottom-4 mt-6 flex flex-wrap items-center gap-3 rounded-2xl px-5 py-4`}>
        <p className="min-w-0 flex-1 text-[14px] leading-5">
          <b className="font-semibold">{pick.name}</b>
          <span className="block text-[#6F6C6C]">
            {pick.shots.filter((x) => x.ai).length} AI shot{pick.shots.filter((x) => x.ai).length > 1 ? "s" : ""} with {unit.model} + voice {VOICE_CR}. Charged once. Later you pay only for shots you change.
          </span>
        </p>
        <Btn size="lg" icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { cFrom: { title: pick.name, back: "hybrid", nodes: pick.shots.map((x) => ({ title: x.role, desc: x.desc, img: x.img, cr: x.ai ? unit.cr : 0, made: !x.ai })) } })}>Open in Canvas</Btn>
        <MakeBtn cr={cost} onClick={() => spend(cost, "reels from your footage", () => set({ hStep: "making" }))}>Approve & make</MakeBtn>
      </div>
    </>
  );
}

/* ---------- 5 成片 ---------- */

/** 按分镜顺序连着放，字幕压在画面下方空处 */
function Sequence({ board, controls = true }: { board: HBoard; controls?: boolean }) {
  const [i, setI] = useState(0);
  const [on, setOn] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);
  const x = board.shots[i]!;
  useEffect(() => {
    if (!on) return;
    const id = window.setTimeout(() => setI((k) => (k + 1) % board.shots.length), 3400);
    return () => window.clearTimeout(id);
  }, [i, on, board]);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (on) v.play().catch(() => {});
    else v.pause();
  }, [on, i]);
  return (
    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#250B03]">
      <video ref={ref} key={i} src={x.vid?.src} poster={x.img} muted playsInline autoPlay className="absolute inset-0 size-full object-cover" />
      <span className="absolute top-3 left-3"><Tag tone={x.ai ? "orange" : "neutral"}>{x.ai ? "AI shot" : "Your clip"}</Tag></span>
      {controls ? (
        <span className="absolute inset-x-3 bottom-3 flex items-center gap-2">
          <button type="button" aria-label={on ? "Pause" : "Play"} onClick={() => setOn(!on)} className={`grid size-8 shrink-0 place-items-center rounded-full bg-white text-[#250B03] ${FOCUS}`}>{on ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}</button>
          {board.shots.map((_, k) => <button key={k} type="button" aria-label={`Shot ${k + 1}`} onClick={() => setI(k)} className="flex h-8 flex-1 items-center"><span className={`h-1 w-full rounded-full ${k <= i ? "bg-white" : "bg-white/40"}`} /></button>)}
        </span>
      ) : null}
    </div>
  );
}

const FIXES = [
  { id: "hook", name: "Try another hook", desc: "Start on a different line from your footage", ai: false },
  { id: "shot", name: "Replace an AI shot", desc: "Describe what it should show instead", ai: true },
  { id: "voice", name: "Change the voice", desc: "Keeps the script and timing", ai: false },
  { id: "caps", name: "Edit subtitles", desc: "Wording, size and position", ai: false },
  { id: "end", name: "Update the end card", desc: "New offer or button text", ai: false },
];

function Reel() {
  const { s, set, go, spend, toast } = useStudio();
  const board = H_BOARDS.find((b) => b.id === s.hBoard)!;
  const unit = aiShot(s.plan);
  const making = s.hStep === "making";
  const p = useProgress(making, 4400, () => set({ hStep: "done" }));
  const [fixed, setFixed] = useState<string[]>([]);
  const open = FIXES.find((f) => f.id === s.hFix);
  const [note, setNote] = useState("");
  const apply = () => {
    const f = open!;
    const end = () => { setFixed((x) => [...x, f.id]); set({ hFix: null }); setNote(""); toast("Updated. Everything else stayed the same."); };
    if (f.ai) spend(unit.cr, "a new shot", end);
    else if (f.id === "voice") spend(VOICE_CR, "a new voice", end);
    else end();
  };
  const costOf = (f: (typeof FIXES)[number]) => (f.ai ? unit.cr : f.id === "voice" ? VOICE_CR : 0);
  return (
    <section className={`${CARD} grid gap-7 rounded-2xl p-5 sm:grid-cols-[280px_1fr]`} aria-label="Your reel">
      {making ? <Shimmer className="aspect-[9/16] w-full rounded-xl" /> : <Sequence board={board} />}
      {making ? (
        <div className="pt-2">
          <h2 className="text-[18px] font-bold">Making your reel</h2>
          <p className="mt-1 mb-5 text-[14px] leading-6 text-[#6F6C6C]">If an AI shot fails, we retry once and refund it if it still fails.</p>
          <Steps at={p} items={["Cutting your clips", ...board.shots.filter((x) => x.ai).map((x) => `AI shot: ${x.role}`), "Voice and subtitles"]} />
        </div>
      ) : (
        <div className="min-w-0">
          <h2 className="text-[18px] font-bold">{board.name}</h2>
          <p className="mb-4 text-[14px] text-[#6F6C6C]">15s · 9:16 · English subtitles</p>
          <div className="mb-6 flex flex-wrap gap-2">
            <Btn kind="dark" icon={<Download size={15} />} onClick={() => toast("Download started")}>Download</Btn>
            <Btn onClick={() => (window.location.href = "/prototypes/hybrid-reel/canvas")}>Open in editor</Btn>
            <Btn icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { cFrom: { title: board.name, back: "hybrid", nodes: board.shots.map((x) => ({ title: x.role, desc: x.desc, img: x.img, cr: x.ai ? unit.cr : 0, made: true })) } })}>Open in Canvas</Btn>
          </div>
          <h3 className="mb-1 text-[14px] font-semibold">Change one thing</h3>
          <ul className="divide-y divide-[#E8E8E8] border-y border-[#E8E8E8]">
            {FIXES.map((f) => (
              <li key={f.id}>
                <button type="button" aria-expanded={s.hFix === f.id} onClick={() => set({ hFix: s.hFix === f.id ? null : f.id })} className={`flex w-full items-center gap-3 py-2.5 text-left ${FOCUS}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium">{f.name}</span>
                    <span className="block text-[13px] text-[#6F6C6C]">{f.desc}</span>
                  </span>
                  {fixed.includes(f.id) ? <Tag tone="green">Updated</Tag> : costOf(f) ? <Cr n={costOf(f)} className="text-[13px] text-[#6F6C6C]" /> : <span className="text-[13px] text-[#6F6C6C]">Free</span>}
                </button>
                {s.hFix === f.id ? (
                  <div className="sas-in flex gap-2 pb-3">
                    <input autoFocus value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && note.trim() && apply()} aria-label={f.name} placeholder={f.id === "caps" ? "Make the words bigger and move them up" : f.id === "voice" ? "A calmer male voice" : "Say what you want"} className="h-9 min-w-0 flex-1 rounded-md border border-[#E8E8E8] px-3 text-[14px] outline-none placeholder:text-[#757171] focus:border-[#FF5E1A] focus:ring-[3px] focus:ring-[#FF5E1A]/12" />
                    <Btn kind="dark" disabled={!note.trim()} onClick={apply}>Apply</Btn>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
