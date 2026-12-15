"use client";

/* #107 单项工具页：左边设置，右边素材库(历史 / 商品 / 人物 / 模板)。10 个工具共用一个页面，设置项由 data.ts 的 fields 决定 */

import { useEffect, useState } from "react";
import { ArrowLeftRight, Download, Info, SquareArrowOutUpRight, Upload, X } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { AVATARS, PRODUCT, PRODUCTS, TEMPLATES, TOOL, TOOLS, type Field, type Tool } from "./data";
import { IMG, VID } from "./media";
import { useProgress, useStudio } from "./store";
import { ProductDialog } from "./marketing";
import { Btn, Choice, Clip, Cr, FOCUS, MakeBtn, Pic, Picked, Pop, Seg, Shimmer, Tabs } from "./ui";

/** 图片套装里三种没有现成图的类型，用真实商品图 + 排版画出来 */
export function SetTile({ img, w = 480 }: { img: string; w?: number }) {
  if (img === "ba")
    return (
      <span className="absolute inset-0 grid grid-cols-2">
        {["Before", "After"].map((t, i) => (
          <span key={t} className="relative block overflow-hidden">
            <Pic src={VID.lumMirror.poster} w={w} style={i ? undefined : { filter: "saturate(.45) brightness(.86)" }} />
            <span className="absolute inset-x-0 bottom-0 bg-white py-1 text-center text-[11px] font-semibold">{t}</span>
          </span>
        ))}
      </span>
    );
  if (img === "size")
    return (
      <span className="absolute inset-0 bg-white">
        <Pic src={IMG.serumWhite} w={w} />
        <span className="absolute top-[22%] right-[16%] bottom-[16%] w-px bg-[#250B03]" />
        <span className="absolute top-1/2 right-[3%] -translate-y-1/2 text-[11px] font-semibold">10 cm</span>
        <span className="absolute right-[34%] bottom-[7%] left-[34%] h-px bg-[#250B03]" />
        <span className="absolute inset-x-0 bottom-[1%] text-center text-[11px] font-semibold">3.4 cm</span>
      </span>
    );
  if (img === "spec")
    return (
      <span className="absolute inset-0 flex flex-col justify-center gap-[5%] bg-[#FFF3E8] px-[9%] text-[11px] leading-tight">
        <b className="text-[14px]">LUMEA Glow Serum</b>
        {[["Size", "30 ml"], ["Active", "15% Vitamin C"], ["Skin type", "All"], ["Use", "Morning"]].map(([a, b]) => (
          <span key={a} className="flex justify-between gap-2 border-t border-[#250B03]/20 pt-[4%]">
            <span className="text-[#6F6C6C]">{a}</span>
            <b className="text-right font-semibold">{b}</b>
          </span>
        ))}
      </span>
    );
  return <Pic src={img} w={w} style={img === IMG.serumSale ? { objectPosition: "50% 12%" } : undefined} />;
}

const DEMO_PRODUCT: Record<string, string> = { remake: "shoe", swap: "can", photo: "perfume" };

type Vals = Record<string, string | string[]>;
const initVals = (t: Tool): Vals =>
  Object.fromEntries(t.fields.flatMap((f): [string, string | string[]][] => (f.k === "seg" ? [[f.id, f.options[0]!]] : f.k === "select" ? [[f.id, f.options[0]!.value]] : f.k === "types" || f.k === "multi" ? [[f.id, f.def]] : f.k === "text" ? [[f.id, ""]] : [])));
const costOf = (t: Tool, v: Vals) => (t.id === "set" ? (v.types as string[]).length * t.base : v.langs ? (v.langs as string[]).length * t.base : t.base);

