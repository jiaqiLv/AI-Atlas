# AI Atlas

> A living knowledge base of AI models, tools, techniques, and workflows.

AI Atlas 是一个面向实践的中文 AI 图鉴：**模型 · 工具 · 技术 · 工作流**。它不是一次性文章，而是一份可以持续增补、随时查阅的索引。

- 站点：静态 HTML，零运行时依赖，可直接托管在 GitHub Pages
- 内容：结构化数据（`data/*.mjs`）驱动，渲染逻辑与内容完全分离
- 扩展：新增一个分区（section）只需改两个文件，不需要动模板

## 目录结构

```
.
├── data/
│   ├── site.mjs        # 站点信息 + 分区注册表（栏目标题、字段、分组方式）
│   ├── models.mjs      # 模型条目数据
│   ├── landscape.mjs   # 「能力 × 价格」图的数据（每个模型一行）
│   └── vendors.mjs     # 厂商图标（内联 SVG 路径）
├── assets/style.css    # 全站样式（与分区无关，组件级抽象）
├── build.mjs           # 静态生成器：data → dist/
├── scripts/landscape.mjs # 「能力 × 价格」SVG 生成器
├── scripts/deploy.mjs  # 构建并发布 dist/ 到 gh-pages 分支
└── dist/               # 构建产物（已 gitignore）
```

## 本地使用

需要 Node 18+（无第三方依赖，不需要 `npm install`）。

```bash
node build.mjs          # 生成 dist/
node build.mjs --watch  # 监听 data/ 和 assets/，改动自动重建
python3 -m http.server -d dist 8000   # 预览：http://localhost:8000
```

## 内容怎么写

### 加一个模型

编辑 `data/models.mjs`，往数组里追加一个对象：

```js
{
  slug: "model-slug",          // 决定详情页地址 /models/model-slug/
  name: "Model Name",
  summary: "一句话定位",
  vendor: "厂商",               // 用于分组
  context: "1M",
  pricing: { input: 1, output: 4, cacheRead: 0.1, currency: "USD" },
  modalities: ["文本", "图像"],
  bestFor: ["长文档", "Agent"],
  links: [{ label: "官方文档", url: "https://example.com" }],
  body: `
正文，支持极简 Markdown：

- 段落、## 小标题、- 列表、> 引用
- **加粗**、\`行内代码\`、[链接](https://example.com)
`,
}
```

`pricing` 的单位是**每百万 token**，`currency` 支持 `USD` / `CNY`（按厂商定价页原币种记录，不做汇率折算）。

### 能力 × 价格图

`/models/` 页面顶部是一张能力 × 价格散点图：纵轴为 AA 智能分，横轴为每百万 token 输出价（对数刻度），圆点内是厂商图标，圆环颜色区分开放程度，点大小表示上下文长度。图表下方的模型列表按厂商归档，不再单独设图表页。

只维护两个数据文件：

```js
// data/landscape.mjs
{
  name: "Claude Fable 5.2",
  vendor: "Anthropic",              // 需在 data/vendors.mjs 里有同名图标
  aa: 65,                           // Artificial Analysis 智能分；没有写 null
  lmarena: 1477,                    // 可选，仅备查
  price: { in: 8, out: 40, cur: "USD" },  // 每百万 token；没有公开价写 null
  ctx: "1M",
  weights: "闭源",                   // 闭源 / 开源 / 部分开放
}
```

人民币价格会在绘图时按 `USD_PER_CNY`（默认 7.2）统一折算成美元，避免两种币种混在一条轴上。新增厂商时，在 `data/vendors.mjs` 里补一条 `{ short, vb, svg }`，图标会自动出现在模型列表的厂商标题、详情页面包屑、散点、价格带和底部图例中。

构建会同时产出：

- `dist/models/index.html`：模型列表 + 顶部能力 × 价格图
- `dist/assets/landscape.svg`：可单独下载/嵌入文档的图
- `dist/landscape/index.html`：旧地址的跳转页，指向 `/models/#landscape`

### 工具价格地图

