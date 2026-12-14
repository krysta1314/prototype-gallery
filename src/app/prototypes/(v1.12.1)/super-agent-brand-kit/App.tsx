"use client";

/* v1.12.1 Super Agent · Brand Kit 完整原型：一个可以从头点到尾的产品，不分屏、不带评审菜单。
   - 侧栏 Brand Kit → Brand Kits 管理页：切 Kit、切分区、Edit / 保存、Lock to client(确认弹窗)、Duplicate、Use in Agent;
     New Brand Kit → 三个入口：From website(输入 → 读取 → 审阅 → 保存)、From a video(上传 → 读取 → 加进 Kit / 存新 Kit)、Start blank。
   - 侧栏 Marketing Agent → Agent 页：输入框 Brand Kit 胶囊切换 Kit(会话中途切换插分隔线)、Manage Brand Kits 回管理页;
     三条示例 prompt:正常出计划 → Generate → 结果 + Brand check;和 Kit 冲突 / 锁定时拒绝(#62);没 Kit 要 Logo 时先追问(#20)。
   - 管理页锁定 LUMEA 后，Agent 里 LUMEA 项目的胶囊带锁、不能切换。
   - 个人 / 团队空间(2026-12-14):顶栏账号菜单切工作区,Kit 列表、Agent 里能选的 Kit 跟着变(Ryan 稿:Kit 跟工作区走);
     个人空间的 Kit 只有自己能用，不能分享到团队;团队 Admin 有 Permissions(Brand Kits 一档可调);
     页顶「演示」切换 Admin / Member 看成员视角。
   各屏的状态细节和说明仍在 ?review=1 的评审版里。 */

import { useEffect, useRef, useState } from "react";
import { Lock, Palette, ShieldCheck } from "lucide-react";
import { AgentMsg, Btn, Modal, Toast, UserMsg } from "../../(v1.12.2)/feedback-fixes/kit";
import { AgentFrame, BkComposer, BrandPage, KIT_BY_ID, KitChip, KitList, personalSections, type RowMenuItem, ProjectCrumb, ShellCtx, teamSections, type Kit } from "./ui";
import { BrandPermissionsModal, DEFAULT_BRAND_LEVELS, type BrandLevels } from "./screens/space";
import { PERSONAL_ID, setWorkspace, useWorkspace } from "../../(v1.12)/ai-tools/app/components/workspace";
import { CURRENT_USER_ID, MEMBERS_BY_TEAM, type Role } from "../../(v1.6)/team-workspace/_shared/data";
import { BrandKitPricingModal, LockConfirmModal } from "./screens/manage";
import { ContactSalesModal } from "../../(v1.6)/pricing/_src/components/sections/ContactSalesModal";
import { DemoPanel, type DemoGroup } from "./DemoPanel";


import { VideoKitModal } from "./screens/create";
import { BrandProductsStep, BrandProfile, BrandSetup, BrandsEmpty, brandMeta, MENU_ICONS, MenuSwitch, MoreMenu, VersionList, type MenuItem } from "./screens/brands";
import { ShareKitModal, type KitShare } from "./screens/share";
import { AskThread, BrandResult, KitPicker, RefuseThread, UsingPlan } from "./screens/agent";

type Page = "brand" | "agent";

type Item =
  | { id: number; t: "user"; text: string }
  | { id: number; t: "plan"; kit: Kit; generated: boolean }
  | { id: number; t: "result"; kit: Kit }
  | { id: number; t: "ask"; state: string }
  | { id: number; t: "refuse"; locked: boolean; answered: boolean }
  | { id: number; t: "agent"; text: string }
  | { id: number; t: "divider"; text: string };

type ItemInput = Item extends infer I ? (I extends Item ? Omit<I, "id"> : never) : never;

const P_REEL = "Make a 15s holiday reel for Glow Serum. Cozy, gift-giving mood.";
const P_NEON = "Make the captions neon green so they pop.";
const P_PURPLE = "Make the background purple and use a bolder, rounded font.";

let seq = 0;

const WS_KEY = "buzz-v112-workspace";
const PLAN_NAME: Record<string, string> = { scale: "Scale", team: "Team", enterprise: "Enterprise" };

/** 当前用户在某个团队里的真实角色(和 v1.6 团队原型同一份成员数据) */
function roleIn(wsId: string): Role {
  return MEMBERS_BY_TEAM[wsId]?.find((m) => m.id === CURRENT_USER_ID)?.role ?? "member";
}

