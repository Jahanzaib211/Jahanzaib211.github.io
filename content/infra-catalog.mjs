// The AI infrastructure pages. Hand-chosen catalogue for enterprise use.
// Only identity and plain-language purpose are typed here. Every fact (size, precision,
// weight size, context, licence, release date) comes from content/infra-facts.json,
// which scripts/infra-refresh.mjs keeps current from the makers' own Hugging Face pages.
// Visible copy follows the house style. No colons, slashes or pipes.

// Deployment class, in plain words. The class is our engineering judgement; the facts decide the details.
export const CLASSES = {
  frontier: { name: 'Frontier', what: 'The largest open models. They need a cluster of data centre servers working together.' },
  flagship: { name: 'Flagship', what: 'Top quality open models that run on one full data centre server with eight accelerators.' },
  efficient: { name: 'Efficient large', what: 'Large models built to run on two to four data centre accelerators, or one with large memory.' },
  team: { name: 'Team and department', what: 'Strong models that run on a single accelerator or a high memory workstation, for one team or site.' },
  local: { name: 'Local and small office', what: 'Models that run on a laptop, a desktop or one workstation card. Right for one person, a pilot or a small office.' },
  edge: { name: 'Edge and devices', what: 'Very small models for phones, cameras and compact boxes on site, where there is no server room.' },
  specialist: { name: 'Specialist', what: 'Models for one job such as speech, search, images or video. They sit beside a main model.' },
}

