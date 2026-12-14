"use client";

/* 模块 1 · 管理 Brand Kit:Kit 详情的六个分区、列表的空 / 套餐状态、锁定给客户与权限 */

import type { ReactNode } from "react";
import { AlertCircle, Copy, History, Lock, Pencil, Play, Plus, RotateCcw, Upload, Users, Volume2, X } from "lucide-react";
import { Btn, Card, IconBtn, Media, Modal, Switch, Tag, Toast } from "../../../(v1.12.2)/feedback-fixes/kit";
import type { ScreenModule, ScreenProps } from "../../../(v1.12.2)/feedback-fixes/types";
import { AgentFrame, BkComposer, BrandPage, Chip, Dots, IMG, KIT_BY_ID, Kit, kitColors, KitList, kitWord, Label, LogoTile, LumeaMark, LUMEA_COLORS, Section, Swatch } from "../ui";
import { NewKitOptions } from "./create";
import { usePricingState } from "../../../(v1.6)/pricing/_src/hooks/usePricingState";
import { Header as PricingHeader } from "../../../(v1.6)/pricing/_src/components/sections/Header";
import { PlanCards } from "../../../(v1.6)/pricing/_src/components/sections/PlanCards";
import { FeatureSectionsProvider } from "../../../(v1.6)/pricing/_src/lib/pricing/features-context";
import { V15_FEATURE_SECTIONS, V15_NOTES } from "../../../(v1.6)/pricing/_src/lib/pricing/v15";

/* ---------- Kit 详情 ---------- */

