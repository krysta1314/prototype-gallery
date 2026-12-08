"use client";
/* #41 Project 项目工作区:团队空间 › Project › 对话 / 画布。项目里放参考资料、归档 Agent 对话和画布、项目记忆;
   在项目里 New chat / New canvas 自动带上资料和记忆;在 UAT 现有的 Share 弹窗上补 Admin / Viewer 两档权限。 */
import { useState } from "react";
import { ChevronDown, FileText, Globe, Image as ImageIcon, LayoutGrid, Link2, Lock, MessageSquare, MoreHorizontal, Pencil, Plus, Sparkles, Upload, Users } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Avatar, Btn, Card, Composer, IconBtn, MEDIA, Media, Modal, Pill, Tag, UserMsg } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { WsPage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：项目页（资料 · 对话画布 · 记忆）" },
    { id: "share", label: "共享弹窗：补 Admin / Viewer 权限" },
    { id: "viewer", label: "Viewer 视角：只读资料、可发起对话" },
    { id: "chat", label: "从项目新建对话：自动带资料和记忆" },
  ],
  feature: [
    "左侧导航新增 Projects；项目页顶部面包屑「PressLogic / Projects / LUMEA · Q1 Launch」，标明所在团队空间。",
    "左栏 Reference files：可上传图片、视频、文档，或粘贴链接；每个文件带用途标签（Logo / Product / Document / Link），项目内所有对话和画布都能引用。",
    "中间 Chats & canvases：列出项目里的 Agent 对话和画布（名称、发起人、时间）；点 New chat / New canvas 新建，自动带上项目资料和记忆；生成的素材归档到项目的 Generated assets。",
    "右栏 Project memory：品牌、受众、语气、格式四组，由 Admin 维护；对话里产生的新结论以「Suggested from a chat」出现，Admin 点 Add 才写入（第二期）。",
    "右上 Share：沿用 UAT 现有弹窗结构（Add people / People with access / General access / Copy link），在邀请框和每个成员后面加权限下拉：Admin（增删资料、管理成员、改记忆）、Viewer（查看全部内容、发起自己的对话 / 画布）；Owner 固定。General access 选「Anyone at PressLogic」时也要选默认权限。",
    "Viewer 进入项目：资料区的 Add、记忆区的 Edit 不显示，顶部提示「You can view this project and start your own chats」；New chat / New canvas 可用。",
    "分期：第一期 容器 + 参考资料 + 对话归档 + 共享权限；第二期 项目记忆和多人同一对话。",
  ],
  edge: [
    "Viewer 能否在项目里 prompt 待和 Ryan 确认（他说「大家可以一起 prompt」）；原型按「可以发起自己的对话，不能改项目资料」画。",
    "邀请的邮箱不在团队空间：提示「Zoe isn't in PressLogic yet. Invite them to the workspace first.」，不能直接加进项目。",
    "最后一个 Admin 不能把自己降为 Viewer 或移除自己；Owner 转让需单独操作。",
    "资料超过单文件上限（如 50 MB）或格式不支持：该文件行显示红色错误 + Retry / Remove。",
    "项目被删除 / 归档：分享权限全部重置为私有，里面的对话和画布仍保留在各自发起人名下（参考 Claude：归档会重置分享）。",
    "对话默认对项目成员可见；Ryan 要的「多人同一对话」放第二期，第一期每人发起自己的对话、其他成员可查看。",
  ],
  refs: [
    {
      name: "Claude Projects",
      how: "项目页右上 Share：输入人名 / 邮箱邀请，权限选「Can view」或「Can edit」；General access 可选「Everyone at [组织]」或「Only people invited」。Can view 可看资料和指令、在项目内聊天但不能改；Can edit 可改资料、管理成员。我们的 Viewer / Admin 两档和 General access 照这个做。",
      url: "https://support.claude.com/en/articles/9519189-project-visibility-and-sharing",
      shot: "41-claude.png",
    },
    {
      name: "ChatGPT Projects",
      how: "Project 内含 Chats、Files（文档、图片、链接）、Instructions；共享时权限分 Chat（看和用，不能邀请）/ Edit（改指令和文件、可邀请）/ Owner；共享项目一律只用项目内记忆。我们项目页三栏（资料 / 对话 / 记忆）和「New chat 自动带项目资料」照这个做。",
      url: "https://help.openai.com/en/articles/10169521-projects-in-chatgpt",
    },
  ],
};