// hf is the maker's own release. The catalogue is reviewed by hand; nothing joins it automatically.
export const MODELS = [
  // Frontier
  { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', maker: 'DeepSeek', cls: 'frontier', use: 'Highest quality reasoning and writing from DeepSeek', job: ['chat', 'docs', 'code', 'agents'], hf: 'deepseek-ai/DeepSeek-V4-Pro' },
  { id: 'kimi-k3-1-pro', name: 'Kimi K3.1 Pro', maker: 'Moonshot AI', cls: 'frontier', use: 'Very large model for agents, long tasks and images', job: ['chat', 'agents', 'code', 'vision'], hf: 'moonshotai/Kimi-K3.1-Pro' },
  { id: 'mimo-v2-6-pro', name: 'MiMo V2.6 Pro', maker: 'Xiaomi', cls: 'frontier', use: 'Large reasoning model for complex work', job: ['chat', 'docs', 'code'], hf: 'XiaomiMiMo/MiMo-V2.6-Pro-RL' },
  // Flagship
  { id: 'deepseek-v4-1-flash', name: 'DeepSeek V4.1 Flash', maker: 'DeepSeek', cls: 'flagship', use: 'Fast flagship model that also reads images', job: ['chat', 'docs', 'code', 'vision'], hf: 'deepseek-ai/DeepSeek-V4.1-Flash-1017' },
  { id: 'glm-5-3', name: 'GLM 5.3', maker: 'Z.ai', cls: 'flagship', use: 'Flagship model for agents and coding', job: ['chat', 'agents', 'code'], hf: 'zai-org/GLM-5.3' },
  { id: 'nemotron-3-ultra', name: 'Nemotron 3 Ultra', maker: 'NVIDIA', cls: 'flagship', use: 'Enterprise model from NVIDIA', job: ['chat', 'docs', 'agents'], hf: 'nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16' },
  { id: 'minimax-m3', name: 'MiniMax M3', maker: 'MiniMax', cls: 'flagship', use: 'Long documents and agents, reads images', job: ['docs', 'agents', 'vision'], hf: 'MiniMaxAI/MiniMax-M3' },
  { id: 'kimi-k2-7-code', name: 'Kimi K2.7 Code', maker: 'Moonshot AI', cls: 'flagship', use: 'Writing and fixing software at scale', job: ['code', 'agents'], hf: 'moonshotai/Kimi-K2.7-Code' },
  { id: 'hy4', name: 'Hunyuan Hy4', maker: 'Tencent', cls: 'flagship', use: 'Flagship model that reads images', job: ['chat', 'docs', 'vision'], hf: 'tencent/Hy4-FP8' },
  // Efficient large
  { id: 'glm-5-3-flash', name: 'GLM 5.3 Flash', maker: 'Z.ai', cls: 'efficient', use: 'Lighter GLM for fast answers and images', job: ['chat', 'docs', 'vision'], hf: 'zai-org/GLM-5.3-Flash' },
  { id: 'qwen3-8-flash-next', name: 'Qwen3.8 Flash Next', maker: 'Alibaba Qwen', cls: 'efficient', use: 'Fast large model, strong in many languages', job: ['chat', 'docs', 'vision'], hf: 'Qwen/Qwen3.8-Flash-Next' },
  { id: 'minimax-m3-1-flash', name: 'MiniMax M3.1 Flash', maker: 'MiniMax', cls: 'efficient', use: 'Efficient model for documents and agents', job: ['docs', 'agents', 'vision'], hf: 'MiniMaxAI/MiniMax-M3.1-Flash' },
  { id: 'ernie-5-5-flash', name: 'ERNIE 5.5 Flash', maker: 'Baidu', cls: 'efficient', use: 'Efficient general model from Baidu', job: ['chat', 'docs'], hf: 'baidu/ERNIE-5.5-Flash-Preview' },
  { id: 'command-a-plus', name: 'Command A Plus', maker: 'Cohere', cls: 'efficient', use: 'Built for business search and documents, many languages', job: ['docs', 'chat', 'vision'], hf: 'CohereLabs/command-a-plus-05-2026-fp8' },
  { id: 'mistral-medium-3-5', name: 'Mistral Medium 3.5', maker: 'Mistral AI', cls: 'efficient', use: 'European model for business work', job: ['chat', 'docs'], hf: 'mistralai/Mistral-Medium-3.5-128B' },
  { id: 'mistral-small-4', name: 'Mistral Small 4', maker: 'Mistral AI', cls: 'efficient', use: 'Efficient European model', job: ['chat', 'docs'], hf: 'mistralai/Mistral-Small-4-119B-2603' },
  { id: 'devstral-2', name: 'Devstral 2', maker: 'Mistral AI', cls: 'efficient', use: 'Software engineering agent', job: ['code', 'agents'], hf: 'mistralai/Devstral-2-123B-Instruct-2512' },
  { id: 'gpt-oss-120b', name: 'gpt-oss 120B', maker: 'OpenAI', cls: 'efficient', use: 'Open reasoning model from OpenAI', job: ['chat', 'docs', 'code', 'agents'], hf: 'openai/gpt-oss-120b' },
  // Team and department
  { id: 'qwen4-35b-a3b', name: 'Qwen4 35B A3B', maker: 'Alibaba Qwen', cls: 'team', use: 'New fast model that reads images', job: ['chat', 'docs', 'vision'], hf: 'Qwen/Qwen4-35B-A3B' },
  { id: 'qwen3-8-27b', name: 'Qwen3.8 27B', maker: 'Alibaba Qwen', cls: 'team', use: 'Strong single accelerator model, many languages', job: ['chat', 'docs', 'vision'], hf: 'Qwen/Qwen3.8-27B' },
  { id: 'gemma-4-31b', name: 'Gemma 4 31B', maker: 'Google', cls: 'team', use: 'High quality model from Google that reads images', job: ['chat', 'docs', 'vision'], hf: 'google/gemma-4-31B-it' },
  { id: 'gemma-4-26b-a4b', name: 'Gemma 4 26B A4B', maker: 'Google', cls: 'team', use: 'Fast Gemma for many users at once', job: ['chat', 'vision'], hf: 'google/gemma-4-26B-A4B-it' },
  { id: 'nemotron-3-5-lightning', name: 'Nemotron 3.5 Lightning', maker: 'NVIDIA', cls: 'team', use: 'Fast efficient model from NVIDIA', job: ['chat', 'agents'], hf: 'nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16' },
  { id: 'granite-4-2-30b', name: 'Granite 4.2 30B', maker: 'IBM', cls: 'team', use: 'Business model with an open licence', job: ['chat', 'docs'], hf: 'ibm-granite/granite-4.2-30b' },
  { id: 'gpt-oss-20b', name: 'gpt-oss 20B', maker: 'OpenAI', cls: 'team', use: 'Smaller open reasoning model from OpenAI', job: ['chat', 'code'], hf: 'openai/gpt-oss-20b' },
  // Local and small office
  { id: 'qwen3-6-35b-a3b', name: 'Qwen3.6 35B A3B', maker: 'Alibaba Qwen', cls: 'local', use: 'Fast capable model for one high memory workstation', job: ['chat', 'docs', 'code'], hf: 'Qwen/Qwen3.6-35B-A3B' },
  { id: 'glm-4-7-flash', name: 'GLM 4.7 Flash', maker: 'Z.ai', cls: 'local', use: 'Local model for agents and coding', job: ['chat', 'code', 'agents'], hf: 'zai-org/GLM-4.7-Flash' },
  { id: 'seed-oss-36b', name: 'Seed OSS 36B', maker: 'ByteDance Seed', cls: 'local', use: 'Long documents on one workstation', job: ['chat', 'docs'], hf: 'ByteDance-Seed/Seed-OSS-36B-Instruct' },
  { id: 'falcon-h1-34b', name: 'Falcon H1 34B', maker: 'Technology Innovation Institute, UAE', cls: 'local', use: 'Arabic and English model from the UAE', job: ['chat', 'docs'], hf: 'tiiuae/Falcon-H1-34B-Instruct' },
  { id: 'ernie-4-5-21b', name: 'ERNIE 4.5 21B A3B', maker: 'Baidu', cls: 'local', use: 'Efficient thinking model from Baidu', job: ['chat', 'docs'], hf: 'baidu/ERNIE-4.5-21B-A3B-Thinking' },
  { id: 'apriel-1-6-15b', name: 'Apriel 1.6 15B', maker: 'ServiceNow', cls: 'local', use: 'Enterprise workflow reasoning on one card', job: ['chat', 'agents'], hf: 'ServiceNow-AI/Apriel-1.6-15b-Thinker' },
  { id: 'ministral-3-14b', name: 'Ministral 3 14B', maker: 'Mistral AI', cls: 'local', use: 'European model for a single desktop card', job: ['chat', 'docs', 'vision'], hf: 'mistralai/Ministral-3-14B-Instruct-2512' },
  { id: 'qwen3-5-9b', name: 'Qwen3.5 9B', maker: 'Alibaba Qwen', cls: 'local', use: 'Strong small model, many languages', job: ['chat', 'docs', 'vision'], hf: 'Qwen/Qwen3.5-9B' },
  { id: 'mimo-v2-6-9b', name: 'MiMo V2.6 Distill 9B', maker: 'Xiaomi', cls: 'local', use: 'Small reasoning model', job: ['chat', 'code'], hf: 'XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B' },
  { id: 'granite-4-2-8b', name: 'Granite 4.2 8B', maker: 'IBM', cls: 'local', use: 'Small business model with an open licence', job: ['chat', 'docs'], hf: 'ibm-granite/granite-4.2-8b' },
  { id: 'allam-7b', name: 'ALLaM 7B', maker: 'HUMAIN, Saudi Arabia', cls: 'local', use: 'Arabic first model from Saudi Arabia', job: ['chat', 'docs'], hf: 'humain-ai/ALLaM-7B-Instruct-preview' },
  { id: 'falcon-h1r-7b', name: 'Falcon H1R 7B', maker: 'Technology Innovation Institute, UAE', cls: 'local', use: 'Small reasoning model from the UAE', job: ['chat'], hf: 'tiiuae/Falcon-H1R-7B' },
  { id: 'molmo-3-8b', name: 'Molmo 3 8B', maker: 'Allen Institute for AI', cls: 'local', use: 'Fully open model that reads images', job: ['vision'], hf: 'allenai/Molmo3-8B' },
  // Edge and devices
  { id: 'gemma-4-e4b', name: 'Gemma 4 E4B', maker: 'Google', cls: 'edge', use: 'Text, images and sound on a laptop or phone', job: ['chat', 'vision', 'speech'], hf: 'google/gemma-4-e4b-it' },
  { id: 'ministral-3-3b', name: 'Ministral 3 3B', maker: 'Mistral AI', cls: 'edge', use: 'Small European model for devices', job: ['chat'], hf: 'mistralai/Ministral-3-3B-Instruct-2512' },
  { id: 'smollm3-3b', name: 'SmolLM3 3B', maker: 'Hugging Face', cls: 'edge', use: 'Fully open small model', job: ['chat'], hf: 'HuggingFaceTB/SmolLM3-3B' },
  { id: 'tiny-aya-global', name: 'Tiny Aya Global', maker: 'Cohere', cls: 'edge', use: 'Small model for many languages', job: ['chat'], hf: 'CohereLabs/tiny-aya-global' },
  { id: 'lfm3-1-7b', name: 'LFM3 1.7B', maker: 'Liquid AI', cls: 'edge', use: 'Very fast model for phones and small boxes', job: ['chat'], hf: 'LiquidAI/LFM3-1.7B' },
  { id: 'qwen3-5-0-8b', name: 'Qwen3.5 0.8B', maker: 'Alibaba Qwen', cls: 'edge', use: 'Tiny model for simple sorting and routing', job: ['chat'], hf: 'Qwen/Qwen3.5-0.8B' },
  // Specialist
  { id: 'voxtral-realtime-arabic', name: 'Voxtral Realtime Arabic', maker: 'Mistral AI', cls: 'specialist', use: 'Live Arabic speech to text', job: ['speech'], hf: 'mistralai/Voxtral-Mini-4B-Realtime-Arabic' },
  { id: 'cohere-transcribe-arabic', name: 'Cohere Transcribe Arabic', maker: 'Cohere', cls: 'specialist', use: 'Arabic calls and meetings to text', job: ['speech'], hf: 'CohereLabs/cohere-transcribe-arabic-07-2026' },
  { id: 'vibevoice-asr', name: 'VibeVoice ASR', maker: 'Microsoft', cls: 'specialist', use: 'Long meetings to text with speakers', job: ['speech'], hf: 'microsoft/VibeVoice-ASR' },
  { id: 'whisper-large-v3', name: 'Whisper large v3', maker: 'OpenAI', cls: 'specialist', use: 'Speech to text in many languages', job: ['speech'], hf: 'openai/whisper-large-v3' },
  { id: 'embeddinggemma-2', name: 'EmbeddingGemma 2', maker: 'Google', cls: 'specialist', use: 'Finds the right passage in your documents', job: ['search'], hf: 'google/embeddinggemma-2' },
  { id: 'granite-embedding-multilingual', name: 'Granite Embedding Multilingual', maker: 'IBM', cls: 'specialist', use: 'Document search in many languages', job: ['search'], hf: 'ibm-granite/granite-embedding-311m-multilingual-r2' },
  { id: 'mistral-multimodal-embed', name: 'Mistral Multimodal Embed', maker: 'Mistral AI', cls: 'specialist', use: 'Search across text and images', job: ['search'], hf: 'mistralai/Mistral-Multimodal-Embed-1B' },
  { id: 'flux-2-dev', name: 'FLUX.2 dev', maker: 'Black Forest Labs', cls: 'specialist', use: 'Makes and edits images', job: ['image'], hf: 'black-forest-labs/FLUX.2-dev' },
  { id: 'qwen-image-2-1', name: 'Qwen Image 2.1', maker: 'Alibaba Qwen', cls: 'specialist', use: 'Makes images, including text inside them', job: ['image'], hf: 'Qwen/Qwen-Image-2.1' },
  { id: 'minimax-h3', name: 'MiniMax H3', maker: 'MiniMax', cls: 'specialist', use: 'Makes video from images and text', job: ['video'], hf: 'MiniMaxAI/MiniMax-H3' },
  { id: 'wan-2-2', name: 'Wan 2.2', maker: 'Alibaba Wan', cls: 'specialist', use: 'Makes video from text', job: ['video'], hf: 'Wan-AI/Wan2.2-T2V-A14B-Diffusers' },
]