export const TABS = [
  { id: "identity", label: "Brand identity" },
  { id: "knowledge", label: "Knowledge & audience" },
  { id: "assets", label: "Products & people" },
  { id: "voice", label: "Voice" },
  { id: "style", label: "Video style" },
  { id: "versions", label: "Versions" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

type Role = "admin" | "member";

export function KitDetail({
  kit,
  tab,
  setTab,
  role = "admin",
  locked,
  onLock,
  editing,
  setEditing,
  onDuplicate,
  onUseInAgent,
  space = "team",
  canEdit = true,
  enterprise = true,
  sharedTo,
  onShare,
}: {
  /** 当前在哪个工作区看这套 Kit */
  space?: "team" | "personal";
  /** 权限页 Brand Kits 这一档是 Can manage 才能建 / 改(Owner、Admin 永远可以) */
  canEdit?: boolean;
  /** 锁定给客户只有 Enterprise 团队有 */
  enterprise?: boolean;
  /** 自己的个人 Kit 分享到了哪个团队(null = 没分享) */
  sharedTo?: string | null;
  onShare?: () => void;
  onDuplicate?: () => void;
  onUseInAgent?: () => void;
  kit: Kit;
  tab: TabId;
  setTab: (t: TabId) => void;
  role?: Role;
  locked?: boolean;
  onLock?: () => void;
  editing?: boolean;
  setEditing?: (v: boolean) => void;
}) {
  const starter = kit.kind === "starter";
  const personalKit = kit.kind === "personal";
  const mine = personalKit && kit.owner === "me";
  const ownerName = mine ? "you" : kit.owner;
  /* 别人分享进团队的 Kit 只能用不能改(Kit 还是那个人的);权限只有 Can view 的成员也只读 */
  const othersKit = personalKit && !mine;
  const lockedForMe = !!locked && role === "member";
  const readOnly = starter || lockedForMe || othersKit || (!canEdit && !mine);
  const banner = starter
    ? "Starter style · read-only. Duplicate it to make your own kit."
    : lockedForMe
      ? `Locked to ${kit.client} by an Admin. You can use this kit, but only Admins can change it.`
      : othersKit
        ? `Shared by ${kit.owner} from their personal space. You can use it; only ${kit.owner} can edit it.`
        : "You can view and use team Brand Kits. Ask an Admin if you need to create or edit them.";
  const tag = starter ? "Starter style" : kit.kind === "team" ? "Team kit" : space === "personal" ? "Personal kit" : `Shared by ${ownerName}`;
  const sub = starter
    ? "Made by BuzzVideo · use as is or duplicate"
    : personalKit
      ? `v${kit.ver} · ${mine ? "Your personal space" : `${kit.owner}'s personal space`} · ${mine ? (sharedTo ? `shared with ${sharedTo}` : "only you") : "can use"}`
      : `v${kit.ver} · Last edited by ${kit.by} · Dec 12`;
  return (
    <div className="relative flex min-w-0 flex-1 flex-col bg-[#FAFAFA]">
      {/* 头部 */}
      <div className="shrink-0 border-b border-[#E8E8E8] bg-white px-8 pt-5">
        {readOnly ? (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-[#F5F5F5] px-3 py-2 text-[12px] text-[#250B03]">
            <Lock size={13} className="text-[#6F6C6C]" />
            {banner}
          </div>
        ) : null}
        <div className="flex items-start gap-4">
          <LogoTile bg={starter ? "#F5F5F5" : "#FBF4EC"} w={64} h={64}>
            {starter ? <Dots colors={kit.colors} size={16} /> : <span className="text-[26px] text-[#2B1E1A]" style={{ fontFamily: "'Cormorant Garamond', Didot, Georgia, serif" }}>{kitWord(kit)[0]}</span>}
          </LogoTile>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[24px] leading-8 font-bold">{kit.name}</h2>
            <div className="mt-1 flex min-w-0 items-center gap-2">
              <Tag>{tag}</Tag>
              {locked ? (
                <Tag tone="orange">
                  <Lock size={10} />
                  Locked to {kit.client}
                </Tag>
              ) : null}
              <p className="min-w-0 truncate text-[12px] leading-[18px] text-[#6F6C6C]">{sub}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {starter ? null : (
              <IconBtn title="Version history" onClick={() => setTab("versions")}>
                <History size={16} />
              </IconBtn>
            )}
            {mine ? (
              <Btn kind="secondary" size="sm" icon={<Users size={14} />} onClick={onShare}>
                {sharedTo ? "Shared" : "Share"}
              </Btn>
            ) : null}
            {canEdit || space === "personal" ? (
              <Btn kind="secondary" size="sm" icon={<Copy size={14} />} onClick={onDuplicate}>
                {starter ? "Duplicate to edit" : "Duplicate"}
              </Btn>
            ) : null}
            <Btn kind="dark" size="sm" onClick={onUseInAgent}>
              Use in Agent
            </Btn>
          </div>
        </div>

        {/* 锁定给客户(Enterprise):只有团队自己的 Kit 能锁;个人 Kit、分享进来的 Kit 没有这一行 */}
        {kit.kind !== "team" ? null : (
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#F7F7F7] px-4 py-3">
            <Lock size={15} className={`shrink-0 ${locked ? "text-[#250B03]" : "text-[#6F6C6C]"}`} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] leading-5 font-semibold text-[#250B03]">
                {locked ? `Locked to ${kit.client}` : `Lock to ${kit.client}`}
                {!enterprise ? <span className="ml-2 text-[12px] font-medium text-[#6F6C6C]">Enterprise</span> : null}
              </div>
              <p className="text-[12px] leading-[18px] text-[#6F6C6C]">
                {!enterprise
                  ? `Make every ${kit.client} project use this kit, and stop the AI from changing it.`
                  : locked
                    ? `Every ${kit.client} project uses this kit. Agent, Canvas and MCP can't change the logo, colors, fonts or voice. Only Admins can edit.`
                    : `Off. People can pick another kit for ${kit.client} projects.`}
              </p>
            </div>
            {!enterprise ? (
              <Btn kind="ghost" size="sm">
                Contact sales
              </Btn>
            ) : role === "admin" ? (
              <Switch on={!!locked} onClick={onLock} />
            ) : (
              <span className="text-[12px] text-[#6F6C6C]">Admins only</span>
            )}
          </div>
        )}

        {/* 分区标签 */}
        <div className="mt-3 flex gap-5">
          {TABS.filter((t) => !starter || t.id === "identity" || t.id === "style").map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative h-10 text-[14px] font-semibold transition ${tab === t.id ? "text-[#250B03]" : "text-[#6F6C6C] hover:text-[#250B03]"}`}
            >
              {t.label}
              {tab === t.id ? <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#FF5E1A]" /> : null}
            </button>
          ))}
        </div>
      </div>

      {/* 内容 */}
      <div className="min-h-0 flex-1 overflow-y-auto px-8 py-5">
        {tab === "identity" ? <IdentityTab kit={kit} editing={editing} canEdit={!readOnly} setEditing={setEditing} /> : null}
        {tab === "knowledge" ? <KnowledgeTab canEdit={!readOnly} /> : null}
        {tab === "assets" ? <AssetsTab canEdit={!readOnly} /> : null}
        {tab === "voice" ? <VoiceTab canEdit={!readOnly} /> : null}
        {tab === "style" ? <StyleTab canEdit={!readOnly} starter={starter} /> : null}
        {tab === "versions" ? <VersionsTab canRestore={role === "admin" || !locked} /> : null}
      </div>

      {editing ? (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 border-t border-[#E8E8E8] bg-white px-8 py-3">
          <span className="text-[12px] text-[#6F6C6C]">Saving creates v{(kit.ver ?? 1) + 1}. Videos already made keep v{kit.ver}.</span>
          <div className="ml-auto flex gap-2">
            <Btn kind="secondary" size="md" onClick={() => setEditing?.(false)}>
              Cancel
            </Btn>
            <Btn kind="dark" size="md" onClick={() => setEditing?.(false)}>
              Save changes
            </Btn>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const EditBtn = ({ on, onClick }: { on?: boolean; onClick?: () => void }) =>
  on ? (
    <Btn kind="ghost" size="sm" icon={<Pencil size={13} />} onClick={onClick}>
      Edit
    </Btn>
  ) : null;

function IdentityTab({ kit, editing, canEdit, setEditing }: { kit: Kit; editing?: boolean; canEdit: boolean; setEditing?: (v: boolean) => void }) {
  if (kit.kind === "starter")
    return (
      <div className="grid grid-cols-2 gap-4">
        <Section title="Colors">
          <div className="flex gap-3">
            {kit.colors.map((c, i) => (
              <Swatch key={c} hex={c} role={["Primary", "Text", "Accent"][i]} />
            ))}
          </div>
        </Section>
        <Section title="Fonts">
          <div className="text-[28px] leading-9 font-bold">Say it simply.</div>
          <div className="mt-1 text-[12px] text-[#6F6C6C]">Heading · Inter Bold &nbsp;·&nbsp; Body · Inter Regular</div>
        </Section>
      </div>
    );
  return (
    <div className="space-y-4 pb-16">
      <Section
        title="Logos"
        hint="Added to the bottom-right corner of every video, exactly as uploaded."
        action={editing ? (
          <Btn kind="secondary" size="sm" icon={<Upload size={13} />}>
            Upload
          </Btn>
        ) : <EditBtn on={canEdit} onClick={() => setEditing?.(true)} />}
      >
        <div className="flex gap-3">
          {[
            { label: "Primary", node: <LogoTile checker w={180}><LumeaMark text={kitWord(kit)} /></LogoTile> },
            { label: "On dark", node: <LogoTile bg="#2B1E1A" w={180}><LumeaMark color="#FBF4EC" text={kitWord(kit)} /></LogoTile> },
            { label: "Icon", node: <LogoTile bg="#F2C4C4" w={96}><span className="text-[34px] text-[#2B1E1A]" style={{ fontFamily: "'Cormorant Garamond', Didot, Georgia, serif" }}>{kitWord(kit)[0]}</span></LogoTile> },
          ].map((l) => (
            <div key={l.label}>
              {l.node}
              <div className="mt-1.5 text-[12px] text-[#6F6C6C]">{l.label}</div>
            </div>
          ))}
          {editing ? (
            <button type="button" className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg bg-[#F5F5F5] text-[12px] font-medium text-[#6F6C6C]">
              <Plus size={16} />
              Add logo
            </button>
          ) : null}
        </div>
      </Section>
      <div className="grid grid-cols-[1.3fr_1fr] gap-4">
        <Section title="Colors" hint="Roles tell the AI where each color goes." action={<EditBtn on={canEdit && !editing} onClick={() => setEditing?.(true)} />}>
          <div className="flex flex-wrap gap-3">
            {kitColors(kit).map((c) => (
              <Swatch key={c.hex} {...c} editing={editing} />
            ))}
            {editing ? (
              <button type="button" className="flex h-16 w-[64px] items-center justify-center rounded-lg bg-[#F5F5F5] text-[#6F6C6C]">
                <Plus size={16} />
              </button>
            ) : null}
          </div>
        </Section>
        <Section title="Fonts" action={<EditBtn on={canEdit && !editing} onClick={() => setEditing?.(true)} />}>
          <div className="space-y-3">
            <div>
              <Label>Heading · Cormorant Garamond</Label>
              <div className="text-[30px] leading-9 text-[#2B1E1A]" style={{ fontFamily: "'Cormorant Garamond', Didot, Georgia, serif" }}>
                Glow that lasts
              </div>
            </div>
            <div>
              <Label>Body · Inter</Label>
              <div className="text-[14px] leading-5">Lightweight serum with 10% niacinamide for calm, even skin.</div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}

function KnowledgeTab({ canEdit }: { canEdit: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Section title="Brand overview" hint="Imported from lumea-skin.com · Dec 2" action={<EditBtn on={canEdit} />} className="col-span-2">
        <p className="text-[14px] leading-[22px]">
          LUMEA makes gentle, science-backed skincare for sensitive skin. Products are fragrance-free, dermatologist-tested and packaged in recyclable glass. The brand speaks like a calm expert friend.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Label>Tone of voice</Label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["Calm", "Expert", "Warm", "No hype"].map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </div>
      </Section>
      <Section title="Selling points" action={<EditBtn on={canEdit} />}>
        <ul className="space-y-2 text-[13px] leading-5">
          {["Fragrance-free, made for sensitive skin", "Visible glow in 14 days", "Recyclable glass packaging", "Free shipping over $50"].map((s) => (
            <li key={s} className="flex gap-2">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-[#250B03]" />
              {s}
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Target audience" action={<EditBtn on={canEdit} />}>
        <div className="flex flex-wrap gap-1.5">
          {["Women 22–35", "Sensitive or acne-prone skin", "Clean-beauty shoppers", "Skincare beginners"].map((a) => (
            <Chip key={a}>{a}</Chip>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <Label>Countries</Label>
            <div className="flex flex-wrap gap-1.5">
              <Chip>United States</Chip>
              <Chip>United Kingdom</Chip>
            </div>
          </div>
          <div>
            <Label>Languages</Label>
            <Chip>English</Chip>
          </div>
          <div>
            <Label>Category</Label>
            <Chip>Skincare</Chip>
          </div>
        </div>
      </Section>
    </div>
  );
}

function AssetsTab({ canEdit }: { canEdit: boolean }) {
  const products = [
    { src: IMG.serum1, name: "Glow Serum 30ml", n: 4 },
    { src: IMG.serum2, name: "Night Repair Serum", n: 3 },
    { src: IMG.amber, name: "Daily Dropper Oil", n: 2 },
  ];
  return (
    <div className="space-y-4">
      <Section
        title="Products"
        hint="Locked reference photos. The AI keeps packaging, label text and shape exactly as shown."
        action={canEdit ? (
          <Btn kind="secondary" size="sm" icon={<Plus size={13} />}>
            Add product
          </Btn>
        ) : null}
      >
        <div className="grid grid-cols-4 gap-3">
          {products.map((p) => (
            <div key={p.name}>
              <div className="relative">
                <Media src={p.src} ratio="1/1" />
                <span className="absolute top-2 left-2 inline-flex h-5 items-center gap-1 rounded-full bg-white/90 px-1.5 text-[10px] font-semibold text-[#250B03]">
                  <Lock size={9} />
                  Locked
                </span>
              </div>
              <div className="mt-1.5 text-[13px] font-semibold">{p.name}</div>
              <div className="text-[11px] text-[#6F6C6C]">{p.n} reference photos</div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="People" hint="Presenters and models the Agent can cast. Face and voice stay the same in every video.">
        <div className="flex gap-3">
          <div className="w-[160px]">
            <div className="relative">
              <Media src={IMG.presenter} ratio="1/1" />
              <span className="absolute top-2 left-2 inline-flex h-5 items-center gap-1 rounded-full bg-white/90 px-1.5 text-[10px] font-semibold">
                <Lock size={9} />
                Locked
              </span>
            </div>
            <div className="mt-1.5 text-[13px] font-semibold">Ava · presenter</div>
            <div className="text-[11px] text-[#6F6C6C]">Voice Kiki · 5 photos</div>
          </div>
          {canEdit ? (
            <button type="button" className="flex aspect-square w-[160px] flex-col items-center justify-center gap-1 rounded-lg bg-[#F5F5F5] text-[12px] font-medium text-[#6F6C6C]">
              <Plus size={16} />
              Add person
            </button>
          ) : null}
        </div>
      </Section>
    </div>
  );
}

function VoiceTab({ canEdit }: { canEdit: boolean }) {
  return (
    <div className="space-y-4">
      <Section title="Default voice" hint="Used for every voiceover unless a prompt asks for another voice." action={<EditBtn on={canEdit} />}>
        <div className="flex items-center gap-4 rounded-lg bg-[#FAFAFA] p-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-[#250B03] text-white">
            <Play size={14} fill="currentColor" />
          </span>
          <div className="w-[180px]">
            <div className="text-[14px] font-semibold">Kiki · warm, female</div>
            <div className="text-[12px] text-[#6F6C6C]">English (US) · speed 1.0x</div>
          </div>
          <div className="flex h-8 flex-1 items-center gap-[2px] overflow-hidden">
            {Array.from({ length: 70 }).map((_, i) => (
              <span key={i} className="w-[3px] shrink-0 rounded-full" style={{ height: 6 + Math.round(Math.abs(Math.sin(i * 1.7) * 12 + Math.sin(i * 0.45) * 7)), background: i < 22 ? "#FF5E1A" : "#D9D9D9" }} />
            ))}
          </div>
        </div>
      </Section>
      <Section title="Pronunciation" hint="How the voice should say brand and product words." action={canEdit ? <Btn kind="secondary" size="sm" icon={<Plus size={13} />}>Add word</Btn> : null}>
        <div className="overflow-hidden rounded-lg border border-[#E8E8E8]">
          {[
            ["LUMEA", "loo-MAY-uh"],
            ["Niacinamide", "nye-uh-SIN-uh-mide"],
            ["SPF 50", "S-P-F fifty"],
          ].map(([w, s], i) => (
            <div key={w} className={`flex h-11 items-center gap-4 px-4 text-[13px] ${i ? "border-t border-[#E8E8E8]" : ""}`}>
              <span className="w-[160px] font-semibold">{w}</span>
              <span className="flex-1 text-[#6F6C6C]">{s}</span>
              <IconBtn title="Preview">
                <Volume2 size={14} />
              </IconBtn>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function StyleTab({ canEdit, starter }: { canEdit: boolean; starter?: boolean }) {
  const attrs = [
    ["Pace", "2–3s shots, slow cuts"],
    ["Captions", "Bold white, lower third"],
    ["Key words", "Rose highlight"],
    ["Motion", "Slow push-ins"],
    ["Music", "Soft lo-fi, low volume"],
    ["Intro / outro", "Logo end card, 1.5s"],
  ];
  return (
    <div className="space-y-4">
      <Section title="How videos move" hint={starter ? undefined : "Read from 2 reference videos · Dec 3"} action={<EditBtn on={canEdit} />}>
        <div className="grid grid-cols-3 gap-3">
          {attrs.map(([k, v]) => (
            <div key={k} className="rounded-lg bg-[#FAFAFA] px-3 py-2.5">
              <div className="text-[11px] font-semibold text-[#9E9E9E]">{k}</div>
              <div className="mt-0.5 text-[13px] font-medium">{v}</div>
            </div>
          ))}
        </div>
      </Section>
      {starter ? null : (
        <div className="grid grid-cols-[1fr_1fr] gap-4">
          <Section title="Templates" hint="Titles, bars and cards added in editing — never baked into the AI video.">
            <div className="grid grid-cols-2 gap-2">
              {["Title card", "Lower third", "Offer bar", "End card"].map((t) => (
                <div key={t} className="rounded-lg border border-[#E8E8E8] p-2">
                  <div className="relative flex h-14 items-end overflow-hidden rounded bg-[#FBF4EC] p-1.5">
                    <span className="h-2 rounded-sm bg-[#C9707D]" style={{ width: t === "Offer bar" ? "100%" : t === "End card" ? "40%" : "60%" }} />
                  </div>
                  <div className="mt-1.5 text-[12px] font-medium">{t}</div>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Reference videos" action={canEdit ? <Btn kind="secondary" size="sm">Read style from a video</Btn> : null}>
            <div className="flex gap-3">
              <Media src={IMG.ugc1} video ratio="9/16" className="w-[96px]" />
              <Media src={IMG.ugc2} video ratio="9/16" className="w-[96px]" />
            </div>
          </Section>
        </div>
      )}
    </div>
  );
}

export function VersionsTab({ canRestore }: { canRestore: boolean }) {
  const rows = [
    ["v4", "Mia Chen", "Dec 12", "Accent changed to Sage; added Daily Dropper Oil", true],
    ["v3", "Mia Chen", "Dec 8", "Locked to LUMEA", false],
    ["v2", "Monica", "Dec 4", "Added voice Kiki and 3 pronunciations", false],
    ["v1", "Monica", "Dec 2", "Imported from lumea-skin.com", false],
  ] as const;
  return (
    <Section title="Versions" hint="Every save makes a new version. Videos keep the version they were made with.">
      <div className="overflow-hidden rounded-lg border border-[#E8E8E8]">
        {rows.map(([v, by, d, what, cur], i) => (
          <div key={v} className={`flex h-12 items-center gap-4 px-4 text-[13px] ${i ? "border-t border-[#E8E8E8]" : ""}`}>
            <span className="w-8 font-semibold">{v}</span>
            <span className="flex-1">{what}</span>
            <span className="w-[160px] text-[#6F6C6C]">
              {by} · {d}
            </span>
            {cur ? <Tag tone="green">Current</Tag> : canRestore ? <Btn kind="ghost" size="sm" icon={<RotateCcw size={13} />}>Restore</Btn> : <span className="w-[76px]" />}
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- 屏 1:Kit 详情 ---------- */

function DetailScreen({ state, setState }: ScreenProps) {
  const editing = state === "identity-edit";
  const tab = (editing ? "identity" : state) as TabId;
  return (
    <BrandPage>
      <KitList selected="lumea" />
      <KitDetail kit={KIT_BY_ID.get("lumea")!} tab={tab} setTab={(t) => setState(t)} editing={editing} setEditing={(v) => setState(v ? "identity-edit" : "identity")} />
    </BrandPage>
  );
}

export const detail: ScreenModule = {
  default: DetailScreen,
  spec: {
    states: [
      { id: "identity", label: "品牌身份：Logo / 颜色 / 字体" },
      { id: "identity-edit", label: "编辑中(保存会生成新版本)" },
      { id: "knowledge", label: "品牌知识与受众" },
      { id: "assets", label: "产品与人物(锁定参考图)" },
      { id: "voice", label: "声音：默认声音 + 读音" },
      { id: "style", label: "视频风格与模板" },
      { id: "versions", label: "版本记录" },
    ],
    feature: [
      "入口：左侧导航新增一级入口「Brand Kit」(#111,从 My studio 拆出来，和 Assets 并列)。页面左边是 Kit 列表，分「Team Brand Kits」(团队自建)和「Starter styles」(官方预设，只读)；右边是选中 Kit 的详情。",
      "一套 Kit = 一个品牌 / 客户(#54)。详情按六个分区组织，合并了 Ryan 稿和 onboarding 的 Brand DNA：① 品牌身份(Logo 多版本、带角色的颜色、标题 / 正文字体) ② 品牌知识与受众(品牌简介、语气、卖点、受众、国家、语言、品类) ③ 产品与人物(锁定参考图，#11 / #97) ④ 声音(默认声音 + 读音词典) ⑤ 视频风格与模板(节奏、字幕、关键词、运镜、音乐、片头片尾 + 参考视频) ⑥ 版本。",
      "颜色要标角色(Primary / Secondary / Accent / Background / Text),Agent 据此决定颜色放在哪，而不是随便取色。Logo 规则写在分区说明里：右下角 6% 宽，AI 不重画 Logo,生成后叠加。",
      "产品和人物的参考图带「Locked」标记：Agent / Canvas 生成时原样作为参考，包装、标签文字、人脸不能改；人物绑定声音。",
      "顶部按钮：History(跳到版本分区)、Duplicate(复制一份，可改名给另一个客户用)、Use in Agent(打开 Super Agent 新会话并带上这套 Kit)。",
      "编辑：未锁定的 Kit 团队成员都能改。点分区右上角 Edit 进入编辑，底部出现保存条，写明「保存会生成 v5,已做好的视频仍用 v4」。",
      "版本：每次保存一个版本，列出谁、何时、改了什么；已生成的视频记住所用版本，改 Kit 不会影响旧视频(#54「换客户只影响之后生成」同理)。",
    ],
    edge: [
      "网站导入没拿到的字段显示为空分区 + 「Add」引导，不阻止保存；Agent 用到缺失字段时再追问(见 #20)。",
      "颜色最多 10 个、Logo 最多 5 个、产品 / 人物参考图每个最多 6 张(超过时按钮置灰并提示上限)。",
      "两人同时编辑：后保存的人提示「Mia saved v5 while you were editing」,可查看差异后覆盖或放弃。",
      "上传的 Logo 不是透明底：提示「Background detected — remove it?」,可一键去底(免费)。",
      "删除 Kit:有项目正在用时提示受影响的项目数量；锁定中的 Kit 不能删除，要先解锁。",
    ],
    refs: [
      { name: "Higgsfield Ads Studio · Brands", how: "Assets 下 Brands / Products / Avatars 三个并列入口，Brand 和产品、人物分开管理 → 我们把产品与人物放进同一套 Kit 的分区，按客户归拢。", shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-brands-empty.png" },
      { name: "Higgsfield 手动建 Kit 的字段", how: "品牌名、网址、Logo、标语、Selling points、Aesthetics、Fonts、Audience、Description、Socials → 我们的「品牌知识与受众」分区覆盖这些。", shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-manual-2.jpg" },
      { name: "HeyGen Brand System", how: "五个标签页：Brand Spec(颜色 + 字体按 Heading / Body / Caption 角色)、Assets、Logos(主版 + 备用)、Motion、Avatars;另有 Brand Glossary 管读音 → 我们把读音放进 Kit 的声音分区，不用每次手选。" },
      { name: "Canva Brand Kit", how: "Logo / 颜色 / 字体 / Brand Voice / 模板，一个团队可多套 Kit 给不同客户。" },
    ],
  },
};

/* ---------- 屏 2:列表状态(空 / Starter / 套餐) ---------- */

/** 空状态：工作区还没有 Kit,直接放三个新建入口 */
export function EmptyKits({ onPick }: { onPick?: (k: "web" | "video" | "blank", url?: string) => void }) {
  return (
    <div className="flex flex-1 justify-center overflow-y-auto px-10 pt-[12vh]">
      <div className="w-[560px]">
        <h2 className="text-[24px] leading-8 font-bold text-balance">Set up your first Brand Kit</h2>
        <p className="mt-1.5 text-[14px] leading-5 text-pretty text-[#6F6C6C]">Save your logo, colors, fonts, products and voice once. Super Agent, Canvas and MCP use it on every video, so you stop re-explaining your brand.</p>
        <div className="mt-6">
          <NewKitOptions onPick={onPick} />
        </div>
      </div>
    </div>
  );
}

/** Free 用户没有 Brand Kit 页：点侧栏 Brand Kit 直接弹出产品的 pricing 弹窗(Monica 2026-12-14)。
    内容直接用 pricing 原型的标题、套餐卡片和权益，只在 Key Features 里加一行 Brand Kits(Ryan 定价表：Free / Starter ✗,Pro 1,Ultra 3) */
const BRAND_KIT_SECTIONS = V15_FEATURE_SECTIONS.map((section) => {
  if (section.title !== "Key Features") return section;
  const rows = [...section.rows];
  // 放在 Key Features 最后(Processing Speed 下面)
  rows.push({
    label: "Brand Kits",
    values: { free: { kind: "no" }, starter: { kind: "no" }, pro: { kind: "value", label: "1" }, ultra: { kind: "value", label: "3" } },
  });
  return { ...section, rows };
});

/** 按原因换 pricing 弹窗的标题和副标题 */
const PRICING_COPY = {
  locked: {
    title: "Upgrade to Pro to unlock Brand Kits",
    subtitle: "Save your logo, colors and brand voice once, and every video stays on brand. Pro includes 1 Brand Kit, Ultra includes 3.",
  },
  pro: {
    title: "Upgrade to Ultra for more Brand Kits",
    subtitle: "You've used {used} of 1 Brand Kit on Pro. Ultra includes up to 3.",
  },
  ultra: {
    title: "Upgrade to Enterprise for more Brand Kits",
    subtitle: "You've used {used} of 3 Brand Kits on Ultra. Enterprise lets your whole team share Brand Kits.",
  },
};

export function BrandKitPricingModal({
  onClose,
  reason = "locked",
  plan = "free",
  used,
}: {
  onClose?: () => void;
  reason?: "locked" | "limit";
  plan?: "free" | "pro" | "ultra";
  /** 已用套数，副标题里显示;不传按用满算 */
  used?: number;
}) {
  const state = usePricingState();
  const key = reason === "limit" && plan !== "free" ? plan : "locked";
  const base = PRICING_COPY[key];
  const copy = { ...base, subtitle: base.subtitle.replace("{used}", String(used ?? (key === "ultra" ? 3 : 1))) };
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25 p-6">
      <div className="relative max-h-full w-full max-w-[1280px] overflow-y-auto rounded-2xl bg-white px-8 pt-10 pb-8 shadow-[0_24px_60px_rgba(26,26,46,0.28)]">
        <div className="absolute top-4 right-4">
          <IconBtn title="Close" onClick={onClose}>
            <X size={18} />
          </IconBtn>
        </div>
        <FeatureSectionsProvider value={BRAND_KIT_SECTIONS}>
          <PricingHeader cycle={state.cards.cycle} onCycleChange={state.cards.setCycle} role="free" savingLabel="30% OFF" title={copy.title} subtitle={copy.subtitle} />
          <PlanCards region={state.cards} role={plan} showNoCardNote notes={V15_NOTES} monthlyCredits />
        </FeatureSectionsProvider>
      </div>
    </div>
  );
}

function ListScreen({ state, setState }: ScreenProps) {
  if (state === "empty")
    return (
      <BrandPage usage="No kits yet · Enterprise">
        <EmptyKits />
      </BrandPage>
    );
  if (state === "free")
    return <AgentFrame personal composer={<BkComposer />} overlay={<BrandKitPricingModal />} />;
  // starter
  return (
    <BrandPage>
      <KitList selected="minimal" />
      <KitDetail kit={KIT_BY_ID.get("minimal")!} tab={state === "starter-style" ? "style" : "identity"} setTab={(t) => setState(t === "style" ? "starter-style" : "starter")} />
    </BrandPage>
  );
}

export const list: ScreenModule = {
  default: ListScreen,
  spec: {
    states: [
      { id: "empty", label: "还没有 Kit(首次进入)" },
      { id: "starter", label: "官方 Starter style(只读)" },
      { id: "starter-style", label: "Starter style · 视频风格" },
      { id: "free", label: "Free 点 Brand Kit:弹出 pricing" },
    ],
    feature: [
      "首次进入(工作区还没有 Kit):空状态直接放三个新建入口(From website / From a video / Start blank),不用先点按钮再选。",
      "onboarding 时已经用网址提取过 Brand DNA 的用户，结果会自动存成第一套 Kit(new user onboarding 需求第 5 条),所以多数新用户进来看到的是已有 1 套 Kit,而不是空状态。",
      "Starter styles:官方预设的几种风格(Clean Minimal、Bold UGC、Luxury Editorial、Playful Pop),只有颜色、字体和视频风格，没有 Logo 和产品。只读，点「Duplicate to edit」复制成团队 Kit 后才能改。",
      "套餐(Ryan 稿)：Free / Starter 不可用：Free 用户没有 Brand Kit 页，点侧栏 Brand Kit 直接弹出 pricing 弹窗(停在当前页);个人空间 Pro 1 套、Ultra 3 套；团队空间(Team / Scale / Enterprise)全队共享(Ryan 定价表写「Shared」,没写数量),只有 Enterprise 能锁定给客户。顶栏显示用量：个人「2 of 3 kits · Ultra」，团队「Enterprise · shared with the team」。",
      "所有成员都能看到和使用工作区里的 Kit;没锁定的 Kit 成员都能改，锁定后只有 Admin 能改(见下一条)。",
    ],
    edge: [
      "降级(Ultra → Pro)后超出数量：已有 Kit 全部保留可用，但不能再新建；超出的 Kit 只读，提示「Upgrade to edit, or delete kits to stay within 1」。",
      "Starter style 被官方更新：已复制出来的团队 Kit 不跟着变。",
      "列表搜索无结果：显示「No kits match “xxx”」+ 新建按钮。",
    ],
    refs: [
      { name: "Higgsfield 空状态", how: "「Your brand in every ad」+ 一个 Set up brand 按钮，再进下一页选网址或手动 → 我们直接把三个入口放在空状态，少一步。", shot: "/prototypes/super-agent-brand-kit/refs/higgsfield-brands-empty.png" },
      { name: "Ryan 稿 v23", how: "左栏 Team Brand Kits / Starter styles 两组；Starter 只读，Duplicate to edit;页面按套餐 lockWrap「Brand Kit is on Pro and above」(我们改成直接弹 pricing);Pro 1 / Ultra 3 / Team 共享。" },
      { name: "HeyGen", how: "Brand System 只在付费套餐(Creator / Pro / Business / Enterprise)可用。" },
    ],
  },
};

/* ---------- 屏 3:锁定给客户 & 权限 ---------- */

/** 打开「Lock to client」的确认弹窗 */
export function LockConfirmModal({ onCancel, onConfirm }: { onCancel?: () => void; onConfirm?: () => void }) {
  return (
    <Modal
      title="Lock LUMEA Skincare to LUMEA?"
      width={500}
      onClose={onCancel}
      footer={
        <>
          <Btn kind="secondary" onClick={onCancel}>
            Cancel
          </Btn>
          <Btn kind="dark" icon={<Lock size={14} />} onClick={onConfirm}>
            Lock kit
          </Btn>
        </>
      }
    >
      <ul className="space-y-3 text-[14px] leading-5">
        {[
          ["Every LUMEA project uses this kit", "Including the 6 existing projects. New chats start with it."],
          ["Brand stays fixed", "Super Agent, Canvas and MCP can't change the logo, colors, fonts or voice."],
          ["Only Admins can edit", "Members can still use the kit. Every edit saves a new version."],
        ].map(([t, s]) => (
          <li key={t} className="flex gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FFF1E8] text-[#FF5E1A]">
              <Lock size={11} />
            </span>
            <span>
              <span className="font-semibold">{t}</span>
              <span className="block text-[13px] text-[#6F6C6C]">{s}</span>
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

function LockScreen({ state, setState }: ScreenProps) {
  const lumea = { ...KIT_BY_ID.get("lumea")!, locked: state !== "unlocked" && state !== "confirm" };
  const role: Role = state === "member" ? "member" : "admin";
  return (
    <BrandPage>
      <KitList selected="lumea" />
      <KitDetail kit={lumea} tab="identity" setTab={() => undefined} role={role} locked={lumea.locked} onLock={() => setState(lumea.locked ? "unlocked" : "confirm")} />
      {state === "confirm" ? <LockConfirmModal onCancel={() => setState("unlocked")} onConfirm={() => setState("locked")} /> : null}
      {state === "locked" ? <Toast>Locked · LUMEA projects now use this kit</Toast> : null}
      {state === "member" ? (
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
    states: [
      { id: "unlocked", label: "未锁定(Admin 视角)" },
      { id: "confirm", label: "打开锁定：确认弹窗" },
      { id: "locked", label: "已锁定(Admin 视角)" },
      { id: "member", label: "已锁定(成员视角，只读)" },
    ],
    feature: [
      "「Lock to client」是 Enterprise 功能，只有 Admin 能看到开关。Kit 必须关联一个客户(Kit 的 Client 字段，对应 Projects 里的客户)才能锁定。",
      "打开锁定先弹确认，讲清三件事：该客户下所有项目(含已有项目)自动用这套 Kit;Super Agent / Canvas / MCP 不能改 Logo、颜色、字体、声音(#62 Brand lock);只有 Admin 能编辑，每次编辑存一个版本。",
      "锁定后：列表里该 Kit 显示锁图标，详情头部显示「Locked to LUMEA」;Agent 输入框里这套 Kit 的胶囊带锁，不能切换(见模块 3)。",
      "成员视角：顶部提示「Locked to LUMEA by an Admin」,所有 Edit 按钮隐藏，版本不能恢复；可以照常 Use in Agent;右下角「Ask an Admin」发一条修改请求给 Admin(站内通知)。",
      "解锁：Admin 关掉开关即可，不需要确认；解锁后已有项目继续用这套 Kit,但成员可以手动换。",
    ],
    edge: [
      "一个客户只能锁一套 Kit:锁第二套时提示「Pique is already locked to Pique Sportswear. Replace it?」。",
      "非 Enterprise 工作区：开关置灰，悬停提示「Lock to client is on Enterprise」+ Contact sales。",
      "Kit 没有关联客户：开关位置换成「Link a client to lock this kit」。",
      "Admin 被移除导致工作区没有 Admin:锁定的 Kit 保持锁定，由工作区 Owner 处理。",
    ],
    refs: [
      { name: "Canva Brand Controls", how: "管理员可限制颜色 / 字体只能用 Kit 里的、发布前需审批；文件夹开了控制后编辑器里不能换 Kit → 对应我们「锁定后 Agent 内不能切换 Kit」。" },
      { name: "Ryan 稿 v23", how: "kitlock 开关「Lock to client」+ Enterprise 标签；锁定文案「Every project tagged with this client must use this kit…Only Admins can change it; every edit is a new version」。" },
      { name: "HeyGen API", how: "别的工作区分享来的 Kit 可读可用但不能改(403 resource_access_denied),和我们成员只读的思路一致。" },
    ],
  },
};
