"use client";
/* #24 Canvas 基础可用性：项目名可改、显示本项目积分、工具栏移入展开文字、节点用名字不显示 ID、
   拖文件进画布有投放区且落点避让、Add node 菜单统一并在「+」连出时置灰接不上的类型 */
import { useEffect, useRef, useState } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { CreditIcon, Logo, Media, MEDIA } from "../kit";
import { AddNodeMenu, Board, EmptyBody, Node, NODE_ICON, Wire } from "./_canvas";
import type { RailItem } from "./_canvas";
import { AudioLines, Box, ChevronDown, ChevronLeft, ChevronRight, Folder, Image as ImageIcon, Mic, MousePointerClick, ReceiptText, Pencil, Upload, UserRound, Video, Workflow, X } from "lucide-react";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "默认", board: false },
    { id: "rename", ui: false, label: "新建项目仍默认 Untitled；项目名旁加铅笔图标，提示用户可以改名；用 Canvas Agent 做的时候，Agent 会自动给项目命名。", problem: "① 项目默认名：新建项目都叫 Untitled，My Projects 11 个里 6 个叫 Untitled" },
    { id: "more", ui: false, label: "不做界面，在后台把节点 ID 隐藏，节点标题上方不再显示 ID。", problem: "② 节点标题：标题上方一直显示 18 位 ID（如 386466027055214592）" },
    { id: "rail", label: "收起：照即梦去掉「+」菜单，每类节点一个按钮，平时只有图标", problem: "③ 左侧工具栏：7 个按钮只有图标，要逐个悬停才知道是什么" },
    { id: "railopen", label: "展开：鼠标移到工具栏上，整列浮出名称；点任一按钮直接在空位新建该节点", problem: "③ 左侧工具栏：7 个按钮只有图标，要逐个悬停才知道是什么" },
    { id: "credits", label: "照即梦：项目名旁加「Overview」（小票图标），点击或悬停展开，像小票——每类节点花了多少积分（0 积分的类型不出现），底部合计本项目总积分，点进项目信息弹窗", problem: "④ 项目积分：顶栏只有账户余额，看不到本项目花了多少积分" },
    { id: "analytics", label: "项目信息弹窗（照即梦）：上面基础信息（所有者头像、创建、最新修改、节点数），下面积分消耗——总积分、总任务数，按模型列任务数、积分和占比，底部「View credit details」进积分明细；只显示积分，不显示金额", problem: "④ 项目积分：顶栏只有账户余额，看不到本项目花了多少积分" },
    { id: "analyticsruns", label: "积分明细（照即梦「积分信息」）：标题旁写共几个任务、消耗多少积分；表格照产品现有积分明细：成员、任务、类型（Consumed / Refunded）、时间、积分（扣红退绿）", problem: "④ 项目积分：顶栏只有账户余额，看不到本项目花了多少积分" },
    { id: "empty", label: "空画布的提示里加一句：可以直接把图片、视频、音频拖进来", problem: "⑤ 拖文件进画布：Ryan 提醒要支持把文件直接拖进画布" },
    { id: "add", ui: false, label: "不做界面：双击画布的菜单补上 3D Studio，和左侧工具栏同一套类型；Video Combiner 在 Video Editor 上线后下线，不用再补。", problem: "⑥ 加节点菜单：左侧 Add node 和双击画布的菜单不一致（缺 3D Studio / Video Combiner）" },
  ],
  feature: [
    "项目默认名：新建项目仍叫 Untitled；项目名旁加铅笔图标提示可以改名，点名字直接编辑；用 Canvas Agent 做的时候，Agent 会自动给项目命名。",
    "本项目积分：项目名右边加「Overview」下拉按钮(照即梦)，点开顶部写本项目节点总数，下面按类型列出节点数(Image / Video / Audio / 3D / Avatar / Voice)；底部「Credits used」直接显示本项目已用积分，点进积分大屏。",
    "项目信息弹窗(照即梦「项目信息」):Overview 小票底部「Total credits」点进。上面基础信息：所有者(头像)、创建时间、最新修改、节点数。下面积分消耗：总积分(失败退回的不计入)、总任务数(视频 / 图片各几条)；Credits by model 按模型 + 规格列任务数、积分、占比。只显示积分，不显示金额。右下「View credit details」进积分明细：标题旁写共几个任务、消耗多少积分，表格照产品现有积分明细样式：成员、任务、类型(Consumed 扣 / Refunded 失败退回)、时间、积分(扣红退绿)，底部翻页。",
    "后台要求：所有生成任务（Canvas 节点、Canvas Agent、MCP）都要写入所属项目 ID，项目积分才能统计全；MCP 调用没有指定项目时归到「No project」，不算进任何项目。",
    "左侧工具栏照即梦：去掉渐变「+」和二级菜单，每类节点直接一个按钮：Image / Video / Audio Generator、3D Studio、Avatar、Voice，分隔线下是 Workflows、Assets、Upload。平时只有图标；鼠标移入 → 整列名称浮在白色渐隐底上，移出收回。",
    "点工具栏任一节点按钮 → 直接在当前视野的空位新建该节点并选中（橙框闪约 2 秒），不再先弹菜单；点 Upload → 直接调起系统文件选择器，支持画布现有的全部媒体类型（图片、视频、音频），格式和现在一致，按文件类型建节点。",
    "加节点菜单不做界面：双击画布弹出的菜单补上 3D Studio，和左侧工具栏同一套类型；Video Combiner 在 Video Editor 上线后下线，不用再补。",
    "节点 ID 不做界面：在后台把节点 ID 隐藏，节点标题上方不再显示。",
    "UAT 已支持把文件拖进画布，但没有任何地方告诉用户。空画布的提示（原来只写双击画布、用下方模板）加一句「Upload or drag & drop images, videos and audio onto the canvas.」，和上一句一样用灰字；「Upload」带图标和下划线，点击直接调起系统文件选择器；画布有节点后提示和模板一起消失。",
  ],
  edge: [
    "拖入不支持的文件（如 .pdf）→ 顶部 toast「PDF files aren't supported」，不创建节点。",
    "一次拖入超过 20 个文件 → 只加前 20 个，提示「Added 20 of 26 files. Add the rest from Assets.」。",
    "拖到已有节点上（而不是空白处）→ 该节点高亮，松手 = 替换该节点的素材，不新建节点。",
    "本项目积分只统计成功扣费的生成；失败退回的积分不计入。",
  ],
  refs: [
    {
      name: "即梦",
      how: "画布左侧工具栏鼠标移入整列淡入文字；双击画布和工具栏「+」是同一份节点清单；从节点「+」连出时接不上的类型置灰；新节点自动命名为「视频 1」；发送键旁显示本次积分。我们的工具栏展开、统一菜单、置灰和命名都照它。",
      url: "https://jimeng.jianying.com/ai-tool/home", shot: "24-jimeng.png",
    },
    {
      name: "Freepik Spaces",
      how: "把文件直接拖进 Space 即生成对应类型的节点；空白处右键、「+」按钮打开同一个 node picker。我们的拖入建节点和统一菜单参照它。",
      url: "https://www.freepik.com/ai/docs/your-first-space",
      shot: "24-freepik.png",
    },
    {
      name: "Krea Nodes",
      how: "从节点连接点拖出时只列出能接上的节点类型。我们「+」连出时置灰不兼容类型参照它。",
      url: "https://www.krea.ai/docs/user-guide/features/nodes",
    },
  ],
};

