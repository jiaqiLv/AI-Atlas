#!/usr/bin/env node
/**
 * 静态站点生成器（零依赖，Node >= 18）。
 *
 *   node build.mjs          生成到 dist/
 *   node build.mjs --watch  监听 data/ 与 assets/，改动后自动重建
 *
 * 扩展方式：在 data/site.mjs 里注册 section，再建 data/<slug>.mjs 导出条目数组。
 * 本脚本不包含任何模型/工具专用逻辑，所有渲染都由 section.fields 驱动。
 */
import { mkdir, writeFile, rm, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { site } from "./data/site.mjs";
import vendors from "./data/vendors.mjs";
import landscapeItems from "./data/landscape.mjs";
import { landscapeSvg } from "./scripts/landscape.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const WATCH = process.argv.includes("--watch");

/* ------------------------------------------------------------------ */
/* 文本工具                                                             */
/* ------------------------------------------------------------------ */

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');

/** 极简 Markdown：段落、## 标题、- 列表、> 引用。 */
function md(src) {
  if (!src) return "";
  const blocks = String(src).trim().split(/\n{2,}/);
  return blocks
    .map((block) => {
      const lines = block.split("\n").filter((l) => l.trim() !== "");
      if (/^##\s+/.test(block)) return `<h2>${inline(block.replace(/^##\s+/, ""))}</h2>`;
      if (lines.length && lines.every((l) => /^[-*]\s+/.test(l)))
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>`;
      if (lines.length && lines.every((l) => /^>\s?/.test(l)))
        return `<blockquote>${inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</blockquote>`;
      return `<p>${inline(lines.join(" "))}</p>`;
    })
    .join("\n");
}

const CURRENCY = { USD: "$", CNY: "¥", EUR: "€" };
const money = (n, currency) => {
  let num;
  if (typeof n !== "number") num = String(n);
  else if (Number.isInteger(n)) num = String(n);
  else num = n.toFixed(2);
  return `${CURRENCY[currency] || ""}${num}`;
};

const formatPrice = (p) =>
  p ? `${money(p.input, p.currency || "USD")} / ${money(p.output, p.currency || "USD")}` : "";

/** 纯文本取值，用于列表行的右侧元信息。 */
function plainValue(field, item) {
  const v = item[field.key];
  if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) return "";
  switch (field.type) {
    case "price":
      return formatPrice(v);
    case "tags":
      return [].concat(v).join("、");
    case "bool":
      return v ? field.trueText || "是" : field.falseText || "否";
    default:
      return String(v);
  }
}

function renderValue(field, item) {
  const v = item[field.key];
  if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) return "";
  switch (field.type) {
    case "price":
      return esc(formatPrice(v));
    case "tags":
      return pills([].concat(v));
    case "bool":
      return esc(v ? field.trueText || "是" : field.falseText || "否");
    default:
      return esc(v);
  }
}

const pills = (list) =>
  `<span class="pills">${list.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</span>`;

const pad2 = (n) => String(n).padStart(2, "0");

/** 厂商图标：与图表共用 data/vendors.mjs，渲染成跟随文字颜色的内联 SVG。 */
function vendorIcon(name, className = "") {
  const v = vendors[name];
  if (!v) return "";
  const [vx, vy, vw, vh] = v.vb;
  const cls = className ? `vicon ${className}` : "vicon";
  return `<span class="${cls}" aria-hidden="true"><svg viewBox="${vx} ${vy} ${vw} ${vh}" focusable="false"><g fill="currentColor">${v.svg}</g></svg></span>`;
}

/* ------------------------------------------------------------------ */
/* 页面骨架                                                             */
/* ------------------------------------------------------------------ */

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#08090b"/><circle cx="16" cy="16" r="5" fill="#4da3ff"/></svg>`,
  );

function layout({ title, description, prefix, active, body }) {
  const nav = site.sections
    .map((s) => {
      if (s.status !== "live") return `<span class="is-planned">${esc(s.titleZh)}</span>`;
      const cls = s.slug === active ? "is-active" : "";
      const current = s.slug === active ? ' aria-current="page"' : "";
      return `<a class="${cls}"${current} href="${prefix}${s.slug}/">${esc(s.titleZh)}</a>`;
    })
    .join("");

  const chartActive = active === "landscape" ? " is-active" : "";
  const chartCurrent = active === "landscape" ? ' aria-current="page"' : "";
  const chartLink = `<a class="${chartActive.trim()}"${chartCurrent} href="${prefix}landscape/">能力 × 价格</a>`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#fbfbfd" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#08090b" media="(prefers-color-scheme: dark)">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description || site.description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="${prefix}assets/style.css">
</head>
<body>
<header class="top">
  <a class="brand" href="${prefix || "./"}"><span class="brand__dot" aria-hidden="true"></span>${esc(site.name)}<span class="brand__zh">${esc(site.nameZh)}</span></a>
  <nav class="nav" aria-label="主导航">
    ${nav}
    ${chartLink}
    <a class="nav__gh" href="${esc(site.repo)}" target="_blank" rel="noreferrer">GitHub ↗</a>
  </nav>
</header>
<main>
${body}
</main>
<footer class="foot">
  <p>${esc(site.name)} · ${esc(site.nameZh)} — ${esc(site.tagline)}</p>
  <nav aria-label="外部链接">
    <span>更新于 ${esc(site.updated)}</span>
    <a href="${esc(site.repo)}" target="_blank" rel="noreferrer">GitHub ↗</a>
  </nav>
</footer>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* 页面渲染                                                             */
/* ------------------------------------------------------------------ */

function rowRole(section, item) {
  return section.fields
    .filter((f) => f.card && !(section.groupBy && f.key === section.groupBy))
    .map((f) => plainValue(f, item))
    .filter(Boolean)
    .join(" · ");
}

function itemRow(section, item, index) {
  return `<li>
  <a class="row" href="./${item.slug}/">
    <span class="row__i">${pad2(index)}</span>
    <span class="row__label">${esc(item.name)}</span>
    <span class="row__role">${esc(rowRole(section, item))}</span>
    ${item.summary ? `<span class="row__line">${inline(item.summary)}</span>` : ""}
  </a>
</li>`;
}

function renderHome(itemsBySection) {
  const live = site.sections.filter((s) => s.status === "live");
  const total = Object.values(itemsBySection).reduce((n, l) => n + l.length, 0);
  const firstLive = live[0];

  const rows = site.sections
    .map((s, i) => {
      const items = itemsBySection[s.slug] || [];
      const planned = s.status !== "live" || items.length === 0;
      const meta = planned ? "即将上线" : `${items.length} ${s.itemNoun}`;
      const inner = `
    <span class="row__i">${pad2(i + 1)}</span>
    <span class="row__label">${esc(s.titleZh)}<span class="row__en">${esc(s.title)}</span></span>
    <span class="row__role">${esc(meta)}</span>
    <span class="row__line">${esc(s.blurb)}</span>`;
      return planned
        ? `<li class="is-planned"><div class="row">${inner}</div></li>`
        : `<li><a class="row" href="${s.slug}/">${inner}</a></li>`;
    })
    .join("\n");

  const body = `<section class="hero">
  <p class="eyebrow">${esc(site.name)}<span class="sep">/</span>Living knowledge base</p>
  <h1>把散落的 AI 知识，<br>整理成一张<span class="accent">能用的地图</span>。</h1>
  <p class="lede">${esc(site.description)}</p>
  <p class="meta-line">${total} 条内容 · ${site.sections.length} 个分区 · 更新于 ${esc(site.updated)}</p>
  <div class="hero-actions">
    ${firstLive ? `<a class="btn btn--primary" href="${firstLive.slug}/">进入${esc(firstLive.titleZh)}</a>` : ""}
    <a class="btn" href="landscape/">能力 × 价格图</a>
    <a class="btn" href="${esc(site.repo)}" target="_blank" rel="noreferrer">GitHub ↗</a>
  </div>
</section>
<section class="sec" id="sections">
  <div class="sec__head"><h2>目录 / Sections</h2><p>持续增补中</p></div>
  <ol class="rows">${rows}</ol>
</section>`;

  return layout({ title: `${site.name} · ${site.nameZh}`, prefix: "", active: "", body });
}

function renderSection(section, items) {
  const groups = new Map();
  if (section.groupBy) {
    for (const item of items) {
      const key = item[section.groupBy] || "其他";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
  } else {
    groups.set("", items);
  }

  const groupsHtml = [...groups.entries()]
    .map(
      ([name, list]) => `<section class="sec">
  <div class="sec__head"><h2>${section.groupBy === "vendor" ? vendorIcon(name, "vicon--group") : ""}${esc(name || section.title)}</h2><p>${list.length} ${esc(section.itemNoun)}</p></div>
  <ol class="rows">${list.map((item, i) => itemRow(section, item, i + 1)).join("\n")}</ol>
</section>`,
    )
    .join("\n");

  const body = `<header class="page-head">
  <p class="eyebrow"><a href="../">${esc(site.name)}</a><span class="sep">/</span>${esc(section.title)}</p>
  <h1>${esc(section.titleZh)}</h1>
  <p class="lede">${esc(section.blurb)}</p>
  <p class="meta-line">${items.length} ${esc(section.itemNoun)} · ${groups.size} ${esc(section.groupTitle || "组")}</p>
</header>
${section.note ? `<div class="note"><p>${esc(section.note)}</p></div>` : ""}
${section.link ? `<div class="note"><p><a class="note__link" href="${esc(/^https?:|^\//.test(section.link.href) ? section.link.href : `../${section.link.href}`)}">${esc(section.link.label)}</a></p></div>` : ""}
${groupsHtml}`;

  return layout({
    title: `${section.titleZh} · ${section.title} — ${site.name}`,
    description: section.blurb,
    prefix: "../",
    active: section.slug,
    body,
  });
}

function renderLandscape(items) {
  const svg = landscapeSvg(items);
  const priced = items.filter((i) => i.price);
  const scored = items.filter((i) => i.aa != null && i.price);
  const body = `<header class="page-head">
  <p class="eyebrow"><a href="../">${esc(site.name)}</a><span class="sep">/</span>Landscape</p>
  <h1>能力 × 价格</h1>
  <p class="lede">一张图看清前沿模型的位置：纵轴是 Artificial Analysis 智能分，横轴是每百万 token 的输出价（对数刻度）。圆点是厂商，圆环颜色区分开放程度，点越大上下文越长。</p>
  <p class="meta-line">${items.length} 个模型 · ${priced.length} 个有公开报价 · ${scored.length} 个进入散点 · 更新于 ${esc(site.updated)}</p>
</header>
<section class="chart-wrap">
  <p class="chart__hint">图表较宽，可左右滑动查看完整内容 →</p>
  <figure class="chart">
    ${svg}
  </figure>
  <p class="chart__caption">同一张图也会导出为 <a href="../assets/landscape.svg" download>SVG</a>，可直接放进文档或幻灯片；改完 <code>data/landscape.mjs</code> 重新构建即可刷新。</p>
</section>
<section class="prose prose--wide">
  <h2>怎么读</h2>
  <p>越靠左上，单位价格买到的能力越强。图中虚线是「性价比前沿」——在同一能力档位里最便宜的那几个模型连成的线，线左上方的点意味着还有更划算的选择。</p>
  <p>散点只画同时有 AA 分和公开报价的模型。没有公开评分或没有标准按量价的模型（例如部分预览版、区域限定版）仍会出现在下方的「全量价格分布」里，只按价格排队。</p>
  <h2>口径</h2>
  <p>价格取各厂商官方标准按量价，单位是每百万 token 的<strong>输出价</strong>；人民币按 1 USD = 7.2 CNY 统一折算，避免两条币种轴混排。未计入 batch、缓存命中与限时折扣，实际账单通常更低。</p>
  <p>AA 分来自 Artificial Analysis Intelligence Index；LMArena 分数单独维护在速查表里。两张榜单的口径不同，不建议直接相加。</p>
  <h2>怎么更新</h2>
  <p>只改一个文件：<code>data/landscape.mjs</code>。每个模型一行，填 <code>name / vendor / aa / price / ctx / weights</code>，没有的字段写 <code>null</code>。厂商图标在 <code>data/vendors.mjs</code>，新增厂商时补一条 SVG 路径即可。改完跑 <code>node build.mjs</code>，网站与导出图会一起更新。</p>
</section>`;

  return layout({
    title: `能力 × 价格 — ${site.name}`,
    description: "用一张图对比主流大模型的能力评分与 API 价格，含厂商图标、开放权重标记与性价比前沿。",
    prefix: "../",
    active: "landscape",
    body,
  });
}

function renderItem(section, item, items) {
  const specs = section.fields
    .filter((f) => f.type !== "tags")
    .map((f) => {
      const html = renderValue(f, item);
      if (!html) return "";
      return `<div class="spec__row"><dt>${esc(f.label)}</dt><dd>${html}</dd></div>`;
    })
    .join("");

  const tagFields = section.fields
    .filter((f) => f.type === "tags")
    .map((f) => {
      const html = renderValue(f, item);
      if (!html) return "";
      return `<div class="tag-block"><span class="meta-label">${esc(f.label)}</span>${html}</div>`;
    })
    .join("");

  const links = (item.links || [])
    .map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noreferrer">${esc(l.label)} ↗</a>`)
    .join("");

  const groupValue = section.groupBy ? item[section.groupBy] : "";

  // 上一个 / 下一个优先在同一个分组内移动（例如同厂商），没有分组时按全表顺序
  const scope = section.groupBy
    ? items.filter((i) => i[section.groupBy] === item[section.groupBy])
    : items;
  const idx = scope.findIndex((i) => i.slug === item.slug);
  const prev = idx > 0 ? scope[idx - 1] : null;
  const next = idx >= 0 && idx < scope.length - 1 ? scope[idx + 1] : null;

  const pagerLeft = prev
    ? `<a class="pager__link" href="../${prev.slug}/"><span class="pager__dir">← 上一个</span><span class="pager__name">${esc(prev.name)}</span></a>`
    : `<a class="pager__link" href="../../${section.slug}/"><span class="pager__dir">← 返回</span><span class="pager__name">${esc(section.titleZh)}</span></a>`;

  const pagerRight = next
    ? `<a class="pager__link pager__link--next" href="../${next.slug}/"><span class="pager__dir">下一个 →</span><span class="pager__name">${esc(next.name)}</span></a>`
    : "";

  const body = `<article class="item">
  <p class="eyebrow"><a href="../../">${esc(site.name)}</a><span class="sep">/</span><a href="../../${section.slug}/">${esc(section.titleZh)}</a>${groupValue ? `<span class="sep">/</span>${section.groupBy === "vendor" ? vendorIcon(item.vendor, "vicon--crumb") : ""}${esc(groupValue)}` : ""}</p>
  <h1>${esc(item.name)}</h1>
  ${item.summary ? `<p class="lede">${inline(item.summary)}</p>` : ""}
  ${tagFields}
  ${specs ? `<dl class="spec">${specs}</dl>` : ""}
  ${item.body ? `<div class="prose">${md(item.body)}</div>` : ""}
  ${links ? `<div class="actions">${links}</div>` : ""}
  <nav class="pager" aria-label="条目导航">${pagerLeft}${pagerRight}</nav>
</article>`;

  return layout({
    title: `${item.name} — ${section.titleZh} · ${site.name}`,
    description: item.summary || section.blurb,
    prefix: "../../",
    active: section.slug,
    body,
  });
}

/* ------------------------------------------------------------------ */
/* 构建                                                                 */
/* ------------------------------------------------------------------ */

async function loadItems(section) {
  const file = path.join(ROOT, "data", `${section.slug}.mjs`);
  if (!existsSync(file)) return [];
  const mod = await import(`${pathToFileURL(file).href}?v=${Date.now()}`);
  const items = mod.default ?? [];
  if (!Array.isArray(items)) throw new Error(`data/${section.slug}.mjs 需要默认导出一个数组`);
  return items;
}

async function build() {
  const started = Date.now();
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });

  const itemsBySection = {};
  for (const section of site.sections) {
    itemsBySection[section.slug] = section.status === "live" ? await loadItems(section) : [];
  }

  const writes = [];
  writes.push(writeFile(path.join(DIST, "index.html"), renderHome(itemsBySection)));

  for (const section of site.sections) {
    if (section.status !== "live") continue;
    const items = itemsBySection[section.slug];
    const dir = path.join(DIST, section.slug);
    await mkdir(dir, { recursive: true });
    writes.push(writeFile(path.join(dir, "index.html"), renderSection(section, items)));

    for (const item of items) {
      if (!item.slug) throw new Error(`${section.slug} 中存在缺少 slug 的条目：${item.name}`);
      const itemDir = path.join(dir, item.slug);
      await mkdir(itemDir, { recursive: true });
      writes.push(writeFile(path.join(itemDir, "index.html"), renderItem(section, item, items)));
    }
  }

  // 供后续站内搜索使用，前端暂未接入
  const index = {
    updated: site.updated,
    items: site.sections.flatMap((s) =>
      (itemsBySection[s.slug] || []).map((i) => ({
        section: s.slug,
        sectionTitle: s.titleZh,
        name: i.name,
        summary: i.summary || "",
        url: `${s.slug}/${i.slug}/`,
      })),
    ),
  };
  writes.push(writeFile(path.join(DIST, "search-index.json"), JSON.stringify(index, null, 2)));

  await mkdir(path.join(DIST, "assets"), { recursive: true });
  await cp(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true });

  // 能力 × 价格图：页面内联同一份 SVG，同时单独导出一份供文档/幻灯片使用
  const chartSvg = landscapeSvg(landscapeItems);
  const chartDir = path.join(DIST, "landscape");
  await mkdir(chartDir, { recursive: true });
  writes.push(writeFile(path.join(chartDir, "index.html"), renderLandscape(landscapeItems)));
  writes.push(writeFile(path.join(DIST, "assets", "landscape.svg"), chartSvg));
  // 关掉 GitHub Pages 的 Jekyll 处理：纯静态产物不需要，也能避免以 _ 开头的文件被吞掉
  writes.push(writeFile(path.join(DIST, ".nojekyll"), ""));
  await Promise.all(writes);

  const count = Object.values(itemsBySection).reduce((n, l) => n + l.length, 0);
  console.log(
    `✓ built ${count} items across ${site.sections.filter((s) => s.status === "live").length} sections in ${Date.now() - started}ms → dist/`,
  );
}

/* ------------------------------------------------------------------ */

let building = false;
let queued = false;

async function safeBuild() {
  if (building) {
    queued = true;
    return;
  }
  building = true;
  try {
    await build();
  } catch (err) {
    console.error("✗ build failed:", err.message);
  } finally {
    building = false;
    if (queued) {
      queued = false;
      safeBuild();
    }
  }
}

await safeBuild();

if (WATCH) {
  const { watch } = await import("node:fs");
  let timer;
  const trigger = () => {
    clearTimeout(timer);
    timer = setTimeout(safeBuild, 120);
  };
  for (const target of [path.join(ROOT, "data"), path.join(ROOT, "assets")]) {
    watch(target, { recursive: true }, trigger);
  }
  console.log("👀 watching data/ and assets/ ...");
}
