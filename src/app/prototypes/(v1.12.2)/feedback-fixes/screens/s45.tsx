"use client";
/* #45 MCP 掉线重连：登录过期时 MCP 返回带「重新登录链接」的明确错误，并保存未完成的请求;
   用户点链接登录后请求自动接着跑(已完成的不重复扣积分);连接在使用中自动续期,Settings 里能看到状态并一键重连。 */
import { CheckCircle2, Clock3, Film, Loader2, LogIn, RefreshCw, ShieldCheck, TriangleAlert } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { Btn, Card, Credits, MEDIA, Tag } from "../kit";
import { ClientMark, SettingsShell, StandalonePage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：过期后一键重连，请求已保存" },
    { id: "resumed", label: "登录后：请求自动接着做" },
    { id: "settings", label: "Connected apps：连接状态与重连" },
  ],
  feature: [
    "AI 助手调用 BuzzVideo MCP 时登录已过期：MCP 不再返回笼统的 401，而是返回「Your BuzzVideo session expired」+ 重新登录链接，AI 助手把链接发给用户；同时把这次没做完的请求保存 24 小时。",
    "用户点链接进入重连页（浏览器里已登录 BuzzVideo 时一键重连，未登录则先走登录）：页面写明保存了哪个请求（3 product videos · LUMEA serum · 9:16）、做到哪一步（Video 1 已完成），按钮 Reconnect and continue。",
    "登录成功页：显示请求已接着跑，Video 2、3 生成中；已完成的 Video 1 不重做、不重复扣积分；提示「You can close this tab」，回到 AI 助手即可看到结果。",
    "连接在使用中自动续期（refresh token 轮换），只要每 30 天内用过一次就不会掉线；Settings › Connected apps 显示「Session renews automatically while in use」和最近使用时间。",
    "已过期的连接在 Connected apps 里标红「Signed out」，点 Reconnect 直接重新授权，不用在 AI 助手里删掉重加。",
  ],
  edge: [
    "保存的请求超过 24 小时：登录页改为「Your previous request expired. Ask your AI assistant again.」，不自动执行。",
    "重新登录用的是另一个账号 / 工作区：不自动续跑，提示「This request was saved for alex@… · PressLogic」，让用户确认后再跑。",
    "积分在过期期间被用完：续跑前检查，显示所需积分和余额，按钮改为 Add credits。",
    "用户在后台主动 Disconnect：不保存请求，AI 助手收到「Disconnected by user」，不提示重新登录。",
    "MCP 侧配合（界面看不到）：错误码区分 expired / revoked / no_credits；返回体带 resume_url 与 request_id，AI 助手可用 request_id 查询续跑结果。",
  ],
  refs: [
    {
      name: "MCP Authorization 规范",
      how: "MCP 官方授权规范要求服务端支持 refresh token 并做令牌轮换，令牌失效时返回 401 让客户端重新走授权。我们按这个做「使用中自动续期」，失效时返回带重新登录链接的明确错误。",
      url: "https://modelcontextprotocol.io/specification/2025-03-26/basic/authorization",
      shot: "45-mcp-authorization.png",
    },
    {
      name: "Notion MCP",
      how: "Notion MCP 连接失效时，客户端会提示重新连接并直接打开 Notion 授权页，重新授权后无需重新配置。我们的重新登录链接、Connected apps 里的 Reconnect 照这个思路做。",
      url: "https://developers.notion.com/docs/get-started-with-mcp",
    },
  ],
};

const SHOTS = [
  { t: "Video 1 · Morning routine", src: MEDIA.serum1 },
  { t: "Video 2 · Texture close-up", src: MEDIA.serum3 },
  { t: "Video 3 · Bathroom shelf", src: MEDIA.serum2 },
];

