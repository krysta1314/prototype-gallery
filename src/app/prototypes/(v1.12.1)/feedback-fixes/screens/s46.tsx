"use client";
/* #46 Avatar 独立模块：左侧导航新增 Avatars,集中管理人物形象;创建时上传多张脸部 + 全身照(不同角度),
   系统逐张检查质量;生成时在 Agent / Canvas 里 @ 引用，人物更稳定。 */
import { AtSign, Check, CircleAlert, ImagePlus, Plus, RefreshCw, Search, Upload, UserRound } from "lucide-react";
import type { ScreenProps, ScreenSpec } from "../types";
import { AgentMsg, AgentShell, Btn, Card, Composer, Input, Pill, Tag, MEDIA } from "../kit";
import { Segmented, WsPage } from "./_workspace";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：Avatars 独立页面" },
    { id: "create", label: "创建：多张脸部 + 全身照" },
    { id: "quality", label: "异常：某张照片不合格" },
    { id: "use", label: "使用：在 Agent 里 @ 引用" },
  ],
  feature: [
    "左侧导航新增 Avatars（在 3D Studio 下方），页面分 My Avatars / Public Avatars；原先散落在生成面板里的人物入口统一到这里。",
    "Create avatar 分三步：Photos → Review → Voice。Photos 步骤分两组：Face 1–5 张（Front 必填，可选 Left / Right / Smile / Up），Full body 2–5 张（Front 必填，可选 Side / Back），每个格子写明角度，空格可点击上传或拖入。",
    "右侧固定显示拍摄要求（光线均匀、一人、不戴墨镜、不同角度），上传后逐张自动检查（清晰度、人脸数量、遮挡），通过的格子打绿勾。",
    "每个 Avatar 卡片显示照片数、是否带声音，点 Use 直接跳到 Agent 并带上 @名字；在 Agent 输入框或 Canvas 的 prompt 里输入 @ 也能弹出 Avatar 列表选择。",
  ],
  edge: [
    "某张照片不合格（模糊 / 多人 / 侧脸太偏 / 戴墨镜）：该格变红并写原因，如「Right side is blurry」+ Replace；其他照片不受影响，Next 置灰直到替换或删除这张。",
    "照片数不够（脸部 0 张或全身 < 2 张）：Next 置灰，上方写「Add a front face photo and at least 2 full-body photos」。",
    "上传的人像疑似公众人物 / 未成年：拦截并提示需要授权说明，不进入训练。",
    "Public Avatars 只能使用、不能编辑；团队空间里 Admin 可把自己的 Avatar 共享给团队。",
    "旧版单张照片创建的 Avatar 照常可用，卡片上提示「Add more photos for better consistency」。",
  ],
  refs: [
    {
      name: "HeyGen Photo Avatar",
      how: "HeyGen 新版 Photo Avatar 支持上传多张同一人的照片训练一个形象，官方建议 10 张以上、包含不同角度和表情，生成时人物更一致。我们把单张上传改成脸部 + 全身多角度照片，照这个思路做。",
      url: "https://help.heygen.com/en/articles/10034438-our-new-photo-avatars",
    },
    {
      name: "Higgsfield Soul ID",
      how: "Higgsfield 的 Soul ID 是独立的人物模块：Train new character 上传多张照片（要求至少一张全身照），训练后在生成时从 Character 页签选择。我们的 Avatars 独立页面和 @ 引用照这个做。",
      url: "https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-create-and-use-a-soul-id-character",
      shot: "46-higgsfield.png",
    },
  ],
};

/* 人物画面:视频取不同时间点的帧当「不同角度」的照片 */
function Person({ src, t = 0.1, video, className = "", pos = "50% 25%" }: { src: string; t?: number; video?: boolean; className?: string; pos?: string }) {
  return video ? (
    <video src={`${src}#t=${t}`} muted playsInline preload="metadata" className={`size-full object-cover ${className}`} style={{ objectPosition: pos }} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`size-full object-cover ${className}`} style={{ objectPosition: pos }} />
  );
}

const AVATARS = [
  { name: "Mia", src: MEDIA.ugc1, video: true, t: 0.5, photos: 7, voice: true },
  { name: "Jade", src: MEDIA.ugc2, video: true, t: 0.5, photos: 6, voice: true },
  { name: "Nora", src: MEDIA.puffer, video: false, t: 0, photos: 5, voice: false },
  { name: "Mia · Studio", src: MEDIA.ugc1, video: true, t: 6, photos: 4, voice: false, old: true },
];

