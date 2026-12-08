"use client";
/* #43 素材库文件夹:My Assets 支持按客户 / 品牌 / Campaign 建文件夹(可嵌套一层),多选后「Move to…」或拖到左侧文件夹;
   Agent 生成时可选「Save to」文件夹;Canvas / Agent 的素材选择弹窗可按文件夹浏览和搜索。 */
import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Download, Folder, FolderInput, FolderOpen, FolderPlus, Inbox, Search, Sparkles, Trash2, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, CanvasShell, Composer, Input, MEDIA, Menu, MenuItem, MenuSep, Modal, Pill, UserMsg } from "../kit";
import { AssetTile, Segmented, WsPage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：文件夹浏览" },
    { id: "move", label: "多选后 Move to…" },
    { id: "saveto", label: "Agent 生成时选保存位置" },
    { id: "picker", label: "Canvas 素材弹窗按文件夹浏览" },
  ],
  feature: [
    "Assets 页左栏新增文件夹树：All assets、各文件夹（客户 / 品牌 / Campaign，可嵌套一层）、Unsorted（未归类），每个文件夹显示素材数量；顶部「+ New folder」。",
    "进入某文件夹：顶部面包屑「LUMEA Skincare › Serum launch」，搜索框默认只在当前文件夹内搜。",
    "素材 hover 出勾选框，可多选（Shift 连选）；选中后底部出现操作条「3 selected · Move to… · Download · Delete」。",
    "点 Move to… 打开文件夹选择：Recent / All 两个页签，可展开子文件夹，底部可「+ New folder」；也可以直接把选中的素材拖到左栏文件夹上。",
    "Marketing Agent 输入框旁新增「Save to」，选这次生成的素材存到哪个文件夹；在 Project 里生成时自动存到该 Project 的文件夹。",
    "Canvas / Agent 的「Add from Assets」弹窗左侧也有文件夹列表，可按文件夹筛选、在文件夹内搜索。",
  ],
  edge: [
    "嵌套只到两层（品牌 › Campaign）：在子文件夹里不再显示「New folder」。",
    "删除文件夹：确认框说明「3 assets will move to Unsorted」，素材不会被删除。",
    "重名：同一层不允许重名，输入时提示「A folder with this name already exists」。",
    "团队空间的文件夹全员可见，个人空间的只自己可见；没有编辑权限的成员看不到 Move to / New folder。",
    "和 #41 Project 有重叠：建议 Project 自动对应一个文件夹，避免做两套分类（Notion 备注，需评审确认）。",
  ],
  refs: [
    {
      name: "Canva",
      how: "Uploads / Projects 里勾选多个素材后，底部出现操作条，点文件夹图标「Move」选目标文件夹；文件夹选择分「Recent」和「All」两个页签。我们的多选操作条和 Move to 弹窗照这个做。",
      url: "https://www.canva.com/help/manage-folder-contents/",
    },
    {
      name: "Canva（文件夹管理）",
      how: "在编辑器侧栏 Uploads › Folders 里新建文件夹，素材可放进文件夹、在编辑器里按文件夹找素材。我们在 Canvas 素材弹窗里加文件夹列表照这个做。",
      url: "https://www.canva.com/help/manage-folders/",
    },
  ],
};

const TREE: { name: string; n: number; children?: { name: string; n: number }[] }[] = [
  { name: "Client A", n: 10 },
  {
    name: "LUMEA Skincare",
    n: 64,
    children: [
      { name: "Serum launch", n: 38 },
      { name: "Holiday set", n: 26 },
    ],
  },
  { name: "Flowerscape", n: 41 },
];