const FILES = [
  { kind: "img", src: MEDIA.serumSquare, name: "LUMEA logo.png", tag: "Logo" },
  { kind: "img", src: MEDIA.serum1, name: "Serum front.jpg", tag: "Product" },
  { kind: "img", src: MEDIA.serum2, name: "Serum side.jpg", tag: "Product" },
  { kind: "doc", name: "Brand guide 2027.pdf", tag: "Document", meta: "PDF · 4.2 MB" },
  { kind: "link", name: "lumea.com/serum", tag: "Link", meta: "Product page" },
];

const ITEMS = [
  { kind: "chat", title: "Serum launch · UGC 9:16", who: "Zoe", color: "#0EA5A3", when: "2h ago" },
  { kind: "canvas", title: "Hero shots · 4 scenes", who: "Alex", color: "#5B6CF0", when: "Yesterday", thumbs: [MEDIA.serum1, MEDIA.serum2, MEDIA.serum3] },
  { kind: "chat", title: "IG carousel copy", who: "Wing", color: "#D97706", when: "Mon" },
  { kind: "canvas", title: "Holiday gift set · 9:16", who: "Zoe", color: "#0EA5A3", when: "Nov 28", thumbs: [MEDIA.poster, MEDIA.serum4, MEDIA.puffer] },
  { kind: "chat", title: "Cantonese voiceover script", who: "Alex", color: "#5B6CF0", when: "Nov 26" },
];

const MEMORY = [
  { k: "Brand", v: "LUMEA Skincare · clean beauty, dermatologist-tested" },
  { k: "Audience", v: "Women 25–35, US & UK" },
  { k: "Tone", v: "Warm, honest, no hype" },
  { k: "Format", v: "9:16 · 15s · captions on" },
];

function Members() {
  return (
    <div className="flex items-center">
      {[
        ["M", "#5B6CF0"],
        ["Z", "#0EA5A3"],
        ["W", "#D97706"],
      ].map(([n, c], i) => (
        <span key={i} className="-ml-1.5 rounded-full ring-2 ring-white first:ml-0">
          <Avatar name={n} color={c} size={28} />
        </span>
      ))}
      <span className="ml-1.5 text-[12px] text-[#6F6C6C]">+2</span>
    </div>
  );
}

