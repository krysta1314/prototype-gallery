"use client";
/* #44 MCP 与 Canvas 打通:AI 助手通过 BuzzVideo MCP 生成的图 / 视频可直接写进指定画布(新增 list_canvases / create_canvas / add_to_canvas,
   生成工具加 canvasId),新节点按顺序排在已有节点旁、标「New」并注明来自 AI 助手;open_in_buzzvideo 直达该画布。 */
import { Bot, Film, Image as ImageIcon, LayoutGrid, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Card, CanvasNode, CanvasShell, Edge, MEDIA, Media, Pill, PromptPanel, Tag, Toast, Credits, Switch } from "../kit";
import { ClientMark, SettingsShell, WsPage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：MCP 生成的图直接进画布" },
    { id: "node", label: "选中 MCP 节点：可在画布里接着改" },
    { id: "projects", label: "My Projects：AI 助手新建的画布" },
    { id: "settings", label: "Connected apps：新增 Canvas 工具" },
  ],
  feature: [
    "用户在 AI 助手里说「把 3 张产品图放进我的 Serum launch 画布」：AI 助手调 list_canvases 找到画布，再用 generate_image（canvasId）生成，完成后图片直接作为节点出现在该画布。",
    "打开画布：新节点按生成顺序排在已有节点右侧 / 下方的空白处，不压已有节点；节点标题旁带「New」，顶部 toast「3 images added from your AI assistant · 2 min ago」+ View。",
    "选中 MCP 生成的节点：下方 Prompt 面板带出 AI 助手用的 prompt、模型和比例，标注「Created by AI assistant」，用户可直接在画布里改 prompt 重新生成。",
    "用户说「用 Canvas 做一条 3 镜头广告」：AI 助手调 create_canvas 新建画布，分镜头生成；My Projects 里出现这个画布，卡片角标「Created by AI assistant」。AI 助手回复里的 open_in_buzzvideo 链接直接打开到该画布，而不是首页。",
    "Settings › Connected apps 的工具列表里能看到新增的 Canvas 工具（list_canvases / create_canvas / add_to_canvas），可单独关闭「Write to canvases」。",
  ],
  edge: [
    "canvasId 不存在 / 已删除 / 无编辑权限：生成照常完成并存入 Assets，返回明确提示「Saved to Assets. Couldn't add to canvas \"Serum launch\" (no edit access).」。",
    "用户正开着这个画布：新节点实时出现，不打断当前操作；有人在编辑同一位置时自动往旁边让位。",
    "关闭「Write to canvases」后：AI 助手调用 Canvas 工具返回权限错误，生成结果只进 Assets。",
    "一次写入很多节点（>20）：自动成组排列，toast 写「24 items added」并可一键定位。",
    "上线后同步更新 MCP Skills 文档和 Notion「BuzzVideo MCP Skills」库（何时用 Canvas：多镜头、要逐段重做；何时直接生成）。",
  ],
  refs: [
    {
      name: "Figma MCP",
      how: "Figma 远程 MCP 新增「write to canvas」（use_figma）：AI 助手可直接在 Figma 文件里创建 frame、组件，结果是原生可编辑的图层而不是截图，并配套 Skills 说明何时用写入工具。我们让 MCP 生成的素材直接成为可编辑的 Canvas 节点、并在 Skill 里写清何时走 Canvas，照这个做。",
      url: "https://developers.figma.com/docs/figma-mcp-server/write-to-canvas",
      shot: "44-figma.png",
    },
    {
      name: "Notion MCP",
      how: "Notion MCP 授权后 AI 可在所选工作区里搜索、创建、更新页面，返回的链接直接打开对应页面。我们的 open_in_buzzvideo 直达画布、create_canvas 新建画布照这个思路。",
      url: "https://developers.notion.com/docs/get-started-with-mcp",
      shot: "44-notion.png",
    },
  ],
};

function McpCanvas({ selected, onSelect }: { selected?: boolean; onSelect: () => void }) {
  const newOnes = [MEDIA.serum2, MEDIA.serum3, MEDIA.serum4];
  return (
    <CanvasShell title="Serum launch">
      <CanvasNode x={110} y={100} w={190} title="Shot 1 · Image" icon={<ImageIcon size={12} />} meta="Sunburst">
        <Media src={MEDIA.serum1} ratio="3/4" rounded="rounded-none" />
      </CanvasNode>
      <Edge x={300} y={240} w={50} />
      <CanvasNode x={350} y={100} w={190} title="Shot 1 · Video" icon={<Film size={12} />} meta="Seedance">
        <Media src={MEDIA.ugc1} video ratio="3/4" rounded="rounded-none" />
      </CanvasNode>
      {newOnes.map((src, i) => (
        <div key={i} onClick={onSelect} className="cursor-pointer">
          <CanvasNode
            x={600 + i * 210}
            y={100}
            w={190}
            title={`Product shot ${i + 1}`}
            icon={<Bot size={12} />}
            meta={<Tag tone="orange">New</Tag>}
            selected={selected ? i === 0 : true}
          >
            <Media src={src} ratio="3/4" rounded="rounded-none" />
          </CanvasNode>
        </div>
      ))}
      {selected ? (
        <PromptPanel
          x={600}
          y={385}
          w={600}
          prompt={
            <>
              <div className="mb-1.5 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
                <Bot size={13} /> Created by AI assistant · 2 min ago
              </div>
              LUMEA pink serum bottle on a white marble bathroom counter, soft morning window light, pink flowers in the background, product photography, 3:4.
            </>
          }
          footer={
            <>
              <Pill icon={<Sparkles size={12} />}>Sunburst</Pill>
              <Pill>3:4</Pill>
              <Pill>2K</Pill>
              <Pill icon={<Wand2 size={12} />}>Enhance</Pill>
              <div className="ml-auto flex items-center gap-2">
                <Credits n={12} className="text-[12px] text-[#6F6C6C]" />
                <Btn kind="primary" size="sm" icon={<RefreshCw size={12} />}>
                  Regenerate
                </Btn>
              </div>
            </>
          }
        />
      ) : (
        <Toast style={{ top: 64 }} action="View">
          <Bot size={14} /> 3 images added from your AI assistant · 2 min ago
        </Toast>
      )}
    </CanvasShell>
  );
}

