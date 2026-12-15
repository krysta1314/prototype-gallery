"use client";

/* #107 Marketing Studio:输入框(风格 / 商品 / 人物 三张卡 + 提示词 + 参数)→ 视频先看方案再扣费 → 结果;
   下面是 10 个单项工具和作品墙(一键换成自己的商品)。 */

import { useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Download, Languages, Minus, Palette, Pencil, Plus, Settings2, SquareArrowOutUpRight, Timer, Upload, UserRound, Wand2 } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { IMG, VID } from "./media";
import { AVATAR, AVATARS, M_IMAGE_MODELS, M_SKILLS, M_STYLES, M_VIDEO_MODELS, PRODUCT, PRODUCTS, TEMPLATES, TOOLS, TPL, TPL_CATS, imagePrice, videoPrice, type Beat, type Tpl } from "./data";
import { useProgress, useStudio } from "./store";
import { BeatList } from "./agent";
import { Btn, CARD, Choice, Clip, Cr, Dialog, FOCUS, MakeBtn, Param, Pic, Picked, Pop, RatioIcon, Seg, Shimmer, Tabs, Tag } from "./ui";

const HERO = [IMG.serumHero, IMG.bag, IMG.volta, IMG.perfume, IMG.sneaker];

export function Marketing() {
  const { s } = useStudio();
  return (
    <div className="mx-auto max-w-[1280px] px-6 pt-10 pb-24">
      <h1 className="mb-7 flex flex-wrap items-center justify-center gap-x-3 text-center text-[32px] leading-[44px] font-bold tracking-[-0.02em] text-balance">
        Make hit ads
        <span aria-hidden className="relative inline-block h-11 w-[60px] overflow-hidden rounded-xl bg-[#F5F5F5]">
          {HERO.map((h, i) => (
            <span key={i} className="sas-cycle absolute inset-0" style={{ animationDelay: `${i * 2}s` }}>
              <Pic src={h} w={160} />
            </span>
          ))}
        </span>
        with ease in Marketing Studio
      </h1>
      <Composer />
      {s.mJob === "making" || s.mJob === "done" ? <Result /> : null}
      <Tools />
      <Wall />
      {s.mJob === "plan" ? <PlanDialog /> : null}
      {s.mDialog === "style" ? <StyleDialog /> : null}
      {s.mDialog === "product" ? <ProductDialog /> : null}
      {s.mDialog === "avatar" ? <AvatarDialog /> : null}
      {s.mDialog === "reference" ? <ReferenceDialog /> : null}
      {s.mTpl ? <TemplateDialog /> : null}
    </div>
  );
}

/* ---------- 输入框 ---------- */

function SlotCard({ label, value, onClick, children }: { label: string; value: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={`${label}: ${value}`} className={`group w-[92px] shrink-0 rounded-lg text-left ${FOCUS}`}>
      <span className="relative block h-[92px] w-[92px] overflow-hidden rounded-lg bg-[#F5F5F5] transition group-hover:brightness-95">{children}</span>
      <span className="mt-1.5 block text-[12px] leading-4 text-[#6F6C6C]">{label}</span>
      <span className="block truncate text-[13px] leading-[18px] font-semibold">{value}</span>
    </button>
  );
}

const price = (s: ReturnType<typeof useStudio>["s"]) => (s.mMode === "image" ? imagePrice(s.mRes) : videoPrice(s.mSec, s.mRes, !!s.mAvatar));

