// 教程：How to Make an AI Cartoon Show(v1.14 创作者玩法,2026-11-30)。格式同 ../content.ts。
// 事实来源：模型参数 v1.13 site/models/model-facts.ts;输入模式(First & Last Frame / Omni Reference / Kling 4.0 Element)v1.12 video-gen-modes capabilities.ts;
//   Canvas、Lip Sync、参考图做法沿用 ../content.ts 的 canvas / consistent-character 教程;套餐口径 geo-writing-rules。
// 硬规则：本页讲题目本身，示例用虚构的狐狸和机器人，不提 BuzzVideo 自己的教程主持人 / 吉祥物。不写积分数字。
import type { Guide } from "../../../../(v1.13)/site/learn/content";
import { SIGNUP_CREDITS } from "../../../../(v1.13)/site/tools/credits";

export const guide: Guide = {
  slug: "ai-cartoon-show",
  group: "How-to guides",
  title: "AI Animation Tutorial: Make an AI Cartoon Show | BuzzVideo",
  description: "AI animation tutorial: outline an episode, design the characters as reference images, generate each scene as a still, animate it, then add voices and sound.",
  h1: "How to make an AI cartoon show",
  answer:
    "Write a short episode outline, design each character and the art style as reference images, then generate every scene as a still with those same references and animate it with a video model. Add the character voices and sound, and put the scenes together in order. You do not need to draw or animate by hand, and reusing the same references in every shot is what keeps the characters looking the same.",
  card: "Outline, character references, scene stills, animation, voices.",
  media: { from: "video", match: "Anime style\\.", caption: "An anime-style scene at a ramen stall on a rainy night, generated with HeyGen Video. The quiet line of dialogue and the rain were generated with the clip." },
  sections: [
    {
      id: "before-you-start",
      h2: "What do you need to make cartoon videos with AI?",
      blocks: [
        {
          kind: "ul",
          items: [
            "An idea for a show: who the characters are, where it happens and what an episode is about.",
            "An episode outline of five to eight scenes. Short episodes are easier to keep consistent.",
            "An art style you can describe in one sentence, such as 2D cartoon, anime, 3D toy-like or claymation.",
            "A BuzzVideo account. The character designs, scene stills and voices can be made on free credits.",
            "A paid plan for the animation. Video models are not covered by the free credits, and the [pricing page](/pricing) shows which plan includes each one.",
          ],
        },
        { kind: "p", text: "The example in this guide is a made-up show: Juno, a fox, and Bolt, a small robot, run a late-night food truck. Design original characters for your own show. Do not copy characters from existing cartoons." },
      ],
    },
    {
      id: "episode-outline",
      h2: "How do you write an episode outline for an AI cartoon?",
      blocks: [
        { kind: "p", text: "Keep the episode to one small problem and one ending. Write it as a table of scenes. Each row becomes one still and one clip, and the dialogue column becomes the voice script." },
        {
          kind: "table",
          head: ["Scene", "What happens", "Dialogue or sound", "Shot"],
          rows: [
            ["1", "The food truck glows on an empty street at midnight", "Rain, a neon sign humming", "Wide shot, slow push-in"],
            ["2", "Juno flips noodles in a wok while Bolt wipes the counter", "Juno: \"Quiet night.\"", "Medium shot of both"],
            ["3", "The power cuts out and the truck goes dark", "Bolt: \"Uh oh.\"", "Wide shot, lights go off"],
            ["4", "Bolt opens his chest panel and lights the truck himself", "A soft electric hum", "Close-up on Bolt"],
            ["5", "A first customer walks up to the lit window", "Juno: \"Welcome in.\"", "Over-the-shoulder shot"],
          ],
        },
        {
          kind: "ul",
          items: [
            "One action per scene. A clip handles one clear action better than three.",
            "Keep each line of dialogue short enough to say in a few seconds.",
            "Note the framing for each scene: wide, medium or close-up.",
            "Reuse locations. One or two settings per episode are easier to keep consistent than five.",
          ],
        },
      ],
    },
    {
      id: "characters-and-style",
      h2: "How do you design the characters and the art style?",
      blocks: [
        { kind: "p", text: "Design the cast before you make any scene. The character images you make here are the references you attach to every shot afterwards." },
        {
          kind: "ol",
          items: [
            "Write a style line, one sentence you paste into every prompt: \"2D cartoon, bold outlines, flat colors, warm night lighting.\"",
            "Open Image in the sidebar and choose Text to Image, then pick Nano Banana 2.1.",
            "Generate each character alone on a plain background, facing the camera: \"Juno, an orange fox with a yellow apron and a red bandana, full body, plain background,\" plus your style line.",
            "Use that image as a reference and generate more angles of the same character: side view, three-quarter view, a few expressions.",
            "Generate the main setting the same way, with no characters in it.",
            "Save the best four or five images per character and one or two per setting.",
          ],
        },
        { kind: "p", text: "Give each character two or three features that are easy to name: a color, a piece of clothing, a shape. You repeat them in every prompt, and they are what viewers recognize." },
        { kind: "media", media: { from: "video", match: "comic-style beer festival poster coming to life", caption: "A comic-style poster with cartoon mascots coming to life, generated with Seedance 2.5. A comic look like this is one of the styles you can set with a style line." } },
      ],
    },
    {
      id: "scenes",
      h2: "How do you keep characters consistent and animate each scene?",
      blocks: [
        { kind: "p", text: "Make every scene as a still first, check it, then animate it. A still is quicker to fix than a clip, and the still locks the look of the shot." },
        {
          kind: "ol",
          items: [
            "For each row of the outline, generate a still. Attach the same character and setting references every time.",
            "Describe only what is new: \"Juno from my references flips noodles in a wok inside the food truck from my references. Bolt wipes the counter behind her. Keep both characters exactly as in the references.\"",
            "Compare the still with the references. Regenerate it if a color, outfit or proportion has changed.",
            "Open Video and choose Image to Video. Pick Seedance 2.5 in Model Settings, set the input mode to First & Last Frame and add the still to the Start frame slot.",
            "Describe the motion: \"Juno tosses the noodles once, steam rises, Bolt looks up. Slow push-in.\"",
            "Set the duration to fit the scene and generate.",
          ],
        },
        { kind: "p", text: "To give the video model the references directly, use Omni Reference mode instead and add the character images there. Seedance 2.5 takes up to 30 reference images, enough for the whole cast and the setting. If you want an Element slot for a character, switch to Kling 4.0: its Omni Reference mode has one, and you pick a front view first, then up to 3 more angles." },
        {
          kind: "table",
          head: ["Model", "Type", "Reference images", "Output", "Good for"],
          rows: [
            ["Nano Banana 2.1", "Image", "Up to 14", "1K, 2K or 4K", "Character designs and scene stills"],
            ["Seedream 4.5", "Image", "Up to 14", "2K or 4K", "Stills on free credits"],
            ["Seedance 2.5", "Video", "Up to 30", "4 to 30 seconds, up to 1080p", "The model this tutorial uses. Scenes with several characters and props to reference."],
            ["MiniMax H3", "Video", "Up to 9", "5 to 15 seconds, up to 4K", "Characters that talk, with native audio and lip sync"],
            ["Kling 4.0", "Video", "Up to 10", "3 to 30 seconds, 720p or 1080p", "Longer scenes in one take"],
          ],
        },
      ],
    },
    {
      id: "voices-and-sound",
      h2: "How do you add character voices and sound?",
      blocks: [
        { kind: "p", text: "There are two ways to get a character talking. Use the first for short lines inside a scene and the second when a character needs the same voice in every episode." },
        {
          kind: "table",
          head: ["Method", "How it works", "Use it when"],
          rows: [
            ["Native audio", "Write the line and the sounds into the video prompt. The model generates them with the clip.", "A short line, ambience and sound effects in one scene"],
            ["Voiceover", "Generate the lines with Seed Audio 1.0 in a voice you describe, then place them on the clips", "A recurring character or a narrator needs one steady voice"],
          ],
        },
        {
          kind: "ul",
          items: [
            "For native audio, put the line in quotes and name who says it: \"Bolt says in a small, bright voice: 'Uh oh.'\"",
            "For voiceover, open Voiceover in the sidebar and choose AI Voiceover. Write one voice description per character and reuse it word for word.",
            "Seed Audio 1.0 handles scenes with more than one speaker and works in 21 languages. It also makes music and sound effects.",
            "Add one music theme for the show and reuse it in every episode.",
          ],
        },
        { kind: "p", text: "If a voiceover line does not match the mouth, run Lip Sync on the clip with the voiceover as the speech. Test it on one scene before you do the whole episode." },
        { kind: "media", media: { from: "video", match: "Vertical anime-style scene", caption: "A vertical anime-style scene on a rooftop at sunset, generated with FLUX 3 Video. The wind, the distant train and the piano melody came from the prompt." } },
      ],
    },
    {
      id: "assemble-and-fix",
      h2: "How do you put the episode together and fix common problems?",
      blocks: [
        { kind: "p", text: "On [Canvas](/canvas), keep the whole episode on one board: the character references, each scene still, each clip and the audio, all as nodes. Regenerate one scene without touching the others, then put the clips and audio together in outline order. You can also download the clips and assemble them in any video editor." },
        {
          kind: "table",
          head: ["Problem", "Fix"],
          rows: [
            ["A character looks different from scene to scene", "Attach the original character references to every prompt, not the previous scene's output"],
            ["The art style drifts", "Paste the same style line into every prompt and include a setting reference"],
            ["Two characters blend into one", "Make each character's references separately and name who is who in the prompt"],
            ["The character changes during the clip", "Use the still as the Start frame, shorten the clip and ask for one action"],
            ["A character's voice changes between scenes", "Generate that character's lines as voiceover with the same voice description"],
            ["The scene tries to do too much", "Split it into two scenes with one action each"],
          ],
        },
      ],
    },
  ],
  buzz: {
    title: "How to do it on BuzzVideo",
    steps: ["Generate four or five reference images per character, plus the setting.", "Generate each scene as a still with the same references attached.", "Animate each still with Seedance 2.5 in Image to Video.", "Add voices, music and sound, then put the scenes together on Canvas."],
    cta: { label: "Open Canvas", href: "/canvas" },
    note: `The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images and Seed Audio 1.0, so the character designs, scene stills and voices can be made before you pay. Animating the scenes needs a paid plan, and the [pricing page](/pricing) shows which plan includes each video model.`,
  },
  faq: [
    { q: "How do I make cartoon videos with AI?", a: "Design the characters as images, generate each scene as a still with those images as references, then animate each still with a video model. Add voices and sound, and put the scenes together in order." },
    { q: "Which AI animation generator should I use for a cartoon?", a: "Use an image model for the designs and a video model for the motion. On BuzzVideo, Nano Banana 2.1 makes the character and scene stills, and Seedance 2.5 animates them. MiniMax H3 and Kling 4.0 work too." },
    { q: "How do I keep cartoon characters consistent with AI?", a: "Attach the same character reference images to every prompt and repeat the features that define the character. Nano Banana 2.1 takes up to 14 reference images, and nothing has to be trained." },
    { q: "How long can an AI cartoon episode be?", a: "As long as the scenes you put together. One clip runs up to 30 seconds on Seedance 2.5 or Kling 4.0 and up to 15 seconds on MiniMax H3, and an episode is built from many clips." },
    { q: "Can AI make the character voices?", a: "Yes. Video models can generate a spoken line with the clip, and Seed Audio 1.0 generates voiceover in a voice you describe, in 21 languages, including scenes with more than one speaker." },
    { q: "Is there a free AI animation generator?", a: `Animating needs a paid plan on BuzzVideo, and the pricing page shows which plan includes each video model. The ${SIGNUP_CREDITS} free credits new accounts get cover the character designs and scene stills on Seedream 4.5 or Seedream 5.0 lite and the voices on Seed Audio 1.0. Work made on the free plan carries a watermark.` },
    { q: "Do I need to know how to draw or animate?", a: "No. You describe the characters, the style and the action in text, and the models generate the images and the motion. What you need is a clear outline and consistent references." },
    { q: "Can I publish an AI cartoon show?", a: "Yes. Everything you generate on BuzzVideo can be used commercially on every plan. Use original characters, and check the rules of the platform you publish on." },
  ],
  sources: [],
  related: ["/image-to-video", "/canvas", "/ai-voice-over", "/ai-lip-sync", "/ai-short-drama"],
  howto: {
    name: "How to make an AI cartoon show",
    steps: [
      "Write an episode outline of five to eight scenes.",
      "Write one style line and generate reference images for each character and the setting.",
      "Generate each scene as a still with the same references attached.",
      "Check each still against the references.",
      "Animate each still as the Start frame with Seedance 2.5.",
      "Add character voices, music and sound.",
      "Put the scenes together in order.",
    ],
  },
};
