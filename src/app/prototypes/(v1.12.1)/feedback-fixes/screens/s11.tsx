"use client";

/* #11 跨镜头一致性:人物 / 产品 / 风格存成可复用的 Elements,用 @名称 引用;一个元素一次连多个镜头(master reference);
   产品元素可锁定 logo / 包装文字;生成后可选一致性检查;项目级设置(默认声音、色调、比例)新节点自动带上。 */

import { AlertTriangle, AudioLines, Check, Lock, Palette, Plus, Search, Settings2, UserRound, Video } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, Input, MEDIA, Media, Modal, Switch, Tag } from "../kit";
import { Pop, Segmented, VCurve } from "./_quality";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { useState } from "react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Elements 库 + 一个元素连多个镜头" },
    { id: "create", label: "新建元素：多张图 + 锁定 logo / 包装字" },
    { id: "check", label: "生成后一致性检查：Shot 3 人物走样" },
    { id: "project", label: "项目设置：默认声音 / 色调 / 比例" },
  ],
  feature: [
    "画布左侧新增 Elements 面板（左侧工具栏的人像图标打开），按 Characters / Products / Styles 分类，每个元素是「多张图 + 名称 + 描述」，人物元素可绑定一个声音。",
    "把元素拖到画布上成为 Element 节点；从它的输出点一次拖出多条线连到多个镜头（master reference），不用逐个镜头连参考图。镜头卡片下方显示引用的 @元素名；在 prompt 里输入 @ 也能直接引用，Agent 做多镜头方案时自动带上同一元素（包括 Auto-run 的第一个节点）。",
    "New element 弹窗：选类型 → 填名称 → 上传 2–8 张不同角度的图 → 描述；产品元素有「Keep exactly」，勾选 logo、包装文字等不能改动的部分，生成时作为硬约束。",
    "人物元素绑定声音（如 Mia 的克隆声音）：凡是这个人物说话的镜头自动用这个声音。",
    "顶栏 Project settings：默认声音、色调 / 风格、比例。新建的节点自动带上（Shot 4 卡片上可见来源），单个节点可以覆盖。",
    "Consistency check（项目设置里可开关，默认开）：生成后把镜头和引用的元素对比，差异大的镜头在卡片上提示「Mia looks different」，给 Regenerate（显示积分）和 Keep 两个选项。",
    "替换元素库里的产品图后，引用它的节点全部更新，并提示哪些镜头需要重出、预计积分。",
  ],
  edge: [
    "元素图片少于 2 张：可以保存，但提示「Add 3+ angles for better consistency」。",
    "上传的人物照片是真人：走 #35 真人肖像规则（提示授权或拦截）。",
    "所选模型不支持多参考图：节点上提示该元素只会用第一张图，并推荐支持多参考的模型。",
    "删除被引用的元素：确认弹窗列出引用它的节点数，删除后这些节点的 @ 标签变灰「Element removed」，不影响已生成的结果。",
    "一致性检查判断不了（元素只有 1 张图 / 镜头里没出现该元素）：不提示，也不扣分。",
  ],
  refs: [
    { name: "Kling", how: "Element Library：把人物 / 物体存成元素（多张图，3.0 Omni 还能从视频里提取外观和原声），生成时引用同一元素保持一致；元素可带声音，正好对应「人物绑定固定声音」。", url: "https://kling.ai/quickstart/klingai-element-library-3-user-guide", shot: "11-kling.png" },
    { name: "Kling", how: "角色一致性教程：用 1–4 张图选出主体（人、动物、物体）作为 Elements，跨镜头复用。", url: "https://kling.ai/quickstart/ai-video-character-consistency", shot: "11-kling-2.png" },
    { name: "即梦", how: "全能参考里用 @图片1 / @视频1 引用素材并说明用途，同一素材可在多条 prompt 里重复引用。照此用 @元素名 引用。", url: "https://jimeng.jianying.com/ai-tool/video/generate", shot: "11-jimeng.png" },
  ],
};

