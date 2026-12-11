"use client";
/* #49 删除改到右键菜单。底图 = UAT 真实画布(_uat.tsx);改动只有两处：
   1. 选中节点的工具条去掉垃圾桶(UAT 现在是 Upscale Video / Lip Sync / Character Swap / Motion Control / 3D to Video | Download Video / Favorites / 复制 / 删除)
   2. 新增节点右键菜单(照即梦画布节点右键菜单：纯文字、右侧快捷键、删除放最下) */
import type { ScreenProps, ScreenSpec } from "../types";
import { MEDIA } from "../kit";
import { UatBoard, UatContextMenu, UatNode, UatNodeToolbar, UatVideoBody, UatWire } from "./_uat";

export const spec: ScreenSpec = {
  states: [
    { id: "toolbar", label: "改后：选中节点，工具条没有删除" },
    { id: "node", label: "右键节点：菜单，Delete 在最下" },
    { id: "deleted", label: "删除后：节点和连线一起消失" },
    { id: "before", label: "对照：UAT 现在的工具条" },
  ],
  feature: [
    "画布、节点都和 UAT 现在一样，只改两处：选中节点的工具条去掉垃圾桶、Download Video 和 Favorites 只放图标；新增节点右键菜单。",
    "选中节点 → 上方工具条左边五个工具和 UAT 现在一样（Upscale Video / Lip Sync / Character Swap / Motion Control / 3D to Video）；分隔线右边改成只放图标：下载、收藏、复制，鼠标悬停出文字提示（Download Video / Favorites / Duplicate）。最右的垃圾桶拿掉，避免点复制或下载时误点删除。",
    "在节点上点右键 → 弹出菜单（不再是浏览器默认菜单），分三组：Copy ⌘C / Duplicate ⌘D / Paste ⌘V ｜ Download Video ｜ Undo ⌘Z / Redo ⌘⇧Z ｜ Delete ⌫（最下方）。Windows 上显示 Ctrl。",
    "在节点上点 Delete 或选中节点后按 Delete / Backspace → 直接删除节点和它的连线，不弹确认；用顶栏撤销或 ⌘Z 恢复（和 UAT 现在的撤销一致）。",
    "点菜单外任意处、按 Esc 或拖动画布 → 菜单收起。画布空白处右键不在这次范围内，保持现状。",
  ],
  edge: [
    "剪贴板里没有节点时，Paste 置灰；没有可重做的操作时，Redo 置灰。",
    "空节点（No Video Generated）没有产出，Download 置灰。",
    "节点正在生成时也可以删除，删除即取消任务，按 UAT 现有的取消规则处理积分。",
    "菜单贴近画面右边或下边时，向左 / 向上展开，不被裁切。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布节点右键菜单：纯文字、快捷键靠右，复制 ⌘C / 复制副本 ⌘D / 粘贴 ⌘V ｜ 下载 ｜ 重做 / 撤销 ｜ 删除 ⌫ 放在最下；选中节点的顶部工具条只有编辑类工具，没有删除。我们的节点右键菜单照它。",
      url: "https://jimeng.jianying.com/ai-tool/home",
      shot: "49-jimeng-node-menu.png",
    },
  ],
};

const W = 210;
const H = 280; // 3:4
const A = { x: 270, y: 262 };
const B = { x: 630, y: 116 };
const C = { x: 630, y: 440 };
const mid = (p: { y: number }) => p.y + 18 + H / 2;

export default function Screen({ state, setState }: ScreenProps) {
  const deleted = state === "deleted";
  const bSel = state === "toolbar" || state === "node" || state === "before";

  return (
    <UatBoard zoom="63%" onBgClick={() => setState(deleted ? "deleted" : "toolbar")}>
      {!deleted ? <UatWire from={[A.x + W + 6, mid(A)]} to={[B.x - 6, mid(B)]} hot={bSel} /> : null}
      <UatWire from={[A.x + W + 6, mid(A)]} to={[C.x - 6, mid(C)]} />

      <UatNode {...A} w={W} kind="video" nodeId="386470039876513793" hot={bSel} onClick={() => setState("toolbar")} onContextMenu={() => setState("node")}>
        <UatVideoBody src={MEDIA.serum1} />
      </UatNode>
      {!deleted ? (
        <UatNode {...B} w={W} kind="video" nodeId="386470039876513798" selected={bSel} onClick={() => setState("toolbar")} onContextMenu={() => setState("node")}>
          <UatVideoBody src={MEDIA.serum2} />
        </UatNode>
      ) : null}
      <UatNode {...C} w={W} kind="video" nodeId="386470039876513801" onClick={() => setState("toolbar")} onContextMenu={() => setState("node")}>
        <UatVideoBody src={MEDIA.serum3} />
      </UatNode>

      {/* 工具条：改后没有删除；对照态是 UAT 现在的样子 */}
      {state === "toolbar" || state === "node" ? <UatNodeToolbar cx={B.x + W / 2} y={B.y - 52} withDelete={false} iconOnly /> : null}
      {state === "before" ? <UatNodeToolbar cx={B.x + W / 2} y={B.y - 52} withDelete onDelete={() => setState("deleted")} /> : null}

      {state === "node" ? (
        <UatContextMenu
          style={{ left: B.x + 120, top: B.y + 70 }}
          groups={[
            [
              { label: "Copy", kbd: "⌘ C" },
              { label: "Duplicate", kbd: "⌘ D" },
              { label: "Paste", kbd: "⌘ V", disabled: true },
            ],
            [{ label: "Download Video" }],
            [
              { label: "Undo", kbd: "⌘ Z" },
              { label: "Redo", kbd: "⌘ ⇧ Z", disabled: true },
            ],
            [{ label: "Delete", kbd: "⌫", onClick: () => setState("deleted") }],
          ]}
        />
      ) : null}

    </UatBoard>
  );
}
