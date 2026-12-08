"use client";

/* #08 模板里的 Image Generator 节点也能换成自己的图:
   所有图片 / 视频节点的工具条加「Replace」(本地上传 / Assets / Avatar Library),替换后连线不动;
   生成节点换成上传图后保留原 prompt 和生成记录，可一键切回;下游标「Input changed」+ Regenerate(不自动重跑);
   模板里该由用户提供的素材做成橙色输入位。 */

import { AlertCircle, ArrowLeftRight, Copy, Download, Film, FolderOpen, Image as ImageIcon, RefreshCw, Trash2, Upload, UserRound, Video, Volume2, WandSparkles } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CanvasShell, MEDIA, Menu, MenuItem, MenuSep, Toast, Btn } from "../kit";
import { Node, Wire, NodeToolbar, TbBtn, TbSep, Fill, Badge, GenBtn } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：生成节点也有 Replace" },
    { id: "menu", label: "点 Replace：三种来源" },
    { id: "replaced", label: "替换后：可切回、下游待重出" },
    { id: "video", label: "视频节点同理：替换 / 加声音" },
    { id: "error", label: "异常：上传失败" },
  ],
  feature: [
    "打开模板画布时，需要用户提供素材的节点（如 Product · Input）显示为橙色描边输入位，底部写「Replace with your product」+ Upload，一眼知道哪里要换成自己的。",
    "选中任意图片节点（上传的、Image Generator 生成的都算），上方工具条第一个按钮是「Replace」，下拉三种来源：Upload from device / Choose from Assets / Avatar Library。拖一张图直接放到节点上也是替换。",
    "替换后节点原有连线不动；Image Generator 节点左上角显示「Your upload」，底部「Switch to generated」一键切回原生成结果，原 prompt 和生成记录都保留。",
    "顶部 toast「Model photo replaced · connections kept」+ Undo。",
    "下游节点不自动重跑（避免扣积分）：卡片底部出现「Input changed」+ Regenerate 按钮，按钮上写本次积分；更下游的节点标题旁也标「Input changed」。",
    "Video Generator 节点同理：工具条有「Replace video」（换成自己上传的视频）和「Add audio」（连一个音频节点），不再锁死。",
    "节点工具条上原来针对已生成图片的「Ask AI」改名为「Edit with AI」，和 #06 Prompt 面板里的 Ask AI 区分。",
  ],
  edge: [
    "上传失败 / 格式不支持：顶部红色 toast「Couldn't upload model.heic. Use JPG, PNG or WebP under 20 MB.」+ Retry，节点保持原图。",
    "替换的图比例和原来不同（如 1:1 换成 9:16）：节点按新图比例显示，下游 Regenerate 时沿用新比例；不裁剪用户的图。",
    "节点正在生成中：Replace 置灰，悬停提示「Wait for this generation to finish」。",
    "上游被替换后，用户没点 Regenerate 直接点更下游的 Generate：先弹提示「Scene · Image Generator has a new input. Regenerate it first?」，可选只重出这一个或一起重出，积分分别写清。",
    "Avatar Library 里的人像有使用授权限制时，选中后在节点上标「Licensed avatar」，不能下载原图。",
    "替换后再点 Undo / Switch to generated：恢复原图，下游的「Input changed」提示一并消失（下游没重出过的话）。",
  ],
  refs: [
    {
      name: "Canva",
      how: "模板里的任何图片框都能右键「Replace」或把新图直接拖上去替换，排版和其余元素不动；我们照它让所有图片节点（含生成节点）都能 Replace / 拖放替换，连线不动。",
      url: "https://www.canva.com/help/using-frames/",
      shot: "08-canva.png",
    },
    {
      name: "CapCut 模板",
      how: "模板作者把需要换的素材标成「可替换」，用户打开模板时这些槽位带「Replace」提示；对应我们模板里的橙色输入位「Replace with your product / model」。",
      url: "https://www.capcut.com/help/how-to-set-replaceable-material-clips",
      shot: "08-capcut.png",
    },
    {
      name: "Flora",
      how: "画布里对图片做编辑（inpaint / outpaint）会生成新节点、原节点保留；我们借这个思路：换成上传图后保留原生成结果，可一键切回。",
      url: "https://docs.flora.ai/editor/image-editing",
      shot: "08-flora.png",
    },
  ],
};

/* 节点位置 */
const A = { x: 100, y: 130, w: 250, h: 250 }; // Model · Image Generator
const B = { x: 100, y: 452, w: 250, h: 220 }; // Product · Input
const Cn = { x: 480, y: 250, w: 240, h: 320 }; // Scene · Image Generator
const D = { x: 830, y: 226, w: 210, h: 372 }; // Shot 1 · Video
const mid = (n: { y: number; h: number }) => n.y + 26 + n.h / 2;