function FolderTree({ active = "Serum launch", compact }: { active?: string; compact?: boolean }) {
  const row = (name: string, n: number, depth: number, icon: ReactNode, isActive: boolean, caret?: "open" | "closed") => (
    <div key={name} className={`flex h-9 items-center gap-2 rounded-md pr-2.5 text-[13px] ${isActive ? "bg-[#F0F0F0] font-semibold" : "text-[#250B03]/85 hover:bg-[#F5F5F5]"}`} style={{ paddingLeft: 8 + depth * 18 }}>
      <span className="w-3 text-[#9E9E9E]">{caret === "open" ? <ChevronDown size={12} /> : caret === "closed" ? <ChevronRight size={12} /> : null}</span>
      <span className={isActive ? "text-[#FF5E1A]" : "text-[#6F6C6C]"}>{icon}</span>
      <span className="flex-1 truncate">{name}</span>
      <span className="text-[12px] font-normal text-[#9E9E9E] tabular-nums">{n}</span>
    </div>
  );
  return (
    <div className="flex flex-col gap-0.5">
      {row("All assets", 248, 0, <Inbox size={15} />, active === "All assets")}
      {compact ? null : <div className="mt-2 mb-1 px-2 text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase">Folders</div>}
      {TREE.map((f) => (
        <div key={f.name}>
          {row(f.name, f.n, 0, f.children ? <FolderOpen size={15} /> : <Folder size={15} />, active === f.name, f.children ? "open" : "closed")}
          {f.children?.map((c) => row(c.name, c.n, 1, <Folder size={15} />, active === c.name))}
        </div>
      ))}
      {row("Unsorted", 133, 0, <Folder size={15} />, active === "Unsorted")}
    </div>
  );
}

const GRID = [
  { src: MEDIA.serum1, name: "serum-front.png" },
  { src: MEDIA.serum2, name: "serum-side.png" },
  { src: MEDIA.ugc1, name: "ugc-take-1.mp4", video: true, dur: "0:20" },
  { src: MEDIA.serum3, name: "texture.png" },
  { src: MEDIA.poster, name: "poster-pink.png" },
  { src: MEDIA.serum4, name: "box-shot.png" },
  { src: MEDIA.ugc2, name: "ugc-take-2.mp4", video: true, dur: "0:15" },
  { src: MEDIA.serumSquare, name: "lumea-logo.png" },
  { src: MEDIA.serum1, name: "hero-01.png" },
  { src: MEDIA.serum2, name: "hero-02.png" },
  { src: MEDIA.serum3, name: "hero-03.png" },
  { src: MEDIA.snow, name: "snow-loop.mp4", video: true, dur: "0:04" },
  { src: MEDIA.serum4, name: "box-side.png" },
  { src: MEDIA.poster, name: "poster-v2.png" },
  { src: MEDIA.serumSquare, name: "logo-white.png" },
];

