"use client";

/* Marketing Agent 模块(#01–#05、#18–#22、#48)共用的产品零件。
   照 UAT 真实界面还原：PLAN 方案卡(PLAN + 数量、编号行、Balance / Total credits / After、Cancel + 渐变生成按钮)、
   输入框(上方可选 References、左下三个橙色描边图标按钮：模式 / Model settings / Web Explore,右下 Auto 开关 + 渐变发送)。
   方案卡的分隔线用实线(UAT 是虚线，规范禁止虚线)。只有 Marketing Agent 这 11 屏用。 */

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowUp, Globe, Plus, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { CreditIcon, GRAD, Media, SHADOW_CARD, Switch } from "../kit";

/** 放在对话最后：挂载 / dep 变化时把对话区滚到底(像真实聊天停在最新消息) */
export function ScrollEnd({ dep }: { dep?: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let el: HTMLElement | null = ref.current?.parentElement ?? null;
    while (el && !/(auto|scroll)/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    if (el) el.scrollTop = el.scrollHeight;
  }, [dep]);
  return <div ref={ref} />;
}

/** 输入框左下的橙色描边图标按钮(UAT:模式 / Model settings / Web Explore) */
export function ToolSq({ children, on, title, onClick }: { children: ReactNode; on?: boolean; title?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`inline-flex size-8 items-center justify-center rounded-md border transition ${on ? "border-[#FF5E1A] bg-[#FFF6F0] text-[#FF5E1A]" : "border-[#FFD9C7] bg-white text-[#FF5E1A] hover:bg-[#FFF6F0]"}`}
    >
      {children}
    </button>
  );
}

/** 参考图胶囊(输入框上方 References 行) */
export function RefChip({ src, name, onRemove }: { src: string; name: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] bg-white pr-1.5 pl-1 text-[12px] font-medium text-[#250B03]">
      <Media src={src} ratio="1/1" className="w-6" rounded="rounded" />
      {name}
      <button type="button" title="Remove" onClick={onRemove} className="flex size-5 items-center justify-center rounded text-[#9E9E9E] hover:bg-[#F5F5F5] hover:text-[#250B03]">
        <X size={12} />
      </button>
    </span>
  );
}