function Projects() {
  const cards = [
    { t: "Serum ad · 3 shots", d: "Just now", imgs: [MEDIA.serum2, MEDIA.serum3, MEDIA.serum4], mcp: true },
    { t: "Serum launch", d: "2026-12-03 10:41", imgs: [MEDIA.serum1, MEDIA.serum2, MEDIA.serum3], mcp: false },
    { t: "Holiday gift set", d: "2026-12-02 18:53", imgs: [MEDIA.poster, MEDIA.serum4, MEDIA.serumSquare], mcp: false },
    { t: "Puffer winter drop", d: "2026-12-01 16:35", imgs: [MEDIA.puffer, MEDIA.serum1, MEDIA.serum2], mcp: true },
    { t: "UGC creator tests", d: "2026-11-27 15:52", imgs: [MEDIA.serum3, MEDIA.serum4, MEDIA.serum1], mcp: false },
    { t: "Pink serum posters", d: "2026-11-23 11:11", imgs: [MEDIA.serumSquare, MEDIA.poster, MEDIA.serum2], mcp: false },
  ];
  return (
    <WsPage active="canvas" title="My Projects">
      <div className="px-6 pt-5">
        <p className="text-[14px] text-[#6F6C6C]">All of your Canvas work, in one place.</p>
        <div className="mt-4 grid grid-cols-3 gap-5">
          {cards.map((c, i) => (
            <Card key={i} className={`overflow-hidden p-2 ${i === 0 ? "ring-[3px] ring-[#FF5E1A]/15 border-[#FF5E1A]" : ""}`}>
              <div className="relative grid h-[180px] grid-cols-[2fr_1fr] gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.imgs[0]} alt="" className="h-[180px] w-full rounded-lg object-cover" />
                <div className="grid grid-rows-2 gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.imgs[1]} alt="" className="h-[87px] w-full rounded-lg object-cover" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.imgs[2]} alt="" className="h-[87px] w-full rounded-lg object-cover" />
                </div>
                {c.mcp ? (
                  <span className="absolute top-2 left-2 inline-flex h-6 items-center gap-1 rounded-full bg-black/55 px-2 text-[11px] font-semibold text-white">
                    <Bot size={12} /> Created by AI assistant
                  </span>
                ) : null}
              </div>
              <div className="px-1.5 pt-2.5 pb-1">
                <div className="truncate text-[14px] font-semibold">{c.t}</div>
                <div className="mt-0.5 text-[12px] text-[#6F6C6C]">{c.d}</div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </WsPage>
  );
}

const TOOLS: { name: string; desc: string; isNew?: boolean; group: string }[] = [
  { name: "list_canvases", desc: "List your canvases in this workspace", isNew: true, group: "Canvas" },
  { name: "create_canvas", desc: "Create a new canvas", isNew: true, group: "Canvas" },
  { name: "add_to_canvas", desc: "Add existing assets to a canvas as nodes", isNew: true, group: "Canvas" },
  { name: "generate_image · generate_video", desc: "New optional canvasId: results appear on that canvas", group: "Generate" },
  { name: "open_in_buzzvideo", desc: "Opens the exact canvas, not the home page", group: "Generate" },
];

function ToolsSettings() {
  return (
    <SettingsShell section="apps" title="Connected apps" subtitle="AI assistants and tools connected to BuzzVideo through MCP.">
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <ClientMark size={40} />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold">AI assistant</span>
              <Tag tone="green">Connected</Tag>
            </div>
            <div className="text-[12px] text-[#6F6C6C]">Workspace · PressLogic</div>
          </div>
          <Btn kind="secondary">Disconnect</Btn>
        </div>
        <div className="mt-5 flex items-center gap-3 rounded-lg bg-[#F7F7F7] px-4 py-3">
          <LayoutGrid size={16} className="text-[#6F6C6C]" />
          <div className="flex-1">
            <div className="text-[14px] font-semibold">Write to canvases</div>
            <div className="text-[12px] text-[#6F6C6C]">Let your AI assistant create canvases and add nodes. Turn off to save results to Assets only.</div>
          </div>
          <Switch on />
        </div>
        <div className="mt-4 text-[13px] font-semibold">Tools</div>
        <div className="mt-2 divide-y divide-[#E8E8E8] rounded-lg border border-[#E8E8E8]">
          {TOOLS.map((t) => (
            <div key={t.name} className="flex h-12 items-center gap-3 px-4">
              <span className="w-[80px] text-[12px] text-[#9E9E9E]">{t.group}</span>
              <code className="w-[230px] font-mono text-[13px] font-medium">{t.name}</code>
              <span className="flex-1 text-[13px] text-[#6F6C6C]">{t.desc}</span>
              {t.isNew ? <Tag tone="orange">New</Tag> : <Tag>Updated</Tag>}
            </div>
          ))}
        </div>
      </Card>
    </SettingsShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "projects") return <Projects />;
  if (state === "settings") return <ToolsSettings />;
  return <McpCanvas selected={state === "node"} onSelect={() => setState("node")} />;
}
