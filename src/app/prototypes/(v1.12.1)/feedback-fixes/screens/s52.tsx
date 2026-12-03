"use client";
/* #52 连线加粗、好点选：常态线宽按屏幕 2px 算;悬停 / 选中变 3px 橙色，线中间出现剪刀，点一下断开;右键连线 Unlink;
   拖出不合法连线时提示「These nodes can't be connected」(照即梦) */
import type { ScreenProps, ScreenSpec } from "../types";
import { Media, MEDIA, Menu, MenuItem, Toast } from "../kit";
import { AudioBody, Board, EmptyBody, BottomToast, Node, NODE_ICON, Wire } from "./_canvas";
import { CircleAlert, MousePointer2, Scissors } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "idle", label: "改后：常态线 2px，任何缩放都看得清" },
    { id: "hover", label: "悬停：加粗变橙，出现剪刀" },
    { id: "selected", label: "点中：剪刀 + 操作提示" },
    { id: "menu", label: "右键连线：Unlink" },
    { id: "unlinked", label: "断开后：底部 Undo 提示" },
    { id: "invalid", label: "异常：拖出接不上的连线" },
  ],
  feature: [
    "常态连线按屏幕像素画，约 2px 灰线，画布缩到 25% 也看得见（现在是画布单位 2px，33% 缩放下只剩 0.7px）。",
    "鼠标离线 8px 以内即算悬停（可点区域固定为屏幕 16px，不随缩放变小）→ 线变 3px 交互橙，线的中点出现剪刀按钮。",
    "点线 → 选中，保持橙色和剪刀，下方出现提示「Click ✂ or press Delete to unlink」；点剪刀或按 Delete / Backspace → 断开。",
    "右键连线 → 菜单「Unlink ⌫」（和 #49 节点右键菜单同一套样式）。",
    "断开后底部提示「Connection removed · Undo ⌘Z」约 6 秒，点 Undo 或 ⌘Z 恢复这条线。",
    "从输出点拖到一个接不上的节点（类型不兼容，如把视频输出拖到只能上传、不接收输入的图片节点上）→ 松手不连线，顶部提示「These nodes can't be connected」，3 秒消失。",
  ],
  edge: [
    "断开的是下游节点正在用的输入时，下游节点标题旁出现「Input removed」小字，不自动重新生成、不扣积分。",
    "下游节点正在生成时断开：当前任务照常跑完（用断开前的输入），提示文案改为「Connection removed · Takes effect on next run」。",
    "两条线重叠时，悬停只高亮最上面一条；剪刀位置跟着被悬停的那条线。",
    "触控板 / 触屏：点线即选中（没有悬停态），剪刀直接出现。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布里鼠标悬停或点中连线，线上直接出现剪刀图标，点一下断开；拖出不合法的连线时顶部弹 toast「无法连接这些节点」，不会连出无效的线。剪刀断开和不合法提示都照它做。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "52-jimeng.png",
    },
    {
      name: "n8n",
      how: "官方文档：悬停在两个节点之间的连线上，线上出现 Delete 按钮，点它删除连线；我们的「悬停出按钮」交互与它一致。",
      url: "https://docs.n8n.io/build/understand-workflows/workflow-components/connect-nodes-together",
      shot: "52-n8n.png",
    },
    {
      name: "Freepik Spaces",
      how: "删除连线：点中后按 Delete / Backspace，或右键连线选 Delete。我们的键盘删除和右键 Unlink 参照它。",
      url: "https://www.freepik.com/ai/docs/nodes-and-connectors",
    },
  ],
};

const A = { x: 150, y: 170, w: 272 }; // 图片 4:5 → 卡片高 340
const B = { x: 720, y: 170, w: 200 }; // 视频 9:16 → 356
const S2 = { x: 1010, y: 170, w: 220 };
const AU = { x: 360, y: 610, w: 232 };
const AY = A.y + 26 + 170;
const BY = B.y + 26 + 178;
const P1: [number, number] = [A.x + A.w + 6, AY];
const P2: [number, number] = [B.x - 6, BY];
const MID: [number, number] = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2];

