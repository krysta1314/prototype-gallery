"use client";
/* #26 新节点不再叠在一起：工具栏 / 素材库新建放在视口内最近的空位;从「+」连出的同源下游纵向排开;
   右下角「Tidy up」一键整理(可撤销);视口内没空位就放到内容右侧并平移画布 */
import { useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Media, MEDIA } from "../kit";
import { AddNodeMenu, AudioBody, Board, BottomToast, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import type { RailKey } from "./_canvas";
import { LayoutGrid } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "toolbar", label: "改后：工具栏新建，落在视口内空位" },
    { id: "branch", label: "从「+」连出：同源下游纵向排开" },
    { id: "messy", label: "已经乱了：右下角 Tidy up" },
    { id: "tidy", label: "整理后：按连线排好，可撤销" },
    { id: "full", label: "视口满了：放到右侧并平移过去" },
  ],
  feature: [
    "从左侧工具栏或 Assets 新建节点 → 以视口中心为起点，找第一个放得下的空位（与其他节点间距 ≥ 40px）放下；连续点几次，新节点依次排开，不会只偏移 60–90px 叠在一起。可以点左侧工具栏的 Image / Video / Audio Generator 试试。",
    "新放下的节点橙色边框闪约 2 秒，告诉用户它出现在哪里。",
    "从节点「+」连出新节点 → 放在该节点右侧；同一个节点连出的第二个、第三个下游依次往下排，不叠在第一个上。",
    "缩放条左侧加「Tidy up」→ 点一下按连线从左到右、同列从上到下重新排版，底部提示「Canvas tidied up · Undo ⌘Z」。",
    "视口内没有空位 → 新节点放在已有内容的右侧，画布自动平移过去让它完整露出。",
    "拖文件进画布、Assets 多选加入走同一套落点规则（见 #24）。",
  ],
  edge: [
    "Tidy up 只移动位置，不改连线、不改节点大小；整理后 ⌘Z 一步还原到整理前。",
    "画布里只有 1 个节点或没有连线时 Tidy up 置灰。",
    "选中了几个节点时点 Tidy up → 只整理选中的节点，按钮文字变「Tidy up 3 nodes」。",
    "同源下游超过 5 个时继续往下排，画布自动平移让新节点露出。",
  ],
  refs: [
    {
      name: "n8n",
      how: "画布有 Tidy up（⇧⌥T，也在 ⌘K 命令栏里），按连线方向把节点自动排整齐，可撤销。我们的 Tidy up 参照它。",
      url: "https://docs.n8n.io/keyboard-shortcuts",
      shot: "26-n8n.png",
    },
    {
      name: "即梦",
      how: "从节点「+」连出的新节点自动放在右侧，不压原节点；但从左侧工具栏新建的节点仍会叠在已有节点上——我们这点做得比它好（找空位）。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "26-jimeng.png",
    },
    {
      name: "Krea Nodes",
      how: "从连接点拖出、松手后新节点出现在松手处并自动连好线，同源下游各自排开。我们「+」连出的落点参照它。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
    },
  ],
};

const IMG = { x: 170, y: 140, w: 220 }; // 4:5 → 275
const IMG_MID = IMG.y + 26 + 137;

/* 视口内的空位(工具栏新建时依次使用) */
type MediaKey = "image" | "video" | "audio";
const SLOTS = [
  { x: 720, y: 140 },
  { x: 960, y: 140 },
  { x: 720, y: 430 },
  { x: 960, y: 430 },
];