function Composer() {
  const { s, set, spend, toast } = useStudio();
  const style = M_STYLES.find((x) => x.id === s.mStyle)!;
  const av = s.mAvatar ? AVATAR[s.mAvatar] : null;
  const agent = s.mMode === "agent";
  const image = s.mMode === "image";
  const canGo = s.mProducts.length > 0 || s.mText.trim().length > 0;
  const make = () => {
    if (image) return spend(imagePrice(s.mRes), "images", () => set({ mJob: "making" }));
    set({ mJob: "plan" });
  };

  return (
    <section aria-label="Create an ad" className={`${CARD} mx-auto max-w-[920px] rounded-2xl p-4`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Seg label="What to make" value={s.mMode} onChange={(v) => set({ mMode: v, mJob: "idle", mRes: v === "image" ? "2K" : "720p", mRatio: v === "image" ? "1:1" : "9:16" })} options={[{ value: "video", label: "Video" }, { value: "image", label: "Image" }, { value: "agent", label: "Agent mode" }]} />
        {agent ? (
          <label className="flex items-center gap-2 text-[13px] font-medium">
            Deep create
            <span className="text-[#6F6C6C]">compares 3 ideas first</span>
            <Toggle on={s.mDeep} onClick={() => set({ mDeep: !s.mDeep })} label="Deep create" />
          </label>
        ) : null}
      </div>

      <div className="flex gap-4 max-sm:flex-col">
        <div className="flex gap-3">
          <SlotCard label="Style" value={style.name} onClick={() => set({ mDialog: "style" })}>
            <Pic src={style.cover} w={240} />
          </SlotCard>
          <SlotCard label="Product" value={s.mProducts.length ? (s.mProducts.length > 1 ? `${s.mProducts.length} products` : PRODUCT[s.mProducts[0]!]!.name) : "Add"} onClick={() => set({ mDialog: "product" })}>
            {s.mProducts.length ? (
              <span className={`grid size-full gap-0.5 ${s.mProducts.length > 1 ? "grid-cols-2" : ""}`}>
                {s.mProducts.map((p, i) => (
                  <span key={p} className={`block min-h-0 overflow-hidden ${s.mProducts.length === 3 && i === 0 ? "row-span-2" : ""}`}>
                    <Pic src={PRODUCT[p]!.img} w={240} />
                  </span>
                ))}
              </span>
            ) : (
              <span className="grid size-full place-items-center text-[#6F6C6C]">
                <Plus size={22} />
              </span>
            )}
          </SlotCard>
          <SlotCard label="Avatar" value={av ? av.name : "None"} onClick={() => set({ mDialog: "avatar" })}>
            {av ? (
              <Pic src={av.img} w={240} style={{ objectPosition: "50% 15%" }} />
            ) : (
              <span className="grid size-full place-items-center text-[#6F6C6C]">
                <UserRound size={22} />
              </span>
            )}
          </SlotCard>
        </div>
        <textarea
          value={s.mText}
          onChange={(e) => set({ mText: e.target.value })}
          aria-label="Describe the ad"
          placeholder={agent ? "Tell the agent the goal: who it's for, where it runs, what should happen" : image ? "Describe the image, or leave it blank and we'll follow the style" : "Describe the ad, or leave it blank and we'll follow the style"}
          className="min-h-[136px] flex-1 resize-none bg-transparent pt-1 text-[16px] leading-6 outline-none placeholder:text-[#757171]"
        />
      </div>

      {agent ? (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Skills">
          {M_SKILLS.map((k) => (
            <Choice key={k.id} on={s.mSkill === k.id} onClick={() => set(s.mSkill === k.id ? { mSkill: null } : { mSkill: k.id, mText: k.prompt })}>
              <Wand2 size={14} className="text-[#6F6C6C]" />
              {k.name}
            </Choice>
          ))}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E8E8E8] pt-3">
        <button type="button" onClick={() => set({ mDialog: "reference" })} className={`rounded-md ${FOCUS}`}>
          <Param icon={<Upload size={14} />} on={s.mRef} caret={false}>
            {s.mRef ? "1 reference" : "Reference"}
          </Param>
        </button>
        {agent ? (
          <Settings />
        ) : (
          <>
            <RatioPop />
            {image ? null : <SecPop />}
            <div className="w-[168px]">
            <DropdownSelect
              size="sm"
              label="Model"
              value={image ? s.mImgModel : s.mModel}
              options={(image ? M_IMAGE_MODELS : M_VIDEO_MODELS) as unknown as { value: string; label: string; hint: string }[]}
              onChange={(v) => set(image ? { mImgModel: v } : { mModel: v })}
            />
            </div>
          </>
        )}
        <button type="button" aria-pressed={s.mKit} onClick={() => { set({ mKit: !s.mKit }); toast(s.mKit ? "Brand Kit off" : "Using LUMEA Brand Kit"); }} className={`rounded-md ${FOCUS}`}>
          <Param icon={<Palette size={14} />} on={s.mKit} caret={false}>
            {s.mKit ? "LUMEA" : "Brand Kit"}
          </Param>
        </button>
        <span className="ml-auto" />
        {agent ? (
          <Btn size="lg" kind="dark" disabled={!canGo} onClick={() => set({ mJob: "plan" })}>
            Plan it · free
          </Btn>
        ) : (
          <MakeBtn cr={price(s)} disabled={!canGo} onClick={make}>
            Generate
          </MakeBtn>
        )}
      </div>
    </section>
  );
}

export function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative h-5 w-9 shrink-0 rounded-full transition ${FOCUS} ${on ? "bg-[#FF5E1A]" : "bg-[#C9C9C9]"}`}>
      <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4" : ""}`} />
    </button>
  );
}

