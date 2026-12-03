"use client";

/* #22 会话管理：顶栏常驻当前工作区(名称 + 套餐，点开切换);历史可在 By client / Recent 间切换;
   会话归到客户下、同名自动加后缀、未归类放 Unsorted;右键 Rename / Move to client / Duplicate / Delete;客户带 Brand Kit。 */

import { Building2, Check, ChevronDown, ChevronRight, Copy, FolderInput, MessageSquarePlus, MoreHorizontal, Palette, PanelLeft, Pencil, Plus, Search, Trash2, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Input, MEDIA, Media, Menu, MenuItem, MenuSep, SHADOW_FLOAT, Tag, UserMsg } from "../kit";
import { AgentComposer, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：历史按客户分组，顶栏显示当前工作区" },
    { id: "menu", label: "会话右键：Rename / Move to client / Duplicate / Delete" },
    { id: "workspace", label: "点顶栏工作区：切换工作区" },
    { id: "recent", label: "切到 Recent：按时间看全部会话" },
  ],
  feature: [
    "顶栏左侧常驻当前工作区：图标 + 名称 + 套餐(PressLogic · Enterprise),任何页面都看得到;点开下拉切换工作区，每个工作区写套餐和剩余积分，当前的打勾。",
    "历史栏顶部有分段切换「By client / Recent」:By client 按客户分组(每组可折叠，组名旁写会话数),Recent 按时间(Today / Yesterday / Last 7 days)平铺。",
    "会话归到客户下：在某个客户下点 + 新建会话，自动归到这个客户并带上该客户的 Brand Kit(对话区顶部显示「Brand kit: LUMEA Skincare」);没归类的会话放 Unsorted。",
    "标题自动起名;同名时自动加后缀(「Serum launch UGC · v2」),不再出现「New Session」。",
    "会话右键(或悬停出现的 ⋯)→ Rename / Move to client… / Duplicate / Delete,Delete 在最下方、红色。",
    "客户组右键 → Rename client / Edit brand kit / New chat in this client。",
  ],
  edge: [
    "切换工作区时如果有生成任务在跑：提示「1 task is still running in PressLogic. It will keep going.」,不打断任务。",
    "切到 0 积分的工作区：工作区名旁显示 0 积分并给「Switch back」,避免像 MCP 那样在空余额空间里白跑。",
    "Move to client 时目标客户有不同的 Brand Kit:提示之后的生成会改用新客户的品牌资料，已生成的不变。",
    "搜索会话时同时匹配客户名和会话标题;搜不到时显示「No chats match」+ 清空按钮。",
    "Brand Kit 的具体字段(logo、配色、字体、声音、常用人物)待 Ryan 定范围，这里只做入口。",
  ],
  refs: [
    {
      name: "ChatGPT",
      how: "Projects 在侧栏里把相关对话归到一起，可以把已有对话拖进项目，或在对话的 ⋯ 菜单里选「Move to project」;项目里有自己的文件和说明。我们照这个做按客户分组 + 右键 Move to client。",
      url: "https://help.openai.com/en/articles/10169521-using-chatgpt-projects",
      shot: "22-chatgpt.png",
    },
    {
      name: "Claude",
      how: "Projects 把对话和项目知识(文件、自定义说明)放在一起，在项目里新开对话会自动带上这些资料。我们照这个让客户下新建会话自动带上该客户的 Brand Kit。",
      url: "https://support.anthropic.com/en/articles/9517075-what-are-projects",
      shot: "22-claude.png",
    },
  ],
};

const CLIENTS = [
  { name: "LUMEA Skincare", color: "#E8A3A3", chats: ["Serum launch UGC · v2", "Serum launch UGC · v1", "Holiday gift set posters"] },
  { name: "Northwind Coffee", color: "#8B6B4F", chats: ["Cold brew 15s TikTok", "Store opening poster"] },
  { name: "Flowerscape", color: "#7FA37A", chats: ["Mother's Day bouquet ad"] },
];

