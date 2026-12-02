/**
 * 「能力 × 价格」图的数据源 —— 只维护这一个文件。
 *
 * 每个模型：
 *   name     显示名
 *   vendor   厂商（需在 data/vendors.mjs 中有图标）
 *   aa       Artificial Analysis 智能分，没有就写 null（不参与散点，只进价格带）
 *   lmarena  LMArena 文本榜分数，可空
 *   price    { in, out, cur }，每百万 token 的官方标价；cur 为 "USD" 或 "CNY"；无公开价写 null
 *   ctx      上下文，纯展示字符串，如 "1M" / "500K"
 *   weights  "闭源" | "开源" | "部分开放"
 *
 * 更新方式：改完这里跑 `node build.mjs`，网站与导出图一起更新。
 * 人民币价格按 USD_PER_CNY 统一折算后再上图，避免两条币种轴混排。
 */

export const USD_PER_CNY = 7.2;

export default [
  // ---------- 闭源前沿 ----------
  { name: "Claude Fable 5.2", vendor: "Anthropic", aa: 65, lmarena: 1477, price: { in: 8, out: 40, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "GPT-6.2 Astra", vendor: "OpenAI", aa: 62, lmarena: 1413, price: { in: 8, out: 40, cur: "USD" }, ctx: "1.05M", weights: "闭源" },
  { name: "Gemini 4 Neon", vendor: "Google", aa: 62, lmarena: 1523, price: { in: 3, out: 15, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "Gemini 4 Carbon", vendor: "Google", aa: 60, lmarena: 1539, price: { in: 4, out: 20, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "Claude Opus 5.5", vendor: "Anthropic", aa: 59, lmarena: 1514, price: { in: 4, out: 20, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "GPT-6.2 Sol", vendor: "OpenAI", aa: 57, lmarena: 1414, price: { in: 2, out: 10, cur: "USD" }, ctx: "1.05M", weights: "闭源" },
  { name: "Claude Sonnet 5.5", vendor: "Anthropic", aa: 55, lmarena: 1469, price: { in: 2, out: 10, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "Gemini 4 Hydrogen", vendor: "Google", aa: 54, lmarena: 1502, price: { in: 1.5, out: 7.5, cur: "USD" }, ctx: "1M", weights: "闭源" },
  { name: "Gemini 4 Argon", vendor: "Google", aa: 51, lmarena: 1528, price: null, ctx: "1M", weights: "闭源" },
  { name: "Grok 4.7", vendor: "xAI", aa: null, lmarena: null, price: { in: 2, out: 6, cur: "USD" }, ctx: "500K", weights: "闭源" },
  { name: "GPT-6 Luna", vendor: "OpenAI", aa: null, lmarena: null, price: { in: 0.1, out: 0.5, cur: "USD" }, ctx: "1.05M", weights: "闭源" },
  { name: "Claude Haiku 5.5", vendor: "Anthropic", aa: null, lmarena: null, price: { in: 0.1, out: 0.5, cur: "USD" }, ctx: "1M", weights: "闭源" },

  // ---------- 开放权重 ----------
  { name: "Kimi K3.1 Pro", vendor: "月之暗面 Kimi", aa: 47, lmarena: 1459, price: { in: 2, out: 10, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "Kimi K3", vendor: "月之暗面 Kimi", aa: null, lmarena: 1475, price: { in: 20, out: 100, cur: "CNY" }, ctx: "256K", weights: "开源" },
  { name: "Qwen3.8 Max", vendor: "阿里 Qwen", aa: null, lmarena: 1485, price: { in: 2, out: 6, cur: "USD" }, ctx: "1M", weights: "部分开放" },
  { name: "Qwen3.8 Flash", vendor: "阿里 Qwen", aa: null, lmarena: null, price: { in: 0.15, out: 0.47, cur: "USD" }, ctx: "256K→1M", weights: "开源" },
  { name: "DeepSeek V4.1 Flash", vendor: "DeepSeek", aa: 32, lmarena: 1463, price: { in: 0.3, out: 1.2, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "DeepSeek V4 Pro", vendor: "DeepSeek", aa: null, lmarena: null, price: { in: 1.32, out: 3.96, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "GLM-5.3", vendor: "智谱 GLM", aa: 32, lmarena: 1475, price: { in: 1.4, out: 4.4, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "GLM-5.3 Flash", vendor: "智谱 GLM", aa: null, lmarena: 1472, price: { in: 0.15, out: 0.5, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "MiMo-V2.6-Pro", vendor: "小米", aa: null, lmarena: 1493, price: { in: 0.435, out: 0.87, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "MiniMax M3.1 Flash", vendor: "MiniMax", aa: null, lmarena: null, price: { in: 0.15, out: 0.6, cur: "USD" }, ctx: "512K", weights: "开源" },
  { name: "LongCat-2.5", vendor: "美团", aa: null, lmarena: null, price: { in: 0.3, out: 1.2, cur: "USD" }, ctx: "1M", weights: "开源" },
  { name: "豆包 Seed 2.1 Pro", vendor: "字节跳动", aa: null, lmarena: null, price: { in: 6, out: 30, cur: "CNY" }, ctx: "1M", weights: "闭源" },
  { name: "文心 5.5 Flash", vendor: "百度", aa: null, lmarena: null, price: { in: 1, out: 4, cur: "CNY" }, ctx: "1M", weights: "开源" },
  { name: "混元 Hy4", vendor: "腾讯", aa: null, lmarena: null, price: { in: 6, out: 18, cur: "CNY" }, ctx: "1M", weights: "闭源" },
  { name: "Step 5", vendor: "阶跃星辰", aa: null, lmarena: null, price: { in: 7, out: 20, cur: "CNY" }, ctx: "1M", weights: "闭源" },

  // ---------- 未公开定价 ----------
  { name: "Llama 4 Maverick", vendor: "Meta", aa: null, lmarena: null, price: null, ctx: "1M", weights: "开源" },
  { name: "Mistral Large 4", vendor: "Mistral AI", aa: null, lmarena: null, price: null, ctx: "1M", weights: "开源" },
  { name: "Nemotron 3.5 Ultra", vendor: "NVIDIA", aa: null, lmarena: null, price: null, ctx: "—", weights: "开源" },
  { name: "Nova 2 Pro", vendor: "Amazon", aa: null, lmarena: null, price: null, ctx: "—", weights: "闭源" },
  { name: "MAI-Code-1.1-Flash", vendor: "Microsoft", aa: null, lmarena: null, price: null, ctx: "—", weights: "部分开放" },
];
