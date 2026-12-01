// 教程:Seedance 2.5 Tutorial: Full Guide for Beginners。格式和事实来源同 ../content.ts 的文件头注释。
// 参数:v1.13 site/models/model-facts.ts(seedance-2-5 / seedance-2-0);
// 输入模式和上限:v1.12 video-gen-modes/app/capabilities.ts(seedance-2.5:omni 30 图 / 10 视频 / 10 音频、参考视频和音频各合计 30s;
//   frames 首帧必填、比例跟随首帧;edit 原片 4–30s 可带参考;extend 原片 ≤30s,可往前或往后);
// 叫法:Slots.tsx(Reference / Start frame / End frame / Edit video / Extend video)、Composer.tsx(@Image1 / @Video1 / @Audio1)、BarMenus.tsx(Model Settings)。
// 不写积分数字，不换算美元。
import type { Guide } from "../../../../(v1.13)/site/learn/content";
import { SIGNUP_CREDITS } from "../../../../(v1.13)/site/tools/credits";

/* 2026-11-30 Monica:教程不写哪个套餐含哪个模型，统一指向 Pricing 页 */
const NO_FREE_VIDEO = `Video models on BuzzVideo need a paid plan, and the [pricing page](/pricing) shows which plan includes each model. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5, Seedream 5.0 lite (images) and Seed Audio 1.0 (voice and music).`;

