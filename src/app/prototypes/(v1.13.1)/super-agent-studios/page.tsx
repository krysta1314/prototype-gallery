"use client";

/* v1.13.1 Super Agent Studios:需求 #104 / #107 / #108 / #109 合成一个原型。
   默认:完整可点的产品界面;?demo=1 才显示右侧演示控制(Monica 2026-12-15:先不需要);?scene=<id> 直接打开某个状态;
   ?review=1 评审版(同一个原型 + 交互说明)。 */

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DemoPanel, type DemoGroup } from "../../(v1.12.1)/super-agent-brand-kit/DemoPanel";
import { PLAN_CREDITS, PLAN_LIST } from "./data";
import { MODULES, SCENES } from "./scenes";
import { INIT, Store, useStudio } from "./store";
import { Shell } from "./shell";
import { Review } from "./Review";

function Demo() {
  const { s, set } = useStudio();
  const jump = (init: object) => {
    set({ ...INIT, plan: s.plan, credits: PLAN_CREDITS[s.plan], hSelfServe: s.hSelfServe, ...init });
    window.scrollTo({ top: 0 });
  };
  const groups: DemoGroup[] = [
    { title: "套餐", layout: "seg", items: PLAN_LIST.map((p) => ({ label: p, active: s.plan === p, onClick: () => set({ plan: p, credits: PLAN_CREDITS[p], expired: false }) })) },
    { title: "积分", layout: "seg", items: [{ label: "充足", active: s.credits > 100, onClick: () => set({ credits: PLAN_CREDITS[s.plan] }) }, { label: "只剩 40", active: s.credits <= 100, onClick: () => set({ credits: 40 }) }] },
    { title: "Hybrid Reel Studio 权限（待定）", layout: "seg", items: [{ label: "A 自助", active: s.hSelfServe, onClick: () => set({ hSelfServe: true }) }, { label: "B 预约演示", active: !s.hSelfServe, onClick: () => set({ hSelfServe: false }) }] },
    ...MODULES.map((m): DemoGroup => ({ title: `${m.name} · ${m.req}`, layout: "list", items: m.items.map((i) => ({ label: i.title, onClick: () => jump(i.scenes[0]!.init) })) })),
    { title: "评审版", layout: "list", items: [{ label: "打开带说明的评审版", onClick: () => (window.location.href = "?review=1") }] },
  ];
  return (
    <div data-demo className="sticky top-0 z-[60] flex h-dvh shrink-0 max-lg:hidden">
      <DemoPanel groups={groups} />
    </div>
  );
}

function Root() {
  const q = useSearchParams();
  if (q.get("review") === "1") return <Review />;
  const scene = q.get("scene") ?? "home";
  return (
    <Store key={scene} init={SCENES[scene] ?? {}}>
      <div className="flex items-start">
        <Shell />
        {q.get("demo") === "1" ? <Demo /> : null}
      </div>
    </Store>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Root />
    </Suspense>
  );
}
