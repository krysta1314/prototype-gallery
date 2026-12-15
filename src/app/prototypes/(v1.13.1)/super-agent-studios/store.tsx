"use client";

/* 整个原型共用一份状态。每个演示场景(scenes.ts)就是这份状态的一组初始值，
   所以「点着走到这一步」和「从场景直接打开」看到的是同一个界面。 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ToolKey } from "../../(v1.12)/ai-tools/app/sidebarMenus";
import { PLAN_CREDITS, type Attach, type ModeId, type Plan } from "./data";

export type Route = "home" | "super" | "agent" | "tools" | "aitool" | "marketing" | "mtool" | "motion" | "hybrid" | "canvas";
export type Job = "idle" | "plan" | "making" | "done";
export type Gate = { title: string; body: string; cta: string; kind: "upgrade" | "credits" | "demo" | "renew" } | null;

export type State = {
  route: Route;
  plan: Plan;
  /** 套餐已过期(只影响 Hybrid Reel Studio 的提示) */
  expired: boolean;
  credits: number;
  gate: Gate;
  /** 侧边栏展开 / 收起(lg 以上);手机抽屉 */
  navOpen: boolean;
  drawer: boolean;
  /** AI Tools 里打开的是哪个工具(sidebarMenus 的菜单项名) */
  aiTool: string;
  /** 从顶栏菜单点进来时带的模型 / 模式 / 提示词;null = 按 aiTool 自己的来 */
  /** 从顶栏菜单直接进某个工具页;null = 按 aiTool 的默认去处 */
  aiView: ToolKey | null;
  aiStart: { type?: string; model?: string; mode?: string; imageModel?: string; audioModel?: string; prompt?: string } | null;
  /** 营销单项工具从哪进的：决定侧边栏高亮和返回去处 */
  toolFrom: "marketing" | "tools";
  /* 首页 + Super Agent */
  homeOpen: boolean;
  text: string;
  files: Attach[];
  /** 用户手动改过的模式;null = 跟自动判断走 */
  forced: ModeId | null;
  modePick: boolean;
  agentMode: "ad" | "clone" | "highlights" | "explainer";
  agentJob: Job;
  /* Marketing Studio */
  mMode: "video" | "image" | "agent";
  mText: string;
  mStyle: string;
  mProducts: string[];
  mAvatar: string | null;
  mDialog: null | "style" | "product" | "avatar" | "reference" | "settings";
  mRef: boolean;
  mRatio: string;
  mRes: string;
  mSec: number;
  mModel: string;
  mImgModel: string;
  mKit: boolean;
  mSkill: string | null;
  mDeep: boolean;
  mJob: Job;
  mTpl: string | null;
  mCat: string;
  tool: string;
  toolJob: Job;
  /* Motion Studio */
  oText: string;
  oStyle: string | null;
  oPro: boolean;
  oKit: boolean;
  oVoice: boolean;
  oRatio: string;
  oLen: string;
  oFiles: boolean;
  oCat: string;
  oDetail: string | null;
  oUpload: null | "pick" | "reading" | "ready";
  oMine: boolean;
  oJob: Job;
  /* Hybrid Reel Studio */
  hSelfServe: boolean;
  hStep: "upload" | "reading" | "questions" | "voice" | "boards" | "making" | "done";
  hClips: boolean;
  hVoice: string;
  hOwnVoice: boolean;
  hBoard: string;
  hFix: string | null;
  /* Canvas */
  cFrom: { title: string; nodes: { title: string; desc: string; img: string; cr: number; made?: boolean }[]; back: Route } | null;
};

