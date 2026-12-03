"use client";

/* #07 模板 Try 流程:点 Try 后不再把整段 prompt 和模板原图塞进输入框，而是进「Make it yours」填空面板——
   按模板列出上传位(写清要什么，原图作为示例)、一两个可选文字;原始 prompt 收进 Advanced;
   换图后由 Agent 改写 prompt 并移除模板原图引用;缺图 / 未填占位不能生成;有台词时声音默认开。 */

import { AlertTriangle, Check, ChevronDown, ChevronRight, Image as ImageIcon, Mic, Music, Plus, Search, Sparkles, UploadCloud, Volume2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ScreenProps, ScreenSpec } from "../types";
import { PageShell, MEDIA, Media, Btn, Tag, Switch, IconBtn, SHADOW_FLOAT } from "../kit";
import { GenBtn, Thumb } from "./_node";

export const spec: ScreenSpec = {
  states: [
    { id: "default", label: "改后：点 Try 进入填空面板" },
    { id: "filled", label: "传好两张图：prompt 自动改写" },
    { id: "advanced", label: "展开 View prompt：未填占位拦截" },
    { id: "audioOff", label: "关掉声音：有台词时提醒" },
  ],
  feature: [
    "首页模板墙 / Marketing Agent 的模板卡片点「Try」→ 不再把整段 prompt 和模板参考图填进输入框，改为打开「Make it yours」面板。",
    "左侧是模板成片预览（循环播放），下方写明成片规格（Seedance 2.0 · 15s · 1080p）和是否带声音（Voiceover / Music 标签，无声模板标「No audio」）。",
    "右侧按模板需要列出上传位，每个位写清要什么（Your product photo / Your model photo），旁边小图是模板原图，标「Example」。点上传位 → 本地上传 / 从 Assets 选。",
    "可选文字：产品名、主打卖点。没填时 Agent 从上传的产品图里识别。",
    "两张图都上传后，面板顶部出现绿色提示，说明 prompt 被改了什么（如「3 lines about the template product rewritten · image 3, 4 removed」）。",
    "「Also send the template's example images」默认关：只把用户的图发给模型；用户主动打开才连模板原图一起提交。",
    "原始 prompt 收在底部「View prompt」里，默认折叠；展开后 {product}、{model} 显示为橙色变量，用户可直接改文字。",
    "prompt 里有台词时 Audio 默认开；Generate 按钮上写出预估积分。",
  ],
  edge: [
    "必填图没上传：Generate 置灰，底部写「Add your model photo to continue」。",
    "prompt 里还留着 [e.g. …] 这类没填的占位：展开 View prompt 时高亮成红色，Generate 置灰并写「Replace 1 placeholder before generating」。",
    "上传的图识别不出产品 / 人物（如纯色图、截图）：上传位下方提示「We couldn't find a product in this photo」，仍可生成但不自动改写 prompt。",
    "上传失败或格式不支持：上传位显示「Upload failed · Retry」，支持 JPG / PNG / WebP，20 MB 以内。",
    "用户关闭 Audio 且 prompt 里有台词：开关下方黄色提示「This prompt has dialogue. The video will be silent.」，不拦截。",
    "积分不足：Generate 换成「Get more credits」。",
  ],
  refs: [
    {
      name: "Higgsfield Apps",
      how: "每个 App 是现成格式：上传自己的照片、选预设、点 Generate，不需要写 prompt；我们照它把模板 Try 改成「上传位 + Generate」，prompt 收进 Advanced。",
      url: "https://higgsfield.ai/apps",
    },
    {
      name: "CapCut 模板",
      how: "模板作者把素材标成「可替换」，用户点 Use template 后只看到一排待替换的槽位，逐个换成自己的素材；我们照它按模板列出上传位，并写清每个位要什么。",
      url: "https://www.capcut.com/help/how-to-set-replaceable-material-clips",
      shot: "07-capcut.png",
    },
    {
      name: "Canva 模板",
      how: "模板里的图片框可以直接「Replace」成自己的图，其余排版不动；对应我们「换图后模板原图不再提交，prompt 自动跟着改」。",
      url: "https://www.canva.com/help/using-frames/",
      shot: "07-canva.png",
    },
  ],
};

