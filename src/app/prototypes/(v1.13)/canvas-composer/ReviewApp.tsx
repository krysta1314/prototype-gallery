"use client";

/* v1.13 画布输入框 · 评审原型外壳:左菜单按模块,中间产品画面(1280×800,可直接操作),下方功能说明 + 异常情况。
   ?j=<条目>&s=<状态> 直达;整屏开发原型在 /prototypes/canvas-composer/app。 */

import { useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import CanvasApp from "./CanvasApp";
import { ITEMS, MODULES, type Item } from "./scenes";

const FW = 1280;
const FH = 800;
const tint = (hex: string, a: number) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`;

export default function ReviewApp() {
  const q = useSearchParams();
  const router = useRouter();
  const item = ITEMS.find((i) => i.id === q.get("j")) ?? ITEMS[0];
  const state = item.states.find((s) => s.id === q.get("s")) ?? item.states[0];
  const go = (j: string, s?: string) => router.replace(`?j=${j}${s ? `&s=${s}` : ""}`, { scroll: false });
  const mod = MODULES.find((m) => m.key === item.module)!;
  return (
    <div className="flex h-screen bg-[#ECECEF] font-[Inter,system-ui,sans-serif] text-[#1a1a2e]">
      <nav className="flex w-[260px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f4f4f6]">
        <header className="px-5 pt-5 pb-3">
          <h1 className="text-[15px] font-semibold">v1.13 画布输入框改版</h1>
          <p className="mt-1 text-[12px] leading-[18px] text-[#5f6070]">以 UAT 现有界面为底，只改参数区。画面里的按钮都能点。</p>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          {MODULES.map((m, k) => (
            <section key={m.key} className="mt-2 rounded-xl p-1.5 first:mt-0" style={{ backgroundColor: tint(m.color, 0.07) }}>
              <div className="flex items-center gap-2 px-2 py-[7px] text-[13px] font-semibold" style={{ color: m.color }}>
                <span className="size-2 rounded-[3px]" style={{ backgroundColor: m.color }} />
                {k + 1} · {m.label}
              </div>
              {ITEMS.filter((i) => i.module === m.key).map((i, n) => (
                <button key={i.id} type="button" onClick={() => go(i.id)} className={`flex w-full gap-1.5 rounded-lg px-2 py-[6px] text-left text-[13px] leading-[18px] ${i.id === item.id ? "bg-white font-semibold shadow-[0_1px_2px_rgba(26,26,46,0.08)]" : "text-[#3a3b45] hover:bg-white/60"}`}>
                  <span className="w-7 shrink-0 text-[12px] text-[#6b6c78] tabular-nums">
                    {k + 1}.{n + 1}
                  </span>
                  {i.title}
                </button>
              ))}
            </section>
          ))}
        </div>
      </nav>
      <main key={item.id} className="min-w-0 flex-1 overflow-y-auto px-6 pt-4 pb-12">
        <div className="mb-3 flex items-center gap-2 text-[13px]">
          <span className="font-semibold" style={{ color: mod.color }}>
            {mod.label}
          </span>
          <ChevronRight size={13} className="text-[#8a8b98]" />
          <span className="font-semibold">{item.title}</span>
          <a href="/prototypes/canvas-composer/app" target="_blank" className="ml-auto inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#3a3b45] ring-1 ring-black/[0.06]">
            打开整屏原型
            <ArrowUpRight size={12} />
          </a>
        </div>
        {state ? (
          <>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {item.states.map((s) => (
                <button key={s.id} type="button" onClick={() => go(item.id, s.id)} className={`rounded-full px-3 py-1 text-[12px] font-medium ${s.id === state.id ? "bg-[#1a1a2e] text-white" : "bg-white text-[#3a3b45] ring-1 ring-black/[0.06]"}`}>
                  {s.label}
                </button>
              ))}
            </div>
            <Frame>
              <CanvasApp key={`${item.id}-${state.id}`} {...state.scene} />
            </Frame>
            <Notes item={item} />
          </>
        ) : (
          <Why />
        )}
      </main>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setK(Math.min(1, el.clientWidth / FW)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref}>
      {k ? (
        <div className="overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.08]" style={{ width: FW * k, height: FH * k }}>
          <div style={{ width: FW, height: FH, transform: `scale(${k})`, transformOrigin: "0 0" }}>{children}</div>
        </div>
      ) : null}
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="mb-2.5 text-[14px] font-semibold">{title}</h3>
      <ol className="space-y-2">
        {items.map((t, i) => (
          <li key={t} className="flex gap-2 text-[13px] leading-[21px] text-[#3a3b45]">
            <span className="w-4 shrink-0 text-[#6b6c78] tabular-nums">{i + 1}.</span>
            {t}
          </li>
        ))}
      </ol>
    </div>
  );
}
const Notes = ({ item }: { item: Item }) => (
  <div className="mt-5 grid grid-cols-2 gap-8 rounded-xl bg-white p-6 ring-1 ring-black/[0.06]">
    <List title="功能说明" items={item.feature} />
    <List title="异常情况" items={item.edge} />
  </div>
);

const ROWS: [string, string, string, string][] = [
  ["参数放哪", "一个按钮打开 Model Settings，模型、模式、比例、清晰度、时长、声音全在里面，弹层盖住节点和 prompt", "每个参数一个文字按钮，各开各的小弹层", "UAT 那颗按钮拆成几颗，去掉边框，弹层只有该参数那么大；重要设置前置，按钮只写当前值；固定一排，次要的收进一颗图标"],
  ["选模型", "列表套在弹层里，一次看到约 4 个，没有搜索", "独立弹层，有搜索、logo、一句说明", "照即梦（行高、logo 方框、灰底选中、细滚动条），再加按公司分组和积分"],
  ["生成模式", "4 个只露出 3 个，要横向滚动", "竖排菜单 + 对勾", "照即梦，每种模式加一句说明"],
  ["时长", "横向滚动的一排数字，只到 9s 左右就被截断", "粗条滑块带刻度 + 灰底数字框", "照即梦，加 Auto 开关和超范围说明"],
  ["输入框位置", "下方放不下就翻到节点上方，压住工具条和别的节点", "始终在节点下方", "始终在下方，放不下时画布自动上移"],
  ["参考素材", "四种来源、URL / Doc", "缩略图带序号", "来源和 URL / Doc 不变，缩略图加序号，和 @Image1 对得上"],
  ["配音参数", "声音按钮被积分挡住，只露出「Wise」", "没有看", "只露模型、音色、语言，其他都收进一颗图标；声音名字完整显示"],
  ["没有动的", "节点、工具条、外框、参考格、prompt、字数、例子、积分、生成按钮", "", "照 UAT 原样"],
];
const SHOTS = [
  ["UAT 图片节点", "/prototypes/canvas-composer/uat-image.png"],
  ["UAT 视频节点", "/prototypes/canvas-composer/uat-video.png"],
  ["UAT 音频节点", "/prototypes/canvas-composer/uat-audio.png"],
  ["UAT 的 Model Settings", "/prototypes/canvas-composer/uat-settings.png"],
  ["即梦画布输入框", "/prototypes/canvas-composer/jimeng-composer.png"],
  ["即梦选模型", "/prototypes/canvas-composer/jimeng-model.png"],
];

function Why() {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-black/[0.06]">
        <table className="w-full text-left text-[13px] leading-[20px]">
          <thead className="bg-[#f6f6f8] text-[12px] text-[#5f6070]">
            <tr>{["", "UAT 现在", "即梦", "v1.13 方案"].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r[0]} className="border-t border-black/[0.06] align-top">
                {r.map((c, i) => <td key={i} className={`px-4 py-3 ${i === 0 ? "w-[100px] font-semibold" : "text-[#3a3b45]"}`}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {SHOTS.map(([t, src]) => (
          <a key={src} href={src} target="_blank" className="rounded-xl bg-white p-4 ring-1 ring-black/[0.06]">
            <div className="mb-2 text-[13px] font-semibold">{t}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={t} className="max-h-[420px] w-full rounded-md object-contain object-top" />
          </a>
        ))}
      </div>
      <div className="rounded-xl bg-white p-6 ring-1 ring-black/[0.06]">
        <List
          title="这一版没放的"
          items={[
            "一次生成几个：即梦有，UAT 视频节点现在没有这个选项。",
            "配色 / 风格 / 运镜快捷条：属于 #112，排在 v1.13.4。",
            "在输入框里改写 prompt 再生成：属于 #06，排在 v1.13.2。现在的 Enhance 是模型接口自带的选项，只影响这次生成，不改输入框里的字。",
            "Kling 的 Elements（角色、物体）和绑定声音、MiniMax H3 的 Soundtrack：是参考素材的新类型，要先定素材区怎么放。",
          ]}
        />
      </div>
    </div>
  );
}
