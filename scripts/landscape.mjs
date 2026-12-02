/**
 * 「能力 × 价格」图生成器。
 *
 * 纯函数，输入 data/landscape.mjs 的数组，输出一段独立 SVG。
 * 构建时内联到 /models/ 页面顶部，同时导出 dist/assets/landscape.svg。
 */
import vendors from "../data/vendors.mjs";
import { USD_PER_CNY } from "../data/landscape.mjs";

const FONT =
  "-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue','PingFang SC','Noto Sans SC',sans-serif";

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
};

const WEIGHT_COLOR = { 闭源: C.blue, 开源: C.green, 部分开放: C.amber };

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** 文本宽度估算：CJK 按 1em，拉丁按 0.55em。 */
function textWidth(str, size) {
  let w = 0;
  for (const ch of String(str)) {
    w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? size : size * 0.56;
  }
  return w;
}

const usdPrice = (p) => (p.cur === "CNY" ? p.out / USD_PER_CNY : p.out);

const fmtPrice = (v) => {
  if (v >= 10) return `$${Math.round(v)}`;
  if (v >= 1) return `$${v.toFixed(1).replace(/\.0$/, "")}`;
  return `$${v.toFixed(2).replace(/0$/, "")}`;
};

function icon(vendor, cx, cy, size, color) {
  const v = vendors[vendor];
  if (!v) return "";
  const [vx, vy, vw, vh] = v.vb;
  const s = size / Math.max(vw, vh);
  const tx = cx - s * (vx + vw / 2);
  const ty = cy - s * (vy + vh / 2);
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})" fill="${color}">${v.svg}</g>`;
}

function radius(ctx) {
  if (/512K|500K|256K/.test(ctx)) return 14.5;
  return 16.5;
}

