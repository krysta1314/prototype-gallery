"use client";

/* Motion Studio 模板里素材库没有的画风，用代码现场画(不花积分):16:9,尺寸单位用 cqw，缩到多小都不变形。
   每个画面的「静止样式」就是成片最后一帧，开了「减少动态效果」也是一张完整的图。 */

import type { CSSProperties, ReactNode } from "react";
import { IMG } from "./media";
import { MOTION_BY, type MotionTpl } from "./data";
import { Clip, Pic } from "./ui";

const S = ({ bg, children, style }: { bg: string; children: ReactNode; style?: CSSProperties }) => (
  <span className="ma absolute inset-0 block overflow-hidden" style={{ background: bg, containerType: "inline-size", ...style }}>
    {children}
  </span>
);
const at = (l: number, t: number, w: number, h: number): CSSProperties => ({ position: "absolute", left: `${l}cqw`, top: `${t}cqw`, width: `${w}cqw`, height: `${h}cqw`, display: "block" });

/* 虚构品牌 Halden 的标记：三段弧，哪种材质下都认得出 */
const Mark = ({ c, size = 14 }: { c: string; size?: number }) => (
  <svg viewBox="0 0 40 40" style={{ width: `${size}cqw`, height: `${size}cqw`, display: "block" }} aria-hidden>
    <path d="M6 34V20a14 14 0 0 1 28 0v14h-8V20a6 6 0 0 0-12 0v14z" fill={c} />
    <circle cx="20" cy="31" r="3.4" fill={c} />
  </svg>
);

function Flash() {
  const f = [
    ["#0B5D4E", "#F4E6C3", "Made"],
    ["#F4B63F", "#2A160B", "to be"],
    ["#E2512E", "#FFF1E4", "worn"],
  ];
  return (
    <S bg="#16130F">
      <span className="absolute inset-0 grid place-items-center">
        <span className="ma-land flex items-center" style={{ gap: "3cqw" }}>
          <Mark c="#F4E6C3" size={15} />
          <span style={{ color: "#F4E6C3", fontSize: "11cqw", fontWeight: 800, letterSpacing: "-.03em" }}>halden</span>
        </span>
      </span>
      {f.map(([bg, c, w], i) => (
        <span key={w} className="ma-flash absolute inset-0 grid place-items-center" style={{ background: bg, color: c, fontSize: "20cqw", fontWeight: 900, letterSpacing: "-.04em", animationDelay: `${i * 0.7}s` }}>
          {w}
        </span>
      ))}
    </S>
  );
}

function Cards() {
  const c: [string, string, number, number][] = [
    [IMG.bag, "Shoulder bag", 12, -9],
    [IMG.matcha, "Matcha", 38, 2],
    [IMG.coat, "Wool coat", 64, 9],
  ];
  return (
    <S bg="#1F5C4A">
      {c.map(([src, n, l, r], i) => (
        <span key={n} className="ma-deal" style={{ ...at(l, 8, 25, 40), ["--r" as string]: `${r}deg`, transform: `rotate(${r}deg)`, animationDelay: `${i * 0.22}s`, background: "#fff", borderRadius: "1.6cqw", overflow: "hidden", boxShadow: "0 1cqw 3cqw rgb(0 0 0/.25)" }}>
          <span className="block" style={{ height: "31cqw" }}>
            <Pic src={src} w={360} />
          </span>
          <span className="block text-center" style={{ fontSize: "3cqw", lineHeight: "8cqw", fontWeight: 700, color: "#12382D" }}>
            {n}
          </span>
        </span>
      ))}
    </S>
  );
}

function Geo({ brand = "ORBO" }: { brand?: string }) {
  const k = ["q", "c", "s", "h", "c", "h", "q", "s"];
  const col = ["#F15A29", "#174CE0", "#FFC93C", "#0E0E0E", "#0E0E0E", "#F15A29", "#174CE0", "#F7B6C2"];
  return (
    <S bg="#F1EEE6">
      <span className="absolute grid grid-cols-4" style={{ left: "10cqw", top: "8.1cqw", width: "80cqw", height: "40cqw" }}>
        {k.map((s, i) => (
          <span
            key={i}
            className="ma-snap block"
            style={{ width: "20cqw", height: "20cqw", background: col[i], animationDelay: `${i * 0.09}s`, borderRadius: s === "c" ? "50%" : s === "q" ? "100% 0 0 0" : s === "h" ? "10cqw 10cqw 0 0" : 0 }}
          />
        ))}
      </span>
      <span className="ma-cover absolute inset-0 grid place-items-center" style={{ background: "#0E0E0E", color: "#F1EEE6", fontSize: "13cqw", fontWeight: 900, letterSpacing: "-.04em" }}>
        {brand}
      </span>
    </S>
  );
}

