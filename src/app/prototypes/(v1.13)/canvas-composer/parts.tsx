"use client";

/* 输入框的小零件:底栏按钮、弹层、分段、比例图形、时长滑块、参考缩略图。
   样式照 UAT 现有输入框(2026-12-15 实测):参考格 56px 圆角 10,按钮 32px 圆角 10 无边框 字 13/600 #6A6B7B,
   弹层圆角 16,菜单选中项橙字 + 浅橙底。 */

import type { ReactNode } from "react";
import { useState } from "react";
import { Check, ChevronDown, FileText, Link2, Music2, Play, Plus, X } from "lucide-react";
import { fmtSecs, snap, type Asset, type Model } from "./data";

export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A]";
export const FLOAT = "border border-[#ECECF1] bg-white shadow-[0_8px_24px_rgb(26_26_46/0.12)]";

export function Tip({ text, children, side = "top" }: { text: ReactNode; children: ReactNode; side?: "top" | "bottom" }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute left-1/2 z-[60] w-max max-w-[220px] -translate-x-1/2 rounded-md bg-[#250B03] px-2 py-1 text-[12px] leading-4 font-medium text-white opacity-0 transition-opacity duration-150 group-hover/tip:opacity-100 group-hover/tip:delay-300 ${side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
      >
        {text}
      </span>
    </span>
  );
}

/** 底栏按钮:字号和颜色照 UAT 那颗设置按钮,拆成几颗;不要边框(2026-12-15 Monica),悬停浅灰底、打开浅橙底 */
export function Chip({ id, icon, label, value, caret = true, open, flash, disabled, onClick, aria, className = "" }: { id: string; icon?: ReactNode; label?: ReactNode; value?: string; caret?: boolean; open?: boolean; flash?: boolean; disabled?: boolean; onClick?: (el: HTMLElement) => void; aria: string; className?: string }) {
  return (
    <button
      type="button"
      data-chip={id}
      aria-label={aria}
      aria-expanded={caret ? !!open : undefined}
      disabled={disabled}
      onClick={(e) => onClick?.(e.currentTarget)}
      className={`inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-[10px] text-[13px] font-semibold whitespace-nowrap transition-colors duration-150 ${label === undefined ? "w-8" : "px-1.5"} ${open ? "bg-[#FFF4ED] text-[#FF5E1A]" : flash ? "bg-[#FFF1E8] text-[#6A6B7B]" : "text-[#6A6B7B] enabled:hover:bg-[#F4F4F6] enabled:hover:text-[#250B03]"} disabled:cursor-default ${FOCUS} ${className}`}
    >
      {icon}
      {label !== undefined ? (
        <span className="truncate">
          {value === undefined ? label : <span className="font-medium">{label}</span>}
          {value === undefined ? null : <span className={`ml-1 ${open ? "" : "text-[#250B03]"}`}>{value}</span>}
        </span>
      ) : null}
      {caret ? <ChevronDown size={14} className={`-mr-0.5 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`} /> : null}
    </button>
  );
}

export function Seg<T extends string>({ items, value, onChange, label }: { items: readonly { v: T; l: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-[10px] bg-[#F4F4F5] p-1">
      {items.map((x) => (
        <button
          key={x.v}
          type="button"
          role="radio"
          aria-checked={x.v === value}
          onClick={() => onChange(x.v)}
          className={`h-[30px] min-w-0 flex-1 rounded-lg px-2 text-[13px] whitespace-nowrap transition-colors duration-150 ${x.v === value ? "bg-white font-semibold text-[#250B03] shadow-[0_1px_3px_rgb(0_0_0/0.1)]" : "font-medium text-[#6F6C6C] hover:text-[#250B03]"} ${FOCUS}`}
        >
          {x.l}
        </button>
      ))}
    </div>
  );
}

/** 比例小图形:按真实比例画一个框;Auto 画四角 */
export function RatioIcon({ r, size = 16 }: { r: string; size?: number }) {
  if (r === "Auto")
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="shrink-0">
        <path d="M2.5 5.5v-2a1 1 0 0 1 1-1h2M10.5 2.5h2a1 1 0 0 1 1 1v2M13.5 10.5v2a1 1 0 0 1-1 1h-2M5.5 13.5h-2a1 1 0 0 1-1-1v-2" />
      </svg>
    );
  const [a, b] = r.split(":").map(Number);
  const k = 12 / Math.max(a, b);
  const w = Math.max(3.5, a * k);
  const h = Math.max(3.5, b * k);
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0">
      <rect x={8 - w / 2} y={8 - h / 2} width={w} height={h} rx="1.5" />
    </svg>
  );
}

