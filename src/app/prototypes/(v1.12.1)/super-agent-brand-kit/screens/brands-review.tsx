"use client";

/* 评审版：2026-12-14 按 Higgsfield 改版后的三条(卡片墙 / 品牌名片 / 新建整页)。和完整原型共用 brands.tsx 的组件。 */

import { useState } from "react";
import { AlertCircle, Lock } from "lucide-react";
import { Btn, Modal, Toast } from "../../../(v1.12.2)/feedback-fixes/kit";
import type { ScreenModule, ScreenProps } from "../../../(v1.12.2)/feedback-fixes/types";
import { AgentFrame, BkComposer, BrandPage, KIT_BY_ID, KitList, type Kit, type RowMenuItem } from "../ui";
import { BrandProductsStep, BrandProfile, BrandSetup, BrandsEmpty, brandMeta, MENU_ICONS, MenuSwitch, MoreMenu, VersionList, type MenuItem } from "./brands";
import { BrandKitPricingModal, LockConfirmModal, lock as oldLock } from "./manage";

const HIGGS = "https://higgsfield.ai/ads-studio";
const HIGGS_BLOG = "https://higgsfield.ai/blog/higgsfield-ads-studio";

/* 评审版：列表行的「⋯」菜单(只演示，不执行) */
const noop = () => undefined;
export const REVIEW_MENU = (k: Kit, rename: () => void): RowMenuItem[] =>
  k.kind === "starter"
    ? [{ label: "Duplicate to edit", icon: MENU_ICONS.Copy, onClick: noop }]
    : [
        { label: "Rename", icon: MENU_ICONS.Rename, onClick: rename },
        { label: "Duplicate", icon: MENU_ICONS.Copy, onClick: noop },
        { label: "Version history", icon: MENU_ICONS.History, hint: `v${k.ver ?? 1}`, onClick: noop },
        ...(k.kind === "team" && k.id === "lumea" ? ["sep" as const, { label: `Lock to ${k.client}`, icon: MENU_ICONS.Lock, hint: "Every project for this client must use it", onClick: noop }] : []),
        "sep" as const,
        { label: "Delete", icon: MENU_ICONS.Trash, danger: true, onClick: noop },
      ];


/* ---------- 1. Kit 列表 / 空状态 / 套餐 ---------- */

function ListScreen({ state }: ScreenProps) {
  if (state === "empty")
    return (
      <BrandPage usage="Enterprise · shared with the team">
        <BrandsEmpty canCreate onNew={() => undefined} />
      </BrandPage>
    );
  if (state === "member-empty")
    return (
      <BrandPage usage="Enterprise · shared with the team">
        <BrandsEmpty canCreate={false} />
      </BrandPage>
    );
  if (state === "free") return <AgentFrame personal composer={<BkComposer />} overlay={<BrandKitPricingModal />} />;
  return (
    <BrandPage>
      <KitList selected="lumea" onSelect={() => undefined} onNew={() => undefined} menuFor={REVIEW_MENU} />
      <BrandProfile embedded kit={KIT_BY_ID.get("lumea")!} meta="Team · v4 · Mia Chen · last edited Dec 12" actions={<Btn kind="dark">Use in Agent</Btn>} />
    </BrandPage>
  );
}