export function landscapeSvg(items) {
  const W = 1240;
  const H = 1010;
  const X0 = 88;
  const X1 = 1184;
  const PY0 = 150;
  const PY1 = 600;
  const P_MIN = 0.4;
  const P_MAX = 60;
  const A_MIN = 30;
  const A_MAX = 70;

  const lx = (v) =>
    X0 +
    ((Math.log10(v) - Math.log10(P_MIN)) / (Math.log10(P_MAX) - Math.log10(P_MIN))) *
      (X1 - X0);
  const ay = (v) => PY1 - ((v - A_MIN) / (A_MAX - A_MIN)) * (PY1 - PY0);

  const out = [];
  const push = (s) => out.push(s);

  push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" role="img" aria-label="大模型能力与价格分布图">`);
  push(`<rect width="${W}" height="${H}" fill="${C.white}"/>`);

  /* ---------------- 标题 ---------------- */
  push(`<text x="${X0}" y="62" font-size="30" font-weight="600" letter-spacing="-0.6" fill="${C.ink}">能力 × 价格</text>`);
  push(`<text x="${X0}" y="92" font-size="13.5" fill="${C.muted}">横轴越靠左越便宜，纵轴越高越强；圆点内是厂商图标，圆环颜色表示权重。</text>`);
  push(`<text x="${X0}" y="118" font-size="11.5" fill="${C.faint}">圆点大小 = 上下文长度，1M 及以上更大；价格已统一折算为美元。</text>`);

  /* 图例：前沿线 + 权重 */
  push(`<line x1="716" y1="66" x2="742" y2="66" stroke="${C.faint}" stroke-width="1.4" stroke-dasharray="4 4"/>`);
  push(`<text x="750" y="70" font-size="12" fill="${C.body}">性价比前沿</text>`);
  let lx0 = 838;
  for (const key of ["闭源", "开源", "部分开放"]) {
    push(`<circle cx="${lx0}" cy="66" r="5.5" fill="none" stroke="${WEIGHT_COLOR[key]}" stroke-width="2"/>`);
    push(`<text x="${lx0 + 11}" y="70" font-size="12" fill="${C.body}">${key}</text>`);
    lx0 += 11 + textWidth(key, 12) + 24;
  }

  /* ---------------- 坐标网格 ---------------- */
  const priceTicks = [0.5, 1, 2, 5, 10, 20, 50];
  for (const t of priceTicks) {
    push(`<line x1="${lx(t).toFixed(1)}" y1="${PY0}" x2="${lx(t).toFixed(1)}" y2="836" stroke="${C.grid}" stroke-width="1"/>`);
    push(`<text x="${lx(t).toFixed(1)}" y="622" font-size="11" text-anchor="middle" fill="${C.faint}">${t < 1 ? t.toFixed(1) : t}</text>`);
  }
  for (let a = 30; a <= 70; a += 10) {
    push(`<line x1="${X0}" y1="${ay(a)}" x2="${X1}" y2="${ay(a)}" stroke="${C.grid}" stroke-width="1"/>`);
    push(`<text x="${X0 - 12}" y="${ay(a) + 4}" font-size="11" text-anchor="end" fill="${C.faint}">${a}</text>`);
  }
  push(`<line x1="${X0}" y1="${PY1}" x2="${X1}" y2="${PY1}" stroke="#d2d2d7" stroke-width="1"/>`);
  push(`<line x1="${X0}" y1="${PY0}" x2="${X0}" y2="${PY1}" stroke="#d2d2d7" stroke-width="1"/>`);

  push(`<text x="34" y="${(PY0 + PY1) / 2}" font-size="11.5" fill="${C.faint}" text-anchor="middle" transform="rotate(-90 34 ${(PY0 + PY1) / 2})">AA 智能分</text>`);
  push(`<text x="${(X0 + X1) / 2}" y="654" font-size="11.5" fill="${C.faint}" text-anchor="middle">输出价（USD / 百万 token，对数刻度）</text>`);

  /* ---------------- 散点 ---------------- */
  const scored = items
    .filter((i) => i.aa != null && i.price)
    .map((i) => ({
      ...i,
      usd: usdPrice(i.price),
      r: radius(i.ctx),
      cx: lx(usdPrice(i.price)),
      cy: ay(i.aa),
    }))
    .sort((a, b) => a.cx - b.cx || b.cy - a.cy);

  // 同价位点做轻微横向避让，最多 16px
  const startX = scored.map((p) => p.cx);
  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < scored.length; i++) {
      for (let j = i + 1; j < scored.length; j++) {
        const a = scored[i];
        const b = scored[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const min = a.r + b.r + 3;
        const d = Math.hypot(dx, dy);
        if (d < min) {
          const pushOut = (min - d) / 2 + 0.4;
          const dir = dx === 0 ? (i % 2 ? 1 : -1) : Math.sign(dx);
          const aWant = a.cx - dir * pushOut;
          const bWant = b.cx + dir * pushOut;
          a.cx = Math.max(startX[i] - 16, Math.min(startX[i] + 16, aWant));
          b.cx = Math.max(startX[j] - 16, Math.min(startX[j] + 16, bWant));
          moved = true;
        }
      }
    }
    if (!moved) break;
  }

  // 性价比前沿
  const byScore = [...scored].sort((a, b) => b.aa - a.aa || a.usd - b.usd);
  let best = Infinity;
  const frontier = [];
  for (const p of byScore) {
    if (p.usd < best - 1e-9) {
      frontier.push(p);
      best = p.usd;
    }
  }
  frontier.sort((a, b) => a.usd - b.usd);
  if (frontier.length > 1) {
    push(
      `<polyline points="${frontier.map((p) => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(" ")}" fill="none" stroke="${C.faint}" stroke-width="1.3" stroke-dasharray="4 5" stroke-linejoin="round"/>`,
    );
  }

  // 标签避让：先把所有圆点当作障碍，再按候选位置挑重叠面积最小的
  const placed = scored.map((p) => ({
    x: p.cx - p.r - 1,
    y: p.cy - p.r - 1,
    w: p.r * 2 + 2,
    h: p.r * 2 + 2,
  }));
  const overlapArea = (a, b) => {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
  };

  for (const p of scored) {
    const tw = textWidth(p.name, 11);
    const th = 13;
    const clampX = (x) => Math.max(X0, Math.min(X1 - tw, x));
    const cands = [
      { x: clampX(p.cx - tw / 2), y: p.cy + p.r + 6 },
      { x: clampX(p.cx - tw / 2), y: p.cy - p.r - 6 - th },
      { x: clampX(p.cx + p.r + 6), y: p.cy - th / 2 },
      { x: clampX(p.cx - p.r - 6 - tw), y: p.cy - th / 2 },
      { x: clampX(p.cx - tw / 2), y: p.cy + p.r + 21 },
      { x: clampX(p.cx - tw / 2), y: p.cy - p.r - 21 - th },
    ];
    let spot = cands[0];
    let bestPenalty = Infinity;
    for (const c of cands) {
      const box = { ...c, w: tw, h: th };
      const penalty = placed.reduce((sum, q) => sum + overlapArea(q, box), 0);
      if (penalty < bestPenalty - 0.5) {
        bestPenalty = penalty;
        spot = c;
      }
    }
    placed.push({ ...spot, w: tw, h: th });
    p.label = spot;
  }

  for (const p of scored) {
    const color = WEIGHT_COLOR[p.weights] || C.faint;
    push(`<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${p.r}" fill="${C.white}" stroke="${color}" stroke-width="2"/>`);
    push(icon(p.vendor, p.cx, p.cy, p.r * 1.05, C.ink));
    push(
      `<text x="${p.label.x.toFixed(1)}" y="${(p.label.y + 10.5).toFixed(1)}" font-size="11" fill="${C.ink}" stroke="${C.white}" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${esc(p.name)}</text>`,
    );
    push(`<title>${esc(p.name)} · AA ${p.aa} · ${fmtPrice(p.usd)} / 百万 token 输出</title>`);
  }

  /* ---------------- 全量价格带 ---------------- */
  const priced = items
    .filter((i) => i.price)
    .map((i) => ({ ...i, usd: usdPrice(i.price), cx: lx(usdPrice(i.price)) }))
    .sort((a, b) => a.cx - b.cx);

  push(`<text x="${X0}" y="706" font-size="13" font-weight="600" fill="${C.ink}">全量价格分布</text>`);
  push(`<text x="${X0 + 108}" y="706" font-size="11.5" fill="${C.faint}">${priced.length} 个有公开报价的模型；同一横轴，按输出价排布</text>`);

  const lanes = [742, 770, 798];
  const lastX = lanes.map(() => -Infinity);
  for (const p of priced) {
    let lane = lanes.findIndex((_, i) => p.cx - lastX[i] >= 27);
    if (lane === -1) lane = lastX.indexOf(Math.min(...lastX));
    lastX[lane] = p.cx;
    const cy = lanes[lane];
    const color = WEIGHT_COLOR[p.weights] || C.faint;
    push(`<circle cx="${p.cx.toFixed(1)}" cy="${cy}" r="11.5" fill="${C.white}" stroke="${color}" stroke-width="1.6"/>`);
    push(icon(p.vendor, p.cx, cy, 11, C.ink));
    push(`<title>${esc(p.name)} · ${fmtPrice(p.usd)} / 百万 token 输出</title>`);
  }
  push(`<line x1="${X0}" y1="828" x2="${X1}" y2="828" stroke="#d2d2d7" stroke-width="1"/>`);
  for (const t of priceTicks) {
    push(`<text x="${lx(t).toFixed(1)}" y="846" font-size="11" text-anchor="middle" fill="${C.faint}">${t < 1 ? t.toFixed(1) : t}</text>`);
  }

  /* ---------------- 厂商图例 ---------------- */
  push(`<text x="${X0}" y="886" font-size="13" font-weight="600" fill="${C.ink}">厂商</text>`);
  push(`<text x="${X0 + 44}" y="886" font-size="11.5" fill="${C.faint}">图标来源 Simple Icons / theSVG / Iconify Logos</text>`);

  const vendorNames = Object.keys(vendors);
  const cols = 10;
  const cellW = (X1 - X0) / cols;
  vendorNames.forEach((name, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = X0 + col * cellW;
    const y = 918 + row * 32;
    push(icon(name, x + 9, y - 4, 15, C.ink));
    push(`<text x="${x + 24}" y="${y}" font-size="11.5" fill="${C.body}">${esc(vendors[name].short)}</text>`);
  });

  /* ---------------- 脚注 ---------------- */
  push(`<text x="${X0}" y="986" font-size="10.5" fill="${C.faint}">价格取官方标准按量价（每百万 token 输出），人民币按 1 USD = ${USD_PER_CNY} CNY 折算；未计 batch、缓存与限时折扣。</text>`);
  push(`<text x="${X0}" y="1002" font-size="10.5" fill="${C.faint}">AA 分来自 Artificial Analysis Intelligence Index v5.0.2，核对于 2026-12-02；同价位点有轻微横向避让，便于阅读。</text>`);

  push(`</svg>`);
  return out.join("\n");
}