function Sidebar({ state, setState }: ScreenProps) {
  const recent = state === "recent";
  return (
    <aside className="relative flex w-[248px] shrink-0 flex-col border-r border-[#E8E8E8] bg-[#FAFAFA]">
      <div className="flex h-12 items-center px-4 text-[13px] font-semibold">
        History
        <PanelLeft size={15} className="ml-auto text-[#9E9E9E]" />
      </div>
      <div className="px-3">
        <Btn kind="secondary" size="md" icon={<MessageSquarePlus size={15} />} className="w-full justify-start">
          New Chat
        </Btn>
        <Input placeholder="Search chats or clients..." icon={<Search size={14} />} className="mt-2 h-9" />
        <div className="mt-2 flex rounded-md bg-[#F0F0F0] p-0.5">
          {[
            { id: "default", l: "By client" },
            { id: "recent", l: "Recent" },
          ].map((t) => {
            const on = recent ? t.id === "recent" : t.id === "default";
            return (
              <button key={t.id} type="button" onClick={() => setState(t.id)} className={`h-7 flex-1 rounded text-[12px] font-semibold ${on ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}>
                {t.l}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 min-h-0 flex-1 overflow-hidden px-2">
        {recent ? (
          <>
            {[
              { h: "Today", items: ["Serum launch UGC · v2", "Cold brew 15s TikTok"] },
              { h: "Yesterday", items: ["Serum launch UGC · v1", "Mother's Day bouquet ad", "Pink perfume beach sunset"] },
              { h: "Last 7 days", items: ["Holiday gift set posters", "Store opening poster", "Annual dinner recap video"] },
            ].map((g) => (
              <div key={g.h} className="mb-2">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#9E9E9E]">{g.h}</div>
                {g.items.map((c) => (
                  <div key={c} className={`truncate rounded-md px-2.5 py-[7px] text-[13px] ${c === "Serum launch UGC · v2" ? "bg-[#EDEDED] font-semibold" : "text-[#250B03]/85"}`}>
                    {c}
                  </div>
                ))}
              </div>
            ))}
          </>
        ) : (
          <>
            {CLIENTS.map((cl, ci) => (
              <div key={cl.name} className="mb-1.5">
                <div className="group flex h-8 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-semibold text-[#6F6C6C]">
                  {ci < 2 ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  <span className="size-2.5 rounded-sm" style={{ background: cl.color }} />
                  <span className="truncate text-[#250B03]">{cl.name}</span>
                  <span className="text-[11px] font-medium text-[#9E9E9E]">{cl.chats.length}</span>
                  <Plus size={13} className="ml-auto text-[#9E9E9E]" />
                </div>
                {ci < 2
                  ? cl.chats.map((c, i) => {
                      const active = ci === 0 && i === 0;
                      const menu = state === "menu" && ci === 0 && i === 1;
                      return (
                        <div
                          key={c}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setState("menu");
                          }}
                          className={`flex items-center rounded-md py-[7px] pr-1.5 pl-[30px] text-[13px] ${active ? "bg-[#EDEDED] font-semibold" : menu ? "bg-[#F0F0F0]" : "text-[#250B03]/85"}`}
                        >
                          <span className="truncate">{c}</span>
                          {menu ? <MoreHorizontal size={14} className="ml-auto shrink-0 text-[#6F6C6C]" /> : null}
                        </div>
                      );
                    })
                  : null}
              </div>
            ))}
            <div className="flex h-8 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-semibold text-[#6F6C6C]">
              <ChevronDown size={13} />
              <span className="text-[#250B03]">Unsorted</span>
              <span className="text-[11px] font-medium text-[#9E9E9E]">2</span>
            </div>
            {["Pink perfume beach sunset", "Annual dinner recap video"].map((c) => (
              <div key={c} className="truncate rounded-md py-[7px] pr-1.5 pl-[30px] text-[13px] text-[#250B03]/85">
                {c}
              </div>
            ))}
          </>
        )}
      </div>
      {state === "menu" ? (
        <Menu style={{ left: 196, top: 262 }} className="w-[210px]">
          <MenuItem icon={<Pencil size={14} />}>Rename</MenuItem>
          <MenuItem icon={<FolderInput size={14} />} active>
            Move to client…
          </MenuItem>
          <MenuItem icon={<Copy size={14} />}>Duplicate</MenuItem>
          <MenuSep />
          <MenuItem icon={<Trash2 size={14} />} danger>
            Delete
          </MenuItem>
        </Menu>
      ) : null}
    </aside>
  );
}

function WorkspaceButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex h-9 items-center gap-2 rounded-md border px-2.5 text-[13px] ${open ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] hover:bg-[#F5F5F5]"}`}>
      <span className="flex size-5 items-center justify-center rounded bg-[#250B03] text-[10px] font-bold text-white">P</span>
      <span className="font-semibold">PressLogic</span>
      <Tag>Enterprise</Tag>
      <ChevronDown size={14} className="text-[#9E9E9E]" />
    </button>
  );
}

function WorkspaceMenu() {
  const rows: { icon: ReactNode; name: string; plan: string; credits: string; on?: boolean; warn?: boolean }[] = [
    { icon: <span className="flex size-6 items-center justify-center rounded bg-[#250B03] text-[11px] font-bold text-white">P</span>, name: "PressLogic", plan: "Enterprise · 71 members", credits: "594,135", on: true },
    { icon: <span className="flex size-6 items-center justify-center rounded bg-[#5B6CF0] text-[11px] font-bold text-white">M</span>, name: "Northwind Studio", plan: "Pro · 4 members", credits: "17,420" },
    { icon: <span className="flex size-6 items-center justify-center rounded bg-[#E8E8E8] text-[#6F6C6C]"><UserRound size={13} /></span>, name: "Personal", plan: "Free", credits: "0", warn: true },
  ];
  return (
    <div className={`absolute top-[52px] left-5 z-40 w-[340px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT}`}>
      <div className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#9E9E9E]">Workspaces</div>
      {rows.map((r) => (
        <div key={r.name} className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 ${r.on ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"}`}>
          {r.icon}
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold">{r.name}</div>
            <div className="text-[11px] text-[#9E9E9E]">{r.plan}</div>
          </div>
          <span className={`text-[12px] font-semibold tabular-nums ${r.warn ? "text-[#C93D1C]" : "text-[#6F6C6C]"}`}>{r.credits} cr</span>
          <span className="w-4">{r.on ? <Check size={14} className="text-[#FF5E1A]" /> : null}</span>
        </div>
      ))}
      <div className="my-1 h-px bg-[#E8E8E8]" />
      <div className="flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px] font-medium text-[#6F6C6C] hover:bg-[#F5F5F5]">
        <Building2 size={14} />
        Manage workspaces
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const wsOpen = state === "workspace";
  return (
    <AgentShell sidebar={<Sidebar state={state} setState={setState} />} composer={<AgentComposer />}>
      <div className="absolute top-0 right-[240px] left-0 z-30 flex h-14 items-center gap-2 px-5">
        <WorkspaceButton open={wsOpen} onClick={() => setState(wsOpen ? "default" : "workspace")} />
        <ChevronRight size={14} className="text-[#C9C9C9]" />
        <span className="text-[13px] text-[#6F6C6C]">LUMEA Skincare</span>
        <ChevronRight size={14} className="text-[#C9C9C9]" />
        <span className="truncate text-[13px] font-semibold">Serum launch UGC · v2</span>
      </div>
      {wsOpen ? <WorkspaceMenu /> : null}
      <div className="flex items-center gap-2 rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] px-3 py-2 text-[12px] text-[#6F6C6C]">
        <Palette size={14} />
        <span>
          Brand kit: <b className="text-[#250B03]">LUMEA Skincare</b>
        </span>
        <span className="flex gap-1">
          {["#F4D9CF", "#7A4B42", "#FFFFFF"].map((c) => (
            <span key={c} className="size-3.5 rounded ring-1 ring-[#E8E8E8]" style={{ background: c }} />
          ))}
        </span>
        <span>· logo, fonts, 2 voices, 1 host</span>
        <span className="ml-auto font-semibold text-[#250B03]">Edit</span>
      </div>
      <UserMsg attachments={[MEDIA.puffer]}>Same UGC idea as v1, but make the host hold the bottle closer to camera and keep it 15s.</UserMsg>
      <AgentMsg>
        Got it — I&apos;ll reuse v1&apos;s script with a tighter product shot. Using LUMEA&apos;s brand kit (blush + clay palette, Lora titles) and Mia as the host.
        <div className="mt-3 flex gap-2">
          <Media src={MEDIA.ugc1} video ratio="9/16" className="w-[120px]" />
          <Media src={MEDIA.ugc2} video ratio="9/16" className="w-[120px]" />
        </div>
      </AgentMsg>
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
