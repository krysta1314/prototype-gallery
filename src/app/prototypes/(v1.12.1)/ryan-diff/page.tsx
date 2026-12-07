"use client";

/* v1.12.1 反馈修复方案 × Ryan 12-02～12-07 新发文档：UI 对照。
   左边是我们的方案画面（feedback-fixes 截图），右边是 Ryan 可点原型（BuzzVideo Studio Prototype）的截图。
   纯评审页，不是产品界面，文案用中文。 */

import { useState } from "react";
import { ArrowUpRight, X } from "lucide-react";

const A = "/prototypes/ryan-diff";
const REVIEW = "/prototypes/feedback-fixes?j=";

type Shot = { src: string; cap: string };
type Row = {
  id: string;
  title: string;
  ours: string;
  ryan: string;
  todo: string;
  source: string;
  left?: Shot[];
  right?: Shot[];
};

/* ---------- 第一类：改动小，本期直接改 ---------- */
const FIX: Row[] = [
  {
    id: "21",
    title: "生成失败后重试：要不要再扣积分",
    ours: "失败卡片写「46 credits refunded」，但 Retry 按钮上又标 46 积分，重试要再扣。",
    ryan: "失败卡片写「No credits taken」，按钮是「Retry · free to try」，另给「换个模型 · 168 cr」和「跳过这步」。",
    todo: "Retry 改成免费：按钮写「Retry · free」；再加一个「换模型」的选项。",
    source: "Studio Prototype · 失败重试场景；PRD §9",
    left: [{ src: "o21-failed", cap: "我们 #21：失败后 Retry 标 46 积分" }],
    right: [{ src: "r21-session", cap: "Ryan：Retry · free to try / Switch to Wan 3.0 Prime / Skip this step" }],
  },
  {
    id: "28",
    title: "版本保留几个",
    ours: "#28 每个节点至少留 5 个版本，超出自动移除；#21 又写最多留 10 个，两条自相矛盾。",
    ryan: "节点里直接列 v1 v2 v3，写「Retakes stay inside this node. Restoring is free.」，所有版本都保留。",
    todo: "#21、#28 统一改成全部保留，恢复免费；去掉「超出自动移除」。",
    source: "Studio Prototype · Canvas 右侧面板；PRD §7",
    left: [{ src: "o28-strip", cap: "我们 #28：版本条（写了至少留 5 个）" }],
    right: [{ src: "r-inspector", cap: "Ryan：右侧面板 Versions v1 v2 v3，恢复免费" }],
  },
  {
    id: "48",
    title: "什么时候先报价",
    ours: "单次超过 500 积分才先报价。",
    ryan: "PRD：只要重出超过一个镜头就先提醒。原型里会话右侧常驻「264 cr spent so far of about 348 cr」。",
    todo: "触发条件改成「重出超过一个镜头，或超过 500 积分」满足其一；会话累计照 Ryan 加上「预计总共多少」。",
    source: "PRD §7；Studio Prototype · Live session 右栏",
    left: [{ src: "o48-warn", cap: "我们 #48：报价卡（超过 500 积分才出）" }],
    right: [{ src: "r48-credits", cap: "Ryan：会话右栏 Credits，已花 / 预计总数" }],
  },
  {
    id: "46",
    title: "Avatars：照片张数、标签顺序、本人同意",
    ours: "创建时脸部照片 1–5 张；标签 My Avatars 排第一；没有本人同意这一步。",
    ryan: "Avatar library 排第一，然后 My avatars、Create；脸部 3–10 张；创建四步：Upload photos → Check & consent → Voice → Create。",
    todo: "张数改 3–10（全身 2–5）；标签顺序照 Ryan；加 Check & consent 一步。",
    source: "Studio Prototype · Avatars；PRD §12",
    left: [{ src: "o46-create", cap: "我们 #46：创建（1–5 张，无同意步骤）" }],
    right: [
      { src: "r46-create", cap: "Ryan：Drop 3–10 face photos，四步含 Check & consent" },
      { src: "r46-library", cap: "Ryan：Avatar library 排第一" },
    ],
  },
  {
    id: "17",
    title: "演示数据正好是 Ryan 报的 bug",
    ours: "授权页里个人空间写「Ultra」，同时积分是 0。",
    ryan: "计费 UAT 第 1 条：0 积分还显示「You're on the Ultra plan」是 bug。计费文档：0 积分要能直接去充值。",
    todo: "换演示数据（比如 Free · 0）；0 积分那一行加「Top up credits」链接。",
    source: "Billing UAT（12-05）第 1 条；计费新功能 B1、B4",
    left: [{ src: "o17-zero", cap: "我们 #17：Ultra + 0 积分" }],
  },
  {
    id: "07",
    title: "积分不足的按钮文案不统一",
    ours: "#07 / #25 / #29 写「Get more credits」，#32 写「Get credits」，#21 写「Top up」。",
    ryan: "计费文档和原型统一写「Top up credits」，直接打开充值页；团队成员看到「Ask an Admin to top up」。",
    todo: "全部改成「Top up credits」，团队成员改「Ask an Admin to top up」。",
    source: "计费新功能 B1、§5；Billing & Credits Redesign 画板 1",
  },
  {
    id: "23",
    title: "Agent 转 Canvas 的按钮名",
    ours: "「Open all in Canvas」。",
    ryan: "「Build in Canvas」，点了直接开始自动跑。",
    todo: "按钮改名「Build in Canvas」。",
    source: "PRD §18",
    left: [{ src: "o23-default", cap: "我们 #23：Open all in Canvas" }],
  },
  {
    id: "30",
    title: "参考图的角色",
    ours: "只有 First frame / Last frame / Reference 三种。",
    ryan: "分四种：First frame、Last frame、Product reference、Character reference。",
    todo: "Reference 拆成 Product reference 和 Character reference。",
    source: "PRD §4",
    left: [{ src: "o30-role", cap: "我们 #30：角色菜单" }],
  },
  {
    id: "40",
    title: "合成器的叫法",
    ours: "#40 写「接到 Video Combiner」，#24 写「Video Editor 上线后下线」，#03 写「在 Editor 里合成」。",
    ryan: "PRD 统一叫 Timeline（原型里 Video Combiner 节点喂给底部 Timeline）。",
    todo: "三条统一叫法（Timeline 的形态见第二类 #12）。",
    source: "PRD §1",
  },
  {
    id: "47",
    title: "3D Studio 下滑提示的文案",
    ours: "「My projects & templates」。",
    ryan: "PRD：首屏显示「Your projects」和「Templates」，或给明显的下滑提示。",
    todo: "文案改「Your projects & templates」。",
    source: "PRD §13",
    left: [{ src: "o47-home", cap: "我们 #47：下滑提示" }],
  },
];

