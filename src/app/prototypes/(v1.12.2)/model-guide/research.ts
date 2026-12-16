/* #122 模型卡的调研依据(2026-12-16)。只给评审和开发核对用,不属于产品界面。
   ranks = Artificial Analysis 各榜单当天的名次;docs = 查过的文档,official 为 false 的是第三方;
   note = 和原文案不一致、或还要确认的地方;proof = 示例素材是该模型生成的证据。 */

export type Research = { ranks: [board: string, rank: number][]; docs: { url: string; official: boolean }[]; note?: string; proof?: string };

const AA = "https://artificialanalysis.ai";
export const BOARDS: Record<string, string> = {
  文生视频: `${AA}/video/leaderboard/text-to-video`,
  图生视频: `${AA}/video/leaderboard/image-to-video`,
  视频编辑: `${AA}/video/leaderboard/video-editing`,
  文生图: `${AA}/image/leaderboard/text-to-image`,
  图片编辑: `${AA}/image/leaderboard/editing`,
  配音: `${AA}/text-to-speech/leaderboard/provider-voice`,
  歌曲: `${AA}/music/leaderboard/vocals`,
  纯音乐: `${AA}/music/leaderboard/instrumental`,
};

export const RESEARCH: Record<string, Research> = {
  "seedance-2-5": {
    ranks: [["文生视频", 8], ["图生视频", 3], ["视频编辑", 6]],
    docs: [
      { url: "https://fal.ai/learn/devs/seedance-2-5-vs-seedance-2-0", official: false },
      { url: "https://www.atlascloud.ai/zh/blog/tips/seedance-2.5-flash-vs-seedance-2.5", official: false },
      { url: "https://docs.byteplus.com/docs/en/modelark/seedance-portrait-asset-guide.md", official: true },
    ],
    note: "官方说明 Seedance 2.0 / 2.5 全系都不能直接上传真人脸的参考图和视频，不只是 Fast。",
    proof: "官网 Use Case 页标的模型：Seedance 2.5（155eefdf2f）",
  },
  "seedance-2-5-flash": {
    ranks: [["文生视频", 21], ["图生视频", 12]],
    docs: [
      { url: "https://www.atlascloud.ai/zh/blog/tips/seedance-2.5-flash-vs-seedance-2.5", official: false },
      { url: "https://fal.ai/learn/devs/seedance-2-5-vs-seedance-2-0", official: false },
    ],
    note: "官方说明 Seedance 2.0 / 2.5 全系都不能直接上传真人脸的参考图和视频，不只是 Fast。最高 720p。",
    proof: "素材库记录：seedance-2.5-flash（ef352d76a1）",
  },
  "seedance-2-0": {
    ranks: [["文生视频", 15], ["图生视频", 8], ["视频编辑", 13]],
    docs: [
      { url: "https://fal.ai/learn/devs/seedance-2-5-vs-seedance-2-0", official: false },
      { url: "https://docs.byteplus.com/docs/en/modelark/seedance-portrait-asset-guide.md", official: true },
    ],
    note: "官方说明 Seedance 2.0 / 2.5 全系都不能直接上传真人脸的参考图和视频，不只是 Fast。",
    proof: "素材库记录：seedance-2（24234e3eb1）",
  },
  "seedance-2-0-fast": {
    ranks: [],
    docs: [
      { url: "https://docs.byteplus.com/docs/en/modelark/seedance-portrait-asset-guide.md", official: true },
      { url: "https://vercel.com/ai-gateway/models/seedance-2.0-fast", official: false },
      { url: "https://fal.ai/learn/devs/seedance-2-5-vs-seedance-2-0", official: false },
    ],
    note: "官方说明 Seedance 2.0 / 2.5 全系都不能直接上传真人脸的参考图和视频，不只是 Fast。原来写的「No faces」已删。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "seedance-2-0-mini": {
    ranks: [],
    docs: [
      { url: "https://replicate.com/bytedance/seedance-2.0-mini", official: false },
      { url: "https://www.hedra.com/models/video/bytedance/seedance-20-mini", official: false },
    ],
    note: "官方说明 Seedance 2.0 / 2.5 全系都不能直接上传真人脸的参考图和视频，不只是 Fast。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "kling-4-0": {
    ranks: [["文生视频", 14], ["图生视频", 9]],
    docs: [
      { url: "https://kling.ai/blog/kling-4-vs-3", official: true },
    ],
    note: "Monica 12-16 确认：可以用声音做参考。接口的声音位放的是克隆音色，最多 3 个，所以打 Voice cloning 标签。",
    proof: "素材库记录：kling-4-video（080c95d7ca）",
  },
  "kling-3-0": {
    ranks: [["文生视频", 31], ["图生视频", 33]],
    docs: [
      { url: "https://kling.ai/blog/kling-v3-vs-o3-comparison-guide", official: true },
    ],
    note: "「最多 6 个镜头」「保持 3 个角色」依据不足，已删。",
    proof: "素材库记录：kling-3-video（74b7ebeb72）",
  },
  "kling-3-0-omni": {
    ranks: [["文生视频", 30], ["图生视频", 32], ["视频编辑", 15]],
    docs: [
      { url: "https://kling.ai/blog/kling-v3-vs-o3-comparison-guide", official: true },
      { url: "https://piapi.ai/blogs/kling-3-0-vs-kling-3-0-omni-video-quality", official: false },
    ],
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "happywan": {
    ranks: [["文生视频", 2], ["图生视频", 1], ["视频编辑", 1]],
    docs: [
      { url: "https://letsdatascience.com/news/alibaba-launches-happywan-video-model-with-45-second-single-0b8f9e8a", official: false },
      { url: "https://kie.ai/blog/what-is-happywan", official: false },
    ],
    note: "原示例是用 Wan 3.0 Prime 做的，已换成 HappyWan 生成的片子。",
    proof: "生成记录：HappyWan 宣传片（7764579ecb），6 个镜头都是 HappyWan 做的",
  },
  "happywan-prime": {
    ranks: [],
    docs: [
      { url: "https://letsdatascience.com/news/alibaba-launches-happywan-video-model-with-45-second-single-0b8f9e8a", official: false },
      { url: "https://www.veo3ai.io/happy-wan-prime", official: false },
      { url: "https://www.alibabacloud.com/blog/wan3-0-vs-wan3-0-prime-faster-video-generation-at-scale_603618", official: true },
    ],
    note: "原示例是用 Wan 3.0 Prime 做的，已拿掉。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "wan-3-0": {
    ranks: [["文生视频", 5], ["图生视频", 19], ["视频编辑", 2]],
    docs: [
      { url: "https://www.alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-from-any-input_603452", official: true },
      { url: "https://www.alibabacloud.com/help/en/model-studio/wan3-0-video", official: true },
      { url: "https://fal.ai/wan-3", official: false },
    ],
    proof: "素材库记录：wan-3.0（7ef0356bcd）",
    note: "Monica 12-16 确认：读网页 / 文档已开放。",
  },
  "wan-3-0-prime": {
    ranks: [],
    docs: [
      { url: "https://www.alibabacloud.com/blog/wan3-0-vs-wan3-0-prime-faster-video-generation-at-scale_603618", official: true },
      { url: "https://vercel.com/ai-gateway/models/wan-v3.0-video-prime", official: false },
      { url: "https://www.alibabacloud.com/blog/wan3-0-30-second-ai-video-generation-from-any-input_603452", official: true },
    ],
    note: "Monica 12-16 确认：读网页 / 文档已开放，卖点已加回。",
    proof: "素材库记录：wan-3.0-prime（471eda45bb）",
  },
  "minimax-h3": {
    ranks: [["文生视频", 6], ["图生视频", 10], ["视频编辑", 9]],
    docs: [
      { url: "https://minimax.io/blog/minimax-h3", official: true },
      { url: "https://docs.aimlapi.com/api-references/video-models/minimax/h3-max", official: false },
    ],
    note: "Monica 12-16 确认：最高 4K（官方文档只写到 2K）。第三方文章转述用户反馈：会自己加没要求的台词，也会把台词分错人。",
    proof: "素材库记录：minimax-h3（ebd4da08d4）",
  },
  "minimax-h3-max": {
    ranks: [["文生视频", 11], ["图生视频", 16]],
    docs: [
      { url: "https://docs.aimlapi.com/api-references/video-models/minimax/h3-max", official: false },
      { url: "https://vercel.com/ai-gateway/models/minimax-h3-max", official: false },
    ],
    note: "2K 只有延长视频能用，所以卡片没写 2K。",
    proof: "素材库记录：minimax-h3-max（3c7db1ceda）",
  },
  "minimax-h3-max-turbo": {
    ranks: [],
    docs: [
      { url: "https://www.krea.ai/docs/api-reference/video/minimax-h3-max-turbo.md", official: false },
      { url: "https://runware.ai/docs/models/minimax-h3-max-turbo", official: false },
    ],
    note: "2K 只有延长视频能用，所以卡片没写 2K。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "gemini-omni-flash": {
    ranks: [["文生视频", 19], ["图生视频", 27], ["视频编辑", 8]],
    docs: [
      { url: "https://aistudio.google.com/docs/omni.md.txt", official: true },
      { url: "https://ai.google.dev/gemini-api/docs/models/gemini-omni-flash.md", official: true },
    ],
    note: "Google 已建议改用 1.2 版，可以考虑排到后面。",
    proof: "素材库记录：gemini-omni-flash（4f6079def3）",
  },
  "gemini-omni-1-2-flash": {
    ranks: [["文生视频", 12], ["图生视频", 22], ["视频编辑", 4]],
    docs: [
      { url: "https://aistudio.google.com/docs/omni.md.txt", official: true },
    ],
    proof: "素材库记录：gemini-omni-1.2-flash（f5fed254bf）",
  },
  "grok-imagine-video-1-5": {
    ranks: [["文生视频", 24], ["图生视频", 28]],
    docs: [
      { url: "https://docs.grok.com/developers/model-capabilities/video/overview.md", official: true },
      { url: "https://vercel.com/ai-gateway/models/grok-imagine-video-1.5/about", official: false },
    ],
    note: "用参考图出片时最高 720p。",
    proof: "素材库记录：grok-imagine-video-1.5（d8abcd2865）",
  },
  "flux-3-video": {
    ranks: [["文生视频", 16], ["图生视频", 23]],
    docs: [
      { url: "https://docs.bfl.ai/flux_3/flux3_video", official: true },
    ],
    note: "4K 是从 720p 放大的。",
    proof: "素材库记录：flux-3-video（25569dac5d）",
  },
  "flux-3-max-video": {
    ranks: [["文生视频", 9], ["图生视频", 24]],
    docs: [
      { url: "https://fal.ai/models/blackforestlabs/flux-3-max/keyframes-to-video/llms.txt", official: false },
      { url: "https://docs.bfl.ai/flux_3/flux3_video", official: true },
    ],
    note: "4K 是从 720p 放大的。",
    proof: "生成任务：官网素材工程/11-模型页示例补齐/jobs.json",
  },
  "nano-banana-3": {
    ranks: [["文生图", 5], ["图片编辑", 5]],
    docs: [
      { url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/", official: true },
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    note: "Monica 12-16 确认：拆图层已开放。4K 和 8K 是放大的。",
    proof: "模型宣传片：BuzzVideo_Demo工程/模型宣传片/Nano Banana 3",
  },
  "nano-banana-2-1": {
    ranks: [["文生图", 11], ["图片编辑", 14]],
    docs: [
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    proof: "素材库记录：nano-banana-2.1（6f5df3b8b2）",
  },
  "nano-banana-2": {
    ranks: [["文生图", 16], ["图片编辑", 21]],
    docs: [
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    proof: "生成任务：官网素材工程/11-模型页示例补齐/jobs.json",
  },
  "nano-banana-pro": {
    ranks: [["文生图", 21], ["图片编辑", 27]],
    docs: [
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    note: "榜单上已落后于新一代，去掉了「Best quality」。",
    proof: "素材库记录：nano-banana-pro（194b15f822）",
  },
  "nano-banana": {
    ranks: [["文生图", 66]],
    docs: [
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    proof: "素材库记录：nano-banana（c097d8e129）",
  },
  "nano-banana-2-lite": {
    ranks: [["文生图", 24], ["图片编辑", 45]],
    docs: [
      { url: "https://aistudio.google.com/docs/image-generation", official: true },
    ],
    proof: "素材库登记：2026-12-11 生成",
  },
  "gpt-image-2": {
    ranks: [["文生图", 7], ["图片编辑", 16]],
    docs: [
      { url: "https://developers.openai.com/api/docs/guides/image-prompting", official: true },
    ],
    proof: "素材库记录：gpt-image-2（61df8c11e4）",
  },
  "gpt-image-2-5-sunburst": {
    ranks: [["文生图", 3], ["图片编辑", 4]],
    docs: [
      { url: "https://developers.openai.com/api/docs/guides/image-prompting", official: true },
    ],
    note: "Monica 12-16 确认：透明背景已开放。",
    proof: "素材库记录：gpt-image-2.5-sunburst（064faa3919）",
  },
  "gpt-image-2-5-flare": {
    ranks: [["文生图", 4], ["图片编辑", 6]],
    docs: [
      { url: "https://developers.openai.com/api/docs/guides/image-prompting", official: true },
    ],
    note: "Monica 12-16 确认：透明背景已开放。",
    proof: "素材库记录：gpt-image-2.5-flare（31f4057244）",
  },
  "gpt-image-2-6-sunburst": {
    ranks: [["文生图", 1], ["图片编辑", 2]],
    docs: [
      { url: "https://developers.openai.com/api/docs/guides/image-prompting", official: true },
    ],
    proof: "生成任务：官网素材工程/11-模型页示例补齐/jobs.json",
  },
  "gpt-image-2-6-flare": {
    ranks: [["文生图", 2], ["图片编辑", 3]],
    docs: [
      { url: "https://developers.openai.com/api/docs/guides/image-prompting", official: true },
    ],
    proof: "素材库记录：gpt-image-2.6-flare（2fbc868d80）",
  },
  "seedream-5-5": {
    ranks: [["文生图", 17], ["图片编辑", 11]],
    docs: [
      { url: "https://docs.byteplus.com/docs/en/modelark/seedream-5-5.md", official: true },
    ],
    proof: "生成任务：官网素材工程/11-模型页示例补齐/jobs.json",
  },
  "seedream-5-0-pro": {
    ranks: [["文生图", 25], ["图片编辑", 17]],
    docs: [
      { url: "https://seed.bytedance.com/en/blog/beyond-generation-it-understands-design-introducing-seedream-5-0-pro", official: true },
      { url: "https://docs.byteplus.com/docs/en/modelark/image-generation-tutorial.md", official: true },
    ],
    proof: "素材库登记：2026-12-11 生成",
  },
  "seedream-5-0-lite": {
    ranks: [["文生图", 51], ["图片编辑", 43]],
    docs: [
      { url: "https://docs.byteplus.com/docs/en/modelark/image-generation-tutorial.md", official: true },
    ],
    note: "榜单名次低，不写画质好。",
    proof: "素材库登记：2026-12-11 生成",
  },
  "flux-3-image": {
    ranks: [["文生图", 22], ["图片编辑", 25]],
    docs: [
      { url: "https://fal.ai/models/fal-ai/flux-3-image/llms.txt", official: false },
    ],
    proof: "素材库记录：flux-3-image（babfff4d10）",
  },
  "muse-image": {
    ranks: [["文生图", 18], ["图片编辑", 20]],
    docs: [
      { url: "https://dev.meta.ai/models/muse-image/", official: true },
    ],
    note: "积分不是最低的（GPT Image 2.5 从 1 积分起），去掉了「最便宜」。",
    proof: "生成任务：官网素材工程/11-模型页示例补齐/jobs.json",
  },
  "qwen-image-3-0": {
    ranks: [["文生图", 28], ["图片编辑", 38]],
    docs: [
      { url: "https://help.aliyun.com/en/model-studio/qwen-image-3-0", official: true },
    ],
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "grok-imagine-2-0": {
    ranks: [["文生图", 13], ["图片编辑", 26]],
    docs: [
      { url: "https://grok.com/news/grok-imagine-image-2", official: true },
    ],
    proof: "素材库记录：grok-imagine-image-2（7cb8959a6a）",
  },
  "seed-audio-1-0": {
    ranks: [],
    docs: [
      { url: "https://seed.bytedance.com/en/blog/from-speech-to-audio-creation-introducing-the-seed-audio-1-0-audio-creation-model", official: true },
      { url: "https://fal.ai/seed-audio-1.0", official: false },
    ],
    note: "粤语：官方文档没写，我们自己的成片用过它配粤语；要在稿子前写明「用香港廣東話讀」。Monica 试听粤语未列入推荐，标签和 Best for 都不写粤语。克隆音色：接口能用克隆好的声音，也能直接放最多 3 段录音。可选预设音色 51 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：seed-audio-1.0（9095ac45ad）",
  },
  "elevenlabs-v4": {
    ranks: [["配音", 4]],
    docs: [
      { url: "https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4", official: true },
      { url: "https://elevenlabs.io/blog/eleven-v4", official: true },
      { url: "https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps", official: true },
    ],
    note: "粤语：官方语种表里有 Cantonese (yue)。没有语速滑块，用标签控制语气。Monica 试听粤语不错（2026-12-16）。可选预设音色 20 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：elevenlabs-v4（3d473ab969）",
  },
  "elevenlabs-v4-turbo": {
    ranks: [["配音", 2]],
    docs: [
      { url: "https://elevenlabs.io/blog/eleven-v4", official: true },
      { url: "https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4", official: true },
    ],
    note: "粤语：官方语种表里有 Cantonese (yue)。官方没说更便宜，已删。Monica 试听粤语不错（2026-12-16）。可选预设音色 20 个（dev 接口，2026-12-16）。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "elevenlabs-v3": {
    ranks: [["配音", 23]],
    docs: [
      { url: "https://elevenlabs.io/docs/overview/models", official: true },
      { url: "https://elevenlabs.io/blog/eleven-v4", official: true },
      { url: "https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps", official: true },
    ],
    note: "粤语：官方语种表里有 Cantonese (yue)。Monica 试听粤语不错（2026-12-16）。可选预设音色 20 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：elevenlabs-v3（e6aa5ad3af）",
  },
  "minimax-speech-2-8-hd": {
    ranks: [["配音", 30]],
    docs: [
      { url: "https://platform.minimax.io/docs/api-reference/speech-t2a-http", official: true },
      { url: "https://invideo.io/blog/minimax-ai-voice-models/", official: false },
    ],
    note: "粤语：官方文档和我们接口都有 Chinese,Yue 选项。Monica 试听粤语不错（2026-12-16）。香港博主盲测总分第一。可选预设音色 17 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：minimax-speech-2.8-hd（2d2971f40e）",
  },
  "minimax-speech-2-6-hd": {
    ranks: [["配音", 43]],
    docs: [
      { url: "https://platform.minimax.io/docs/api-reference/speech-t2a-http", official: true },
      { url: "https://astraflow.ucloud.cn/en-us/docs/modelverse/modelverse/audio_api/minimax-speech", official: false },
    ],
    note: "语言：官方语种表 40 种。粤语：官方文档和我们接口都有 Chinese,Yue 选项。Monica 试听粤语不错（2026-12-16）。可选预设音色 17 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：minimax-speech-2.6-hd（f96c922e79）",
  },
  "gemini-3-8-flash-tts": {
    ranks: [["配音", 8]],
    docs: [
      { url: "https://aistudio.google.com/docs/speech-generation", official: true },
    ],
    note: "粤语：官方语种表里有 Cantonese。Monica 试听粤语不错（2026-12-16）。香港博主盲测里中英夹杂读得最好。可选预设音色 30 个（dev 接口，2026-12-16）。",
    proof: "素材库记录：gemini-3.8-flash-tts（f4be73a663）",
  },
  "kling-tts": {
    ranks: [],
    docs: [
      { url: "https://fal.ai/models/fal-ai/kling-video/v1/tts/api", official: false },
      { url: "https://apidoc.cometapi.com/api/video/kling/tts", official: false },
    ],
    note: "语言：接口文档只列了中文和英文。粤语：音色里没有。没找到官方说明，依据是第三方接口文档。可选预设音色 44 个（dev 接口，2026-12-16）。",
    proof: "AIGC dev 生成任务：官网素材工程/12-模型卡示例",
  },
  "lyria-3-5": {
    ranks: [["歌曲", 7], ["纯音乐", 6]],
    docs: [
      { url: "https://aistudio.google.com/docs/models/lyria-3.5", official: true },
      { url: "https://replicate.com/google/lyria-3.5/readme", official: false },
      { url: "https://thenextweb.com/news/google-lyria-3-5-gemini-app-api-music-generation-gema-suno-munich-ruling-deezer-uploads", official: false },
    ],
    note: "官方会在每首歌里加听不见的 AI 水印。",
    proof: "素材库记录：lyria-3.5（84b1f2834b）",
  },
  "minimax-music-3": {
    ranks: [["歌曲", 12], ["纯音乐", 11]],
    docs: [
      { url: "https://fal.ai/models/minimax/music-3/api", official: false },
      { url: "https://platform.minimax.io/docs/guides/local-deploy-music-3", official: true },
    ],
    note: "原来写成只做背景音乐，实际是用歌词写整首歌。",
    proof: "素材库记录：minimax-music-3（df2e18018f）",
  },
  "mureka-v9-5": {
    ranks: [["歌曲", 4], ["纯音乐", 3]],
    docs: [
      { url: "https://wavespeed.ai/docs/docs-api/mureka-ai/mureka-ai-mureka-v9.5-generate-song", official: false },
      { url: "https://aimlapi.com/models/mureka-v9-5", official: false },
      { url: "https://invideo.io/blog/mureka-ai-music-generator/", official: false },
    ],
    note: "一首歌 2 到 5 分钟，做不了 30 秒短歌，原例子已改。",
    proof: "素材库记录：mureka-v9.5（7f15bdbbc8）",
  },
  "elevenlabs-music-v2-5": {
    ranks: [["歌曲", 9], ["纯音乐", 12]],
    docs: [
      { url: "https://elevenlabs.io/docs/overview/capabilities/music", official: true },
      { url: "https://elevenlabs.io/docs/api-reference/music/compose", official: true },
    ],
    note: "官方页面上限有 5 分钟和 10 分钟两种说法，待确认。",
    proof: "素材库记录：elevenlabs-music-v2.5（d87b2f0905）",
  },
  "elevenlabs-sfx-v3": {
    ranks: [],
    docs: [
      { url: "https://elevenlabs.io/docs/overview/capabilities/sound-effects", official: true },
      { url: "https://elevenlabs.io/docs/overview/models", official: true },
    ],
    proof: "素材库记录：elevenlabs-sound-effects-v3（e2824a167b）",
  },
};