function VideoThumb({ src, dur, name, checked, n, showCheck }: { src: string; dur: string; name: string; checked?: boolean; n?: number; showCheck?: boolean }) {
  return (
    <div className="min-w-0">
      <div className={`relative overflow-hidden rounded-lg bg-[#F5F5F5] ${checked ? "ring-2 ring-[#FF5E1A] ring-offset-1" : ""}`} style={{ aspectRatio: "1/1" }}>
        <video src={`${src}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
        {showCheck ? <span className={`absolute top-1.5 left-1.5 inline-flex size-5 items-center justify-center rounded-[5px] border text-[11px] font-bold ${checked ? "border-[#FF5E1A] bg-[#FF5E1A] text-white" : "border-[#6F6C6C]/60 bg-white/90"}`}>{checked ? n : ""}</span> : null}
        <span className="absolute right-1.5 bottom-1.5 inline-flex h-5 items-center rounded-full bg-black/55 px-1.5 text-[10px] font-semibold text-white">{dur}</span>
      </div>
      <div className="mt-1 truncate text-[12px] text-[#6F6C6C]">{name}</div>
    </div>
  );
}

function AssetsPage({ selecting, onMove }: { selecting: boolean; onMove: () => void }) {
  const sel = selecting ? [0, 1, 4] : [];
  return (
    <WsPage active="assets" title="Assets" actions={<Btn size="md" kind="secondary" icon={<FolderPlus size={14} />}>New folder</Btn>}>
      <div className="flex size-full">
        <aside className="w-[236px] shrink-0 border-r border-[#E8E8E8] bg-[#FAFAFA] p-3">
          <Segmented value="my" options={[{ v: "my", label: "My Assets" }, { v: "team", label: "Team Assets" }]} size="sm" />
          <div className="mt-3">
            <FolderTree />
          </div>
        </aside>
        <div className="relative min-w-0 flex-1 px-6 pt-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[14px]">
              <span className="text-[#6F6C6C]">LUMEA Skincare</span>
              <ChevronRight size={14} className="text-[#9E9E9E]" />
              <span className="font-semibold">Serum launch</span>
              <span className="ml-1 text-[12px] text-[#9E9E9E]">38</span>
            </div>
            <Input placeholder="Search in Serum launch" icon={<Search size={14} />} className="ml-auto h-9 w-[260px]" />
          </div>
          <div className="mt-3 flex gap-1.5">
            {["All", "Images", "Videos", "Audio"].map((t, i) => (
              <span key={t} className={`inline-flex h-8 items-center rounded-md px-3 text-[13px] font-semibold ${i === 0 ? "bg-[#F5F5F5]" : "text-[#6F6C6C]"}`}>
                {t}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-5 gap-4">
            {GRID.map((g, i) =>
              g.video ? (
                <VideoThumb key={i} src={g.src} dur={g.dur!} name={g.name} checked={sel.includes(i)} n={sel.indexOf(i) + 1} showCheck={selecting} />
              ) : (
                <AssetTile key={i} src={g.src} name={g.name} checked={sel.includes(i)} n={sel.indexOf(i) + 1} showCheck={selecting} />
              ),
            )}
          </div>
          {selecting ? (
            <div className="absolute bottom-6 left-1/2 z-20 flex h-12 -translate-x-1/2 items-center gap-1 rounded-xl bg-[#250B03] pr-1.5 pl-4 text-[13px] text-white shadow-[0_8px_24px_rgb(37_11_3/0.2)]">
              <span className="mr-2 font-semibold">3 selected</span>
              <button type="button" onClick={onMove} className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 font-semibold hover:bg-white/10">
                <FolderInput size={15} /> Move to…
              </button>
              <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 font-semibold hover:bg-white/10">
                <Download size={15} /> Download
              </button>
              <button type="button" className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 font-semibold hover:bg-white/10">
                <Trash2 size={15} /> Delete
              </button>
              <button type="button" className="ml-1 inline-flex size-9 items-center justify-center rounded-md hover:bg-white/10" aria-label="Clear selection">
                <X size={15} />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </WsPage>
  );
}

function MoveDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [tab, setTab] = useState<"recent" | "all">("all");
  const [target, setTarget] = useState("Holiday set");
  const rows: { name: string; path?: string; depth: number }[] =
    tab === "recent"
      ? [
          { name: "Holiday set", path: "LUMEA Skincare", depth: 0 },
          { name: "Client A", depth: 0 },
        ]
      : [
          { name: "Client A", depth: 0 },
          { name: "LUMEA Skincare", depth: 0 },
          { name: "Serum launch", depth: 1 },
          { name: "Holiday set", depth: 1 },
          { name: "Flowerscape", depth: 0 },
        ];
  return (
    <Modal
      title="Move 3 assets to"
      width={440}
      onClose={onClose}
      footer={
        <>
          <Btn kind="ghost" icon={<FolderPlus size={14} />} className="mr-auto">
            New folder
          </Btn>
          <Btn kind="secondary" onClick={onClose}>
            Cancel
          </Btn>
          <Btn kind="dark" onClick={onDone}>
            Move here
          </Btn>
        </>
      }
    >
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { v: "recent", label: "Recent" },
          { v: "all", label: "All folders" },
        ]}
        size="sm"
      />
      <div className="mt-3 flex flex-col gap-0.5">
        {rows.map((r) => {
          const on = target === r.name;
          const current = r.name === "Serum launch";
          return (
            <button
              key={r.name}
              type="button"
              disabled={current}
              onClick={() => setTarget(r.name)}
              className={`flex h-10 items-center gap-2 rounded-md pr-3 text-left text-[14px] ${on ? "bg-[#FFF1E8] font-semibold text-[#C2410C]" : "hover:bg-[#F5F5F5]"} ${current ? "opacity-40" : ""}`}
              style={{ paddingLeft: 10 + r.depth * 20 }}
            >
              <Folder size={15} className={on ? "text-[#FF5E1A]" : "text-[#6F6C6C]"} />
              <span className="flex-1">{r.name}</span>
              {r.path ? <span className="text-[12px] font-normal text-[#9E9E9E]">{r.path}</span> : null}
              {current ? <span className="text-[12px] font-normal text-[#9E9E9E]">Current</span> : null}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}

function SaveTo() {
  return (
    <AgentShell
      title="Holiday banners"
      history={["Holiday banners", "LUMEA serum 4-shot UGC ad", "Pink serum launch posters", "Summer sale 9:16 video", "Cantonese voiceover script"]}
      composer={
        <div className="relative">
          <Menu style={{ bottom: 58, left: 210 }} className="w-[280px]">
            <div className="px-2.5 pt-1 pb-1.5 text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase">Save new assets to</div>
            <MenuItem icon={<Inbox size={14} />}>Unsorted</MenuItem>
            <MenuItem icon={<Folder size={14} />}>Client A</MenuItem>
            <MenuItem icon={<Folder size={14} />}>LUMEA Skincare › Serum launch</MenuItem>
            <MenuItem icon={<Folder size={14} />} active>
              <span className="flex items-center justify-between">
                LUMEA Skincare › Holiday set <span className="text-[#FF5E1A]">✓</span>
              </span>
            </MenuItem>
            <MenuItem icon={<Folder size={14} />}>Flowerscape</MenuItem>
            <MenuSep />
            <MenuItem icon={<FolderPlus size={14} />}>New folder…</MenuItem>
          </Menu>
          <Composer
            text="Make 4 holiday banners for the gift set, 1:1 and 9:16."
            chips={
              <Pill active icon={<Folder size={13} />}>
                Save to: Holiday set <ChevronDown size={12} />
              </Pill>
            }
          />
        </div>
      }
    >
      <UserMsg>Use the pink poster style from last week.</UserMsg>
      <AgentMsg>
        <p>Got it. I&apos;ll keep the soft pink set and the LUMEA logo bottom-center. New banners will be saved to <b>LUMEA Skincare › Holiday set</b>.</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[MEDIA.poster, MEDIA.serum4, MEDIA.serumSquare, MEDIA.serum1].map((s, i) => (
            <AssetTile key={i} src={s} showCheck={false} ratio="1/1" />
          ))}
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
          <Sparkles size={12} /> Saved 4 images to Holiday set
        </div>
      </AgentMsg>
    </AgentShell>
  );
}

function Picker() {
  return (
    <div className="relative size-full">
      <CanvasShell />
      <Modal title="Add from Assets" width={900} footer={<><span className="mr-auto text-[13px] text-[#6F6C6C]">10 assets in Client A</span><Btn kind="secondary">Cancel</Btn><Btn kind="dark" disabled>Add to canvas</Btn></>}>
        <div className="flex gap-4">
          <div className="w-[210px] shrink-0">
            <FolderTree active="Client A" compact />
          </div>
          <div className="min-w-0 flex-1">
            <Input placeholder="Search in Client A" icon={<Search size={14} />} className="h-9" />
            <div className="mt-3 grid grid-cols-5 gap-3">
              {[MEDIA.puffer, MEDIA.serum3, MEDIA.serum4, MEDIA.poster, MEDIA.serum1, MEDIA.serum2, MEDIA.serumSquare, MEDIA.puffer, MEDIA.serum3, MEDIA.serum4].map((s, i) => (
                <AssetTile key={i} src={s} showCheck={false} />
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "saveto") return <SaveTo />;
  if (state === "picker") return <Picker />;
  return (
    <div className="relative size-full">
      <AssetsPage selecting={state === "move" || state === "moved"} onMove={() => setState("move")} />
      {state === "move" ? <MoveDialog onClose={() => setState("default")} onDone={() => setState("default")} /> : null}
    </div>
  );
}