const IMG = { x: 170, y: 140, w: 240 }; // 4:5 → 300
const S1 = { x: 520, y: 140, w: 200 };
const S2 = { x: 820, y: 140, w: 200 };
const CARD_H = 300;
const MID = 140 + 26 + 150;

/** 空画布下方的工作流模板(照 UAT) */
const EMPTY_TEMPLATES = [
  { name: "Aurelia Brand Commercial Template", src: MEDIA.serum1 },
  { name: "Velvet Crumb Cream Cake", src: MEDIA.poster },
  { name: "DEUCE Tennis Club", src: MEDIA.puffer },
];

const NODE_COUNTS = [
  { k: "Image", n: 24, icon: <ImageIcon size={15} /> },
  { k: "Video", n: 46, icon: <Video size={15} /> },
  { k: "Audio", n: 2, icon: <AudioLines size={15} /> },
  { k: "3D", n: 1, icon: <Box size={15} /> },
  { k: "Avatar", n: 1, icon: <UserRound size={15} /> },
  { k: "Voice", n: 1, icon: <Mic size={15} /> },
];
const NODE_TOTAL = NODE_COUNTS.reduce((a, r) => a + r.n, 0);
/** 小票行名：数量 + 类型 */
const NODE_NOUN: Record<string, [string, string]> = { Image: ["image", "images"], Video: ["video", "videos"], Audio: ["audio", "audio"], "3D": ["3D model", "3D models"], Avatar: ["avatar", "avatars"], Voice: ["voice", "voices"] };
const nodeLabel = (k: string, n: number) => `${n} ${NODE_NOUN[k][n === 1 ? 0 : 1]}`;
/** 每类节点花的积分(小票明细);音频 / 3D / 数字人 / 配音节点都是上传或未生成，0 积分 */
const TYPE_CREDITS: Record<string, number> = { Image: 491, Video: 18390 };