function ProjectPage({ viewer, onShare, onNewChat }: { viewer?: boolean; onShare: () => void; onNewChat: () => void }) {
  return (
    <WsPage active="projects" crumbs={["PressLogic", "Projects", "LUMEA · Q1 Launch"]}>
      <div className="flex size-full flex-col">
        {/* 项目标题行 */}
        <div className="flex items-center gap-4 px-6 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-[24px] leading-8 font-bold">LUMEA · Q1 Launch</h1>
              <Tag>
                <Users size={11} /> Team project
              </Tag>
            </div>
            <p className="mt-0.5 text-[14px] text-[#6F6C6C]">Serum launch ads for US & UK · IG Reels and TikTok</p>
          </div>
          <Members />
          <Btn kind="secondary" icon={<Users size={14} />} onClick={onShare}>
            Share
          </Btn>
          <IconBtn title="More">
            <MoreHorizontal size={16} />
          </IconBtn>
        </div>
        {viewer ? (
          <div className="mx-6 mb-3 flex h-10 items-center gap-2 rounded-lg bg-[#F5F5F5] px-3 text-[13px] text-[#6F6C6C]">
            <Lock size={14} />
            You&apos;re a <b className="font-semibold text-[#250B03]">Viewer</b>. You can view this project and start your own chats and canvases. Ask an admin to add files or edit memory.
          </div>
        ) : null}
        <div className="grid min-h-0 flex-1 grid-cols-[280px_1fr_300px] gap-4 px-6 pb-6">
          {/* 参考资料 */}
          <Card className="flex min-h-0 flex-col">
            <div className="flex h-12 items-center px-4">
              <span className="text-[14px] font-semibold">Reference files</span>
              <span className="ml-1.5 text-[12px] text-[#9E9E9E]">5</span>
              {viewer ? null : (
                <Btn size="sm" kind="ghost" icon={<Plus size={13} />} className="ml-auto">
                  Add
                </Btn>
              )}
            </div>
            <div className="flex flex-col gap-1 px-2">
              {FILES.map((f, i) => (
                <div key={i} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[#F5F5F5]">
                  {f.kind === "img" ? (
                    <Media src={f.src!} ratio="1/1" className="w-9" rounded="rounded-md" />
                  ) : (
                    <span className="flex size-9 items-center justify-center rounded-md bg-[#F5F5F5] text-[#6F6C6C]">{f.kind === "doc" ? <FileText size={16} /> : <Link2 size={16} />}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{f.name}</div>
                    <div className="text-[11px] text-[#9E9E9E]">{f.meta ?? "Image"}</div>
                  </div>
                  <Tag>{f.tag}</Tag>
                </div>
              ))}
            </div>
            {viewer ? null : (
              <div className="mx-3 mt-2 mb-3 flex h-16 flex-col items-center justify-center rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] text-[12px] text-[#6F6C6C]">
                <Upload size={15} className="mb-1" />
                Drop files or paste a link
              </div>
            )}
            <div className="mt-auto border-t border-[#E8E8E8] px-4 py-3">
              <div className="mb-2 flex items-center text-[13px] font-semibold">
                Generated assets <span className="ml-1.5 font-normal text-[#9E9E9E]">24</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[MEDIA.serum1, MEDIA.ugc1, MEDIA.serum3, MEDIA.poster].map((s, i) => (
                  <Media key={i} src={s} video={s === MEDIA.ugc1} ratio="1/1" rounded="rounded-md" />
                ))}
              </div>
            </div>
          </Card>

          {/* 对话与画布 */}
          <Card className="flex min-h-0 flex-col">
            <div className="flex h-12 items-center gap-2 px-4">
              <span className="text-[14px] font-semibold">Chats & canvases</span>
              <div className="ml-auto flex gap-2">
                <Btn size="sm" kind="secondary" icon={<LayoutGrid size={13} />}>
                  New canvas
                </Btn>
                <Btn size="sm" kind="dark" icon={<MessageSquare size={13} />} onClick={onNewChat}>
                  New chat
                </Btn>
              </div>
            </div>
            <div className="mx-4 mb-2 flex items-center gap-1.5 rounded-lg bg-[#FFF6F0] px-3 py-2 text-[12px] text-[#C2410C]">
              <Sparkles size={13} /> New chats and canvases start with this project&apos;s files and memory.
            </div>
            <div className="flex flex-col">
              {ITEMS.map((it, i) => (
                <div key={i} className="flex items-center gap-3 border-t border-[#F0F0F0] px-4 py-3 first:border-t-0 hover:bg-[#FAFAFA]">
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${it.kind === "chat" ? "bg-[#EAF1FE] text-[#2155C9]" : "bg-[#F3EEFE] text-[#6D3FD8]"}`}>
                    {it.kind === "chat" ? <MessageSquare size={16} /> : <LayoutGrid size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-medium">{it.title}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
                      <Avatar name={it.who} color={it.color} size={16} />
                      {it.who} · {it.when} · {it.kind === "chat" ? "Agent chat" : "Canvas"}
                    </div>
                  </div>
                  {it.thumbs ? (
                    <div className="flex gap-1">
                      {it.thumbs.map((t, j) => (
                        <Media key={j} src={t} ratio="1/1" className="w-9" rounded="rounded-md" />
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>

          {/* 项目记忆 */}
          <Card className="flex min-h-0 flex-col">
            <div className="flex h-12 items-center px-4">
              <span className="text-[14px] font-semibold">Project memory</span>
              {viewer ? null : (
                <Btn size="sm" kind="ghost" icon={<Pencil size={12} />} className="ml-auto">
                  Edit
                </Btn>
              )}
            </div>
            <p className="px-4 text-[12px] leading-[18px] text-[#6F6C6C]">The Agent reads this in every chat in this project.</p>
            <div className="mt-3 flex flex-col gap-2 px-4">
              {MEMORY.map((m) => (
                <div key={m.k} className="rounded-lg bg-[#F7F7F7] px-3 py-2">
                  <div className="text-[11px] font-semibold tracking-wide text-[#9E9E9E] uppercase">{m.k}</div>
                  <div className="mt-0.5 text-[13px] leading-[18px]">{m.v}</div>
                </div>
              ))}
            </div>
            {viewer ? null : (
              <div className="mx-4 mt-3 rounded-lg border border-[#E8E8E8] p-3">
                <div className="text-[11px] font-semibold text-[#6F6C6C]">Suggested from a chat · Zoe</div>
                <div className="mt-1 text-[13px]">&ldquo;Always show the dropper close-up&rdquo;</div>
                <div className="mt-2 flex gap-1.5">
                  <Btn size="sm" kind="secondary">
                    Add
                  </Btn>
                  <Btn size="sm" kind="ghost">
                    Dismiss
                  </Btn>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </WsPage>
  );
}

type Role = "admin" | "viewer";
const ROLE_OPTS = [
  { value: "admin" as const, label: "Admin", hint: "Add files, manage members, edit memory" },
  { value: "viewer" as const, label: "Viewer", hint: "View everything, start their own chats" },
];

function ShareDialog({ onClose }: { onClose: () => void }) {
  const [invite, setInvite] = useState<Role>("viewer");
  const [zoe, setZoe] = useState<Role>("admin");
  const [wing, setWing] = useState<Role>("viewer");
  const [general, setGeneral] = useState<"restricted" | "org">("org");
  const [orgRole, setOrgRole] = useState<Role>("viewer");
  const people: { n: string; c: string; name: string; email: string; role: Role | "owner"; set?: (r: Role) => void }[] = [
    { n: "A", c: "#5B6CF0", name: "Alex Chen (you)", email: "alex@lumea.co", role: "owner" },
    { n: "Z", c: "#0EA5A3", name: "Zoe Lam", email: "zoe.lam@presslogic.com", role: zoe, set: setZoe },
    { n: "W", c: "#D97706", name: "Wing Wong", email: "wing.wong@presslogic.com", role: wing, set: setWing },
  ];
  return (
    <Modal
      title={<>Share &ldquo;LUMEA · Q1 Launch&rdquo;</>}
      width={540}
      onClose={onClose}
      footer={
        <>
          <span className="mr-auto text-[12px] text-[#6F6C6C]">Shares the files, chats, canvases and memory in this project.</span>
          <Btn kind="secondary" icon={<Link2 size={14} />}>
            Copy link
          </Btn>
        </>
      }
    >
      <div className="flex gap-2">
        <div className="flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-md border border-[#FF5E1A] bg-white px-3 text-[14px] ring-[3px] ring-[#FF5E1A]/12">
          <span className="mr-1.5 inline-flex h-6 shrink-0 items-center gap-1 rounded-full whitespace-nowrap bg-[#F5F5F5] pr-2 pl-0.5 text-[12px] font-medium">
            <Avatar name="K" color="#DB2777" size={20} /> Kelly Chan
          </span>
          <span className="truncate text-[#9E9E9E]">Add more…</span>
        </div>
        <div className="w-[116px] shrink-0"><DropdownSelect label="Invite as" value={invite} options={ROLE_OPTS} onChange={setInvite} size="lg" /></div>
        <Btn kind="dark" size="lg">
          Invite
        </Btn>
      </div>
      <div className="mt-5 mb-2 text-[13px] font-semibold">People with access</div>
      <div className="flex flex-col gap-1">
        {people.map((p) => (
          <div key={p.name} className="flex items-center gap-3 py-1.5">
            <Avatar name={p.n} color={p.c} size={34} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-medium">{p.name}</div>
              <div className="truncate text-[12px] text-[#6F6C6C]">{p.email}</div>
            </div>
            {p.role === "owner" ? (
              <span className="w-[116px] pr-3 text-right text-[13px] text-[#9E9E9E]">Owner</span>
            ) : (
              <div className="w-[116px] shrink-0"><DropdownSelect label={`${p.name} role`} value={p.role} options={ROLE_OPTS} onChange={p.set!} size="md" /></div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 mb-2 text-[13px] font-semibold">General access</div>
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-[#F5F5F5] text-[#6F6C6C]">{general === "org" ? <Globe size={16} /> : <Lock size={16} />}</span>
        <div className="min-w-0 flex-1">
          <div className="w-[220px] shrink-0"><DropdownSelect
            label="General access"
            value={general}
            options={[
              { value: "restricted" as const, label: "Restricted", hint: "Only people added can open" },
              { value: "org" as const, label: "Anyone at PressLogic", hint: "Everyone in the workspace can find and open" },
            ]}
            onChange={setGeneral}
            size="md"
           
          /></div>
        </div>
        {general === "org" ? <div className="w-[116px] shrink-0"><DropdownSelect label="Access for everyone at PressLogic" value={orgRole} options={ROLE_OPTS} onChange={setOrgRole} size="md" /></div> : null}
      </div>
    </Modal>
  );
}

function ProjectChat() {
  return (
    <AgentShell
      title="LUMEA · Q1 Launch / New chat"
      history={["Serum launch · UGC 9:16", "IG carousel copy", "Cantonese voiceover script"]}
      activeIndex={-1}
      headerRight={
        <span className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E8E8E8] px-2.5 text-[12px] font-medium">
          <Users size={13} /> Project · 5 members
        </span>
      }
      composer={
        <Composer
          text="Make 3 hero product shots for the serum, white bathroom set."
          chips={
            <Pill icon={<Users size={12} />}>
              LUMEA · Q1 Launch <ChevronDown size={12} />
            </Pill>
          }
        />
      }
    >
      <UserMsg>Write a 15s Reel script for the serum launch.</UserMsg>
      <AgentMsg>
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px] text-[#6F6C6C]">
          <span className="font-semibold text-[#250B03]">Using project context</span>
          <Tag>
            <FileText size={11} /> Brand guide 2027.pdf
          </Tag>
          <Tag>
            <ImageIcon size={11} /> Serum front.jpg
          </Tag>
          <Tag>
            <ImageIcon size={11} /> LUMEA logo.png
          </Tag>
          <Tag tone="orange">Project memory · 4</Tag>
        </div>
        <p>Here&apos;s a 15s 9:16 Reel for LUMEA&apos;s new serum, aimed at women 25–35 in the US & UK. Warm and honest, captions on.</p>
        <div className="mt-3 overflow-hidden rounded-xl border border-[#E8E8E8]">
          {[
            ["0–3s", "Close-up: dropper releases one drop onto the back of a hand.", "“One drop. That’s the whole routine.”"],
            ["3–9s", "Model applies the serum at a sunlit bathroom sink, mirror in frame.", "“Lightweight, fragrance-free, dermatologist-tested.”"],
            ["9–15s", "Bottle on marble with the LUMEA logo, soft morning light.", "“LUMEA Serum. Skin that looks like you.”"],
          ].map((r, i) => (
            <div key={i} className="grid grid-cols-[64px_1fr_1fr] gap-3 border-t border-[#E8E8E8] px-3 py-2.5 text-[13px] leading-[19px] first:border-t-0">
              <span className="font-semibold text-[#6F6C6C] tabular-nums">{r[0]}</span>
              <span>{r[1]}</span>
              <span className="text-[#6F6C6C]">{r[2]}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Media src={MEDIA.serum1} ratio="1/1" className="w-14" />
          <Media src={MEDIA.serum2} ratio="1/1" className="w-14" />
          <span className="text-[12px] text-[#6F6C6C]">Product shots from project files</span>
        </div>
      </AgentMsg>
    </AgentShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "chat") return <ProjectChat />;
  return (
    <div className="relative size-full">
      <ProjectPage viewer={state === "viewer"} onShare={() => setState("share")} onNewChat={() => setState("chat")} />
      {state === "share" ? <ShareDialog onClose={() => setState("default")} /> : null}
    </div>
  );
}
