"use client";
/* 教程中心外壳(v1.14,2026-11-26):复用 v1.13 官网的顶栏 / 页脚 / 解答页模板。
   不带 slug = 教程中心首页(教程卡片列表);带 slug = 单篇教程(GuidePage:视频位 + 步骤 + FAQ)。
   视频：现在放站内现有成片;发布到 YouTube 后把链接填进 content.ts 的 YOUTUBE,页面出现「Watch on YouTube」。 */
import { ArrowUpRight } from "lucide-react";
import { useToast } from "../../../(v1.7)/blog/toast";
import { APPLE_FONT } from "../../../(v1.12)/hybrid-reel/agent/chat/shell";
import { SiteNavHeader, type OnLink } from "../../../(v1.13)/site-nav/SiteNavHeader";
import { SiteFooter } from "../../../(v1.13)/site-nav/SiteFooter";
import { OA_WRAP } from "../../../(v1.13)/site/oa/kit";
import { GuidePage } from "../../../(v1.13)/site/learn/LearnTemplate";
import { TUTORIALS, YOUTUBE } from "./content";
import { TutorialsHub, YouTubePlayer } from "./Hub";
import { clock, hasVideo, videoLd, videoOf, watchUrl } from "./videos";

const BASE = "/prototypes/site/tutorials";

export function TutorialsShell({ slug }: { slug?: string }) {
  const [notify, toast] = useToast();
  const info = (t: string) => notify(t, "info");
  const onLink: OnLink = (l) => info(`${l.label} → ${l.href}(待建，后续批次)`);
  const g = slug ? TUTORIALS.find((t) => t.slug === slug) : undefined;
  const yt = slug ? YOUTUBE[slug] : undefined;
  const video = slug ? videoOf(slug) : undefined;
  return (
    <div className="min-h-dvh bg-black text-[#240A03]" style={{ fontFamily: APPLE_FONT }}>
      {toast}
      <SiteNavHeader overlay mark={false} onLink={onLink} onAuth={(w) => info(w === "login" ? "Log in 将打开登录弹窗" : "Start free 将打开注册弹窗")} />
      {g ? (
        <>
          <nav aria-label="Breadcrumb" className="bg-black pt-24 text-white md:pt-28">
            <div className={`${OA_WRAP} flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] text-[#9F9F9F]`}>
              <a href={BASE} className="font-semibold text-white/80 transition hover:text-white">
                ← All tutorials
              </a>
              {yt && (
                <a href={yt} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-[#FF744D] hover:underline">
                  Watch on YouTube <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              )}
            </div>
          </nav>
          {/* 2026-11-30:教程页接 YouTube。视频发布(videos.ts 填了 youtubeId)后这里出现播放器、章节和 VideoObject 结构化数据;
              没发布时只提示一句，不放假播放器 */}
          {video && (
            <section className="bg-black pt-8 text-white">
              <div className={OA_WRAP}>
                {hasVideo(video) ? (
                  <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1.4fr_0.6fr]">
                    <div>
                      <YouTubePlayer v={video} />
                      <p className="mt-3 text-[15px] font-semibold">{video.title}</p>
                    </div>
                    <div>
                      <h2 className="text-[17px] font-bold">In this video</h2>
                      <p className="mt-2 text-[14.5px] leading-relaxed text-[#B5B5B5]">{video.blurb}</p>
                      {video.chapters?.length ? (
                        <ol className="mt-4 space-y-2 text-[14.5px]">
                          {video.chapters.map(([t, name]) => (
                            <li key={t}>
                              {watchUrl(video) ? (
                                <a href={`${watchUrl(video)}&t=${t}s`} target="_blank" rel="noopener noreferrer" className="group flex gap-3 text-white/85 hover:text-white">
                                  <span className="w-10 shrink-0 font-semibold tabular-nums text-[#FF744D]">{clock(t)}</span>
                                  <span className="group-hover:underline">{name}</span>
                                </a>
                              ) : (
                                <span className="flex gap-3 text-white/85">
                                  <span className="w-10 shrink-0 font-semibold tabular-nums text-[#FF744D]">{clock(t)}</span>
                                  <span>{name}</span>
                                </span>
                              )}
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                    {videoLd(video, `https://buzzvideo.ai/tutorials/${g.slug}`) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoLd(video, `https://buzzvideo.ai/tutorials/${g.slug}`)) }} />}
                  </div>
                ) : video.phase === 1 ? (
                  <p className="text-[14px] text-[#9F9F9F]">The video version of this tutorial is coming to the BuzzVideo YouTube channel. The written steps below are ready now.</p>
                ) : null}
              </div>
            </section>
          )}
          <GuidePage g={g} onLink={onLink} />
        </>
      ) : (
        <TutorialsHub onLink={onLink} />
      )}
      <SiteFooter mark={false} onLink={onLink} notify={info} />
    </div>
  );
}
