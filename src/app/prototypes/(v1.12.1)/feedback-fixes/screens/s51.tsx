"use client";
/* #51 Prompt 面板不挡「+」:面板贴在节点正下方、左边与节点对齐、最宽为节点 1.5 倍，拉高也只向下长;
   节点左右连接点层级永远高于面板;点画布空白处自动收起(prompt 保留) */
import { useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Media, MEDIA, Pill } from "../kit";
import { AddNodeMenu, Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import { ChevronDown, ImagePlus, Sparkles } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：面板贴节点下方，「+」露在外面" },
    { id: "expanded", label: "拉高面板：只向下长，「+」仍可点" },
    { id: "plus", label: "直接点「+」连出新节点" },
    { id: "closed", label: "点空白处：面板收起，prompt 保留" },
  ],
  feature: [
    "选中生成节点 → Prompt 面板出现在节点正下方，左边与节点左边对齐，宽度最多为节点宽度的 1.5 倍；放不下的设置（模型、比例、清晰度）收成一行 chip。",
    "节点左右两侧的连接点（左输入、右「+」）层级永远高于 Prompt 面板，面板打开时也能直接点「+」或从「+」拖出连线，不需要先按 Esc。",
    "拖面板右下角把输入框拉高 → 面板只向下长（最高 360px，超出在框内滚动），不向右铺开盖住下游节点。",
    "点「+」→ 在「+」右侧弹出 Add node 菜单（与左侧 Add node 同一份清单），接不上的类型置灰；选一项后新节点放在当前节点右侧。",
    "点画布空白处 → 面板收起；输入了一半的 prompt 保留在节点里，再点节点即展开。按 Esc 同样收起。",
  ],
  edge: [
    "节点靠近画面底部、下方放不下面板时，画布自动向上平移把面板完整露出，不改成向右或向上弹出。",
    "画布缩到很小（≤ 33%）时，面板按屏幕尺寸显示、不随画布缩小，但仍左对齐节点、不压住「+」。",
    "同时选中多个节点时不显示 Prompt 面板，只显示多选工具条。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布里选中节点后，参数和输入框出现在节点下方，节点右侧的「+」始终露出可以直接连出；模型、比例、时长收成一行 chip。我们的面板位置和 chip 收纳照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "51-jimeng.png",
    },
    {
      name: "FLORA",
      how: "官方文档：从节点的「+」按钮左键拖出连线；选中节点按 H 隐藏 prompt 浮层，prompt 浮层不挡连接操作。我们的「+」层级高于面板、点空白处收起参照它。",
      url: "https://docs.flora.ai/editor/navigation",
      shot: "51-flora.png",
    },
  ],
};

const N1 = { x: 190, y: 140, w: 280 };
const N2 = { x: 670, y: 140, w: 220 };
const CARD_H = 250;
const MIDY = N1.y + 26 + CARD_H / 2;

const SHORT = "A glass serum bottle on wet stone, soft morning light, water droplets, macro shot, shallow depth of field";
const LONG =
  SHORT +
  ". Pink liquid catches the light, a few fresh peony petals around the base, clean marble background, warm highlights on the dropper cap, no text, no logo on the bottle, premium skincare editorial look, 9:16 vertical framing with space at the top for a headline.";

export default function Screen({ state, setState }: ScreenProps) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const open = state !== "closed";
  const tall = state === "expanded";
  const text = prompt ?? (tall ? LONG : SHORT);

  return (
    <Board onBgClick={() => setState("closed")}>
      <Wire from={[N1.x + N1.w + 14, MIDY]} to={[N2.x - 6, N2.y + 26 + 195]} />
      <Wire from={[N2.x + N2.w + 6, N2.y + 26 + 195]} to={[1010, 336]} />

      <Node
        {...N1}
        title="Shot 1 · Image"
        icon={NODE_ICON.image}
        meta="Image Generator"
        selected={open}
        plus
        onPlus={() => setState(state === "plus" ? "default" : "plus")}
        onClick={() => setState("default")}
        z={25}
      >
        <EmptyBody kind="image" h={CARD_H} />
      </Node>
      <Node {...N2} title="Shot 2 · Video" icon={NODE_ICON.video} meta="0:05" onClick={() => setState("closed")}>
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node x={1016} y={140} w={200} title="Shot 3 · Video" icon={NODE_ICON.video} onClick={() => setState("closed")}>
        <EmptyBody h={340} />
      </Node>

      {/* Prompt 面板：贴在节点下方、左对齐、宽 1.5 倍以内 */}
      {open ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute z-20 flex flex-col rounded-xl border border-[#E8E8E8] bg-white p-3 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]"
          style={{ left: N1.x, top: N1.y + 26 + CARD_H + 12, width: Math.round(N1.w * 1.5) }}
        >
          <div className="mb-2 flex gap-1.5">
            <button type="button" className="flex size-12 items-center justify-center rounded-lg border border-[#E8E8E8] text-[#9E9E9E] hover:bg-[#F5F5F5]" title="Add reference">
              <ImagePlus size={16} />
            </button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full resize-none rounded-md bg-transparent text-[13px] leading-5 text-[#250B03] outline-none"
            style={{ height: tall ? 140 : 60 }}
          />
          <div className="mt-2 flex items-center gap-1.5">
            <Pill icon={<Sparkles size={12} />}>
              Nano Banana 2 <ChevronDown size={12} className="text-[#9E9E9E]" />
            </Pill>
            <Pill>9:16</Pill>
            <Pill>2K</Pill>
            <Btn kind="primary" size="sm" className="ml-auto">
              Generate · 8 credits
            </Btn>
          </div>
          {/* 右下角拉高手柄 */}
          <span className="absolute right-1.5 bottom-1.5 h-2.5 w-2.5 cursor-ns-resize border-r-2 border-b-2 border-[#D9D9D9]" title="Drag to resize" />
        </div>
      ) : null}

      {/* 收起后：prompt 保留，节点下方显示一行摘要 */}
      {!open ? (
        <div className="absolute z-10 truncate text-[12px] text-[#9E9E9E]" style={{ left: N1.x + 2, top: N1.y + 26 + CARD_H + 10, width: N1.w }}>
          {text}
        </div>
      ) : null}

      {/* 点「+」→ Add node 菜单，接不上的类型置灰 */}
      {state === "plus" ? (
        <AddNodeMenu
          title="Add next node"
          style={{ left: N1.x + N1.w + 26, top: 112 }}
          disabled={["up-image", "up-video", "up-audio", "avatar", "voice"]}
          onPick={() => setState("default")}
        />
      ) : null}
    </Board>
  );
}