export default function BrandKitApp() {
  const [page, setPage] = useState<Page>("brand");
  const [toast, setToast] = useState<{ text: string; tone?: "dark" | "success" } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const notify = (text: string, tone: "dark" | "success" = "dark") => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  /* ---------- 工作区 / 角色 / 权限 ---------- */
  const ws = useWorkspace();
  const personal = ws.personal;
  const enterprise = ws.planId === "enterprise";
  useEffect(() => {
    // 第一次打开(没选过工作区)直接进 Enterprise 团队，这是这次要看的主场景
    try {
      if (!localStorage.getItem(WS_KEY)) setWorkspace("t-atlas");
    } catch {
      /* ignore */
    }
  }, []);
  const [demoRole, setDemoRole] = useState<Record<string, Role>>({});
  const role: Role = personal ? "owner" : (demoRole[ws.id] ?? roleIn(ws.id));
  const isAdmin = role === "owner" || role === "admin";
  const [brandLevels, setBrandLevels] = useState<BrandLevels>(DEFAULT_BRAND_LEVELS);
  const myLevel = role === "owner" ? "manage" : brandLevels[role];
  const canEdit = personal || myLevel === "manage";
  const noAccess = !personal && myLevel === "none";
  const [permsOpen, setPermsOpen] = useState(false);
  const [renamed, setRenamed] = useState<Record<string, string>>({});
  /* 演示：个人空间套餐(Ryan 稿 Free 不可用 / Pro 1 套 / Ultra 3 套)、当前工作区是否还没有 Kit */
  const [personalPlan, setPersonalPlan] = useState<"free" | "pro" | "ultra">("ultra");
  /** 超出 Brand Kit 权益时弹 pricing:locked = Free / Starter 没有 Brand Kit;limit = Pro / Ultra 数量用满 */
  const [pricingReason, setPricingReason] = useState<"locked" | "limit" | null>(null);
  /** Ultra 再往上是 Enterprise:不弹 pricing,直接弹 Contact Sales 表单 */
  const [contactOpen, setContactOpen] = useState(false);
  const [emptyWs, setEmptyWs] = useState<Record<string, boolean>>({});
  const empty = !!emptyWs[ws.id];
  const personalLimit = personalPlan === "pro" ? 1 : 3;
  const mySections = personalSections().map((x) => (x.title === "My Brand Kits" ? { ...x, ids: x.ids.slice(0, personalLimit) } : x));
  const sections = (personal ? mySections : teamSections()).filter(() => !empty);
  /* 照 Assets 页：团队空间里切 My Brand Kits(自己的个人 Kit)/ Team Brand Kits(团队 Kit + 预设) */
  const [scope, setScope] = useState<"mine" | "team">("team");
  /* 团队空间里，个人 Kit 可以分享到团队：分享后出现在 Team Brand Kits(写 Shared by you),原 Kit 仍归自己 */
  /* 分享状态：按 Kit 记加了谁、是否「Anyone at 团队」;后者会出现在 Team Brand Kits */
  const [shares, setShares] = useState<Record<string, KitShare>>({});
  const [shareKitId, setShareKitId] = useState<string | null>(null);
  const teamShared = Object.keys(shares).filter((id) => shares[id].org);
  const teamMembers = (MEMBERS_BY_TEAM[ws.id] ?? []).filter((m) => m.status === "active");
  const sharedLabel = (id: string) => {
    const sh = shares[id];
    if (!sh) return null;
    if (sh.org) return ws.name;
    if (!sh.people.length) return null;
    return sh.people.length === 1 ? (teamMembers.find((m) => m.id === sh.people[0])?.name ?? "1 person") : `${sh.people.length} people`;
  };
  const listSections = !personal && scope === "mine"
    ? [{ title: "My Brand Kits", ids: mySections[0].ids }]
    : sections.map((x, i) => (!personal && i === 0 ? { ...x, ids: [...x.ids, ...teamShared] } : x));
  const visibleIds = listSections.flatMap((x) => x.ids);

  /* ---------- 管理页 ---------- */
  /* 左边 Kit 列表，右边选中品牌的一页名片(字段卡照 Higgsfield);新建走整页 */
  const [sel, setSel] = useState("lumea");
  const [menuOpen, setMenuOpen] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [editField, setEditField] = useState<string | undefined>(undefined);
  const [profileKey, setProfileKey] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockConfirm, setLockConfirm] = useState(false);
  /* 新建：input / failed / reading → review / review-nologo;manual = 手动创建 */
  const [web, setWeb] = useState<string | null>(null);
  const [setupUrl, setSetupUrl] = useState("");
  const [video, setVideo] = useState<string | null>(null);

  useEffect(() => {
    if (web !== "reading") return;
    const t = window.setTimeout(() => setWeb("review"), 2800);
    return () => window.clearTimeout(t);
  }, [web]);
  useEffect(() => {
    if (video !== "reading") return;
    const t = window.setTimeout(() => setVideo("result"), 2600);
    return () => window.clearTimeout(t);
  }, [video]);

  /** 打开一个品牌的名片页 */
  const selectKit = (id: string) => {
    setSel(id);
    setMenuOpen(false);
    setEditField(undefined);
    setProfileKey((n) => n + 1);
  };

  /** 团队空间里自己的个人 Kit:「Share to team」/「Stop sharing with team」(行菜单和顶部菜单共用) */
  const shareItem = (k: Kit) =>
    k.kind === "personal" && k.owner === "me" && !personal ? [{ label: "Share", icon: MENU_ICONS.Users, onClick: () => setShareKitId(k.id) }] : [];

  /** 左侧列表每行的「⋯」:改名 / 复制 / 版本 / 锁定 / 删除 */
  const rowMenu = (k: Kit, startRename: () => void): RowMenuItem[] => {
    const starter = k.kind === "starter";
    const mine = k.kind === "personal" && k.owner === "me";
    const othersKit = k.kind === "personal" && !mine;
    const isLocked = !personal && k.id === "lumea" && locked;
    const readOnly = starter || othersKit || (isLocked && !isAdmin) || !canEdit /* Can view 的成员连自己的个人 Kit 也只能看不能改 */;
    const dup = { label: starter ? "Duplicate to edit" : "Duplicate", icon: MENU_ICONS.Copy, onClick: () => duplicate(k) };
    if (starter) return canEdit || personal ? [dup] : [{ label: "Read-only starter style", icon: MENU_ICONS.Lock, hint: "Ask an Admin to duplicate it" }];
    return [
      ...(!readOnly ? [{ label: "Rename", icon: MENU_ICONS.Rename, onClick: startRename }] : []),
      ...(canEdit || personal ? [dup] : []),
      ...shareItem(k),
      { label: "Version history", icon: MENU_ICONS.History, hint: `v${k.ver ?? 1}`, onClick: () => { selectKit(k.id); setVersionsOpen(true); } },
      ...(k.kind === "team" && k.id === "lumea"
        ? enterprise && isAdmin
          ? ["sep" as const, { label: isLocked ? `Unlock from ${k.client}` : `Lock to ${k.client}`, icon: MENU_ICONS.Lock, hint: "Every project for this client must use it", onClick: () => { selectKit(k.id); if (isLocked) { setLocked(false); notify(`Unlocked · people can pick another Brand Kit for ${k.client}`); } else setLockConfirm(true); } }]
          : []
        : []),
      ...(!readOnly ? ["sep" as const, { label: "Delete", icon: MENU_ICONS.Trash, danger: true, onClick: () => notify("Delete needs a confirm step — not in this prototype") }] : []),
    ];
  };

  /** 个人空间满额(Pro 1 / Ultra 3)时，新建和复制都提示升级 */
  const openLimitPricing = () => (personalPlan === "ultra" ? setContactOpen(true) : setPricingReason("limit"));
  const duplicate = (k: Kit) => (personal && myCount >= personalLimit ? openLimitPricing() : notify(`Duplicated as “${k.name} copy”`, "success"));
  const openNew = () => {
    if (personal && myCount >= personalLimit) return openLimitPricing();
    setSetupUrl("");
    setWeb("input");
  };
  const savedNew = () => {
    setWeb(null);
    setEmptyWs((m) => ({ ...m, [ws.id]: false }));
    selectKit(personal ? "fern" : "lumea");
    notify(personal ? "Brand Kit saved to your personal space" : "Brand Kit saved · LUMEA Skincare", "success");
  };

  const firstId = visibleIds[0] ?? "lumea";
  const curSel = visibleIds.includes(sel) ? sel : firstId;

  /* ---------- Agent ---------- */
  const [kitId, setKitId] = useState<string | null>("lumea");
  const [picker, setPicker] = useState(false);
  const [draft, setDraft] = useState("");
  const [thread, setThread] = useState<Item[]>([]);
  const scrollEnd = useRef<HTMLDivElement>(null);
  const kit = kitId ? KIT_BY_ID.get(kitId)! : null;
  const chipLocked = !personal && locked && kitId === "lumea";

  /* 切工作区：两边的 Kit 不通用，选中的 Kit 和 Agent 会话都重置 */
  const lastWs = useRef(ws.id);
  useEffect(() => {
    if (lastWs.current === ws.id) return;
    lastWs.current = ws.id;
    setSel(ws.personal ? "fern" : "lumea");
    setMenuOpen(false);
    setWeb(null);
    setVideo(null);
    setKitId(ws.personal ? "fern" : "lumea");
    setProjKit(ws.personal ? "fern" : "lumea");
    setThread([]);
    setDraft("");
    setPicker(false);
    setPricingReason(null);
  }, [ws.id, ws.personal]);

  useEffect(() => {
    scrollEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [thread]);

  const push = (...items: ItemInput[]) => setThread((th) => [...th, ...items.map((i) => ({ ...i, id: ++seq }) as Item)]);
  const later = (ms: number, fn: () => void) => window.setTimeout(fn, ms);

  /* 会话所在的项目(客户):跟着进入时的 Kit 定，会话里换 Kit 不改项目。lumea / fern 各有一个演示项目，其它 Kit 开在无客户的新项目里 */
  const [projKit, setProjKit] = useState<string | null>("lumea");
  const openAgent = (id: string | null) => {
    const kid = !personal && locked ? "lumea" : id;
    setKitId(kid);
    setProjKit(kid === "lumea" || kid === "fern" ? kid : null);
    setThread([]);
    setDraft("");
    setPicker(false);
    setPage("agent");
  };

  const pickKit = (id: string | null) => {
    setPicker(false);
    if (id === kitId) return;
    setKitId(id);
    if (thread.length) push({ t: "divider", text: id ? `Brand Kit changed to ${KIT_BY_ID.get(id)!.name} · applies to new generations only` : "Brand Kit removed · applies to new generations only" });
  };

  const send = () => {
    const text = draft;
    if (!text) return;
    setDraft("");
    if (text === P_NEON || text === P_PURPLE) {
      if (kit) return push({ t: "refuse", locked: chipLocked, answered: false });
      push({ t: "user", text });
      return later(700, () => push({ t: "agent", text: "Sure — no Brand Kit on this chat, so I'll use neon green captions." }));
    }
    if (!kit) return push({ t: "ask", state: "ask" });
    push({ t: "user", text });
    later(900, () => push({ t: "plan", kit, generated: false }));
  };

  const setItem = (id: number, patch: Partial<Item>) => setThread((th) => th.map((i) => (i.id === id ? ({ ...i, ...patch } as Item) : i)));


  /* ---------- 外壳导航 ---------- */
  /** Free 用户没有 Brand Kit 页：点了直接弹 pricing,停在当前页 */
  const freeGate = () => personal && personalPlan === "free" && (setPricingReason("locked"), true);
  const onNav = (t: string) => {
    if (t === "brand") {
      if (freeGate()) return;
      setWeb(null);
      setPage("brand");
    } else if (t === "agent") setPage("agent");
    else notify("Coming soon");
  };

  const lumeaProject = !personal && projKit === "lumea";
  const fernProject = personal && projKit === "fern";
  const selKit = KIT_BY_ID.get(curSel)!;
  const myCount = empty ? 0 : mySections[0]!.ids.length;
  const usage = personal ? (personalPlan === "free" ? null : `${myCount} of ${personalLimit} kit${personalLimit > 1 ? "s" : ""} · ${personalPlan === "pro" ? "Pro" : "Ultra"}`) : `${PLAN_NAME[ws.planId] ?? "Team"} · shared with the team`;

  /* ---------- 演示控制栏：一键跳到各状态 / 步骤 ---------- */
  const mk = (...items: ItemInput[]) => items.map((i) => ({ ...i, id: ++seq }) as Item);
  const homeKit = personal ? "fern" : "lumea";
  const toBrand = (apply?: () => void) => {
    setPage("brand");
    setWeb(null);
    setVideo(null);
    setLockConfirm(false);
    setPermsOpen(false);
    setVersionsOpen(false);
    setMenuOpen(false);
    setEditField(undefined);
    setEmptyWs((m) => ({ ...m, [ws.id]: false }));
    if (personal && personalPlan === "free") setPersonalPlan("ultra");
    apply?.();
  };
  const toAgent = (id: string | null, items: Item[] = []) => {
    setPage("agent");
    setProjKit(homeKit);
    setKitId(id);
    setThread(items);
    setDraft("");
    setPicker(false);
  };
  const team = !personal;
  const groups: DemoGroup[] = [
    {
      title: "工作区",
      note: "也可以用右上角账号菜单切换。Kit 跟着工作区走。",
      layout: "seg",
      items: [
        { label: "个人空间", active: personal, onClick: () => setWorkspace(PERSONAL_ID) },
        { label: "Atlas · Enterprise", active: ws.id === "t-atlas", onClick: () => setWorkspace("t-atlas") },
      ],
    },
    {
      title: `我在 ${team ? ws.name : "团队"} 的角色`,
      note: personal ? "个人空间里自己就是 Owner，切到团队空间再看。" : undefined,
      layout: "seg",
      items: (["admin", "member"] as Role[]).map((r) => ({
        label: r === "admin" ? "Admin" : "Member",
        active: team && (role === r || (r === "admin" && role === "owner")),
        disabled: personal,
        onClick: () => setDemoRole((m) => ({ ...m, [ws.id]: r })),
      })),
    },
    {
      title: "Member 的 Brand Kits 权限",
      note: "= Admin 在 Permissions 里设的那一档。切成 Member 身份才看得出差别。",
      layout: "seg",
      items: (["none", "view", "manage"] as const).map((l) => ({
        label: l === "none" ? "No access" : l === "view" ? "Can view" : "Can manage",
        active: brandLevels.member === l,
        disabled: personal,
        onClick: () => setBrandLevels((b) => ({ ...b, member: l })),
      })),
    },
    {
      title: "个人空间套餐",
      note: "Ryan 稿：Free 不可用，Pro 1 套，Ultra 3 套。",
      layout: "seg",
      items: (["free", "pro", "ultra"] as const).map((p) => ({
        label: p === "free" ? "Free" : p === "pro" ? "Pro" : "Ultra",
        active: personal && personalPlan === p,
        disabled: !personal,
        onClick: () => {
          setPersonalPlan(p);
          // Free 没有 Brand Kit 页：回到 Agent 并弹出 pricing
          if (p === "free") {
            // Free 没有 Kit:Agent 里不带 Kit
            setKitId(null);
            setThread([]);
            setPage("agent");
            setPricingReason("locked");
          } else {
            setPricingReason(null);
            setPage("brand");
          }
        },
      })),
    },
    {
      title: "Kit 数据",
      layout: "seg",
      items: [
        { label: "已有 Kit", active: !empty, onClick: () => setEmptyWs((m) => ({ ...m, [ws.id]: false })) },
        {
          label: "空状态",
          active: empty,
          onClick: () => {
            setEmptyWs((m) => ({ ...m, [ws.id]: true }));
            setPage("brand");
            setWeb(null);
          },
        },
      ],
    },
    {
      title: "LUMEA 锁定给客户",
      note: enterprise ? undefined : "只有 Enterprise 团队有，切到 Atlas 看。",
      layout: "seg",
      items: [
        { label: "未锁定", active: enterprise && !locked, disabled: !enterprise, onClick: () => setLocked(false) },
        { label: "已锁定", active: enterprise && locked, disabled: !enterprise, onClick: () => setLocked(true) },
      ],
    },
    {
      title: "跳到步骤 · 管理品牌",
      layout: "list",
      items: [
        { label: "Kit 列表 + 品牌名片", hint: "悬停字段出现 Edit，点一下原地改", onClick: () => toBrand(() => selectKit(homeKit)) },
        { label: "原地改一个字段", hint: "Member 只有 Can view 时不能改", onClick: () => toBrand(() => { selectKit(homeKit); setEditField("Selling points"); }) },
        { label: "「⋯」菜单：版本 / 复制 / 锁定", onClick: () => toBrand(() => { selectKit(homeKit); setMenuOpen(true); }) },
        { label: "版本记录", onClick: () => toBrand(() => { selectKit(homeKit); setVersionsOpen(true); }) },
        { label: "Brand Kit 权限（Admin）", disabled: personal || !isAdmin, onClick: () => toBrand(() => setPermsOpen(true)) },
        { label: "锁定给客户 · 确认弹窗", disabled: !enterprise || !isAdmin, onClick: () => toBrand(() => { selectKit("lumea"); setLocked(false); setLockConfirm(true); }) },
      ],
    },
    {
      title: "跳到步骤 · 新建品牌（整页）",
      layout: "list",
      items: [
        { label: "输入网址", onClick: () => toBrand(() => { setSetupUrl(""); setWeb("input"); }) },
        { label: "读取中", hint: "名片逐项填出来，约 3 秒后进入审阅", onClick: () => toBrand(() => { setSetupUrl("lumea-skin.com"); setWeb("reading"); }) },
        { label: "在名片上审阅", onClick: () => toBrand(() => setWeb("review")) },
        { label: "没找到 Logo", onClick: () => toBrand(() => setWeb("review-nologo")) },
        { label: "读取失败", onClick: () => toBrand(() => { setSetupUrl("lumea-skin.co"); setWeb("failed"); }) },
        { label: "手动创建", onClick: () => toBrand(() => setWeb("manual")) },
        { label: "参考视频读风格 · 上传", onClick: () => toBrand(() => setVideo("upload")) },
        { label: "参考视频读风格 · 结果", onClick: () => toBrand(() => setVideo("result")) },
      ],
    },
    {
      title: "跳到步骤 · 在 Agent 里使用",
      layout: "list",
      items: [
        { label: "新会话（带项目的 Kit）", onClick: () => toAgent(homeKit) },
        { label: "打开 Kit 选择器", onClick: () => { toAgent(homeKit); setPicker(true); } },
        { label: "出计划：显示用了哪些 Kit 内容", onClick: () => toAgent(homeKit, mk({ t: "user", text: P_REEL }, { t: "plan", kit: KIT_BY_ID.get(homeKit)!, generated: false })) },
        { label: "生成结果 + Brand check", onClick: () => toAgent(homeKit, mk({ t: "user", text: P_REEL }, { t: "plan", kit: KIT_BY_ID.get(homeKit)!, generated: true }, { t: "result", kit: KIT_BY_ID.get(homeKit)! })) },
        { label: "会话中途换 Kit", hint: "插一条分隔线，只影响之后的生成", disabled: personal, onClick: () => toAgent("sola", mk({ t: "user", text: P_REEL }, { t: "plan", kit: KIT_BY_ID.get("lumea")!, generated: true }, { t: "result", kit: KIT_BY_ID.get("lumea")! }, { t: "divider", text: "Brand Kit changed to Sola Sun Care · applies to new generations only" })) },
        { label: "没选 Kit 却要放 Logo → 先追问", hint: "#20", onClick: () => toAgent(null, mk({ t: "ask", state: "ask" })) },
        { label: "要求改品牌色 → 冲突先问", onClick: () => { setLocked(false); toAgent(homeKit, mk({ t: "refuse", locked: false, answered: false })); } },
        { label: "锁定时要求改品牌 → 拒绝", hint: "#62", disabled: !enterprise, onClick: () => { setLocked(true); toAgent("lumea", mk({ t: "refuse", locked: true, answered: false })); } },
      ],
    },
  ];

  return (
    <ShellCtx.Provider value={{ onNav, notify: (t) => notify(t) }}>
      <div className="flex size-full">
      <div className="relative min-w-[1120px] flex-1">
        {shareKitId ? (
          <ShareKitModal
            kitName={renamed[shareKitId] ?? KIT_BY_ID.get(shareKitId)?.name ?? ""}
            wsName={ws.name}
            me={teamMembers.find((m) => m.id === CURRENT_USER_ID) ?? { id: CURRENT_USER_ID, name: "Monica Zhou", email: "", color: "#ff7955" }}
            members={teamMembers.filter((m) => m.id !== CURRENT_USER_ID)}
            value={shares[shareKitId] ?? { people: [], org: false }}
            onChange={(v) => setShares((m) => ({ ...m, [shareKitId]: v }))}
            onCopy={() => notify("Link copied")}
            onClose={() => setShareKitId(null)}
          />
        ) : null}
        {contactOpen ? <ContactSalesModal onClose={() => setContactOpen(false)} /> : null}
        {pricingReason ? (
          <BrandKitPricingModal reason={pricingReason} plan={personalPlan} used={myCount} onClose={() => setPricingReason(null)} />
        ) : null}
        {page === "brand" && !(personal && personalPlan === "free") ? (
          <BrandPage
            usage={usage}
            upsell={
              personal && personalPlan !== "free"
                ? {
                    text: `${myCount} of ${personalLimit} Brand Kit${personalLimit > 1 ? "s" : ""} on ${personalPlan === "pro" ? "Pro" : "Ultra"}.`,
                    cta: personalPlan === "pro" ? "Upgrade to Ultra for 3 Brand Kits" : "Upgrade to Enterprise for more Brand Kits",
                    onClick: openLimitPricing,
                  }
                : undefined
            }
            bare={!!web}
            onNew={openNew}
            canCreate={!empty && !(personal && personalPlan === "free") && (canEdit || (!personal && scope === "mine"))}
            scope={personal ? undefined : scope}
            onScope={(v) => {
              setScope(v);
              setMenuOpen(false);
              setProfileKey((n) => n + 1);
            }}
            scopeNote={personal || scope === "mine" ? "Private to you — only you can see these." : `Shared with everyone in ${ws.name}.`}
            actions={
              !personal && isAdmin && !web ? (
                <Btn kind="secondary" size="sm" icon={<ShieldCheck size={14} />} onClick={() => setPermsOpen(true)}>
                  Permissions
                </Btn>
              ) : null
            }
          >
            {web === "input" || web === "failed" || web === "reading" ? (
              <BrandSetup
                key={web === "failed" ? "f" : "i"}
                state={web}
                defaultUrl={setupUrl}
                onBack={() => setWeb(null)}
                onManual={() => setWeb("manual")}
                onCreate={(url) => {
                  setSetupUrl(url);
                  if (!url) return;
                  setWeb(/lumea-skin\.co$/.test(url) ? "failed" : "reading");
                }}
              />
            ) : web === "review" || web === "review-nologo" || web === "manual" ? (
              <BrandProfile
                key={web}
                kit={KIT_BY_ID.get(personal ? "fern" : "lumea")!}
                mode={web === "manual" ? "draft" : "review"}
                noLogo={web === "review-nologo"}
                sourceUrl={setupUrl || "lumea-skin.com"}
                onBack={() => setWeb(web === "manual" ? "input" : null)}
                onContinue={savedNew}
              />
            ) : web === "products" || web === "products-manual" ? (
              <BrandProductsStep
                key={web}
                manual={web === "products-manual"}
                sourceUrl={setupUrl || "lumea-skin.com"}
                onBack={() => setWeb(web === "products-manual" ? "manual" : "review")}
                onSave={savedNew}
              />
            ) : noAccess ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-[#F5F5F5] text-[#6F6C6C]">
                  <Lock size={20} />
                </span>
                <h2 className="mt-4 text-[18px] leading-6 font-bold">You don&apos;t have access to Brand Kits in {ws.name}</h2>
                <p className="mt-1.5 max-w-[440px] text-[14px] leading-5 text-[#6F6C6C]">Ask an Admin to give you access in Team settings › Permissions. Brand Kits locked to a client still apply in their projects.</p>
              </div>
            ) : !empty ? (
              (() => {
                const k = selKit;
                const starter = k.kind === "starter";
                const mine = k.kind === "personal" && k.owner === "me";
                const othersKit = k.kind === "personal" && !mine;
                const isLocked = !personal && k.id === "lumea" && locked;
                const lockedForMe = isLocked && !isAdmin;
                const readOnly = starter || othersKit || lockedForMe || !canEdit /* Can view 的成员连自己的个人 Kit 也只能看不能改 */;
                const banner = starter
                  ? "Starter style · read-only. Duplicate it to make it yours."
                  : lockedForMe
                    ? `Locked to ${k.client} by an Admin. You can use this Brand Kit; only Admins can change it.`
                    : othersKit
                      ? `Shared by ${k.owner} from their personal space. You can use it; only ${k.owner} can edit it.`
                      : "You can view and use team Brand Kits. Ask an Admin if you need to edit them.";
                const items: MenuItem[] = [
                  ...(!starter ? [{ label: "Version history", icon: MENU_ICONS.History, hint: `v${k.ver} · every save is a new version`, onClick: () => setVersionsOpen(true) }] : []),
                  ...(canEdit || personal ? [{ label: starter ? "Duplicate to edit" : "Duplicate", icon: MENU_ICONS.Copy, onClick: () => duplicate(k) }] : []),
                  ...shareItem(k),
                  ...(k.kind === "team"
                    ? [
                        "sep" as const,
                        enterprise && isAdmin
                          ? {
                              label: `Lock to ${k.client}`,
                              icon: MENU_ICONS.Lock,
                              hint: "Every project for this client must use it",
                              right: <MenuSwitch on={isLocked} />,
                              onClick: () => {
                                setMenuOpen(false);
                                if (isLocked) {
                                  setLocked(false);
                                  notify(`Unlocked · people can pick another Brand Kit for ${k.client}`);
                                } else setLockConfirm(true);
                              },
                            }
                          : { label: `Lock to ${k.client}`, icon: MENU_ICONS.Lock, hint: enterprise ? "Only Admins can lock" : "Available on Enterprise" },
                      ]
                    : []),
                  ...(!readOnly && !starter ? ["sep" as const, { label: "Delete Brand Kit", icon: MENU_ICONS.Trash, danger: true, onClick: () => notify("Delete needs a confirm step — not in this prototype") }] : []),
                ];
                return (
                  <>
                  {/* 左边：原来的 Kit 列表(团队空间 My Brand Kits / Team Brand Kits 切换;不再放 Starter styles),右边：选中品牌的名片 */}
                  <KitList
                    menuFor={rowMenu}
                    onRename={(kk, name) => (setRenamed((m) => ({ ...m, [kk.id]: name })), notify(`Renamed to “${name}” · ${kk.name} v${(kk.ver ?? 1) + 1}`, "success"))}
                    selected={curSel}
                    onSelect={selectKit}
                    onNew={openNew}
                    lockedIds={!personal && locked ? ["lumea"] : []}
                    sections={listSections}
                    space={personal || scope === "mine" ? "personal" : "team"}
                    hideOnlyYou={personal || scope === "mine"}
                    sharedTo={(id) => (!personal && scope === "mine" ? sharedLabel(id) : null)}
                    canCreate={canEdit}
                  />
                  <BrandProfile
                    embedded
                    key={`${k.id}-${profileKey}`}
                    kit={renamed[k.id] ? { ...k, name: renamed[k.id] } : k}
                    readOnly={readOnly}
                    locked={isLocked}
                    editField={readOnly ? undefined : editField}
                    onSaveField={(label) => notify(`${label} saved · ${k.name} v${(k.ver ?? 1) + 1}`, "success")}
                    meta={personal && !starter ? "Last edited Dec 12" /* 个人空间 / My Brand Kits 不写 Only you:标签页已经说明只有自己 */ : (() => { const m = brandMeta(k, personal || scope === "mine" ? "personal" : "team", !personal ? sharedLabel(k.id) : null).replace(/^Only you( · )?/, ""); return starter ? m : m ? `${m[0].toUpperCase()}${m.slice(1)} · last edited Dec 12` : "Last edited Dec 12"; })()}
                    banner={
                      readOnly ? (
                        <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#F7F7F7] px-4 py-3 text-[13px] text-[#250B03]">
                          <Lock size={14} className="text-[#6F6C6C]" />
                          {banner}
                        </div>
                      ) : null
                    }
                    actions={
                      <>
                        <MoreMenu items={items} open={menuOpen} setOpen={setMenuOpen} />
                        {starter ? (
                          <Btn kind="secondary" onClick={() => duplicate(k)}>
                            Duplicate to edit
                          </Btn>
                        ) : null}
                        <Btn kind="dark" onClick={() => openAgent(k.id)}>
                          Use in Agent
                        </Btn>
                      </>
                    }
                  />
                  </>
                );
              })()
            ) : (
              <BrandsEmpty canCreate={canEdit} onNew={openNew} />
            )}
            {permsOpen ? (
              <BrandPermissionsModal
                teamName={ws.name}
                levels={brandLevels}
                onClose={() => setPermsOpen(false)}
                onSave={(next) => {
                  setPermsOpen(false);
                  setBrandLevels(next);
                  notify(`Saved · Members: ${next.member === "manage" ? "Can manage" : next.member === "view" ? "Can view" : "No access"}`, "success");
                }}
              />
            ) : null}
            {versionsOpen ? (
              <Modal title="Version history" subtitle={`${selKit.name} · videos keep the version they were made with`} width={480} onClose={() => setVersionsOpen(false)}>
                <VersionList
                  canRestore={!(!personal && locked && !isAdmin) && canEdit}
                  onRestore={(v) => {
                    setVersionsOpen(false);
                    notify(`Restored ${v} · saved as v${(selKit.ver ?? 1) + 1}`, "success");
                  }}
                />
              </Modal>
            ) : null}
            {video ? (
              <VideoKitModal
                state={video}
                setState={setVideo}
                onClose={() => setVideo(null)}
                onSaveNew={() => {
                  setVideo(null);
                  setWeb(null);
                  notify("Saved as a new Brand Kit · Glow Serum UGC style", "success");
                }}
                onAdd={() => {
                  setVideo(null);
                  setWeb(null);
                  selectKit(personal ? "fern" : "lumea");
                  notify("Video style added · saved as a new version", "success");
                }}
              />
            ) : null}
            {lockConfirm ? (
              <LockConfirmModal
                onCancel={() => setLockConfirm(false)}
                onConfirm={() => {
                  setLockConfirm(false);
                  setLocked(true);
                  notify("Locked · LUMEA projects now use this Brand Kit");
                }}
              />
            ) : null}
          </BrandPage>
        ) : (
          <AgentFrame
            personal={personal}
            project={lumeaProject ? <ProjectCrumb client="LUMEA" name="Holiday campaign" /> : fernProject ? <ProjectCrumb client="Fern & Fable" name="Winter tea teaser" /> : <ProjectCrumb name="My project" />}
            title={thread.length ? "Glow Serum holiday reel" : "New chat"}
            onNewChat={() => openAgent(kitId)}
            composer={
              <BkComposer
                text={draft || undefined}
                onCreate={send}
                chip={<KitChip kit={kit} locked={chipLocked} open={picker} onClick={() => freeGate() || setPicker((o) => !o)} />}
                popover={
                  picker ? (
                    <KitPicker
                      current={kitId ?? undefined}
                      locked={chipLocked}
                      sections={sections}
                      hideManage={noAccess}
                      onPick={(id) => (chipLocked ? setPicker(false) : pickKit(id))}
                      onManage={() => {
                        setPicker(false);
                        if (freeGate()) return;
                        setWeb(null);
                        if (kitId) selectKit(kitId);
                        setPage("brand");
                      }}
                    />
                  ) : null
                }
              />
            }
          >
            {/* 新对话不放欢迎区(标题、Kit 卡、Try 建议都去掉)，只留底部输入框 */}
            {thread.length === 0 ? null : (
              thread.map((it) => {
                if (it.t === "user") return <UserMsg key={it.id}>{it.text}</UserMsg>;
                if (it.t === "agent")
                  return (
                    <AgentMsg key={it.id}>
                      <p>{it.text}</p>
                    </AgentMsg>
                  );
                if (it.t === "divider")
                  return (
                    <div key={it.id} className="flex items-center gap-3 text-[12px] text-[#6F6C6C]">
                      <span className="h-px flex-1 bg-[#E8E8E8]" />
                      <span className="flex items-center gap-1.5">
                        <Palette size={12} />
                        {it.text}
                      </span>
                      <span className="h-px flex-1 bg-[#E8E8E8]" />
                    </div>
                  );
                if (it.t === "plan")
                  return (
                    <UsingPlan
                      key={it.id}
                      kit={it.kit}
                      generated={it.generated}
                      onGenerate={() => {
                        setItem(it.id, { generated: true });
                        later(1400, () => push({ t: "result", kit: it.kit }));
                      }}
                    />
                  );
                if (it.t === "result") return <BrandResult key={it.id} kit={it.kit} />;
                if (it.t === "ask")
                  return (
                    <AskThread
                      key={it.id}
                      state={it.state}
                      setState={(s) => {
                        setItem(it.id, { state: s });
                        if (s === "saved") {
                          setKitId("lumea");
                          notify("Saved to Brand Kits · LUMEA Skincare", "success");
                        }
                      }}
                    />
                  );
                return (
                  <RefuseThread
                    key={it.id}
                    locked={it.locked}
                    onChoose={() => {
                      if (it.answered) return;
                      setItem(it.id, { answered: true });
                      push({ t: "agent", text: it.locked ? "Done — I'll keep LUMEA's colors and fonts. Anything else about the shots or script?" : "Got it. Planning with your choice — the Brand Kit itself stays the same." });
                    }}
                  />
                );
              })
            )}
            <div ref={scrollEnd} />
          </AgentFrame>
        )}
        {toast ? <Toast tone={toast.tone}>{toast.text}</Toast> : null}
      </div>
      <DemoPanel groups={groups} />
      </div>
    </ShellCtx.Provider>
  );
}