/** 每行几个:尽量排满,不让最后一个单独掉一行 */
export const ratioCols = (n: number) => (n <= 6 ? n : n === 7 || n === 14 ? 7 : n === 9 || n === 10 ? 5 : 8);

export function RatioGrid({ ratios, value, onChange }: { ratios: string[]; value: string; onChange: (r: string) => void }) {
  const cols = ratioCols(ratios.length);
  return (
    <div role="radiogroup" aria-label="Aspect ratio" className="grid gap-0.5 rounded-[10px] bg-[#F4F4F5] p-1" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))` }}>
      {ratios.map((r) => {
        const on = r === value;
        return (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(r)}
            className={`flex h-[52px] flex-col items-center justify-center gap-1 rounded-lg text-[12px] transition-colors duration-150 ${on ? "bg-white font-semibold text-[#250B03] shadow-[0_1px_3px_rgb(0_0_0/0.1)]" : "font-medium text-[#6F6C6C] hover:text-[#250B03]"} ${FOCUS}`}
          >
            <RatioIcon r={r} size={18} />
            {r}
          </button>
        );
      })}
    </div>
  );
}

/** 刻度:从 0 开始,最多 4 格,太靠近最大值的去掉 */
const ticksOf = (max: number) => {
  const step = [1, 5, 10, 15, 30, 60, 150].find((x) => max / x <= 4) ?? max;
  const t: number[] = [];
  for (let x = 0; x < max - step * 0.4; x += step) t.push(x);
  return [...t, max];
};

/** 开关 */
export const Toggle = ({ on }: { on: boolean }) => (
  <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ${on ? "bg-[#FF5E1A]" : "bg-[#D9D9D9]"}`}>
    <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-150 ${on ? "translate-x-4" : ""}`} />
  </span>
);

/** 数值:滑块 + 当前值,样子和时长一致 */
export function RangeField({ label, min, max, step, value, unit = "", onChange }: { label: string; min: number; max: number; step: number; value: number; unit?: string; onChange: (n: number) => void }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex items-center gap-3">
      <input type="range" aria-label={label} aria-valuetext={`${value}${unit}`} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="cc-range min-w-0 flex-1" style={{ background: `linear-gradient(to right,#C4C4C8 ${pct}%,#EFEFF2 ${pct}%)` }} />
      <span className="flex h-8 w-[60px] shrink-0 items-center justify-center rounded-[10px] bg-[#F4F4F6] text-[13px] text-[#250B03] tabular-nums">
        {value}
        {unit}
      </span>
    </div>
  );
}

/** 时长:照即梦(2026-12-15 实看):粗条 + 竖线滑块 + 刻度 + 灰底数字框,刻度从 0 起,拖不到最短以下。输入超范围,松手时改成最近的可用值并说明原因 */
export function DurationField({ m, value, onChange }: { m: Model; value: number; onChange: (n: number) => void }) {
  const [min, max, def] = m.secs!;
  const [text, setText] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const auto = value === -1;
  const shown = auto ? def : value;
  const pct = (shown / max) * 100;
  const ticks = ticksOf(max);
  const commit = () => {
    if (text === null) return;
    const n = parseFloat(text);
    setText(null);
    if (Number.isNaN(n)) return;
    const s = snap(m, n);
    onChange(s);
    setNote(s !== n && (n < min || n > max) ? `${m.name} goes from ${fmtSecs(min)} to ${fmtSecs(max)}, so this is set to ${fmtSecs(s)}.` : null);
  };
  if (m.steps)
    return <Seg label="Duration" value={String(value)} onChange={(v) => onChange(Number(v))} items={m.steps.map((s) => ({ v: String(s), l: `${s}s` }))} />;
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="relative h-4">
            <input
              type="range"
              aria-label="Duration in seconds"
              aria-valuetext={fmtSecs(shown)}
              min={0}
              max={max}
              step={min < 1 ? 0.5 : 1}
              value={shown}
              onChange={(e) => {
                setNote(null);
                onChange(snap(m, Number(e.target.value)));
              }}
              className={`cc-range absolute inset-x-0 top-[3px] block w-full ${auto ? "opacity-50" : ""}`}
              style={{ background: `linear-gradient(to right,#C4C4C8 ${pct}%,#EFEFF2 ${pct}%)` }}
            />
            {ticks.slice(1, -1).map((t) => (
              <span key={t} className="pointer-events-none absolute top-[6px] h-1 w-px bg-[#8A8B9E]" style={{ left: `${(t / max) * 100}%` }} />
            ))}
          </div>
          <div className="relative mt-1.5 h-4 text-[12px] leading-4 text-[#6F6C6C] tabular-nums">
            {ticks.map((t, k) => (
              <span key={t} className="absolute" style={k === ticks.length - 1 ? { right: 0 } : { left: `${(t / max) * 100}%`, translate: k ? "-50%" : undefined }}>
                {t}
              </span>
            ))}
          </div>
        </div>
        <label className="flex h-9 w-[84px] items-center gap-1 rounded-[10px] bg-[#F4F4F6] px-3 text-[14px] focus-within:ring-1 focus-within:ring-[#FF5E1A] hover:bg-[#EFEFF2]">
          <input
            aria-label="Duration"
            inputMode="decimal"
            value={text ?? (auto ? "" : String(value))}
            placeholder="Auto"
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            className="w-full min-w-0 bg-transparent text-[#250B03] tabular-nums outline-none placeholder:text-[#250B03]"
          />
          {auto && text === null ? null : <span className="text-[#6F6C6C]">s</span>}
        </label>
      </div>
      {m.autoSecs ? (
        <button
          type="button"
          role="switch"
          aria-checked={auto}
          onClick={() => {
            setNote(null);
            onChange(auto ? def : -1);
          }}
          className={`mt-1 flex w-full items-center justify-between rounded-md py-1.5 text-left text-[13px] text-[#250B03] ${FOCUS}`}
        >
          <span>
            <span className="font-medium">Auto</span>
            <span className="ml-1.5 text-[12px] text-[#6F6C6C]">Let the model pick a length</span>
          </span>
          <Toggle on={auto} />
        </button>
      ) : null}
      {note ? <p className="mt-1.5 text-[12px] leading-4 text-[#C93D1C]">{note}</p> : null}
    </div>
  );
}