export default function Screen({ state, setState }: ScreenProps) {
  const linked = state !== "unlinked";
  const tone = state === "hover" || state === "selected" || state === "menu" ? (state === "hover" ? "hover" : "selected") : "idle";
  const showScissors = state === "hover" || state === "selected";

  return (
    <Board zoom="33%" onBgClick={() => (state === "unlinked" ? null : setState("idle"))}>
      {linked ? (
        <Wire
          from={P1}
          to={P2}
          tone={tone}
          onEnter={() => state === "idle" && setState("hover")}
          onLeave={() => state === "hover" && setState("idle")}
          onClick={() => setState("selected")}
          onContextMenu={() => setState("menu")}
        />
      ) : null}
      {/* 第二条常态连线：音频 → 视频 */}
      <Wire from={[AU.x + AU.w + 6, AU.y + 26 + 36]} to={[B.x - 6, BY + 40]} />

      <Node {...A} title="Product · Serum bottle" icon={NODE_ICON.image} meta="1080 × 1350" onClick={() => setState("idle")}>
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...B} title="Shot 1 · Video" icon={NODE_ICON.video} meta="0:05" onClick={() => setState("idle")}>
        <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Wire from={[B.x + B.w + 6, BY]} to={[S2.x - 6, S2.y + 26 + 150]} />
      <Node {...S2} title="Shot 2 · Video" icon={NODE_ICON.video} onClick={() => setState("idle")}>
        <EmptyBody h={300} />
      </Node>
      <Node {...AU} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09" onClick={() => setState("idle")}>
        <AudioBody />
      </Node>

      {/* 剪刀 */}
      {linked && showScissors ? (
        <button
          type="button"
          title="Unlink"
          onClick={(e) => {
            e.stopPropagation();
            setState("unlinked");
          }}
          className="absolute z-20 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FF5E1A] bg-white text-[#FF5E1A] shadow-[0_2px_8px_rgb(37_11_3/0.14)] hover:bg-[#FFF6F0]"
          style={{ left: MID[0], top: MID[1] }}
        >
          <Scissors size={15} strokeWidth={2.2} />
        </button>
      ) : null}
      {state === "hover" ? <MousePointer2 size={18} className="absolute z-30 fill-[#250B03] text-white" style={{ left: MID[0] + 14, top: MID[1] + 8 }} /> : null}

      {/* 点中后的操作提示 */}
      {state === "selected" ? (
        <div className="absolute z-20 -translate-x-1/2 rounded-lg bg-[#250B03] px-3 py-2 text-[12px] leading-[18px] text-white shadow-[0_8px_24px_rgb(37_11_3/0.18)]" style={{ left: MID[0], top: MID[1] + 26 }}>
          Click <Scissors size={12} className="mx-0.5 inline -translate-y-px" /> or press <b className="font-semibold">Delete</b> to unlink
        </div>
      ) : null}

      {/* 右键连线 */}
      {state === "menu" ? (
        <Menu className="w-[200px]" style={{ left: MID[0] + 4, top: MID[1] + 6 }}>
          <MenuItem danger icon={<Scissors size={15} />} kbd="⌫" onClick={() => setState("unlinked")}>
            Unlink
          </MenuItem>
        </Menu>
      ) : null}

      {state === "unlinked" ? (
        <BottomToast action="Undo ⌘Z" onAction={() => setState("idle")}>
          Connection removed
        </BottomToast>
      ) : null}

      {/* 不合法连线：从配音输出拖到只能上传的图片节点输入 */}
      {state === "invalid" ? (
        <>
          <div className="pointer-events-none absolute inset-0 z-[25]">
            <svg className="absolute inset-0" width="100%" height="100%">
              <line x1={AU.x + AU.w + 6} y1={AU.y + 26 + 36} x2={A.x + A.w - 40} y2={A.y + 26 + 250} stroke="#9E9E9E" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
          <div className="pointer-events-none absolute z-[24] rounded-xl ring-2 ring-[#EB502D]/70" style={{ left: A.x, top: A.y + 26, width: A.w, height: 340 }} />
          <MousePointer2 size={18} className="absolute z-30 fill-[#250B03] text-white" style={{ left: A.x + A.w - 42, top: A.y + 26 + 248 }} />
          <Toast style={{ top: 76 }}>
            <CircleAlert size={16} className="text-[#FFBF00]" />
            These nodes can&apos;t be connected
          </Toast>
        </>
      ) : null}
    </Board>
  );
}
