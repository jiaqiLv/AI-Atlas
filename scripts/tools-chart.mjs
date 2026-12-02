/**
 * 「编程 Agent 价格地图」生成器。
 *
 * 纯函数，输入 data/tools.mjs 的数组，输出一段独立 SVG。
 * 构建时内联到 /tools/ 页面顶部，同时导出 dist/assets/tools.svg。
 *
 * 编码：
 *   行 = 类别；横轴 = 个人版 / 团队起步月费（USD，对数），免费单列在左；
 *   圆环颜色 = 开源 / 源码可用 / 闭源；圆点大小 = 自主性 L3 → L5。
 */

const FONT =
  "-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue','PingFang SC','Noto Sans SC','Noto Sans CJK SC',sans-serif";

const C = {
  ink: "#1d1d1f",
  body: "#424245",
  muted: "#6e6e73",
  faint: "#86868b",
  hair: "#e8e8ed",
  grid: "#f2f2f5",
  blue: "#0071e3",
  green: "#0a7d4f",
  amber: "#a05a00",
  white: "#ffffff",
  band: "#fbfbfd",
};

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** 文本宽度估算：CJK 按 1em，拉丁按 0.56em。 */
function textWidth(str, size) {
  let w = 0;
  for (const ch of String(str)) {
    w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? size : size * 0.56;
  }
  return w;
}

const tone = (t) => (t.openSource ? C.green : t.sourceAvailable ? C.amber : C.blue);

const radius = (t) => (t.autonomyScore >= 5 ? 14.5 : t.autonomyScore >= 4 ? 12 : 9.5);

