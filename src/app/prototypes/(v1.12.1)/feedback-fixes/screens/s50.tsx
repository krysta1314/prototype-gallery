"use client";
/* #50 节点改名有时不保存：回车 / 失焦立刻提交，不走延迟自动保存;顶栏如实显示 Saving… / Saved / Not saved;
   没保存完就离开先提示;保存失败不丢用户输入 */
import { useEffect, useRef, useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Media, MEDIA, Modal, Toast } from "../kit";
import { AudioBody, Board, Node, NODE_ICON, Wire } from "./_canvas";
import { Check, ChevronLeft, CircleAlert, Loader2, RotateCw } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "editing", label: "改后：双击标题改名，回车即保存" },
    { id: "saving", label: "提交中：顶栏显示 Saving…" },
    { id: "saved", label: "已保存：标题旁绿勾，顶栏 Saved" },
    { id: "leave", label: "没存完就离开：先提示" },
    { id: "error", label: "异常：保存失败，输入保留 + Retry" },
  ],
  feature: [
    "双击节点标题 → 标题变成输入框（全选旧名），按 Enter、Tab 或点画布空白处 → 立刻发保存请求，不再等延迟自动保存；按 Esc 取消并恢复原名。",
    "提交后顶栏状态从「Saved」变成「Saving…」（带转圈），落库后变回「Saved」，节点标题旁出现绿色勾约 2 秒。",
    "有改动还没落库时点左上「Projects」返回 → 弹窗「Your latest changes are still saving」，按钮 Leave anyway / Stay；保存完成后弹窗自动关闭并继续跳转。",
    "刷新或关闭标签页 → 用浏览器自带的离开提示，同时把待保存的改动发出去（页面关闭前也能送达）。",
    "保存失败 → 顶部红色提示「Couldn't save “Serum hero shot”. Your text is kept.」+ Retry；顶栏变红色「Not saved」，点它也能重试；输入框里保留新名字，不会被旧名字覆盖。",
  ],
  edge: [
    "名字为空时按 Enter → 恢复原名，不保存。",
    "名字超过 60 个字符 → 输入框不再接受输入，标题显示时超出部分用省略号。",
    "断网时连续改了多个节点 → 顶栏显示「Not saved · 3 changes」，恢复网络后自动按顺序重试，全部成功后变回 Saved。",
    "同一个项目在两个标签页同时打开、两边都改了同一节点名 → 以后保存的为准，另一边刷新后看到新名字。",
  ],
  refs: [
    {
      name: "Figma",
      how: "改动还没同步完就关闭时提示「Figma is saving, closing your app will discard changes」，顶部文件名旁显示保存状态。我们的顶栏 Saving… / Saved 和「没存完先提示」参照它。",
      url: "https://forum.figma.com/t/figma-is-saving-closing-your-app-will-discard-changes/53893?page=2",
      shot: "50-figma.png",
    },
    {
      name: "n8n",
      how: "选中节点按 F2 或双击标题即进入改名，Enter 提交、Esc 取消；工作流有未保存改动时离开会弹确认。我们的改名入口和 Enter / Esc 规则参照它。",
      url: "https://docs.n8n.io/keyboard-shortcuts",
      shot: "50-n8n.png",
    },
    {
      name: "即梦",
      how: "画布节点标题双击可改名，回车立即生效，刷新后名字保留。",
      url: "https://jimeng.jianying.com/ai-tool/home",
      shot: "50-jimeng.png",
    },
  ],
};

const N1 = { x: 190, y: 170, w: 300 };
const N2 = { x: 610, y: 170, w: 220 };
const N3 = { x: 950, y: 170, w: 220 };
const AU = { x: 610, y: 610, w: 232 };