export function MenuRow({ icon, label, hint, on, onClick }: { icon?: ReactNode; label: ReactNode; hint?: ReactNode; on?: boolean; onClick: () => void }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={`flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors duration-150 ${on ? "bg-[#F2F2F3]" : "hover:bg-[#F7F7F9]"} ${FOCUS}`}>
      {icon ? <span className={`shrink-0 ${on ? "text-[#250B03]" : "text-[#8A8B9E]"}`}>{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[13px] leading-[18px] font-semibold text-[#250B03]`}>{label}</span>
        {hint ? <span className="block text-[12px] leading-4 text-[#77788A]">{hint}</span> : null}
      </span>
      {on ? <Check size={16} className="shrink-0 text-[#250B03]" /> : null}
    </button>
  );
}

export function Thumb({ a, className = "" }: { a: Asset; className?: string }) {
  if (a.kind === "audio")
    return (
      <span className={`flex items-center justify-center bg-[#F1EEFB] text-[#5B46B2] ${className}`}>
        <Music2 size={18} />
      </span>
    );
  if (a.kind === "video") return <video src={`${a.url}#t=1`} muted playsInline preload="metadata" className={`object-cover ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={a.url.replace("https://assets.presslogic.com/", "https://assets.presslogic.com/cdn-cgi/image/width=480,quality=80,format=auto,fit=scale-down/")} alt="" draggable={false} className={`object-cover ${className}`} />;
}

/** 参考缩略图:56px,左下角是编号(和 prompt 里的 @Image 1 对得上),悬停出删除 */
export function RefTile({ a, label, badge, bad, onRemove }: { a: Asset; label: string; badge?: string; bad?: boolean; onRemove: () => void }) {
  return (
    <div className="group/ref relative size-14 shrink-0">
      <Tip text={label}>
        <span className={`relative block size-14 overflow-hidden rounded-[10px] ring-1 ring-inset ${bad ? "ring-[#EB502D]" : "ring-black/[.06]"}`}>
          <Thumb a={a} className="size-14" />
          {a.kind === "video" ? (
            <span className="absolute inset-0 m-auto flex size-5 items-center justify-center rounded-full bg-white/90 text-[#250B03]">
              <Play size={9} fill="currentColor" className="ml-px" />
            </span>
          ) : null}
          {badge ? <span className="absolute bottom-0.5 left-0.5 min-w-4 rounded-[4px] bg-black/60 px-1 text-center text-[11px] leading-4 font-semibold text-white tabular-nums">{badge}</span> : null}
          {bad ? <span className="pointer-events-none absolute inset-0 rounded-[10px] ring-2 ring-[#EB502D] ring-inset" /> : null}
        </span>
      </Tip>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
        className={`absolute -top-1.5 -right-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-[#250B03] text-white opacity-0 transition-opacity duration-150 group-focus-within/ref:opacity-100 group-hover/ref:opacity-100 ${bad ? "opacity-100" : ""} ${FOCUS}`}
      >
        <X size={11} strokeWidth={2.5} />
      </button>
    </div>
  );
}

/** 加号格:56px 方块,字在加号下面 */
export function AddTile({ id, label, open, onClick }: { id: string; label?: string; open?: boolean; onClick: (el: HTMLElement) => void }) {
  return (
    <button
      type="button"
      data-chip={id}
      aria-label={label ? `Add ${label}` : "Add reference"}
      aria-expanded={!!open}
      onClick={(e) => onClick(e.currentTarget)}
      className={`flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] text-[11px] leading-3 font-medium whitespace-pre-line transition-colors duration-150 ${open ? "bg-[#FFF1E8] text-[#FF5E1A]" : "bg-[#F2F3F5] text-[#77788A] hover:bg-[#ECECF1] hover:text-[#4A4B5C]"} ${FOCUS}`}
    >
      <Plus size={label ? 16 : 20} />
      {label}
    </button>
  );
}

/** 加好的网页 / 文档 */
export function WebTile({ web, onRemove }: { web: { kind: "url" | "doc"; value: string }; onRemove: () => void }) {
  const name = web.kind === "url" ? web.value.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : web.value;
  return (
    <div className="group/ref relative size-14 shrink-0">
      <Tip text={web.value}>
        <span className="flex size-14 flex-col items-center justify-center gap-1 rounded-[10px] bg-[#EEF4FF] text-[#2F5BD3]">
          {web.kind === "url" ? <Link2 size={17} /> : <FileText size={17} />}
          <span className="w-full truncate px-1 text-center text-[11px] leading-3 font-medium">{name}</span>
        </span>
      </Tip>
      <button type="button" aria-label="Remove web page or document" onClick={onRemove} className={`absolute -top-1.5 -right-1.5 z-10 flex size-5 items-center justify-center rounded-full bg-[#250B03] text-white opacity-0 transition-opacity duration-150 group-focus-within/ref:opacity-100 group-hover/ref:opacity-100 ${FOCUS}`}>
        <X size={11} strokeWidth={2.5} />
      </button>
    </div>
  );
}

/** 线上 URL / Doc 的小窗,内容不变 */
export function WebForm({ onAdd }: { onAdd: (w: { kind: "url" | "doc"; value: string }) => void }) {
  const [tab, setTab] = useState<"url" | "doc">("url");
  const [url, setUrl] = useState("");
  const ok = /^https?:\/\/[^\s.]+\.[^\s]+$/.test(url.trim());
  return (
    <div className="p-3">
      <div className="mb-2.5 text-[13px] font-semibold text-[#250B03]">Add a web page or document</div>
      <Seg label="Source type" value={tab} onChange={setTab} items={[{ v: "url", l: "Web page" }, { v: "doc", l: "Document" }]} />
      {tab === "url" ? (
        <>
          <div className="mt-2.5 flex gap-2">
            <input autoFocus aria-label="Web page link" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok && onAdd({ kind: "url", value: url.trim() })} placeholder="https://" className="h-8 min-w-0 flex-1 rounded-lg border border-[#ECECF1] px-2.5 text-[13px] text-[#250B03] outline-none placeholder:text-[#77788A] focus:border-[#FF5E1A]" />
            <button type="button" disabled={!ok} onClick={() => onAdd({ kind: "url", value: url.trim() })} className={`h-8 rounded-lg bg-[#250B03] px-3 text-[12px] font-semibold text-white disabled:opacity-50 ${FOCUS}`}>
              Add
            </button>
          </div>
          <p className="mt-2 text-[12px] leading-4 text-[#77788A]">Public pages only. Pages that need a login can&apos;t be read.</p>
        </>
      ) : (
        <label className="mt-2.5 flex h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] bg-[#F2F3F5] text-[13px] font-medium text-[#250B03] hover:bg-[#ECECF1]">
          Upload a document
          <span className="text-[12px] font-normal text-[#77788A]">PDF, Word or TXT</span>
          <input type="file" hidden accept=".pdf,.doc,.docx,.txt" onChange={(e) => e.target.files?.[0] && onAdd({ kind: "doc", value: e.target.files[0].name })} />
        </label>
      )}
    </div>
  );
}

/** 积分图标,形状照 UAT:渐变圆角方块 + 四角星 */
export const CreditIcon = ({ size = 16 }: { size?: number }) => (
  <span className="inline-flex shrink-0 items-center justify-center rounded-[30%] bg-[linear-gradient(180deg,#FF5255,#FFA73C)]" style={{ width: size, height: size }}>
    <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 12 12" fill="#fff">
      <path d="M6 0.5C6.5 3.8 8.2 5.5 11.5 6C8.2 6.5 6.5 8.2 6 11.5C5.5 8.2 3.8 6.5 0.5 6C3.8 5.5 5.5 3.8 6 0.5Z" />
    </svg>
  </span>
);
