"use client";

/* 全部模型配置表:一行一个模型,列 = 上线要配置的全部字段。
   文案、积分、示例、标签取自 feedback-fixes/screens/_model-guide.ts(和画布模型卡同一份);
   时长、清晰度、比例、参考上限、模式取自 v1.13 画布输入框的模型清单(UAT list_models,2026-12-15)。
   表头和第一列固定。列名是给配置的人看的中文,单元格里的英文是产品文案。 */

import { useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { MODELS, type Model } from "../../(v1.13)/canvas-composer/data";
import { GuideLogo, MODE_TONE, tagTone } from "../feedback-fixes/screens/_model-card";
import { BOARDS, RESEARCH } from "./research";
import { companyOf, costTier, creditsLine, guideByCompany, type GuideKind, type GuideModel } from "../feedback-fixes/screens/_model-guide";

const PARAMS = new Map(MODELS.map((m) => [m.name, m]));
const KIND: Record<GuideKind, string> = { video: "视频", image: "图片", audio: "音频" };
const TAG = "inline-flex h-5 items-center rounded-[4px] px-1.5 text-[11px] font-semibold whitespace-nowrap";
const NONE = <span className="text-[#6b6c7a]">—</span>;

function Sample({ m }: { m: GuideModel }) {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const s = m.sample;
  if (!s) return <span className="inline-flex h-6 items-center rounded-md bg-[#FFFAEB] px-2 text-[12px] font-semibold text-[#93370D]">缺示例{KIND[m.kind]}</span>;
  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      /* 同一时间只放一个 */
      document.querySelectorAll<HTMLMediaElement>("[data-sample]").forEach((x) => x !== el && x.pause());
      void el.play();
    } else el.pause();
  };
  const ev = { onPlay: () => setOn(true), onPause: () => setOn(false), onEnded: () => setOn(false) };
  const btn = (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#1a1a2e]/80 text-white">
      {on ? <Pause size={13} fill="currentColor" /> : <Play size={13} className="ml-0.5" fill="currentColor" />}
    </span>
  );
  const focus = "focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none";
  const file = s.src.split("/").pop()!;
  const ext = file.split(".").pop()!.toUpperCase();
  return (
    <div className="w-[176px]">
      {s.kind === "audio" ? (
        <button type="button" onClick={toggle} aria-label={`${on ? "暂停" : "播放"} ${m.name} 示例音频`} className={`flex h-12 w-full items-center gap-2.5 rounded-lg bg-[#F4F4F7] px-2 text-[12px] font-medium text-[#3d3e4c] hover:bg-[#ECECF1] ${focus}`}>
          {btn}
          {on ? "播放中" : "点击试听"}
          <audio ref={ref} data-sample src={s.src} preload="none" {...ev} />
        </button>
      ) : s.kind === "video" ? (
        <button type="button" onClick={toggle} aria-label={`${on ? "暂停" : "播放"} ${m.name} 示例视频`} className={`group relative block h-[99px] w-full overflow-hidden rounded-lg bg-[#EDEDF2] ${focus}`}>
          <video ref={ref} data-sample src={`${s.src}#t=0.5`} loop playsInline preload="metadata" className="absolute inset-0 size-full object-contain" {...ev} />
          <span className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ${on ? "opacity-0 group-hover:opacity-100" : ""}`}>{btn}</span>
        </button>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.src} alt={`${m.name} 示例图`} loading="lazy" className="h-[99px] w-full rounded-lg bg-[#EDEDF2] object-contain" />
      )}
      <a href={s.src} target="_blank" rel="noreferrer" title={file} className={`mt-1.5 inline-flex items-center gap-1 rounded text-[12px] text-[#5f6070] hover:text-[#1a1a2e] hover:underline ${focus}`}>
        {KIND[s.kind]} · {ext}
        {s.ratio ? ` · ${s.ratio}` : ""}
        <ArrowUpRight size={12} />
      </a>
    </div>
  );
}

const Tags = ({ list, tone }: { list: string[]; tone: (t: string) => string }) =>
  list.length ? (
    <div className="flex flex-wrap gap-1">
      {list.map((t) => (
        <span key={t} className={`${TAG} ${tone(t)}`}>
          {t}
        </span>
      ))}
    </div>
  ) : (
    NONE
  );

const secsOf = (p?: Model) => {
  if (!p?.secs) return null;
  const [min, max, def] = p.secs;
  return { range: p.steps ? `${p.steps.join(" / ")}s` : `${min}–${max}s`, def: `默认 ${def}s${p.autoSecs ? "，可选 Auto" : ""}` };
};

function Refs({ p }: { p?: Model }) {
  const rows = (["图片", "视频", "音频"] as const).map((k, i) => [k, p?.refs[i] ?? 0] as const).filter(([, n]) => n > 0);
  if (!rows.length) return <span className="text-[#5f6070]">不支持</span>;
  return (
    <ul>
      {rows.map(([k, n]) => (
        <li key={k} className="whitespace-nowrap">
          {k} <span className="font-semibold tabular-nums">{n}</span>
        </li>
      ))}
    </ul>
  );
}

const LINK = "inline-flex max-w-full items-center gap-1 rounded underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-[#FF5E1A] focus-visible:outline-none";

function Ranks({ id }: { id: string }) {
  const ranks = RESEARCH[id]?.ranks ?? [];
  if (!ranks.length) return <span className="text-[#5f6070]">榜上没查到</span>;
  return (
    <ul>
      {ranks.map(([board, n]) => (
        <li key={board} className="whitespace-nowrap">
          <a href={BOARDS[board]} target="_blank" rel="noreferrer" className={LINK}>
            {board} <span className="font-semibold tabular-nums">第 {n}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Evidence({ id }: { id: string }) {
  const r = RESEARCH[id];
  if (!r) return NONE;
  return (
    <>
      <ul className="space-y-0.5">
        {r.docs.map((d) => (
          <li key={d.url}>
            <a href={d.url} target="_blank" rel="noreferrer" title={d.url} className={LINK}>
              <span className="truncate">{new URL(d.url).hostname.replace("www.", "")}</span>
              <span className="shrink-0 text-[12px] text-[#5f6070]">{d.official ? "官方" : "第三方"}</span>
              <ArrowUpRight size={12} className="shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      {r.proof ? <div className="mt-1.5 text-[12px] text-[#5f6070]">示例 · {r.proof}</div> : null}
    </>
  );
}

type Col = { h: string; hint?: string; w: number; only?: GuideKind[]; cell: (m: GuideModel, p?: Model) => React.ReactNode };
const COLS: Col[] = [
  { h: "示例素材", hint: "模型卡顶部", w: 200, cell: (m) => <Sample key={m.id} m={m} /> },
  { h: "一句话说明", hint: "下拉里模型名下面", w: 190, cell: (m) => m.desc },
  {
    h: "积分",
    hint: "下拉右侧、模型名下面",
    w: 176,
    cell: (m) =>
      m.credits ? (
        <>
          <div className="font-semibold">{creditsLine(m)}</div>
          {costTier(m) ? <span className={`mt-1.5 ${TAG} ${tagTone(costTier(m)!)}`}>{costTier(m)}</span> : null}
          <div className="mt-1 text-[12px] text-[#5f6070]">{m.credits.src === "dev" ? "dev 报价，上线前再核" : "线上定价接口"}</div>
        </>
      ) : (
        <span className="inline-flex h-6 items-center rounded-md bg-[#FFFAEB] px-2 text-[12px] font-semibold text-[#93370D]">缺积分</span>
      ),
  },
  {
    h: "What it can do",
    hint: "能做什么",
    w: 230,
    cell: (m) => (
      <ul className="list-disc space-y-1 pl-4 marker:text-[#a0a1ad]">
        {m.can.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    ),
  },
  {
    h: "Best for",
    hint: "最佳使用场景 + 例子",
    w: 270,
    cell: (m) => (
      <ul className="space-y-1.5">
        {m.best.map((u) => (
          <li key={u.title}>
            <span className="font-semibold">{u.title}</span>
            <span className="text-[#5f6070]"> · {u.example}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    h: "粤语",
    hint: "能用的打标签，适合的写进 Best for",
    w: 150,
    only: ["audio"],
    cell: (m) => {
      if (m.sub !== "Voiceover") return NONE;
      const yue = m.sample?.yue;
      const good = m.best.some((u) => u.title.startsWith("Cantonese"));
      return yue ? (
        <>
          <span className={`font-semibold ${good ? "text-[#067647]" : "text-[#5f6070]"}`}>{good ? "适合" : "能用，不主推"}</span>
          <audio controls controlsList="nodownload noplaybackrate" preload="none" data-sample src={yue} aria-label={`${m.name} 粤语试听`} className="mt-1.5 h-8 w-[126px]" onPlay={(e) => document.querySelectorAll<HTMLMediaElement>("[data-sample]").forEach((x) => x !== e.currentTarget && x.pause())} />
        </>
      ) : (
        <span className="font-semibold text-[#93370D]">不适合</span>
      );
    },
  },
  { h: "特点标签", hint: "模型卡底部", w: 160, cell: (m) => <Tags list={m.tags} tone={tagTone} /> },
  {
    h: "模式标签",
    hint: "模型卡底部，蓝色",
    w: 144,
    only: ["video"],
    cell: (m) => <Tags list={m.modes ?? []} tone={() => MODE_TONE} />,
  },
  {
    h: "时长",
    w: 104,
    only: ["video", "audio"],
    cell: (_, p) => {
      const s = secsOf(p);
      return s ? (
        <>
          <div className="font-semibold whitespace-nowrap tabular-nums">{s.range}</div>
          <div className="text-[12px] text-[#5f6070]">{s.def}</div>
        </>
      ) : (
        NONE
      );
    },
  },
  {
    h: "清晰度 / 质量",
    w: 120,
    only: ["video", "image"],
    cell: (_, p) =>
      p?.res.length ? (
        <>
          {p.res.join(" / ")}
          {p.defaultRes ? <div className="text-[12px] text-[#5f6070]">默认 {p.defaultRes}</div> : null}
        </>
      ) : (
        NONE
      ),
  },
  { h: "比例", w: 120, only: ["video", "image"], cell: (_, p) => (p?.ratios.length ? <span className="tabular-nums">{p.ratios.join("、")}</span> : NONE) },
  { h: "参考素材上限", hint: "最多能放几个", w: 112, cell: (_, p) => <Refs p={p} /> },
  { h: "榜单名次", hint: "Artificial Analysis，12-16", w: 140, cell: (m) => <Ranks id={m.id} /> },
  { h: "核对说明", hint: "改了什么、哪里待确认", w: 260, cell: (m) => RESEARCH[m.id]?.note ?? NONE },
  { h: "依据", hint: "文档 + 示例的生成记录", w: 230, cell: (m) => <Evidence id={m.id} /> },
];

export function ModelTable({ kind, sub, q }: { kind: GuideKind; sub?: GuideModel["sub"]; q: string }) {
  const cols = COLS.filter((c) => !c.only || c.only.includes(kind));
  const k = q.trim().toLowerCase();
  const groups = guideByCompany(kind)
    .map((g) => ({ ...g, models: g.models.filter((m) => (!sub || m.sub === sub) && `${m.name} ${companyOf(m)} ${m.sub ?? ""}`.toLowerCase().includes(k)) }))
    .filter((g) => g.models.length);
  const W = 180;
  if (!groups.length) return <div className="flex-1 px-5 py-16 text-center text-[14px] text-[#5f6070]">没有叫「{q}」的模型，换个名字或公司再搜。</div>;
  return (
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-white focus-visible:outline-none" tabIndex={0} aria-label={`${KIND[kind]}模型配置表，可横向滚动`}>
      <table className="table-fixed border-separate border-spacing-0 text-left text-[13px] leading-5 text-[#1a1a2e]" style={{ width: W + cols.reduce((n, c) => n + c.w, 0), minWidth: "100%" }}>
        <colgroup>
          <col style={{ width: W }} />
          {cols.map((c) => (
            <col key={c.h} style={{ width: c.w }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="sticky top-0 left-0 z-30 border-r border-b border-[#E3E3E9] bg-[#F4F4F7] px-3 py-2.5 align-top font-semibold">
              模型
            </th>
            {cols.map((c) => (
              <th key={c.h} scope="col" className="sticky top-0 z-20 border-r border-b border-[#E3E3E9] bg-[#F4F4F7] px-3 py-2.5 align-top font-semibold">
                {c.h}
                {c.hint ? <div className="text-[12px] leading-4 font-normal text-[#5f6070]">{c.hint}</div> : null}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.company}>
            {g.models.map((m) => {
              const p = PARAMS.get(m.name);
              return (
                <tr key={m.id} className="group/row">
                  <th scope="row" className="sticky left-0 z-10 border-r border-b border-[#E3E3E9] bg-white px-3 py-3.5 align-top font-normal group-hover/row:bg-[#FAFAFC]">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5">
                        <GuideLogo m={m} size={16} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold">{m.name}</div>
                        <div className="text-[12px] text-[#5f6070]">
                          {g.company}
                        </div>
                        {p?.isDefault ? <div className="mt-1 text-[12px] font-semibold text-[#1a1a2e]">默认模型</div> : null}
                      </div>
                    </div>
                  </th>
                  {cols.map((c) => (
                    <td key={c.h} className="border-r border-b border-[#E3E3E9] px-3 py-3.5 align-top break-words group-hover/row:bg-[#FAFAFC]">
                      {c.cell(m, p)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}