/* ---------- 第二类：要 Ryan 定 ---------- */
const ASK: Row[] = [
  {
    id: "22",
    title: "Agent 侧栏按什么分组",
    ours: "按 Canvas 的 Project Tag 分组（LUMEA Skincare / Northwind Coffee …），明确不另做「客户」。#48 刚接上这个侧栏。",
    ryan: "侧栏分 PROJECTS / RECENT 两段；输入框下有项目选择器「Kai Cutlery HK · Q1」。",
    todo: "要 Ryan 定：按 Project 还是按 Tag？如果 #41 Projects 本期上，#22 改按 Project，Tag 当筛选。",
    source: "Studio Prototype · Marketing Agent；PRD §16",
    left: [{ src: "o22-default", cap: "我们 #22：按 Tag 分组" }],
    right: [{ src: "r22-agent", cap: "Ryan：PROJECTS / RECENT + 输入框项目选择器" }],
  },
  {
    id: "41",
    title: "Project 项目页结构",
    ours: "三栏：Reference files / Chats & canvases / Project memory。",
    ryan: "顶部「New chat in this project」输入框（可开成画布）；下面 Chats / Canvases / Outputs 三个标签；右栏 Instructions（Admin 写的常驻规则）、Project skills、Files（带容量条）、Project memory。",
    todo: "要 Ryan 定本期做到哪一步：Instructions、Outputs、容量条要不要本期补。",
    source: "Studio Prototype · Projects；PRD §16",
    left: [{ src: "o41-default", cap: "我们 #41：项目页" }],
    right: [{ src: "r41-project", cap: "Ryan：项目页" }],
  },
  {
    id: "41b",
    title: "Project 成员角色",
    ours: "Admin / Viewer 两档（另有 Owner），Viewer 能发起自己的对话 / 画布。",
    ryan: "Admin / Member / Viewer 三档：Member 能对话、开画布、纠正、建议文件；Viewer 只读，没有输入框。",
    todo: "我们的 Viewer 其实等于 Ryan 的 Member。要 Ryan 定：是否加 Member 一档。",
    source: "Studio Prototype · Share project；PRD §16",
    left: [{ src: "o41-share", cap: "我们 #41：共享弹窗" }],
    right: [{ src: "r41-share", cap: "Ryan：Share project 三档角色" }],
  },
  {
    id: "42",
    title: "Memory 怎么存",
    ours: "Agent 先弹「Save to memory?」卡片，用户勾选后点 Save 才存。",
    ryan: "Agent 直接存，消息下出现「Project memory updated · Manage」，可撤销。",
    todo: "交互方向相反。要 Ryan 定：先问再存，还是自动存 + Undo。",
    source: "Studio Prototype · Live session；PRD §15",
    left: [{ src: "o42-default", cap: "我们 #42：先问「Save to memory?」" }],
    right: [{ src: "r21-session", cap: "Ryan：直接存，出「Project memory updated · Manage」" }],
  },
  {
    id: "42b",
    title: "Memory 设置页",
    ours: "一个总开关「Use memory」，下面 Personal / Team · PressLogic 两个标签。",
    ryan: "左 Personal memory（三个开关：Reference saved memories / Reference chat history / Use personal memory in shared projects）；右 Project memory；底部写 Agent 读取顺序。没有「Team 记忆」。",
    todo: "要 Ryan 定：Team 记忆是否改成 Project memory，开关是否照三个做。",
    source: "Studio Prototype · Memory；PRD §15",
    left: [{ src: "o42-settings", cap: "我们 #42：设置页" }],
    right: [{ src: "r42-memory", cap: "Ryan：Memory 页" }],
  },
  {
    id: "43",
    title: "素材怎么归类",
    ours: "另做一套文件夹树（客户 / 品牌 / Campaign）。",
    ryan: "Assets 不做文件夹，用「All projects」下拉按项目筛选，另分 My Assets / Team Assets。",
    todo: "要 Ryan 定：文件夹还要不要，还是直接用 Project 归类。",
    source: "Studio Prototype · Assets；PRD §8、§16",
    left: [{ src: "o43-default", cap: "我们 #43：文件夹树" }],
    right: [{ src: "r43-assets", cap: "Ryan：按项目筛选" }],
  },
  {
    id: "11",
    title: "一致性元素：Elements 还是 Brand Kit",
    ours: "画布里的「Elements」面板（Characters / Products / Styles），另有顶栏 Project settings。",
    ryan: "独立的 Brand Kit 页，按客户整理：Products、Characters、Logo 字体颜色、Voice 与读音；在节点上「Locked」。",
    todo: "要 Ryan 定：Elements 并进 Brand Kit 还是保留；至少命名统一。",
    source: "Studio Prototype · Brand Kit；PRD §4",
    left: [{ src: "o11-default", cap: "我们 #11：Elements" }],
    right: [{ src: "r11-brandkit", cap: "Ryan：Brand Kit · Kai Cutlery HK" }],
  },
  {
    id: "12",
    title: "Timeline 的形态",
    ours: "Timeline 是一个节点，节点里有缩略时间轴，点「Open full editor」进全屏。",
    ryan: "画布底部常驻 Timeline 面板（Video / Text / Voiceover / Music · Logo 轨），有「Fit VO to video」；画布里还保留 Video Combiner 节点喂给它。",
    todo: "要 Ryan 定（他自己的 PRD 和原型也没统一）。补 Logo 轨、多比例导出。",
    source: "Studio Prototype · Canvas；PRD §1",
    left: [{ src: "o12-default", cap: "我们 #12：Timeline 节点" }],
    right: [{ src: "r-canvas", cap: "Ryan：底部常驻 Timeline + Video Combiner 节点" }],
  },
  {
    id: "24",
    title: "画布左侧工具栏",
    ours: "去掉「+」菜单，每类节点一个按钮，平时只有图标，悬停才浮出名称。",
    ryan: "保留「+」，点开「Add a node」面板，每项都有名称和一句说明（含 Video Combiner、Text、Storyboard、3D shot、Ask AI to build it）；PRD 原则「Labels over icons」。",
    todo: "要 Ryan 定：保留「+」面板还是去掉；名称要不要常显。连带 #12、#27、#51。",
    source: "Studio Prototype · Canvas；PRD 设计原则、Bug #5",
    left: [{ src: "o24-railopen", cap: "我们 #24：悬停才出名称" }],
    right: [{ src: "r24-addnode", cap: "Ryan：Add a node 面板" }],
  },
  {
    id: "34",
    title: "运镜和表情预设的范围",
    ours: "20 个带动态预览的运镜，8 个表情 + 强度。",
    ryan: "右侧面板里只有 Static / Push in / Pull out / Pan / Orbit (3D)，表情 Natural / Subtle smile / Neutral / Big smile；Orbit 跳到 3D Studio。",
    todo: "要 Ryan 定范围；至少补 Orbit → 3D Studio。",
    source: "Studio Prototype · Canvas 右侧面板；PRD §18",
    left: [{ src: "o34-camera", cap: "我们 #34：运镜预设" }],
    right: [{ src: "r-inspector", cap: "Ryan：Camera move / Expression" }],
  },
  {
    id: "44",
    title: "MCP 生成要不要必须挂项目",
    ours: "canvasId 可选，不指定就进 Assets。",
    ryan: "PRD：每次 MCP 生成都必须挂一个项目（已有画布或新建命名画布）。",
    todo: "要 Ryan 定：项目是不是必填。",
    source: "PRD §6",
  },
];

