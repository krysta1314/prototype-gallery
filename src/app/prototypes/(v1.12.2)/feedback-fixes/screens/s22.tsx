"use client";

/* #22 会话管理(照 Claude 侧栏):标题按内容总结、侧栏按 Tag 分组(可折叠，折叠后当前会话仍显示)、
   侧栏筛选菜单 Group by / Sort by / New tag / Reset / View all。
   Tag 直接复用 Canvas 项目已有的 Project Tag(同一套、团队共享、Tags / Manage tags 弹窗一样)。
   Brand Kit 已拆到 #54,本页不做。 */

import { Check, ChevronDown, ChevronLeft, ChevronRight, Copy, ListFilter, MessageSquarePlus, MoreHorizontal, PanelLeft, Pencil, Pin, PinOff, Plus, Search, Settings2, SlidersHorizontal, Tag as TagIcon, Trash2, X } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Input, MEDIA, Media, SHADOW_FLOAT, UserMsg } from "../kit";
import { AgentComposer, ScrollEnd } from "./_agent";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：侧栏按 Tag 分组" },
    { id: "collapsed", label: "折叠 Tag 分组：当前会话仍留在组下" },
    { id: "filter", label: "点组名旁的筛选图标：Group by / Sort by / New tag…" },
    { id: "sort", label: "Sort by 子菜单：Last updated / Date created / Name + 升降序" },
    { id: "menu", label: "点会话的 ⋯(或右键):Pin to top / Rename / Tags / Copy / Delete" },
    { id: "tags", label: "会话菜单里的 Tags:打 Tag 弹窗" },
    { id: "manage", label: "Manage tags:团队共享的 Tag 管理" },
  ],
  feature: [
    "标题照 Claude 的做法：发出第一条消息后，按这次要做的事总结成几个词(「Serum UGC with closer bottle shot」),不截第一句话;内容相近的会话，标题直接写出区别，不再出现重复标题和「New Session」。新建后先显示灰色「New chat」,几秒后换成总结的标题(点 Tag 组的 + 可以看到)。",
    "会话分组直接用 Canvas 项目已有的 Project Tag:同一套 Tag、团队共享，Tags 弹窗(搜索或新建、勾选、最多 5 个)和 Manage tags 都和项目里一样，不另做「客户」。",
    "侧栏按 Tag 分组，照 Claude 按项目分组的样子：组名一行，点组名折叠 / 展开;悬停组名出现筛选图标和 +;每组默认显示 5 条，多了出「Show more」,点开显示全部、再点「Show less」收起。",
    "折叠的分组里如果有当前会话，这条会话仍留在组名下面，一眼看到自己在哪个 Tag 里。",
    "最上面是 Pinned(置顶的会话,没有置顶时整块不显示),最下面是 Untagged(没打 Tag 的会话)。",
    "点 Tag 组的 + :在这个组最上面新建一条会话，自动打上这个 Tag;从 New Chat 新建的先放 Untagged。",
    "筛选菜单(照 Claude):Group by → Tag / Date / None(Date 按 Today / Yesterday / Previous 7 days 分组，None 不分组平铺);Sort by → Last updated / Date created / Name,下面再选 Descending / Ascending;New tag 在侧栏加一个新 Tag 组并直接改名(重名自动加序号「New tag 2」);Reset to defaults 恢复 Tag + Last updated + 降序(没改过时置灰);View all 展开所有组、显示全部会话。选项都存在浏览器里，下次打开保持。",
    "会话悬停出现 ⋯(当前会话常显),点 ⋯ 或右键打开菜单，和项目卡片一致:Pin to top(已置顶时变 Unpin)/ Rename(行内直接改，回车保存、Esc 取消)/ Tags / Copy(复制出「Copy of …」)/ Delete,Delete 在最下方、红色。",
    "Tag 组悬停的 ⋯ 或右键:Rename tag / Manage tags(在这个 Tag 下新建会话用组名旁的 +)。",
    "Tags 弹窗里每个 Tag 右边的数字、Manage tags 里的「3 projects · 6 chats」,项目和会话一起算。",
  ],
  edge: [
    "一个会话打了多个 Tag:在每个 Tag 组下都出现。",
    "已有 5 个 Tag 时其他选项置灰，输入框右侧计数变红(5/5)。",
    "在 Manage tags 改名 / 删除 Tag 会同时影响项目和会话;删除 Tag 不删会话，只把会话移到 Untagged。",
    "Group by None 时不显示 Tag 组名，会话行右侧用小灰字标出 Tag。",
    "标题还没生成好就切走：先显示「New chat」,生成好后侧栏自动更新，不用刷新;用户手动改过的标题不再自动覆盖。",
    "删除会话后顶部出 toast「Chat deleted」+ Undo,5 秒内可撤销。",
    "搜索会话时同时匹配 Tag 名和会话标题;搜不到时显示「No chats match」+ 清空按钮。",
  ],
  refs: [
    {
      name: "Claude",
      how: "侧栏按项目分组：组名一行、可折叠，悬停出现筛选和 +;筛选菜单有 Group by / Sort by(Last updated / Date created / Name + 升降序)/ New section / Reset to defaults / View all;折叠后当前会话仍显示在组下;会话标题按内容自动总结成几个词。我们照这个做。",
      url: "https://support.anthropic.com/en/articles/9517075-what-are-projects",
      shot: "22-claude.png",
    },
    {
      name: "ChatGPT",
      how: "Projects 在侧栏里把相关对话归到一起，对话的 ⋯ 菜单里可以移到项目。我们用自家已有的 Project Tag 做同样的事。",
      url: "https://help.openai.com/en/articles/10169521-using-chatgpt-projects",
      shot: "22-chatgpt.png",
    },
  ],
};