/** 占比色：同一支品牌橙由深到浅，图例和条形一一对应 */
const CREDIT_TYPES = [
  { k: "Video", model: "Seedance 2.5", runs: 46, c: 18390, tone: "#FF5E1A" },
  { k: "Image", model: "Nano Banana 2", runs: 23, c: 483, tone: "#FFA275" },
  { k: "Image", model: "GPT Image 2.5 Sunburst", runs: 1, c: 8, tone: "#FFD2BC" },
];
const CREDIT_TOTAL = CREDIT_TYPES.reduce((a, r) => a + r.c, 0);
const RUN_TOTAL = CREDIT_TYPES.reduce((a, r) => a + r.runs, 0);
const share = (c: number) => { const p = (c / CREDIT_TOTAL) * 100; return p < 0.1 ? "<0.1%" : p.toFixed(1) + "%"; };

/** 成员头像：照产品现有积分明细，彩色圆角方块 + 名字首字母 */
const PEOPLE: Record<string, string> = { "Alex Chen": "#0F5B3F", "Mia Wong": "#3B4FA8" };
function MemberAvatar({ name }: { name: string }) {
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] text-[11px] font-bold text-white" style={{ background: PEOPLE[name] ?? "#6F6C6C" }}>
      {name[0]}
    </span>
  );
}

/** 积分明细：Consumed 扣、Refunded 退(失败任务退回) */
const CREDIT_LOG = [
  { who: "Alex Chen", type: "Consumed", t: "2026-11-26 16:40", task: "Video · Seedance 2.5 · 10s", c: -347 },
  { who: "Alex Chen", type: "Consumed", t: "2026-11-26 16:22", task: "Video · Seedance 2.5 · 10s", c: -347 },
  { who: "Mia Wong", type: "Refunded", t: "2026-11-26 16:01", task: "Video · Seedance 2.5 · 10s", c: 347 },
  { who: "Mia Wong", type: "Consumed", t: "2026-11-26 15:58", task: "Video · Seedance 2.5 · 10s", c: -347 },
  { who: "Alex Chen", type: "Consumed", t: "2026-11-25 18:05", task: "Image · Nano Banana 2 · 2K", c: -21 },
  { who: "Mia Wong", type: "Consumed", t: "2026-11-25 15:31", task: "Image · Nano Banana 2 · 2K", c: -21 },
  { who: "Alex Chen", type: "Consumed", t: "2026-11-12 17:47", task: "Image · GPT Image 2.5 Sunburst", c: -8 },
  { who: "Mia Wong", type: "Consumed", t: "2026-11-12 17:12", task: "Image · Nano Banana 2 · 2K", c: -21 },
];

/** Overview 下拉对齐顶栏按钮左缘 */
const OVERVIEW_LEFT = 294;

/* §P 控件写法：弹窗里统一 md 36 档 */
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2";
const ICON_BTN = `flex h-8 w-8 items-center justify-center rounded-md text-[#6F6C6C] transition-colors duration-150 hover:bg-[#F5F5F5] hover:text-[#250B03] active:bg-black/[.07] ${FOCUS}`;
const NUM = "text-right tabular-nums";

const fmt = (n: number) => n.toLocaleString();

