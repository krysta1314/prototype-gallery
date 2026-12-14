"use client";

/* 个人空间 / 团队空间 与权限(2026-12-14 Monica 定):
   - Kit 跟工作区走(Ryan 稿：团队空间的 Kit 全队共用，个人空间的 Kit 只有自己能用)。
   - 个人空间的 Kit 不能分享到团队(Monica 2026-12-14)。
   - 团队里谁能建 / 改 Kit:团队设置 › Permissions 新增「Brand Kits」一档(No access / Can view / Can manage),
     数据和 v1.6 团队权限页是同一份(PERMISSION_AREAS 里的 brand)。锁定给客户固定只有 Owner / Admin。 */

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Btn, Modal } from "../../../(v1.12.2)/feedback-fixes/kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { PERSONAL_ID, setWorkspace } from "../../../(v1.12)/ai-tools/app/components/workspace";
import { LEVEL_LABEL, PERMISSION_AREAS, ROLE_LABEL, type PermissionLevel, type Role } from "../../../(v1.6)/team-workspace/_shared/data";
import { BrandPage, KIT_BY_ID, KitList, personalSections, teamSections } from "../ui";
import { BrandProfile, brandMeta } from "./brands";
import { REVIEW_MENU } from "./brands-review";
import type { ScreenModule, ScreenProps, ScreenSpec } from "../../../(v1.12.2)/feedback-fixes/types";

/* ---------- 团队权限：Brand Kits 这一档 ---------- */

export const BRAND_AREA = PERMISSION_AREAS.find((a) => a.id === "brand")!;

const LEVEL_HINT: Record<PermissionLevel, string> = {
  none: "Can't open Brand Kits. Locked kits still apply in their projects.",
  view: "See and use every team kit. Can't create or edit.",
  manage: "Create, edit and delete kits that aren't locked.",
};

export type BrandLevels = Record<Exclude<Role, "owner">, PermissionLevel>;
export const DEFAULT_BRAND_LEVELS: BrandLevels = { admin: BRAND_AREA.defaults.admin, finance: BRAND_AREA.defaults.finance, member: BRAND_AREA.defaults.member };

