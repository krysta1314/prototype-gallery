"use client";

/* #104 首页：最新站点首页(site-nav 同一份)+ Studios 区块 + 会自动分流的 Super Agent 输入框 */

import { useEffect, useRef, type ReactNode } from "react";
import { Film, ImageIcon, Plus, Sparkles, Video as VideoIcon, X } from "lucide-react";
import { HomepageContent } from "../../(v1.4)/homepage/page";
import { HomeFaq } from "../../(v1.13)/site-nav/HomeFaq";
import { SiteFooter } from "../../(v1.13)/site-nav/SiteFooter";
import { IMG, VID } from "./media";
import { EXAMPLES, MODE, MODES, routeOf, type Attach, type ModeId } from "./data";
import { MotionById } from "./motion-art";
import { useStudio } from "./store";
import { Btn, Clip, FOCUS, MakeBtn, Param, Pic, Pop } from "./ui";

/** 按模式进对应页面，带上已经写好的话和素材 */
export function useStart() {
  const { s, go, toast } = useStudio();
  return (mode: ModeId, text = s.text, files = s.files) => {
    if (mode === "marketing") {
      const image = /image|photo|poster|listing|white background/i.test(text);
      return go("marketing", { mText: text, mMode: image ? "image" : "video", mJob: "idle", homeOpen: false });
    }
    if (mode === "motion") return go("motion", { oText: text, oJob: "idle", homeOpen: false });
    if (mode === "hybrid") return go("hybrid", { hClips: files.some((f) => f.kind === "video"), hStep: "upload", homeOpen: false });
    if (mode === "editor") {
      toast("Opening the video editor");
      window.location.href = "/prototypes/hybrid-reel/canvas";
      return;
    }
    go("agent", { agentMode: mode, agentJob: "plan", text, homeOpen: false });
  };
}

/* ---------- Studios 区块 ---------- */

function StudioCard({ name, desc, media, onClick, className = "", tall }: { name: string; desc: string; media: ReactNode; onClick: () => void; className?: string; tall?: boolean }) {
  return (
    <button type="button" data-hover onClick={onClick} className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white text-left transition hover:border-[#C9C9C9] ${FOCUS} ${className}`}>
      <span className={`relative block w-full flex-1 overflow-hidden ${tall ? "min-h-[220px]" : "min-h-[120px]"}`}>{media}</span>
      <span className="block px-4 py-3">
        <span className="block text-[16px] leading-6 font-bold text-[#250B03]">{name}</span>
        <span className="block text-[14px] leading-5 text-[#6F6C6C]">{desc}</span>
      </span>
    </button>
  );
}

function Studios() {
  const { go, set } = useStudio();
  const start = useStart();
  return (
    <section id="studios" className="px-3 pt-4 pb-10 sm:px-5 lg:px-6">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
          <h2 className="text-[24px] leading-8 font-bold text-[#250B03]">Studios</h2>
          <p className="text-[14px] text-[#6F6C6C]">Know what you need? Go straight in. Not sure? Describe it below and we&apos;ll pick.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1.1fr_1fr_1fr] xl:grid-rows-[204px_204px]">
          <StudioCard
            tall
            className="xl:row-span-2"
            name="Marketing Studio"
            desc="Product ads, listing images and posters from one product photo"
            onClick={() => go("marketing")}
            media={
              <span className="absolute inset-0 grid grid-cols-[1.25fr_1fr] gap-0.5">
                <Pic src={VID.lumMacro.poster} w={800} style={{ objectPosition: "50% 75%" }} />
                <span className="grid grid-rows-2 gap-0.5">
                  <span className="block min-h-0 overflow-hidden">
                    <Pic src={IMG.perfumeSilk} w={480} style={{ objectPosition: "50% 60%" }} />
                  </span>
                  <span className="block min-h-0 overflow-hidden">
                    <Pic src={IMG.poolYellow} w={560} style={{ objectPosition: "60% 50%" }} />
                  </span>
                </span>
              </span>
            }
          />
          <StudioCard
            tall
            className="xl:row-span-2"
            name="Motion Studio"
            desc="Logo, text and motion graphics from a style you like"
            onClick={() => go("motion")}
            media={
              <span className="absolute inset-0 grid grid-rows-2 gap-0.5">
                <span className="relative block overflow-hidden [&>span]:h-full">
                  <MotionById id="geo" />
                </span>
                <span className="relative block overflow-hidden [&>span]:h-full">
                  <MotionById id="scenes" />
                </span>
              </span>
            }
          />
          <StudioCard name="Hybrid Reel Studio" desc="Your clips, plus the shots you missed" onClick={() => go("hybrid")} media={<span className="absolute inset-0"><Clip vid={VID.lumTalk} /></span>} />
          <StudioCard
            name="Clone a viral video"
            desc="Paste a link, keep what works"
            onClick={() => {
              set({ homeOpen: true, forced: "clone" });
              requestAnimationFrame(() => document.getElementById("sa-input")?.focus());
            }}
            media={<span className="absolute inset-0"><Clip vid={VID.lift} /></span>}
          />
          <StudioCard name="3D Studio" desc="Pose a scene, then render it" onClick={() => (window.location.href = "/prototypes/3d-studio")} media={<span className="absolute inset-0"><Clip vid={VID.toy} /></span>} />
          <StudioCard name="Video editor" desc="Cut and caption on a timeline" onClick={() => start("editor")} media={<span className="absolute inset-0"><Clip vid={VID.friends} /></span>} />
        </div>
      </div>
    </section>
  );
}

