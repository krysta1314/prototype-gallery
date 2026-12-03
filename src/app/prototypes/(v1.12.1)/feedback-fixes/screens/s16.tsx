"use client";
/* #16 加载提速与进度:Canvas 节点 / 素材弹窗 / 图片查看器不再直接拉原图和整段视频——
   图片按显示尺寸取缩略图、视频只加载封面、查看器先小图再清晰图;视野外延迟加载，顶部显示整体进度，失败可重试。 */
import { ChevronLeft, ChevronRight, Download, ExternalLink, FileImage, Film, Image as ImageIcon, Loader2, RotateCw, Search, Video, X } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasNode, CanvasShell, Edge, Input, MEDIA, Media, Modal, Toast } from "../kit";
import { AssetTile, Skeleton } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：画布先出缩略图 + 顶部进度" },
    { id: "assets", label: "素材弹窗：视频只加载封面" },
    { id: "viewer", label: "查看器：先小图再清晰图" },
    { id: "error", label: "异常：节点加载失败可重试" },
    { id: "viewerError", label: "异常：查看器超时" },
  ],
  feature: [
    "打开画布：节点先显示骨架占位，按显示尺寸的 2 倍去取缩略图（画布缩到 10% 时取更小的），不再下载原图；视频节点只显示封面，点播放才加载视频文件。",
    "画布顶栏显示整体进度「Loading previews 42 / 100」，全部加载完后自动消失；视野外的节点滚到 / 拖到可视区时再加载。",
    "「+ → Add from Assets」素材弹窗：每格只加载封面和时长角标，滚动到下一屏再加载；hover 视频格才播放预览。",
    "点开图片查看器：先放大显示已加载的缩略图，同时取按屏幕尺寸缩放的清晰图，右上显示「Sharpening…」；原图放在「View original · 3.9 MB」和 Download 里。切上一张 / 下一张时取消上一张未完成的请求。",
    "模板缩略图点开走同一个查看器（先小图后清晰图）。",
  ],
  edge: [
    "节点缩略图加载失败：显示文件类型图标 + 文件名 + Retry，不再无限转圈；点 Retry 只重试这一个。",
    "查看器超过约 10 秒没取到清晰图：保留缩略图，底部提示「Couldn't load this image · Took longer than 10s」+ Retry。",
    "老素材没有封面：入库时补生成首帧封面；补好前用视频图标 + 文件名占位，不直接拉 .mp4。",
    "弱网 / 离线：进度条停住并提示「You're offline. Previews will load when you reconnect.」，已加载的照常可用。",
    "性能验收（图上看不到）：100 个节点的画布首次打开 3 秒内可操作、8 秒内缩略图全部显示；节点数据和缩略图做缓存，并接入监控。",
  ],
  refs: [
    {
      name: "Figma",
      how: "Figma 为每张图同时存高 / 低分辨率两版，打开文件先显示低清版，只为当前视口内的图下载高清版，滚动到哪加载到哪。我们画布按显示尺寸取缩略图 + 视野外延迟加载，照这个思路。",
      url: "https://help.figma.com/hc/en-us/articles/360052988373",
      shot: "16-figma.png",
    },
    {
      name: "即梦",
      how: "资产 / 生成记录列表里视频以封面图展示，鼠标悬停才播放（待主会话截图确认）。我们素材弹窗和视频节点只加载封面、播放时才拉视频，照这个做法。",
      url: "https://jimeng.jianying.com/ai-tool/asset",
    },
  ],
};

/* 画布上的节点:loaded 已出图 / loading 骨架 / error 失败 */
type N = { x: number; y: number; title: string; kind: "img" | "vid"; src?: string; st: "ok" | "loading" | "error"; file?: string };

const NODES: N[] = [
  { x: 120, y: 120, title: "Shot 1 · Image", kind: "img", src: MEDIA.serum1, st: "ok" },
  { x: 330, y: 120, title: "Shot 1 · Video", kind: "vid", src: MEDIA.serum1, st: "ok" },
  { x: 540, y: 120, title: "Shot 2 · Image", kind: "img", src: MEDIA.serum2, st: "ok" },
  { x: 750, y: 120, title: "Shot 2 · Video", kind: "vid", src: MEDIA.serum2, st: "loading" },
  { x: 960, y: 120, title: "Poster", kind: "img", src: MEDIA.poster, st: "loading" },
  { x: 120, y: 440, title: "Shot 3 · Image", kind: "img", src: MEDIA.serum3, st: "ok" },
  { x: 330, y: 440, title: "Shot 3 · Video", kind: "vid", src: MEDIA.serum3, st: "loading" },
  { x: 540, y: 440, title: "Shot 4 · Image", kind: "img", src: MEDIA.serum4, st: "error", file: "scene-04.png" },
  { x: 750, y: 440, title: "Shot 4 · Video", kind: "vid", src: MEDIA.serum4, st: "loading" },
  { x: 960, y: 440, title: "Model ref", kind: "img", src: MEDIA.puffer, st: "loading" },
];

