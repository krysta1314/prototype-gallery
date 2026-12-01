// 教程：How to Start a Faceless YouTube Channel With AI(v1.14 创作者玩法,2026-11-30)。格式同 ../content.ts。
// 事实来源：模型参数 v1.13 site/models/model-facts.ts;菜单叫法 v1.12 ai-tools sidebarMenus.ts(Video → Text to Video / Image to Video;
//   Voiceover → AI Voiceover / Voice Clone;Music → Background Music);输入模式 v1.12 video-gen-modes capabilities.ts;
//   Canvas 与套餐口径沿用 ../content.ts 的 canvas / image-to-video 教程和 geo-writing-rules。
// 硬规则：不写收入、播放量、变现承诺;YouTube 政策只中立提一句「自己去查」,不展开。不写积分数字。
import type { Guide } from "../../../../(v1.13)/site/learn/content";
import { SIGNUP_CREDITS } from "../../../../(v1.13)/site/tools/credits";

export const guide: Guide = {
  slug: "faceless-youtube-channel",
  group: "How-to guides",
  title: "How to Start a Faceless YouTube Channel With AI | BuzzVideo",
  description: "Faceless YouTube channel AI guide: pick a format, write the script, generate visuals, voiceover and music, then export 16:9 videos and 9:16 Shorts.",
  h1: "How to start a faceless YouTube channel with AI",
  answer:
    "Pick one repeatable format, write a script scene by scene, then generate the visuals, the voiceover and the music with AI and put them together. On BuzzVideo you make the stills and clips with image and video models, the narration and music with Seed Audio 1.0, and export in 16:9 for YouTube and 9:16 for Shorts. You never appear on camera, and the same style line, references and voice keep every episode looking like one channel.",
  card: "Format, script, visuals, voice and music, without filming yourself.",
  media: { from: "video", match: "Stop-motion claymation explainer", caption: "A narrated claymation explainer about how yeast makes bread rise, generated with Gemini Omni Flash. The narrator's line was written into the prompt and generated with the clip." },
  sections: [
    {
      id: "pick-a-format",
      h2: "What kind of faceless YouTube channel can you make with AI?",
      blocks: [
        { kind: "p", text: "A faceless channel is one where the host never appears on camera. The video is carried by narration, visuals and music. Pick one format and keep it for every episode, so viewers know what they get and you can reuse the same prompts." },
        {
          kind: "table",
          head: ["Format", "What the viewer sees", "What you generate"],
          rows: [
            ["Narrated explainer", "Footage or diagrams that follow a voiceover", "One clip or still per point, plus narration"],
            ["Story", "Scenes that follow a narrator telling a story", "A recurring character or setting, scene by scene"],
            ["List video", "One segment per item, with a number on screen", "One or two shots per item, plus narration"],
            ["Animated short", "A short cartoon or stylized scene", "A few clips in one art style, with sound"],
          ],
        },
        { kind: "p", text: "Before you make anything, write down three things: the topic, the format and the length of an episode. Then list ten episode ideas. If you cannot list ten, the topic is too narrow." },
        { kind: "note", text: "YouTube has its own monetization policies and its own rules on disclosing altered or synthetic content. Read the current versions on YouTube's help pages before you publish." },
      ],
    },
    {
      id: "write-the-script",
      h2: "How do you write the script for a faceless video?",
      blocks: [
        { kind: "p", text: "Write the script as a two-column table: what the narrator says and what is on screen. Each row becomes one shot, so the script is also your shot list." },
        {
          kind: "ol",
          items: [
            "Open with the question or claim the video answers. Put it in the first sentence.",
            "Split the body into scenes of one idea each. One or two sentences of narration per scene.",
            "Next to each scene, describe the picture: the subject, the setting and one thing that moves.",
            "End with the takeaway and what the next episode covers.",
            "Read the script aloud with a timer. That is the length of your video, and each scene's time is the clip length you need.",
          ],
        },
        {
          kind: "table",
          head: ["Scene", "Narration", "Visual"],
          rows: [
            ["1", "Why does bread rise?", "Close-up of dough in a bowl, slowly swelling"],
            ["2", "Yeast eats the sugar in the dough and gives off gas.", "Cutaway of the dough with bubbles forming"],
            ["3", "The gas gets trapped, and the loaf doubles in size.", "Time-lapse of the dough rising past the rim"],
          ],
        },
        { kind: "p", text: "You can write the script in any writing tool. If you use ChatGPT or Claude, [BuzzVideo MCP](/mcp) lets you write the script and generate the images and audio in the same chat." },
      ],
    },
    {
      id: "generate-visuals",
      h2: "How do you generate the visuals with AI?",
      blocks: [
        { kind: "p", text: "There are two routes. Images first gives you the most control. Text to video is faster when a shot does not need to match anything else." },
        {
          kind: "table",
          head: ["Route", "How it works", "Use it when"],
          rows: [
            ["Images, then image to video", "Generate a still for each scene, check it, then animate it as the Start frame", "Shots must match each other, or a subject comes back in later scenes"],
            ["Text to video", "Describe the shot and generate the clip directly", "One-off shots such as landscapes, objects and backgrounds"],
            ["Stills only", "Use the images without animating them and let the narration carry the video", "You are starting on free credits"],
          ],
        },
        {
          kind: "ol",
          items: [
            "In the sidebar, open Image and choose Text to Image. Generate one still per scene in 16:9.",
            "Open Video and choose Image to Video. Pick Seedance 2.5 in Model Settings, set the input mode to First & Last Frame and add the still to the Start frame slot.",
            "Describe the motion: one camera move and one thing moving.",
            "In Model Settings, set Duration to the scene's narration time and Resolution to 1080p.",
            "For a shot with no still, open Video and choose Text to Video, keep Seedance 2.5, set Aspect Ratio to 16:9 and describe the shot.",
          ],
        },
        {
          kind: "table",
          head: ["Model", "Type", "Limits", "Good for"],
          rows: [
            ["Seedream 4.5", "Image", "2K or 4K, 16:9 and 9:16", "Scene stills on free credits"],
            ["Nano Banana 2.1", "Image", "1K, 2K or 4K, up to 14 reference images", "Stills that must match a style or a character"],
            ["Seedance 2.5", "Video", "4 to 30 seconds, up to 1080p", "The model this tutorial uses for every clip. The aspect ratio follows your start frame."],
            ["Kling 4.0", "Video", "3 to 30 seconds, 720p or 1080p", "Long single takes"],
            ["Wan 3.0", "Video", "2 to 30 seconds, up to 1080p", "Long clips on a budget"],
          ],
        },
        { kind: "media", media: { from: "video", match: "Nature documentary shot", caption: "A documentary-style shot of a wolf in a snowy forest, generated from a text prompt with FLUX 3 Video. A one-off shot like this suits text to video." } },
      ],
    },
    {
      id: "voiceover-and-music",
      h2: "How do you make the voiceover and music?",
      blocks: [
        {
          kind: "ol",
          items: [
            "In the sidebar, open Voiceover and choose AI Voiceover. It opens with Seed Audio 1.0 selected.",
            "Paste the narration and describe the voice, for example: \"Read this in a calm, curious voice: Why does bread rise?\"",
            "Generate the narration scene by scene or as one track, and download it as MP3 or WAV.",
            "Open Music and choose Background Music. Ask for an instrumental bed that fits the topic, with no lyrics.",
          ],
        },
        { kind: "p", text: "Seed Audio 1.0 makes voiceover, music and sound effects, speaks 21 languages and can clone a voice from a recording. Only clone a voice you have the rights to. For a long video, ElevenLabs Music v2.5 makes tracks from 3 seconds to 10 minutes." },
        { kind: "p", text: "Video models also generate sound with each clip. For a narrated video, turn off With Audio on Seedance 2.5 or Wan 3.0 so the clip's sound does not compete with the narrator. Kling 4.0 and MiniMax H3 always include sound, so mute those clips when you put the episode together." },
      ],
    },
    {
      id: "consistent-look",
      h2: "How do you keep a consistent look across episodes?",
      blocks: [
        { kind: "p", text: "A channel reads as one channel when the same few things repeat in every video. Decide them once and save them in a note you paste from." },
        {
          kind: "ul",
          items: [
            "A style line. One sentence about the look, pasted at the start of every prompt, for example: \"Warm pastel claymation, handmade textures, soft studio light.\"",
            "Reference images. Save three or four stills that define the look and attach the same ones to every image prompt. Nano Banana 2.1 takes up to 14 references per image.",
            "A recurring subject. If a narrator character or mascot appears, generate it once from several angles and reuse those references.",
            "One voice. Use the same voice description, or the same cloned voice, for every episode.",
            "One music bed, or a small set of them, reused as the channel's sound.",
            "Fixed settings: the same aspect ratio, resolution and episode structure every time.",
          ],
        },
      ],
    },
    {
      id: "assemble-and-export",
      h2: "How do you put the episode together and export it for YouTube and Shorts?",
      blocks: [
        { kind: "p", text: "On [Canvas](/canvas), every still, clip and audio track of an episode sits on one board as a node. You can regenerate one scene without redoing the rest, then put the clips and audio together. You can also download the clips and audio and assemble them in any video editor." },
        {
          kind: "table",
          head: ["Where it goes", "Aspect ratio", "How to get it"],
          rows: [
            ["YouTube video", "16:9", "Generate the stills in 16:9, or set Aspect Ratio to 16:9 in Model Settings"],
            ["YouTube Shorts", "9:16", "Regenerate the key scenes in 9:16 from the same references and prompts"],
          ],
        },
        { kind: "p", text: "The aspect ratio is set when you generate, not when you export. Make the Shorts version from the two or three strongest scenes of the episode instead of cropping the wide video, so the subject stays in frame." },
        {
          kind: "table",
          head: ["Problem", "Fix"],
          rows: [
            ["Scenes look like they come from different videos", "Paste the same style line and attach the same reference images to every prompt"],
            ["A clip is shorter than its narration", "Set Duration to the narration time, or split the scene into two shots"],
            ["The clip's own sound clashes with the narrator", "Turn off With Audio, or mute the clip in the edit"],
            ["The vertical version cuts off the subject", "Generate the scene again in 9:16 instead of cropping"],
          ],
        },
      ],
    },
  ],
  buzz: {
    title: "How to do it on BuzzVideo",
    steps: ["Write the script as scenes: narration on one side, the picture on the other.", "Generate one still per scene in 16:9, then animate it with Seedance 2.5 in Image to Video.", "Make the narration and a music bed with Seed Audio 1.0.", "Put the scenes and audio together, then remake the key scenes in 9:16 for Shorts."],
    cta: { label: "Open the AI Video Generator", href: "/ai-video-generator" },
    note: `Video models need a paid plan, and the [pricing page](/pricing) shows which plan includes each one. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0, enough to try a stills-and-narration episode. Work made on the free plan carries a watermark.`,
  },
  faq: [
    { q: "Can you start a faceless YouTube channel with AI?", a: "Yes. AI can generate the visuals, the voiceover and the music, so you never have to film yourself or record your own voice. You still choose the topic, write or edit the script and check every scene before you publish." },
    { q: "What AI tools do you need for a faceless YouTube channel?", a: "Four kinds: a writing tool for the script, an image or video generator for the visuals, a voice and music generator for the sound, and an editor to put it together. BuzzVideo covers the visuals and the sound in one account, with image models, video models and Seed Audio 1.0." },
    { q: "Can I make faceless YouTube videos with AI for free?", a: `Partly. The ${SIGNUP_CREDITS} free credits new BuzzVideo accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0 voice and music, and work made on the free plan carries a watermark. Video models need a paid plan, and the pricing page shows which plan includes each one.` },
    { q: "How long can an AI-generated clip be?", a: "Up to 30 seconds in one clip on Seedance 2.5, Kling 4.0 and Wan 3.0. A full episode is built from many clips, one per scene of the script." },
    { q: "Do I have to use my own voice?", a: "No. Seed Audio 1.0 reads your script in a voice you describe, in 21 languages. It can also clone a voice from a recording, which you should only do with a voice you have the rights to." },
    { q: "How do I make YouTube Shorts from the same episode?", a: "Regenerate the strongest scenes in 9:16 with the same references and prompts. The aspect ratio is set when you generate, so a vertical version made this way keeps the subject in frame." },
    { q: "Can I use AI-generated videos on a YouTube channel?", a: "Everything you generate on BuzzVideo can be used commercially on every plan. YouTube sets its own rules for monetization and for disclosing altered or synthetic content, so check its current policies before you publish." },
    { q: "Do I need to sign up to generate?", a: "Yes. You need a free BuzzVideo account to generate anything. BuzzVideo runs in the browser." },
  ],
  sources: [],
  related: ["/text-to-video", "/image-to-video", "/ai-voice-over", "/canvas", "/ai-video-generator"],
  howto: {
    name: "How to start a faceless YouTube channel with AI",
    steps: [
      "Pick one format and list ten episode ideas.",
      "Write the script as scenes, with narration and a visual for each.",
      "Generate one still per scene in 16:9.",
      "Animate each still with Seedance 2.5 in Image to Video, or generate one-off shots with Text to Video.",
      "Generate the voiceover and a music bed with Seed Audio 1.0.",
      "Put the clips and audio together on Canvas or in a video editor.",
      "Remake the key scenes in 9:16 for YouTube Shorts.",
    ],
  },
};
