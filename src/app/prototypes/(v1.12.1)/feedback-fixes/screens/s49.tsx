"use client";
/* #49 删除改到右键菜单(照即梦):节点工具条去掉垃圾桶;节点右键 Copy / Duplicate / Paste | Save to My Assets / Download | Undo / Redo | Delete;
   空白处右键 Add node / Upload / Paste / Undo / Redo;删除不弹确认，底部 toast「Node deleted · Undo」兜底 */
import type { ScreenProps, ScreenSpec } from "../types";
import { Media, MEDIA, Menu, MenuItem, MenuSep } from "../kit";
import { AddNodeMenu, AudioBody, Board, BottomToast, Node, NODE_ICON, NodeToolbar, SubArrow, Wire } from "./_canvas";
import { Bookmark, ClipboardPaste, Copy, CopyPlus, Download, Plus, Redo2, Trash2, Undo2, Upload } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "toolbar", label: "改后：选中节点，工具条没有删除" },
    { id: "node", label: "右键节点：分组菜单，Delete 在最下" },
    { id: "multi", label: "多选后右键：作用于全部选中" },
    { id: "canvas", label: "右键空白处：Add node 等" },
    { id: "deleted", label: "删除后：底部 Undo 提示" },
  ],
  feature: [
    "选中节点 → 卡片上方出现工具条：Edit / Upscale / Download / More，不再有垃圾桶，左键不会误删。",
    "在节点上点右键 → 弹出 BuzzVideo 自己的菜单（不再是浏览器默认菜单），分四组：Copy ⌘C / Duplicate ⌘D / Paste ⌘V ｜ Save to My Assets / Download ｜ Undo ⌘Z / Redo ⌘⇧Z ｜ Delete ⌫（红色，最下方）。Windows 上快捷键显示为 Ctrl。",
    "框选或 Shift 点选多个节点后右键 → 菜单顶部写「2 nodes selected」，各项作用于全部选中节点，Delete 写成「Delete 2 nodes」。",
    "在画布空白处右键 → Add node ›（二级菜单与左侧 Add node 完全同一份清单）/ Upload / Paste ⌘V / Undo / Redo；新节点落在右键的位置。",
    "点 Delete 或按 Delete / Backspace → 直接删除，不弹二次确认；底部出现「Node deleted · Undo ⌘Z」约 6 秒，点 Undo 或按 ⌘Z / Ctrl+Z 恢复节点和它的连线。",
    "点菜单外任意处、按 Esc 或滚动画布 → 菜单收起。",
  ],
  edge: [
    "剪贴板里没有节点时，Paste 置灰。",
    "Download / Save to My Assets 只对有产出的节点可用；空节点（No Video Generated）这两项置灰。",
    "节点正在生成时 Delete 仍可用，删除即取消该任务、未完成的部分不扣积分；toast 文案改为「Node deleted · Generation cancelled」，Undo 只恢复节点不恢复任务。",
    "6 秒 toast 消失后仍可用 ⌘Z 撤销（撤销栈至少保留 50 步，刷新页面后清空）。",
    "菜单贴近画面边缘时自动向左 / 向上展开，不被裁切。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布节点右键菜单：复制 ⌘C / 复制副本 ⌘D / 粘贴 ⌘V / 保存到主体库 / 下载 / 撤销 ⌘Z / 重做 ⌘⇧Z / 删除 ⌫（最下方）；选中节点的顶部工具条只有编辑类工具，没有删除。我们的分组、快捷键标注和工具条去垃圾桶都照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "49-jimeng.png",
    },
    {
      name: "Freepik Spaces",
      how: "画布空白处右键直接打开加节点菜单（node picker），和「+」按钮是同一份清单；Delete / Backspace 删除选中节点、⌘D 复制。我们空白处右键的 Add node 二级菜单参照它。",
      url: "https://www.freepik.com/ai/docs/your-first-space",
    },
    {
      name: "FLORA",
      how: "选中任意个节点按 Backspace / Delete 删除，⌘C / ⌘V 复制粘贴节点，右键打开菜单；删除不弹确认。",
      url: "https://docs.flora.ai/editor/navigation",
      shot: "49-flora.png",
    },
  ],
};

const IMG = { x: 130, y: 170, w: 272 };
const S1 = { x: 500, y: 170, w: 192 };
const S2 = { x: 790, y: 170, w: 192 };
const AU = { x: 480, y: 566, w: 232 };