export const list: ScreenModule = {
  default: ListScreen,
  spec: {
    states: [
      { id: "brands", label: "Kit 列表 + 品牌名片" },
      { id: "empty", label: "还没有品牌(首次进入)" },
      { id: "member-empty", label: "还没有品牌(没有新建权限)" },
      { id: "free", label: "Free 点 Brand Kit:弹出 pricing" },
    ],
    feature: [
      "入口：侧栏一级入口「Brand Kit」(和 Assets 分开，#111)。页面左边是 Kit 列表，右边是选中品牌的品牌名片(见下一条)，点列表切换，不用来回跳页面。",
      "页头照线上 Assets 页：大标题「Brand Kit」+ 右上深色「New Brand Kit」;下面团队空间有「My Brand Kits / Team Brand Kits」切换，配一句可见范围说明(Private to you… / Shared with everyone in <团队>)。My Brand Kits = 自己的个人 Kit(只有自己能看到和用，不能分享给团队);Team Brand Kits = 团队 Kit。不再提供 Starter styles。每行有品牌色点、名称和归属(v4 · Mia Chen / Only you / Read-only),锁定给客户的有锁图标。顶部「New Brand Kit」进入整页新建流程。",
      "每行悬停出现「⋯」管理菜单：Rename(行内改名，回车保存、Esc 取消)/ Duplicate / Version history / Lock to 客户(Enterprise Admin,团队 Kit)/ Delete。Starter style 只有 Duplicate to edit;只读的品牌不出现改名和删除。右侧名片顶栏的「⋯」是同一套操作。",
      "产品和人物在品牌名片底部按品牌展示，可以直接添加。",
      "空状态照 Higgsfield:顶部一段短视频(品牌成片示意)+ 全大写大标题「YOUR BRAND IN EVERY VIDEO」+ 一句说明 + 一个「Set up Brand Kit」按钮。",
    ],
    edge: [
      "Member 在权限里只有 Can view:没有 New brand 按钮；空状态改为「No team Brand Kits yet. Ask an Admin…」,不放按钮。",
      "搜索无结果：分组全部隐藏，只剩标题栏(后续补「No brands match “xxx”」提示)。",
      "个人空间 Pro 1 套、Ultra 3 套，用完再点 New brand 弹 toast 提示升级；Free / Starter 没有 Brand Kit 页，点侧栏 Brand Kit 直接弹出 pricing 弹窗(停在当前页)。",
    ],
    refs: [
      { name: "Higgsfield Ads Studio · Assets", how: "侧栏 Assets 下 All media / Brands / Products / Avatars 并列；Brands 空状态是一段视频 + 「YOUR BRAND IN EVERY AD」+ 一个 Set up brand 按钮。", url: HIGGS, shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-brands-empty.png" },
      { name: "Higgsfield Products", how: "产品是独立的库，带 Add product 和筛选；「Every brand's products … appear here」,所有品牌的产品集中展示。", url: HIGGS },
    ],
  },
};

/* ---------- 2. 一页品牌名片 ---------- */

function ProfileScreen({ state, setState }: ScreenProps) {
  const kitId = state === "starter" ? "minimal" : "lumea";
  const k = KIT_BY_ID.get(kitId)!;
  const starter = k.kind === "starter";
  const lockedMember = state === "member";
  const readOnly = starter || lockedMember;
  const [saved, setSaved] = useState<string | null>(null);
  const items: MenuItem[] = [
    { label: "Version history", icon: MENU_ICONS.History, hint: "v4 · every save is a new version", onClick: () => setState("versions") },
    { label: "Duplicate", icon: MENU_ICONS.Copy },
    "sep",
    { label: "Lock to LUMEA", icon: MENU_ICONS.Lock, hint: "Every project for this client must use it", right: <MenuSwitch on={false} /> },
    "sep",
    { label: "Delete Brand Kit", icon: MENU_ICONS.Trash, danger: true },
  ];
  const banner = starter
    ? "Starter style · read-only. Duplicate it to make it yours."
    : "Locked to LUMEA by an Admin. You can use this Brand Kit; only Admins can change it.";
  return (
    <BrandPage>
      <KitList selected={kitId} onSelect={() => undefined} onNew={() => undefined} />
      <BrandProfile
        embedded
        key={state}
        kit={k}
        readOnly={readOnly}
        locked={lockedMember}
        editField={state === "edit" ? "Selling points" : undefined}
        onSaveField={(l) => setSaved(l)}
        meta={brandMeta(k, "team") + (starter ? "" : " · last edited Dec 12")}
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
            {!readOnly || starter ? <MoreMenu items={starter ? [{ label: "Duplicate to edit", icon: MENU_ICONS.Copy }] : items} open={state === "menu"} setOpen={(o) => setState(o ? "menu" : "view")} /> : null}
            {starter ? <Btn kind="secondary">Duplicate to edit</Btn> : null}
            <Btn kind="dark">Use in Agent</Btn>
          </>
        }
      />
      {saved ? <Toast>{saved} saved · LUMEA Skincare v5</Toast> : null}
      {state === "versions" ? (
        <Modal title="Version history" subtitle="LUMEA Skincare · videos keep the version they were made with" width={480} onClose={() => setState("view")}>
          <VersionList canRestore />
        </Modal>
      ) : null}
    </BrandPage>
  );
}