function RequestCard({ resumed }: { resumed?: boolean }) {
  return (
    <div className="rounded-xl border border-[#E8E8E8]">
      <div className="flex items-center gap-2 border-b border-[#E8E8E8] px-4 py-3">
        <Film size={15} className="text-[#6F6C6C]" />
        <span className="text-[14px] font-semibold">3 product videos · LUMEA serum · 9:16</span>
        <span className="ml-auto text-[12px] text-[#9E9E9E]">Seedance · 5s each</span>
      </div>
      <div className="divide-y divide-[#E8E8E8]">
        {SHOTS.map((s, i) => {
          const done = i === 0;
          return (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt="" className="size-10 rounded-md object-cover" />
              <span className="flex-1 text-[14px]">{s.t}</span>
              {done ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#10A239]">
                  <CheckCircle2 size={14} /> Done
                </span>
              ) : resumed ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#FF5E1A]">
                  <Loader2 size={14} className="animate-spin" /> Generating
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[12px] text-[#6F6C6C]">
                  <Clock3 size={14} /> Waiting
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SignIn({ onSignIn }: { onSignIn: () => void }) {
  return (
    <StandalonePage>
      <div className="w-[520px]">
        <Card className="p-6">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-[#FFF1EA] text-[#FF5E1A]">
            <LogIn size={18} />
          </div>
          <h1 className="text-center text-[24px] leading-8 font-bold">Reconnect your AI assistant</h1>
          <p className="mt-1.5 text-center text-[14px] text-[#6F6C6C]">Its BuzzVideo session expired. We saved the request it was working on and will pick up where it stopped.</p>
          <div className="mt-5">
            <RequestCard />
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
            <ShieldCheck size={14} className="text-[#10A239]" />
            Video 1 is already done and won&apos;t be charged again. Saved for 24 hours.
          </div>
          <Btn kind="dark" size="lg" className="mt-5 w-full justify-center" onClick={onSignIn}>
            Reconnect and continue
          </Btn>
          <div className="mt-3 text-center text-[12px] text-[#9E9E9E]">Not you? Sign in with another account</div>
        </Card>
      </div>
    </StandalonePage>
  );
}

function Resumed() {
  return (
    <StandalonePage>
      <div className="w-[520px]">
        <Card className="p-6">
          <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-[#E9F7EE] text-[#10A239]">
            <CheckCircle2 size={20} />
          </div>
          <h1 className="text-center text-[24px] leading-8 font-bold">You&apos;re reconnected</h1>
          <p className="mt-1.5 text-center text-[14px] text-[#6F6C6C]">Your request is running again. Results will show up in your AI assistant.</p>
          <div className="mt-5">
            <RequestCard resumed />
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F7F7F7] px-3 py-2 text-[12px] text-[#6F6C6C]">
            <span>Charged for Video 2 and Video 3 only</span>
            <Credits n={240} className="text-[12px] font-semibold text-[#250B03]" />
          </div>
          <div className="mt-5 text-center text-[14px] font-medium text-[#6F6C6C]">You can close this tab.</div>
        </Card>
      </div>
    </StandalonePage>
  );
}

function ConnSettings({ onReconnect }: { onReconnect: () => void }) {
  return (
    <SettingsShell section="apps" title="Connected apps" subtitle="AI assistants and tools connected to BuzzVideo through MCP.">
      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <ClientMark size={40} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-semibold">AI assistant · Desktop</span>
                <Tag tone="green">Connected</Tag>
              </div>
              <div className="text-[12px] text-[#6F6C6C]">Workspace · PressLogic · Last used 3 min ago</div>
            </div>
            <Btn kind="secondary">Disconnect</Btn>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-[#F7F7F7] px-4 py-3">
            <RefreshCw size={16} className="text-[#10A239]" />
            <div className="flex-1">
              <div className="text-[14px] font-semibold">Session renews automatically while in use</div>
              <div className="text-[12px] text-[#6F6C6C]">Stays signed in as long as it&apos;s used at least once every 30 days.</div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <ClientMark size={40} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[16px] font-semibold">AI assistant · Web</span>
                <Tag tone="red">Signed out</Tag>
              </div>
              <div className="text-[12px] text-[#6F6C6C]">Workspace · PressLogic · Last used 41 days ago</div>
            </div>
            <Btn kind="dark" icon={<RefreshCw size={14} />} onClick={onReconnect}>
              Reconnect
            </Btn>
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-[#F7C9BD] bg-[#FDF0EC] px-4 py-3">
            <TriangleAlert size={16} className="mt-0.5 text-[#EB502D]" />
            <div className="flex-1">
              <div className="text-[14px] font-semibold">1 saved request is waiting</div>
              <div className="text-[12px] text-[#6F6C6C]">3 product videos · LUMEA serum · 9:16 — reconnect within 22 hours to continue it.</div>
            </div>
          </div>
        </Card>
        <div className="mt-1 text-[13px] font-semibold">Recent activity</div>
        <div className="divide-y divide-[#E8E8E8] rounded-lg border border-[#E8E8E8]">
          {[
            ["Today 14:02", "AI assistant · Desktop", "generate_video × 2", "Resumed after reconnect"],
            ["Today 13:48", "AI assistant · Desktop", "Session expired", "Request saved"],
            ["Today 13:46", "AI assistant · Desktop", "generate_video × 1", "Done"],
          ].map((r) => (
            <div key={r[0]} className="flex h-11 items-center gap-3 px-4 text-[13px]">
              <span className="w-[110px] text-[#9E9E9E]">{r[0]}</span>
              <span className="w-[200px]">{r[1]}</span>
              <span className="flex-1 font-mono text-[12px]">{r[2]}</span>
              <span className="text-[#6F6C6C]">{r[3]}</span>
            </div>
          ))}
        </div>
      </div>
    </SettingsShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "resumed") return <Resumed />;
  if (state === "settings") return <ConnSettings onReconnect={() => setState("default")} />;
  return <SignIn onSignIn={() => setState("resumed")} />;
}