function Minimal() {
  return (
    <S bg="#FFFFFF">
      <svg viewBox="0 0 320 180" className="absolute inset-0 size-full" fill="none" stroke="#174CE0" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path className="ma-draw" pathLength={1} d="M0 138H62V104h16v34h10V84h22v54h14V60c0-5 3-8 8-8h4V36h22v16h4c5 0 8 3 8 8v78h16V96h20v42h12v-26h18v26h86" />
      </svg>
      <span className="ma-late absolute inset-x-0 text-center" style={{ top: "46cqw", color: "#174CE0", fontSize: "4cqw", fontWeight: 600 }}>
        One bottle, refilled for life
      </span>
    </S>
  );
}

function Web() {
  return (
    <S bg="#D9E6F7">
      <span className="ma-window" style={{ ...at(14, 7, 72, 60), background: "#fff", borderRadius: "2cqw", overflow: "hidden", boxShadow: "0 2cqw 6cqw rgb(20 50 100/.22)" }}>
        <span className="relative z-10 flex items-center bg-white" style={{ height: "5cqw", gap: "1cqw", paddingLeft: "2cqw" }}>
          {["#F2695C", "#F5BE4F", "#62C554"].map((c) => (
            <span key={c} style={{ width: "1.4cqw", height: "1.4cqw", borderRadius: 99, background: c }} />
          ))}
          <span style={{ marginLeft: "14cqw", width: "26cqw", height: "2.6cqw", borderRadius: 99, background: "#EEF1F6" }} />
        </span>
        <span className="ma-scroll block">
          <span className="relative block" style={{ height: "36cqw" }}>
            <Pic src={IMG.coatAd} w={800} />
          </span>
          <span className="grid grid-cols-3" style={{ gap: "2cqw", padding: "3cqw" }}>
            {[IMG.bag, IMG.perfume, IMG.sneaker].map((x) => (
              <span key={x} className="block overflow-hidden" style={{ height: "20cqw", borderRadius: "1.2cqw" }}>
                <Pic src={x} w={300} />
              </span>
            ))}
          </span>
        </span>
      </span>
    </S>
  );
}

function Stats() {
  const b = [34, 52, 46, 71, 88];
  return (
    <S bg="#0F2A5C">
      <span style={{ position: "absolute", left: "8cqw", top: "7cqw", color: "#FFE27A", fontSize: "17cqw", fontWeight: 900, letterSpacing: "-.05em", lineHeight: 1 }} className="ma-late0">
        4.2M
      </span>
      <span style={{ position: "absolute", left: "9cqw", top: "26cqw", color: "#C9D8F7", fontSize: "3.6cqw", fontWeight: 600 }}>minutes watched</span>
      <span className="absolute flex items-end" style={{ right: "8cqw", bottom: 0, gap: "1.6cqw", height: "48cqw" }}>
        {b.map((h, i) => (
          <span key={i} className="ma-grow block" style={{ width: "6.4cqw", height: `${h * 0.5}cqw`, background: i === 4 ? "#FFE27A" : "#4E7FE0", borderRadius: "1cqw 1cqw 0 0", animationDelay: `${0.3 + i * 0.12}s` }} />
        ))}
      </span>
    </S>
  );
}

function Scenes() {
  const p: ReactNode[] = [
    <span key="neon" className="absolute inset-0 grid place-items-center" style={{ background: "#15102B", filter: "none" }}>
      <span style={{ filter: "drop-shadow(0 0 1.2cqw #FF4FA3)" }}>
        <Mark c="#FFD3E8" size={28} />
      </span>
    </span>,
    <span key="stamp" className="absolute inset-0 grid place-items-center" style={{ background: "#E7DAC0" }}>
      <span className="grid place-items-center" style={{ width: "40cqw", height: "40cqw", borderRadius: "50%", border: "1cqw solid #A93B26", transform: "rotate(-8deg)" }}>
        <Mark c="#A93B26" size={26} />
      </span>
    </span>,
    <span key="sign" className="absolute inset-0 grid place-items-center" style={{ background: "#2E6E62" }}>
      <span className="grid place-items-center" style={{ width: "44cqw", height: "36cqw", borderRadius: "2cqw", background: "#F6EBD2", boxShadow: "0 1.4cqw 0 #1D463E" }}>
        <Mark c="#2E6E62" size={26} />
      </span>
    </span>,
    <span key="icon" className="absolute inset-0 grid place-items-center" style={{ background: "#8FB8F2" }}>
      <span className="grid place-items-center" style={{ width: "36cqw", height: "36cqw", borderRadius: "8.4cqw", background: "#174CE0" }}>
        <Mark c="#fff" size={25} />
      </span>
    </span>,
  ];
  return (
    <S bg="#8FB8F2">
      {p.map((x, i) => (
        <span key={i} className={i < 3 ? "ma-cut absolute inset-0" : "absolute inset-0"} style={{ animationDelay: `${i * 1.1}s`, zIndex: 4 - i, opacity: i < 3 ? 0 : 1 }}>
          {x}
        </span>
      ))}
    </S>
  );
}

