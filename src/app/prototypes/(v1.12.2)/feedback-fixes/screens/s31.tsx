"use client";

/* #31 9:16 尺寸与清晰度:比例 / 清晰度旁直接显示实际输出像素;清晰度档位统一按尺寸叫(1K / 2K / 4K),
   GPT 系列的 Low / Medium / High 另标为 Quality;默认不低于 1080 × 1920;顺带：出图带大块灰条时自动重试一次不扣第二次积分。 */

import { AlertTriangle, EyeOff, Image as ImageIcon, Link2, RefreshCw } from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, CanvasShell, MEDIA, Media, Tag } from "../kit";
import { Curve, CreditsInline, GenPanel, GenerateBtn, ModelLogo, ModelPill, ParamPill, Pop, Segmented, type ModelId } from "./_quality";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：选 9:16 · 2K 直接看到 1536 × 2752" },
    { id: "low", label: "选 1K：低于 1080 × 1920 时提示" },
    { id: "gpt", label: "GPT 系列：尺寸固定，Low / Medium / High 改叫 Quality" },
    { id: "retry", label: "顺带：出图有灰色色块，自动重试一次" },
  ],
  feature: [
    "点节点面板上的比例胶囊（9:16 · 2K）→ 弹出 Image settings，分四块：Model、Aspect ratio、Resolution、Output size（参照即梦：比例 / 分辨率 / 尺寸三行）。",
    "Resolution 统一按尺寸叫 1K / 2K / 4K，每个档位下面直接写这个模型在当前比例下的实际像素（Nano Banana 2.1 的 9:16：1K = 768 × 1376、2K = 1536 × 2752、4K = 3072 × 5504）；Output size 再用 W × H 大字写一遍，换比例或换模型时实时更新。",
    "默认档改为 2K（任何模型默认输出都不低于 1080 × 1920）。选到低于 1080 × 1920 的档位时，下方出现琥珀色提示「Below 1080 × 1920」，可一键「Use 2K」。",
    "GPT-image-2 / Sunburst 这类模型尺寸由模型固定（9:16 恒为 2160 × 3840），Resolution 行换成只读的尺寸说明；原来的 Low / Medium / High 移到单独一行「Quality」，说明这是画质不是尺寸。",
    "参数胶囊和结果节点右上角都写实际像素（如 1536 × 2752），生成前后都能核对。",
    "生成后检查完整性：检测到大面积单色条带时后台自动重试一次，不扣第二次积分；节点上一条小提示说明发生了什么，坏图放进 Versions 并标「Hidden」，可回看。",
  ],
  edge: [
    "所选模型不支持当前比例：比例按钮置灰，悬停提示「Not available for this model」，自动选最接近的比例并 toast 说明。",
    "4K 需要更高套餐或更多积分：4K 档带积分数，积分不足时按钮置灰并给 Upgrade 入口。",
    "带非 9:16 参考图生成 9:16：Output size 下方提示「Your reference is 1:1 — it will be extended, not stretched」。",
    "自动重试后仍有色块：不再重试，节点提示「Still has a blank band」并给 Regenerate（照常扣分）和 Report 入口；第一次的积分自动退回。",
    "图中 Seedream 2K / 4K 像素按即梦同档位示意，上线前按各模型 API 实际尺寸填写。",
  ],
  refs: [
    { name: "即梦", how: "图片生成设置面板分三行：画面比例、分辨率（1.5K / 2K / 4K / 自定义）、尺寸（W × H 像素，可改）。选 9:16 时 1.5K = 1080 × 1920、2K = 1440 × 2560（默认）、4K = 3040 × 5404，选完就知道实际尺寸。本方案的面板结构照此。", url: "https://jimeng.jianying.com/ai-tool/image/generate", shot: "31-jimeng.png" },
    { name: "Google Gemini API", how: "Nano Banana 官方文档用 1K / 2K / 4K 档位，并按比例列出每档的实际像素表（如 9:16 · 1K = 768 × 1376）。我们的档位名和像素直接用这张表。", url: "https://ai.google.dev/gemini-api/docs/image-generation", shot: "31-google-gemini-api.png" },
  ],
};

type Res = "1k" | "2k" | "4k";
const NANO: Record<Res, string> = { "1k": "768 × 1376", "2k": "1536 × 2752", "4k": "3072 × 5504" };
const COST: Record<Res, number> = { "1k": 8, "2k": 12, "4k": 24 };