/** 大屏弹窗外壳：白顶栏 + 浅灰内容区，盖在画布上 */
function PageShell({ fit, title, sub, inlineSub, onBack, onClose, actions, children }: { fit?: boolean; inlineSub?: string; title: string; sub: React.ReactNode; onBack?: () => void; onClose: () => void; actions: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      className="animate-in fade-in-0 absolute inset-0 z-50 flex items-center justify-center bg-[#250B03]/30 duration-200 motion-reduce:animate-none"
      onClick={(e) => (e.target === e.currentTarget ? onClose() : null)}
    >
      <div
        role="dialog"
        aria-label={title}
        className={`animate-in fade-in-0 zoom-in-[0.98] slide-in-from-bottom-1 flex ${fit ? "max-h-[760px]" : "h-[760px]"} w-[1100px] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_64px_-16px_rgb(37_11_3/0.32),0_2px_6px_rgb(37_11_3/0.06)] duration-200 ease-out motion-reduce:animate-none`}
      >
        <div className="flex shrink-0 items-center gap-2 px-8 pt-6 pb-4">
          {onBack ? (
            <button type="button" aria-label="Back" onClick={onBack} className={`-ml-2 ${ICON_BTN}`}>
              <ChevronLeft size={18} />
            </button>
          ) : null}
          <div className="min-w-0">
            <div className="flex items-baseline gap-3">
              <span className="truncate text-[18px] leading-6 font-bold text-[#250B03]">{title}</span>
              {inlineSub ? <span className="text-[14px] text-[#6F6C6C] tabular-nums">{inlineSub}</span> : null}
            </div>
            {sub ? <div className="mt-0.5 truncate text-[12px] leading-4 text-[#6F6C6C]">{sub}</div> : null}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <button type="button" aria-label="Close" onClick={onClose} className={`-mr-2 ml-1 ${ICON_BTN}`}>
              <X size={18} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-8 pb-6">{children}</div>
      </div>
    </div>
  );
}

/** 报价核心：按产出规格算单价(和 CREDIT_TYPES 总数对齐) */
const SPECS = [
  { out: "Video", model: "Seedance 2.5", spec: "10s · 1080p", runs: 30, c: 10410, tone: "#FF5E1A" },
  { out: "Video", model: "Seedance 2.5", spec: "15s · 1080p", runs: 16, c: 7980, tone: "#FF5E1A" },
  { out: "Image", model: "Nano Banana 2", spec: "2K", runs: 23, c: 483, tone: "#FFA275" },
  { out: "Image", model: "GPT Image 2.5 Sunburst", spec: "1K", runs: 1, c: 8, tone: "#FFD2BC" },
];
const VIDEO_RUNS = SPECS.filter((s) => s.out === "Video").reduce((a, s) => a + s.runs, 0);
const IMAGE_RUNS = RUN_TOTAL - VIDEO_RUNS;