function ElementCard({ name, kind, sub, children, locked, voice }: { name: string; kind: string; sub: string; children: React.ReactNode; locked?: boolean; voice?: string }) {
  return (
    <div className="rounded-xl border border-[#E8E8E8] bg-white p-2">
      <div className="flex gap-2.5">
        <div className="w-[52px] shrink-0">{children}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[13px] font-semibold text-[#250B03]">
            <span className="truncate">{name}</span>
          </div>
          <div className="text-[11px] text-[#9E9E9E]">
            {kind} · {sub}
          </div>
          <div className="mt-1 flex flex-wrap gap-1">
            {locked ? (
              <Tag>
                <Lock size={10} /> Logo, label
              </Tag>
            ) : null}
            {voice ? (
              <Tag>
                <AudioLines size={10} /> {voice}
              </Tag>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShotNode({ x, title, src, video, refs, flag, onKeep }: { x: number; title: string; src?: string; video?: boolean; refs: string[]; flag?: boolean; onKeep?: () => void }) {
  return (
    <div className="absolute z-10" style={{ left: x, top: 92, width: 150 }}>
      <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
        <Video size={13} /> {title}
      </div>
      <div className={`relative overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)] ${flag ? "border-[#EB502D]" : "border-[#E8E8E8]"}`}>
        {src ? (
          <Media src={src} video={video} ratio="9/16" rounded="rounded-none" />
        ) : (
          <div className="flex flex-col items-center justify-center px-3 text-center" style={{ aspectRatio: "9/16" }}>
            <Video size={17} className="text-[#6F6C6C]" />
            <div className="mt-1.5 text-[12px] font-semibold">New shot</div>
            <div className="mt-2 flex flex-col items-center gap-1">
              <Tag>
                <AudioLines size={10} /> Mia
              </Tag>
              <Tag>
                <Palette size={10} /> Warm film
              </Tag>
              <Tag>9:16</Tag>
            </div>
            <div className="mt-2 text-[11px] leading-4 text-[#9E9E9E]">From project settings</div>
          </div>
        )}
        <div className="absolute top-1.5 left-1.5 flex flex-wrap gap-1 pr-1.5">
          {refs.map((r) => (
            <span key={r} className="inline-flex h-5 items-center rounded bg-white/95 px-1.5 text-[11px] font-semibold text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.1)]">
              @{r}
            </span>
          ))}
        </div>
        {flag ? (
          <div className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-white p-2 shadow-[0_1px_2px_rgb(0_0_0/0.1)]">
            <div className="flex items-center gap-1 text-[12px] font-semibold text-[#C93D1C]">
              <AlertTriangle size={12} /> Mia looks different
            </div>
            <div className="mt-0.5 text-[11px] leading-[14px] text-[#6F6C6C]">Face and hair don&apos;t match the element.</div>
            <div className="mt-1.5 flex flex-col gap-1">
              <Btn size="sm" kind="primary" className="h-7 w-full px-1.5 text-[11px]">
                Regenerate · 227
              </Btn>
              <Btn size="sm" kind="secondary" className="h-7 w-full px-2 text-[11px]" onClick={onKeep}>
                Keep this shot
              </Btn>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [type, setType] = useState<"character" | "product" | "pet" | "style">("product");
  const [keep, setKeep] = useState({ logo: true, label: true, cap: false });
  const [voice, setVoice] = useState("mia");
  const [look, setLook] = useState("warm");
  const [check, setCheck] = useState(true);
  const checkState = state === "check";

  return (
    <CanvasShell
      title="LUMEA × Mia Launch"
      hideRail
      toolbarExtra={
        <button
          type="button"
          onClick={() => setState(state === "project" ? "default" : "project")}
          className={`ml-2 inline-flex h-8 items-center gap-1.5 rounded-md border bg-white px-2.5 text-[12px] font-medium text-[#250B03] ${state === "project" ? "border-[#FF5E1A] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8]"}`}
        >
          <Settings2 size={13} /> Project
          <span className="text-[#9E9E9E]">· Voice Mia · Warm film · 9:16</span>
        </button>
      }
    >
      {/* 左侧 Elements 面板 */}
      <div className="absolute top-[68px] bottom-[16px] left-4 z-20 flex w-[256px] flex-col rounded-xl border border-[#E8E8E8] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
        <div className="flex items-center px-3 pt-3">
          <div className="text-[14px] font-bold text-[#250B03]">Elements</div>
          <Btn size="sm" kind="secondary" icon={<Plus size={13} />} className="ml-auto" onClick={() => setState("create")}>
            New
          </Btn>
        </div>
        <div className="px-3 pt-2.5">
          <Input placeholder="Search elements" icon={<Search size={13} />} className="h-8 text-[12px]" />
        </div>
        <div className="flex gap-3 border-b border-[#E8E8E8] px-3 pt-2.5 text-[12px] font-semibold">
          {["All", "Characters", "Products", "Styles"].map((t, i) => (
            <span key={t} className={`pb-2 ${i === 0 ? "border-b-2 border-[#FF5E1A] text-[#250B03]" : "text-[#6F6C6C]"}`}>
              {t}
            </span>
          ))}
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-3">
          <ElementCard name="LUMEA Serum" kind="Product" sub="4 photos" locked>
            <div className="grid grid-cols-2 gap-0.5 overflow-hidden rounded-md">
              {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4].map((s) => (
                <Media key={s} src={s} ratio="1/1" rounded="rounded-none" />
              ))}
            </div>
          </ElementCard>
          <ElementCard name="Mia" kind="Character" sub="5 photos" voice="Mia (clone)">
            <Media src={MEDIA.ugc2} video ratio="1/1" rounded="rounded-md" />
          </ElementCard>
          <ElementCard name="Ava" kind="Character" sub="3 photos" voice="Calm female">
            <Media src={MEDIA.puffer} ratio="1/1" rounded="rounded-md" />
          </ElementCard>
          <ElementCard name="Warm film" kind="Style" sub="Look · color tone">
            <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-md" />
          </ElementCard>
          <div className="mt-auto rounded-lg bg-[#F7F7F7] px-3 py-2 text-[12px] leading-[18px] text-[#6F6C6C]">Drag an element onto the canvas, or type @ in any prompt.</div>
        </div>
      </div>

      {/* 镜头 */}
      <ShotNode x={330} title="Shot 1 · Video" src={MEDIA.ugc2} video refs={["Mia", "LUMEA Serum"]} />
      <ShotNode x={500} title="Shot 2 · Video" src={MEDIA.serum2} refs={["LUMEA Serum"]} />
      <ShotNode x={670} title="Shot 3 · Video" src={checkState ? MEDIA.ugc1 : MEDIA.serum4} video={checkState} refs={["Mia", "LUMEA Serum"]} flag={checkState} onKeep={() => setState("default")} />
      <ShotNode x={840} title="Shot 4 · Video" refs={["Mia"]} />

      {/* 元素节点:一次连多个镜头 */}
      <VCurve from={[615, 500]} to={[405, 385]} hl />
      <VCurve from={[615, 500]} to={[575, 385]} hl />
      <VCurve from={[615, 500]} to={[745, 385]} hl />
      <div className="absolute z-10" style={{ left: 430, top: 474, width: 220 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <Lock size={12} /> LUMEA Serum · Element
        </div>
        <div className="rounded-xl border border-[#FF5E1A] bg-white p-2 ring-[3px] ring-[#FF5E1A]/12">
          <div className="grid grid-cols-4 gap-1">
            {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4].map((s) => (
              <Media key={s} src={s} ratio="1/1" rounded="rounded-md" />
            ))}
          </div>
          <div className="mt-2 text-[12px] leading-[18px] text-[#6F6C6C]">Pink glass dropper bottle, white cap, gold LUMEA wordmark.</div>
          <div className="mt-1.5 flex gap-1">
            <Tag>
              <Lock size={10} /> Logo
            </Tag>
            <Tag>
              <Lock size={10} /> Label text
            </Tag>
          </div>
        </div>
      </div>

      {/* 右侧：检查提示汇总 */}
      {checkState ? (
        <Pop x={1010} y={92} w={250} className="p-3">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#250B03]">
            <UserRound size={14} /> Consistency check
          </div>
          <div className="mt-2 flex flex-col gap-1.5 text-[12px]">
            {[
              ["Shot 1", true],
              ["Shot 2", true],
              ["Shot 3", false],
            ].map(([n, ok]) => (
              <div key={n as string} className="flex items-center justify-between">
                <span className="text-[#250B03]">{n as string}</span>
                {ok ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#10A239]">
                    <Check size={12} /> Matches
                  </span>
                ) : (
                  <span className="font-semibold text-[#C93D1C]">Mia differs</span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-2.5 border-t border-[#E8E8E8] pt-2.5 text-[11px] leading-4 text-[#9E9E9E]">Checks run after each shot. Turn off in Project settings.</div>
        </Pop>
      ) : null}

      {/* 项目设置 */}
      {state === "project" ? (
        <Pop x={330} y={60} w={360} className="z-40 p-4">
          <div className="text-[14px] font-bold text-[#250B03]">Project settings</div>
          <div className="mt-0.5 text-[12px] text-[#6F6C6C]">New nodes use these. Any node can override them.</div>
          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Default voice</div>
          <div className="mt-1.5">
            <DropdownSelect
              size="md"
              label="Default voice"
              value={voice}
              onChange={setVoice}
              options={[
                { value: "mia", label: "Mia (clone)", hint: "Bound to character Mia" },
                { value: "calm", label: "Calm female", hint: "English · US" },
                { value: "none", label: "No default voice" },
              ]}
            />
          </div>
          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Look</div>
          <div className="mt-1.5">
            <DropdownSelect
              size="md"
              label="Look"
              value={look}
              onChange={setLook}
              options={[
                { value: "warm", label: "Warm film", hint: "Style element · soft grain, warm highlights" },
                { value: "clean", label: "Clean studio" },
                { value: "none", label: "No default look" },
              ]}
            />
          </div>
          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Aspect ratio</div>
          <div className="mt-1.5">
            <Segmented
              value="9:16"
              options={[
                { v: "9:16", label: "9:16" },
                { v: "1:1", label: "1:1" },
                { v: "4:5", label: "4:5" },
                { v: "16:9", label: "16:9" },
              ]}
            />
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#E8E8E8] px-3 py-2.5">
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-[#250B03]">Consistency check</div>
              <div className="text-[12px] text-[#6F6C6C]">Flag shots that drift from their elements</div>
            </div>
            <Switch on={check} onClick={() => setCheck(!check)} />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Btn size="md" kind="secondary" onClick={() => setState("default")}>
              Cancel
            </Btn>
            <Btn size="md" kind="dark" onClick={() => setState("default")}>
              Save
            </Btn>
          </div>
        </Pop>
      ) : null}

      {/* 新建元素 */}
      {state === "create" ? (
        <Modal
          title="New element"
          subtitle="Save a product, character or style once and reuse it in every shot."
          width={560}
          onClose={() => setState("default")}
          footer={
            <>
              <Btn size="md" kind="secondary" onClick={() => setState("default")}>
                Cancel
              </Btn>
              <Btn size="md" kind="dark" onClick={() => setState("default")}>
                Save element
              </Btn>
            </>
          }
        >
          <div className="text-[12px] font-semibold text-[#6F6C6C]">Type</div>
          <div className="mt-1.5">
            <Segmented
              value={type}
              onChange={setType}
              options={[
                { v: "character", label: "Character" },
                { v: "product", label: "Product" },
                { v: "pet", label: "Pet" },
                { v: "style", label: "Style" },
              ]}
            />
          </div>
          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Name</div>
          <Input value="LUMEA Serum" focused className="mt-1.5 h-9" />
          <div className="mt-3 flex items-center text-[12px] font-semibold text-[#6F6C6C]">
            Photos <span className="ml-1.5 font-medium text-[#9E9E9E]">4 of 8 · different angles work best</span>
          </div>
          <div className="mt-1.5 grid grid-cols-5 gap-2">
            {[MEDIA.serum1, MEDIA.serum2, MEDIA.serum3, MEDIA.serum4].map((s) => (
              <Media key={s} src={s} ratio="1/1" className="border border-[#E8E8E8]" />
            ))}
            <span className="flex aspect-square flex-col items-center justify-center rounded-lg border border-[#E8E8E8] bg-[#F7F7F7] text-[11px] font-semibold text-[#6F6C6C]">
              <Plus size={16} />
              Add
            </span>
          </div>
          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Description</div>
          <div className="mt-1.5 rounded-md border border-[#E8E8E8] px-3 py-2 text-[13px] leading-5 text-[#250B03]">Pink glass dropper bottle with a white cap and a gold LUMEA wordmark on the label.</div>
          <div className="mt-3 flex items-center text-[12px] font-semibold text-[#6F6C6C]">
            Keep exactly <span className="ml-1.5 font-medium text-[#9E9E9E]">Never changed when generating</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {(
              [
                ["logo", "Logo"],
                ["label", "Label text"],
                ["cap", "Cap color"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setKeep({ ...keep, [k]: !keep[k] })}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-semibold ${keep[k] ? "border-[#250B03] bg-[#F5F5F5] text-[#250B03]" : "border-[#E8E8E8] text-[#6F6C6C]"}`}
              >
                {keep[k] ? <Check size={13} /> : <Plus size={13} />}
                {l}
              </button>
            ))}
          </div>
        </Modal>
      ) : null}
    </CanvasShell>
  );
}
