// 教程中心新增(2026-11-30):Nano Banana 2.1 怎么用(文生图 / 改图 / 参考图 / 分辨率和比例 / 当视频首帧)。
// 只写仓库里核实过的:v1.13 site/models/model-facts.ts(1K / 2K / 4K、14 种比例、参考图 14 张;Nano Banana 家族其余型号的参考图和比例数)、
// v1.12 ai-tools sidebarMenus.ts(Image → Text to Image / Image Edit 及预填提示词)、video-gen-modes ImageGenComposer.tsx(+ 上传参考图 JPG / PNG / WEBP、@ 引用、Create)、
// Slots.tsx(Start frame)、capabilities.ts(Seedance 2.5 / Kling 4.0 放了首帧后比例跟随画面)、site/models/model-content.ts(免费积分只含 Seedream 4.5 / 5.0 lite / Seed Audio 1.0)。
// 不写积分数字。
import type { Guide } from "../../../../(v1.13)/site/learn/content";
import { SIGNUP_CREDITS } from "../../../../(v1.13)/site/tools/credits";

export const guide: Guide = {
  slug: "nano-banana-2-1-tutorial",
  group: "How-to guides",
  title: "Nano Banana 2.1 Tutorial: How to Use It | BuzzVideo",
  description: "Nano Banana 2.1 tutorial: how to use Nano Banana on BuzzVideo to generate images, edit with a prompt and keep a product the same with up to 14 references.",
  h1: "Nano Banana 2.1 tutorial: how to generate and edit images",
  answer:
    "To use Nano Banana 2.1, open Image in BuzzVideo, choose Text to Image, pick Nano Banana 2.1 as the model, describe the image and press Create. To edit a picture or keep a product or person the same, upload it as a reference and say what to change and what to keep. Nano Banana 2.1 takes up to 14 reference images and outputs at 1K, 2K or 4K in 14 aspect ratios.",
  card: "Generate, edit and reuse images with Google's Nano Banana 2.1.",
  media: { from: "image", match: "Web banner for BRIVO sparkling yuzu soda", caption: "A 16:9 web banner with a headline, generated with Nano Banana 2.1 on BuzzVideo." },
  sections: [
    {
      id: "what-it-is",
      h2: "What is Nano Banana 2.1, and what do you need to use it?",
      blocks: [
        { kind: "p", text: "Nano Banana is the name of Google's AI image models. Nano Banana 2.1 is one of them: it generates an image from a text prompt, and it edits or recombines images you upload as references. On BuzzVideo it sits next to Nano Banana Pro, Nano Banana 2 and the original Nano Banana in the same model list." },
        {
          kind: "ul",
          items: [
            "A BuzzVideo account. Creating one is free, and you need to be signed in to generate.",
            "A paid plan. Nano Banana 2.1 is not covered by the free signup credits, and the [pricing page](/pricing) shows which plan includes it.",
            "A prompt in plain words: the subject, the setting, the light and the framing.",
            "Optional: up to 14 reference images in JPG, PNG or WEBP, such as a product photo or a portrait.",
          ],
        },
        { kind: "note", text: `The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite for images. Seedream 4.5 also takes up to 14 reference images, so you can practice the same steps there before you move to Nano Banana 2.1.` },
      ],
    },
    {
      id: "text-to-image",
      h2: "How do you generate an image with Nano Banana 2.1?",
      blocks: [
        {
          kind: "ol",
          items: [
            "In the sidebar, open Image and choose Text to Image. It opens Image Gen with a prompt you can edit.",
            "Click the model button and pick Nano Banana 2.1 under Google.",
            "Write the prompt. Name the subject, the surface or setting, the light and where you want empty space.",
            "Choose the aspect ratio and the resolution, and set how many images you want.",
            "Check the credit price next to the Create button, then press Create.",
          ],
        },
        { kind: "p", text: "A prompt that works: \"An ad photo of a matcha tin on a pale green seamless background, soft studio light, space at the top for a headline.\" If the image needs words in it, put the exact text in quotation marks so the model knows what to write." },
        { kind: "media", media: { from: "image", match: "round matte white tin of matcha", caption: "A studio product photo of a matcha tin on a pale green background, generated from a text prompt with Nano Banana 2.1." } },
      ],
    },
    {
      id: "edit-an-image",
      h2: "How do you edit an image with a prompt?",
      blocks: [
        { kind: "p", text: "Editing uses the same box. You upload the picture, then describe the change in a sentence. There is no mask to draw for a simple edit." },
        {
          kind: "ol",
          items: [
            "In the sidebar, open Image and choose Image Edit.",
            "Click the + button and upload the image you want to change.",
            "Pick Nano Banana 2.1 as the model.",
            "Say what to change and what to keep, for example: \"Change the background to a sunny beach. Keep the product exactly the same.\"",
            "Press Create. If the result changes too much, repeat the line about what must stay the same and name it: the label, the face, the pose.",
          ],
        },
        {
          kind: "table",
          head: ["Edit", "Prompt pattern"],
          rows: [
            ["New background", "Change the background to [a sunlit kitchen counter]. Keep the product exactly the same."],
            ["New light", "Relight my product photo with [warm golden-hour light]. Keep the product unchanged."],
            ["New angle", "Show my product from [a 45-degree side view]. Keep its shape and label the same."],
            ["Replace one area", "Replace [the plain wall] with [a window with morning light]. Keep everything else the same."],
            ["New model, same outfit", "Replace the model with [a woman in her 30s with curly hair]. Keep the outfit, pose and background."],
          ],
        },
      ],
    },
    {
      id: "reference-images",
      h2: "How do you keep a product or person the same with reference images?",
      blocks: [
        { kind: "p", text: "Reference images are how Nano Banana 2.1 keeps a product or a character consistent from one picture to the next. Nothing is trained. You attach the same references to every prompt, and the model draws the new scene around them." },
        {
          kind: "ul",
          items: [
            "Upload up to 14 reference images with the + button. For a product, use a clean front view plus the back and a close-up of the label.",
            "For a person, use a front-facing portrait plus a few other angles and a full-body shot.",
            "Type @ in the prompt to mention a specific reference, so the model knows which image is the product and which is the person.",
            "Describe only the new scene, then add the line that locks the look: \"Keep the can and its label exactly the same.\"",
            "Use the original references every time. Do not use the last output as the reference for the next one.",
          ],
        },
        { kind: "media", media: { from: "image", match: "BRIVO can beside her cheek at a sidewalk cafe", caption: "A creator-style shot with a BRIVO can, generated with Nano Banana 2.1. The can and its label come from the product image." } },
        { kind: "media", media: { from: "image", match: "BRIVO can tucked in the pocket of a black gym bag", caption: "The same can in a second scene, a gym bag in a locker room, generated with Nano Banana 2.1 in 9:16." } },
      ],
    },
    {
      id: "resolution-and-ratio",
      h2: "Which resolution and aspect ratio should you choose?",
      blocks: [
        { kind: "p", text: "Nano Banana 2.1 outputs at 1K, 2K or 4K. Draft at 1K while you work on the prompt, then make the final at 2K or 4K. The credit price changes with the resolution and shows before you press Create." },
        {
          kind: "table",
          head: ["Where the image goes", "Aspect ratio"],
          rows: [
            ["Vertical video start frame, Stories, Reels, TikTok", "9:16"],
            ["YouTube, landscape video start frame, web hero", "16:9"],
            ["Feed posts and product listings", "1:1, 4:5"],
            ["Portrait prints and posters", "2:3, 3:4"],
            ["Landscape photos and slides", "3:2, 4:3, 5:4"],
            ["Wide site and email banners", "21:9, 4:1, 8:1"],
            ["Tall skyscraper banners", "1:4, 1:8"],
          ],
        },
        {
          kind: "table",
          head: ["Model", "Reference images", "Aspect ratios"],
          rows: [
            ["Nano Banana 2.1", "Up to 14", "14"],
            ["Nano Banana Pro", "Up to 14", "10"],
            ["Nano Banana 2", "Up to 14", "14"],
            ["Nano Banana", "Up to 3", "10"],
          ],
        },
      ],
    },
    {
      id: "image-to-video",
      h2: "How do you turn a Nano Banana image into a video?",
      blocks: [
        { kind: "p", text: "An image from Nano Banana 2.1 can be the first frame of a video. The video model starts on that exact picture, so the product and the person stay the way you made them." },
        {
          kind: "ol",
          items: [
            "Generate the image in the aspect ratio you want the video in: 9:16 for vertical, 16:9 for landscape.",
            "In the sidebar, open Video and choose Image to Video.",
            "Pick Seedance 2.5 in Model Settings, set the input mode to First & Last Frame and add the image to the Start frame slot from your Assets.",
            "Describe the motion: the camera move and what moves in the scene.",
            "Set Duration and Resolution in Model Settings and generate.",
          ],
        },
        { kind: "p", text: "On Seedance 2.5 the video takes its aspect ratio from the start frame, which is why the image ratio matters. Kling 4.0 works the same way. Video models need a paid plan, and the [pricing page](/pricing) shows which plan includes each one. The full steps are in the [image to video](/image-to-video) guide, and on [Canvas](/canvas) the image and the video are two connected nodes." },
      ],
    },
  ],
  buzz: {
    title: "How to use Nano Banana 2.1 on BuzzVideo",
    steps: ["Open Image, then Text to Image, and pick Nano Banana 2.1.", "Write the prompt, or upload up to 14 reference images with the + button.", "Choose the aspect ratio and 1K, 2K or 4K.", "Press Create, then use the image as the Start frame of a Seedance 2.5 video."],
    cta: { label: "Open the AI Image Editor", href: "/ai-image-editor" },
    note: `Nano Banana 2.1 needs a paid plan, and the [pricing page](/pricing) shows which plan includes it. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images, and results on the free plan carry a watermark.`,
  },
  faq: [
    { q: "How do I use Nano Banana?", a: "Open an image generator that has the model, pick Nano Banana, type a prompt and generate. On BuzzVideo, open Image, choose Text to Image, pick Nano Banana 2.1 in the model list and press Create. To edit a picture, upload it as a reference and describe the change." },
    { q: "What is Nano Banana 2.1?", a: "Nano Banana 2.1 is an AI image model from Google. It generates images from text and edits images you upload, with up to 14 reference images, output at 1K, 2K or 4K and 14 aspect ratios on BuzzVideo." },
    { q: "Is Nano Banana 2.1 free?", a: `Not on BuzzVideo's free credits. Nano Banana 2.1 needs a paid plan, and the pricing page shows which plan includes it. The ${SIGNUP_CREDITS} free credits new accounts get work on Seedream 4.5 and Seedream 5.0 lite images.` },
    { q: "Can I use Nano Banana without signing up?", a: "No. You need a BuzzVideo account to generate, and creating one is free. Nano Banana 2.1 itself needs a paid plan, and the pricing page shows which plan includes it." },
    { q: "How many reference images does Nano Banana 2.1 take?", a: "Up to 14. Use them to keep a product, a label or a person the same across images, and type @ in the prompt to point at a specific one." },
    { q: "Can Nano Banana 2.1 edit a photo I upload?", a: "Yes. Upload the photo, then describe the change in a sentence, such as a new background, new light or a different angle. Add a line that says what must stay the same." },
    { q: "What resolution and aspect ratios does Nano Banana 2.1 support?", a: "It outputs at 1K, 2K or 4K. The 14 aspect ratios are 1:1, 4:5, 5:4, 9:16, 16:9, 2:3, 3:2, 3:4, 4:3, 21:9, 4:1, 8:1, 1:4 and 1:8." },
    { q: "Can I turn a Nano Banana image into a video?", a: "Yes. Open Image to Video, pick Seedance 2.5, set the input mode to First & Last Frame and add the image as the Start frame, then describe the motion. Video models need a paid plan, and the pricing page shows which plan includes each one." },
  ],
  sources: [],
  related: ["/ai-image-editor", "/ai-product-photography", "/consistent-character", "/image-to-video", "/canvas"],
  howto: {
    name: "How to use Nano Banana 2.1",
    steps: [
      "Open Image in the BuzzVideo sidebar and choose Text to Image.",
      "Pick Nano Banana 2.1 in the model list.",
      "Write the prompt, or upload reference images with the + button.",
      "Say what to change and what must stay the same.",
      "Choose the aspect ratio and the resolution.",
      "Check the credit price and press Create.",
      "Add the image to the Start frame slot in Image to Video and animate it with Seedance 2.5.",
    ],
  },
};
