"use client";
/* #24 Canvas 基础可用性：项目名可改、显示本项目积分、工具栏移入展开文字、节点用名字不显示 ID、
   拖文件进画布有投放区且落点避让、Add node 菜单统一并在「+」连出时置灰接不上的类型 */
import { useEffect, useRef, useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Media, MEDIA, Menu, MenuItem, MenuSep } from "../kit";
import { AddNodeMenu, AudioBody, Board, EmptyBody, Node, NODE_ICON, NodeToolbar, Wire } from "./_canvas";
import { AudioLines, Copy, FileImage, Hash, Pencil, Upload } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：有项目名、本项目积分、节点名" },
    { id: "rail", label: "工具栏移入：整列展开文字 + Add node" },
    { id: "rename", label: "点项目名直接改" },
    { id: "more", label: "节点 More：Copy node ID" },
    { id: "drop", label: "拖 3 个文件进画布：投放区" },
    { id: "placed", label: "松手后：新节点自动排开" },
    { id: "plus", label: "从「+」连出：接不上的置灰" },
  ],
  feature: [
    "新建项目默认用首条 prompt 或首个上传文件名起名（不再叫 Untitled）；点顶栏项目名 → 变成输入框，Enter 或点空白处保存，Esc 取消。",
    "顶栏账户余额左边显示「This project · 1,240 credits」，即本项目累计花费，给客户报价和内部核算用。",
    "左侧工具栏平时是窄图标栏；鼠标移入工具栏 → 整列同时展开显示名称（Add node / Assets / Workflows / 3D Studio / Image / Video / Audio Generator），移出收回。",
    "点工具栏「+」→ 右侧弹出 Add node 菜单，和双击画布、右键 Add node、节点「+」连出是同一份清单（含 3D Studio、Timeline）。",
    "节点标题默认按「类型 + 序号」命名（Shot 1 · Video），上传的文件用文件名；双击标题可改名。18 位节点 ID 不再显示，挪到节点工具条 More 菜单里的「Copy node ID」。",
    "从系统拖文件进画布 → 整块画布显示橙色投放区和文件数「Drop to add 3 files」；松手 → 图片变 Image 节点、视频变 Video 节点、音频变 Audio 节点，按空位依次排开不压已有节点，新节点橙色边框闪约 2 秒。",
    "点节点右侧「+」→ 弹出 Add next node 菜单，接不上当前节点输出的类型置灰（例如图片节点后面不能接 Audio Generator 和上传类）。",
  ],
  edge: [
    "拖入不支持的文件（如 .pdf）→ 投放区变灰并写「PDF files aren't supported」，松手不创建节点。",
    "一次拖入超过 20 个文件 → 只加前 20 个，提示「Added 20 of 26 files. Add the rest from Assets.」。",
    "拖到已有节点上（而不是空白处）→ 该节点高亮，松手 = 替换该节点的素材，不新建节点。",
    "项目名为空时按 Enter → 恢复原名；最长 80 个字符。",
    "本项目积分只统计成功扣费的生成；失败退回的积分不计入。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布左侧工具栏鼠标移入整列淡入文字；双击画布和工具栏「+」是同一份节点清单；从节点「+」连出时接不上的类型置灰；新节点自动命名为「视频 1」；发送键旁显示本次积分。我们的工具栏展开、统一菜单、置灰和命名都照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "24-jimeng.png",
    },
    {
      name: "Freepik Spaces",
      how: "把文件直接拖进 Space 即生成对应类型的节点；空白处右键、「+」按钮打开同一个 node picker。我们的拖入建节点和统一菜单参照它。",
      url: "https://www.freepik.com/ai/docs/your-first-space",
      shot: "24-freepik.png",
    },
    {
      name: "Krea Nodes",
      how: "从节点连接点拖出时只列出能接上的节点类型。我们「+」连出时置灰不兼容类型参照它。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
    },
  ],
};

const IMG = { x: 170, y: 140, w: 240 }; // 4:5 → 300
const S1 = { x: 520, y: 140, w: 200 };
const S2 = { x: 820, y: 140, w: 200 };
const CARD_H = 300;
const MID = 140 + 26 + 150;

const FILES = [
  { name: "model-front.jpg", icon: <FileImage size={14} /> },
  { name: "bottle.png", icon: <FileImage size={14} /> },
  { name: "voiceover.mp3", icon: <AudioLines size={14} /> },
];