/* ---------- 数据 ---------- */

type Chat = { id: string; title: string; tag: string | null; updated: number; created: number; pending?: boolean };
// updated / created:距现在多少分钟
const SEED: Chat[] = [
  { id: "c1", title: "Serum UGC with closer bottle shot", tag: "LUMEA Skincare", updated: 2, created: 40 },
  { id: "c2", title: "Serum launch UGC for TikTok", tag: "LUMEA Skincare", updated: 50, created: 1500 },
  { id: "c3", title: "Holiday gift set posters", tag: "LUMEA Skincare", updated: 1700, created: 6000 },
  { id: "c4", title: "Serum before/after carousel", tag: "LUMEA Skincare", updated: 3000, created: 3200 },
  { id: "c5", title: "Night cream 6s bumper", tag: "LUMEA Skincare", updated: 5000, created: 5100 },
  { id: "c6", title: "Spring sale banner set", tag: "LUMEA Skincare", updated: 8000, created: 9000 },
  { id: "c7", title: "Cold brew 15s TikTok", tag: "Northwind Coffee", updated: 120, created: 2900 },
  { id: "c8", title: "Store opening poster", tag: "Northwind Coffee", updated: 4200, created: 4300 },
  { id: "c9", title: "Mother's Day bouquet ad", tag: "Flowerscape", updated: 2500, created: 2600 },
  { id: "c10", title: "Pink perfume beach sunset", tag: null, updated: 1600, created: 1650 },
  { id: "c11", title: "Annual dinner recap video", tag: null, updated: 7000, created: 7200 },
];
const ACTIVE_ID = "c1";
// 演示自动起名：每次新建换一个标题，不重复
const NEW_TITLES = ["Spring serum teaser ideas", "Gift box unboxing reel", "Night cream ASMR clip", "Toner 3-step routine post", "Serum price drop banner"];
const ACTIVE = SEED[0].title;
const TAG_NAMES = ["LUMEA Skincare", "Northwind Coffee", "Flowerscape"];
const PROJECTS: Record<string, number> = { "LUMEA Skincare": 3, "Northwind Coffee": 1, "Flowerscape": 2 };
const TAGS = TAG_NAMES.map((name) => ({ name, projects: PROJECTS[name], chats: SEED.filter((c) => c.tag === name) }));
const ALL_TAGS = [...TAGS.map((t) => ({ name: t.name, n: t.projects + t.chats.length, projects: t.projects, chats: t.chats.length })), { name: "dev", n: 0, projects: 0, chats: 0 }];

type GroupBy = "tag" | "date" | "none";
type SortBy = "updated" | "created" | "name";
type View = { group: GroupBy; sort: SortBy; dir: "desc" | "asc"; show: 5 | 10 | 0 };
const DEFAULT_VIEW: View = { group: "tag", sort: "updated", dir: "desc", show: 5 };
const LABEL = { tag: "Tag", date: "Date", none: "None", updated: "Last updated", created: "Date created", name: "Name" } as const;