function List({ onCreate, onUse }: { onCreate: () => void; onUse: () => void }) {
  return (
    <WsPage active="avatars" title="Avatars" actions={<Btn kind="dark" icon={<Plus size={14} />} onClick={onCreate}>Create avatar</Btn>}>
      <div className="px-6 pt-5">
        <div className="flex items-center gap-3">
          <Segmented options={[{ v: "my", label: "My Avatars" }, { v: "public", label: "Public Avatars" }]} value="my" />
          <div className="ml-auto w-[260px]">
            <Input placeholder="Search avatars" icon={<Search size={14} />} className="h-9" />
          </div>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-4">
          <button onClick={onCreate} className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] text-[#6F6C6C] hover:bg-[#F5F5F5]">
            <span className="flex size-10 items-center justify-center rounded-full bg-white text-[#250B03] shadow-[0_1px_2px_rgb(0_0_0/0.05)]">
              <Plus size={18} />
            </span>
            <span className="text-[14px] font-semibold text-[#250B03]">Create avatar</span>
            <span className="text-[12px]">Face + full-body photos</span>
          </button>
          {AVATARS.map((a) => (
            <div key={a.name} className="group min-w-0">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F5F5F5]">
                <Person src={a.src} video={a.video} t={a.t} />
                <span className="absolute top-2 left-2 inline-flex h-6 items-center rounded-full bg-black/55 px-2 text-[11px] font-semibold text-white">{a.photos} photos</span>
                <div className="absolute inset-x-2 bottom-2">
                  <Btn kind="secondary" size="sm" icon={<AtSign size={12} />} className="w-full justify-center" onClick={onUse}>
                    Use
                  </Btn>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <span className="truncate text-[14px] font-semibold">{a.name}</span>
                {a.voice ? <Tag>Voice</Tag> : null}
              </div>
              <div className={`mt-0.5 truncate text-[12px] ${a.old ? "text-[#FF5E1A]" : "text-[#6F6C6C]"}`}>{a.old ? "Add more photos for better consistency" : "Updated Dec 2"}</div>
            </div>
          ))}
        </div>
      </div>
    </WsPage>
  );
}

type Slot = { label: string; req?: boolean; t?: number; src?: string; video?: boolean; bad?: string; pos?: string };