export const INIT: State = {
  route: "home", plan: "Pro", expired: false, credits: PLAN_CREDITS.Pro, gate: null, navOpen: true, drawer: false, aiTool: "Image to Video", aiStart: null, aiView: null, toolFrom: "marketing",
  homeOpen: false, text: "", files: [], forced: null, modePick: false, agentMode: "ad", agentJob: "plan",
  mMode: "video", mText: "", mStyle: "general", mProducts: ["serum"], mAvatar: null, mDialog: null, mRef: false, mRatio: "9:16", mRes: "720p", mSec: 15, mModel: "sd25", mImgModel: "nb3", mKit: true, mSkill: null, mDeep: false, mJob: "idle", mTpl: null, mCat: "all", tool: "set", toolJob: "idle",
  oText: "", oStyle: null, oPro: true, oKit: true, oVoice: false, oRatio: "Smart", oLen: "Smart", oFiles: false, oCat: "all", oDetail: null, oUpload: null, oMine: false, oJob: "idle",
  hSelfServe: true, hStep: "upload", hClips: false, hVoice: "warm-f", hOwnVoice: false, hBoard: "proof", hFix: null,
  cFrom: null,
};

type Ctx = {
  s: State;
  set: (p: Partial<State>) => void;
  go: (r: Route, p?: Partial<State>) => void;
  toast: (t: string) => void;
  /** 先查套餐再查积分，都过才扣费并执行 */
  spend: (cr: number, what: string, then: () => void, opts?: { needs?: "Starter" }) => void;
};
const StoreCtx = createContext<Ctx | null>(null);
export const useStudio = () => useContext(StoreCtx)!;

export function Store({ init, children }: { init: Partial<State>; children: ReactNode }) {
  const [s, setS] = useState<State>(() => ({ ...INIT, credits: PLAN_CREDITS[init.plan ?? "Pro"], ...init }));
  const [note, setNote] = useState<{ id: number; t: string } | null>(null);
  const ref = useRef(s);
  useEffect(() => {
    ref.current = s;
  }, [s]);

  const set = useCallback((p: Partial<State>) => setS((x) => ({ ...x, ...p })), []);
  const go = useCallback((r: Route, p: Partial<State> = {}) => {
    setS((x) => ({ ...x, route: r, gate: null, ...p }));
    window.scrollTo({ top: 0 });
    document.querySelector("[data-panel-scroll]")?.scrollTo({ top: 0 });
  }, []);
  const toast = useCallback((t: string) => setNote({ id: Date.now(), t }), []);
  useEffect(() => {
    if (!note) return;
    const id = window.setTimeout(() => setNote(null), 2600);
    return () => window.clearTimeout(id);
  }, [note]);

  const spend = useCallback<Ctx["spend"]>((cr, what, then) => {
    const x = ref.current;
    if (x.plan === "Free")
      return setS({ ...x, gate: { kind: "upgrade", title: "Upgrade to make this", body: `You can set everything up and read the plan on Free. Making ${what} starts on Starter.`, cta: "See plans" } });
    if (x.credits < cr)
      return setS({ ...x, gate: { kind: "credits", title: "Not enough credits", body: `This needs ${cr.toLocaleString("en-US")} credits and you have ${x.credits.toLocaleString("en-US")}. Nothing was charged and your setup is saved.`, cta: "Get credits" } });
    setS({ ...x, credits: x.credits - cr });
    then();
  }, []);

  const value = useMemo(() => ({ s, set, go, toast, spend }), [s, set, go, toast, spend]);
  return (
    <StoreCtx.Provider value={value}>
      {children}
      {note ? (
        <div role="status" key={note.id} className="fixed top-20 left-1/2 z-[90] flex h-10 -translate-x-1/2 items-center rounded-lg bg-[#250B03] px-4 text-[14px] font-medium whitespace-nowrap text-white shadow-[0_4px_12px_rgb(37_11_3/0.2)]">
          {note.t}
        </div>
      ) : null}
    </StoreCtx.Provider>
  );
}

/** 演示用：制作中状态跑 ms 毫秒后自动完成，返回 0–1 的进度 */
export function useProgress(on: boolean, ms: number, done: () => void) {
  const [p, setP] = useState(0);
  const cb = useRef(done);
  useEffect(() => {
    cb.current = done;
  });
  useEffect(() => {
    if (!on) return;
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const v = Math.min(1, (Date.now() - t0) / ms);
      setP(v);
      if (v >= 1) {
        window.clearInterval(id);
        cb.current();
      }
    }, 120);
    return () => {
      window.clearInterval(id);
      setP(0);
    };
  }, [on, ms]);
  return p;
}