function sortChats(list: Chat[], v: View) {
  const out = [...list].sort((a, b) => {
    if (v.sort === "name") return a.title.localeCompare(b.title);
    const k = v.sort === "updated" ? "updated" : "created";
    return a[k] - b[k]; // 分钟数小 = 更新
  });
  // 默认(降序)= 最新在上;name 的默认是 A→Z
  if (v.sort === "name" ? v.dir === "desc" : v.dir === "asc") out.reverse();
  return out;
}
const dayOf = (m: number) => (m < 24 * 60 ? "Today" : m < 48 * 60 ? "Yesterday" : "Previous 7 days");

/* ---------- 菜单零件(暗色描边与原 Menu 一致，支持子菜单) ---------- */

function Pop({ children, style, className = "" }: { children: ReactNode; style?: React.CSSProperties; className?: string }) {
  return (
    <div onClick={(e) => e.stopPropagation()} className={`absolute z-50 rounded-xl border border-[#E8E8E8] bg-white p-1.5 ${SHADOW_FLOAT} ${className}`} style={style}>
      {children}
    </div>
  );
}
function Item({ icon, children, right, onClick, onHover, danger, disabled, active, checked }: { icon?: ReactNode; children: ReactNode; right?: ReactNode; onClick?: () => void; onHover?: () => void; danger?: boolean; disabled?: boolean; active?: boolean; checked?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={onHover}
      onClick={onClick}
      className={`flex h-8 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-[13px] font-medium ${disabled ? "cursor-default text-[#C9C9C9]" : danger ? "text-[#EB502D] hover:bg-[#FFF1EC]" : `text-[#250B03] ${active ? "bg-[#F5F5F5]" : "hover:bg-[#F5F5F5]"}`}`}
    >
      {icon ? <span className={danger ? "text-[#EB502D]" : disabled ? "text-[#C9C9C9]" : "text-[#6F6C6C]"}>{icon}</span> : null}
      <span className="flex-1 whitespace-nowrap">{children}</span>
      {right ? <span className="flex items-center gap-1 text-[12px] font-normal whitespace-nowrap text-[#9E9E9E]">{right}</span> : null}
      {checked ? <Check size={14} className="text-[#FF5E1A]" /> : null}
    </button>
  );
}
const Sep = () => <div className="my-1 h-px bg-[#E8E8E8]" />;

/* ---------- 侧栏 ---------- */

/** 别的需求的 Agent 画面复用这个分组侧栏(#22 改后的样子),activeName 换掉当前会话的标题 */
export function GroupedHistory({ activeName }: { activeName?: string }) {
  return <Sidebar state="default" setState={() => {}} activeTitle={() => {}} activeName={activeName} />;
}

function Sidebar({ state, setState, activeTitle, activeName }: ScreenProps & { activeTitle: (t: string) => void; activeName?: string }) {
  const [chats, setChats] = useState<Chat[]>(() => (activeName ? SEED.map((c) => (c.id === ACTIVE_ID ? { ...c, title: activeName } : c)) : SEED));
  const [tags, setTags] = useState<string[]>(TAG_NAMES);
  const [pinned, setPinned] = useState<string[]>(["c7"]);
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const [collapsed, setCollapsed] = useState<string[]>(["Flowerscape"]);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [filter, setFilter] = useState<null | { top: number; sub: null | "group" | "sort"; from?: string }>(null);
  const [rowMenu, setRowMenu] = useState<null | { id: string; top: number }>(null);
  const [tagMenu, setTagMenu] = useState<null | { tag: string; top: number }>(null);
  const [editing, setEditing] = useState<null | { kind: "chat" | "tag"; id: string; value: string }>(null);
  const [toast, setToast] = useState<null | { chat: Chat; idx: number }>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const newCount = useRef(0);
  const headRef = useRef<HTMLDivElement>(null);

  // 演示状态 → 侧栏初始样子
  useEffect(() => {
    setFilter(null);
    setRowMenu(null);
    setTagMenu(null);
    setCollapsed(state === "collapsed" ? ["LUMEA Skincare", "Flowerscape"] : ["Flowerscape"]);
    if (state === "filter" || state === "sort") setFilter({ top: headRef.current?.offsetTop ?? 0, sub: state === "sort" ? "sort" : null, from: TAG_NAMES[0] });
    if (state === "menu") {
      const el = listRef.current?.querySelector<HTMLElement>(`[data-chat="${ACTIVE_ID}"]`);
      setRowMenu({ id: ACTIVE_ID, top: el?.offsetTop ?? 0 });
    }
  }, [state]);

  const closeAll = () => {
    setFilter(null);
    setRowMenu(null);
    setTagMenu(null);
  };
  const topOf = (e: React.MouseEvent) => {
    let el = e.currentTarget as HTMLElement;
    while (el && !el.dataset.row) el = el.parentElement as HTMLElement;
    return el?.offsetTop ?? 0;
  };
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const isDefault = view.group === DEFAULT_VIEW.group && view.sort === DEFAULT_VIEW.sort && view.dir === DEFAULT_VIEW.dir && view.show === DEFAULT_VIEW.show && expanded.length === 0;

  const newChatIn = (tag: string) => {
    const id = `n${Date.now()}`;
    setChats((c) => [{ id, title: "New chat", tag, updated: 0, created: 0, pending: true }, ...c]);
    setCollapsed((c) => c.filter((x) => x !== tag));
    closeAll();
    const title = NEW_TITLES[newCount.current++ % NEW_TITLES.length];
    setTimeout(() => setChats((c) => c.map((x) => (x.id === id ? { ...x, title, pending: false } : x))), 1800);
  };
  const newTag = () => {
    let name = "New tag";
    for (let i = 2; tags.includes(name); i++) name = `New tag ${i}`;
    setTags((t) => [...t, name]);
    setEditing({ kind: "tag", id: name, value: name });
    closeAll();
  };
  const commitEdit = () => {
    if (!editing) return;
    const v = editing.value.trim();
    if (v) {
      if (editing.kind === "chat") {
        setChats((c) => c.map((x) => (x.id === editing.id ? { ...x, title: v } : x)));
        if (editing.id === ACTIVE_ID) activeTitle(v);
      } else {
        setTags((t) => t.map((x) => (x === editing.id ? v : x)));
        setChats((c) => c.map((x) => (x.tag === editing.id ? { ...x, tag: v } : x)));
      }
    }
    setEditing(null);
  };

  /* 行 */
  const ChatRow = ({ c, indent, showTag }: { c: Chat; indent: boolean; showTag?: boolean }) => {
    const active = c.id === ACTIVE_ID;
    const open = rowMenu?.id === c.id;
    if (editing?.kind === "chat" && editing.id === c.id)
      return (
        <div data-row="1" className={`py-0.5 pr-1 ${indent ? "pl-[22px]" : "pl-1"}`}>
          <input
            autoFocus
            value={editing.value}
            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            onKeyDown={(e) => (e.key === "Enter" ? commitEdit() : e.key === "Escape" ? setEditing(null) : null)}
            onBlur={commitEdit}
            className="h-8 w-full rounded-md border border-[#FF5E1A] bg-white px-2 text-[13px] ring-[3px] ring-[#FF5E1A]/12 outline-none"
          />
        </div>
      );
    return (
      <div
        data-row="1"
        data-chat={c.id}
        onContextMenu={(e) => {
          e.preventDefault();
          setFilter(null);
          setTagMenu(null);
          setRowMenu({ id: c.id, top: topOf(e) });
        }}
        className={`group/row flex h-8 items-center rounded-md pr-1 ${indent ? "pl-[26px]" : "pl-2.5"} text-[13px] ${active ? "bg-[#EDEDED] font-semibold text-[#250B03]" : open ? "bg-[#F0F0F0] text-[#250B03]" : "text-[#250B03]/85 hover:bg-[#F0F0F0]"}`}
      >
        <span className={`truncate ${c.pending ? "text-[#9E9E9E] italic" : ""}`}>{c.title}</span>
        {showTag && c.tag ? <span className="ml-1.5 shrink-0 text-[11px] font-normal text-[#9E9E9E]">{c.tag}</span> : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFilter(null);
            setTagMenu(null);
            setRowMenu(open ? null : { id: c.id, top: topOf(e) });
          }}
          className={`ml-auto flex size-6 shrink-0 items-center justify-center rounded text-[#6F6C6C] hover:bg-[#E2E2E2] ${active || open ? "" : "opacity-0 group-hover/row:opacity-100"}`}
        >
          <MoreHorizontal size={14} />
        </button>
      </div>
    );
  };

  const GroupHead = ({ name, isTag, open, count }: { name: string; isTag?: boolean; open: boolean; count?: number }) => {
    if (editing?.kind === "tag" && editing.id === name)
      return (
        <div data-row="1" className="flex items-center gap-1.5 px-1.5 py-0.5">
          <TagIcon size={12} className="shrink-0 text-[#9E9E9E]" />
          <input
            autoFocus
            onFocus={(e) => e.target.select()}
            value={editing.value}
            onChange={(e) => setEditing({ ...editing, value: e.target.value })}
            onKeyDown={(e) => (e.key === "Enter" ? commitEdit() : e.key === "Escape" ? setEditing(null) : null)}
            onBlur={commitEdit}
            className="h-7 w-full rounded-md border border-[#FF5E1A] bg-white px-2 text-[12px] font-semibold ring-[3px] ring-[#FF5E1A]/12 outline-none"
          />
        </div>
      );
    const hot = filter?.from === name || tagMenu?.tag === name;
    return (
      <div
        data-row="1"
        onContextMenu={(e) => {
          if (!isTag) return;
          e.preventDefault();
          setFilter(null);
          setRowMenu(null);
          setTagMenu({ tag: name, top: topOf(e) });
        }}
        className={`group/head flex h-8 items-center gap-1.5 rounded-md px-1.5 text-[12px] font-semibold hover:bg-[#F0F0F0] ${tagMenu?.tag === name ? "bg-[#F0F0F0]" : ""}`}
      >
        <button type="button" onClick={() => setCollapsed((c) => toggle(c, name))} className="flex min-w-0 items-center gap-1.5">
          {isTag ? <TagIcon size={12} className="shrink-0 text-[#9E9E9E]" /> : null}
          <span className="truncate text-[#250B03]">{name}</span>
          {count === 0 ? <span className="text-[11px] font-normal text-[#9E9E9E]">0</span> : null}
          {open ? <ChevronDown size={13} className="shrink-0 text-[#9E9E9E]" /> : <ChevronRight size={13} className="shrink-0 text-[#9E9E9E]" />}
        </button>
        <span className={`ml-auto items-center gap-0.5 text-[#6F6C6C] ${hot ? "flex" : "hidden group-hover/head:flex"}`}>
          {isTag ? (
            <button
              type="button"
              title="Tag options"
              onClick={(e) => {
                e.stopPropagation();
                setFilter(null);
                setRowMenu(null);
                setTagMenu(tagMenu?.tag === name ? null : { tag: name, top: topOf(e) });
              }}
              className="flex size-6 items-center justify-center rounded hover:bg-[#E2E2E2]"
            >
              <MoreHorizontal size={14} />
            </button>
          ) : null}
          <button
            type="button"
            title="Filter and sort"
            onClick={(e) => {
              e.stopPropagation();
              setRowMenu(null);
              setTagMenu(null);
              setFilter(filter ? null : { top: topOf(e), sub: null, from: name });
            }}
            className={`flex size-6 items-center justify-center rounded hover:bg-[#E2E2E2] ${filter?.from === name ? "bg-[#E2E2E2]" : ""}`}
          >
            <ListFilter size={13} />
          </button>
          {isTag ? (
            <button type="button" title="New chat with this tag" onClick={() => newChatIn(name)} className="flex size-6 items-center justify-center rounded hover:bg-[#E2E2E2]">
              <Plus size={14} />
            </button>
          ) : null}
        </span>
      </div>
    );
  };

  /* 分组 */
  const limit = (key: string, list: Chat[]) => {
    const n = view.show === 0 || expanded.includes(key) ? list.length : view.show;
    return { shown: list.slice(0, n), more: list.length > view.show && view.show !== 0 };
  };
  const unpinned = chats.filter((c) => !pinned.includes(c.id));
  const sections: { key: string; name: string; isTag?: boolean; list: Chat[] }[] =
    view.group === "tag"
      ? [...tags.map((t) => ({ key: t, name: t, isTag: true, list: sortChats(unpinned.filter((c) => c.tag === t), view) })), { key: "Untagged", name: "Untagged", list: sortChats(unpinned.filter((c) => !c.tag), view) }]
      : view.group === "date"
        ? ["Today", "Yesterday", "Previous 7 days"].map((d) => ({ key: d, name: d, list: sortChats(unpinned.filter((c) => dayOf(c.updated) === d), view) })).filter((s) => s.list.length)
        : [{ key: "all", name: "Chats", list: sortChats(unpinned, view) }];
  const pinnedChats = chats.filter((c) => pinned.includes(c.id));
  const menuChat = rowMenu ? chats.find((c) => c.id === rowMenu.id) : null;
  const sub = filter?.sub;
  const subTop = sub === "group" ? 6 : 38;

  return (
    <aside className="relative z-20 flex w-[248px] shrink-0 flex-col border-r border-[#E8E8E8] bg-[#FAFAFA]" onClick={closeAll}>
      <div className="flex h-12 items-center px-4 text-[13px] font-semibold">
        History
        <PanelLeft size={15} className="ml-auto text-[#9E9E9E]" />
      </div>
      <div className="px-3">
        <Btn kind="secondary" size="md" icon={<MessageSquarePlus size={15} />} className="w-full justify-start">
          New Chat
        </Btn>
        <Input placeholder="Search chats or tags..." icon={<Search size={14} />} className="mt-2 h-9" />
      </div>
      <div ref={listRef} className="relative mt-3 min-h-0 flex-1 px-2">
        {pinnedChats.length ? (
          <div className="mb-2">
            <div className="flex h-7 items-center gap-1 px-1.5 text-[11px] font-semibold text-[#9E9E9E]">
              <Pin size={11} />
              Pinned
            </div>
            {pinnedChats.map((c) => (
              <Fragment key={c.id}>{ChatRow({ c, indent: false })}</Fragment>
            ))}
          </div>
        ) : null}
        {sections.map((s, i) => {
          const isCollapsed = collapsed.includes(s.key);
          const { shown, more } = limit(s.key, s.list);
          const visible = isCollapsed ? s.list.filter((c) => c.id === ACTIVE_ID) : shown;
          const flat = view.group === "none";
          return (
            <div key={s.key} className="mb-1.5">
              {flat ? (
                <div ref={i === 0 ? headRef : undefined} data-row="1">
                  {GroupHead({ name: "All chats", open: !isCollapsed })}
                </div>
              ) : (
                <div ref={i === 0 ? headRef : undefined} data-row="1">
                  {GroupHead({ name: s.name, isTag: s.isTag, open: !isCollapsed, count: s.list.length })}
                </div>
              )}
              {visible.map((c) => (
                <Fragment key={c.id}>{ChatRow({ c, indent: !flat, showTag: flat })}</Fragment>
              ))}
              {!isCollapsed && more ? (
                <button type="button" onClick={() => setExpanded((x) => toggle(x, s.key))} className={`h-7 text-[12px] font-medium text-[#9E9E9E] hover:text-[#6F6C6C] ${flat ? "pl-2.5" : "pl-[26px]"}`}>
                  {expanded.includes(s.key) ? "Show less" : "Show more"}
                </button>
              ) : null}
            </div>
          );
        })}

        {/* 筛选菜单 */}
        {filter ? (
          <Pop style={{ left: 150, top: filter.top + 30 }} className="w-[226px]">
            <Item onHover={() => setFilter({ ...filter, sub: "group" })} active={sub === "group"} right={<>{LABEL[view.group]}<ChevronRight size={13} /></>}>
              Group by
            </Item>
            <Item onHover={() => setFilter({ ...filter, sub: "sort" })} active={sub === "sort"} right={<>{LABEL[view.sort]}<ChevronRight size={13} /></>}>
              Sort by
            </Item>
            <Sep />
            <Item onHover={() => setFilter({ ...filter, sub: null })} icon={<Plus size={14} />} onClick={newTag}>
              New tag
            </Item>
            <Sep />
            <Item
              onHover={() => setFilter({ ...filter, sub: null })}
              disabled={isDefault}
              onClick={() => {
                setView(DEFAULT_VIEW);
                setExpanded([]);
                closeAll();
              }}
            >
              Reset to defaults
            </Item>
            <Item
              onHover={() => setFilter({ ...filter, sub: null })}
              onClick={() => {
                setView({ ...view, show: 0 });
                setCollapsed([]);
                closeAll();
              }}
            >
              View all
            </Item>
            {sub ? (
              <Pop style={{ left: 222, top: subTop }} className="w-[186px]">
                {sub === "group"
                  ? (["tag", "date", "none"] as const).map((g) => (
                      <Item key={g} checked={view.group === g} onClick={() => setView({ ...view, group: g })}>
                        {LABEL[g]}
                      </Item>
                    ))
                  : null}
                {sub === "sort" ? (
                  <>
                    {(["updated", "created", "name"] as const).map((k) => (
                      <Item key={k} checked={view.sort === k} onClick={() => setView({ ...view, sort: k })}>
                        {LABEL[k]}
                      </Item>
                    ))}
                    <Sep />
                    {(["desc", "asc"] as const).map((d) => (
                      <Item key={d} checked={view.dir === d} onClick={() => setView({ ...view, dir: d })}>
                        {d === "desc" ? "Descending" : "Ascending"}
                      </Item>
                    ))}
                  </>
                ) : null}
              </Pop>
            ) : null}
          </Pop>
        ) : null}

        {/* 会话菜单 */}
        {rowMenu && menuChat ? (
          <Pop style={{ left: 200, top: rowMenu.top + 4 }} className="w-[200px]">
            <Item
              icon={pinned.includes(menuChat.id) ? <PinOff size={14} /> : <Pin size={14} />}
              onClick={() => {
                setPinned((p) => toggle(p, menuChat.id));
                closeAll();
              }}
            >
              {pinned.includes(menuChat.id) ? "Unpin" : "Pin to top"}
            </Item>
            <Item
              icon={<Pencil size={14} />}
              onClick={() => {
                setEditing({ kind: "chat", id: menuChat.id, value: menuChat.title });
                closeAll();
              }}
            >
              Rename
            </Item>
            <Item
              icon={<TagIcon size={14} />}
              onClick={() => {
                closeAll();
                setState("tags");
              }}
            >
              Tags
            </Item>
            <Item
              icon={<Copy size={14} />}
              onClick={() => {
                setChats((c) => {
                  const i = c.findIndex((x) => x.id === menuChat.id);
                  const copy = { ...menuChat, id: `cp${Date.now()}`, title: `Copy of ${menuChat.title}`, updated: 0, created: 0 };
                  return [...c.slice(0, i + 1), copy, ...c.slice(i + 1)];
                });
                closeAll();
              }}
            >
              Copy
            </Item>
            <Sep />
            <Item
              icon={<Trash2 size={14} />}
              danger
              onClick={() => {
                const idx = chats.findIndex((x) => x.id === menuChat.id);
                setChats((c) => c.filter((x) => x.id !== menuChat.id));
                setToast({ chat: menuChat, idx });
                closeAll();
                setTimeout(() => setToast(null), 5000);
              }}
            >
              Delete
            </Item>
          </Pop>
        ) : null}

        {/* Tag 组菜单 */}
        {tagMenu ? (
          <Pop style={{ left: 170, top: tagMenu.top + 30 }} className="w-[214px]">
            <Item
              icon={<Pencil size={14} />}
              onClick={() => {
                setEditing({ kind: "tag", id: tagMenu.tag, value: tagMenu.tag });
                closeAll();
              }}
            >
              Rename tag
            </Item>
            <Item
              icon={<Settings2 size={14} />}
              onClick={() => {
                closeAll();
                setState("manage");
              }}
            >
              Manage tags
            </Item>
          </Pop>
        ) : null}
      </div>

      {toast ? (
        <div className={`absolute bottom-4 left-3 z-50 flex items-center gap-3 rounded-lg bg-[#250B03] px-3 py-2 text-[13px] text-white ${SHADOW_FLOAT}`}>
          Chat deleted
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setChats((c) => [...c.slice(0, toast.idx), toast.chat, ...c.slice(toast.idx)]);
              setToast(null);
            }}
            className="font-semibold text-[#FFB38F]"
          >
            Undo
          </button>
        </div>
      ) : null}
    </aside>
  );
}