function NodeBody({ n, forceError, onOpen }: { n: N; forceError?: boolean; onOpen?: () => void }) {
  const st = forceError && n.st === "error" ? "error" : n.st === "error" ? "loading" : n.st;
  if (st === "loading") return <Skeleton className="m-0 w-full rounded-none" style={{ aspectRatio: "3/4" }} />;
  if (st === "error")
    return (
      <div className="flex flex-col items-center justify-center gap-2 bg-[#FAFAFA] px-3 text-center" style={{ aspectRatio: "3/4" }}>
        <FileImage size={26} className="text-[#9E9E9E]" />
        <div className="text-[12px] font-semibold text-[#250B03]">{n.file}</div>
        <div className="text-[11px] text-[#6F6C6C]">Couldn&apos;t load preview</div>
        <Btn size="sm" icon={<RotateCw size={12} />}>
          Retry
        </Btn>
      </div>
    );
  return (
    <div className="relative cursor-zoom-in" onClick={onOpen}>
      <Media src={n.src!} ratio="3/4" rounded="rounded-none" />
      {n.kind === "vid" ? (
        <span className="absolute right-2 bottom-2 inline-flex h-5 items-center gap-1 rounded-full bg-black/55 px-1.5 text-[10px] font-semibold text-white">
          <Video size={10} /> 0:05
        </span>
      ) : null}
    </div>
  );
}