const RATIOS = ["9:16", "1:1", "4:5", "3:4", "16:9"];
function RatioPop() {
  const { s, set } = useStudio();
  const res = s.mMode === "image" ? ["1K", "2K", "4K"] : ["480p", "720p", "1080p"];
  return (
    <Pop label="Ratio and resolution" width={300} trigger={(o) => <Param icon={<RatioIcon r={s.mRatio} />} open={o}>{s.mRatio} · {s.mRes}</Param>}>
      {() => (
        <>
          <p className="mb-2 text-[13px] font-semibold">Ratio</p>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {RATIOS.map((r) => (
              <Choice key={r} on={s.mRatio === r} onClick={() => set({ mRatio: r })} className="h-9">
                <RatioIcon r={r} />
                {r}
              </Choice>
            ))}
          </div>
          <p className="mb-2 text-[13px] font-semibold">Resolution</p>
          <div className="flex gap-1.5">
            {res.map((r) => (
              <Choice key={r} on={s.mRes === r} onClick={() => set({ mRes: r })} className="h-9 flex-1">
                {r}
              </Choice>
            ))}
          </div>
        </>
      )}
    </Pop>
  );
}
function SecPop() {
  const { s, set } = useStudio();
  return (
    <Pop label="Length" width={260} trigger={(o) => <Param icon={<Timer size={14} />} open={o}>{s.mSec}s</Param>}>
      {() => (
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Shorter" disabled={s.mSec <= 4} onClick={() => set({ mSec: s.mSec - 1 })} className={`grid size-8 place-items-center rounded-md border border-[#E8E8E8] disabled:opacity-40 ${FOCUS}`}>
            <Minus size={14} />
          </button>
          <input type="range" min={4} max={30} value={s.mSec} aria-label="Length in seconds" onChange={(e) => set({ mSec: Number(e.target.value) })} className="w-full accent-[#FF5E1A]" />
          <button type="button" aria-label="Longer" disabled={s.mSec >= 30} onClick={() => set({ mSec: s.mSec + 1 })} className={`grid size-8 place-items-center rounded-md border border-[#E8E8E8] disabled:opacity-40 ${FOCUS}`}>
            <Plus size={14} />
          </button>
        </div>
      )}
    </Pop>
  );
}
/** Agent 模式把所有参数收进一个「Creation settings」 */
function Settings() {
  const { s, set } = useStudio();
  return (
    <Pop label="Creation settings" width={320} trigger={(o) => <Param icon={<Settings2 size={14} />} open={o}>Creation settings</Param>}>
      {() => (
        <div className="space-y-3 text-[13px]">
          <div>
            <p className="mb-1.5 font-semibold">Ratio</p>
            <div className="flex flex-wrap gap-1.5">
              {RATIOS.slice(0, 5).map((r) => (
                <Choice key={r} on={s.mRatio === r} onClick={() => set({ mRatio: r })}>
                  {r}
                </Choice>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 font-semibold">Length</p>
            <div className="flex gap-1.5">
              {[8, 15, 30].map((n) => (
                <Choice key={n} on={s.mSec === n} onClick={() => set({ mSec: n })} className="flex-1">
                  {n}s
                </Choice>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 font-semibold">Model</p>
            <p className="leading-5 text-[#6F6C6C]">Picked per shot by the agent. You see it in the plan.</p>
          </div>
        </div>
      )}
    </Pop>
  );
}

/* ---------- 方案 → 批准 ---------- */

function planBeats(total: number, sec: number): Beat[] {
  const w = [0.28, 0.4, 0.32];
  const cut = [0, Math.round(sec * w[0]!), Math.round(sec * (w[0]! + w[1]!)), sec];
  const cr = [Math.round(total * w[0]!), Math.round(total * w[1]!)];
  const all = [...cr, total - cr[0]! - cr[1]!];
  const base = [
    { title: "Hook", desc: "Close on her face, bottle in hand. She says the one thing she stopped doing.", img: VID.lumRed.poster },
    { title: "Show it", desc: "Push in on the label with cut orange behind it.", img: VID.lumMacro.poster },
    { title: "End card", desc: "Bottle on burnt orange with the offer in the empty space above.", img: VID.lumFlat.poster },
  ];
  return base.map((b, i) => ({ ...b, t: `${cut[i]}–${cut[i + 1]}s`, cr: all[i]! }));
}

function PlanDialog() {
  const { s, set, go, spend } = useStudio();
  const total = videoPrice(s.mSec, s.mRes === "2K" ? "720p" : s.mRes, !!s.mAvatar);
  const [beats, setBeats] = useState(() => planBeats(total, s.mSec));
  const agent = s.mMode === "agent";
  return (
    <Dialog
      title="Check the plan before you spend"
      sub={`${s.mSec}s · ${s.mRatio} · ${M_VIDEO_MODELS.find((m) => m.value === s.mModel)!.label} · ${M_STYLES.find((x) => x.id === s.mStyle)!.name}`}
      width={680}
      onClose={() => set({ mJob: "idle" })}
      footer={
        <>
          <Btn size="lg" icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { mJob: "idle", cFrom: { title: "LUMEA serum ad", back: "marketing", nodes: beats.map((b) => ({ ...b })) } })}>
            Open in Canvas
          </Btn>
          <span className="ml-auto text-[13px] text-[#6F6C6C] max-sm:hidden">Nothing charged yet</span>
          <MakeBtn cr={total} onClick={() => spend(total, "ads", () => set({ mJob: "making", mMode: "video" }))}>
            Approve & make
          </MakeBtn>
        </>
      }
    >
      {agent && s.mDeep ? <p className="mb-2 rounded-md bg-[#F7F7F7] px-3 py-2 text-[14px] leading-5">I compared 3 openings. This one wins because the product is on screen by second 4.</p> : null}
      <BeatList beats={beats} onChange={setBeats} />
    </Dialog>
  );
}

const IMG_RESULTS = [IMG.serumHero, IMG.serumShelf, IMG.serumHand, IMG.serumStory];

function Result() {
  const { s, set, go, spend, toast } = useStudio();
  const making = s.mJob === "making";
  const image = s.mMode === "image";
  const p = useProgress(making, 4200, () => set({ mJob: "done" }));
  const done = s.mJob === "done";
  const [extra, setExtra] = useState<string | null>(null);
  const more = (label: string, cr: number) => spend(cr, label, () => { setExtra(label); toast("Added to your queue"); });
  const toCanvas = () => go("canvas", { cFrom: { title: "LUMEA serum ad", back: "marketing", nodes: planBeats(videoPrice(s.mSec, "720p", false), s.mSec).map((b) => ({ ...b, made: true })) } });
  const score: [string, number][] = [["Hook", 92], ["Product on screen", 88], ["Brand match", 95]];
  if (image)
    return (
      <section aria-label="Result" className="sas-in mx-auto mt-6 max-w-[920px]">
        <h2 className="mb-3 text-[18px] font-bold">{making ? "Making 4 images" : "4 images"}</h2>
        <div className="grid grid-cols-4 gap-3 max-sm:grid-cols-2">
          {IMG_RESULTS.map((x, i) => (
            <span key={i} className="relative block aspect-square overflow-hidden rounded-xl bg-[#F5F5F5]">
              {making && p * 4 < i + 1 ? <Shimmer className="absolute inset-0" /> : <Pic src={x} w={480} />}
            </span>
          ))}
        </div>
        {done ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn icon={<Download size={15} />} kind="dark" onClick={() => toast("Download started")}>Download all</Btn>
            <Btn icon={<SquareArrowOutUpRight size={15} />} onClick={toCanvas}>Open in Canvas</Btn>
            <Btn onClick={() => go("mtool", { tool: "sizes", toolJob: "idle" })}>Make every size</Btn>
          </div>
        ) : null}
      </section>
    );
  return (
    <section aria-label="Result" className={`${CARD} sas-in mx-auto mt-6 flex max-w-[920px] gap-6 rounded-2xl p-5 max-sm:flex-col`}>
      <div className="relative aspect-[9/16] w-[240px] shrink-0 overflow-hidden rounded-xl bg-[#F5F5F5]">{done ? <Clip vid={VID.lumRed} controls /> : <Shimmer className="absolute inset-0" />}</div>
      {making ? (
        <div className="flex-1 pt-2">
          <h2 className="text-[18px] font-bold">Making your ad</h2>
          <p className="mt-1 mb-5 text-[14px] leading-6 text-[#6F6C6C]">Usually 2 to 4 minutes. You can keep working or leave this page, it will be in your library.</p>
          <Steps at={p} items={["Opening shot", "Product shots", "Voice and captions", "Checking the label and hands"]} />
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-bold">LUMEA serum, creator hook</h2>
          <p className="mb-4 text-[14px] text-[#6F6C6C]">{s.mSec}s · {s.mRatio} · {s.mRes}</p>
          <dl className="mb-5 space-y-2.5">
            {score.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[130px_1fr_32px] items-center gap-3 text-[14px]">
                <dt className="text-[#6F6C6C]">{k}</dt>
                <dd className="h-1.5 overflow-hidden rounded-full bg-[#F0F0F0]">
                  <span className="block h-full rounded-full bg-[#10A239]" style={{ width: `${v}%` }} />
                </dd>
                <dd className="text-right font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mb-5 flex flex-wrap gap-2">
            <Btn kind="dark" icon={<Download size={15} />} onClick={() => toast("Download started")}>Download</Btn>
            <Btn icon={<Pencil size={15} />} onClick={() => (window.location.href = "/prototypes/hybrid-reel/canvas")}>Open in editor</Btn>
            <Btn icon={<SquareArrowOutUpRight size={15} />} onClick={toCanvas}>Open in Canvas</Btn>
            <Btn onClick={() => toast("Saved to Assets")}>Save</Btn>
          </div>
          <h3 className="mb-2 text-[14px] font-semibold">Take it further</h3>
          <ul className="divide-y divide-[#E8E8E8] border-y border-[#E8E8E8]">
            {([["3 more hooks to test", "hook variants", 126, <Wand2 key="w" size={16} />], ["Localize voice and captions", "a localized version", 40, <Languages key="l" size={16} />]] as const).map(([t, w, c, ic]) => (
              <li key={t} className="flex h-12 items-center gap-3 text-[14px]">
                <span className="text-[#6F6C6C]">{ic}</span>
                <span className="flex-1 font-medium">{t}</span>
                {extra === w ? <Tag tone="green">In queue</Tag> : <Btn size="sm" onClick={() => more(w, c)}>Make · {c} cr</Btn>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Steps({ at, items }: { at: number; items: string[] }) {
  const k = Math.floor(at * items.length);
  return (
    <ol className="space-y-3">
      {items.map((t, i) => (
        <li key={t} className={`flex items-center gap-3 text-[14px] ${i > k ? "text-[#8A8686]" : "text-[#250B03]"}`}>
          <span className={`grid size-5 place-items-center rounded-full ${i < k ? "bg-[#10A239] text-white" : i === k ? "border-2 border-[#FF5E1A]" : "border border-[#C9C9C9]"}`}>{i < k ? <Check size={12} strokeWidth={3} /> : null}</span>
          {t}
        </li>
      ))}
    </ol>
  );
}

/* ---------- 工具入口 ---------- */

function Tools() {
  const { go } = useStudio();
  return (
    <section aria-labelledby="mt-tools" className="mt-14">
      <h2 id="mt-tools" className="mb-4 text-[20px] font-bold">One job at a time</h2>
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-3 xl:grid-cols-5">
        {TOOLS.map((t) => (
          <button key={t.id} type="button" onClick={() => go("mtool", { tool: t.id, toolJob: "idle", toolFrom: "marketing" })} className={`group flex items-center gap-3 rounded-lg p-2 text-left transition hover:bg-[#F5F5F5] ${FOCUS}`}>
            <span className="relative flex h-14 w-[68px] shrink-0 overflow-hidden rounded-md bg-[#F5F5F5]">
              <span className="block h-full w-1/2 overflow-hidden"><Pic src={t.from} w={160} /></span>
              <span className="block h-full w-1/2 overflow-hidden border-l-2 border-white"><Pic src={t.to} w={160} style={t.id === "reframe" ? { objectPosition: "62% 50%" } : undefined} /></span>
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] leading-5 font-semibold">{t.name}</span>
              <Cr n={t.base} className="text-[12px] text-[#6F6C6C]" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- 作品墙 ---------- */

function Wall() {
  const { s, set } = useStudio();
  const list = TEMPLATES.filter((t) => s.mCat === "all" || t.cat === s.mCat);
  return (
    <section aria-labelledby="mt-wall" className="mt-14">
      <h2 id="mt-wall" className="text-[20px] font-bold">Remake one with your product</h2>
      <div className="sticky top-0 z-20 mb-4 border-b border-[#E8E8E8] bg-white">
        <Tabs label="Template type" value={s.mCat} options={TPL_CATS} onChange={(v) => set({ mCat: v })} />
      </div>
      <div className="columns-2 gap-4 md:columns-3 xl:columns-5">
        {list.map((t) => (
          <button key={t.id} type="button" data-hover onClick={() => set({ mTpl: t.id })} className={`group mb-5 block w-full break-inside-avoid rounded-xl text-left ${FOCUS}`}>
            <span className="relative block overflow-hidden rounded-xl bg-[#F5F5F5]" style={{ aspectRatio: t.ratio.replace(":", "/") }}>
              <TplView t={t} />
              <span className="absolute inset-x-2 bottom-2 flex h-9 translate-y-1 items-center justify-center rounded-md bg-white text-[14px] font-semibold opacity-0 shadow-[0_4px_12px_rgb(37_11_3/0.16)] transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">Use this</span>
            </span>
            <span className="mt-2 block truncate text-[14px] leading-5 font-semibold">{t.name}</span>
            <span className="flex items-center gap-2 text-[12px] leading-[18px] text-[#6F6C6C]">
              {t.ratio}
              {t.sec ? ` · ${t.sec}s` : ""}
              <Cr n={t.cr} className="ml-auto" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
const TplView = ({ t, big }: { t: Tpl; big?: boolean }) => (t.vid ? <Clip vid={t.vid} auto={big} /> : <Pic src={t.img!} w={big ? 900 : 520} />);

function TemplateDialog() {
  const { s, set, go, spend, toast } = useStudio();
  const t = TPL[s.mTpl!]!;
  const [prod, setProd] = useState(s.mProducts[0] ?? null);
  const [face, setFace] = useState<string | null>(null);
  const [ratio, setRatio] = useState(t.ratio);
  const [more, setMore] = useState(false);
  const [job, setJob] = useState<"idle" | "making" | "done">("idle");
  const p = useProgress(job === "making", 3200, () => setJob("done"));
  const need = t.slots.includes("Product") ? prod : true;
  const others = TEMPLATES.filter((x) => x.id !== t.id && x.cat === t.cat).slice(0, 5);
  const opts = useMemo(() => [...new Set([t.ratio, "9:16", "1:1", "16:9"])], [t.ratio]);
  return (
    <Dialog
      title={t.name}
      sub="Same framing, light and pacing, with your own product in it"
      width={920}
      onClose={() => set({ mTpl: null })}
      footer={
        <>
          <Btn size="lg" icon={<SquareArrowOutUpRight size={15} />} onClick={() => go("canvas", { mTpl: null, cFrom: { title: t.name, back: "marketing", nodes: [{ title: t.name, desc: `Template · ${t.ratio}`, img: t.img ?? t.vid!.poster, cr: 0, made: true }, { title: "Your version", desc: `${prod ? PRODUCT[prod]!.name : "Your product"} in the same shot`, img: prod ? PRODUCT[prod]!.img : IMG.serumWhite, cr: t.cr }] } })}>
            Open as canvas
          </Btn>
          <span className="ml-auto" />
          {job === "done" ? (
            <Btn size="lg" kind="dark" onClick={() => { set({ mTpl: null }); toast("Saved to Assets"); }}>Save and close</Btn>
          ) : (
            <MakeBtn cr={t.cr} disabled={!need || job === "making"} onClick={() => spend(t.cr, "remakes", () => setJob("making"))}>
              {job === "making" ? `Making ${Math.round(p * 100)}%` : "Generate"}
            </MakeBtn>
          )}
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {t.slots.includes("Product") ? (
            <div>
              <p className="mb-2 text-[14px] font-semibold">Swap the product <span className="font-normal text-[#6F6C6C]">· replaces: {t.product}</span></p>
              <div className="flex flex-wrap gap-2">
                {PRODUCTS.slice(0, 6).map((x) => (
                  <button key={x.id} type="button" aria-pressed={prod === x.id} aria-label={x.name} title={x.name} onClick={() => setProd(x.id)} className={`size-[68px] overflow-hidden rounded-lg border-2 ${FOCUS} ${prod === x.id ? "border-[#FF5E1A]" : "border-transparent"}`}>
                    <Pic src={x.img} w={160} />
                  </button>
                ))}
                <button type="button" aria-label="Upload a product" onClick={() => toast("Opens the file picker")} className={`grid size-[68px] place-items-center rounded-lg border border-[#E8E8E8] bg-[#F7F7F7] text-[#6F6C6C] hover:bg-[#F0F0F0] ${FOCUS}`}><Plus size={18} /></button>
              </div>
            </div>
          ) : null}
          {t.slots.includes("Character") ? (
            <div>
              <p className="mb-2 text-[14px] font-semibold">Swap the person <span className="font-normal text-[#6F6C6C]">· optional</span></p>
              <div className="flex flex-wrap gap-2">
                {AVATARS.filter((a) => a.tab === "avatars" && !a.expired).slice(0, 6).map((x) => (
                  <button key={x.id} type="button" aria-pressed={face === x.id} aria-label={x.name} title={x.name} onClick={() => setFace(face === x.id ? null : x.id)} className={`size-[68px] overflow-hidden rounded-lg border-2 ${FOCUS} ${face === x.id ? "border-[#FF5E1A]" : "border-transparent"}`}>
                    <Pic src={x.img} w={160} style={{ objectPosition: "50% 15%" }} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-2 text-[14px] font-semibold">Ratio</p>
              <DropdownSelect size="md" label="Ratio" value={ratio} onChange={setRatio} options={opts.map((r) => ({ value: r, label: r === t.ratio ? `${r} · original` : r }))} icon={(r) => <RatioIcon r={r} />} className="w-full" />
            </div>
            <div>
              <p className="mb-2 text-[14px] font-semibold">Model</p>
              <DropdownSelect size="md" label="Model" value="m" onChange={() => {}} options={[{ value: "m", label: t.sec ? "Seedance 2.5 · 720p" : "Seedream 5.0 Pro · 2K", hint: "Best match for this template" }]} className="w-full" />
            </div>
          </div>
          <div>
            <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={`rounded text-[14px] font-semibold text-[#C2410C] hover:underline ${FOCUS}`}>{more ? "Hide other templates" : "Switch template"}</button>
            {more ? (
              <div className="mt-2 grid grid-cols-5 gap-2">
                {others.map((o) => (
                  <button key={o.id} type="button" title={o.name} aria-label={o.name} onClick={() => { set({ mTpl: o.id }); setRatio(o.ratio); setJob("idle"); }} className={`aspect-[3/4] overflow-hidden rounded-lg ${FOCUS}`}><Pic src={o.img ?? o.vid!.poster} w={200} /></button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="grid min-h-[380px] place-items-center rounded-xl bg-[#F7F7F7] p-4">
          <span className="relative block max-h-[440px] overflow-hidden rounded-lg" style={{ aspectRatio: t.ratio.replace(":", "/"), ...(Number(t.ratio.split(":")[0]) > Number(t.ratio.split(":")[1]) ? { width: "100%" } : { height: 430 }) }}>
            {job === "making" ? <Shimmer className="absolute inset-0" /> : <TplView key={t.id} t={t} big />}
            {job === "done" && prod ? <span className="absolute right-2 bottom-2 flex h-9 items-center gap-2 rounded-md bg-white pr-3 pl-1 text-[12px] font-semibold shadow"><span className="size-7 overflow-hidden rounded"><Pic src={PRODUCT[prod]!.img} w={80} /></span>Swapped in</span> : null}
          </span>
        </div>
      </div>
    </Dialog>
  );
}

/* ---------- 选择弹窗 ---------- */

function StyleDialog() {
  const { s, set } = useStudio();
  return (
    <Dialog title="Pick a style" sub="Sets the shots, pacing and camera. Your product and words stay yours." width={920} onClose={() => set({ mDialog: null })}>
      <div className="grid grid-cols-3 items-start gap-3 sm:grid-cols-5 lg:grid-cols-7">
        {M_STYLES.map((x) => (
          <button key={x.id} type="button" data-hover aria-pressed={s.mStyle === x.id} onClick={() => set({ mStyle: x.id, mDialog: null })} className={`rounded-lg text-left ${FOCUS}`}>
            <span className={`relative block aspect-[3/4] overflow-hidden rounded-lg ${s.mStyle === x.id ? "ring-2 ring-[#FF5E1A]" : ""}`}>
              {x.vid ? <Clip vid={x.vid} /> : <Pic src={x.cover} w={260} />}
              {s.mStyle === x.id ? <Picked /> : null}
            </span>
            <span className="mt-1.5 block text-[13px] leading-[18px] font-medium">{x.name}</span>
          </button>
        ))}
      </div>
    </Dialog>
  );
}

export function ProductDialog() {
  const { s, set, toast } = useStudio();
  const [from, setFrom] = useState<string>("Brand Kit");
  const [sel, setSel] = useState(s.mProducts);
  const max = s.route === "mtool" ? 1 : 3;
  const flip = (id: string) => (sel.includes(id) ? setSel(sel.filter((x) => x !== id)) : max === 1 ? setSel([id]) : sel.length >= max ? toast("You can use up to 3 products in one ad") : setSel([...sel, id]));
  return (
    <Dialog
      title={max === 1 ? "Choose a product" : "Choose up to 3 products"}
      width={720}
      onClose={() => set({ mDialog: null })}
      footer={
        <>
          <span className="text-[14px] text-[#6F6C6C]">{sel.length} of {max} selected</span>
          <Btn size="lg" kind="dark" className="ml-auto" onClick={() => set({ mProducts: sel, mDialog: null })}>Done</Btn>
        </>
      }
    >
      <Tabs label="Product source" value={from} onChange={setFrom} options={[{ id: "Brand Kit", label: "Brand Kit" }, { id: "Shopify", label: "Shopify" }, { id: "Upload", label: "Uploaded" }]} />
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {PRODUCTS.filter((p) => p.from === from).map((p) => (
          <button key={p.id} type="button" aria-pressed={sel.includes(p.id)} onClick={() => flip(p.id)} className={`rounded-lg text-left ${FOCUS}`}>
            <span className={`relative block aspect-square overflow-hidden rounded-lg bg-[#F5F5F5] ${sel.includes(p.id) ? "ring-2 ring-[#FF5E1A]" : ""}`}>
              <Pic src={p.img} w={320} />
              {sel.includes(p.id) ? <Picked /> : null}
            </span>
            <span className="mt-1.5 block truncate text-[14px] font-semibold">{p.name}</span>
            <span className="block truncate text-[12px] text-[#6F6C6C]">{p.note}</span>
          </button>
        ))}
        {from === "Upload" ? (
          <button type="button" onClick={() => toast("Opens the file picker")} className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-[#E8E8E8] bg-[#F7F7F7] text-[14px] font-medium hover:bg-[#F0F0F0] ${FOCUS}`}>
            <Upload size={20} className="text-[#6F6C6C]" />
            Upload photos
          </button>
        ) : null}
      </div>
    </Dialog>
  );
}

function AvatarDialog() {
  const { s, set, toast } = useStudio();
  const [tab, setTab] = useState<"avatars" | "subjects">("avatars");
  const [who, setWho] = useState<"official" | "mine" | "fav">("official");
  const [fav, setFav] = useState<string[]>(["maya", "rosa"]);
  const list = AVATARS.filter((a) => a.tab === tab && (tab === "subjects" || (who === "fav" ? fav.includes(a.id) : a.owner === who)));
  return (
    <Dialog title="Who is in the ad?" width={720} onClose={() => set({ mDialog: null })}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Type" value={tab} onChange={setTab} options={[{ id: "avatars", label: "Avatars" }, { id: "subjects", label: "Subjects" }]} />
        {tab === "avatars" ? <Seg size="sm" label="Whose" value={who} onChange={setWho} options={[{ value: "official", label: "Official" }, { value: "mine", label: "Mine" }, { value: "fav", label: "Favourites" }]} /> : null}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-5">
        {tab === "avatars" && who !== "fav" ? (
          <button type="button" onClick={() => set({ mAvatar: null, mDialog: null })} className={`rounded-lg text-left ${FOCUS}`}>
            <span className={`grid aspect-[3/4] place-items-center rounded-lg bg-[#F5F5F5] text-[14px] text-[#6F6C6C] ${!s.mAvatar ? "ring-2 ring-[#FF5E1A]" : ""}`}>No one</span>
            <span className="mt-1.5 block text-[14px] font-semibold">Product only</span>
          </button>
        ) : null}
        {list.map((a) => (
          <div key={a.id} className="relative">
            <button type="button" aria-pressed={s.mAvatar === a.id} onClick={() => (a.expired ? toast("This permission ended. Renew it to use Zoe again.") : set({ mAvatar: a.id, mDialog: null }))} className={`block w-full rounded-lg text-left ${FOCUS}`}>
              <span className={`relative block aspect-[3/4] overflow-hidden rounded-lg bg-[#F5F5F5] ${s.mAvatar === a.id ? "ring-2 ring-[#FF5E1A]" : ""}`}>
                <Pic src={a.img} w={280} style={{ objectPosition: "50% 15%", ...(a.expired ? { filter: "grayscale(1)", opacity: 0.5 } : {}) }} />
              </span>
              <span className="mt-1.5 block truncate text-[14px] font-semibold">{a.name}</span>
              {a.until ? <span className={`block text-[12px] ${a.expired ? "font-medium text-[#C93D1C]" : "text-[#6F6C6C]"}`}>{a.expired ? "Permission ended" : "Permission until"} {a.until}</span> : null}
            </button>
            {a.tab === "avatars" ? (
              <button type="button" aria-pressed={fav.includes(a.id)} aria-label={`Favourite ${a.name}`} onClick={() => setFav(fav.includes(a.id) ? fav.filter((x) => x !== a.id) : [...fav, a.id])} className={`absolute top-2 left-2 grid size-7 place-items-center rounded-md bg-white/90 text-[15px] leading-none ${FOCUS} ${fav.includes(a.id) ? "text-[#FF5E1A]" : "text-[#6F6C6C]"}`}>{fav.includes(a.id) ? "★" : "☆"}</button>
            ) : null}
          </div>
        ))}
      </div>
    </Dialog>
  );
}

function ReferenceDialog() {
  const { s, set } = useStudio();
  const [url, setUrl] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const add = () => set({ mRef: true, mDialog: null });
  return (
    <Dialog
      title="Add a reference"
      sub="We follow its pacing and framing. People, logos and music are never copied."
      width={520}
      onClose={() => set({ mDialog: null })}
      footer={
        <>
          {s.mRef ? <Btn size="lg" onClick={() => set({ mRef: false, mDialog: null })}>Remove reference</Btn> : null}
          <Btn size="lg" kind="dark" className="ml-auto" disabled={!/^https?:\/\/\S+\.\S+/.test(url)} onClick={add}>Add link</Btn>
        </>
      }
    >
      <label className="mb-1.5 block text-[14px] font-semibold" htmlFor="ref-url">Video or image link</label>
      <input id="ref-url" ref={input} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="h-10 w-full rounded-md border border-[#E8E8E8] px-3 text-[14px] outline-none placeholder:text-[#757171] focus:border-[#FF5E1A] focus:ring-[3px] focus:ring-[#FF5E1A]/12" />
      <button type="button" onClick={add} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E8E8] bg-[#F7F7F7] py-6 text-[14px] font-semibold hover:bg-[#F0F0F0] ${FOCUS}`}>
        <Upload size={18} className="text-[#6F6C6C]" /> Or upload a file
      </button>
    </Dialog>
  );
}