export const detail: ScreenModule = {
  default: ProfileScreen,
  spec: {
    states: [
      { id: "view", label: "品牌名片" },
      { id: "edit", label: "原地改一个字段" },
      { id: "menu", label: "「⋯」菜单" },
      { id: "versions", label: "版本记录" },
      { id: "member", label: "已锁定 · 成员视角" },
    ],
    feature: [
      "一个品牌一页，照 Higgsfield「Create your brand kit」的名片 + 字段卡布局，看和改在同一页，不再分六个标签页。字段卡照 Higgsfield:图标单独一行(强调色)、下面字段名、再下面内容；排法也一样：Selling points 整行 → Aesthetics | Audience(竖向占两行)→ Fonts → Description 整行 → Socials 整行。视频需要的 Tone of voice / Voiceover / Video style 放在下面单独一组「For video」(Higgsfield 做广告图，没有这几项)。",
      "顶部名片用品牌自己的底色、标题字体和文字色：大号品牌名、网址、标语、带角色的颜色(Primary / Secondary / Accent / Background / Text + 色值)、右侧 Logo。Logo 下注明「放右下角，生成后叠加，AI 不重画」。",
      "下面是字段卡：Selling points(整行)、Tone of voice、Audience、Aesthetics、Fonts(用标题字体写 Aa)、Description(整行)、Voiceover(声音 + 品牌名读法)、Video style、Socials(整行)。字段和 Higgsfield 一致，多了 Voiceover 和 Video style 两项(视频产品需要)。",
      "原地编辑：鼠标悬停字段卡，右上角出现「Edit」;点卡片任意位置直接变成输入框(橙色描边)，⌘ Enter 保存、Esc 取消。保存后 toast「Audience saved · LUMEA Skincare v5」——每次保存一个版本，已做好的视频仍用旧版本。",
      "最下面是这个品牌的 Products 和 Avatars,可以直接加。",
      "顶栏只留两个按钮：「⋯」和「Use in Agent」(深色主按钮，打开 Super Agent 新会话并带上这个品牌)。名片在左侧 Kit 列表右边，顶栏只显示品牌名。版本记录、复制、锁定给客户、删除都收进「⋯」,页面更干净。",
      "版本记录是时间线：谁、哪天、改了什么，当前版本标 Current,旧版本可 Restore(恢复也存成新版本)。",
    ],
    edge: [
      "只读时(锁定后的成员 / 权限只有 Can view):顶部一条灰底提示说明原因，字段卡不响应悬停和点击，「⋯」里只剩能做的事；Starter style 顶栏多一个「Duplicate to edit」。",
      "字段为空：显示灰色示例文字(如「Main reasons to buy, e.g. Free shipping over $50」),点一下就能填，不阻止使用；Agent 用到缺的字段时再追问(见 #20)。",
      "两人同时编辑同一字段：后保存的人提示「Mia saved v5 while you were editing」,可覆盖或放弃。",
      "删除：有项目正在用时提示受影响的项目数量；锁定中的品牌要先解锁才能删。",
    ],
    refs: [
      { name: "Higgsfield「Create your brand kit」", how: "顶部一张名片(大号品牌名、网址、Logo 上传、标语、主色)，下面字段卡：Selling points、Aesthetics、Audience、Fonts、Description、Socials,每张卡有图标和示例文字。", url: HIGGS, shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-manual-2.jpg" },
      { name: "Higgsfield Ads Studio 博客", how: "Kit 字段：Logo、Color Palette(主色 + 补充色)、Fonts(标题 / 正文)、Tone of Voice、Audience、Aesthetics、Description、Selling Points、Socials。", url: HIGGS_BLOG },
    ],
  },
};

/* ---------- 3. 新建：整页 ---------- */

function SetupScreen({ state, setState }: ScreenProps) {
  if (state === "input" || state === "failed" || state === "reading")
    return (
      <BrandPage bare>
        <BrandSetup
          key={state}
          state={state}
          defaultUrl={state === "failed" ? "lumea-skin.co" : state === "reading" ? "lumea-skin.com" : ""}
          onBack={() => undefined}
          onManual={() => setState("manual")}
          onCreate={(u) => u && setState(/lumea-skin\.co$/.test(u) ? "failed" : "reading")}
        />
      </BrandPage>
    );
  if (state === "products" || state === "products-manual")
    return (
      <BrandPage bare>
        <BrandProductsStep key={state} manual={state === "products-manual"} onBack={() => setState(state === "products" ? "review" : "manual")} />
      </BrandPage>
    );
  const manual = state === "manual";
  return (
    <BrandPage bare>
      <BrandProfile
        key={state}
        kit={KIT_BY_ID.get("lumea")!}
        mode={manual ? "draft" : "review"}
        noLogo={state === "review-nologo"}
        sourceUrl="lumea-skin.com"
        onBack={() => setState(manual ? "input" : "input")}
      />
    </BrandPage>
  );
}

export const setup: ScreenModule = {
  default: SetupScreen,
  spec: {
    states: [
      { id: "input", label: "输入网址" },
      { id: "reading", label: "读取中(名片逐项填出来)" },
      { id: "review", label: "在名片上审阅" },
      { id: "review-nologo", label: "没找到 Logo" },
      { id: "failed", label: "读取失败" },
      { id: "manual", label: "手动创建" },
    ],
    feature: [
      "点「New brand」/「Set up brand」进入整页(不是弹窗，没有页标题栏，只有左上角返回)，照 Higgsfield:小标签「BRAND KIT」+ 全大写大标题「ENTER YOUR WEBSITE」+「We'll analyze your business and generate your Brand Kit」、网址输入框、主按钮「Create my brand」、「or」、灰底按钮「Create brand kit manually」。参考视频读风格不放这里，从品牌页的 Video style 进入。",
      "回车或点 Create my brand 进入读取中：中间一张名片骨架，读到 Logo、颜色就先亮出来，下面四步清单(Logo → 颜色字体 → 产品 → 受众语气)逐项打勾，约 30 秒。比 Higgsfield 多一步「看得见在读什么」。",
      "读完进入审阅：标题「REVIEW YOUR BRAND KIT / Here's what we found on xxx. Click anything to fix it.」,下面是这个品牌的名片和字段卡，点任意处修改；没读到的字段黄色描边 +「Not found on your site」。底部固定操作栏：左「Back」,右「Save Brand Kit」。名片下方的 Products 就是网站读到的产品，在这里直接增删，不再另设「选产品」一步。",
      "手动创建：标题「CREATE YOUR BRAND KIT / Everything here shapes your videos」,中性灰底空白名片(「YOUR BRAND NAME」输入框自动聚焦、网址、Logo 上传、标语、加颜色)，字段卡空白带示例文字；底部 Back / Save Brand Kit。",
      "保存后进入这个品牌的名片页，toast「Brand saved」。Products 和 Avatars 的格子统一 112×112,添加格和图片同尺寸。",
    ],
    edge: [
      "网址打不开 / 不是网址：输入框红框 + 「We couldn't open xxx. Check the address, or create your brand manually.」,原地重试。",
      "网站上没有 Logo:名片右侧变成「Upload logo」上传块，下方说明 AI 不会画 Logo,需要上传；不上传也能保存。",
      "网站读不到声音和视频风格(网站本来没有)：这两项默认标「Not found」,可以之后再补，或用参考视频读风格。",
      "读取中离开页面：后台继续读，完成后在通知里提示「LUMEA is ready to review」。",
    ],
    refs: [
      { name: "Higgsfield「Set up brand」", how: "整页「ENTER YOUR WEBSITE / We'll analyze your business and generate your Brand kit」,一个网址框 + 大按钮 Create my brand,下面 or + Create brand kit manually。", url: HIGGS, shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-from-website.jpg" },
      { name: "Higgsfield Ads Studio 博客", how: "流程：读网站 → 审阅修正 → 从导入的商品里选产品(可用链接 / 上传补充)→ 生成。", url: HIGGS_BLOG },
    ],
  },
};

/* ---------- 4. 锁定给客户(换成新名片页) ---------- */

function LockScreen({ state, setState }: ScreenProps) {
  const isLocked = state === "locked" || state === "member";
  const member = state === "member";
  const items: MenuItem[] = [
    { label: "Version history", icon: MENU_ICONS.History, hint: "v4 · every save is a new version" },
    { label: "Duplicate", icon: MENU_ICONS.Copy },
    "sep",
    { label: "Lock to LUMEA", icon: MENU_ICONS.Lock, hint: "Every project for this client must use it", right: <MenuSwitch on={isLocked} />, onClick: () => setState(isLocked ? "unlocked" : "confirm") },
  ];
  return (
    <BrandPage>
      <KitList selected="lumea" lockedIds={isLocked ? ["lumea"] : []} onSelect={() => undefined} canCreate={!member} />
      <BrandProfile
        embedded
        kit={KIT_BY_ID.get("lumea")!}
        readOnly={member}
        locked={isLocked}
        meta="Team · v4 · Mia Chen · last edited Dec 12"
        banner={
          member ? (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#F7F7F7] px-4 py-3 text-[13px] text-[#250B03]">
              <Lock size={14} className="text-[#6F6C6C]" />
              Locked to LUMEA by an Admin. You can use this Brand Kit; only Admins can change it.
            </div>
          ) : null
        }
        actions={
          <>
            {member ? null : <MoreMenu items={items} open={state === "unlocked"} setOpen={() => undefined} />}
            <Btn kind="dark">Use in Agent</Btn>
          </>
        }
      />
      {state === "confirm" ? <LockConfirmModal onCancel={() => setState("unlocked")} onConfirm={() => setState("locked")} /> : null}
      {state === "locked" ? <Toast>Locked · LUMEA projects now use this brand</Toast> : null}
      {member ? (
        <div className="absolute right-8 bottom-6 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[12px] text-[#6F6C6C] shadow-[0_4px_12px_rgb(37_11_3/0.08)] ring-1 ring-[#E8E8E8]">
          <AlertCircle size={14} />
          Need a change? <span className="font-semibold text-[#250B03]">Ask an Admin</span>
        </div>
      ) : null}
    </BrandPage>
  );
}

export const lock: ScreenModule = {
  default: LockScreen,
  spec: {
    ...oldLock.spec,
    feature: oldLock.spec.feature.map((f) =>
      f
        .replace("只有 Admin 能看到开关", "开关在品牌页右上角「⋯」菜单里，只有 Admin 能操作")
        .replace("列表里该 Kit 显示锁图标，详情头部显示「Locked to LUMEA」", "卡片墙上该品牌显示锁图标，名片底部写「Locked to LUMEA…」")
        .replace("所有 Edit 按钮隐藏", "字段卡不能点改、「⋯」菜单隐藏"),
    ),
  },
};