/* ---------- 输入框 ---------- */

const ADD: { label: string; hint: string; icon: ReactNode; file: Attach }[] = [
  { label: "Product photo", hint: "JPG or PNG", icon: <ImageIcon size={16} />, file: { kind: "image", name: "lumea-serum.png", thumb: IMG.serumWhite } },
  { label: "Your clips", hint: "MP4 or MOV, up to 10", icon: <VideoIcon size={16} />, file: { kind: "video", name: "IMG_2041.mov", thumb: VID.lumTalk.poster } },
  { label: "A long recording", hint: "Up to 2 hours", icon: <Film size={16} />, file: { kind: "long", name: "product-webinar.mp4 · 42 min", thumb: IMG.avNia } },
];
export function SuperComposer() {
  const { s, set } = useStudio();
  const start = useStart();
  const ta = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const auto = routeOf(s.text, s.files);
  const mode = s.forced ?? auto?.mode ?? null;
  const ready = !!(s.text.trim() || s.files.length);

  /* 点输入框外面收起：只有还没写内容时才收，写了就不收，免得以为丢了 */
  useEffect(() => {
    if (!s.homeOpen || ready || s.forced) return;
    const out = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!box.current?.contains(t) && !t.closest("[data-demo]") && !t.closest("[data-pop]")) set({ homeOpen: false });
    };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [s.homeOpen, ready, s.forced, set]);

  if (!s.homeOpen)
    return (
      <button
        type="button"
        onClick={() => {
          set({ homeOpen: true });
          requestAnimationFrame(() => document.getElementById("sa-input")?.focus());
        }}
        className={`pointer-events-auto flex h-[62px] w-[min(860px,100%)] items-center gap-3 rounded-[22px] border border-[#E8E8E8] bg-white/95 px-3 text-left shadow-[0_20px_50px_rgba(26,26,46,0.18)] backdrop-blur-xl ${FOCUS}`}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#E8E8E8] text-[#6F6C6C]">
          <Plus className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate border-l border-[#E8E8E8] pl-3 text-[15px] text-[#757171]">Describe your idea or campaign...</span>
        <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-[#FF734D] to-[#FF5E1A] px-5 text-[15px] font-bold text-white">
          <Sparkles size={16} />
          Create
        </span>
      </button>
    );

  return (
    <div ref={box} className="sas-in pointer-events-auto w-[min(860px,100%)] rounded-[22px] border border-[#E8E8E8] bg-white p-4 shadow-[0_20px_50px_rgba(26,26,46,0.18)]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold text-[#250B03]">What should Super Agent make?</h2>
        {!ready ? (
          <button type="button" aria-label="Collapse" onClick={() => set({ homeOpen: false, forced: null })} className={`grid size-7 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}>
            <X size={16} />
          </button>
        ) : null}
      </div>
      <div role="radiogroup" aria-label="What to make" className="mb-3 flex flex-wrap gap-1.5">
        {MODES.map((m) => {
          const on = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              title={m.desc}
              onClick={() => set({ forced: s.forced === m.id ? null : m.id })}
              className={`h-8 rounded-md border px-3 text-[13px] font-medium transition ${FOCUS} ${on ? "border-[#FF5E1A] bg-[#FFF6F0] font-semibold text-[#250B03]" : "border-[#E8E8E8] text-[#250B03] hover:bg-[#F5F5F5]"}`}
            >
              {m.name}
            </button>
          );
        })}
      </div>
      {s.files.length ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {s.files.map((f, i) => (
            <span key={i} className="flex h-10 items-center gap-2 rounded-md border border-[#E8E8E8] pr-1 pl-1 text-[13px]">
              <span className="block size-8 overflow-hidden rounded">
                <Pic src={f.thumb} w={80} />
              </span>
              {f.name}
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => set({ files: s.files.filter((_, k) => k !== i) })} className={`grid size-7 place-items-center rounded text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}>
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      ) : null}
      <textarea
        id="sa-input"
        ref={ta}
        value={s.text}
        onChange={(e) => set({ text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && ready) start(mode ?? "ad");
        }}
        aria-label="Describe what to make"
        placeholder={mode === "clone" ? "Paste the video link and say what to change" : "Describe it, paste a link, or add your photos and clips"}
        className="h-[68px] w-full resize-none bg-transparent text-[16px] leading-6 text-[#250B03] outline-none placeholder:text-[#757171]"
      />
      {ready ? (
        <p aria-live="polite" className="mb-3 flex min-h-9 flex-wrap items-center gap-x-2 rounded-md bg-[#F7F7F7] px-3 py-1.5 text-[14px] leading-5 text-[#250B03]">
          {s.forced ? (
            <>
              <span>
                I&apos;ll make this as <b className="font-semibold">{MODE[s.forced].name}</b> · you picked it
              </span>
              <button type="button" onClick={() => set({ forced: null })} className={`rounded font-semibold text-[#C2410C] hover:underline ${FOCUS}`}>
                Choose for me
              </button>
            </>
          ) : (
            <span>
              I&apos;ll make this as <b className="font-semibold">{MODE[auto!.mode].name}</b> <span className="text-[#6F6C6C]">· because {auto!.why}. Pick another above to change it.</span>
            </span>
          )}
        </p>
      ) : (
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          <span className="text-[#6F6C6C]">Try</span>
          {EXAMPLES.map((e) => (
            <button key={e} type="button" onClick={() => set({ text: e, forced: null })} className={`max-w-[300px] truncate rounded text-left text-[#250B03] underline decoration-[#C9C9C9] underline-offset-4 hover:decoration-[#250B03] ${FOCUS}`}>
              {e}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2">
        <Pop label="Add files" width={260} trigger={(o) => <Param icon={<Plus size={15} />} open={o} caret={false}>Add files</Param>}>
          {(close) =>
            ADD.map((a) => (
              <button
                key={a.label}
                type="button"
                data-pop
                onClick={() => {
                  set({ files: [...s.files, a.file] });
                  close();
                }}
                className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left hover:bg-[#F5F5F5] ${FOCUS}`}
              >
                <span className="text-[#6F6C6C]">{a.icon}</span>
                <span>
                  <span className="block text-[14px] font-medium">{a.label}</span>
                  <span className="block text-[12px] text-[#6F6C6C]">{a.hint}</span>
                </span>
              </button>
            ))
          }
        </Pop>
        <span className="ml-auto text-[13px] text-[#6F6C6C]">You see the plan and price first</span>
        {ready ? <MakeBtn onClick={() => start(mode ?? "ad")}>Create</MakeBtn> : <Btn size="lg" disabled>Create</Btn>}
      </div>
    </div>
  );
}

export function Home() {
  const { s, toast } = useStudio();
  return (
    <>
      <div className="relative">
        <HomepageContent embedded live happyWan promoUserState={s.plan === "Free" ? "logged-in-free" : "member"} studios={<Studios />} />
        <HomeFaq onLink={(l) => toast(`Opens ${l.label}`)} />
        <div className="pointer-events-none sticky bottom-4 z-40 flex justify-center px-3 pb-4 sm:bottom-5">
          <SuperComposer />
        </div>
      </div>
      <SiteFooter mark={false} onLink={(l) => toast(`Opens ${l.label}`)} notify={toast} />
    </>
  );
}
