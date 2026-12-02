/**
 * 模型图鉴数据。
 *
 * 新增一个模型：往数组里加一个对象即可，slug 决定详情页地址 /models/<slug>/。
 * 字段含义见 data/site.mjs 中 models 分区的 fields。
 * pricing: { input, output, cacheRead?, currency: "USD" | "CNY" }，单位：每百万 token。
 */

export default [
  // ---------- DeepSeek ----------
  {
    slug: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    summary: "DeepSeek 的旗舰推理模型，长上下文与复杂任务为主场景。",
    vendor: "DeepSeek",
    context: "1.05M",
    pricing: { input: 1.32, output: 3.96, cacheRead: 0.044, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["复杂推理", "长文档分析", "Agent 主模型"],
    links: [{ label: "DeepSeek 开放平台", url: "https://platform.deepseek.com/" }],
    body: `旗舰档位，价格明显高于轻量模型，适合把难题集中交给它处理。

- 官方还提供**谷时折扣**（约为标价的一半），批量任务可以错峰跑。
- 上下文到 1M 级别，长文档整篇丢进去比切片检索更省事，但要注意单次成本。`,
  },
  {
    slug: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    summary: "低价高并发的轻量档，适合日常对话与大批量处理。",
    vendor: "DeepSeek",
    context: "1.05M",
    pricing: { input: 0.3, output: 1.2, cacheRead: 0.006, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["日常对话", "批量抽取", "成本敏感的 Agent 子任务"],
    links: [{ label: "DeepSeek 开放平台", url: "https://platform.deepseek.com/" }],
    body: `同代 Flash 档，价格约为旗舰的四分之一，1M 上下文没有缩水。

适合作为 Agent 里的「执行层」：分类、抽取、改写、工具调用这类高频低难度请求交给它，难题再升级到旗舰。`,
  },

  // ---------- 智谱 GLM ----------
  {
    slug: "glm-5-3",
    name: "GLM-5.3",
    summary: "智谱旗舰通用模型，中文任务与工具调用表现均衡。",
    vendor: "智谱 GLM",
    context: "1M",
    pricing: { input: 8, output: 28, cacheRead: 2, currency: "CNY" },
    modalities: ["文本"],
    bestFor: ["中文写作", "工具调用", "企业内应用"],
    links: [{ label: "智谱开放平台", url: "https://open.bigmodel.cn/" }],
    body: `国内可直接调用、按人民币计价的旗舰档，中文语境下比多数海外模型更省心。

与同代 Flash 的价差约 10 倍，适合把「需要稳定输出质量」的环节留给它。`,
  },
  {
    slug: "glm-5-3-flash",
    name: "GLM-5.3-Flash",
    summary: "GLM-5.3 的轻量版本，1M 上下文、价格压到旗舰的十分之一。",
    vendor: "智谱 GLM",
    context: "1M",
    pricing: { input: 0.8, output: 2.8, cacheRead: 0.23, currency: "CNY" },
    modalities: ["文本"],
    bestFor: ["高并发批处理", "草稿生成", "子任务"],
    links: [{ label: "智谱开放平台", url: "https://open.bigmodel.cn/" }],
    body: `与旗舰共享 1M 上下文，适合先把内容跑一遍、再挑重点交给 GLM-5.3 精修的两段式流程。`,
  },

  // ---------- 阿里 Qwen ----------
  {
    slug: "qwen3-8-max",
    name: "Qwen3.8 Max",
    summary: "通义千问旗舰，多模态与长上下文兼顾。",
    vendor: "阿里 Qwen",
    context: "1M",
    pricing: { input: 2.0, output: 6.0, cacheRead: 0.25, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["多模态理解", "长文档", "中文复杂任务"],
    links: [{ label: "阿里云百炼", url: "https://bailian.console.aliyun.com/" }],
    body: `Max 档定位旗舰，价格处于国产模型的中高位。

阿里同时提供 Flash / Omni 等更便宜的档位，常见做法是 Max 负责规划、Flash 负责执行。`,
  },
  {
    slug: "qwen3-8-flash",
    name: "Qwen3.8 Flash",
    summary: "通义千问轻量档，价格极低，适合大规模调用。",
    vendor: "阿里 Qwen",
    context: "1M",
    pricing: { input: 0.15, output: 0.47, cacheRead: 0.016, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["大规模批处理", "分类打标", "Agent 执行层"],
    links: [{ label: "阿里云百炼", url: "https://bailian.console.aliyun.com/" }],
    body: `输入 $0.15 / 输出 $0.47 的档位，适合先把量跑起来。

注意低价档的指令遵循与长输出质量通常弱于旗舰，复杂链路建议做兜底重试。`,
  },

  // ---------- 月之暗面 Kimi ----------
  {
    slug: "kimi-k3",
    name: "Kimi K3",
    summary: "Moonshot 通用档，长文本与中文阅读是传统强项。",
    vendor: "月之暗面 Kimi",
    context: "256K",
    pricing: { input: 20, output: 100, cacheRead: 2, currency: "CNY" },
    modalities: ["文本"],
    bestFor: ["长文阅读", "中文写作", "资料整理"],
    links: [{ label: "Moonshot 开放平台", url: "https://platform.moonshot.cn/" }],
    body: `Kimi 系列一直以长文本见长，K3 是当前通用档。

与 Pro 档相比价格更高但吞吐更强，适合交互式使用。`,
  },
  {
    slug: "kimi-k3-1-pro",
    name: "Kimi K3.1 Pro",
    summary: "Kimi 旗舰档，单价比通用档更低、面向复杂任务。",
    vendor: "月之暗面 Kimi",
    context: "256K",
    pricing: { input: 13, output: 68, cacheRead: 1.3, currency: "CNY" },
    modalities: ["文本"],
    bestFor: ["复杂推理", "代码", "长文深度分析"],
    links: [{ label: "Moonshot 开放平台", url: "https://platform.moonshot.cn/" }],
    body: `有意思的是 Pro 档单价低于通用档 K3，官方还有 Highspeed 变体（约两倍价格）用于降低延迟。

选型时不要只看「Pro」字样，直接比单价与延迟。`,
  },

  // ---------- MiniMax ----------
  {
    slug: "minimax-m3-1-flash",
    name: "MiniMax-M3.1-Flash",
    summary: "MiniMax 轻量档，1M 上下文，主打性价比。",
    vendor: "MiniMax",
    context: "1M",
    pricing: { input: 0.15, output: 0.6, cacheRead: 0.015, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["低成本批量任务", "角色对话", "内容生成"],
    links: [{ label: "MiniMax 开放平台", url: "https://platform.minimaxi.com/" }],
    body: `价格与 Qwen Flash 同档，适合做 A/B 对比后择优。

MiniMax 的语音与视频能力在另一条产品线上，不在本条目范围内。`,
  },

  // ---------- OpenAI ----------
  {
    slug: "gpt-6-2-astra",
    name: "GPT-6.2 Astra",
    summary: "OpenAI 当前最强档，价格也最高，用于最难的推理任务。",
    vendor: "OpenAI",
    context: "1.05M",
    pricing: { input: 8, output: 40, cacheRead: 0.4, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["高难度推理", "复杂 Agent", "关键决策"],
    links: [{ label: "OpenAI 定价页", url: "https://openai.com/api/pricing/" }],
    body: `Astra 是 6.2 代的旗舰，输出价 $40/百万 token，是 Sol 档的四倍。

实践建议：只在评测确实拉开差距的环节用它，其余交给 Sol 或 Luna。`,
  },
  {
    slug: "gpt-6-2-sol",
    name: "GPT-6.2 Sol",
    summary: "OpenAI 主力档，能力与价格的平衡点。",
    vendor: "OpenAI",
    context: "1.05M",
    pricing: { input: 2, output: 10, cacheRead: 0.1, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["通用 Agent", "代码", "生产环境默认模型"],
    links: [{ label: "OpenAI 定价页", url: "https://openai.com/api/pricing/" }],
    body: `多数场景的默认选择：1M 上下文，$2 / $10 的价格在旗舰里算克制。`,
  },
  {
    slug: "gpt-6-luna",
    name: "GPT-6 Luna",
    summary: "OpenAI 低价档，$0.10 / $0.50，适合海量简单请求。",
    vendor: "OpenAI",
    context: "1.05M",
    pricing: { input: 0.1, output: 0.5, cacheRead: 0.01, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["分类打标", "抽取", "高并发子任务"],
    links: [{ label: "OpenAI 定价页", url: "https://openai.com/api/pricing/" }],
    body: `价格比上一代 mini 档还低，配合缓存命中价 $0.01，适合把重复的上下文固定下来反复调用。`,
  },

  // ---------- Anthropic ----------
  {
    slug: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    summary: "Anthropic 旗舰档，长任务与写作质量见长。",
    vendor: "Anthropic",
    context: "1M",
    pricing: { input: 8, output: 40, cacheRead: 0.2, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["长任务执行", "代码重构", "高质量写作"],
    links: [{ label: "Anthropic 定价页", url: "https://www.anthropic.com/pricing" }],
    body: `Fable 档与 OpenAI Astra 同价，缓存命中价更低（$0.2），长会话场景成本优势更明显。

适合需要多轮、长上下文保持一致性的任务。`,
  },
  {
    slug: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    summary: "Anthropic 主力档，$2 / $10，Agent 场景常用。",
    vendor: "Anthropic",
    context: "1M",
    pricing: { input: 2, output: 10, cacheRead: 0.1, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["编程 Agent", "工具调用", "日常生产"],
    links: [{ label: "Anthropic 定价页", url: "https://www.anthropic.com/pricing" }],
    body: `与 GPT-6.2 Sol 正面竞争的档位，编程与多轮工具调用是常见选它的理由。`,
  },
  {
    slug: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    summary: "Anthropic 轻量档，$0.10 / $0.50，1M 上下文。",
    vendor: "Anthropic",
    context: "1M",
    pricing: { input: 0.1, output: 0.5, cacheRead: 0.01, currency: "USD" },
    modalities: ["文本"],
    bestFor: ["低延迟交互", "批量处理", "简单工具调用"],
    links: [{ label: "Anthropic 定价页", url: "https://www.anthropic.com/pricing" }],
    body: `Haiku 档在这一代把上下文提到了 1M，适合做「快而便宜」的第一层。`,
  },

  // ---------- Google ----------
  {
    slug: "gemini-4-neon",
    name: "Gemini 4 Neon",
    summary: "Gemini 4 代旗舰，原生多模态，1.05M 上下文。",
    vendor: "Google",
    context: "1.05M",
    pricing: { input: 3, output: 15, cacheRead: 0.15, currency: "USD" },
    modalities: ["文本", "图像", "音频", "视频"],
    bestFor: ["多模态理解", "超长上下文", "视频/音频分析"],
    links: [{ label: "Gemini API 定价", url: "https://ai.google.dev/pricing" }],
    body: `Gemini 的差异化在原生多模态与超长上下文：整段视频、整本 PDF 可以直接输入。

注意 Google 的促销价有时限，定价页会标注到期时间。`,
  },
  {
    slug: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    summary: "Gemini 4 代中档，$1.50 / $7.50，多模态不打折。",
    vendor: "Google",
    context: "1.05M",
    pricing: { input: 1.5, output: 7.5, cacheRead: 0.075, currency: "USD" },
    modalities: ["文本", "图像", "音频", "视频"],
    bestFor: ["多模态批处理", "长文档", "成本敏感的生产"],
    links: [{ label: "Gemini API 定价", url: "https://ai.google.dev/pricing" }],
    body: `比 Neon 便宜一半，保留多模态与 1M 上下文，是 Gemini 家族里性价比最均衡的一档。`,
  },
  {
    slug: "gemini-3-8-flash",
    name: "Gemini 3.8 Flash",
    summary: "上一代 Flash 档，价格低、吞吐高。",
    vendor: "Google",
    context: "1.05M",
    pricing: { input: 0.75, output: 3.75, cacheRead: 0.075, currency: "USD" },
    modalities: ["文本", "图像", "音频", "视频"],
    bestFor: ["高吞吐场景", "多模态预处理", "批量抽取"],
    links: [{ label: "Gemini API 定价", url: "https://ai.google.dev/pricing" }],
    body: `注意官方已公布涨价计划：2027-01-01 起输入 / 输出翻倍，长期成本测算要按新价算。`,
  },

  // ---------- xAI ----------
  {
    slug: "grok-4-7",
    name: "Grok 4.7",
    summary: "xAI 旗舰，$2 / $6，500K 上下文。",
    vendor: "xAI",
    context: "500K",
    pricing: { input: 2, output: 6, cacheRead: 0.5, currency: "USD" },
    modalities: ["文本", "图像"],
    bestFor: ["实时信息", "推理", "对话"],
    links: [{ label: "xAI 文档", url: "https://docs.x.ai/" }],
    body: `输出价 $6 在旗舰里偏低，但缓存命中价 $0.5 相对高，长会话反复带上下文时要注意。`,
  },
];