`/tools/` 页面顶部是一张类别 × 入门月费点图：每行一个类别，左侧是免费 / 自托管，右侧是按对数刻度的付费起步价；圆环颜色区分开源程度，点大小表示自主性（L3 → L5）。数据只维护 `data/tools.mjs`：

```js
{
  slug: "opencode",                 // 详情页地址 /tools/opencode/
  name: "OpenCode",
  summary: "一句话定位",             // 列表卡片与详情页导语
  category: "终端 Agent",            // 图表分行依据
  form: "CLI · 桌面 · Web",          // 形态
  pricing: "免费（开源）；Go $10/月", // 列表与详情页展示的完整价格
  priceFrom: 0,                     // 图表横轴：个人版起步月费，0 = 免费
  autonomy: "L4 · 长任务",
  autonomyScore: 4,                 // 图表点大小：3 / 4 / 5
  openSource: true,                 // 开源（绿）
  sourceAvailable: false,           // 源码可用（琥珀），与 openSource 二选一
  models: "多模型（BYOK）",
  bestFor: ["终端使用", "模型自由"],
  links: [{ label: "OpenCode", url: "https://opencode.ai/" }],
  body: "支持极简 Markdown 的正文",
}
```

`priceFrom` 放**工具本身的付费起步档**（免费档不算）；核心工具免费、只卖可选模型 / 托管加购的（如 OpenCode Go、Kilo Pass）记 `0`。完整档位仍写在 `pricing` 和 `body` 里。构建会同时产出 `dist/assets/tools.svg`。

### 加一个新分区（工具 / 技术 / 工作流）

1. 在 `data/site.mjs` 的 `sections` 里加一条：

```js
{
  slug: "tools",
  title: "Tools",
  titleZh: "工具图鉴",
  blurb: "一句话介绍",
  status: "live",              // planned → live 后自动出现在导航和首页
  groupBy: "category",         // 按哪个字段分组，可省略
  groupTitle: "分类",
  itemNoun: "个工具",
  fields: [
    { key: "category", label: "分类", type: "text", card: true },
    { key: "pricing", label: "价格", type: "text", card: true },
    { key: "bestFor", label: "适用场景", type: "tags" },
  ],
}
```

2. 新建 `data/tools.mjs`，默认导出条目数组（字段与上面 `fields` 对应）。

构建脚本会自动发现 `data/<slug>.mjs`，自动生成列表页与详情页。`status` 为 `planned` 的分区会以「即将上线」占位显示，不影响构建。

### 字段类型

| type | 渲染 |
|---|---|
| `text` | 纯文本 |
| `price` | `$1.32 / $3.96`，自动加币种符号 |
| `tags` | 胶囊标签（数组） |
| `bool` | 是 / 否，可用 `trueText` / `falseText` 覆盖 |

`card: true` 表示该字段显示在列表卡片上（详情页始终显示全部字段）。

## 设计约定

- **内容与展示分离**：页面结构由 `section.fields` 驱动，新增栏目不写新模板。
- **渐进增强**：首版纯静态、无 JS，后续可基于生成的 `dist/search-index.json` 加站内搜索和筛选。
- **数据诚实**：价格标注核对日期与来源；不确定的字段宁可留空，也不猜。
- **视觉克制**：近黑/近白的单色底、发丝线分割、等宽字体承担编号与标签，全站只有一个强调色；明暗模式跟随系统自动切换。骨架参考 `microduck` 的编辑感排版，克制程度沿用 Apple 的极简取向。

## 部署

本项目用**分支部署**，不依赖 GitHub Actions：

```bash
npm run deploy      # 等价于 node scripts/deploy.mjs
```

它会构建 `dist/`，然后把产物强推到 `gh-pages` 分支（`main` 保持只有源码）。

首次使用时在仓库 **Settings → Pages → Build and deployment → Source** 选择
**Deploy from a branch**，分支选 **gh-pages**，目录选 **/ (root)**。

> 每次改完内容，`npm run deploy` 一次即可更新线上站点。
> `dist/` 里的 `.nojekyll` 会关闭 Jekyll 处理，纯静态产物原样发布。