function Box({ on }: { on: boolean }) {
  return (
    <span className={`flex size-4 shrink-0 items-center justify-center rounded border ${on ? "border-[#FF5E1A] bg-[#FF5E1A]" : "border-[#C9C9C9] bg-white"}`}>
      {on ? <Check size={11} strokeWidth={3} className="text-white" /> : null}
    </span>
  );
}

function Dialog({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
      <div className={`w-[420px] rounded-2xl bg-white ${SHADOW_FLOAT}`}>{children}</div>
    </div>
  );
}

/** 和 Canvas 项目卡片 ⋯ → Tags 同一个弹窗 */
function TagsDialog({ setState }: { setState: (s: string) => void }) {
  return (
    <Dialog>
      <div className="flex items-start px-5 pt-5">
        <div className="flex-1">
          <div className="text-[18px] font-bold">Tags</div>
          <div className="mt-0.5 text-[13px] text-[#6F6C6C]">
            For <b className="text-[#250B03]">{ACTIVE}</b>
          </div>
        </div>
        <button type="button" onClick={() => setState("default")} className="text-[#9E9E9E]">
          <X size={18} />
        </button>
      </div>
      <div className="px-5 pt-4">
        <div className="flex h-10 items-center rounded-lg border border-[#FF5E1A] px-3 text-[13px] ring-[3px] ring-[#FF5E1A]/12">
          <span className="flex-1 text-[#9E9E9E]">Search or create a tag...</span>
          <span className="text-[12px] text-[#9E9E9E] tabular-nums">1/5</span>
        </div>
      </div>
      <div className="px-5 pt-2 pb-3">
        {ALL_TAGS.map((t, i) => (
          <div key={t.name} className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] ${i === 0 ? "bg-[#F5F5F5] font-semibold" : ""}`}>
            <Box on={i === 0} />
            <span className="flex-1 truncate">{t.name}</span>
            <span className="text-[12px] text-[#9E9E9E] tabular-nums">{t.n}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center border-t border-[#E8E8E8] px-5 py-3">
        <button type="button" onClick={() => setState("manage")} className="flex items-center gap-1.5 text-[13px] font-medium text-[#6F6C6C]">
          <SlidersHorizontal size={14} />
          Manage tags
        </button>
        <div className="ml-auto flex gap-2">
          <Btn kind="secondary" size="md" onClick={() => setState("default")}>
            Cancel
          </Btn>
          <Btn kind="dark" size="md" disabled onClick={() => setState("default")}>
            Save
          </Btn>
        </div>
      </div>
    </Dialog>
  );
}

function ManageTags({ setState }: { setState: (s: string) => void }) {
  return (
    <Dialog>
      <div className="px-5 pt-5">
        <button type="button" onClick={() => setState("tags")} className="flex items-center gap-2 text-[18px] font-bold">
          <ChevronLeft size={18} className="text-[#6F6C6C]" />
          Manage tags
        </button>
        <div className="mt-1 text-[13px] text-[#6F6C6C]">Shared by everyone on the team. Renaming or deleting a tag changes it on every project and chat.</div>
        <div className="mt-4 flex h-10 items-center gap-2 rounded-lg border border-[#E8E8E8] px-3 text-[13px] text-[#9E9E9E]">
          <Search size={14} />
          Search or create a tag...
        </div>
      </div>
      <div className="px-5 pt-2 pb-3">
        {ALL_TAGS.map((t) => (
          <div key={t.name} className="flex items-center gap-3 rounded-md px-1 py-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-[#F5F5F5] text-[#6F6C6C]">
              <TagIcon size={14} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-semibold">{t.name}</div>
              <div className="text-[12px] text-[#9E9E9E]">{t.n ? `${t.projects} projects · ${t.chats} chats` : "Not on any project or chat you can see"}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center border-t border-[#E8E8E8] px-5 py-3 text-[13px] text-[#6F6C6C]">
        {ALL_TAGS.length}/100 tags
        <Btn kind="dark" size="md" className="ml-auto" onClick={() => setState("default")}>
          Done
        </Btn>
      </div>
    </Dialog>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  return (
    <AgentShell sidebar={<Sidebar state={state} setState={setState} activeTitle={() => {}} />} composer={<AgentComposer />} headerBorder={false}>
      {state === "tags" ? <TagsDialog setState={setState} /> : null}
      {state === "manage" ? <ManageTags setState={setState} /> : null}
      <UserMsg attachments={[MEDIA.puffer]}>Same UGC idea as the TikTok one, but make the host hold the bottle closer to camera and keep it 15s.</UserMsg>
      <AgentMsg>
        Got it — I&apos;ll reuse the TikTok script with a tighter product shot. Keeping Mia as the host.
        <div className="mt-3 flex gap-2">
          <Media src={MEDIA.ugc1} video ratio="9/16" className="w-[120px]" />
          <Media src={MEDIA.ugc2} video ratio="9/16" className="w-[120px]" />
        </div>
      </AgentMsg>
      <ScrollEnd dep={state} />
    </AgentShell>
  );
}