export default function Screen({ state, setState }: ScreenProps) {
  const [name, setName] = useState("Serum hero shot");
  const inputRef = useRef<HTMLInputElement>(null);
  const editing = state === "editing";
  const err = state === "error";

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const savedSlot =
    state === "saving" || state === "leave" ? (
      <span className="ml-1 flex items-center gap-1 text-[12px] text-[#6F6C6C]">
        <Loader2 size={12} className="animate-spin" /> Saving…
      </span>
    ) : err ? (
      <button type="button" onClick={() => setState("saving")} className="ml-1 flex items-center gap-1 text-[12px] font-medium text-[#EB502D] hover:underline">
        <CircleAlert size={12} /> Not saved
      </button>
    ) : (
      <span className="ml-1 text-[12px] text-[#9E9E9E]">Saved</span>
    );

  const titleSlot = editing || err ? (
    <input
      ref={inputRef}
      value={name}
      onChange={(e) => setName(e.target.value)}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Enter") setState("saving");
        if (e.key === "Escape") {
          setName("Serum hero shot");
          setState("saved");
        }
      }}
      maxLength={60}
      className={`-ml-1 h-6 w-full rounded-md border bg-white px-1.5 text-[12px] font-medium text-[#250B03] outline-none ${err ? "border-[#EB502D] ring-[3px] ring-[#EB502D]/12" : "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12"}`}
    />
  ) : (
    <span className="flex min-w-0 items-center gap-1.5" onDoubleClick={() => setState("editing")}>
      <span className="shrink-0">{NODE_ICON.image}</span>
      <span className="truncate text-[#250B03]">{name}</span>
      {state === "saved" ? <Check size={13} strokeWidth={2.6} className="shrink-0 text-[#10A239]" /> : null}
      {state === "saving" || state === "leave" ? <Loader2 size={12} className="shrink-0 animate-spin text-[#9E9E9E]" /> : null}
    </span>
  );

  return (
    <Board
      savedSlot={savedSlot}
      titleSlot={
        <span className="ml-1 flex items-center gap-1">
          <button
            type="button"
            onClick={() => (state === "saving" ? setState("leave") : null)}
            className="flex h-9 items-center gap-0.5 rounded-lg px-2 text-[13px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]"
          >
            <ChevronLeft size={15} /> Projects
          </button>
          <span className="flex h-9 items-center rounded-lg border border-[#E8E8E8] bg-white px-3 text-[15px] font-bold shadow-[0_1px_2px_rgb(0_0_0/0.05)]">Summer Serum Launch</span>
        </span>
      }
      onBgClick={() => (editing ? setState("saving") : null)}
    >
      <Wire from={[N1.x + N1.w + 6, N1.y + 26 + 187]} to={[N2.x - 6, N2.y + 26 + 195]} />
      <Wire from={[N2.x + N2.w + 6, N2.y + 26 + 195]} to={[N3.x - 6, N3.y + 26 + 195]} />
      <Wire from={[AU.x + AU.w + 6, AU.y + 26 + 36]} to={[N3.x - 6, N3.y + 26 + 230]} />

      <Node {...N1} titleSlot={titleSlot} meta={editing || err ? undefined : "1080 × 1350"} selected={editing || err} onClick={() => (editing ? null : setState("editing"))}>
        <Media src={MEDIA.serum1} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...N2} title="Shot 1 · Video" icon={NODE_ICON.video} meta="0:05" onClick={() => (editing ? setState("saving") : null)}>
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node {...N3} title="Shot 2 · Video" icon={NODE_ICON.video} meta="0:05" onClick={() => (editing ? setState("saving") : null)}>
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node {...AU} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09">
        <AudioBody />
      </Node>

      {state === "leave" ? (
        <Modal
          title="Your latest changes are still saving"
          subtitle="If you leave now, the new node name may not be kept. This usually takes a second."
          width={440}
          onClose={() => setState("saving")}
          footer={
            <>
              <Btn kind="secondary" onClick={() => setState("saved")}>
                Leave anyway
              </Btn>
              <Btn kind="dark" onClick={() => setState("saving")}>
                Stay
              </Btn>
            </>
          }
        >
          <div className="flex items-center gap-2 rounded-lg bg-[#F5F5F5] px-3 py-2.5 text-[13px] text-[#6F6C6C]">
            <Loader2 size={14} className="animate-spin" />
            Saving “{name}”…
          </div>
        </Modal>
      ) : null}

      {err ? (
        <Toast tone="error" style={{ top: 76 }} action={<span className="flex cursor-pointer items-center gap-1" onClick={() => setState("saving")}><RotateCw size={13} /> Retry</span>}>
          <CircleAlert size={16} />
          Couldn&apos;t save “{name}”. Your text is kept.
        </Toast>
      ) : null}
    </Board>
  );
}