export function toolsSvg(items) {
  const W = 1240;
  const X0 = 88;
  const X1 = 1184;
  const BAND_X1 = 292;
  const FREE_COLS = [126, 198];
  const PAID_X0 = 330;
  const P_MIN = 8;
  const P_MAX = 50;
  const TOP = 176;

  const px = (v) =>
    PAID_X0 +
    ((Math.log10(v) - Math.log10(P_MIN)) / (Math.log10(P_MAX) - Math.log10(P_MIN))) *
      (X1 - PAID_X0);

  /* ---------------- 分组与排布 ---------------- */
  const groups = new Map();
  for (const t of items) {
    const key = t.category || "其他";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }

  const rows = [];
  let top = TOP;
  for (const [cat, list] of groups) {
    const free = list
      .filter((t) => !t.priceFrom)
      .sort((a, b) => a.autonomyScore - b.autonomyScore || a.name.localeCompare(b.name));
    const paid = list
      .filter((t) => t.priceFrom > 0)
      .sort((a, b) => a.priceFrom - b.priceFrom || a.name.localeCompare(b.name));

    // 同价位 / 近价位标签会撞车：最多分 4 条子行，按标签宽度做贪心避让
    const lanes = [];
    const paidPlaced = [];
    for (const t of paid) {
      const x = px(t.priceFrom);
      const w = textWidth(t.name, 10.5);
      let lane = lanes.findIndex((l) => x - l.lastX >= w / 2 + l.lastW / 2 + 12);
      if (lane === -1) {
        if (lanes.length < 4) lane = lanes.length;
        else lane = lanes.reduce((best, l, i) => (l.lastX < lanes[best].lastX ? i : best), 0);
      }
      if (!lanes[lane]) lanes[lane] = { lastX: -Infinity, lastW: 0 };
      lanes[lane].lastX = x;
      lanes[lane].lastW = w;
      paidPlaced.push({ t, x, lane, w });
    }

    const freeRows = Math.ceil(free.length / 2);
    const freeH = free.length ? 54 + (freeRows - 1) * 48 + 34 : 0;
    const laneCount = Math.max(lanes.length, 1);
    const laneH = paid.length ? 60 + (laneCount - 1) * 46 + 34 : 0;
    const height = Math.max(96, freeH, laneH);

    rows.push({ cat, list, free, freeRows, paidPlaced, laneCount, top, height });
    top += height;
  }
  const plotBottom = top;
  const H = plotBottom + 60;
  const FOOT = plotBottom + 36;

  /* ---------------- 绘制 ---------------- */
  const out = [];
  const push = (s) => out.push(s);

  /** 白色描边 + 深色填充：兼容不支持 paint-order 的渲染器。 */
  const label = (x, y, text, size, anchor = "middle") => {
    const common = `x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}"`;
    push(
      `<text ${common} fill="${C.white}" stroke="${C.white}" stroke-width="3" stroke-linejoin="round" aria-hidden="true">${esc(text)}</text>`,
    );
    push(`<text ${common} fill="${C.ink}">${esc(text)}</text>`);
  };

  push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="编程 Agent 类别与入门月费分布图">`,
  );
  push(`<rect width="${W}" height="${H}" fill="${C.white}"/>`);

  /* 标题 */
  push(
    `<text x="${X0}" y="56" font-size="30" font-weight="600" letter-spacing="-0.6" fill="${C.ink}">编程 Agent 价格地图</text>`,
  );
  push(
    `<text x="${X0}" y="88" font-size="13.5" fill="${C.muted}">按类别看入门成本：同一行是同一类工具，越靠右越贵；左侧是免费或自托管。</text>`,
  );
  push(
    `<text x="${X0}" y="112" font-size="11.5" fill="${C.faint}">圆环颜色区分开源程度，圆点越大自主性越高（L3 → L5）；价格为 2026-12 官方起步月费。</text>`,
  );

  /* 图例：开源程度 */
  let lx = 960;
  for (const [label, color] of [
    ["开源", C.green],
    ["源码可用", C.amber],
    ["闭源", C.blue],
  ]) {
    push(`<circle cx="${lx}" cy="52" r="5.5" fill="none" stroke="${color}" stroke-width="2"/>`);
    push(`<text x="${lx + 11}" y="56" font-size="12" fill="${C.body}">${label}</text>`);
    lx += 11 + textWidth(label, 12) + 22;
  }

  /* 横轴标题与刻度 */
  push(
    `<text x="${X1}" y="132" font-size="11.5" text-anchor="end" fill="${C.faint}">起步月费（USD / 月，对数刻度）</text>`,
  );
  const ticks = [8, 10, 15, 20, 30, 50];
  for (const t of ticks) {
    push(
      `<line x1="${px(t).toFixed(1)}" y1="158" x2="${px(t).toFixed(1)}" y2="${plotBottom}" stroke="${C.grid}" stroke-width="1"/>`,
    );
    push(
      `<text x="${px(t).toFixed(1)}" y="150" font-size="11" text-anchor="middle" fill="${C.faint}">${t}</text>`,
    );
  }
  push(`<line x1="${X0}" y1="158" x2="${X1}" y2="158" stroke="#d2d2d7" stroke-width="1"/>`);

  /* 免费列 */
  push(
    `<line x1="${BAND_X1}" y1="158" x2="${BAND_X1}" y2="${plotBottom}" stroke="${C.hair}" stroke-width="1"/>`,
  );
  push(
    `<text x="${(X0 + BAND_X1) / 2}" y="150" font-size="11" text-anchor="middle" fill="${C.faint}">免费 / 自托管</text>`,
  );

  /* 行标题与分隔线 */
  for (const row of rows) {
    push(
      `<line x1="${X0}" y1="${row.top}" x2="${X1}" y2="${row.top}" stroke="${C.hair}" stroke-width="1"/>`,
    );
    push(
      `<text x="${X0}" y="${row.top + 24}" font-size="13" font-weight="600" fill="${C.ink}">${esc(row.cat)}</text>`,
    );
    const freeNote = row.free.length ? ` · ${row.free.length} 个免费` : "";
    push(
      `<text x="${X0 + textWidth(row.cat, 13) + 10}" y="${row.top + 24}" font-size="11.5" fill="${C.faint}">${row.list.length} 个${freeNote}</text>`,
    );
  }

  /* 免费工具：两列网格，标签在圆点下方 */
  for (const row of rows) {
    row.free.forEach((t, i) => {
      const cx = FREE_COLS[i % 2];
      const cy = row.top + 54 + Math.floor(i / 2) * 48;
      const r = radius(t);
      const color = tone(t);
      push(`<g class="pt"><title>${esc(t.name)} · ${esc(t.autonomy)} · ${esc(t.pricing)}</title>`);
      push(
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" fill-opacity="0.08" stroke="${color}" stroke-width="2"/>`,
      );
      label(cx, cy + r + 12, t.name, 10);
      push(`</g>`);
    });
  }

  /* 付费工具：按起步价落点 */
  for (const row of rows) {
    for (const p of row.paidPlaced) {
      const { t, x, lane } = p;
      const cy = row.top + 60 + lane * 46;
      const r = radius(t);
      const color = tone(t);
      push(`<g class="pt"><title>${esc(t.name)} · ${esc(t.autonomy)} · ${esc(t.pricing)}</title>`);
      push(
        `<circle cx="${x.toFixed(1)}" cy="${cy}" r="${r}" fill="${color}" fill-opacity="0.08" stroke="${color}" stroke-width="2"/>`,
      );
      label(x.toFixed(1), cy + r + 12, t.name, 10.5);
      push(`</g>`);
    }
  }

  /* 脚注 */
  push(
    `<text x="${X0}" y="${FOOT}" font-size="10.5" fill="${C.faint}">价格为 2026-12 官方个人版或团队起步月费（USD/月）；免费指工具本身不收费，模型用量通常另计。</text>`,
  );

  push(`</svg>`);
  return out.join("\n");
}
