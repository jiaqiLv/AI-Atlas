#!/usr/bin/env node
/**
 * 发布到 GitHub Pages（分支模式，不依赖 GitHub Actions）。
 *
 *   node scripts/deploy.mjs
 *
 * 流程：构建 dist/ → 在 dist/ 里临时建一个 git 仓库 → 强推为 gh-pages 分支。
 * Pages 的 Source 设为「Deploy from a branch → gh-pages / (root)」即可。
 * main 分支保持干净，只有源码，没有生成产物。
 */
import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

const run = (cmd, args, cwd = ROOT) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit" });

const capture = (cmd, args, cwd = ROOT) =>
  execFileSync(cmd, args, { cwd, encoding: "utf8" }).trim();

run(process.execPath, [path.join(ROOT, "build.mjs")]);
await writeFile(path.join(DIST, ".nojekyll"), "");

const remote = capture("git", ["remote", "get-url", "origin"]);
if (!remote) throw new Error("未找到 origin remote");

const stamp = new Date().toISOString().slice(0, 19).replace("T", " ") + " UTC";

run("git", ["init", "-q", "-b", "gh-pages"], DIST);
run("git", ["add", "-A"], DIST);
run(
  "git",
  [
    "-c", "user.name=jiaqiLv",
    "-c", "user.email=79855606+jiaqiLv@users.noreply.github.com",
    "commit", "-qm", `deploy: ${stamp}`,
  ],
  DIST,
);
run("git", ["push", "-f", remote, "gh-pages"], DIST);

console.log(`\n✓ 已发布到 gh-pages（${stamp}）`);
console.log("  Pages 设置：Settings → Pages → Source = Deploy from a branch → gh-pages / (root)");
