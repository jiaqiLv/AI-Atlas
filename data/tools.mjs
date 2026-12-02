/**
 * 工具图鉴：编程 Agent。
 *
 * 新增一个工具：往数组里加一个对象即可，slug 决定详情页地址 /tools/<slug>/。
 * 字段含义见 data/site.mjs 中 tools 分区的 fields。
 * priceFrom：工具本身的付费起步档（USD/月）；核心免费、只卖可选模型 / 托管的记 0。
 * autonomyScore：3–5，决定图表圆点大小；autonomy 是对应的文字说明。
 */

export default [
  // ---------- 终端 Agent ----------
  {
    slug: "opencode",
    name: "OpenCode",
    summary: "开源、模型无关的终端 Agent，把选择权留给模型和供应商。",
    category: "终端 Agent",
    form: "CLI · 桌面 · Web",
    pricing: "免费（开源）；Go $10/月；推理另计",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: true,
    models: "多模型（75+ 提供商，BYOK）",
    bestFor: ["多模型切换", "终端工作流", "可控成本"],
    links: [{ label: "OpenCode", url: "https://opencode.ai/" }],
    body: `MIT 协议，CLI、桌面和 Web 三种入口共用一套会话与配置。默认不绑定模型，可接 75+ 提供商，也能用 OpenCode Go（$10/月）直接买推理。

- 适合已经在用多家模型、希望避免被单一订阅锁定的人。
- 自带 LSP、MCP、子 Agent 与分享链接，工程化能力接近商业 CLI。`,
  },
  {
    slug: "claude-code",
    name: "Claude Code",
    summary: "Anthropic 的终端优先 Agent，强在长上下文、子 Agent 与 hooks 工程化。",
    category: "终端 Agent",
    form: "CLI · IDE · 桌面 · Web",
    pricing: "$20 / $100 / $200 每月（含 Claude 订阅）",
    priceFrom: 20,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "Claude Opus / Sonnet（最高 1M 上下文）",
    bestFor: ["复杂重构", "长上下文", "团队规范沉淀"],
    links: [{ label: "Claude Code", url: "https://code.claude.com/" }],
    body: `从 Claude Pro（$20/月）起可用，Max $100、Ultra $200 提供更高额度；也可以接 API 按量计费。Opus / Sonnet 支持最高 1M 上下文。

- Skills、Subagents、Hooks、Plugins 把「提示词」变成可版本化的工程资产。
- 终端、IDE、桌面与 Web 共用同一套 CLAUDE.md 和权限模型。`,
  },
  {
    slug: "codex",
    name: "OpenAI Codex",
    summary: "OpenAI 的本地 + 云端一体 Agent，ChatGPT 订阅内直接用。",
    category: "终端 Agent",
    form: "CLI · IDE · 桌面 · 云端",
    pricing: "含于 ChatGPT（$0 / $8 / $20 / $100+）",
    priceFrom: 8,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "GPT-6.x 系列（Sol / Terra / Luna / Astra）",
    bestFor: ["云端任务", "代码审查", "ChatGPT 用户"],
    links: [{ label: "Codex", url: "https://chatgpt.com/codex/" }],
    body: `包含在 ChatGPT Free / Go / Plus / Pro 中，Plus $20、Pro $100 起；也可以用 API Key 按量计费。CLI、IDE 扩展、桌面、Web 与 iOS 共用额度。

- 本地用 AGENTS.md 约束行为，云端在隔离环境跑任务并回传 PR。
- \`codex exec\` 适合接 CI、脚本和批量自动化；\`/review\` 可以独立审 diff。`,
  },
  {
    slug: "gemini-cli",
    name: "Gemini CLI",
    summary: "Google 的开源终端 Agent，免费额度大方，长上下文是默认能力。",
    category: "终端 Agent",
    form: "CLI",
    pricing: "免费（1000 次/天）；AI Pro 约 $20/月",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: true,
    models: "Gemini 4 系列（1M 上下文）",
    bestFor: ["免费额度", "长上下文", "搜索增强"],
    links: [{ label: "Gemini CLI", url: "https://geminicli.com/" }],
    body: `Apache 2.0 开源。个人 Google 账号登录后每天 1000 次请求，Google AI Pro 提到 1500 次；也可以用 API Key 按量计费。

- 原生接 Google Search grounding、MCP 与扩展，适合「查资料 + 改代码」的混合任务。
- 支持非交互调用，容易嵌进 shell 脚本和 CI。`,
  },
  {
    slug: "copilot-cli",
    name: "GitHub Copilot CLI",
    summary: "GitHub 官方终端 Agent，和 Issue、PR、Actions 天然连在一起。",
    category: "终端 Agent",
    form: "CLI · IDE · GitHub",
    pricing: "含于 Copilot（$0 / $10 / $39 / $100）",
    priceFrom: 10,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型（Claude / GPT / Gemini / Grok 等）",
    bestFor: ["GitHub 工作流", "Issue → PR", "企业统一采购"],
    links: [{ label: "Copilot CLI", url: "https://github.com/features/copilot" }],
    body: `包含在 GitHub Copilot 订阅中：Pro $10、Pro+ $39、Max $100；Free 档也能有限使用 CLI 与 agent mode。

- 可以在终端里改代码、提交、开 PR，也能把任务委派给云端 Copilot。
- Pro+ 起可调用 Claude Code、Codex 等第三方 Agent，适合已经在 GitHub 上做管理的团队。`,
  },
  {
    slug: "cline",
    name: "Cline",
    summary: "开源 IDE Agent 的代表，Plan / Act 分离，BYOK 成本透明。",
    category: "终端 Agent",
    form: "VS Code · JetBrains · CLI",
    pricing: "免费（开源）；推理按量",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: true,
    models: "多模型（BYOK / Cline Provider）",
    bestFor: ["成本可控", "审计划再执行", "VS Code 用户"],
    links: [{ label: "Cline", url: "https://cline.bot/" }],
    body: `Apache 2.0，VS Code、JetBrains、CLI 都能跑。工具本身免费，只付模型推理；可用官方 provider 或自带 Key。

- Plan / Act 两阶段让人在动手前先审计划，适合对改动范围敏感的仓库。
- MCP Marketplace、多根工作区、检查点回滚，工程体验完整。`,
  },
  {
    slug: "kilo-code",
    name: "Kilo Code",
    summary: "把多种 Agent 模式装进一个开源扩展，适合按任务切换策略。",
    category: "终端 Agent",
    form: "VS Code · JetBrains · CLI",
    pricing: "免费（开源）；Pass $19/月起",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: true,
    models: "500+ 模型（BYOK / Gateway）",
    bestFor: ["多模式协作", "开源可控", "团队治理"],
    links: [{ label: "Kilo Code", url: "https://kilocode.ai/" }],
    body: `开源，VS Code / JetBrains / CLI 均有。平台免费，推理可选免费模型、BYOK、Kilo Gateway 或 Kilo Pass（$19/月起）。

- Architect / Code / Debug / Orchestrator 等模式，把「先设计再写」固化成流程。
- 500+ 模型与云端 Agent 按小时计费，团队版 $15/席/月。`,
  },
  {
    slug: "aider",
    name: "Aider",
    summary: "最「Unix」的配对编程工具：git 原生、终端优先、可接几乎任何模型。",
    category: "终端 Agent",
    form: "CLI",
    pricing: "免费（开源）；推理按量",
    priceFrom: 0,
    autonomy: "L3 · 多步任务",
    autonomyScore: 3,
    openSource: true,
    models: "多模型（API / 本地）",
    bestFor: ["git 原生", "脚本化", "批量重构"],
    links: [{ label: "Aider", url: "https://aider.chat/" }],
    body: `Apache 2.0，Python 安装。免费，只付模型 API；支持云端与本地模型。

- 自动生成 commit、维护 repo map，改完直接 \`git diff\` 审。
- 每次改动后自动跑 lint / test，失败会尝试修复；适合脚本化和批量重构。`,
  },
  {
    slug: "amp",
    name: "Amp",
    summary: "Sourcegraph 系的 Agent，把云端 Orb 和自带订阅结合，按机器时间收费。",
    category: "终端 Agent",
    form: "CLI · 编辑器 · 云端",
    pricing: "免费（BYOK）；Individual $20/月",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（BYOK / Amp 推理）",
    bestFor: ["云端并行", "自带订阅", "长任务后台跑"],
    links: [{ label: "Amp", url: "https://ampcode.com/" }],
    body: `Hobby 免费，可自带 ChatGPT / Claude 订阅或 API Key；Individual $20/月含 45,000 分钟云端 Orb。

- Orb 是跑在云端的开发机，Agent 可并行、后台执行，不占本地资源。
- 也可以 self-host runner，适合既要云端并行又要代码不出内网的团队。`,
  },
  {
    slug: "warp",
    name: "Warp",
    summary: "把终端本身做成 Agent 平台，本地与云端 Agent 共用一套账。",
    category: "终端 Agent",
    form: "终端 · CLI · 云端",
    pricing: "免费；Build $20/月；Max $200/月",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（BYOK / API 计费）",
    bestFor: ["终端重度用户", "运维自动化", "云端触发"],
    links: [{ label: "Warp", url: "https://www.warp.dev/" }],
    body: `Free 档可用 Agent CLI 与有限云端 Agent；Build $20/月含 $20 API 用量，Max $200/月含 $200。

- 终端、SSH、CI 里都能唤起同一个 Agent，支持 BYOK 与自定义 endpoint。
- 云端 Agent 可由定时、Webhook、CI 事件触发，适合把运维和开发串起来。`,
  },

  {
    slug: "goose",
    name: "Goose",
    summary: "Block 发起、Linux 基金会托管的本地 Agent，桌面 + CLI，模型与 MCP 全开放。",
    category: "终端 Agent",
    form: "桌面 · CLI",
    pricing: "免费（开源）；模型用量另计",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: true,
    models: "85+ 提供商 / 本地模型（BYOK）",
    bestFor: ["本地执行", "模型自由", "MCP 扩展"],
    links: [{ label: "Goose", url: "https://block.github.io/goose/" }],
    body: `Apache 2.0，桌面端覆盖 macOS / Linux / Windows，也有 CLI。免费，只付模型用量，可接 85+ 提供商或直接在进程内跑本地模型。

- 70+ MCP 扩展，重复流程可存成 YAML recipe；也能作为 ACP 后端接进别的应用。
- 默认就是完全自主模式，会直接改文件；建议先切到手动或智能审批。`,
  },
  {
    slug: "crush",
    name: "Crush",
    summary: "Charm 的终端 Agent，Go 编写、启动快，走源码可用许可。",
    category: "终端 Agent",
    form: "CLI",
    pricing: "免费（源码可用）；Hyper $20/月",
    priceFrom: 0,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    sourceAvailable: true,
    models: "多模型（BYOK / Charm Hyper）",
    bestFor: ["终端轻量使用", "多会话", "自带 Key"],
    links: [{ label: "Crush", url: "https://github.com/charmbracelet/crush" }],
    body: `FSL-1.1-MIT：源码可用，每个版本两年后转 MIT；客户端本身免费，没有账号和付费档。官方网关 Charm Hyper 免费 100 credits/月，订阅 $20/月。

- 单个二进制、启动快，支持多会话、LSP 与 MCP，配置沿用 Charm 的审美。
- 可接 OpenAI、Anthropic、Copilot、OpenRouter 或本地 Ollama；Claude 订阅不能直接驱动。`,
  },

  // ---------- IDE / 编辑器 ----------
  {
    slug: "cursor",
    name: "Cursor",
    summary: "最完整的 AI IDE，云端 Agent、Bugbot 与多模型把「写—审—跑」闭环。",
    category: "IDE / 编辑器",
    form: "IDE · 云端",
    pricing: "Free；Plus $8；Premium $30；Super $100；Ultra $200",
    priceFrom: 8,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "Grok + 第三方（API 原价）",
    bestFor: ["日常主力 IDE", "云端并行", "PR 审查"],
    links: [{ label: "Cursor", url: "https://cursor.com/" }],
    body: `Free 档有限；Plus $8、Premium $30、Super $100、Ultra $200。第三方模型按 API 原价另计。

- Cloud Agents 在隔离 VM 里跑，可并行、可多仓库、可接管桌面与浏览器。
- Bugbot 自动审 PR；Composer / Tab 仍是日常改代码最顺手的组合之一。`,
  },
  {
    slug: "windsurf",
    name: "Windsurf",
    summary: "Cognition 把 Windsurf 和 Devin 合成一套：本地 IDE + 云端 Agent 同订阅。",
    category: "IDE / 编辑器",
    form: "IDE · 云端",
    pricing: "Free；Pro $20；Max $200；Teams $80",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "SWE-2.1 + 多模型",
    bestFor: ["IDE + 云端混合", "Devin 生态", "并行会话"],
    links: [{ label: "Windsurf", url: "https://windsurf.com/" }],
    body: `Free 档有限；Pro $20、Max $200、Teams $80。Pro 起可用 Devin Cloud 与 SWE-2 模型。

- 本地保留 Tab / 内联编辑，云端把任务交给 Devin 的 VM 跑。
- 适合已经接受「本地写 + 云端跑」混合流程的团队。`,
  },
  {
    slug: "antigravity",
    name: "Google Antigravity",
    summary: "Google 的 Agent-first 工作台：没有传统 IDE 也能管一群 Agent。",
    category: "IDE / 编辑器",
    form: "桌面 · CLI · IDE 扩展",
    pricing: "免费档；Google AI Pro / Ultra",
    priceFrom: 0,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "Gemini 4 + Claude（Pro/Ultra）",
    bestFor: ["多 Agent 管理", "浏览器验证", "Google 生态"],
    links: [{ label: "Antigravity", url: "https://antigravity.google/" }],
    body: `个人免费档含基础额度；Google AI Pro / Ultra 提供更高配额与 Gemini 4 / Claude 模型。App、CLI、IDE 扩展、SDK 共用。

- Agent Manager 管并行会话，Artifacts 展示计划、截图、录屏与 diff。
- 浏览器子 Agent 可打开页面、看 console、验证视觉修复；支持定时任务与 JSON hooks。`,
  },
  {
    slug: "kiro",
    name: "Kiro",
    summary: "AWS 的规格驱动 IDE：先写 requirements / design / tasks，再让 Agent 执行。",
    category: "IDE / 编辑器",
    form: "IDE · CLI · Web",
    pricing: "Free；Pro $20；Pro+ $40；Pro Max $100；Power $200",
    priceFrom: 20,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "Claude / GPT / Grok / 开源权重",
    bestFor: ["规格驱动", "审计与合规", "AWS 团队"],
    links: [{ label: "Kiro", url: "https://kiro.dev/" }],
    body: `Free 50 credits；Pro $20、Pro+ $40、Pro Max $100、Power $200。IDE、CLI、Web、移动端共用 credits。

- Specs 把需求、设计、任务拆成可审文件，适合合规和多人协作。
- Hooks 在文件保存、工具调用等事件上自动跑 lint / test 或拦截危险操作。`,
  },
  {
    slug: "junie",
    name: "JetBrains Junie",
    summary: "JetBrains 官方 Agent，深度嵌进 IntelliJ 系 IDE 的项目模型。",
    category: "IDE / 编辑器",
    form: "JetBrains IDE",
    pricing: "AI Pro $10/月；Ultimate $30/月",
    priceFrom: 10,
    autonomy: "L3 · 多步任务",
    autonomyScore: 3,
    openSource: false,
    models: "多模型（JetBrains AI）",
    bestFor: ["JetBrains 用户", "JVM 项目", "IDE 内闭环"],
    links: [{ label: "JetBrains Junie", url: "https://www.jetbrains.com/junie/" }],
    body: `随 JetBrains AI 订阅提供：AI Free、AI Pro $10、AI Ultimate $30；也可以用自有 API Key。

- 直接读项目索引、运行配置和测试，改完可在 IDE 内审 diff。
- 适合已经在 JetBrains 全家桶里的 Java / Kotlin / Python 团队，减少换工具成本。`,
  },
  {
    slug: "zed",
    name: "Zed",
    summary: "Rust 写的高性能编辑器，用 ACP 把外部 Agent 接进来。",
    category: "IDE / 编辑器",
    form: "编辑器",
    pricing: "免费；Pro $10/月",
    priceFrom: 10,
    autonomy: "L3 · 多步任务",
    autonomyScore: 3,
    openSource: true,
    models: "多模型 / 外部 Agent（ACP）",
    bestFor: ["轻快编辑器", "外部 Agent", "多人协作"],
    links: [{ label: "Zed", url: "https://zed.dev/" }],
    body: `编辑器开源、免费；Pro $10/月含 $5 模型额度，超出按 API +10%。

- ACP 协议可接 Claude Agent、Codex CLI 等外部 Agent，不被单一厂商绑定。
- 启动快、协作编辑强，适合把 Zed 当「前端」，Agent 用哪家自己选。`,
  },
  {
    slug: "trae",
    name: "Trae",
    summary: "字节的 AI IDE，SOLO 模式把「一个人做完一个项目」做成产品。",
    category: "IDE / 编辑器",
    form: "IDE · 云端",
    pricing: "Free；Lite $8；Pro $20；Pro+ $60；Ultra $200",
    priceFrom: 8,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型（Claude / GPT / Gemini 等）",
    bestFor: ["原型开发", "SOLO 全栈", "中文界面"],
    links: [{ label: "Trae", url: "https://www.trae.ai/" }],
    body: `Free；Lite $8、Pro $20、Pro+ $60、Ultra $200。按 token 扣 Dollar Usage，可开按量续用。

- SOLO 模式从需求到部署由 Agent 串起来，适合原型和小型全栈项目。
- 云端任务可并行，模型可选 Claude / GPT / Gemini / 国产模型。`,
  },
  {
    slug: "qoder",
    name: "Qoder",
    summary: "阿里系 Agent 平台，Repo Wiki + Quest + 云端 Agent 组合完整。",
    category: "IDE / 编辑器",
    form: "IDE · CLI · 云端 · 移动",
    pricing: "Free；Lite $10；Pro $20；Pro+ $60；Ultra $200",
    priceFrom: 10,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "Qwen / Claude / GPT / DeepSeek 等",
    bestFor: ["仓库知识", "云端任务", "国内合规"],
    links: [{ label: "Qoder", url: "https://qoder.com/" }],
    body: `Free；Lite $10、Pro $20、Pro+ $60、Ultra $200。IDE、JetBrains、CLI、桌面、移动端共用 credits。

- Repo Wiki 自动生成仓库知识，Quest 把任务拆解并跟踪，Cloud Agents 后台执行。
- 国内版为 Qoder CN（原通义灵码），个人 Pro ¥59/月，企业 ¥99/席/月起。`,
  },
  {
    slug: "codebuddy",
    name: "CodeBuddy",
    summary: "腾讯的 AI IDE + CLI，国内版与企业协作能力是主场。",
    category: "IDE / 编辑器",
    form: "IDE · CLI · 桌面",
    pricing: "Free；Pro $10/月（国内 ¥99 起）",
    priceFrom: 10,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型（Auto 调度）",
    bestFor: ["腾讯生态", "国内企业", "IDE + CLI"],
    links: [{ label: "CodeBuddy", url: "https://www.codebuddy.ai/" }],
    body: `国际版 Free；Pro $10/月（年付 $8）。国内版体验版免费，标准 ¥99、高级 ¥199、旗舰 ¥999/月。

- IDE、CLI、WorkBuddy 共用积分，企业版支持 SSO、审计与专有云。
- 适合已经在腾讯云 / 企业微信生态里的团队。`,
  },

  // ---------- 云端自主 ----------
  {
    slug: "devin",
    name: "Devin",
    summary: "云端自主 Agent 的标杆：给一个任务，它在 VM 里自己跑完并开 PR。",
    category: "云端自主",
    form: "云端",
    pricing: "Free；Pro $20；Max $200；Teams $80",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "SWE-2.1 + 多模型",
    bestFor: ["整包 issue", "并行任务", "Slack 触发"],
    links: [{ label: "Devin", url: "https://devin.ai/" }],
    body: `Free 档有限；Pro $20、Max $200、Teams $80。按用量计费，可加 on-demand credits。

- 独立 VM、浏览器、终端，支持 Slack / Jira / Linear 触发与并行会话。
- 适合把「明确但耗时」的 issue 整包外包，不适合需求模糊的探索。`,
  },
  {
    slug: "copilot-cloud",
    name: "GitHub Copilot 云端代理",
    summary: "GitHub 原生云端 Agent：把 issue 指派给 Copilot，回来就是一个 PR。",
    category: "云端自主",
    form: "云端 · GitHub",
    pricing: "含于 Copilot Pro $10 起",
    priceFrom: 10,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（含第三方 Agent）",
    bestFor: ["GitHub 原生", "Issue → PR", "企业权限"],
    links: [{ label: "Copilot 云端代理", url: "https://github.com/features/copilot" }],
    body: `包含在 Copilot Pro $10 及以上；Pro+ 起可以把任务转交 Claude Code、Codex 等第三方 Agent。

- 从 issue、PR 评论或 Agents 面板触发，在 GitHub Actions 环境里跑。
- 和代码审查、分支保护、企业策略共用一套权限，落地成本低。`,
  },
  {
    slug: "openhands",
    name: "OpenHands",
    summary: "MIT 开源的云端 Agent 平台，可自托管，也能接任意模型和 Agent。",
    category: "云端自主",
    form: "云端 · 自托管",
    pricing: "免费（自托管）；Teams $500/月",
    priceFrom: 0,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: true,
    models: "任意模型（BYOK）",
    bestFor: ["自托管", "数据不出内网", "多 Agent"],
    links: [{ label: "OpenHands", url: "https://www.openhands.dev/" }],
    body: `开源版免费自托管；Teams $500/月含 10 人，Enterprise 定制。

- 在沙箱里跑命令、改文件、浏览网页，支持多用户、RBAC、预算控制。
- 适合需要数据不出内网、又想用云端 Agent 的团队。`,
  },
  {
    slug: "factory",
    name: "Factory Droid",
    summary: "Droid 把 CLI、桌面、SDK 和云端 Missions 做成一套「软件工厂」。",
    category: "云端自主",
    form: "CLI · 桌面 · SDK · 云端",
    pricing: "Free（BYOK）；Pro $20；Max $200",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（BYOK / 托管）",
    bestFor: ["任务流水线", "模型无关", "团队协作"],
    links: [{ label: "Factory", url: "https://factory.ai/" }],
    body: `Free 可 BYOK；Pro $20、Plus $100、Max $200；Teams $60/团队 + $40/席。

- Droid 可在本地或云端跑 Mission，按 5 小时 / 7 天 / 30 天滚动限额。
- 模型无关，支持 ChatGPT、Copilot、OpenRouter、Vercel AI Gateway 登录。`,
  },

  // ---------- 应用生成 ----------
  {
    slug: "replit",
    name: "Replit Agent",
    summary: "从一句话到可部署的全栈应用，Agent 直接把开发、数据库、托管串起来。",
    category: "应用生成",
    form: "云端 · 浏览器 IDE",
    pricing: "Free；Core $20/月；Teams $100/月",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（托管）",
    bestFor: ["MVP", "全栈托管", "非专业开发者"],
    links: [{ label: "Replit", url: "https://replit.com/" }],
    body: `Free；Core $20/月（年付 $18）、Teams $100/月。Agent 用量按 credits / 小时计。

- 内置数据库、部署、域名与协作，适合快速做 MVP 和内部工具。
- 不擅长复杂既有仓库的深度重构，更适合从零起项目。`,
  },
  {
    slug: "bolt",
    name: "Bolt.new",
    summary: "StackBlitz 的浏览器全栈生成器，WebContainer 里直接跑 Node。",
    category: "应用生成",
    form: "云端 · 浏览器",
    pricing: "Free；Pro $25/月；Teams $30/席",
    priceFrom: 25,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型（托管）",
    bestFor: ["前端原型", "浏览器全栈", "快速验证"],
    links: [{ label: "Bolt", url: "https://bolt.new/" }],
    body: `Free 300K tokens/天；Pro $25/月含 10M tokens；Teams $30/席/月。

- 生成、运行、部署都在浏览器里完成，适合快速验证想法和前端项目。
- 复杂后端、长任务和大型依赖仍会受浏览器环境限制。`,
  },
  {
    slug: "lovable",
    name: "Lovable",
    summary: "面向产品原型的全栈生成器，强在 UI 与 Supabase 集成。",
    category: "应用生成",
    form: "云端 · 浏览器",
    pricing: "Free；Pro $25/月；Business $50/月",
    priceFrom: 25,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型（托管）",
    bestFor: ["产品原型", "UI 生成", "Supabase"],
    links: [{ label: "Lovable", url: "https://lovable.dev/" }],
    body: `Free；Pro $25/月、Business $50/月，按 credits 计。

- 聊天生成 React + Supabase 应用，支持自定义域名、GitHub 同步与团队权限。
- 适合产品经理 / 设计师快速做可点击原型，不适合复杂后端与既有代码库。`,
  },
  {
    slug: "v0",
    name: "v0",
    summary: "Vercel 的生成式 UI 工具，从提示词到 Next.js 页面再到部署一条线。",
    category: "应用生成",
    form: "云端 · 浏览器",
    pricing: "Free；Plus $30/月；Business $100/席",
    priceFrom: 30,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "v0 Mini / Pro / Max（托管）",
    bestFor: ["前端页面", "Next.js", "Vercel 部署"],
    links: [{ label: "v0", url: "https://v0.app/" }],
    body: `Free 每天 7 条消息；Plus $30/月含 $30 credits，Business $100/席/月；超出后按 token 计费（v0 Mini 到 Max Fast）。

- 生成 React / Next.js + Tailwind + shadcn/ui 页面，可直接同步 GitHub、部署到 Vercel。
- Design Mode 支持可视化微调；复杂后端与大型既有项目仍要回到代码里做。`,
  },

  // ---------- 企业平台 ----------
  {
    slug: "augment",
    name: "Augment Code",
    summary: "面向团队的企业级 Agent：Context Engine + Cosmos 云端算力，按团队一口价。",
    category: "企业平台",
    form: "IDE · CLI · 云端",
    pricing: "Standard $20/团队；Business $100/团队",
    priceFrom: 20,
    autonomy: "L5 · 无人值守",
    autonomyScore: 5,
    openSource: false,
    models: "多模型（API 原价 + 40% 服务费）",
    bestFor: ["大仓库理解", "团队统一采购", "代码审查"],
    links: [{ label: "Augment Code", url: "https://www.augmentcode.com/" }],
    body: `Standard $20/月含 $20 用量、最多 50 席；Business $100/月含 $100 用量；超出按量 top-up，Enterprise 定制。不按席位收费。

- Context Engine 做仓库级检索，Cosmos 提供云端算力与 daemon 模式，可并行跑长任务。
- 用量按模型 API 原价计，另收 40% 服务费；适合仓库大、想统一治理的团队。`,
  },
  {
    slug: "tabnine",
    name: "Tabnine",
    summary: "老牌企业补全与 Agent 平台，强在私有化、气隙部署与合规。",
    category: "企业平台",
    form: "IDE · CLI",
    pricing: "$39/席起（年付）；Agentic $59/席",
    priceFrom: 39,
    autonomy: "L4 · 长任务",
    autonomyScore: 4,
    openSource: false,
    models: "多模型 / 自带模型（本地、VPC、气隙）",
    bestFor: ["私有部署", "合规", "补全 + Agent"],
    links: [{ label: "Tabnine", url: "https://www.tabnine.com/" }],
    body: `Code Assistant $39/席/月、Agentic $59/席/月，均为年付；没有免费档。模型用量按提供商价格加 5% 处理费。

- 支持 SaaS、VPC、本地与气隙部署，适合金融、政企等不能出网的团队。
- 2026-07 被 Tricentis 收购，官网与定价页已并入，续约和新购走销售报价。`,
  },
];