const RATIOS = [
  { r: "1:1", w: 14, h: 14 },
  { r: "9:16", w: 10, h: 16 },
  { r: "16:9", w: 16, h: 10 },
  { r: "3:4", w: 12, h: 15 },
  { r: "4:3", w: 15, h: 12 },
  { r: "2:3", w: 11, h: 16 },
  { r: "21:9", w: 18, h: 8 },
];

export default function Screen({ state, setState }: ScreenProps) {
  const gpt = state === "gpt";
  const model: ModelId = gpt ? "gpt2" : "nano21";
  const res: Res = state === "low" ? "1k" : "2k";
  const size = gpt ? "2160 × 3840" : NANO[res];
  const [w, h] = size.split(" × ");
  const retry = state === "retry";

  return (
    <CanvasShell title="LUMEA Serum Reel">
      {/* 上游参考图 */}
      <div className="absolute z-10" style={{ left: 96, top: 170, width: 150 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <ImageIcon size={13} /> Product · Image
          <span className="ml-auto text-[11px] text-[#9E9E9E]">1:1</span>
        </div>
        <div className="overflow-hidden rounded-xl border border-[#E8E8E8] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
          <Media src={MEDIA.serumSquare} ratio="1/1" rounded="rounded-none" />
        </div>
      </div>
      <Curve from={[246, 260]} to={[310, 260]} hl />

      {/* 图片节点 */}
      <div className="absolute z-10" style={{ left: 310, top: 74, width: 230 }}>
        <div className="mb-1.5 flex h-5 items-center gap-1.5 px-0.5 text-[12px] font-medium text-[#6F6C6C]">
          <ImageIcon size={13} /> Hero shot · Image
          <span className="ml-auto text-[11px] tabular-nums text-[#9E9E9E]">{retry ? "1536 × 2752" : size}</span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-[#FF5E1A] bg-white ring-[3px] ring-[#FF5E1A]/12">
          <Media src={MEDIA.serum1} ratio="9/16" rounded="rounded-none" />
          {retry ? (
            <div className="absolute inset-x-2 bottom-2 rounded-lg bg-white/95 px-2.5 py-2 shadow-[0_1px_2px_rgb(0_0_0/0.08)]">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#250B03]">
                <RefreshCw size={13} className="text-[#10A239]" /> Auto-retried once
              </div>
              <div className="mt-0.5 text-[11px] leading-4 text-[#6F6C6C]">The first result had a blank band. No extra credits were used.</div>
            </div>
          ) : null}
        </div>
      </div>

      <GenPanel
        x={310}
        y={520}
        w={560}
        prompt="LUMEA serum bottle on a marble counter by a sunlit window, pink petals, soft morning light, product hero shot."
        params={
          <>
            <ModelPill m={model} />
            <ParamPill open={!retry} onClick={() => setState(retry ? "default" : "retry")}>
              9:16 · {gpt ? "High" : res.toUpperCase()} <span className="tabular-nums text-[#9E9E9E]">{size}</span>
            </ParamPill>
            <ParamPill>1 image</ParamPill>
          </>
        }
        right={<GenerateBtn credits={gpt ? 30 : COST[res]} />}
      />

      {/* Image settings 弹层 */}
      {!retry ? (
        <Pop x={560} y={74} w={420} className="p-4">
          <div className="text-[14px] font-bold text-[#250B03]">Image settings</div>

          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Model</div>
          <div className="mt-1.5">
            <DropdownSelect
              size="md"
              label="Model"
              value={model}
              onChange={(v) => setState(v === "gpt2" ? "gpt" : "default")}
              icon={(v) => <ModelLogo m={v} size={16} />}
              options={[
                { value: "nano21", label: "Nano Banana 2.1", hint: "1K / 2K / 4K" },
                { value: "seedream", label: "Seedream 5.5", hint: "1K / 2K / 4K" },
                { value: "gpt2", label: "GPT-image-2", hint: "Fixed size · Quality Low / Medium / High" },
              ]}
            />
          </div>

          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Aspect ratio</div>
          <div className="mt-1.5 grid grid-cols-7 gap-1 rounded-md bg-[#F5F5F5] p-1">
            {RATIOS.map((x) => (
              <span key={x.r} className={`flex h-12 flex-col items-center justify-center gap-1 rounded-[6px] text-[11px] font-semibold ${x.r === "9:16" ? "bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-[#6F6C6C]"}`}>
                <span className="flex h-4 items-center"><span className="rounded-[3px] border-[1.5px] border-current" style={{ width: x.w, height: x.h }} /></span>
                {x.r}
              </span>
            ))}
          </div>

          {gpt ? (
            <>
              <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Resolution</div>
              <div className="mt-1.5 flex h-9 items-center rounded-md bg-[#F5F5F5] px-3 text-[13px] text-[#6F6C6C]">Set by this model · always 2160 × 3840 for 9:16</div>
              <div className="mt-3 flex items-center text-[12px] font-semibold text-[#6F6C6C]">
                Quality <span className="ml-1.5 font-medium text-[#9E9E9E]">Detail and finish, not size</span>
              </div>
              <div className="mt-1.5">
                <Segmented
                  value="high"
                  options={[
                    { v: "low", label: "Low", sub: "Draft" },
                    { v: "medium", label: "Medium", sub: "Standard" },
                    { v: "high", label: "High", sub: "Best detail" },
                  ]}
                />
              </div>
            </>
          ) : (
            <>
              <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Resolution</div>
              <div className="mt-1.5">
                <Segmented
                  value={res}
                  onChange={(v) => setState(v === "1k" ? "low" : "default")}
                  options={[
                    { v: "1k", label: "1K", sub: NANO["1k"] },
                    { v: "2k", label: "2K", sub: NANO["2k"] },
                    { v: "4k", label: "4K", sub: NANO["4k"] },
                  ]}
                />
              </div>
            </>
          )}

          <div className="mt-3 text-[12px] font-semibold text-[#6F6C6C]">Output size</div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex h-9 flex-1 items-center rounded-md bg-[#F5F5F5] px-3 text-[13px]">
              <span className="text-[#9E9E9E]">W</span>
              <span className="ml-auto font-semibold tabular-nums">{w}</span>
            </div>
            <Link2 size={15} className="text-[#9E9E9E]" />
            <div className="flex h-9 flex-1 items-center rounded-md bg-[#F5F5F5] px-3 text-[13px]">
              <span className="text-[#9E9E9E]">H</span>
              <span className="ml-auto font-semibold tabular-nums">{h}</span>
            </div>
            <span className="text-[12px] font-semibold text-[#9E9E9E]">px</span>
          </div>

          {state === "low" ? (
            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#F5DFA0] bg-[#FFF8E1] px-3 py-2.5">
              <AlertTriangle size={16} className="shrink-0 text-[#B98900]" />
              <div className="min-w-0 flex-1 text-[12px] leading-[18px] text-[#6F6C6C]">
                <span className="font-semibold text-[#250B03]">Below 1080 × 1920.</span> Text and small details may look soft in 9:16 ads.
              </div>
              <Btn size="sm" kind="secondary" onClick={() => setState("default")}>
                Use 2K
              </Btn>
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between text-[12px] text-[#6F6C6C]">
              <span>{gpt ? "Same size at every quality" : "Default for 9:16 · never below 1080 × 1920"}</span>
              <span>
                <CreditsInline n={gpt ? 30 : COST[res]} /> / image
              </span>
            </div>
          )}
        </Pop>
      ) : (
        <Pop x={560} y={74} w={300} className="p-3">
          <div className="text-[14px] font-bold text-[#250B03]">Versions</div>
          <div className="mt-2.5 flex flex-col gap-2">
            {[
              { name: "Attempt 2", sub: "Current · 1536 × 2752", band: false },
              { name: "Attempt 1", sub: "Blank band at bottom · no charge", band: true },
            ].map((v) => (
              <div key={v.name} className={`flex items-center gap-3 rounded-lg border p-2 ${v.band ? "border-[#E8E8E8]" : "border-[#FF5E1A]"}`}>
                <div className="relative w-[54px] overflow-hidden rounded-md">
                  <Media src={MEDIA.serum1} ratio="9/16" rounded="rounded-md" />
                  {v.band ? <span className="absolute inset-x-0 bottom-0 h-[22%] bg-[#BDBDBD]" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#250B03]">
                    {v.name}
                    {v.band ? (
                      <Tag>
                        <EyeOff size={11} /> Hidden
                      </Tag>
                    ) : null}
                  </div>
                  <div className="text-[12px] text-[#6F6C6C]">{v.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Pop>
      )}
    </CanvasShell>
  );
}