export default function Screen({ state, setState }: ScreenProps) {
  const replaced = state === "replaced";
  const videoSel = state === "video";
  const aSel = state === "default" || state === "menu" || state === "error";

  return (
    <CanvasShell title="UGC Try-on · Template">
      {state === "replaced" ? (
        <Toast action={<button onClick={() => setState("default")}>Undo</button>}>Model photo replaced · connections kept</Toast>
      ) : null}
      {state === "error" ? (
        <Toast tone="error" action={<button onClick={() => setState("replaced")}>Retry</button>}>
          <AlertCircle size={15} />
          Couldn&apos;t upload model.heic. Use JPG, PNG or WebP under 20 MB.
        </Toast>
      ) : null}

      <Wire from={[A.x + A.w, mid(A)]} to={[Cn.x, mid(Cn)]} hl={replaced} />
      <Wire from={[B.x + B.w, mid(B)]} to={[Cn.x, mid(Cn)]} />
      <Wire from={[Cn.x + Cn.w, mid(Cn)]} to={[D.x, mid(D)]} />

      {/* A:Model · Image Generator */}
      {aSel ? (
        <NodeToolbar x={A.x - 4} y={A.y - 50}>
          <TbBtn icon={<ArrowLeftRight size={14} />} label="Replace" caret active={state === "menu"} onClick={() => setState(state === "menu" ? "default" : "menu")} />
          <TbBtn icon={<WandSparkles size={14} />} label="Edit with AI" />
          <TbSep />
          <TbBtn icon={<Download size={14} />} title="Download" />
          <TbBtn icon={<Copy size={14} />} title="Duplicate" />
          <TbBtn icon={<Trash2 size={14} />} title="Delete" />
        </NodeToolbar>
      ) : null}
      {state === "menu" ? (
        <Menu className="w-[232px]" style={{ left: A.x - 4, top: A.y - 4 }}>
          <MenuItem icon={<Upload size={14} />} onClick={() => setState("replaced")}>
            Upload from device
          </MenuItem>
          <MenuItem icon={<FolderOpen size={14} />} onClick={() => setState("replaced")}>
            Choose from Assets
          </MenuItem>
          <MenuItem icon={<UserRound size={14} />} onClick={() => setState("replaced")}>
            Avatar Library
          </MenuItem>
          <MenuSep />
          <div className="px-2.5 py-1.5 text-[11px] leading-4 text-[#9E9E9E]">Or drop an image onto the node. Connections stay as they are.</div>
        </Menu>
      ) : null}
      <Node {...A} title="Model · Image Generator" icon={<ImageIcon size={13} />} meta={replaced ? "Your upload" : "GPT-image-2"} selected={aSel || replaced}>
        {replaced ? (
          <>
            <Fill src={MEDIA.puffer} />
            <Badge className="top-2 left-2">
              <Upload size={11} />
              Your upload
            </Badge>
            <button
              type="button"
              onClick={() => setState("default")}
              className="absolute inset-x-2 bottom-2 z-10 flex h-8 items-center justify-center gap-1.5 rounded-md bg-white/95 text-[12px] font-semibold text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-white"
            >
              <RefreshCw size={12} />
              Switch to generated
            </button>
          </>
        ) : (
          <video src={`${MEDIA.ugc1}#t=2`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
        )}
      </Node>

      {/* B:Product · Input(模板输入位) */}
      <Node {...B} title="Product · Input" icon={<ImageIcon size={13} />} meta="Example" flagged>
        <Fill src={MEDIA.serum4} style={{ opacity: 0.55 }} />
        <div className="absolute inset-x-0 bottom-0 z-10 bg-white px-3 py-2.5">
          <div className="text-[12px] font-semibold text-[#C2410C]">Replace with your product</div>
          <div className="mt-0.5 text-[11px] text-[#9E9E9E]">Drop an image or click Upload</div>
          <Btn size="sm" kind="secondary" icon={<Upload size={12} />} className="mt-2 w-full">
            Upload
          </Btn>
        </div>
      </Node>

      {/* C:Scene · Image Generator(下游) */}
      <Node {...Cn} title="Scene · Image Generator" icon={<ImageIcon size={13} />} meta="9:16 · High">
        <Fill src={MEDIA.serum2} style={replaced ? { filter: "grayscale(0.6) opacity(0.55)" } : undefined} />
        {replaced ? (
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[#E8E8E8] bg-white p-3">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#250B03]">
              <span className="size-2 rounded-full bg-[#FF5E1A]" />
              Input changed
            </div>
            <div className="mt-0.5 text-[11px] text-[#6F6C6C]">Model photo was replaced. Regenerate to use it.</div>
            <div className="mt-2 flex">
              <GenBtn label="Regenerate" credits={8} />
            </div>
          </div>
        ) : null}
      </Node>

      {/* D:Shot 1 · Video */}
      {videoSel ? (
        <>
          <NodeToolbar x={D.x - 40} y={D.y - 50}>
            <TbBtn icon={<Film size={14} />} label="Replace video" caret />
            <TbBtn icon={<Volume2 size={14} />} label="Add audio" />
            <TbSep />
            <TbBtn icon={<Download size={14} />} title="Download" />
            <TbBtn icon={<Trash2 size={14} />} title="Delete" />
          </NodeToolbar>
          <Menu className="w-[232px]" style={{ left: D.x - 40, top: D.y - 4 }}>
            <MenuItem icon={<Upload size={14} />}>Upload a video</MenuItem>
            <MenuItem icon={<FolderOpen size={14} />}>Choose from Assets</MenuItem>
            <MenuSep />
            <div className="px-2.5 py-1.5 text-[11px] leading-4 text-[#9E9E9E]">The generated video and its prompt are kept. Switch back anytime.</div>
          </Menu>
        </>
      ) : null}
      <Node
        {...D}
        title="Shot 1 · Video"
        icon={<Video size={13} />}
        selected={videoSel}
        meta={
          replaced ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#C2410C]">
              <span className="size-1.5 rounded-full bg-[#FF5E1A]" />
              Input changed
            </span>
          ) : (
            "Seedance 2.0 · 5s"
          )
        }
      >
        <Fill src={MEDIA.ugc2} video />
      </Node>
    </CanvasShell>
  );
}
