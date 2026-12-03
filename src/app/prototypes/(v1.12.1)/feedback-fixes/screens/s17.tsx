"use client";
/* #17 MCP 选择工作区:BuzzVideo MCP 授权页列出所有工作区(类型、成员、剩余积分),默认选积分最多的团队空间，
   0 积分的空间给出提示;连上后可以在 Settings › Connected apps 直接切换工作区，不用断开重连。 */
import { useState } from "react";
import { ArrowLeftRight, CircleAlert, Clock3, Link2, ShieldCheck } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Card, Logo, Tag, Toast } from "../kit";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { ClientMark, CreditsLine, PlanTag, Radio, SettingsShell, StandalonePage, WORKSPACES, WsMark } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：授权页选工作区" },
    { id: "zero", label: "异常：选了 0 积分的空间" },
    { id: "settings", label: "设置页：已连接后切换工作区" },
    { id: "switched", label: "切换成功" },
  ],
  feature: [
    "AI 助手连接 BuzzVideo MCP 时打开授权页：列出用户所在的全部工作区，每行显示名称、类型（Personal / Team）、套餐、成员数和剩余积分。",
    "默认选中剩余积分最多的团队空间，并标「Recommended」；用户可点任意一行切换选择，点 Allow access 完成授权。",
    "授权页说明「Credits and assets come from this workspace」：生成扣这个空间的积分，素材进这个空间的 Assets。",
    "连上后在 Settings › Connected apps 看到这个连接当前用的工作区，用下拉直接换，不用断开重连；换完 AI 助手下一次调用就生效。",
    "MCP 侧配合（界面看不到）：get_usage 返回当前工作区名称和类型；积分不足的报错写明当前连的是哪个空间、几积分，并列出还有哪个空间可用；新增 switch_workspace；list_assets 每次标明素材所属工作区。",
  ],
  edge: [
    "选中 0 积分的空间：该行下方出现提示「This workspace has no credits. Generations will fail until you add credits.」，Allow access 仍可点（只想读素材的场景），按钮文案不变。",
    "只有一个工作区：不显示列表，直接显示这个空间和积分，保留说明文字。",
    "用户在某空间被移除 / 空间到期：Connected apps 里该连接显示「Workspace unavailable」，下拉只列可用空间，AI 助手调用时返回明确错误。",
    "切换失败（网络 / 权限）：顶部红色 toast「Couldn't switch workspace. Try again.」，保持原空间不变。",
  ],
  refs: [
    {
      name: "Notion MCP",
      how: "连接 Notion MCP 时浏览器打开「Connect with Notion MCP」授权页，页面上有「Select workspace」下拉，先选工作区再 Continue，之后 AI 只能读写所选工作区。我们授权页同样把选空间放在 Allow 之前。",
      url: "https://developers.notion.com/docs/get-started-with-mcp", shot: "17-notion-mcp.png",
    },
    {
      name: "Slack",
      how: "第三方应用 OAuth 安装页右上角是工作区切换，页面主体写明应用会获得哪些权限、装到哪个工作区。我们把空间、类型、积分写在每一行，减少选错。",
      url: "https://api.slack.com/authentication/oauth-v2", shot: "17-slack.png",
    },
  ],
};

