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

function formatPrice(p) {
  if (!p) return "";
  const cur = p.currency || "USD";
  return `${money(p.input, cur)} / ${money(p.output, cur)}`;
}

function renderValue(field, item) {
  const v = item[field.key];
  if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length)) return "";
  switch (field.type) {
    case "price":
      return formatPrice(v);
    case "tags":
      return pills([].concat(v));
    case "bool":
      return v ? field.trueText || "是" : field.falseText || "否";
    default:
      return esc(v);
  }
}

const pills = (list) =>
  `<span class="pills">${list.map((t) => `<span class="pill">${esc(t)}</span>`).join("")}</span>`;

/* ------------------------------------------------------------------ */
/* 页面骨架                                                             */
/* ------------------------------------------------------------------ */

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🗺️</text></svg>`,
  );

function layout({ title, description, prefix, active, body }) {
  const nav = site.sections
    .map((s) => {
      const label = `<span class="nav-en">${esc(s.title)}</span><span class="nav-zh">${esc(s.titleZh)}</span>`;
      if (s.status !== "live")
        return `<span class="nav-item disabled" title="即将上线">${label}</span>`;
      const cls = s.slug === active ? "nav-item active" : "nav-item";
      return `<a class="${cls}" href="${prefix}${s.slug}/">${label}</a>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description || site.description)}">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="${prefix}assets/style.css">
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <a class="brand" href="${prefix || "./"}">${esc(site.name)}<span>${esc(site.nameZh)}</span></a>
    <nav class="nav">${nav}</nav>
  </div>
</header>
<main>
${body}
</main>
<footer class="footer">
  <div class="footer-inner">
    <p>${esc(site.name)} · ${esc(site.nameZh)} — ${esc(site.tagline)}</p>
    <p class="muted">更新于 ${esc(site.updated)} · <a href="${esc(site.repo)}" rel="noopener">GitHub</a></p>
  </div>
</footer>
</body>
</html>
`;
}

function card(section, item) {
  const meta = section.fields
    .filter((f) => f.card && !(section.groupBy && f.key === section.groupBy))
    .map((f) => {
      const html = renderValue(f, item);
      if (!html) return "";
      return `<div class="meta-item"><span class="meta-label">${esc(f.label)}</span><span class="meta-value">${html}</span></div>`;
    })
    .join("");

  return `<a class="card" href="./${item.slug}/">
  <h3 class="card-title">${esc(item.name)}</h3>
  ${item.summary ? `<p class="card-summary">${inline(item.summary)}</p>` : ""}
  <div class="card-meta">${meta}</div>
</a>`;
}

/* ------------------------------------------------------------------ */
/* 页面渲染                                                             */
/* ------------------------------------------------------------------ */

function renderHome(itemsBySection) {
  const cards = site.sections
    .map((s) => {
      const items = itemsBySection[s.slug] || [];
      const planned = s.status !== "live" || items.length === 0;
      if (planned) {
        return `<div class="card section-card planned">
  <div class="section-card-head"><h3>${esc(s.title)}</h3><span class="zh">${esc(s.titleZh)}</span></div>
  <p class="card-summary">${esc(s.blurb)}</p>
  <div class="card-foot"><span class="badge">即将上线</span></div>
</div>`;
      }
      return `<a class="card section-card" href="${s.slug}/">
  <div class="section-card-head"><h3>${esc(s.title)}</h3><span class="zh">${esc(s.titleZh)}</span></div>
  <p class="card-summary">${esc(s.blurb)}</p>
  <div class="card-foot"><span class="muted">${items.length} ${esc(s.itemNoun)}</span><span class="arrow">进入 →</span></div>
</a>`;
    })
    .join("\n");

  const body = `<section class="hero">
  <h1>${esc(site.name)}</h1>
  <p class="hero-zh">${esc(site.nameZh)}</p>
  <p class="hero-tagline">${esc(site.tagline)}</p>
  <p class="hero-sub">${esc(site.description)}</p>
</section>
<section class="grid grid-2">
${cards}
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
      ([name, list]) => `<section class="group">
  ${name ? `<h2 class="group-title">${esc(name)}<span class="count">${list.length}</span></h2>` : ""}
  <div class="grid">${list.map((item) => card(section, item)).join("\n")}</div>
</section>`,
    )
    .join("\n");

  const body = `<header class="page-head">
  <p class="crumb"><a href="../">${esc(site.name)}</a><span>/</span>${esc(section.titleZh)}</p>
  <h1>${esc(section.title)}</h1>
  <p class="page-zh">${esc(section.titleZh)}</p>
  <p class="lede">${esc(section.blurb)}</p>
  <p class="muted">共 ${items.length} ${esc(section.itemNoun)}</p>
</header>
${section.note ? `<p class="note">${esc(section.note)}</p>` : ""}
${groupsHtml}`;

  return layout({
    title: `${section.title} · ${section.titleZh} — ${site.name}`,
    description: section.blurb,
    prefix: "../",
    active: section.slug,
    body,
  });
}

function renderItem(section, item) {
  const specs = section.fields
    .filter((f) => f.type !== "tags")
    .map((f) => {
      const html = renderValue(f, item);
      if (!html) return "";
      return `<div class="spec-row"><dt>${esc(f.label)}</dt><dd>${html}</dd></div>`;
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
    .map((l) => `<a class="btn" href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a>`)
    .join("");

  const body = `<article class="item">
  <p class="crumb"><a href="../../">${esc(site.name)}</a><span>/</span><a href="../../${section.slug}/">${esc(section.titleZh)}</a></p>
  <h1>${esc(item.name)}</h1>
  ${item.summary ? `<p class="lede">${inline(item.summary)}</p>` : ""}
  ${tagFields ? `<div class="tag-row">${tagFields}</div>` : ""}
  ${specs ? `<dl class="spec">${specs}</dl>` : ""}
  ${item.body ? `<div class="prose">${md(item.body)}</div>` : ""}
  ${links ? `<div class="actions">${links}</div>` : ""}
  <p class="back"><a href="../../${section.slug}/">← 返回${esc(section.titleZh)}</a></p>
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
      writes.push(writeFile(path.join(itemDir, "index.html"), renderItem(section, item)));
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
