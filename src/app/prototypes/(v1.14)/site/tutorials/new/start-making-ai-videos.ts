// 教程:How to Start Making AI Videos (Beginner Guide)。格式和事实来源同 ../content.ts 的文件头注释。
// 参数:v1.13 site/models/model-facts.ts;输入模式:v1.12 video-gen-modes/app/capabilities.ts;
// 菜单 / 设置叫法:ai-tools sidebarMenus.ts(Video → Text to Video / Image to Video)、BarMenus.tsx(Model Settings、Number of videos)、Slots.tsx。
// 不写积分数字，不换算美元。
import type { Guide } from "../../../../(v1.13)/site/learn/content";
import { SIGNUP_CREDITS } from "../../../../(v1.13)/site/tools/credits";

/* 2026-11-30 Monica:演示主要用 Seedance 2.5;具体哪个订阅能用哪个模型是 Pricing 页的事，教程里不展开 */
const NO_FREE_VIDEO = `Video models on BuzzVideo need a paid plan, and the [pricing page](/pricing) shows which plan includes each model. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5, Seedream 5.0 lite (images) and Seed Audio 1.0 (voice and music).`;

export const guide: Guide = {
  slug: "start-making-ai-videos",
  group: "How-to guides",
  title: "How to Make AI Videos: Beginner Guide | BuzzVideo",
  description: "How to make AI videos as a beginner: choose text to video or image to video, write a clear prompt, set ratio, duration and resolution, then generate.",
  h1: "How to start making AI videos (beginner guide)",
  answer:
    "To make an AI video, describe one shot in plain words or upload an image as the first frame, pick a model, set the aspect ratio, duration and resolution, and generate. On BuzzVideo this happens in Video Gen. This guide uses Seedance 2.5 for its examples, and the same steps work with the other video models in the same prompt box. Start with one short clip, then build a longer video from several clips.",
  card: "Your first AI video: the prompt, the settings and the model.",
  media: { from: "extra", match: "seedance-hero", caption: "A 15-second fantasy action scene generated with Seedance 2.5, with sound generated alongside the picture." },
  sections: [
    {
      id: "types-of-ai-video",
      h2: "What kinds of AI video can you make?",
      blocks: [
        { kind: "p", text: "An AI video generator turns a prompt into a short clip. What you give it besides the prompt decides the type. On BuzzVideo the types are input modes inside Video Gen, so you learn one screen and switch between them." },
        {
          kind: "table",
          head: ["Type", "What you give it", "Start here when"],
          rows: [
            ["Text to video", "A prompt and nothing else", "You have an idea and no footage or photos"],
            ["Image to video", "An image as the Start frame, plus a prompt for the motion", "A product, person or scene must look exactly like your photo"],
            ["Reference-based (Omni Reference)", "Images, videos or audio as references, plus a prompt", "The references guide the look, the motion or the sound, but are not the first frame"],
            ["Edit Video and Extend Video", "A clip you already have", "You want to change part of a clip or keep it going"],
          ],
        },
        { kind: "p", text: "For a first try, use text to video. It needs no assets, so you see how prompts and settings change the result. Move to [image to video](/image-to-video) once you need a real product or face to stay the same." },
      ],
    },
    {
      id: "first-video",
      h2: "How do you make your first AI video on BuzzVideo?",
      blocks: [
        {
          kind: "ol",
          items: [
            "Create a BuzzVideo account. Signing up is free, and you need to be signed in to generate.",
            "In the sidebar, open Video and choose Text to Video. It opens Video Gen with a prompt you can edit.",
            "Replace the prompt with one shot: who or what is in it, what happens, where, and how the camera moves.",
            "Open Model Settings, pick Seedance 2.5, then set the Aspect Ratio, Duration and Resolution.",
            "Check the credit price and generate.",
            "Watch the result, change one thing in the prompt and run it again.",
          ],
        },
        { kind: "p", text: "A beginner prompt has four parts: the subject, the action, the scene and the camera. Add the sound if it matters. An example: \"A potter's clay-covered hands shape a tall vase on a spinning wheel in a sunlit studio. Slow dolly-in. Sound: the hum of the wheel.\" One subject and one camera move per clip is easier for a model to get right than a list of events." },
        { kind: "media", media: { from: "video", match: "A woman running along a coastal trail at sunrise in an action-camera ad", caption: "An action-camera style running ad generated with Seedance 2.5." } },
        { kind: "note", text: NO_FREE_VIDEO },
      ],
    },
    {
      id: "model-settings",
      h2: "What do the Model Settings change?",
      blocks: [
        { kind: "p", text: "Model Settings sits in the prompt box. The options follow the model you pick, so a setting can show different choices after you switch models." },
        {
          kind: "table",
          head: ["Setting", "What it controls", "Beginner pick"],
          rows: [
            ["Aspect Ratio", "The shape of the frame", "9:16 for TikTok, Reels and YouTube Shorts. 16:9 for YouTube and websites. 1:1 for feed posts."],
            ["Duration", "The clip length in seconds", "5 to 10 seconds while you test. Short clips hold together better."],
            ["Resolution", "How sharp the output is, such as 480p, 720p or 1080p", "A lower resolution for drafts, then the highest one for the version you keep"],
            ["With Audio", "Whether the model generates sound with the picture", "Leave it on unless you plan to add your own voiceover or music"],
            ["Number of videos", "How many versions one run makes, from 1 to 8", "1 while you learn. More when you want options to choose from."],
          ],
        },
        { kind: "p", text: "With an image in the Start frame slot, some models take the aspect ratio from the image. Seedance 2.5 and Kling 4.0 work this way, so make the image in the shape you want the video in." },
      ],
    },
    {
      id: "pick-a-model",
      h2: "Which AI video model should a beginner pick?",
      blocks: [
        { kind: "p", text: "Start with Seedance 2.5. It is the model this guide uses, it makes clips of 4 to 30 seconds at up to 1080p, and it takes a prompt alone or a prompt with reference images. The other models run in the same prompt box, so once you are comfortable you can generate the same prompt on a second model and keep the better clip." },
        {
          kind: "table",
          head: ["Model", "Clip length", "Resolution", "Good first use"],
          rows: [
            ["Seedance 2.5", "4 to 30 seconds", "480p, 720p, 1080p", "Product and ad shots, with up to 30 reference images"],
            ["Kling 4.0", "3 to 30 seconds", "720p, 1080p", "Long single takes. Sound is always generated with the picture."],
            ["Wan 3.0", "2 to 30 seconds", "480p, 720p, 1080p", "Ads made from a product page link or a document"],
            ["MiniMax H3", "5 to 15 seconds", "768p, 2K, 4K", "The same character across several clips"],
          ],
        },
        { kind: "p", text: "If you would rather not choose, use the [Marketing Agent](/marketing-agent). You describe the goal, and it picks a model for each step and shows the plan before it spends credits." },
      ],
    },
    {
      id: "clip-to-finished-video",
      h2: "How do you go from one clip to a finished video?",
      blocks: [
        { kind: "p", text: "One generation is one shot of up to 30 seconds. A finished video is several shots plus sound. The usual path:" },
        {
          kind: "ol",
          items: [
            "Write a shot list. Three to five shots is enough for a 15-second ad.",
            "Generate a still for each shot first. Images run on free credits with Seedream 4.5 or Seedream 5.0 lite.",
            "Turn each still into a clip with First & Last Frame mode, using the still as the Start frame.",
            "Keep the shots consistent by reusing the same product or character image as a reference.",
            "Add a voiceover or music. Seed Audio 1.0 makes both.",
            "Put the clips and audio together on [Canvas](/canvas), then add cuts and captions.",
          ],
        },
        { kind: "media", media: { from: "image", match: "hand dispensing a drop of LUMEA serum", caption: "A product still generated with Seedream 4.5, one of the image models that run on free credits. A still like this can be the Start frame of a clip." } },
      ],
    },
    {
      id: "beginner-mistakes",
      h2: "What mistakes do beginners make with AI video?",
      blocks: [
        {
          kind: "table",
          head: ["Mistake", "What to do instead"],
          rows: [
            ["Putting a whole story in one prompt", "Write one shot per clip and join the clips afterwards"],
            ["Leaving out the camera", "Name one move: static, push-in, pan, orbit or follow"],
            ["Starting with the longest duration", "Test at 5 to 10 seconds, then lengthen the version that works"],
            ["Describing a product in words", "Upload a sharp product photo as the Start frame or a reference"],
            ["Changing five things between runs", "Change one thing at a time so you can see what it did"],
            ["Picking the aspect ratio last", "Decide where the video runs first, then set 9:16, 16:9 or 1:1 before you generate"],
          ],
        },
      ],
    },
  ],
  buzz: {
    title: "How to do it on BuzzVideo",
    steps: ["Open Video, then Text to Video.", "Describe one shot: subject, action, scene and camera.", "Pick Seedance 2.5, the aspect ratio, duration and resolution in Model Settings.", "Generate, change one thing and run it again."],
    cta: { label: "Open the AI Video Generator", href: "/ai-video-generator" },
    note: NO_FREE_VIDEO,
  },
  faq: [
    { q: "How do I make an AI video for free?", a: `Signing up for BuzzVideo is free, but video models need a paid plan, and the pricing page shows which plan includes each model. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0 voice and music, so you can prepare stills and a voiceover before you pay for video.` },
    { q: "Which AI video generator is good for beginners?", a: "One where you type a prompt and get a clip without learning an editor. BuzzVideo's Video Gen has one prompt box for every video model, and Model Settings keeps the choices to aspect ratio, duration, resolution and audio." },
    { q: "Do I need video editing skills to make AI videos?", a: "No. A single clip needs only a prompt and a few settings. To join several clips with a voiceover and captions, Canvas keeps every shot on one board." },
    { q: "How long can an AI video be?", a: "One clip runs up to 30 seconds on Seedance 2.5, Kling 4.0 and Wan 3.0, and 5 to 15 seconds on MiniMax H3. Longer videos are built from several clips." },
    { q: "Can I make an AI video from a photo?", a: "Yes. Choose Image to Video, add the photo to the Start frame slot and describe the motion. The photo becomes the first frame of the clip." },
    { q: "Do AI videos come with sound?", a: "Yes. The video models generate native audio with the clip. On Seedance 2.5 and Wan 3.0 you can switch it off with With Audio. Kling 4.0 and MiniMax H3 always include it." },
    { q: "Can I make AI videos without signing up?", a: "No. You need a free BuzzVideo account to generate anything. Creating the account takes no payment." },
    { q: "Can I use AI videos made on BuzzVideo commercially?", a: "Yes. Content generated on every plan can be used commercially. Results on the free plan carry a watermark, and paid plans remove it." },
  ],
  sources: [],
  related: ["/ai-video-generator", "/text-to-video", "/image-to-video", "/marketing-agent", "/canvas"],
  howto: {
    name: "How to make your first AI video",
    steps: [
      "Create a free BuzzVideo account and sign in.",
      "Open Video in the sidebar and choose Text to Video.",
      "Describe one shot: the subject, the action, the scene and the camera move.",
      "Pick Seedance 2.5 in Model Settings.",
      "Set the aspect ratio, duration and resolution.",
      "Check the credit price and generate.",
      "Change one thing in the prompt and generate again.",
    ],
  },
};