export default function Screen({ state, setState }: ScreenProps) {
  const [added, setAdded] = useState<MediaKey[]>(["video"]);
  const [menu, setMenu] = useState(false);

  const addFromRail = (k: RailKey) => {
    if (k === "add") return setMenu((m) => !m);
    if (k !== "image" && k !== "video" && k !== "audio") return;
    if (state !== "toolbar") setState("toolbar");
    setAdded((a) => (a.length >= SLOTS.length ? [k] : [...a, k]));
    setMenu(false);
  };

  const tidyBtn = (
    <Btn kind={state === "messy" ? "secondary" : "ghost"} size="sm" icon={<LayoutGrid size={13} />} className="mr-1" onClick={() => setState("tidy")}>
      Tidy up
    </Btn>
  );

  return (
    <Board
      zoomExtra={
        <>
          {tidyBtn}
          <span className="mx-0.5 h-5 w-px bg-[#E8E8E8]" />
        </>
      }
      zoom={state === "full" ? "50%" : "80%"}
      onRailAdd={addFromRail}
      railMenu={menu ? <AddNodeMenu title="Add node" style={{ left: 84, top: 196 }} onPick={() => setMenu(false)} /> : null}
      onBgClick={() => setMenu(false)}
    >
      {state === "toolbar" ? <ToolbarScene added={added} /> : null}
      {state === "branch" ? <BranchScene /> : null}
      {state === "messy" ? <MessyScene /> : null}
      {state === "tidy" ? (
        <>
          <TidyScene />
          <BottomToast action="Undo ⌘Z" onAction={() => setState("messy")}>
            Canvas tidied up
          </BottomToast>
        </>
      ) : null}
      {state === "full" ? <FullScene /> : null}
    </Board>
  );
}

/* 工具栏新建：已有 2 个节点，新节点按空位依次排开 */
function ToolbarScene({ added }: { added: MediaKey[] }) {
  const S1 = { x: 450, y: 140, w: 180 };
  return (
    <>
      <Wire from={[IMG.x + IMG.w + 6, IMG_MID]} to={[S1.x - 6, IMG_MID]} />
      <Node {...IMG} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png">
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...S1} title="Shot 1 · Video" icon={NODE_ICON.video} meta="0:05">
        <Media src={MEDIA.ugc1} video ratio="9/16" rounded="rounded-none" />
      </Node>
      {added.map((k, i) => {
        const s = SLOTS[i];
        const last = i === added.length - 1;
        const n = added.slice(0, i + 1).filter((x) => x === k).length;
        const label = k === "image" ? `Image ${n}` : k === "audio" ? `Voiceover ${n}` : `Shot ${n + 1}`;
        return (
          <Node key={i} x={s.x} y={s.y} w={200} title={`${label} · ${k === "image" ? "Image" : k === "audio" ? "Audio" : "Video"}`} icon={NODE_ICON[k]} flash={last} selected={last}>
            {k === "audio" ? <AudioBody label="Audio Generator" dur="—" /> : <EmptyBody kind={k} h={220} />}
          </Node>
        );
      })}
    </>
  );
}

/* 从「+」连出：同源三个下游纵向排开 */
function BranchScene() {
  const xs = 520;
  const ys = [100, 300, 500];
  const DOWN = { x: 900, y: 270, w: 220 };
  return (
    <>
      {ys.map((y, i) => (
        <Wire key={i} from={[IMG.x + IMG.w + 14, IMG.y + 26 + 137]} to={[xs - 6, y + 26 + 70]} />
      ))}
      <Wire from={[xs + 220 + 6, 100 + 26 + 70]} to={[DOWN.x - 6, DOWN.y + 26 + 70]} />
      <Node x={IMG.x} y={170} w={IMG.w} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png" plus selected z={20}>
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      {ys.map((y, i) => (
        <Node key={i} x={xs} y={y} w={220} title={`Shot ${i + 1} · Video`} icon={NODE_ICON.video} flash={i === 2} selected={i === 2}>
          <EmptyBody h={140} />
        </Node>
      ))}
      <Node {...DOWN} title="Timeline" icon={NODE_ICON.timeline}>
        <EmptyBody h={140} sub="Connect clips to arrange them" />
      </Node>
    </>
  );
}