/* ---------- 第三类：R2 / R3，本期写明不做 ---------- */
const LATER = [
  ["#14", "每句单独调语速、停顿、重音", "我们只有全局语速滑块"],
  ["#49", "右键菜单补 Regenerate、Make 3 variants、Send to 3D Studio 等，删除后 5 秒 Undo toast", "我们只有复制 / 下载 / 撤销 / 删除"],
  ["#33", "模型下拉每个模型标积分（如「Kling 3.0 · 84 cr」）", "我们只写 High cost / Economical"],
  ["#41", "多人同一对话（Team chat、Team note、Share session、Hand off）", "我们放第二期"],
  ["#46", "Character sheet（41 cr）", "我们没有"],
  ["#23", "Skills 库三个标签（BuzzVideo / Team / My），保存时选分享范围", "我们只存 My skills"],
  ["—", "计费大改版（充值套餐、自动充值、发票、企业模式）", "本期不涉及"],
];

function Img({ s, onOpen }: { s: Shot; onOpen: (s: Shot) => void }) {
  return (
    <figure className="min-w-0">
      <button type="button" onClick={() => onOpen(s)} className="block w-full overflow-hidden rounded-lg bg-white ring-1 ring-black/[0.08] transition hover:ring-[#2f6fed]/50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${A}/${s.src}.png`} alt={s.cap} className="block max-h-[420px] w-full object-contain object-top" />
      </button>
      <figcaption className="mt-1.5 text-[12px] leading-5 text-[#5f6070]">{s.cap}</figcaption>
    </figure>
  );
}