function Glass() {
  const screen = (
    <span className="absolute block" style={{ left: 0, top: 0, width: "100cqw", height: "56.25cqw", background: "#12355B" }}>
      {[
        ["#FF8A5B", "Plan the week"],
        ["#FFD166", "Share with the team"],
        ["#7FD6C2", "Track what worked"],
      ].map(([c, t], i) => (
        <span key={t} className="absolute flex items-center" style={{ left: "16cqw", top: `${8 + i * 14}cqw`, width: "68cqw", height: "11cqw", borderRadius: "2cqw", background: "#1C4A7C", gap: "3cqw", paddingLeft: "3cqw", color: "#fff", fontSize: "4cqw", fontWeight: 600 }}>
          <span style={{ width: "5.6cqw", height: "5.6cqw", borderRadius: "1.4cqw", background: c }} />
          {t}
        </span>
      ))}
    </span>
  );
  return (
    <S bg="#12355B">
      {screen}
      <span className="ma-lens absolute overflow-hidden" style={{ width: "34cqw", height: "17cqw", left: "24cqw", top: "5cqw", borderRadius: "9cqw", boxShadow: "inset 0 0 0 .5cqw rgb(255 255 255/.65), 0 2cqw 5cqw rgb(0 0 0/.35)" }}>
        <span className="ma-lens-in absolute" style={{ left: "-32cqw", top: "-9cqw", transform: "scale(1.35)", transformOrigin: "0 0" }}>
          {screen}
        </span>
      </span>
    </S>
  );
}

function Holiday() {
  const tree = (l: number, h: number, c: string, d: number) => (
    <span key={l} className="ma-rise absolute block" style={{ left: `${l}cqw`, bottom: "6cqw", width: `${h * 0.62}cqw`, height: `${h}cqw`, background: c, clipPath: "polygon(50% 0,78% 36%,66% 36%,90% 68%,76% 68%,100% 100%,0 100%,24% 68%,10% 68%,34% 36%,22% 36%)", transformOrigin: "50% 100%", animationDelay: `${d}s` }} />
  );
  return (
    <S bg="#B3261E">
      <span className="absolute" style={{ left: "6cqw", right: "6cqw", bottom: "3cqw", height: "12cqw", background: "#FFF6E6", clipPath: "polygon(6% 0,94% 0,100% 100%,0 100%)" }} />
      {tree(8, 30, "#14503A", 0.2)}
      {tree(21, 22, "#1F6E50", 0.35)}
      {tree(66, 24, "#1F6E50", 0.4)}
      {tree(76, 32, "#14503A", 0.25)}
      <span className="ma-rise absolute block overflow-hidden" style={{ left: "35cqw", bottom: "8cqw", width: "30cqw", height: "38cqw", border: "1.4cqw solid #FFF6E6", background: "#FFF6E6", transformOrigin: "50% 100%", animationDelay: ".5s" }}>
        <Pic src={IMG.avLena} w={360} style={{ objectPosition: "50% 20%" }} />
      </span>
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="ma-snow absolute block rounded-full bg-white" style={{ left: `${(i * 37) % 98}cqw`, top: `${(i * 23) % 50}cqw`, width: `${1 + (i % 3) * 0.4}cqw`, height: `${1 + (i % 3) * 0.4}cqw`, animationDelay: `${-i * 0.5}s` }} />
      ))}
    </S>
  );
}

const ART: Record<string, (p: { brand?: string }) => ReactNode> = { flash: Flash, cards: Cards, geo: Geo, minimal: Minimal, web: Web, stats: Stats, scenes: Scenes, glass: Glass, holiday: Holiday };

/** 模板画面：有真实成片的放成片，其余现场画 */
export function MotionView({ t, auto = true, brand }: { t: MotionTpl; auto?: boolean; brand?: string }) {
  const A = t.art ? ART[t.art] : null;
  return <span className="relative block aspect-video w-full overflow-hidden bg-[#F5F5F5]">{t.vid ? <Clip vid={t.vid} auto={auto} /> : A ? <A brand={brand} /> : null}</span>;
}
export const MotionById = ({ id, auto, brand }: { id: string; auto?: boolean; brand?: string }) => <MotionView t={MOTION_BY[id]!} auto={auto} brand={brand} />;