function Consent({ sel, setSel, onAllow }: { sel: string; setSel: (s: string) => void; onAllow: () => void }) {
  return (
    <StandalonePage>
      <div className="w-[560px]">
        <div className="mb-5 flex items-center justify-center gap-3">
          <ClientMark size={44} />
          <Link2 size={18} className="text-[#9E9E9E]" />
          <Logo size={44} />
        </div>
        <Card className="p-6">
          <h1 className="text-center text-[24px] leading-8 font-bold">Connect your AI assistant</h1>
          <p className="mt-1.5 text-center text-[14px] text-[#6F6C6C]">Choose the workspace it can use. Credits and assets come from this workspace.</p>
          <div className="mt-5 flex flex-col gap-2">
            {WORKSPACES.map((w, i) => {
              const on = sel === w.id;
              const zero = w.credits === 0;
              return (
                <div key={w.id}>
                  <button
                    type="button"
                    onClick={() => setSel(w.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-[#FF5E1A] bg-[#FFF8F4] ring-[3px] ring-[#FF5E1A]/12" : "border-[#E8E8E8] bg-white hover:bg-[#FAFAFA]"}`}
                  >
                    <Radio on={on} />
                    <WsMark name={w.mark} color={w.color} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[14px] font-semibold">{w.name}</span>
                        <PlanTag plan={w.plan} />
                        {i === 0 ? <Tag tone="green">Recommended</Tag> : null}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[#6F6C6C]">
                        {w.kind} · {w.kind === "Personal" ? "Only your own assets" : `${w.members} members · shared assets and credits`}
                      </div>
                    </div>
                    <div className="text-right">
                      <CreditsLine n={w.credits} zero={zero} />
                      <div className="text-[11px] text-[#9E9E9E]">credits left</div>
                    </div>
                  </button>
                  {on && zero ? (
                    <div className="mt-1.5 flex items-start gap-2 rounded-lg bg-[#FDECEA] px-3 py-2 text-[12px] leading-[18px] text-[#C93D1C]">
                      <CircleAlert size={14} className="mt-0.5 shrink-0" />
                      This workspace has no credits. Generations will fail until you add credits or switch to a team workspace.
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div className="mt-5 rounded-lg bg-[#F7F7F7] px-4 py-3 text-[13px] leading-5 text-[#6F6C6C]">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#250B03]">
              <ShieldCheck size={14} /> Your AI assistant will be able to
            </div>
            Generate images, videos and audio · Use credits · Read and add assets in this workspace
          </div>
          <div className="mt-5 flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
              <ArrowLeftRight size={13} /> You can switch workspaces later without reconnecting.
            </span>
            <div className="ml-auto flex gap-2">
              <Btn kind="secondary" size="lg">
                Cancel
              </Btn>
              <Btn kind="dark" size="lg" onClick={onAllow}>
                Allow access
              </Btn>
            </div>
          </div>
        </Card>
      </div>
    </StandalonePage>
  );
}

function Settings({ switched, onSwitch }: { switched: boolean; onSwitch: () => void }) {
  const [ws, setWs] = useState<string>(switched ? "presslogic" : "personal");
  const opts = WORKSPACES.map((w) => ({ value: w.id, label: w.name, hint: `${w.kind} · ${w.credits.toLocaleString("en-US")} credits` }));
  const cur = WORKSPACES.find((w) => w.id === ws)!;
  return (
    <SettingsShell section="apps" title="Connected apps" subtitle="AI assistants and tools connected to BuzzVideo through MCP.">
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <ClientMark size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold">AI assistant</span>
              <Tag tone="green">Connected</Tag>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
              <Clock3 size={12} /> Connected Nov 28 · Last used 3 min ago
            </div>
          </div>
          <Btn kind="secondary" size="md" className="text-[#EB502D]">
            Disconnect
          </Btn>
        </div>
        <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4 border-t border-[#E8E8E8] pt-5">
          <div>
            <div className="mb-1.5 text-[14px] font-semibold">Workspace</div>
            <DropdownSelect
              label="Workspace"
              value={ws}
              options={opts}
              onChange={(v) => {
                setWs(v);
                if (v === "presslogic") onSwitch();
              }}
              icon={(v) => {
                const w = WORKSPACES.find((x) => x.id === v)!;
                return <WsMark name={w.mark} color={w.color} size={20} />;
              }}
            />
            <div className="mt-1.5 text-[12px] text-[#6F6C6C]">Generations use this workspace&apos;s credits. New assets are saved to its Assets.</div>
          </div>
          <div className="w-[180px] rounded-lg bg-[#F7F7F7] px-4 py-2.5">
            <div className="text-[11px] text-[#6F6C6C]">Credits left</div>
            <CreditsLine n={cur.credits} zero={cur.credits === 0} />
          </div>
        </div>
        {cur.credits === 0 ? (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#FDECEA] px-3 py-2 text-[12px] text-[#C93D1C]">
            <CircleAlert size={14} className="mt-0.5 shrink-0" />
            This workspace has no credits. Your AI assistant&apos;s generations will fail. Switch to PressLogic (17,240 credits).
          </div>
        ) : null}
      </Card>
      <Card className="mt-4 flex items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold">Connect another AI assistant</div>
          <div className="mt-0.5 text-[12px] text-[#6F6C6C]">Add this server URL in your assistant&apos;s connector settings. You&apos;ll pick a workspace when you sign in.</div>
        </div>
        <span className="flex h-9 w-[300px] items-center rounded-md border border-[#E8E8E8] bg-[#F7F7F7] px-3 font-mono text-[12px] text-[#250B03]">https://mcp.buzzvideo.ai/v1</span>
        <Btn kind="secondary" size="md">Copy</Btn>
      </Card>
      <div className="mt-6 text-[14px] font-semibold">Recent activity</div>
      <Card className="mt-2 divide-y divide-[#E8E8E8]">
        {[
          ["generate_video", "LUMEA serum · 9:16 · 10s", "120 credits", "3 min ago"],
          ["list_assets", "12 assets", "—", "5 min ago"],
          ["get_usage", "Checked credits", "—", "6 min ago"],
        ].map((r, i) => (
          <div key={i} className="flex h-11 items-center gap-3 px-4 text-[13px]">
            <code className="w-[130px] font-mono text-[12px] text-[#250B03]">{r[0]}</code>
            <span className="flex-1 text-[#6F6C6C]">{r[1]}</span>
            <span className="w-[90px] text-right text-[#6F6C6C] tabular-nums">{r[2]}</span>
            <span className="w-[80px] text-right text-[12px] text-[#9E9E9E]">{r[3]}</span>
          </div>
        ))}
      </Card>
    </SettingsShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  const [pick, setPick] = useState("presslogic");
  const sel = state === "zero" ? "personal" : pick === "personal" ? "presslogic" : pick;
  if (state === "settings" || state === "switched")
    return (
      <div className="relative size-full">
        <Settings key={state} switched={state === "switched"} onSwitch={() => setState("switched")} />
        {state === "switched" ? (
          <Toast tone="success" style={{ top: 8 }}>
            Switched to PressLogic. Your AI assistant will use it from the next request.
          </Toast>
        ) : null}
      </div>
    );
  return (
    <Consent
      sel={sel}
      setSel={(s) => {
        setPick(s);
        setState(s === "personal" ? "zero" : "default");
      }}
      onAllow={() => setState("settings")}
    />
  );
}
