"use client";
/* #27 Assets 多选:「+ → Add from Assets」弹窗勾选多个(按选择顺序编号，支持 Shift 连选),一次加入画布，
   加进来的节点按顺序排在视口空白处、不压已有节点;左侧 Assets 面板也能 ⌘ 多选后一起拖进画布。 */
import { useState } from "react";
import { Film, Image as ImageIcon, Search, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Edge, IconBtn, Input, MEDIA, Media, Modal, Tag, Toast } from "../kit";
import { AssetTile } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：弹窗多选，按顺序编号" },
    { id: "added", label: "加入后：按顺序排开不重叠" },
    { id: "panel", label: "素材面板：多选拖入画布" },
    { id: "limit", label: "边界：一次最多 20 个" },
  ],
  feature: [
    "左侧工具栏「+ → Add from Assets」打开素材弹窗：每格左上角有勾选框，点格子或勾选框即选中，勾选框里显示选择顺序（1、2、3…）。",
    "按住 Shift 点另一格：选中两格之间的全部素材（Shift 连选）；再点已选的格子取消，后面的编号自动往前补。",
    "底部左侧显示「3 selected · Shift-click to select a range」，主按钮写明数量「Add 3 to canvas」。",
    "点 Add 后：节点按选择顺序横排在当前视口的空白处，一行排不下自动换行，不压已有节点；新节点短暂高亮并带「New」，顶部 toast「3 assets added」+ Undo。",
    "左侧工具栏打开 Assets 面板：⌘ / Ctrl 点选多个，拖到画布上松手一次生成多个节点，拖动时显示数量角标。",
  ],
  edge: [
    "一次最多 20 个：选到第 21 个时不再选中，底部变红提示「You can add up to 20 at a time」，按钮显示「Add 20 to canvas」。",
    "选中项里有音频：音频节点同样排进去（音频节点更矮，按同一行对齐顶部）。",
    "视口空白不够：先排在视口内能放下的位置，其余继续往右 / 往下排，并自动把视口平移到能看到全部新节点。",
    "某个素材已被删除 / 无权限：该格置灰不可选，悬停提示原因。",
    "范围待确认（Notion 备注）：UAT 主入口已支持多选，本页重点是落点避让和面板拖入；需与 Angeline 确认她遇到的是正式环境旧版本还是其他入口。",
  ],
  refs: [
    {
      name: "Canva",
      how: "Uploads / Projects 里每个素材 hover 出现勾选框，勾选多个后可批量操作；支持按住 Shift 连选、框选。我们弹窗的勾选框 + Shift 连选照这个做。",
      url: "https://www.canva.com/help/manage-folder-contents/",
    },
    {
      name: "Adobe Firefly Boards",
      how: "无限画布里添加图片：可一次选多张图，按住 Shift 拖放到画布上，一次放多张。我们 Assets 面板多选后一起拖入画布照这个做。",
      url: "https://helpx.adobe.com/firefly/create-mood-boards/firefly-boards/add-images.html",
    },
  ],
};

const ASSETS: { src: string; name: string; video?: boolean; dur?: string }[] = [
  { src: MEDIA.serum1, name: "serum-front.png" },
  { src: MEDIA.ugc1, name: "ugc-take-1.mp4", video: true, dur: "0:20" },
  { src: MEDIA.serum2, name: "serum-side.png" },
  { src: MEDIA.serum3, name: "texture.png" },
  { src: MEDIA.poster, name: "poster.png" },
  { src: MEDIA.puffer, name: "puffer.jpg" },
  { src: MEDIA.serum4, name: "box.png" },
  { src: MEDIA.ugc2, name: "ugc-take-2.mp4", video: true, dur: "0:15" },
  { src: MEDIA.serumSquare, name: "splash.png" },
  { src: MEDIA.snow, name: "snow-loop.mp4", video: true, dur: "0:04" },
  { src: MEDIA.serum1, name: "serum-front-2.png" },
  { src: MEDIA.serum2, name: "serum-side-2.png" },
];