function FieldRow({ f, v, put }: { f: Field; v: Vals; put: (k: string, x: string | string[]) => void }) {
  const { s, set, toast } = useStudio();
  const head = (t: string, extra?: string) => (
    <p className="mb-2 text-[14px] font-semibold">
      {t}
      {extra ? <span className="font-normal text-[#6F6C6C]"> · {extra}</span> : null}
    </p>
  );
  if (f.k === "product") {
    const p = s.mProducts[0] ? PRODUCT[s.mProducts[0]] : null;
    return (
      <div>
        {head(f.label)}
        <button type="button" onClick={() => set({ mDialog: "product" })} className={`flex w-full items-center gap-3 rounded-xl border border-[#E8E8E8] p-2 text-left hover:bg-[#F5F5F5] ${FOCUS}`}>
          <span className="block size-16 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5]">{p ? <Pic src={p.img} w={160} /> : null}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold">{p?.name ?? "Choose a product"}</span>
            <span className="block text-[12px] text-[#6F6C6C]">{p?.note ?? f.hint}</span>
          </span>
          <span className="pr-2 text-[13px] font-semibold text-[#C2410C]">Change</span>
        </button>
      </div>
    );
  }
  if (f.k === "source")
    return (
      <div>
        {head(f.label, f.hint)}
        <div className="flex items-center gap-3 rounded-xl border border-[#E8E8E8] p-2">
          <span className="block size-16 shrink-0 overflow-hidden rounded-lg">
            <Pic src={f.img} w={160} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{f.name}</span>
          <Btn size="sm" icon={<Upload size={13} />} onClick={() => toast("Opens the file picker")}>
            Replace
          </Btn>
        </div>
      </div>
    );
  if (f.k === "seg")
    return (
      <div>
        {head(f.label)}
        <div className="flex flex-wrap gap-1.5">
          {f.options.map((o) => (
            <Choice key={o} on={v[f.id] === o} onClick={() => put(f.id, o)} className="h-9 flex-auto whitespace-nowrap">
              {o}
            </Choice>
          ))}
        </div>
      </div>
    );
  if (f.k === "select")
    return (
      <div>
        {head(f.label)}
        <DropdownSelect label={f.label} value={v[f.id] as string} options={f.options} onChange={(x) => put(f.id, x)} className="w-full" />
        <p className="mt-1.5 text-[12px] leading-[18px] text-[#6F6C6C]">{f.options.find((o) => o.value === v[f.id])?.hint}</p>
      </div>
    );
  if (f.k === "multi" || f.k === "types") {
    const cur = v[f.id] as string[];
    const flip = (x: string) => put(f.id, cur.includes(x) ? (cur.length > 1 ? cur.filter((y) => y !== x) : cur) : [...cur, x]);
    if (f.k === "multi")
      return (
        <div>
          {head(f.label, `${cur.length} selected`)}
          <div className="flex flex-wrap gap-1.5">
            {f.options.map((o) => (
              <Choice key={o} on={cur.includes(o)} onClick={() => flip(o)} className="h-9">
                {o}
              </Choice>
            ))}
          </div>
        </div>
      );
    return (
      <div>
        {head(f.label, `${cur.length} selected`)}
        <div className="grid grid-cols-3 items-start gap-2">
          {f.options.map((o) => (
            <button key={o.name} type="button" aria-pressed={cur.includes(o.name)} onClick={() => flip(o.name)} className={`rounded-lg text-left ${FOCUS}`}>
              <span className={`relative block aspect-square overflow-hidden rounded-lg bg-[#F5F5F5] [&>span]:overflow-hidden ${cur.includes(o.name) ? "ring-2 ring-[#FF5E1A]" : ""}`}>
                <SetTile img={o.img} w={240} />
                {cur.includes(o.name) ? <Picked /> : null}
              </span>
              <span className="mt-1 block text-[12px] leading-4">{o.name}</span>
            </button>
          ))}
        </div>
        {cur.includes("Before / after") ? (
          <p className="mt-2 flex gap-1.5 text-[12px] leading-[18px] text-[#6F6C6C]">
            <Info size={14} className="mt-0.5 shrink-0" /> Before / after uses two photos you upload. We don&apos;t invent results.
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={`f-${f.id}`} className="mb-2 block text-[14px] font-semibold">
        {f.label} <span className="font-normal text-[#6F6C6C]">· optional</span>
      </label>
      <textarea id={`f-${f.id}`} value={v[f.id] as string} onChange={(e) => put(f.id, e.target.value)} placeholder={f.placeholder} className="h-[72px] w-full resize-none rounded-md border border-[#E8E8E8] px-3 py-2 text-[14px] leading-5 outline-none placeholder:text-[#757171] focus:border-[#FF5E1A] focus:ring-[3px] focus:ring-[#FF5E1A]/12" />
    </div>
  );
}

export function ToolPage() {
  const { s } = useStudio();
  return <Inner key={s.tool} />;
}

function Inner() {
  const { s, set, go, spend } = useStudio();
  const t = TOOL[s.tool]!;
  const [v, setV] = useState<Vals>(() => initVals(t));
  const [kind, setKind] = useState<"Video" | "Image" | "AI">(t.kind);
  const cost = costOf(t, v);
  /* 每个工具的示例结果是固定的，默认商品跟着示例走，两边才对得上 */
  useEffect(() => set({ mProducts: [DEMO_PRODUCT[t.id] ?? "serum"] }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const making = s.toolJob === "making";
  const canvas = () => go("canvas", { cFrom: { title: t.name, back: "mtool", nodes: [{ title: "Source", desc: "What you started from", img: t.from, cr: 0, made: true }, { title: t.name, desc: t.desc, img: t.to, cr: cost, made: s.toolJob === "done" }] } });
  return (
    <div className="flex border-t border-[#E8E8E8] max-lg:flex-col">
      <aside className="flex w-full shrink-0 flex-col border-r border-[#E8E8E8] lg:sticky lg:top-0 lg:h-[calc(100dvh-72px)] lg:w-[400px]">
        <div className="flex items-center gap-2 px-5 pt-4 pb-3">
          <Seg
            size="sm"
            label="Tool type"
            value={kind}
            onChange={(k) => {
              setKind(k);
              /* Video / Image 回到工作室对应模式;AI tools 留在本页 */
              if (k !== "AI") go("marketing", { mMode: k === "Video" ? "video" : "image", mJob: "idle" });
            }}
            options={[{ value: "Video", label: "Video" }, { value: "Image", label: "Image" }, { value: "AI", label: "AI tools" }]}
          />
          <button type="button" aria-label="Close tool" onClick={() => go(s.toolFrom)} className={`ml-auto grid size-8 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${FOCUS}`}>
            <X size={18} />
          </button>
        </div>
        <div className="px-5 pb-4">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] leading-7 font-bold">{t.name}</h1>
            <Pop
              label="Switch tool"
              width={300}
              trigger={(o) => (
                <span title="Switch tool" className={`grid size-8 place-items-center rounded-md text-[#6F6C6C] hover:bg-[#F5F5F5] ${o ? "bg-[#F5F5F5]" : ""}`}>
                  <ArrowLeftRight size={16} />
                </span>
              )}
            >
              {(close) => (
                <div className="max-h-[360px] overflow-y-auto">
                  {TOOLS.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => {
                        close();
                        set({ tool: x.id, toolJob: "idle" });
                      }}
                      className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-[14px] hover:bg-[#F5F5F5] ${FOCUS} ${x.id === t.id ? "font-semibold" : ""}`}
                    >
                      <span className="block size-9 overflow-hidden rounded">
                        <Pic src={x.to} w={80} />
                      </span>
                      <span className="flex-1">{x.name}</span>
                      <Cr n={x.base} className="text-[12px] text-[#6F6C6C]" />
                    </button>
                  ))}
                </div>
              )}
            </Pop>
          </div>
          <p className="text-[14px] text-[#6F6C6C]">{t.desc}</p>
        </div>
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pt-1 pb-6">
          {t.fields.map((f, i) => (
            <FieldRow key={i} f={f} v={v} put={(k, x) => setV((o) => ({ ...o, [k]: x }))} />
          ))}
        </div>
        <div className="border-t border-[#E8E8E8] px-5 py-4">
          <MakeBtn cr={cost} disabled={making} className="w-full" onClick={() => spend(cost, t.name.toLowerCase(), () => set({ toolJob: "making" }))}>
            {making ? "Making" : t.id === "set" ? `Make ${(v.types as string[]).length} images` : "Generate"}
          </MakeBtn>
        </div>
      </aside>
      <Library t={t} v={v} canvas={canvas} />
      {s.mDialog === "product" ? <ProductDialog /> : null}
    </div>
  );
}

function Library({ t, v, canvas }: { t: Tool; v: Vals; canvas: () => void }) {
  const { s, set, toast, go } = useStudio();
  const [tab, setTab] = useState("history");
  const making = s.toolJob === "making";
  const p = useProgress(making, 4000, () => set({ toolJob: "done" }));
  const items = t.id === "set" ? t.result.filter((r) => (v.types as string[]).includes(r.name)) : v.langs && t.id === "itrans" ? t.result.filter((r) => (v.langs as string[]).includes(r.name)) : v.langs ? (v.langs as string[]).map((name) => ({ ...t.result[0]!, name })) : v.sizes ? t.result.filter((r) => (v.sizes as string[]).some((x) => r.name.startsWith(x + " "))) : t.result;
  const reframe = t.id === "reframe" ? String(v.ratio).replace(":", "/") : null;
  return (
    <section aria-label="Library" className="min-w-0 flex-1 px-6 pt-2 pb-20">
      <div className="mb-5 border-b border-[#E8E8E8]">
        <Tabs label="Library" value={tab} onChange={setTab} options={[{ id: "history", label: "History" }, { id: "products", label: "Products" }, { id: "avatars", label: "Avatars" }, { id: "templates", label: "Templates" }]} />
      </div>
      {tab === "history" ? (
        s.toolJob === "idle" ? (
          <div className="mx-auto max-w-[520px] pt-10 text-center">
            <div data-hover className="relative mx-auto flex h-[260px] overflow-hidden rounded-xl">
              <span className="relative block w-1/2 overflow-hidden"><Pic src={t.from} w={560} /></span>
              <span className="relative block w-1/2 overflow-hidden border-l-4 border-white">{t.toVid ? <Clip vid={t.toVid} auto /> : <Pic src={t.to} w={560} />}</span>
            </div>
            <p className="mt-4 text-[16px] font-semibold">Left goes in, right comes out</p>
            <p className="mt-1 text-[14px] leading-6 text-[#6F6C6C]">Your results will show here and in Assets.</p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold">{making ? `Making ${t.name.toLowerCase()}` : "Just now"}</h2>
              {making ? <span className="text-[14px] text-[#6F6C6C] tabular-nums">{Math.round(p * 100)}%</span> : (
                <span className="ml-auto flex gap-2">
                  <Btn icon={<SquareArrowOutUpRight size={14} />} onClick={canvas}>Open in Canvas</Btn>
                  <Btn kind="dark" icon={<Download size={14} />} onClick={() => toast("Download started")}>{items.length > 1 ? "Download all" : "Download"}</Btn>
                </span>
              )}
            </div>
            <div className={items.length > 2 ? "grid grid-cols-2 gap-4 xl:grid-cols-3" : "flex flex-wrap gap-4"}>
              {items.map((r, i) => {
                const ready = !making || p * items.length >= i + 1;
                const ratio = t.id === "set" ? "1/1" : t.id === "sizes" ? r.name.split(" ")[0]!.replace(":", "/") : reframe ?? (r.vid ? `${r.vid.w}/${r.vid.h}` : t.id === "swap" || r.name.startsWith("16:9") ? "16/9" : t.id === "poster" ? "4/5" : "9/16");
                const wide = Number(ratio.split("/")[0]) > Number(ratio.split("/")[1]);
                return (
                  <figure key={r.name} style={items.length > 2 ? undefined : { width: wide ? 560 : 280 }} className="max-w-full">
                    <span className="relative block overflow-hidden rounded-xl bg-[#F5F5F5]" style={{ aspectRatio: ratio }}>
                      {!ready ? <Shimmer className="absolute inset-0" /> : r.vid ? <Clip vid={r.vid} controls /> : <SetTile img={r.img!} w={700} />}
                    </span>
                    <figcaption className="mt-1.5 text-[14px] font-medium">{r.name}</figcaption>
                  </figure>
                );
              })}
            </div>
          </>
        )
      ) : tab === "products" ? (
        <div className="grid grid-cols-3 gap-4 xl:grid-cols-5">
          {PRODUCTS.map((x) => (
            <button key={x.id} type="button" onClick={() => { set({ mProducts: [x.id] }); toast(`Using ${x.name}`); }} className={`rounded-lg text-left ${FOCUS}`}>
              <span className={`relative block aspect-square overflow-hidden rounded-lg bg-[#F5F5F5] ${s.mProducts[0] === x.id ? "ring-2 ring-[#FF5E1A]" : ""}`}><Pic src={x.img} w={320} /></span>
              <span className="mt-1.5 block truncate text-[14px] font-semibold">{x.name}</span>
              <span className="block text-[12px] text-[#6F6C6C]">{x.from}</span>
            </button>
          ))}
        </div>
      ) : tab === "avatars" ? (
        <div className="grid grid-cols-3 gap-4 xl:grid-cols-5">
          {AVATARS.filter((a) => a.tab === "avatars" && !a.expired).map((x) => (
            <button key={x.id} type="button" onClick={() => go("marketing", { mAvatar: x.id, mMode: "video" })} className={`rounded-lg text-left ${FOCUS}`}>
              <span className="relative block aspect-[3/4] overflow-hidden rounded-lg"><Pic src={x.img} w={320} style={{ objectPosition: "50% 15%" }} /></span>
              <span className="mt-1.5 block text-[14px] font-semibold">{x.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="columns-3 gap-4 xl:columns-5">
          {TEMPLATES.filter((x) => (t.kind === "Video" ? x.vid : x.img)).map((x) => (
            <button key={x.id} type="button" data-hover onClick={() => go("marketing", { mTpl: x.id })} className={`mb-4 block w-full break-inside-avoid rounded-lg text-left ${FOCUS}`}>
              <span className="relative block overflow-hidden rounded-lg bg-[#F5F5F5]" style={{ aspectRatio: x.ratio.replace(":", "/") }}>{x.vid ? <Clip vid={x.vid} /> : <Pic src={x.img!} w={400} />}</span>
              <span className="mt-1.5 block truncate text-[14px] font-medium">{x.name}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