export const guide: Guide = {
  slug: "seedance-2-5-tutorial",
  group: "How-to guides",
  title: "Seedance 2.5 Tutorial: Full Beginner Guide | BuzzVideo",
  description: "Seedance 2.5 tutorial: how to use text to video, Omni Reference, first and last frame, Edit Video and Extend Video on BuzzVideo, with settings and prompts.",
  h1: "Seedance 2.5 tutorial: how to use it, step by step",
  answer:
    "To use Seedance 2.5, open Video Gen in BuzzVideo, pick Seedance 2.5 as the model, type a prompt or add references, set the duration and resolution, and generate. It makes clips of 4 to 30 seconds at 480p, 720p or 1080p with native audio. It has four input modes: Omni Reference, First & Last Frame, Edit Video and Extend Video.",
  card: "Every Seedance 2.5 input mode, the settings and the prompt structure.",
  media: { from: "video", match: "pop singer from backstage onto an arena stage", caption: "One continuous take generated with Seedance 2.5: the camera follows a singer from a backstage corridor onto an arena stage, with the crowd sound generated alongside the picture." },
  sections: [
    {
      id: "what-is-seedance-2-5",
      h2: "What is Seedance 2.5 and what can it do?",
      blocks: [
        { kind: "p", text: "Seedance 2.5 is a video model from ByteDance. On BuzzVideo it runs in Video Gen. With no assets added it works as text to video. Add assets and it works from references, from a first and last frame, or on a video you already have." },
        {
          kind: "table",
          head: ["Spec", "Seedance 2.5 on BuzzVideo"],
          rows: [
            ["Clip length", "4 to 30 seconds"],
            ["Resolution", "480p, 720p, 1080p"],
            ["Aspect ratios", "16:9, 9:16, 1:1, 4:3, 3:4, 21:9"],
            ["References", "Up to 30 images, 10 videos and 10 audio files"],
            ["Audio", "Native audio with the clip. The With Audio switch turns it off."],
            ["Input modes", "Omni Reference, First & Last Frame, Edit Video, Extend Video"],
          ],
        },
      ],
    },
    {
      id: "text-to-video",
      h2: "How do you make your first video with Seedance 2.5?",
      blocks: [
        {
          kind: "ol",
          items: [
            "In the sidebar, open Video and choose Text to Video. It opens Video Gen with a prompt you can edit.",
            "Open Model Settings and pick Seedance 2.5 under Model.",
            "Write the prompt and leave the asset slots empty. With no assets, the clip is generated from the text alone.",
            "Set Aspect Ratio, Duration and Resolution.",
            "Check the credit price and generate.",
          ],
        },
        {
          kind: "table",
          head: ["Setting", "Options on Seedance 2.5", "What it changes"],
          rows: [
            ["Duration", "4 to 30 seconds, in 1-second steps", "How much action fits. Long clips need a prompt with more beats."],
            ["Resolution", "480p, 720p, 1080p", "Sharpness. Draft low, then rerun the clip you keep at 1080p."],
            ["Aspect Ratio", "16:9, 9:16, 1:1, 4:3, 3:4, 21:9", "The frame shape. In First & Last Frame mode it follows your first frame."],
            ["With Audio", "Yes or No", "Whether the model generates dialogue, ambience and sound effects with the picture"],
            ["Number of videos", "1 to 8", "How many versions one run returns"],
          ],
        },
        { kind: "note", text: NO_FREE_VIDEO },
      ],
    },
    {
      id: "omni-reference",
      h2: "How do you use reference images with Omni Reference?",
      blocks: [
        { kind: "p", text: "Omni Reference mixes images, videos and audio as references. Use it when the model must keep a product, a character or a look from your files, but the file is not the exact first frame." },
        {
          kind: "ol",
          items: [
            "Set the input mode to Omni Reference.",
            "Add your files to the Reference slot. Seedance 2.5 takes up to 30 images, 10 videos and 10 audio files.",
            "Type @ in the prompt to point at a file, such as @Image1, @Video1 or @Audio1.",
            "Say what each reference is for: \"Place the product in @Image1 into the scene of @Image2, mimicking @Video1's motion, with @Audio1 as background music.\"",
            "Say what must not change, for example the label, the colors and the shape of the product.",
          ],
        },
        { kind: "p", text: "Reference videos can add up to 30 seconds in total, and reference audio can add up to 30 seconds in total." },
        { kind: "media", media: { from: "video", match: "action-camera ad", caption: "A 15-second action-camera ad generated with Seedance 2.5. The prompt tells the model to use the uploaded product image as the only product reference and splits the ad into timed shots." } },
      ],
    },
    {
      id: "frames-edit-extend",
      h2: "How do first and last frame, Edit Video and Extend Video work?",
      blocks: [
        {
          kind: "table",
          head: ["Input mode", "What you add", "What to know on Seedance 2.5"],
          rows: [
            ["First & Last Frame", "An image in the Start frame slot, and optionally one in the End frame slot", "The Start frame is required. The aspect ratio follows your first frame."],
            ["Edit Video", "A clip in the Edit video slot, plus optional reference images or videos", "The source clip is 4 to 30 seconds. The result keeps the length and shape of the source."],
            ["Extend Video", "A clip in the Extend video slot", "The source clip is up to 30 seconds. Describe what happens before or after the video."],
          ],
        },
        { kind: "p", text: "In First & Last Frame mode, the prompt describes how the start frame turns into the end frame. In Edit Video mode, name one change and list what stays the same: \"In my video, replace the background with a beach. Keep the people, motion and timing.\"" },
        { kind: "media", media: { from: "video", match: "beer festival poster coming to life", caption: "A 15-second event promo generated with Seedance 2.5 from an uploaded poster image. The prompt asks the model to keep the poster's mascots and colors and bring them to life." } },
      ],
    },
    {
      id: "prompt-structure",
      h2: "How do you write a good Seedance 2.5 prompt?",
      blocks: [
        { kind: "p", text: "Write the prompt in the order a director would brief a shot. Each part answers one question, and you can leave a part out when a reference already covers it." },
        {
          kind: "table",
          head: ["Part", "What to write", "Example"],
          rows: [
            ["Shot type", "One take or several shots, and the format", "One continuous take, no cuts"],
            ["Subject", "Who or what, with two or three visible details", "A young pop singer with long dark braids and a silver sequin jacket"],
            ["Action", "What happens, in order", "She walks down a backstage corridor, climbs the stairs and steps onto the stage"],
            ["Camera", "One move per shot", "A handheld camera follows from behind, then swings around in front of her"],
            ["Sound", "Ambience, effects or a spoken line in quotes", "Muffled bass in the corridor swelling into a crowd roar"],
            ["Exclusions", "What you don't want on screen", "No subtitles, no on-screen text, no watermark"],
          ],
        },
        { kind: "p", text: "For a clip longer than about 10 seconds, split the prompt into timed shots, such as 0 to 3s, 3 to 6s and 6 to 9s, and give each one a single action. For dialogue, put the exact line in quotes and say who speaks it." },
      ],
    },
    {
      id: "fix-problems",
      h2: "How do you fix common Seedance 2.5 problems?",
      blocks: [
        {
          kind: "table",
          head: ["Problem", "Fix"],
          rows: [
            ["The product or label changes", "Add a sharp product image as a reference and write what must stay the same"],
            ["The clip starts on the wrong picture", "Use First & Last Frame mode and put your image in the Start frame slot"],
            ["The aspect ratio isn't the one you set", "In First & Last Frame mode the ratio follows the first frame. Make the image in the shape you need."],
            ["A long clip loses the plot halfway", "Split the prompt into timed shots, or make two shorter clips"],
            ["Text or captions appear in the picture", "Add \"No subtitles, no captions, no on-screen text\" to the prompt"],
            ["You don't want the generated sound", "Turn off With Audio in Model Settings"],
            ["An edit changes too much", "Name one change per run and list the people, motion, timing and camera as things to keep"],
          ],
        },
      ],
    },
  ],
  buzz: {
    title: "How to do it on BuzzVideo",
    steps: ["Open Video, then Text to Video, and pick Seedance 2.5 in Model Settings.", "Choose the input mode: none for text to video, Omni Reference or First & Last Frame.", "Write the prompt: subject, action, camera and sound.", "Set the duration and resolution, then generate."],
    cta: { label: "Try Seedance 2.5", href: "/ai-video-generator" },
    note: NO_FREE_VIDEO,
  },
  faq: [
    { q: "How do I use Seedance 2.5?", a: "Open Video Gen on BuzzVideo, pick Seedance 2.5 in Model Settings, write a prompt and generate. Add images to the Reference slot or the Start frame slot when the clip must match your own product, character or scene." },
    { q: "Is Seedance 2.5 free?", a: `No. Seedance 2.5 is not covered by free credits. It is a video model, so it needs a paid plan, and the pricing page shows which plan includes it. Signing up is free, and the ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0.` },
    { q: "How long can a Seedance 2.5 video be?", a: "From 4 to 30 seconds per clip, set in 1-second steps. Longer videos are built from several clips or with Extend Video." },
    { q: "What resolution does Seedance 2.5 output?", a: "480p, 720p or 1080p. The aspect ratios are 16:9, 9:16, 1:1, 4:3, 3:4 and 21:9." },
    { q: "How many reference images can Seedance 2.5 use?", a: "Up to 30 images in Omni Reference mode, plus up to 10 videos and 10 audio files. You point at each one in the prompt with @, such as @Image1." },
    { q: "Does Seedance 2.5 generate audio?", a: "Yes. It generates native audio with the clip, including spoken lines you put in the prompt. Turn it off with the With Audio switch in Model Settings." },
    { q: "Can Seedance 2.5 edit or extend an existing video?", a: "Yes. Edit Video changes part of a clip of 4 to 30 seconds from a text prompt. Extend Video continues a clip of up to 30 seconds, before or after the footage you upload." },
    { q: "Seedance 2.5 vs Seedance 2.0: what is the difference?", a: "Seedance 2.5 makes clips of 4 to 30 seconds and takes up to 30 reference images, at up to 1080p. Seedance 2.0 makes clips of 4 to 15 seconds and takes up to 9 reference images, with a 4K option. Both are on BuzzVideo." },
  ],
  sources: [],
  related: ["/text-to-video", "/image-to-video", "/ai-video-extender", "/ai-video-generator", "/kling-4-0"],
  howto: {
    name: "How to use Seedance 2.5 on BuzzVideo",
    steps: [
      "Open Video in the BuzzVideo sidebar and choose Text to Video.",
      "Pick Seedance 2.5 in Model Settings.",
      "Choose an input mode, or leave the asset slots empty for text to video.",
      "Add reference images or a Start frame if the clip must match your files.",
      "Write the prompt: subject, action, camera and sound.",
      "Set the aspect ratio, duration and resolution.",
      "Check the credit price and generate.",
    ],
  },
};