function SlotBox({ s, tall }: { s: Slot; tall?: boolean }) {
  const filled = !!s.src;
  return (
    <div className="min-w-0">
      <div
        className={`relative overflow-hidden rounded-lg ${tall ? "aspect-[9/16]" : "aspect-square"} ${
          s.bad ? "ring-2 ring-[#EB502D]" : filled ? "" : "border border-[#E8E8E8] bg-[#FAFAFA]"
        }`}
      >
        {filled ? (
          <>
            <Person src={s.src!} video={s.video} t={s.t} pos={s.pos} className={s.bad ? "blur-[3px]" : ""} />
            {s.bad ? (
              <span className="absolute inset-x-1.5 bottom-1.5 inline-flex h-7 items-center justify-center gap-1 rounded-md bg-white text-[12px] font-semibold text-[#EB502D]">
                <RefreshCw size={12} /> Replace
              </span>
            ) : (
              <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-[#10A239] text-white">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </>
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1 text-[#9E9E9E]">
            <ImagePlus size={18} />
            <span className="text-[11px]">Upload</span>
          </div>
        )}
      </div>
      <div className="mt-1.5 flex items-center gap-1 text-[12px]">
        <span className="font-medium">{s.label}</span>
        {s.req ? <span className="text-[#9E9E9E]">· Required</span> : null}
      </div>
      {s.bad ? <div className="text-[11px] leading-4 text-[#EB502D]">{s.bad}</div> : null}
    </div>
  );
}

function Create({ quality, onNext }: { quality?: boolean; onNext: () => void }) {
  const face: Slot[] = [
    { label: "Front", req: true, src: MEDIA.ugc1, video: true, t: 0.5, pos: "50% 20%" },
    { label: "Left", src: MEDIA.ugc1, video: true, t: 3, pos: "40% 20%" },
    { label: "Right", src: MEDIA.ugc1, video: true, t: 8, pos: "60% 20%", bad: quality ? "Right side is blurry" : undefined },
    { label: "Smile", src: MEDIA.ugc1, video: true, t: 12, pos: "50% 20%" },
    { label: "Up" },
  ];
  const body: Slot[] = [
    { label: "Front", req: true, src: MEDIA.ugc1, video: true, t: 1.5, pos: "50% 50%" },
    { label: "Side", src: MEDIA.ugc1, video: true, t: 10, pos: "50% 50%" },
    { label: "Back" },
    { label: "Extra" },
    { label: "Extra" },
  ];
  const steps = ["Photos", "Review", "Voice"];
  return (
    <WsPage active="avatars" crumbs={["Avatars", "Create avatar"]}>
      <div className="flex h-full">
        <div className="min-w-0 flex-1 overflow-hidden px-8 pt-6">
          <div className="flex items-center gap-3">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <span className={`flex size-6 items-center justify-center rounded-full text-[12px] font-bold ${i === 0 ? "bg-[#250B03] text-white" : "bg-[#F0F0F0] text-[#9E9E9E]"}`}>{i + 1}</span>
                <span className={`text-[14px] ${i === 0 ? "font-semibold" : "text-[#9E9E9E]"}`}>{s}</span>
                {i < 2 ? <span className="mx-1 h-px w-8 bg-[#E8E8E8]" /> : null}
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3">
            <div className="w-[200px]">
              <Input value="Mia" className="h-9" />
            </div>
            <span className="text-[12px] text-[#6F6C6C]">Name shows up when you type @ in a prompt.</span>
          </div>

          {quality ? (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#F7C9BD] bg-[#FDF0EC] px-3 py-2 text-[13px]">
              <CircleAlert size={15} className="text-[#EB502D]" />
              <span className="font-semibold">1 photo needs replacing</span>
              <span className="text-[#6F6C6C]">· Right side is blurry. Use a sharp photo in even light.</span>
            </div>
          ) : null}

          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-[15px] font-semibold">Face</span>
            <span className="text-[12px] text-[#6F6C6C]">1–5 photos · {quality ? "3 of 4 passed" : "4 added"}</span>
          </div>
          <div className="mt-2.5 grid grid-cols-5 gap-3">
            {face.map((s, i) => (
              <SlotBox key={i} s={s} />
            ))}
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-[15px] font-semibold">Full body</span>
            <span className="text-[12px] text-[#6F6C6C]">2–5 photos from different angles · 2 added</span>
          </div>
          <div className="mt-2.5 grid w-[66%] grid-cols-5 gap-3">
            {body.map((s, i) => (
              <SlotBox key={i} s={s} tall />
            ))}
          </div>
        </div>

        <aside className="flex w-[300px] shrink-0 flex-col border-l border-[#E8E8E8] bg-[#FAFAFA] p-5">
          <div className="text-[14px] font-semibold">Photo tips</div>
          <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-[#6F6C6C]">
            {["One person, face clearly visible", "Even light, no heavy filters", "No sunglasses or masks", "Different angles and expressions", "Full-body: head to toe in frame"].map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={14} className="mt-0.5 shrink-0 text-[#10A239]" /> {t}
              </li>
            ))}
          </ul>
          <Card className="mt-5 flex items-center gap-3 p-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#F5F5F5]">
              <Upload size={16} />
            </span>
            <div className="text-[12px] text-[#6F6C6C]">
              <div className="font-semibold text-[#250B03]">Drop several photos at once</div>
              We sort them into the right slots.
            </div>
          </Card>
          <div className="mt-auto flex gap-2">
            <Btn kind="secondary" className="flex-1 justify-center">
              Cancel
            </Btn>
            <Btn kind="dark" className="flex-1 justify-center" disabled={quality} onClick={onNext}>
              Next
            </Btn>
          </div>
        </aside>
      </div>
    </WsPage>
  );
}

function Use() {
  return (
    <AgentShell
      title="LUMEA serum · Mia UGC"
      history={["LUMEA serum · Mia UGC", "LUMEA serum 4-shot UGC ad", "Pink serum launch posters", "Summer sale 9:16 video", "Holiday gift set campaign"]}
      composer={
        <div className="relative">
          {/* @ 弹出的 Avatar 列表 */}
          <div className="absolute bottom-[calc(100%+8px)] left-3 z-20 w-[280px] rounded-xl border border-[#E8E8E8] bg-white p-1.5 shadow-[0_8px_24px_rgb(37_11_3/0.10),0_1px_2px_rgb(0_0_0/0.05)]">
            <div className="px-2 py-1.5 text-[12px] text-[#9E9E9E]">Avatars</div>
            {AVATARS.slice(0, 3).map((a, i) => (
              <div key={a.name} className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${i === 0 ? "bg-[#F5F5F5]" : ""}`}>
                <span className="size-8 overflow-hidden rounded-full bg-[#F5F5F5]">
                  <Person src={a.src} video={a.video} t={a.t} pos="50% 20%" />
                </span>
                <span className="flex-1 text-[14px] font-medium">{a.name}</span>
                <span className="text-[12px] text-[#9E9E9E]">{a.photos} photos</span>
              </div>
            ))}
            <div className="mt-1 flex items-center gap-2 border-t border-[#E8E8E8] px-2 pt-2 pb-1 text-[13px] text-[#6F6C6C]">
              <UserRound size={14} /> Manage avatars
            </div>
          </div>
          <Composer
            text={
              (
                <span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF1EA] px-1.5 font-semibold text-[#FF5E1A]">@Mia</span> holding the LUMEA serum in a bright bathroom, talking to camera, 9:16
                </span>
              ) as unknown as string
            }
            chips={<Pill icon={<UserRound size={12} />}>Avatar: Mia</Pill>}
          />
        </div>
      }
    >
      <AgentMsg>
        <div className="text-[#6F6C6C]">Mia is ready. Type @ to use her in any prompt — she&apos;ll keep the same face and outfit across shots.</div>
      </AgentMsg>
    </AgentShell>
  );
}

export default function Screen({ state, setState }: ScreenProps) {
  if (state === "create") return <Create onNext={() => setState("use")} />;
  if (state === "quality") return <Create quality onNext={() => setState("use")} />;
  if (state === "use") return <Use />;
  return <List onCreate={() => setState("create")} onUse={() => setState("use")} />;
}