function Tile({ a, order, onClick }: { a: (typeof ASSETS)[number]; order: number; onClick: () => void }) {
  if (a.video)
    return (
      <div className="min-w-0 cursor-pointer" onClick={onClick}>
        <div className={`relative overflow-hidden rounded-lg bg-[#F5F5F5] ${order ? "ring-2 ring-[#FF5E1A] ring-offset-1" : ""}`} style={{ aspectRatio: "1/1" }}>
          <video src={`${a.src}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
          <span className={`absolute top-1.5 left-1.5 inline-flex size-5 items-center justify-center rounded-[5px] border text-[11px] font-bold ${order ? "border-[#FF5E1A] bg-[#FF5E1A] text-white" : "border-[#6F6C6C]/60 bg-white/90"}`}>{order || ""}</span>
          <span className="absolute right-1.5 bottom-1.5 inline-flex h-5 items-center rounded-full bg-black/55 px-1.5 text-[10px] font-semibold text-white">{a.dur}</span>
        </div>
        <div className="mt-1 truncate text-[12px] text-[#6F6C6C]">{a.name}</div>
      </div>
    );
  return <AssetTile src={a.src} name={a.name} checked={!!order} n={order} onClick={onClick} />;
}

/* 画布上原有的两个节点 */
function Existing() {
  return (
    <>
      <CanvasNode x={120} y={110} w={200} title="Shot 1 · Image" icon={<ImageIcon size={12} />} meta="Sunburst">
        <Media src={MEDIA.serum1} ratio="3/4" rounded="rounded-none" />
      </CanvasNode>
      <Edge x={320} y={250} w={60} />
      <CanvasNode x={380} y={110} w={200} title="Shot 1 · Video" icon={<Film size={12} />} meta="Seedance">
        <Media src={MEDIA.ugc1} video ratio="3/4" rounded="rounded-none" />
      </CanvasNode>
    </>
  );
}

function AssetModal({ sel, toggle, limit, onClose, onAdd }: { sel: number[]; toggle: (i: number) => void; limit?: boolean; onClose: () => void; onAdd: () => void }) {
  const count = limit ? 20 : sel.length;
  return (
    <Modal
      title="Add from Assets"
      width={800}
      onClose={onClose}
      footer={
        <>
          {limit ? (
            <span className="mr-auto text-[13px] font-medium text-[#EB502D]">20 selected · You can add up to 20 at a time</span>
          ) : (
            <span className="mr-auto text-[13px] text-[#6F6C6C]">
              <b className="font-semibold text-[#250B03]">{count} selected</b> · Shift-click to select a range
            </span>
          )}
          <Btn kind="secondary" onClick={onClose}>
            Cancel
          </Btn>
          <Btn kind="dark" disabled={count === 0} onClick={onAdd}>
            Add {count} to canvas
          </Btn>
        </>
      }
    >
      <div className="mb-3 flex items-center gap-2">
        <Input placeholder="Search assets" icon={<Search size={14} />} className="h-9 flex-1" />
        {["All", "Images", "Videos", "Audio", "Generated"].map((t, i) => (
          <span key={t} className={`inline-flex h-9 items-center rounded-md px-3 text-[13px] font-semibold ${i === 0 ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#6F6C6C]"}`}>
            {t}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-6 gap-3">
        {ASSETS.map((a, i) => {
          const order = limit ? (i < 12 ? i + 1 : 0) : sel.indexOf(i) + 1;
          return <Tile key={i} a={a} order={order} onClick={() => toggle(i)} />;
        })}
      </div>
    </Modal>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [sel, setSel] = useState<number[]>([0, 2, 1]);
  const toggle = (i: number) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));

  if (state === "added") {
    const picked = (sel.length ? sel : [0, 2, 1]).slice(0, 4);
    return (
      <CanvasShell>
        <Existing />
        {picked.map((idx, k) => {
          const a = ASSETS[idx];
          return (
            <CanvasNode key={k} x={660 + k * 200} y={110} w={180} title={a.name.replace(/\.(png|jpg|mp4)$/, "")} icon={a.video ? <Film size={12} /> : <ImageIcon size={12} />} meta={<Tag tone="orange">New</Tag>} selected>
              <Media src={a.src} video={a.video} ratio="3/4" rounded="rounded-none" />
            </CanvasNode>
          );
        })}
        <Toast action={<span onClick={() => setState("default")}>Undo</span>} style={{ top: 64 }}>
          {picked.length} assets added to canvas
        </Toast>
      </CanvasShell>
    );
  }

  if (state === "panel")
    return (
      <CanvasShell>
        {/* 左侧 Assets 面板 */}
        <div className="absolute top-16 h-[620px] left-[76px] z-30 flex w-[300px] flex-col rounded-xl border border-[#E8E8E8] bg-white shadow-[0_8px_24px_rgb(37_11_3/0.10)]">
          <div className="flex h-12 items-center gap-2 border-b border-[#E8E8E8] px-4">
            <span className="text-[14px] font-semibold">Assets</span>
            <span className="text-[12px] text-[#6F6C6C]">2 selected</span>
            <IconBtn title="Close" className="ml-auto">
              <X size={15} />
            </IconBtn>
          </div>
          <div className="p-3">
            <Input placeholder="Search assets" icon={<Search size={14} />} className="h-9" />
          </div>
          <div className="grid grid-cols-3 gap-2 overflow-hidden px-3">
            {ASSETS.slice(0, 12).map((a, i) => (
              <AssetTile key={i} src={a.video ? [MEDIA.puffer, MEDIA.poster, MEDIA.serumSquare][i % 3] : a.src} checked={i === 2 || i === 3} n={i === 2 ? 1 : i === 3 ? 2 : undefined} showCheck={i === 2 || i === 3} />
            ))}
          </div>
          <div className="mt-auto border-t border-[#E8E8E8] px-4 py-2.5 text-[12px] text-[#6F6C6C]">⌘ / Ctrl-click to select more · drag onto the canvas</div>
        </div>
        <Existing />
        {/* 拖动中的预览:两张叠在一起 + 数量角标 + 光标旁提示 */}
        <div className="absolute z-40" style={{ left: 820, top: 300 }}>
          <div className="relative h-[160px] w-[120px]">
            <div className="absolute inset-0 translate-x-3 translate-y-2 rotate-6 overflow-hidden rounded-lg shadow-[0_8px_24px_rgb(37_11_3/0.15)]">
              <Media src={MEDIA.serum3} ratio="3/4" className="w-full" />
            </div>
            <div className="absolute inset-0 -rotate-2 overflow-hidden rounded-lg shadow-[0_8px_24px_rgb(37_11_3/0.18)]">
              <Media src={MEDIA.serum2} ratio="3/4" className="w-full" />
            </div>
            <span className="absolute -top-2.5 -right-4 inline-flex size-6 items-center justify-center rounded-full bg-[#FF5E1A] text-[12px] font-bold text-white">2</span>
          </div>
          <span className="mt-4 ml-2 inline-flex h-7 items-center rounded-md bg-[#250B03] px-2.5 text-[12px] font-medium whitespace-nowrap text-white">Drop to add 2 assets</span>
        </div>
      </CanvasShell>
    );

  return (
    <div className="relative size-full">
      <CanvasShell>
        <Existing />
      </CanvasShell>
      <AssetModal sel={sel} toggle={toggle} limit={state === "limit"} onClose={() => setState("default")} onAdd={() => setState("added")} />
    </div>
  );
}
