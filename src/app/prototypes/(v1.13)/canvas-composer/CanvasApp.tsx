"use client";

/* v1.13 画布 + 新输入框。画布能拖、能缩放、能点节点;输入框用屏幕尺寸,不跟着画布缩放变大变小。
   选中节点时如果下方放不下输入框,画布自己往上移,输入框不再翻到节点上面去。 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as PE } from "react";
import { ArrowUpFromLine, AudioLines, Box, Captions, Copy, Download, Film, FolderOpen, Gift, Heart, Image as ImageIcon, Keyboard, Loader2, MessageCircle, MessageSquareText, Minus, Play, Plus, Redo2, Route, Trash2, Undo2, UserRound, UsersRound, Video } from "lucide-react";
import { Avatar, GRAD, IconBtn } from "../../(v1.12.2)/feedback-fixes/kit";
import Composer, { COMPOSER_W } from "./Composer";
import { addable, byId, changeAssets, eff, fmtSecs, labelled, limitOf, MODE, newDraft, type Asset, type Draft, type Kind, type Slot } from "./data";
import { CreditIcon, FLOAT, FOCUS, Thumb } from "./parts";
import { AVATARS, LIBRARY, RESULT, START, type CNode } from "./scenes";

const TOP = 56;
const BOTTOM = 60;
const GAP = 12;

function sizeOf(n: CNode): [number, number] {
  if (n.media === "audio") return [260, 116];
  /* 还没生成的节点尺寸固定(照 UAT:图片方形、视频 16:9、同高),改比例不跟着变;生成后按成片比例(2026-12-15 Monica) */
  if (!n.asset && !n.ratio) return n.media === "image" ? [166, 166] : [296, 166];
  const r = n.ratio ?? (n.draft && n.draft.ratio !== "Auto" ? n.draft.ratio : "16:9");
  const [a, b] = r.split(":").map(Number);
  const k = Math.sqrt((n.small ? 20000 : 48000) / (a * b));
  return [Math.round(a * k), Math.round(b * k)];
}

export type SceneProps = { nodes?: CNode[]; selected?: string; open?: string; pick?: Slot; balance?: number; view?: { x: number; y: number; z: number } };