function CanvasView({ forceError, onOpen }: { forceError?: boolean; onOpen?: () => void }) {
  return (
    <CanvasShell
      title="AI Drama · 60 nodes"
      toolbarExtra={
        <span className="ml-2 inline-flex h-8 items-center gap-2 rounded-full border border-[#E8E8E8] bg-white px-3 text-[12px] text-[#6F6C6C]">
          <Loader2 size={13} className="animate-spin text-[#FF5E1A]" />
          Loading previews <b className="font-semibold text-[#250B03] tabular-nums">42 / 100</b>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-[#EDEDED]">
            <span className="block h-full w-[42%] rounded-full bg-[#FF5E1A]" />
          </span>
        </span>
      }
    >
      {NODES.map((n, i) => (
        <CanvasNode key={i} x={n.x} y={n.y} w={180} title={n.title} icon={n.kind === "vid" ? <Film size={12} /> : <ImageIcon size={12} />} meta={n.kind === "vid" ? "Seedance" : "Sunburst"}>
          <NodeBody n={n} forceError={forceError} onOpen={onOpen} />
        </CanvasNode>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Edge key={`a${i}`} x={300 + i * 210} y={268} w={30} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Edge key={`b${i}`} x={300 + i * 210} y={588} w={30} />
      ))}
      {forceError ? (
        <Toast tone="error" style={{ top: 64 }} action="Retry">
          1 preview couldn&apos;t load
        </Toast>
      ) : null}
    </CanvasShell>
  );
}

const GRID: { src: string; video?: boolean; dur?: string; name: string; loading?: boolean }[] = [
  { src: MEDIA.serum1, name: "serum-front.png" },
  { src: MEDIA.ugc1, video: true, dur: "0:20", name: "ugc-take-1.mp4" },
  { src: MEDIA.serum2, name: "serum-side.png" },
  { src: MEDIA.ugc2, video: true, dur: "0:15", name: "ugc-take-2.mp4" },
  { src: MEDIA.poster, name: "poster.png" },
  { src: MEDIA.snow, video: true, dur: "0:04", name: "snow-loop.mp4" },
  { src: MEDIA.serum3, name: "texture.png" },
  { src: MEDIA.serumSquare, name: "serum-square.png" },
  { src: MEDIA.serum4, name: "box.png" },
  { src: MEDIA.puffer, name: "puffer.jpg" },
  { src: MEDIA.serum2, name: "model-02.png", loading: true },
  { src: MEDIA.serum1, name: "splash.png", loading: true },
];

/* 视频格只显示封面:这里用同一素材的图片位(MEDIA 视频不自动播放，只放第一帧) */
function PosterTile({ g }: { g: (typeof GRID)[number] }) {
  if (!g.video) return <AssetTile src={g.src} name={g.name} loading={g.loading} showCheck={false} ratio="1/1" />;
  return (
    <div className="min-w-0">
      <div className="relative overflow-hidden rounded-lg bg-[#F5F5F5]" style={{ aspectRatio: "1/1" }}>
        <video src={`${g.src}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
        <span className="absolute right-1.5 bottom-1.5 inline-flex h-5 items-center gap-1 rounded-full bg-black/55 px-1.5 text-[10px] font-semibold text-white">
          <Video size={10} /> {g.dur}
        </span>
      </div>
      <div className="mt-1 truncate text-[12px] text-[#6F6C6C]">{g.name}</div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "assets")
    return (
      <div className="relative size-full">
        <CanvasView />
        <Modal
          title="Add from Assets"
          width={760}
          onClose={() => setState("default")}
          footer={
            <>
              <span className="mr-auto text-[12px] text-[#6F6C6C]">Videos show a cover. The file loads when you play it.</span>
              <Btn kind="secondary" onClick={() => setState("default")}>
                Cancel
              </Btn>
              <Btn kind="primary" disabled>
                Add to canvas
              </Btn>
            </>
          }
        >
          <div className="mb-3 flex items-center gap-2">
            <Input placeholder="Search assets" icon={<Search size={14} />} className="h-9 flex-1" />
            {["All", "Images", "Videos", "Audio"].map((t, i) => (
              <span key={t} className={`inline-flex h-9 items-center rounded-md px-3 text-[13px] font-semibold ${i === 0 ? "bg-[#F5F5F5] text-[#250B03]" : "text-[#6F6C6C]"}`}>
                {t}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-3">
            {GRID.map((g, i) => (
              <PosterTile key={i} g={g} />
            ))}
          </div>
        </Modal>
      </div>
    );

  if (state === "viewer" || state === "viewerError") {
    const err = state === "viewerError";
    return (
      <div className="relative size-full">
        <CanvasView />
        <div className="absolute inset-0 z-40 flex flex-col bg-[#1A0F0B] text-white">
          <div className="flex h-14 shrink-0 items-center gap-3 px-5">
            <span className="text-[14px] font-semibold">Shot 2 · Image</span>
            <span className="text-[12px] text-white/60">2 / 10</span>
            <div className="ml-auto flex items-center gap-2">
              {err ? null : (
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/12 px-2.5 text-[12px] text-white/85">
                  <Loader2 size={12} className="animate-spin" /> Sharpening…
                </span>
              )}
              <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 px-3 text-[12px] font-semibold text-white hover:bg-white/10">
                <ExternalLink size={13} /> View original · 3.9 MB
              </button>
              <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 px-3 text-[12px] font-semibold text-white hover:bg-white/10">
                <Download size={13} /> Download
              </button>
              <button type="button" onClick={() => setState("default")} className="inline-flex size-8 items-center justify-center rounded-md text-white/80 hover:bg-white/10" aria-label="Close">
                <X size={16} />
              </button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center gap-6 px-6 pb-6">
            <button type="button" className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Previous">
              <ChevronLeft size={18} />
            </button>
            <div className="relative h-full">
              <Media src={MEDIA.serum2} ratio="3/4" className={`h-full ${err ? "" : "blur-[1.5px]"}`} rounded="rounded-xl" />
              {err ? (
                <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-xl bg-[#250B03]/90 px-4 py-3">
                  <div className="flex-1">
                    <div className="text-[13px] font-semibold">Couldn&apos;t load this image</div>
                    <div className="text-[12px] text-white/70">Took longer than 10s. Showing the preview instead.</div>
                  </div>
                  <button type="button" onClick={() => setState("viewer")} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-3 text-[12px] font-semibold text-[#250B03]">
                    <RotateCw size={12} /> Retry
                  </button>
                </div>
              ) : null}
            </div>
            <button type="button" className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Next">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="flex h-20 shrink-0 items-center justify-center gap-2 pb-4">
            {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4, MEDIA.poster, MEDIA.puffer].map((s, i) => (
              <Media key={i} src={s} ratio="1/1" className={`w-12 ${i === 1 ? "ring-2 ring-white" : "opacity-60"}`} rounded="rounded-md" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative size-full">
      <CanvasView forceError={state === "error"} onOpen={() => setState("viewer")} />
    </div>
  );
}