export default function Screen({ state, setState }: ScreenProps) {
  const [title, setTitle] = useState("Summer Serum Launch");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state === "rename") inputRef.current?.select();
  }, [state]);

  const titleSlot =
    state === "rename" ? (
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape" ? setState("default") : null)}
        maxLength={80}
        className="ml-1 h-9 w-[240px] rounded-lg border border-[#FF5E1A] bg-white px-3 text-[15px] font-bold text-[#250B03] ring-[3px] ring-[#FF5E1A]/12 outline-none"
      />
    ) : (
      <button
        type="button"
        onClick={() => setState("rename")}
        className="group ml-1 flex h-9 items-center gap-2 rounded-lg border border-[#E8E8E8] bg-white px-3 text-[15px] font-bold shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-[#F5F5F5]"
      >
        {title}
        <Pencil size={13} className="text-[#9E9E9E]" />
      </button>
    );

  const placed = state === "placed";

  return (
    <Board
      titleSlot={titleSlot}
      projectCredits={1240}
      rail={state === "rail" ? "expanded" : "collapsed"}
      onRailAdd={(k) => (k === "add" ? setState("rail") : null)}
      railMenu={state === "rail" ? <AddNodeMenu title="Add node" style={{ left: 220, top: 196 }} onPick={() => setState("default")} /> : null}
      onBgClick={() => setState("default")}
    >
      <Wire from={[IMG.x + IMG.w + (state === "plus" ? 14 : 6), MID]} to={[S1.x - 6, MID]} />
      <Wire from={[S1.x + S1.w + 6, MID]} to={[S2.x - 6, MID]} />

      <Node
        {...IMG}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
        selected={state === "more" || state === "plus"}
        plus={state === "plus"}
        onPlus={() => setState("default")}
        onClick={() => setState("more")}
        z={state === "plus" ? 25 : 10}
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...S1} title="Shot 1 · Video" icon={NODE_ICON.video} onClick={() => setState("default")}>
        <EmptyBody h={CARD_H} />
      </Node>
      <Node {...S2} title="Shot 2 · Video" icon={NODE_ICON.video} onClick={() => setState("default")}>
        <EmptyBody h={CARD_H} />
      </Node>

      {/* 松手后：三个新节点落在空位，橙框闪一下 */}
      {placed ? (
        <>
          <Node x={520} y={500} w={150} title="model-front.jpg" icon={NODE_ICON.image} flash>
            <Media src={MEDIA.puffer} ratio="1/1" rounded="rounded-none" />
          </Node>
          <Node x={700} y={500} w={150} title="bottle.png" icon={NODE_ICON.image} flash>
            <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
          </Node>
          <Node x={880} y={500} w={232} title="voiceover.mp3" icon={NODE_ICON.audio} meta="0:09" flash>
            <AudioBody label="voiceover.mp3" />
          </Node>
        </>
      ) : null}

      {/* 节点工具条 More：改名 + Copy node ID */}
      {state === "more" ? (
        <>
          <NodeToolbar x={IMG.x} y={IMG.y - 52} moreOpen onMore={() => setState("default")} />
          <Menu className="w-[248px]" style={{ left: IMG.x + 150, top: IMG.y - 4 }}>
            <MenuItem icon={<Pencil size={15} />} kbd="F2">
              Rename
            </MenuItem>
            <MenuItem icon={<Copy size={15} />} onClick={() => setState("default")}>
              Copy node ID
            </MenuItem>
            <MenuSep />
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] text-[#9E9E9E]">
              <Hash size={12} />
              1867203915542089731
            </div>
          </Menu>
        </>
      ) : null}

      {/* 「+」连出：接不上的类型置灰 */}
      {state === "plus" ? (
        <AddNodeMenu
          title="Add next node"
          style={{ left: IMG.x + IMG.w + 28, top: 150 }}
          disabled={["up-image", "up-video", "up-audio", "gen-audio", "voice"]}
          onPick={() => setState("default")}
        />
      ) : null}

      {/* 拖文件进画布：整块投放区 */}
      {state === "drop" ? (
        <div className="absolute inset-0 z-20 flex items-center justify-center border-2 border-[#FF5E1A] bg-[#FF5E1A]/[0.06]" onClick={() => setState("placed")}>
          <div className="flex w-[400px] flex-col items-center rounded-xl border border-[#E8E8E8] bg-white px-6 py-6 text-center shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]">
            <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-[#FFF1E8] text-[#FF5E1A]">
              <Upload size={20} />
            </span>
            <div className="text-[18px] font-bold text-[#250B03]">Drop to add 3 files</div>
            <div className="mt-1 text-[13px] leading-5 text-[#6F6C6C]">Images become Image nodes, videos become Video nodes, audio becomes Audio nodes.</div>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {FILES.map((f) => (
                <span key={f.name} className="flex h-7 items-center gap-1.5 rounded-md border border-[#E8E8E8] bg-white px-2 text-[12px] font-medium text-[#250B03]">
                  <span className="text-[#6F6C6C]">{f.icon}</span>
                  {f.name}
                </span>
              ))}
            </div>
          </div>
          {/* 拖动中的文件 */}
          <div className="absolute" style={{ left: 820, top: 560 }}>
            <div className="relative">
              <div className="absolute top-1.5 left-1.5 size-16 rotate-6 rounded-lg border border-[#E8E8E8] bg-white" />
              <div className="relative size-16 overflow-hidden rounded-lg border-2 border-white shadow-[0_8px_24px_rgb(37_11_3/0.18)]">
                <Media src={MEDIA.puffer} ratio="1/1" rounded="rounded-none" />
              </div>
              <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-[#FF5E1A] text-[11px] font-bold text-white">3</span>
            </div>
          </div>
        </div>
      ) : null}

    </Board>
  );
}