export function BrandPermissionsModal({ teamName, levels, onClose, onSave }: { teamName: string; levels: BrandLevels; onClose: () => void; onSave: (next: BrandLevels) => void }) {
  const [draft, setDraft] = useState<BrandLevels>(levels);
  const opts = BRAND_AREA.levels.map((l) => ({ value: l, label: LEVEL_LABEL[l], hint: LEVEL_HINT[l] }));
  const rows: { role: Role; editable: boolean }[] = [
    { role: "owner", editable: false },
    { role: "admin", editable: true },
    { role: "member", editable: true },
    { role: "finance", editable: true },
  ];
  return (
    <Modal
      title="Brand Kit permissions"
      subtitle={`${teamName} · also in Team settings › Permissions`}
      width={560}
      onClose={onClose}
      footer={
        <>
          <Btn kind="secondary" onClick={onClose}>
            Cancel
          </Btn>
          <Btn kind="dark" onClick={() => onSave(draft)}>
            Save
          </Btn>
        </>
      }
    >
      <div className="divide-y divide-[#F0F0F0] rounded-lg border border-[#E8E8E8]">
        {rows.map(({ role, editable }) => {
          const lv = role === "owner" ? "manage" : draft[role];
          return (
            <div key={role} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-medium">{ROLE_LABEL[role]}</div>
                <div className="text-[12px] leading-[18px] text-[#6F6C6C]">{role === "owner" ? "Always has full access." : LEVEL_HINT[lv]}</div>
              </div>
              <div className="w-[148px] shrink-0">
                {editable && role !== "owner" ? (
                  <DropdownSelect label={`${ROLE_LABEL[role]} access to Brand Kits`} value={lv} options={opts} onChange={(v) => setDraft((d) => ({ ...d, [role]: v }))} size="md" />
                ) : (
                  <span className="block pr-3 text-right text-[13px] text-[#9E9E9E]">Can manage</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2 rounded-lg bg-[#F5F5F5] px-3 py-2.5 text-[12px] leading-[18px] text-[#250B03]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#6F6C6C]" />
        <span>
          Lock to client is always Owner and Admin only. A locked kit can only be edited by them, whatever the setting above. Kits shared from someone&apos;s personal space can only be edited by their owner.
        </span>
      </div>
    </Modal>
  );
}

/* ---------- 评审版：一屏「个人 / 团队空间与权限」 ---------- */

const SPEC: ScreenSpec = {
  states: [
    { id: "personal", label: "个人空间：只有自己的 Kit" },
    { id: "team", label: "团队空间：Team Brand Kits" },
    { id: "perms", label: "Admin 调 Brand Kits 权限" },
    { id: "member", label: "成员只有 Can view：只能用不能改" },
  ],
  feature: [
    "Kit 跟工作区走(Ryan 稿):顶栏账号菜单切到个人空间，只看到「My Brand Kits」;切到团队空间，看到「Team Brand Kits」。Agent 输入框的 Kit 选择器跟着当前工作区列 Kit。",
    "团队 Admin / Owner 在 Brand Kits 页头有 Permissions:Owner 固定 Can manage;Admin、Member、Billing Admin 各选 No access / Can view / Can manage。默认 Owner、Admin、Member 都是 Can manage,Billing Admin 是 No access。和团队设置 › Permissions 里新增的「Brand Kits」一行是同一个设置。",
    "Can manage:建、改、删没锁定的团队 Kit;Can view:能看能用，不显示 New Brand Kit、Duplicate 和各分区的 Edit;No access:打不开 Brand Kits 页，但项目锁定的 Kit 在 Agent 里照样自动套用。",
    "锁定给客户(Enterprise)不随这一档放开，永远只有 Owner / Admin 能开关;锁定后的 Kit 也只有他们能改。",
  ],
  edge: [
    "个人空间按套餐限量(Ryan 稿):Free / Starter 不可用，Pro 1 套，Ultra 3 套;满额时 New Brand Kit 提示升级。原型里个人空间按 Ultra 演示(2 of 3 kits)。",
    "个人空间的 Kit 不能分享到团队，团队 Kit 也不能分享回个人空间(避免客户品牌资料被个人带走)。想在另一边用，只能在那边另建一套。",
    "Billing Admin 默认 No access;如果给了 Can view,也只是看和用，不占席位的身份不能建 Kit 的规则待和 Ryan 确认。",
    "成员没有 Brand Kits 权限却在 Agent 里选 Kit:选择器照常列出团队 Kit(能用)，只是底部没有 Manage Brand Kits。",
  ],
  refs: [
    { name: "Ryan 稿 v23", how: "Team Brand Kits「shared with the team workspace」;个人空间按套餐 Pro 1 brand / Ultra 3 brands,团队套餐 Shared;Memory 也是个人跟人走、品牌和项目留在各自工作区。" },
    { name: "Canva Brand Kit(团队)", how: "Brand Kit 属于团队，团队管理员决定谁能编辑(Brand designer 以上)，普通成员只能使用;个人账号的 Kit 只有自己用。我们照这个分团队 / 个人，并把「谁能改」做成权限页可调。" },
  ],
};

function SpacesScreen({ state, setState }: ScreenProps) {
  const personal = state === "personal";
  // 顶栏账号区读的是全站工作区，评审画面跟着状态切过去，免得个人空间的画面顶栏写着团队名
  useEffect(() => setWorkspace(personal ? PERSONAL_ID : "t-atlas"), [personal]);
  const member = state === "member";
  const sel = personal ? "hearth" : "lumea";
  const kit = KIT_BY_ID.get(sel)!;
  return (
    <BrandPage
      usage={personal ? "2 of 3 kits · Personal" : "Enterprise · shared with the team"}
      actions={
        !personal && !member ? (
          <Btn kind="secondary" size="sm" icon={<ShieldCheck size={14} />} onClick={() => setState("perms")}>
            Permissions
          </Btn>
        ) : null
      }
    >
      <KitList
        selected={sel}
        sections={personal ? personalSections() : teamSections()}
        space={personal ? "personal" : "team"}
        canCreate={!member}
        menuFor={REVIEW_MENU}
      />
      <BrandProfile
        embedded
        kit={kit}
        readOnly={member}
        meta={brandMeta(kit, personal ? "personal" : "team")}
        actions={
          <>
            <Btn kind="dark">Use in Agent</Btn>
          </>
        }
      />
      {state === "perms" ? (
        <BrandPermissionsModal teamName="Atlas Media Group" levels={{ ...DEFAULT_BRAND_LEVELS, member: "view" }} onClose={() => setState("team")} onSave={() => setState("member")} />
      ) : null}
    </BrandPage>
  );
}

export const spaces: ScreenModule = { spec: SPEC, default: SpacesScreen };