export default function Screen({ state, setState }: ScreenProps) {
  const deleted = state === "deleted";
  const imgSel = state === "toolbar" || state === "node" || state === "multi";
  const s1Sel = state === "multi";
  const cardMid = IMG.y + 26 + 170;
  const s1Mid = S1.y + 26 + 171;

  const nodeMenu = (multi: boolean) => (
    <Menu className="w-[232px]" style={{ left: multi ? 600 : 320, top: multi ? 330 : 330 }}>
      {multi ? <div className="px-2.5 pt-1 pb-1.5 text-[12px] font-medium text-[#9E9E9E]">2 nodes selected</div> : null}
      <MenuItem icon={<Copy size={15} />} kbd="⌘C" onClick={() => setState("toolbar")}>
        Copy
      </MenuItem>
      <MenuItem icon={<CopyPlus size={15} />} kbd="⌘D" onClick={() => setState("toolbar")}>
        Duplicate
      </MenuItem>
      <MenuItem icon={<ClipboardPaste size={15} />} kbd="⌘V" onClick={() => setState("toolbar")}>
        Paste
      </MenuItem>
      <MenuSep />
      <MenuItem icon={<Bookmark size={15} />} onClick={() => setState("toolbar")}>
        Save to My Assets
      </MenuItem>
      <MenuItem icon={<Download size={15} />} onClick={() => setState("toolbar")}>
        Download
      </MenuItem>
      <MenuSep />
      <MenuItem icon={<Undo2 size={15} />} kbd="⌘Z">
        Undo
      </MenuItem>
      <MenuItem icon={<Redo2 size={15} />} kbd="⌘⇧Z">
        Redo
      </MenuItem>
      <MenuSep />
      <MenuItem danger icon={<Trash2 size={15} />} kbd="⌫" onClick={() => setState("deleted")}>
        {multi ? "Delete 2 nodes" : "Delete"}
      </MenuItem>
    </Menu>
  );

  return (
    <Board
      onBgClick={() => (state === "deleted" ? null : setState("toolbar"))}
      onBgContextMenu={() => setState("canvas")}
    >
      {/* 连线 */}
      {!deleted ? <Wire from={[IMG.x + IMG.w + 6, cardMid]} to={[S1.x - 6, s1Mid]} /> : null}
      <Wire from={[S1.x + S1.w + 6, s1Mid]} to={[S2.x - 6, s1Mid]} />

      {!deleted ? (
        <Node
          {...IMG}
          title="Model · Front view"
          icon={NODE_ICON.image}
          meta="1080 × 1350"
          selected={imgSel}
          onClick={() => setState("toolbar")}
          onContextMenu={() => setState(state === "multi" ? "multi" : "node")}
        >
          <Media src={MEDIA.serum1} ratio="4/5" rounded="rounded-none" />
        </Node>
      ) : null}
      <Node
        {...S1}
        title="Shot 1 · Video"
        icon={NODE_ICON.video}
        meta="0:05"
        selected={s1Sel}
        onClick={() => setState("toolbar")}
        onContextMenu={() => setState("node")}
      >
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>
      <Node {...S2} title="Shot 2 · Video" icon={NODE_ICON.video} meta="0:05" onClick={() => setState("toolbar")} onContextMenu={() => setState("node")}>
          <Media src={MEDIA.ugc2} video ratio="9/16" rounded="rounded-none" />
        </Node>

      <Wire from={[AU.x + AU.w + 6, AU.y + 26 + 36]} to={[S2.x - 6, s1Mid]} />
      <Node {...AU} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09" onClick={() => setState("toolbar")} onContextMenu={() => setState("node")}>
        <AudioBody />
      </Node>

      {/* 选中后的工具条：没有垃圾桶 */}
      {state === "toolbar" ? <NodeToolbar x={IMG.x} y={IMG.y - 50} /> : null}

      {/* 多选：选中框 */}
      {state === "multi" ? (
        <div className="pointer-events-none absolute z-[8] rounded-lg border border-[#FF5E1A]/60 bg-[#FF5E1A]/[0.04]" style={{ left: IMG.x - 14, top: IMG.y - 12, width: S1.x + S1.w - IMG.x + 28, height: 400 }} />
      ) : null}

      {state === "node" ? nodeMenu(false) : null}
      {state === "multi" ? nodeMenu(true) : null}

      {/* 空白处右键 */}
      {state === "canvas" ? (
        <>
          <span className="absolute z-30 size-2 rounded-full bg-[#FF5E1A]" style={{ left: 1046, top: 416 }} />
          <Menu className="w-[200px]" style={{ left: 1050, top: 420 }}>
            <MenuItem icon={<Plus size={15} />} active>
              <span className="flex items-center justify-between">
                Add node
                <SubArrow />
              </span>
            </MenuItem>
            <MenuItem icon={<Upload size={15} />}>Upload</MenuItem>
            <MenuItem icon={<ClipboardPaste size={15} />} kbd="⌘V">
              Paste
            </MenuItem>
            <MenuSep />
            <MenuItem icon={<Undo2 size={15} />} kbd="⌘Z">
              Undo
            </MenuItem>
            <MenuItem icon={<Redo2 size={15} />} kbd="⌘⇧Z">
              Redo
            </MenuItem>
          </Menu>
          <AddNodeMenu style={{ left: 812, top: 176 }} onPick={() => setState("toolbar")} />
        </>
      ) : null}

      {deleted ? (
        <BottomToast action="Undo ⌘Z" onAction={() => setState("toolbar")}>
          Node deleted
        </BottomToast>
      ) : null}
    </Board>
  );
}
