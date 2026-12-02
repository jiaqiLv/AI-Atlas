/**
 * 站点与分区（section）注册表。
 *
 * 扩展方式：新增一个分区 = 在这里加一条 section，再建 data/<slug>.mjs 放条目。
 * 构建脚本会自动发现 data/<slug>.mjs，不需要改 build.mjs。
 */
export const site = {
  name: "AI Atlas",
  nameZh: "AI 图鉴",
  tagline: "A living map of models, tools, techniques and workflows.",
  taglineZh: "模型 · 工具 · 技术 · 工作流，一张持续更新的 AI 实践地图。",
  description:
    "AI Atlas 是一个面向实践的中文 AI 知识库：记录主流模型的能力与价格、值得用的工具、可复用的技术方法与工作流。",
  updated: "2026-12-02",
  repo: "https://github.com/jiaqiLv/AI-Atlas",

  sections: [
    {
      slug: "models",
      title: "Models",
      titleZh: "模型图鉴",
      blurb: "主流大模型的能力、价格、上下文与适用场景，按厂商归档。",
      status: "live",
      groupBy: "vendor",
      groupTitle: "厂商",
      itemNoun: "个模型",
      note:
        "价格按每百万 token 的官方标价（输入 / 输出），核对于 2026-12-02；币种沿用各厂商定价页。能力标签以官方文档为准，欢迎提交修正。厂商图标来自 Simple Icons / theSVG / Iconify Logos。",
      link: { href: "landscape/", label: "想看能力与价格的整体位置？打开「能力 × 价格」图 →" },
      fields: [
        { key: "vendor", label: "厂商", type: "text", card: true },
        { key: "context", label: "上下文", type: "text", card: true },
        { key: "pricing", label: "价格 / 百万 token", type: "price", card: true },
        { key: "modalities", label: "模态", type: "tags" },
        { key: "bestFor", label: "适用场景", type: "tags" },
      ],
    },
    {
      slug: "tools",
      title: "Tools",
      titleZh: "工具图鉴",
      blurb: "编程、Agent、办公与创作类工具，记录实际用法与取舍。",
      status: "planned",
      groupBy: "category",
      groupTitle: "分类",
      itemNoun: "个工具",
      fields: [
        { key: "category", label: "分类", type: "text", card: true },
        { key: "form", label: "形态", type: "text", card: true },
        { key: "pricing", label: "价格", type: "text", card: true },
        { key: "bestFor", label: "适用场景", type: "tags" },
      ],
    },
    {
      slug: "techniques",
      title: "Techniques",
      titleZh: "技术笔记",
      blurb: "Prompt、RAG、微调、评测等方法的原理与工程要点。",
      status: "planned",
      groupBy: "category",
      groupTitle: "分类",
      itemNoun: "篇笔记",
      fields: [
        { key: "category", label: "分类", type: "text", card: true },
        { key: "difficulty", label: "难度", type: "text", card: true },
        { key: "bestFor", label: "适用场景", type: "tags" },
      ],
    },
    {
      slug: "workflows",
      title: "Workflows",
      titleZh: "工作流",
      blurb: "把模型和工具串起来解决具体问题的可复用流程。",
      status: "planned",
      groupBy: "goal",
      groupTitle: "目标",
      itemNoun: "个工作流",
      fields: [
        { key: "goal", label: "目标", type: "text", card: true },
        { key: "stack", label: "用到的工具", type: "tags" },
        { key: "cost", label: "成本", type: "text", card: true },
      ],
    },
  ],
};