export default function Screen({ state, setState }: ScreenProps) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state === "advanced" && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [state]);
  const filled = state !== "default";
  const audioOn = state !== "audioOff";
  const adv = state === "advanced";
  const blocked = !filled || adv;

  return (
    <PageShell
      active="home"
      title="Templates"
      actions={
        <div className="flex h-9 w-[240px] items-center gap-2 rounded-md border border-[#E8E8E8] px-3 text-[13px] text-[#9E9E9E]">
          <Search size={14} />
          Search templates
        </div>
      }
    >
      {/* 背后的模板墙 */}
      <div className="grid grid-cols-5 gap-4 p-6">
        {[MEDIA.ugc1, MEDIA.serum2, MEDIA.snow, MEDIA.poster, MEDIA.ugc2, MEDIA.serum3, MEDIA.puffer, MEDIA.serum4, MEDIA.refA, MEDIA.serum1].map((m, i) => (
          <div key={i}>
            <Media src={m} ratio="4/5" video={m.endsWith(".mp4")} />
            <div className="mt-2 text-[13px] font-semibold">{["UGC style video", "Glow serum close-up", "Winter street walk", "Launch poster", "Get ready with me", "Bathroom shelfie", "Outfit lookbook", "Texture swatch", "Studio portrait", "Morning routine"][i]}</div>
          </div>
        ))}
      </div>

      {/* Make it yours 面板 */}
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#250B03]/25">
        <div className={`flex h-[724px] w-[1020px] overflow-hidden rounded-xl bg-white ${SHADOW_FLOAT}`}>
          {/* 左：模板预览 */}
          <div className="flex w-[300px] shrink-0 flex-col border-r border-[#E8E8E8] bg-[#FAFAFA] p-5">
            <div className="text-[11px] font-semibold tracking-wide text-[#9E9E9E]">TEMPLATE</div>
            <div className="mt-1 text-[16px] font-bold">UGC style video</div>
            <div className="mt-3 overflow-hidden rounded-lg">
              <Media src={MEDIA.ugc1} video ratio="9/16" className="w-full" rounded="rounded-lg" />
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Tag>
                <Mic size={11} />
                Voiceover
              </Tag>
              <Tag>
                <Music size={11} />
                Music
              </Tag>
              <Tag>0:15 · 9:16</Tag>
            </div>
            <div className="mt-2 text-[12px] text-[#6F6C6C]">Seedance 2.0 · 15s · 1080p</div>
            <div className="mt-4 space-y-1.5 border-t border-[#E8E8E8] pt-3 text-[12px] leading-[18px] text-[#6F6C6C]">
              <div className="flex gap-1.5">
                <Check size={13} className="mt-0.5 shrink-0 text-[#10A239]" />
                Your photos replace the model and product
              </div>
              <div className="flex gap-1.5">
                <Check size={13} className="mt-0.5 shrink-0 text-[#10A239]" />
                Script, camera moves and music stay the same
              </div>
            </div>
          </div>

          {/* 右：填空 */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start gap-3 px-6 pt-5">
              <div className="flex-1">
                <div className="text-[18px] leading-6 font-bold">Make it yours</div>
                <div className="mt-1 text-[13px] text-[#6F6C6C]">Add your photos. We&apos;ll swap them into the template and adjust the prompt for you.</div>
              </div>
              <IconBtn title="Close">
                <X size={16} />
              </IconBtn>
            </div>

            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-4">
              {filled ? (
                <div className="mb-3 flex items-start gap-2 rounded-lg border border-[#BFE5CB] bg-[#F1FAF4] px-3 py-2 text-[12px] leading-[18px] text-[#0B7A2B]">
                  <Sparkles size={14} className="mt-0.5 shrink-0" />
                  <span>
                    <b>Prompt updated for your photos.</b> 3 lines about the template product rewritten · image 3, 4 removed
                  </span>
                </div>
              ) : null}

              <Slot
                label="Your product photo"
                hint="A clear photo of the product on a plain background"
                example={MEDIA.serum4}
                file={filled ? { src: MEDIA.serum1, name: "serum-front.png" } : undefined}
                onUpload={() => setState("filled")}
              />
              <Slot
                label="Your model photo"
                hint="A clear, front-facing photo of the person"
                example={MEDIA.ugc1}
                exampleVideo
                file={filled ? { src: MEDIA.puffer, name: "model-anna.jpg" } : undefined}
                missing={!filled}
                onUpload={() => setState("filled")}
              />

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Field label="Product name" value={filled ? "LUMEA Vitamin C Serum" : ""} placeholder="e.g. LUMEA Vitamin C Serum" />
                <Field label="Key benefit" optional value={filled ? "Glow in 7 days" : ""} placeholder="e.g. Glow in 7 days" />
              </div>

              <div className="mt-4 divide-y divide-[#E8E8E8] rounded-lg border border-[#E8E8E8]">
                <Row title="Also send the template's example images" sub="Off · only your photos are used">
                  <Switch on={false} />
                </Row>
                <Row
                  title={
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 size={14} className="text-[#6F6C6C]" />
                      Audio
                    </span>
                  }
                  sub={audioOn ? "On by default because this prompt has dialogue" : "Off · the video will have no sound"}
                >
                  <Switch on={audioOn} onClick={() => setState(audioOn ? "audioOff" : "filled")} />
                </Row>
                {!audioOn ? (
                  <div className="flex items-center gap-2 bg-[#FFF8E1] px-3 py-2 text-[12px] text-[#7A5A00]">
                    <AlertTriangle size={13} className="shrink-0 text-[#C99500]" />
                    This prompt has dialogue. With audio off, the video will be silent.
                  </div>
                ) : null}
              </div>

              {/* Advanced · View prompt */}
              <button
                type="button"
                onClick={() => setState(adv ? "filled" : "advanced")}
                className="mt-4 inline-flex h-8 items-center gap-1 rounded-md px-1 text-[13px] font-semibold text-[#250B03] hover:bg-[#F5F5F5]"
              >
                {adv ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Advanced · View prompt
              </button>
              {adv ? (
                <div className="mt-1 rounded-lg border border-[#E8E8E8] p-3 text-[13px] leading-[22px] text-[#250B03]">
                  <Var>model</Var> holds <Var>product</Var> close to the camera in a bright bathroom, morning light, talking to a friend: &ldquo;Okay, I have to show you this —{" "}
                  <Var>product</Var> is the only thing that worked for me.&rdquo; Handheld selfie framing, natural skin texture. Speaks to{" "}
                  <span className="rounded bg-[#FDECEA] px-1 font-medium text-[#C93D1C] ring-1 ring-[#EB502D]/40">[e.g. women 25–35]</span>, upbeat and casual.
                </div>
              ) : null}
            </div>

            {/* 底部 */}
            <div className="flex h-16 shrink-0 items-center gap-3 border-t border-[#E8E8E8] px-6">
              {!filled ? (
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C93D1C]">
                  <AlertTriangle size={13} />
                  Add your product photo and model photo to continue
                </span>
              ) : adv ? (
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C93D1C]">
                  <AlertTriangle size={13} />
                  Replace 1 placeholder in the prompt before generating
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[12px] text-[#6F6C6C]">
                  <Check size={13} className="text-[#10A239]" />
                  Ready · only your 2 photos will be sent
                </span>
              )}
              <div className="ml-auto flex items-center gap-2">
                <Btn kind="ghost" size="sm">
                  Open in editor
                </Btn>
                <GenBtn credits="1,358" disabled={blocked} onClick={() => undefined} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function Slot({
  label,
  hint,
  example,
  file,
  missing,
  onUpload,
  exampleVideo,
}: {
  label: string;
  hint: string;
  example: string;
  file?: { src: string; name: string };
  missing?: boolean;
  onUpload: () => void;
  exampleVideo?: boolean;
}) {
  return (
    <div className={`mt-2 flex items-center gap-3 rounded-lg border p-2.5 border-[#E8E8E8]`}>
      {file ? (
        <div className="relative">
          <Thumb src={file.src} size={56} className="rounded-lg" />
          <span className="absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full bg-[#10A239] text-white ring-2 ring-white">
            <Check size={10} strokeWidth={3} />
          </span>
        </div>
      ) : (
        <button type="button" onClick={onUpload} className="flex size-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] text-[#6F6C6C] hover:border-[#FF5E1A] hover:text-[#FF5E1A]">
          <UploadCloud size={16} />
          <span className="text-[10px] font-semibold">Upload</span>
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold">
          {label} <span className="text-[#EB502D]">*</span>
        </div>
        <div className="truncate text-[12px] text-[#6F6C6C]">{file ? `${file.name} · Uploaded` : hint}</div>
      </div>
      {file ? (
        <Btn size="sm" kind="ghost" onClick={onUpload}>
          Replace
        </Btn>
      ) : (
        <Btn size="sm" kind="secondary" icon={<Plus size={13} />} onClick={onUpload}>
          Add photo
        </Btn>
      )}
      <div className="flex items-center gap-2 border-l border-[#E8E8E8] pl-3">
        <div className="text-right">
          <div className="text-[11px] font-semibold text-[#9E9E9E]">Example</div>
          <div className="text-[10px] text-[#9E9E9E]">{file ? "Not sent" : "From template"}</div>
        </div>
        {exampleVideo ? (
          <video src={`${example}#t=1`} muted playsInline preload="metadata" className={`size-10 shrink-0 rounded-md object-cover ${file ? "opacity-50 grayscale" : ""}`} />
        ) : (
          <Thumb src={example} size={40} className={file ? "opacity-50 grayscale" : ""} />
        )}
      </div>
    </div>
  );
}

function Field({ label, value, placeholder, optional }: { label: string; value: string; placeholder: string; optional?: boolean }) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold text-[#250B03]">
        {label} {optional ? <span className="font-normal text-[#9E9E9E]">(optional)</span> : null}
      </span>
      <div className="mt-1 flex h-9 items-center rounded-md border border-[#E8E8E8] px-3 text-[13px]">{value ? <span>{value}</span> : <span className="text-[#9E9E9E]">{placeholder}</span>}</div>
    </label>
  );
}

function Row({ title, sub, children }: { title: React.ReactNode; sub: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold">{title}</div>
        <div className="text-[12px] text-[#6F6C6C]">{sub}</div>
      </div>
      {children}
    </div>
  );
}

function Var({ children }: { children: string }) {
  return (
    <span className="inline-flex h-5 items-center gap-1 rounded bg-[#FFF1E8] px-1.5 align-[1px] text-[12px] font-semibold text-[#C2410C]">
      <ImageIcon size={10} />
      {children}
    </span>
  );
}