export default function CanvasApp({ nodes: init = START, selected = "v2", open, pick, balance = 5941, view: v0 = { x: 0, y: 0, z: 1 } }: SceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<[number, number]>([1280, 800]);
  const [nodes, setNodes] = useState(init);
  const [sel, setSel] = useState<string | null>(selected || null);
  const [view, setView] = useState(v0);
  const [glide, setGlide] = useState(false);
  const [ch, setCh] = useState(190);
  const [picking, setPicking] = useState<{ node: string; slot: Slot } | null>(pick ? { node: selected, slot: pick } : null);
  const drag = useRef<{ id?: string; x: number; y: number; moved: boolean } | null>(null);
  const [W, H] = box;

  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(() => setBox([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const node = nodes.find((n) => n.id === sel);
  const [nw, nh] = node ? sizeOf(node) : [0, 0];

  /* 给输入框腾位置:先看要不要缩小一点,再上下左右移到能完整看到节点 + 输入框 */
  const fitted = useRef<string | null>(null);
  useEffect(() => {
    if (!node || drag.current?.moved) return;
    const need = node.draft ? ch + GAP : 0;
    const key = `${node.id}${node.asset ? "+" : ""}`; // 生成完多出一条工具条,也重新腾一次位置
    const first = fitted.current !== key;
    fitted.current = key;
    setView((v) => {
      const head = TOP + (node.draft || node.asset ? 80 : 30); // 顶栏 + 节点工具条 + 节点标题
      const room = H - BOTTOM - need - head;
      /* 先争取给弹层留出 214px,最多为此缩到 85%;还不够再按刚好放下来缩 */
      const roomy = H - 214 - need - head;
      const z = first ? Math.max(0.4, Math.min(v.z, room / nh, Math.max(0.85, roomy / nh))) : v.z;
      const keep = z / v.z;
      let x = W / 2 - (W / 2 - v.x) * keep;
      let y = H / 2 - (H / 2 - v.y) * keep;
      const low = y + (node.y + nh) * z + need - (H - BOTTOM);
      if (low > 0) y -= low;
      /* 下面尽量多留一截,让弹层往下开,不盖住节点和 prompt */
      const spare = Math.min(y + (node.y + nh) * z + need - (H - 214), y + node.y * z - head);
      if (first && node.draft && spare > 0) y -= spare;
      const high = head - (y + node.y * z);
      if (first && high > 0) y += high;
      const l = x + node.x * z;
      if (first && l < 84) x += 84 - l;
      if (first && l + nw * z > W - 48) x -= l + nw * z - (W - 48);
      if (Math.abs(x - v.x) + Math.abs(y - v.y) + Math.abs(z - v.z) < 0.5) return v;
      setGlide(true);
      return { x, y, z };
    });
    // 只在换节点、输入框变高、窗口变化时重新腾位置;拖动节点时不打扰
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, ch, H, W, nh, !!node?.asset]);

  useEffect(() => {
    if (!glide) return;
    const t = setTimeout(() => setGlide(false), 280);
    return () => clearTimeout(t);
  }, [glide, view]);

  const patch = useCallback((id: string, f: (n: CNode) => CNode) => setNodes((ns) => ns.map((n) => (n.id === id ? f(n) : n))), []);

  /* 滚轮平移,⌘ / Ctrl + 滚轮缩放 */
  useEffect(() => {
    const el = root.current!;
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-composer]")) return;
      e.preventDefault();
      setGlide(false);
      const r = el.getBoundingClientRect();
      const k = r.width / el.offsetWidth;
      const px = (e.clientX - r.left) / k;
      const py = (e.clientY - r.top) / k;
      setView((v) => {
        if (!e.ctrlKey && !e.metaKey) return { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY };
        const z = Math.min(2, Math.max(0.25, v.z * Math.exp(-e.deltaY * 0.01)));
        return { z, x: px - ((px - v.x) / v.z) * z, y: py - ((py - v.y) / v.z) * z };
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const zoomTo = (z: number) => {
    setGlide(true);
    setView((v) => ({ z, x: W / 2 - ((W / 2 - v.x) / v.z) * z, y: H / 2 - ((H / 2 - v.y) / v.z) * z }));
  };

  /* ── 从画布选 ── */
  const pickNode = picking ? nodes.find((n) => n.id === picking.node) : undefined;
  const pickDraft = pickNode?.draft;
  const taken = (n: CNode) => (pickDraft && picking ? (picking.slot === "refs" ? pickDraft.refs : picking.slot === "middle" ? pickDraft.middle : []).findIndex((r) => r.nodeId === n.id) : -1);
  const eligible = (n: CNode) => !!picking && !!pickDraft && n.id !== picking.node && !!n.asset && n.status !== "busy" && (taken(n) >= 0 || addable(pickDraft, picking.slot).includes(n.asset.kind));
  const togglePick = (n: CNode) => {
    if (!picking || !eligible(n)) return;
    const a: Asset = { ...n.asset!, id: `n-${n.id}`, nodeId: n.id };
    patch(picking.node, (p) => {
      const d = p.draft!;
      if (picking.slot === "refs" || picking.slot === "middle") {
        const key = picking.slot;
        const has = d[key].some((r) => r.nodeId === n.id);
        return { ...p, draft: changeAssets(d, { [key]: has ? d[key].filter((r) => r.nodeId !== n.id) : [...d[key], a] }) };
      }
      return { ...p, draft: changeAssets(d, { [picking.slot]: a }) };
    });
    if (picking.slot !== "refs" && picking.slot !== "middle") setPicking(null);
  };
  useEffect(() => {
    if (!picking) return;
    const k = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && setPicking(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [picking]);

  /* ── 拖动 ── */
  const start = (e: PE, id?: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { id, x: e.clientX, y: e.clientY, moved: false };
  };
  const move = (e: PE) => {
    const d = drag.current;
    if (!d) return;
    const k = root.current!.getBoundingClientRect().width / root.current!.offsetWidth;
    const dx = (e.clientX - d.x) / k;
    const dy = (e.clientY - d.y) / k;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    d.x = e.clientX;
    d.y = e.clientY;
    setGlide(false);
    if (d.id) patch(d.id, (n) => ({ ...n, x: n.x + dx / view.z, y: n.y + dy / view.z }));
    else setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
  };
  const end = (n?: CNode) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.moved) return;
    if (picking) return n && togglePick(n);
    setSel(n ? n.id : null);
  };

  const add = (media: Kind) => {
    const id = `new-${Date.now()}`;
    const n: CNode = { id, media, title: media === "video" ? "Video Generator" : media === "image" ? "Image Generator" : "Audio Generator", x: (W / 2 - view.x) / view.z - 90, y: (TOP + 90 - view.y) / view.z, draft: newDraft(media) };
    setNodes((ns) => [...ns, n]);
    setSel(id);
  };

  const copy = (n: CNode) => {
    const id = `copy-${Date.now()}`;
    setNodes((ns) => [...ns, { ...n, id, x: n.x + 40, y: n.y + 40 }]);
    setSel(id);
  };
  const remove = (id: string) => {
    setSel(null);
    setNodes((ns) => ns.filter((n) => n.id !== id));
  };

  const generate = (id: string) => {
    patch(id, (n) => ({ ...n, status: "busy", asset: undefined }));
    setTimeout(() => patch(id, (n) => ({ ...n, status: undefined, ratio: !n.draft?.ratio || n.draft.ratio === "Auto" ? "16:9" : n.draft.ratio, asset: { ...RESULT[n.media], id: `n-${id}`, nodeId: id } })), 3200);
  };

  const setDraft = useCallback((f: (d: Draft) => Draft) => sel && patch(sel, (n) => (n.draft ? { ...n, draft: f(n.draft) } : n)), [sel, patch]);
  const close = useCallback(() => setSel(null), []);

  /* 画布上能当参考的东西,也放进「Choose from Assets」 */
  const canvasAssets = nodes.filter((n) => n.asset && n.id !== sel).map((n) => ({ ...n.asset!, id: `n-${n.id}`, nodeId: n.id }));

  const cx = node ? Math.max(84, Math.min(view.x + (node.x + nw / 2) * view.z - COMPOSER_W / 2, W - COMPOSER_W - 16)) : 0;
  const cy = node ? view.y + (node.y + nh) * view.z + GAP : 0;
  const ease = glide ? "transition-[left,top,transform] duration-[240ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" : "";

  /* 连线:从草稿里正在用的参考推出来,不单独存 */
  const wires = nodes.flatMap((n) => (n.draft ? labelled(n.draft).flatMap(({ asset }) => { const from = nodes.find((x) => x.id === asset.nodeId); return from ? [{ from, to: n }] : []; }) : []));

  return (
    <div ref={root} data-canvas className="relative size-full touch-none overflow-hidden bg-[#F3F3F6] font-[Inter,system-ui,sans-serif] text-[#250B03] select-none" style={{ backgroundImage: "radial-gradient(#B9B9C0 0.8px, transparent 0.8px)", backgroundSize: `${16 * view.z}px ${16 * view.z}px`, backgroundPosition: `${view.x}px ${view.y}px` }} onPointerDown={(e) => start(e)} onPointerMove={move} onPointerUp={() => end()}>
      <style>{`.cc-range{height:10px;border-radius:4px;appearance:none;cursor:pointer}.cc-range::-webkit-slider-thumb{appearance:none;width:4px;height:16px;border-radius:2px;background:#250B03}.cc-range::-moz-range-thumb{width:4px;height:16px;border:0;border-radius:2px;background:#250B03}.cc-range:focus-visible{outline:2px solid #FF5E1A;outline-offset:6px}`}</style>

      {/* 世界 */}
      <div className={`absolute top-0 left-0 origin-top-left ${ease}`} style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.z})` }}>
        <svg className="pointer-events-none absolute top-0 left-0 overflow-visible" width="1" height="1">
          {wires.map(({ from, to }, k) => {
            const [fw, fh] = sizeOf(from);
            const [, th] = sizeOf(to);
            const x1 = from.x + fw;
            const y1 = from.y + fh / 2;
            const x2 = to.x;
            const y2 = to.y + th / 2;
            const dx = Math.max(40, Math.abs(x2 - x1) / 2);
            return <path key={k} d={`M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`} fill="none" stroke={to.id === sel ? "#FF5E1A" : "#BDBDBD"} strokeWidth={1.5} />;
          })}
        </svg>
        {nodes.map((n) => {
          const [w, h] = sizeOf(n);
          const on = n.id === sel;
          const ok = eligible(n);
          const idx = taken(n);
          const target = picking?.node === n.id;
          return (
            <div
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={n.title}
              data-node={n.id}
              onPointerDown={(e) => start(e, picking ? undefined : n.id)}
              onPointerMove={move}
              onPointerUp={(e) => (e.stopPropagation(), end(n))}
              onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && (picking ? togglePick(n) : setSel(n.id))}
              className={`group/node absolute outline-none transition-opacity duration-150 ${picking && !ok && !target ? "opacity-35" : ""} ${picking ? (ok ? "cursor-pointer" : "cursor-default") : "cursor-grab"}`}
              style={{ left: n.x, top: n.y, width: w }}
            >
              <div className="absolute bottom-full left-0.5 mb-1.5 flex h-5 items-center gap-1.5 text-[14px] font-semibold text-[#65656A]" style={{ width: Math.max(w, 150) }}>
                {n.draft ? <GenIcon media={n.media} /> : n.media === "video" ? <Video size={15} className="shrink-0" /> : <ImageIcon size={15} className="shrink-0" />}
                <span className={w >= 300 ? "shrink-0" : "truncate"}>{n.title}</span>
                {/* 线上视频节点右上角写着模型和参数;节点够宽才放得下 */}
                {n.media === "video" && n.draft && w >= 300 ? <span className="ml-auto truncate pl-2 text-[12px] font-medium">{summary(n.draft)}</span> : null}
              </div>
              <div className={`relative overflow-hidden rounded-xl border-[1.5px] bg-white ${(on && !picking) || idx >= 0 ? "border-[#FF5E1A]" : ok ? "border-[#C9C9C9] group-hover/node:border-[#FF5E1A]" : "border-transparent"} group-focus-visible/node:ring-2 group-focus-visible/node:ring-[#FF5E1A]`} style={{ height: h }}>
                <NodeBody n={n} />
              </div>
              {/* 左右连接点;选中的生成节点右边多一个 + */}
              {n.draft ? <span className={`absolute top-1/2 -left-[5px] size-[10px] -translate-y-1/2 rounded-full ${on && !picking ? "bg-[#FF5E1A]" : "bg-[#C4C4C8]"}`} /> : null}
              <span className={`absolute top-1/2 -right-[5px] size-[10px] -translate-y-1/2 rounded-full ${on && !picking ? "bg-[#FF5E1A]" : "bg-[#C4C4C8]"}`} />
              {on && !picking ? (
                <span aria-hidden className="absolute top-1/2 -right-[32px] flex size-[18px] -translate-y-1/2 items-center justify-center rounded-full bg-[#FF5E1A] text-white">
                  <Plus size={13} strokeWidth={2.5} />
                </span>
              ) : null}
              {idx >= 0 ? <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-[#FF5E1A] text-[12px] font-semibold text-white">{idx + 1}</span> : null}
            </div>
          );
        })}
      </div>

      {/* 顶栏:线上是几块分开的白底小块,画布从下面穿过去 */}
      <div className="absolute top-3.5 left-4 z-20 flex items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
        <span className="flex size-9 items-center justify-center rounded-lg bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototypes/ai-tools/logo.svg" alt="BuzzVideo" className="size-6 object-contain" />
        </span>
        <span className="flex h-9 items-center rounded-lg bg-white px-3 text-[15px] font-semibold">Summer Serum Launch</span>
        <button type="button" className={`flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-semibold ${FOCUS}`}>
          <UsersRound size={15} className="text-[#FF5E1A]" />
          Share
        </button>
        <span className="flex h-9 items-center rounded-lg bg-white px-1">
          <IconBtn title="Undo">
            <Undo2 size={16} />
          </IconBtn>
          <IconBtn title="Redo">
            <Redo2 size={16} />
          </IconBtn>
        </span>
      </div>
      <div className="absolute top-3.5 right-4 z-20 flex items-center gap-2.5" onPointerDown={(e) => e.stopPropagation()}>
        <span className="flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[14px] font-semibold text-[#FF5E1A] tabular-nums">
          <CreditIcon size={16} />
          {balance.toLocaleString("en-US")}
        </span>
        <span className="flex size-8 items-center justify-center rounded-lg bg-white text-[#FF5E1A]">
          <Gift size={16} />
        </span>
        <Avatar name="M" size={32} />
      </div>

      {/* 左侧工具栏:图片 / 视频 / 音频能直接加节点 */}
      <div className="absolute top-1/2 left-4 z-20 flex -translate-y-1/2 flex-col items-center gap-1 rounded-xl bg-white p-1.5 shadow-[0_1px_3px_rgb(26_26_46/0.06)]" onPointerDown={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Add node" title="Add node" onClick={() => add("video")} className={`flex size-10 items-center justify-center rounded-[10px] ${GRAD} text-white ${FOCUS}`}>
          <Plus size={20} />
        </button>
        {[FolderOpen, Route].map((I, k) => (
          <span key={k} className="flex size-10 items-center justify-center">
            <I size={18} />
          </span>
        ))}
        <span className="mt-2 flex size-10 items-center justify-center">
          <Box size={18} />
        </span>
        {(["image", "video", "audio"] as const).map((k) => (
          <button key={k} type="button" aria-label={`Add ${k} node`} title={`Add ${k} node`} onClick={() => add(k)} className={`flex size-10 items-center justify-center rounded-[10px] hover:bg-[#F3F3F6] ${FOCUS}`}>
            <GenIcon media={k} size={19} />
          </button>
        ))}
      </div>
      <span className="absolute right-4 bottom-3 z-20 flex size-9 items-center justify-center rounded-[10px] bg-white">
        <MessageSquareText size={17} />
      </span>

      {/* 缩放条 */}
      <div className="absolute bottom-3 left-1/2 z-20 flex h-9 -translate-x-1/2 items-center gap-1 rounded-xl bg-white px-2 text-[13px] font-medium" onPointerDown={(e) => e.stopPropagation()}>
        <IconBtn title="Zoom out" className="size-7" onClick={() => zoomTo(Math.max(0.25, view.z - 0.1))}>
          <Minus size={14} />
        </IconBtn>
        <span className="w-10 text-center tabular-nums">{Math.round(view.z * 100)}%</span>
        <IconBtn title="Zoom in" className="size-7" onClick={() => zoomTo(Math.min(2, view.z + 0.1))}>
          <Plus size={14} />
        </IconBtn>
        <button type="button" className={`rounded px-2 font-semibold ${FOCUS}`} onClick={() => zoomTo(1)}>
          Reset
        </button>
        <span className="mx-1 h-4 w-px bg-[#E8E8E8]" />
        <span className="flex size-7 items-center justify-center">
          <Keyboard size={16} />
        </span>
      </div>

      {/* 节点工具条(沿用线上;空节点也有) */}
      {node && (node.draft || node.asset) && !picking && node.status !== "busy" ? <Toolbar node={node} onCopy={() => copy(node)} onDelete={() => remove(node.id)} cx={view.x + (node.x + nw / 2) * view.z} y={view.y + node.y * view.z - 30 * view.z - 44} W={W} ease={ease} /> : null}

      {/* 输入框 */}
      {node?.draft && !picking ? (
        <div className={`absolute z-30 ${ease}`} style={{ left: cx, top: cy }}>
          <Composer
            key={node.id}
            kind={node.media}
            draft={node.draft}
            setDraft={setDraft}
            canvasAssets={canvasAssets}
            library={LIBRARY}
            avatars={AVATARS}
            balance={balance}
            busy={node.status === "busy"}
            spaceBelow={Math.max(0, H - Math.min(cy + ch, H - BOTTOM))}
            initialOpen={node.id === selected ? open : undefined}
            onPick={(slot) => setPicking({ node: node.id, slot })}
            onGenerate={() => generate(node.id)}
            onClose={close}
            onHeight={setCh}
          />
        </div>
      ) : null}

      {/* 从画布选:输入框收起,只留一条提示 */}
      {picking && pickDraft ? (
        <div className={`absolute bottom-16 left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-3 rounded-xl pr-2 pl-4 text-[13px] ${FLOAT}`} onPointerDown={(e) => e.stopPropagation()}>
          <span className="font-medium whitespace-nowrap">{pickHint(pickDraft, picking.slot)}</span>
          {picking.slot === "refs" ? <span className="text-[12px] whitespace-nowrap text-[#6F6C6C] tabular-nums">{countText(pickDraft)}</span> : null}
          <button type="button" onClick={() => setPicking(null)} className={`h-8 rounded-md bg-[#250B03] px-3 text-[12px] font-semibold text-white hover:bg-[#3A1A10] ${FOCUS}`}>
            {picking.slot === "refs" || picking.slot === "middle" ? "Done" : "Cancel"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** 左侧栏和节点标题用的「生成」图标:方框右上角带小加号 */
function GenIcon({ media, size = 16 }: { media: Kind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M19 2v6M16 5h6" />
      {media === "image" ? <path d="m5 18 4.5-4.5 2.5 2.5 2.5-2.5L19 18M9 9h.01" /> : media === "video" ? <path d="m10 9 5 3-5 3z" /> : <path d="M8 11v3M11 9v7M14 11v3M17 12v1" />}
    </svg>
  );
}
const summary = (d: Draft) => [byId(d.model).name, MODE[d.mode].label, eff(d).ratios.length ? d.ratio : "", eff(d).res.length ? d.res : "", eff(d).secs ? fmtSecs(d.secs) : ""].filter(Boolean).join(" · ");

const WORD = { image: "image", video: "video", audio: "audio" };
function pickHint(d: Draft, slot: Slot) {
  if (slot === "first") return "Click an image to use as the first frame";
  if (slot === "last") return "Click an image to use as the last frame";
  if (slot === "source") return `Click a video to ${d.mode}`;
  if (slot === "middle") return "Click images to add as keyframes";
  const k = addable(d, "refs").map((x) => WORD[x]);
  return k.length ? `Click ${k.length > 1 ? `${k.slice(0, -1).join(", ")} or ${k.at(-1)}` : k[0]} nodes to add as references` : "You've reached the reference limit";
}
function countText(d: Draft) {
  const m = eff(d);
  return (["image", "video", "audio"] as const)
    .filter((k) => limitOf(m, k) > 0 && addable({ ...d, refs: [] }, "refs").includes(k))
    .map((k) => `${d.refs.filter((r) => r.kind === k).length}/${limitOf(m, k)} ${k === "audio" ? "audio" : `${k}s`}`)
    .join(" · ");
}

function NodeBody({ n }: { n: CNode }) {
  if (n.status === "busy")
    return (
      <div className="flex size-full flex-col items-center justify-center gap-2 bg-[#FAFAFA] text-[12px] text-[#6F6C6C]">
        <Loader2 size={16} className="animate-spin text-[#FF5E1A]" />
        Generating…
      </div>
    );
  if (n.media === "audio")
    return n.asset ? (
      <AudioBody url={n.asset.url} />
    ) : (
      <Empty media="audio" w={260} />
    );
  if (!n.asset) return <Empty media={n.media} w={sizeOf(n)[0]} />;
  return n.asset.kind === "video" ? <video src={n.asset.url} muted loop autoPlay playsInline className="absolute inset-0 size-full object-cover" /> : <Thumb a={n.asset} className="absolute inset-0 size-full" />;
}
/* 空状态文案照线上;9:16 节点窄,第二行自动折行 */
const Empty = ({ media, w }: { media: Kind; w: number }) => {
  const I = media === "video" ? Video : media === "image" ? ImageIcon : AudioLines;
  return (
    <div className="flex size-full flex-col items-center justify-center px-3 text-center">
      <I size={18} />
      <span className="mt-2 text-[14px] leading-5 font-medium">No {media[0].toUpperCase() + media.slice(1)} Generated</span>
      <span className="mt-1 text-[12px] leading-[18px] text-[#77788A]" style={{ maxWidth: w < 260 ? 140 : undefined }}>
        Configure settings and start generation
      </span>
    </div>
  );
};

const BARS = [8, 14, 22, 12, 18, 26, 16, 10, 20, 28, 14, 9, 17, 24, 13, 19, 27, 15, 11, 21, 25, 12, 16, 9, 18, 23, 14];
function AudioBody({ url }: { url: string }) {
  const a = useRef<HTMLAudioElement>(null);
  return (
    <div className="flex size-full items-center gap-3 px-4">
      <button type="button" aria-label="Play" onPointerDown={(e) => e.stopPropagation()} onClick={() => (a.current?.paused ? a.current.play() : a.current?.pause())} className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-[#250B03] text-white ${FOCUS}`}>
        <Play size={14} fill="currentColor" className="ml-0.5" />
      </button>
      <div className="flex flex-1 items-center justify-between">
        {BARS.map((h, i) => (
          <span key={i} className="w-[3px] rounded-full bg-[#BDBDBD]" style={{ height: h }} />
        ))}
      </div>
      <audio ref={a} src={url} preload="none" />
    </div>
  );
}

function Toolbar({ node, cx, y, W, ease, onCopy, onDelete }: { node: CNode; cx: number; y: number; W: number; ease: string; onCopy: () => void; onDelete: () => void }) {
  const done = !!node.asset;
  const ask = ["Ask AI", MessageCircle] as const;
  const items = node.media === "video" ? (done ? ([["Upscale Video", ArrowUpFromLine], ["Lip Sync", Captions], ["Character Swap", UserRound], ["Motion Control", Film], ["3D to Video", Box]] as const) : []) : node.media === "image" ? (done ? ([["Upscale Image", ArrowUpFromLine], ["Talking Avatar", UserRound], ask] as const) : [ask]) : done ? ([["Lip Sync", Captions], ask] as const) : [];
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useLayoutEffect(() => setW(ref.current!.offsetWidth), [node.media, done]);
  return (
    <div ref={ref} className={`absolute z-30 flex h-10 items-center gap-0.5 rounded-xl px-1 ${FLOAT} ${ease}`} style={{ left: Math.max(84, Math.min(cx - w / 2, W - w - 16)), top: Math.max(y, TOP) }} onPointerDown={(e) => e.stopPropagation()}>
      {items.map(([l, I]) => (
        <button key={l} type="button" className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium whitespace-nowrap hover:bg-[#F3F3F6] ${FOCUS}`}>
          <I size={14} className="text-[#6F6C6C]" />
          {l}
        </button>
      ))}
      {items.length ? <span className="mx-0.5 h-4 w-px bg-[#E8E8E8]" /> : null}
      {([["Download", Download, undefined], ["Add to favorites", Heart, undefined], ["Duplicate", Copy, onCopy], ["Delete", Trash2, onDelete]] as const).map(([l, I, f], k) => (
        <button key={l} type="button" aria-label={l} title={l} disabled={!done && k < 2} onClick={f} className={`flex size-8 items-center justify-center rounded-lg hover:bg-[#F3F3F6] disabled:opacity-45 disabled:hover:bg-transparent ${FOCUS}`}>
          <I size={17} />
        </button>
      ))}
    </div>
  );
}