function Side({ tag, tone, shots, text, onOpen }: { tag: string; tone: string; shots?: Shot[]; text: string; onOpen: (s: Shot) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl bg-[#F6F6F9] p-4">
      <div className="flex items-baseline gap-2 text-[14px] leading-6">
        <span className={`shrink-0 rounded-md px-2 py-0.5 text-[12px] font-semibold ${tone}`}>{tag}</span>
        <span className="text-[#3d3e4c]">{text}</span>
      </div>
      {shots?.length ? (
        <div className="flex flex-col gap-3">
          {shots.map((s) => (
            <Img key={s.src + s.cap} s={s} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg bg-white px-3 py-6 text-center text-[12px] text-[#a0a1ad] ring-1 ring-black/[0.05]">文档里只有文字，没有对应界面</div>
      )}
    </div>
  );
}

function Card({ r, onOpen }: { r: Row; onOpen: (s: Shot) => void }) {
  const num = r.id.replace(/[a-z]$/, "");
  return (
    <section id={`n${r.id}`} className="rounded-2xl bg-white p-5 shadow-[0_1px_4px_rgba(26,26,46,0.06)] ring-1 ring-black/[0.05]">
      <div className="mb-4 flex items-center gap-3">
        <a href={`${REVIEW}${num}`} target="_blank" className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-0.5 text-[13px] font-semibold text-[#3a4bd8] hover:underline">
          #{num}
          <ArrowUpRight size={12} />
        </a>
        <h3 className="text-[17px] font-semibold text-[#1a1a2e]">{r.title}</h3>
        <span className="ml-auto text-[12px] text-[#a0a1ad]">依据：{r.source}</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Side tag="我们" tone="bg-[#E9E9EF] text-[#3d3e4c]" text={r.ours} shots={r.left} onOpen={onOpen} />
        <Side tag="Ryan" tone="bg-[#FFF1E8] text-[#C2410C]" text={r.ryan} shots={r.right} onOpen={onOpen} />
      </div>
      <div className="mt-4 flex items-baseline gap-2 rounded-lg bg-[#E7F6EC] px-4 py-2.5 text-[14px] leading-6 text-[#1E5B34]">
        <span className="shrink-0 font-semibold">怎么改</span>
        <span>{r.todo}</span>
      </div>
    </section>
  );
}

function Group({ n, title, note, rows, onOpen }: { n: string; title: string; note: string; rows: Row[]; onOpen: (s: Shot) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[22px] font-bold text-[#1a1a2e]">
          {n}　{title}
          <span className="ml-2 text-[15px] font-medium text-[#a0a1ad]">{rows.length} 处</span>
        </h2>
        <p className="mt-1 text-[14px] text-[#5f6070]">{note}</p>
      </div>
      {rows.map((r) => (
        <Card key={r.id} r={r} onOpen={onOpen} />
      ))}
    </div>
  );
}

export default function Page() {
  const [open, setOpen] = useState<Shot | null>(null);
  return (
    <main className="min-h-screen bg-[#F1F1F5] px-8 py-10 text-[#1a1a2e]">
      <div className="mx-auto max-w-[1440px] space-y-12">
        <header className="space-y-3">
          <h1 className="text-[30px] font-bold">v1.12.1 方案 × Ryan 新文档：UI 对照</h1>
          <p className="max-w-[900px] text-[15px] leading-7 text-[#5f6070]">
            左边是我们本期的方案画面，右边是 Ryan 12-02～12-07 发来的可点原型「BuzzVideo Studio Prototype」里的同一处界面。点图片看大图，点编号打开我们的评审页。Ryan 那边只有 PRD 文字、没有界面的，右边写明。
          </p>
          <div className="flex gap-3 text-[13px]">
            <a href="#g1" className="rounded-full bg-white px-3 py-1 ring-1 ring-black/[0.06]">第一类 · 本期直接改 {FIX.length}</a>
            <a href="#g2" className="rounded-full bg-white px-3 py-1 ring-1 ring-black/[0.06]">第二类 · 要 Ryan 定 {ASK.length}</a>
            <a href="#g3" className="rounded-full bg-white px-3 py-1 ring-1 ring-black/[0.06]">第三类 · R2 / R3 {LATER.length}</a>
          </div>
        </header>

        <div id="g1">
          <Group n="第一类" title="改动小，本期直接改" note="和 Ryan 文档对不上，但只是文案、数字、一个按钮，照 Ryan 改不影响结构。" rows={FIX} onOpen={setOpen} />
        </div>
        <div id="g2">
          <Group n="第二类" title="信息架构不一致，要 Ryan 定" note="Studio 2.0 的方向和我们本期方案不同，改动大，定之前先不动。" rows={ASK} onOpen={setOpen} />
        </div>

        <div id="g3" className="space-y-4">
          <div>
            <h2 className="text-[22px] font-bold">第三类　文档有、属 R2 / R3，本期写明不做</h2>
            <p className="mt-1 text-[14px] text-[#5f6070]">对应条目里加一句「不在本期」即可，不用改界面。</p>
          </div>
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.05]">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#F6F6F9] text-[12px] text-[#5f6070]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">条目</th>
                  <th className="px-4 py-2.5 font-semibold">Ryan 文档要求</th>
                  <th className="px-4 py-2.5 font-semibold">我们现在</th>
                </tr>
              </thead>
              <tbody>
                {LATER.map(([n, a, b]) => (
                  <tr key={a} className="border-t border-black/[0.05]">
                    <td className="px-4 py-2.5 font-semibold">{n}</td>
                    <td className="px-4 py-2.5">{a}</td>
                    <td className="px-4 py-2.5 text-[#5f6070]">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="border-t border-black/[0.06] pt-6 text-[13px] leading-6 text-[#8a8b99]">
          对照的文档：Notion 6 篇（计费新功能 12-05、Billing UAT 12-05、Freefield 洞察 12-06、Memory 与 Project 共享 UAT、Memory / Project × Multiplayer、Studio 2.0 PRD 页）；artifact 3 个（Studio Prototype、Studio 2.0 PRD、Billing & Credits Redesign）。原型截图来自 Studio Prototype 12-07 版本。
        </footer>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8" onClick={() => setOpen(null)}>
          <button type="button" className="absolute top-5 right-5 flex size-10 items-center justify-center rounded-full bg-white/90 text-[#1a1a2e]" onClick={() => setOpen(null)}>
            <X size={18} />
          </button>
          <figure className="max-h-full max-w-full" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${A}/${open.src}.png`} alt={open.cap} className="max-h-[85vh] max-w-[92vw] rounded-lg bg-white object-contain" />
            <figcaption className="mt-2 text-center text-[13px] text-white/80">{open.cap}</figcaption>
          </figure>
        </div>
      ) : null}
    </main>
  );
}