/* 已经乱了的画布(现在的样子) */
function MessyScene() {
  const nodes: { x: number; y: number; t: string; k: "image" | "video" | "audio" }[] = [
    { x: 520, y: 150, t: "Image Generator", k: "image" },
    { x: 590, y: 220, t: "Image Generator", k: "image" },
    { x: 660, y: 290, t: "Video Generator", k: "video" },
    { x: 740, y: 360, t: "Voice", k: "audio" },
  ];
  return (
    <>
      <Node x={IMG.x} y={170} w={IMG.w} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png">
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Wire from={[IMG.x + IMG.w + 6, 170 + 26 + 137]} to={[514, 150 + 26 + 90]} />
      {nodes.map((n, i) => (
        <Node key={i} x={n.x} y={n.y} w={220} title={n.t} icon={NODE_ICON[n.k]} z={10 + i}>
          <EmptyBody kind={n.k} h={180} />
        </Node>
      ))}
      <Node x={1000} y={180} w={170} title="model-01.jpg" icon={NODE_ICON.image}>
        <Media src={MEDIA.puffer} ratio="1/1" rounded="rounded-none" />
      </Node>
      <Node x={1030} y={250} w={170} title="serum.png" icon={NODE_ICON.image} z={12}>
        <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
      </Node>
    </>
  );
}

/* Tidy up 之后 */
function TidyScene() {
  const col1 = 450;
  const col2 = 760;
  const H = 130;
  const G = 50;
  return (
    <>
      <Node x={150} y={150} w={200} title="Product · Serum bottle" icon={NODE_ICON.image} meta="serum.png" flash>
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node x={150} y={460} w={200} title="Model · Front view" icon={NODE_ICON.image} flash>
        <Media src={MEDIA.puffer} ratio="4/3" rounded="rounded-none" />
      </Node>
      {[0, 1].map((i) => (
        <Wire key={i} from={[356, 150 + 26 + 125]} to={[col1 - 6, 120 + i * (H + G) + 26 + H / 2]} />
      ))}
      <Wire from={[356, 460 + 26 + 75]} to={[col1 - 6, 120 + 2 * (H + G) + 26 + H / 2]} />
      {["Shot 1 · Image", "Shot 2 · Image", "Shot 3 · Video"].map((t, i) => (
        <Node key={t} x={col1} y={120 + i * (H + G)} w={220} title={t} icon={i < 2 ? NODE_ICON.image : NODE_ICON.video} flash>
          <EmptyBody kind={i < 2 ? "image" : "video"} h={H} />
        </Node>
      ))}
      <Wire from={[col1 + 226, 120 + 2 * (H + G) + 26 + H / 2]} to={[col2 - 6, 380 + 26 + 36]} />
      <Node x={col2} y={380} w={232} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09" flash>
        <AudioBody />
      </Node>
      <Wire from={[col1 + 226, 120 + 26 + H / 2]} to={[col2 - 6, 120 + 26 + 75]} />
      <Node x={col2} y={120} w={150} title="serum.png" icon={NODE_ICON.image} flash>
        <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
      </Node>
    </>
  );
}

/* 视口满了：已有内容占满，新节点放在右侧，画布平移过去 */
function FullScene() {
  const row = [
    { t: "Product · Serum bottle", m: MEDIA.serum2, k: "image" as const },
    { t: "Shot 1 · Video", m: MEDIA.ugc1, k: "video" as const },
    { t: "Shot 2 · Video", m: MEDIA.ugc2, k: "video" as const },
    { t: "Shot 3 · Image", m: MEDIA.serum3, k: "image" as const },
  ];
  return (
    <>
      {row.map((r, i) => (
        <Node key={r.t} x={-40 + i * 210} y={150} w={150} title={r.t} icon={NODE_ICON[r.k]}>
          <Media src={r.m} video={r.k === "video"} ratio="9/16" rounded="rounded-none" />
        </Node>
      ))}
      {row.slice(0, 3).map((_, i) => (
        <Wire key={i} from={[-40 + i * 210 + 156, 150 + 26 + 133]} to={[-40 + (i + 1) * 210 - 6, 150 + 26 + 133]} />
      ))}
      <Node x={-40} y={500} w={232} title="Voiceover · Audio" icon={NODE_ICON.audio} meta="0:09">
        <AudioBody />
      </Node>
      <Node x={380} y={500} w={150} title="serum.png" icon={NODE_ICON.image}>
        <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
      </Node>
      <Node x={880} y={230} w={220} title="Shot 4 · Video" icon={NODE_ICON.video} flash selected>
        <EmptyBody h={300} />
      </Node>
    </>
  );
}