/** 项目信息弹窗(照即梦):上面基础信息，下面本项目积分消耗，只显示积分 */
function ProjectAnalytics({ setState }: { setState: (id: string) => void }) {
  const LABEL = "text-[14px] text-[#6F6C6C]";
  const TILE = "rounded-xl bg-[#F5F5F5] px-5 py-3";
  const COLS = "grid grid-cols-[96px_1fr_160px_96px_128px_240px] gap-x-2";

  return (
    <PageShell fit title="Project info" sub={null} onClose={() => setState("default")} actions={null}>
      {/* 基础信息(照即梦):所有者、创建时间、最新修改，加节点数 */}
      <dl className="grid grid-cols-4 gap-6">
        {[
          {
            k: "Owner",
            v: (
              <span className="flex items-center gap-2">
                <MemberAvatar name="Alex Chen" />
                Alex Chen
              </span>
            ),
          },
          { k: "Created", v: "Oct 15, 2026, 13:45" },
          { k: "Last edited", v: "Dec 4, 2026, 16:40" },
          { k: "Nodes", v: `${NODE_TOTAL} nodes` },
        ].map((m) => (
          <div key={m.k}>
            <dt className={LABEL}>{m.k}</dt>
            <dd className="mt-1 flex h-6 items-center text-[14px] text-[#250B03] tabular-nums">{m.v}</dd>
          </div>
        ))}
      </dl>

      {/* 积分消耗 */}
      <div className="mt-6">
        <span className={LABEL}>Credits used</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-[#FFF4EE] px-5 py-3 ring-1 ring-[#FF5E1A]/20 ring-inset">
          <div className="text-[14px] text-[#6F6C6C]">Total credits</div>
          <div className="mt-1.5 flex items-center gap-2 text-[26px] leading-8 font-semibold text-[#250B03] tabular-nums">
            <CreditIcon size={20} />
            {fmt(CREDIT_TOTAL)}
          </div>
          <div className="mt-1.5 text-[12px] leading-6 text-[#6F6C6C]">Failed runs are refunded and not counted</div>
        </div>
        {[
          { k: "Total runs", v: String(RUN_TOTAL), note: `${VIDEO_RUNS} video · ${IMAGE_RUNS} image` },
        ].map((m) => (
          <div key={m.k} className={TILE}>
            <div className="text-[14px] text-[#6F6C6C]">{m.k}</div>
            <div className="mt-1.5 text-[26px] leading-8 font-semibold text-[#250B03] tabular-nums">{m.v}</div>
            <div className="mt-1.5 text-[12px] leading-6 text-[#6F6C6C]">{m.note}</div>
          </div>
        ))}
      </div>

      {/* 单价表：报价照「每次」两列算 */}
      <div className="mt-5 flex items-baseline">
        <span className={LABEL}>Credits by model</span>
      </div>
      <div className="mt-2 text-[14px]">
        <div className={`${COLS} h-9 items-center border-b border-[#F0F0F0] text-[12px] text-[#6F6C6C]`}>
          <span>Output</span>
          <span>Model</span>
          <span>Spec</span>
          <span className="text-right">Runs</span>
          <span className="text-right">Credits</span>
          <span className="pl-6">Share</span>
        </div>
        {SPECS.map((s) => {
          return (
            <div key={s.model + s.spec} className={`${COLS} h-9 items-center border-b border-[#F0F0F0]`}>
              <span className="flex items-center gap-1.5 text-[#6F6C6C]">
                {s.out === "Video" ? <Video size={14} /> : <ImageIcon size={14} />}
                {s.out}
              </span>
              <span className="text-[#250B03]">{s.model}</span>
              <span className="text-[#6F6C6C]">{s.spec}</span>
              <span className={`text-[#250B03] ${NUM}`}>{s.runs}</span>
              <span className={`font-semibold text-[#250B03] ${NUM}`}>{fmt(s.c)}</span>
              <span className="flex items-center gap-3 pl-6">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F0F0F0]">
                  <span className="block h-full rounded-full bg-[#FF5E1A]" style={{ width: `${Math.max((s.c / CREDIT_TOTAL) * 100, 0.8)}%` }} />
                </span>
                <span className="w-11 text-right text-[12px] text-[#6F6C6C] tabular-nums">{share(s.c)}</span>
              </span>
            </div>
          );
        })}
        <div className={`${COLS} h-9 items-center font-semibold text-[#250B03]`}>
          <span>Total</span>
          <span />
          <span />
          <span className={NUM}>{RUN_TOTAL}</span>
          <span className={NUM}>{fmt(CREDIT_TOTAL)}</span>
          <span />
        </div>
      </div>

      {/* 照即梦「查看积分明细 >」 */}
      <div className="mt-5 flex justify-end">
        <button type="button" onClick={() => setState("analyticsruns")} className={`flex items-center gap-0.5 rounded-sm text-[14px] font-semibold text-[#250B03] hover:underline hover:underline-offset-4 ${FOCUS}`}>
          View credit details
          <ChevronRight size={16} />
        </button>
      </div>
    </PageShell>
  );
}