/** Marketing Agent 输入框(真实结构) */
export function AgentComposer({
  text,
  placeholder = "Describe your idea, campaign with marketing agent. Use @ to reference uploaded files.",
  refs,
  auto = true,
  onAuto,
  webOn = true,
  onWeb,
  onSettings,
  settingsOn,
  popover,
  extraRight,
}: {
  text?: string;
  placeholder?: string;
  refs?: ReactNode;
  auto?: boolean;
  onAuto?: () => void;
  webOn?: boolean;
  onWeb?: () => void;
  onSettings?: () => void;
  settingsOn?: boolean;
  popover?: ReactNode;
  extraRight?: ReactNode;
}) {
  return (
    <div className={`relative rounded-xl border border-[#E8E8E8] bg-white p-3 ${SHADOW_CARD}`}>
      {popover}
      {refs ? (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[12px] font-semibold text-[#6F6C6C]">References</span>
          {refs}
          <button type="button" className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]">
            <Plus size={13} />
            Add
          </button>
        </div>
      ) : null}
      <div className="flex gap-3">
        {refs ? null : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#9E9E9E]">
            <Plus size={18} />
          </span>
        )}
        <div className={`min-h-[42px] flex-1 text-[14px] leading-[21px] ${text ? "text-[#250B03]" : "text-[#9E9E9E]"}`}>{text ?? placeholder}</div>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <ToolSq title="Agent mode">
          <Sparkles size={15} />
        </ToolSq>
        <ToolSq title="Model settings" on={settingsOn} onClick={onSettings}>
          <SlidersHorizontal size={15} />
        </ToolSq>
        <ToolSq title="Web Explore" on={webOn} onClick={onWeb}>
          <Globe size={15} />
        </ToolSq>
        <div className="ml-auto flex items-center gap-2.5">
          {extraRight}
          <span className="text-[12px] font-medium text-[#6F6C6C]">Auto</span>
          <Switch on={auto} onClick={onAuto} />
          <span className={`flex size-8 items-center justify-center rounded-full ${GRAD} text-white`}>
            <ArrowUp size={16} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** PLAN 卡片里的一行(编号 + 标题 + 参数 + 积分) */
export function PlanRow({ idx, title, meta, credits, sub, children }: { idx: string; title: ReactNode; meta: ReactNode; credits: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex gap-3 px-4 py-3">
      <span className="w-5 pt-px font-mono text-[12px] text-[#9E9E9E]">{idx}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <span className="truncate text-[14px] font-semibold">{title}</span>
          <span className="h-px min-w-6 flex-1 bg-[#E8E8E8]" />
          <span className="flex shrink-0 items-center gap-1 text-[14px] font-semibold tabular-nums">
            <CreditIcon />
            {credits}
          </span>
        </div>
        <div className="mt-0.5 text-[12px] leading-5 text-[#6F6C6C]">{meta}</div>
        {sub ? <div className="mt-0.5 truncate text-[12px] leading-5 text-[#9E9E9E]">{sub}</div> : null}
        {children}
      </div>
    </div>
  );
}

/** PLAN 方案卡(UAT 结构) */
export function PlanCard({
  label,
  badge,
  top,
  children,
  balance = 594135,
  total,
  footer,
  genLabel = "Generate",
  onGenerate,
  onCancel,
  className = "",
}: {
  label: ReactNode;
  badge?: ReactNode;
  top?: ReactNode;
  children: ReactNode;
  balance?: number;
  total?: number | string;
  footer?: ReactNode;
  genLabel?: string;
  onGenerate?: () => void;
  onCancel?: () => void;
  className?: string;
}) {
  const t = typeof total === "number" ? total : null;
  return (
    <div className={`overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD} ${className}`}>
      {top}
      <div className="flex h-11 items-center gap-2 border-b border-[#E8E8E8] px-4">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6F6C6C]">PLAN</span>
        <span className="text-[14px] font-semibold">{label}</span>
        {badge ? <span className="ml-auto">{badge}</span> : null}
      </div>
      {children}
      {footer ?? (
        <>
          <div className="space-y-1 border-t border-[#E8E8E8] px-4 py-3 font-mono text-[12px]">
            <div className="flex justify-between text-[#6F6C6C]">
              <span>Balance</span>
              <span className="tabular-nums">{balance.toLocaleString("en-US")}</span>
            </div>
            <div className="flex justify-between text-[14px] font-bold">
              <span>Total credits</span>
              <span className="tabular-nums">{typeof total === "number" ? total.toLocaleString("en-US") : total}</span>
            </div>
            {t !== null ? (
              <div className="flex justify-between text-[#6F6C6C]">
                <span>After</span>
                <span className="tabular-nums">{(balance - t).toLocaleString("en-US")}</span>
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-end gap-2 px-4 pb-4">
            <button type="button" onClick={onCancel} className="h-10 rounded-md px-4 text-[14px] font-semibold text-[#6F6C6C] hover:bg-[#F5F5F5]">
              Cancel
            </button>
            <button type="button" onClick={onGenerate} className={`inline-flex h-10 min-w-[220px] items-center justify-center gap-2 rounded-md px-5 text-[14px] font-bold text-white ${GRAD} hover:brightness-[1.04]`}>
              <Sparkles size={15} />
              {genLabel}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** 小号参考图缩略 + 文件名(方案卡里的 References used) */
export function RefTile({ src, name, tone }: { src: string; name: string; tone?: "new" | "removed" }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Media src={src} ratio="1/1" className={`w-10 ${tone === "removed" ? "opacity-40" : ""}`} rounded="rounded-md" />
      </div>
      <div className="leading-4">
        <div className={`text-[12px] font-medium ${tone === "removed" ? "text-[#9E9E9E] line-through" : "text-[#250B03]"}`}>{name}</div>
        {tone === "new" ? <div className="text-[11px] font-semibold text-[#10A239]">New</div> : tone === "removed" ? <div className="text-[11px] text-[#9E9E9E]">Replaced</div> : null}
      </div>
    </div>
  );
}

/** 生成结果卡(媒体 + 标题 + 参数行 + 底部操作) */
export function ResultCard({ media, title, meta, actions, top, aside, w = 560 }: { media: ReactNode; title: ReactNode; meta?: ReactNode; actions?: ReactNode; top?: ReactNode; aside?: ReactNode; w?: number }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-[#E8E8E8] bg-white ${SHADOW_CARD}`} style={{ width: w }}>
      {top}
      <div className="flex gap-3 p-3">
        {media}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="text-[14px] font-semibold">{title}</div>
          {meta ? <div className="mt-0.5 text-[12px] leading-5 text-[#6F6C6C]">{meta}</div> : null}
          {aside}
          {actions ? <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}

/** 对话里收起的历史步骤(一行灰字) */
export function Collapsed({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2 pl-[38px] text-[12px] text-[#9E9E9E]">{children}</div>;
}

/** 音频波形(配音结果) */
export function Waveform({ bars = 64, played = 0 }: { bars?: number; played?: number }) {
  return (
    <div className="flex h-8 items-center gap-[2px]">
      {Array.from({ length: bars }).map((_, i) => {
        const h = 6 + Math.round(Math.abs(Math.sin(i * 1.7) * 14 + Math.sin(i * 0.45) * 8));
        return <span key={i} className="w-[3px] rounded-full" style={{ height: h, background: i / bars < played ? "#FF5E1A" : "#D9D9D9" }} />;
      })}
    </div>
  );
}

/** 用户附的字幕截图(窄条，黑底白字——就是截图本身的样子) */
export function SubtitleShot({ text }: { text: string }) {
  return (
    <div className="flex h-9 w-[200px] items-center justify-center rounded-md bg-[#1E1E1E] px-3 text-[12px] font-semibold tracking-wide text-white">
      <span className="truncate">{text}</span>
    </div>
  );
}

export const AGENT_HISTORY = ["LUMEA serum launch Reel", "LUMEA logo background", "Pink perfume beach sunset", "Cantonese voiceover script", "Holiday gift set posters", "Summer sale 9:16 video"];