/** 每次生成的明细 */
function CreditLog({ setState }: { setState: (id: string) => void }) {
  return (
    <PageShell
      title="Credit details"
      sub={null}
      inlineSub={`${RUN_TOTAL} runs · ${fmt(CREDIT_TOTAL)} credits used`}
      onBack={() => setState("analytics")}
      onClose={() => setState("default")}
      actions={null}
    >
      {/* 照产品现有积分明细：灰底表头、Consumed / Refunded 标签、扣红退绿，加一列任务 */}
      <div className="overflow-hidden rounded-xl border border-[#E8E8E8]">
        <div className="grid grid-cols-[1.1fr_1.5fr_120px_1fr_96px] gap-x-4 bg-[#F5F5F5] px-5">
          {["Member", "Task", "Type", "Date", "Credits"].map((h) => (
            <div key={h} className="flex h-11 items-center text-[14px] font-semibold text-[#250B03]">
              {h}
            </div>
          ))}
        </div>
        {CREDIT_LOG.map((r, i) => (
          <div key={i} className="grid h-12 grid-cols-[1.1fr_1.5fr_120px_1fr_96px] items-center gap-x-4 border-t border-[#F0F0F0] px-5 text-[14px]">
            <span className="flex items-center gap-2 text-[#250B03]">
              <MemberAvatar name={r.who} />
              {r.who}
            </span>
            <span className="text-[#250B03]">{r.task}</span>
            <span>
              <span className={`inline-flex h-5 items-center rounded-full px-2 text-[12px] font-semibold ${r.c < 0 ? "bg-[#FDECEA] text-[#D23F31]" : "bg-[#E3F4EA] text-[#1B7A4A]"}`}>{r.type}</span>
            </span>
            <span className="text-[#6F6C6C] tabular-nums">{r.t}</span>
            <span className={`font-semibold tabular-nums ${r.c < 0 ? "text-[#D23F31]" : "text-[#1B7A4A]"}`}>
              {r.c < 0 ? "-" : "+"}
              {fmt(Math.abs(r.c))}
            </span>
          </div>
        ))}
        <div className="flex h-12 items-center justify-center gap-6 border-t border-[#F0F0F0]">
          <button type="button" aria-label="Previous page" disabled className={`${ICON_BTN} disabled:pointer-events-none disabled:opacity-40`}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" aria-label="Next page" className={ICON_BTN}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

/** UAT 工具栏原样的「带 +」图标：圆角方框右上角留缺口放「+」 */
function PlusGlyph({ children }: { children: React.ReactNode }) {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-7" />
      <path d="M19 2v6M16 5h6" />
      {children}
    </svg>
  );
}
const VideoPlus = () => (
  <PlusGlyph>
    <path d="M10 9.5v5l4-2.5-4-2.5Z" />
  </PlusGlyph>
);
const AudioPlus = () => (
  <PlusGlyph>
    <path d="M8 11v3M10.5 9v7M13 10.5v4M15.5 12v1.5" />
  </PlusGlyph>
);
const ImgPlus = () => (
  <PlusGlyph>
    <circle cx="8.5" cy="9" r="1.5" />
    <path d="m21 15-4-4-10 10" />
  </PlusGlyph>
);

/** 照即梦：每类节点一个按钮，没有「+」菜单 */
const JM_RAIL: RailItem[] = [
  { k: "image", label: "Image Generator", icon: <ImgPlus /> },
  { k: "video", label: "Video Generator", icon: <VideoPlus /> },
  { k: "audio", label: "Audio Generator", icon: <AudioPlus /> },
  { k: "3d", label: "3D Studio", icon: <Box size={18} strokeWidth={1.6} /> },
  { k: "avatar", label: "Avatar", icon: <UserRound size={18} strokeWidth={1.6} /> },
  { k: "voice", label: "Voice", icon: <Mic size={18} strokeWidth={1.6} /> },
  { k: "workflows", label: "Workflows", icon: <Workflow size={18} strokeWidth={1.6} />, sepBefore: true },
  { k: "assets", label: "Assets", icon: <Folder size={18} strokeWidth={1.6} /> },
  { k: "upload", label: "Upload", icon: <Upload size={18} strokeWidth={1.6} />, note: "点击直接调起系统文件选择器，支持画布现有的全部媒体类型（图片、视频、音频），格式和现在一致。" },
];

export default function Screen({ state, setState }: ScreenProps) {
  const [title, setTitle] = useState("Summer Serum Launch");
  const inputRef = useRef<HTMLInputElement>(null);
  /* Overview:悬停也展开，移出按钮和下拉 150ms 后收起 */
  const hoverT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const byHover = useRef(false);
  const openOverview = () => {
    if (hoverT.current) clearTimeout(hoverT.current);
    if (state !== "credits") {
      byHover.current = true;
      setState("credits");
    }
  };
  /* 只收起悬停打开的；点击打开的(和评审画板上的静态画面)保持展开 */
  const leaveOverview = () => {
    if (!byHover.current) return;
    if (hoverT.current) clearTimeout(hoverT.current);
    hoverT.current = setTimeout(() => {
      byHover.current = false;
      setState("default");
    }, 150);
  };
  useEffect(() => {
    if (state === "rename") inputRef.current?.select();
  }, [state]);

  const titleSlot =
    state === "rename" ? (
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape" ? setState("default") : null)}
        maxLength={80}
        className="ml-1 h-9 w-[240px] rounded-lg border border-[#FF5E1A] bg-white px-3 text-[15px] font-bold text-[#250B03] ring-[3px] ring-[#FF5E1A]/12 outline-none"
      />
    ) : (
      <button
        type="button"
        onClick={() => setState("rename")}
        className="group ml-1 flex h-9 items-center gap-2 rounded-lg border border-[#E8E8E8] bg-white px-3 text-[15px] font-bold shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-[#F5F5F5]"
      >
        {title}
        <Pencil size={13} className="text-[#9E9E9E]" />
      </button>
    );


  return (
    <Board
      titleSlot={titleSlot}
      savedSlot={
        <>
          <button
            type="button"
            aria-expanded={state === "credits"}
            onClick={() => {
              /* 悬停已展开时点一下 = 固定展开；否则切换 */
              const pinned = byHover.current;
              byHover.current = false;
              if (hoverT.current) clearTimeout(hoverT.current);
              setState(state === "credits" && !pinned ? "default" : "credits");
            }}
            onMouseEnter={openOverview}
            onMouseLeave={leaveOverview}
            className={`ml-1 flex h-9 items-center gap-1.5 rounded-md pr-2 pl-2.5 text-[14px] font-semibold text-[#250B03] transition-colors duration-150 active:bg-black/[.07] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 focus-visible:outline-none ${state === "credits" ? "bg-black/[.06]" : "hover:bg-[#F5F5F5]"}`}
          >
            <ReceiptText size={15} className="text-[#6F6C6C]" />
            Overview
            <ChevronDown size={14} className={`text-[#6F6C6C] transition-transform duration-200 ${state === "credits" ? "rotate-180" : ""}`} />
          </button>
          <span className="h-3 w-px bg-[#E8E8E8]" />
          <span className="text-[12px] text-[#6F6C6C]">Saved</span>
        </>
      }
      rail={state === "railopen" ? "expanded" : "collapsed"}
      railItems={JM_RAIL}
      railNotes={state === "rail"}
      onRailAdd={(k) => (k === "video" ? setState("railadd") : null)}
      railMenu={state === "add" ? <AddNodeMenu hide={["timeline"]} title="Add node" style={{ left: 1050, top: 170 }} onPick={() => setState("default")} /> : null}
      onBgClick={() => setState("default")}
    >
      {state !== "empty" ? (
        <>
      <Wire from={[IMG.x + IMG.w + (state === "plus" ? 14 : 6), MID]} to={[S1.x - 6, MID]} />
      <Wire from={[S1.x + S1.w + 6, MID]} to={[S2.x - 6, MID]} />

      <Node
        {...IMG}
        title="Product · Serum bottle"
        icon={NODE_ICON.image}
        meta="serum.png"
        selected={state === "plus"}
        plus={state === "plus"}
        onPlus={() => setState("default")}
        onClick={() => setState("default")}
        z={state === "plus" ? 25 : 10}
      >
        <Media src={MEDIA.serum2} ratio="4/5" rounded="rounded-none" />
      </Node>
      <Node {...S1} title="Shot 1 · Video" icon={NODE_ICON.video} onClick={() => setState("default")}>
        <EmptyBody h={CARD_H} />
      </Node>
      <Node {...S2} title="Shot 2 · Video" icon={NODE_ICON.video} onClick={() => setState("default")}>
        <EmptyBody h={CARD_H} />
      </Node>
        </>
      ) : null}

      {/* 点工具栏 Video Generator：直接在右侧空位新建 */}
      {state === "railadd" ? (
        <Node x={1100} y={140} w={160} title="Shot 3 · Video" icon={NODE_ICON.video} selected flash>
          <EmptyBody h={240} />
        </Node>
      ) : null}


      {/* 本项目概览(照即梦「资产管理」下拉):上面按类型看节点数，下面两个入口 */}
      {state === "credits" ? (
        <div
          role="menu"
          onMouseEnter={openOverview}
          onMouseLeave={leaveOverview}
          className="animate-in fade-in-0 zoom-in-[0.98] slide-in-from-top-1 absolute z-40 w-[256px] rounded-xl border border-[#E8E8E8] bg-white p-1 shadow-[0_4px_12px_rgb(37_11_3/.08)] duration-150 motion-reduce:animate-none"
          style={{ left: OVERVIEW_LEFT, top: 56 }}
        >
          {/* 小票：「24 images」这样写数量+类型，右列积分；没花积分的类型不出现 */}
          <div className="grid grid-cols-[1fr_80px] items-baseline px-2.5 pt-2 pb-1.5 text-[12px] font-medium text-[#6F6C6C]">
            <span>Type</span>
            <span className="text-right">Credits</span>
          </div>
          {NODE_COUNTS.filter((r) => TYPE_CREDITS[r.k]).map((r) => {
            const c = TYPE_CREDITS[r.k];
            return (
              <div key={r.k} className="grid h-8 grid-cols-[1fr_80px] items-center px-2.5 text-[14px] text-[#250B03]">
                <span className="flex items-center gap-2.5">
                  <span className="text-[#6F6C6C]">{r.icon}</span>
                  {nodeLabel(r.k, r.n)}
                </span>
                <span className="text-right tabular-nums">{fmt(c)}</span>
              </div>
            );
          })}
          <div className="mx-2.5 my-1 h-px bg-[#E8E8E8]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => setState("analytics")}
            className="flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-[14px] font-semibold text-[#250B03] transition-colors duration-150 hover:bg-[#F5F5F5] focus-visible:bg-[#F5F5F5] focus-visible:outline-none"
          >
            Total credits
            <span className="ml-auto flex items-center gap-1.5 tabular-nums">
              <CreditIcon size={14} />
              {fmt(CREDIT_TOTAL)}
            </span>
            <ChevronRight size={15} className="-mr-1 text-[#9E9E9E]" />
          </button>
        </div>
      ) : null}

      {state === "analytics" ? <ProjectAnalytics setState={setState} /> : null}
      {state === "analyticsruns" ? (
        <CreditLog setState={setState} />
      ) : null}

      {/* 「+」连出：接不上的类型置灰 */}
      {state === "plus" ? (
        <AddNodeMenu
          hide={["timeline"]}
          title="Add next node"
          style={{ left: IMG.x + IMG.w + 28, top: 150 }}
          disabled={["up-image", "up-video", "up-audio", "gen-audio", "voice"]}
          onPick={() => setState("default")}
        />
      ) : null}

      {/* 空画布：照 UAT 现有提示，多加一句可以拖文件进来 */}
      {state === "empty" ? (
        <div className="absolute inset-0 z-[5] flex flex-col items-center justify-center pb-10">
          <MousePointerClick size={22} className="text-[#FF5E1A]" strokeWidth={1.8} />
          <p className="mt-3 text-[16px] font-semibold text-[#6F6C6C]">Double-click the canvas to start generating, or start with a workflow template below.</p>
          {/* 「Upload」可点：调起系统文件选择器 */}
          <p className="mt-1.5 flex items-center gap-1.5 text-[16px] font-semibold text-[#6F6C6C]">
            <button
              type="button"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 rounded-sm text-[#250B03] underline decoration-[#C9C9C9] underline-offset-4 transition-colors duration-150 hover:decoration-[#250B03] focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Upload size={16} />
              Upload
            </button>
            or drag &amp; drop images, videos and audio onto the canvas.
          </p>
          <div className="mt-7 flex gap-5">
            {EMPTY_TEMPLATES.map((t) => (
              <div key={t.name} className="w-[220px]">
                <div className="overflow-hidden rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
                  <Media src={t.src} ratio="4/3" rounded="rounded-none" />
                </div>
                <div className="mt-2 truncate text-[13px] font-semibold text-[#250B03]">{t.name}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

    </Board>
  );
}

/** 纯文字方案旁的小组件示意：① 项目名旁放铅笔图标，提示可以改名 */
export function Snippet({ id }: { id: string }) {
  if (id !== "rename") return null;
  return <RenameChip />;
}

function RenameChip() {
  const [name, setName] = useState("Untitled");
  const [draft, setDraft] = useState<string | null>(null);
  const save = () => {
    if (draft !== null) setName(draft.trim() || name);
    setDraft(null);
  };
  return (
    <div className="flex items-center gap-2 self-start rounded-xl bg-white p-3 shadow-[0_1px_4px_rgb(0_0_0/0.06)]" style={{ backgroundImage: "radial-gradient(#E3E3E3 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
      <Logo size={32} />
      {draft !== null ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={save}
          onKeyDown={(e) => (e.key === "Enter" ? save() : e.key === "Escape" ? setDraft(null) : null)}
          maxLength={80}
          className="ml-1 h-9 w-[240px] rounded-lg border border-[#FF5E1A] bg-white px-3 text-[15px] font-bold text-[#250B03] ring-[3px] ring-[#FF5E1A]/12 outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => setDraft(name)}
          className="group ml-1 flex h-9 items-center gap-2 rounded-lg border border-[#E8E8E8] bg-white px-3 text-[15px] font-bold text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-[#F5F5F5]"
        >
          {name}
          <Pencil size={13} className="text-[#9E9E9E] group-hover:text-[#250B03]" />
        </button>
      )}
    </div>
  );
}
