#!/usr/bin/env node
// 產生要部署到 GitHub Pages 的網站，輸出到 _site/
//
//   npm run build      產生 _site/
//   npm run preview    產生後在 http://localhost:8000 預覽
//
// 每篇 dayXX/notes.md 會產生一個獨立頁面 dayXX/index.html，
// 標題和描述直接寫在 HTML 裡，LinkedIn 和 X 的連結預覽才讀得到。
// GitHub Actions 每次 push 都會跑這個（.github/workflows/pages.yml）。

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://jaosn60810.github.io/advent-of-code-2026";
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, "_site");

const escapeAttr = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// 把一行 Markdown 變成純文字：[文字](網址) → 文字，去掉 `、*、_
const plain = (s) =>
  s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_]/g, "")
    .trim();

// 標題：第一個 "# "；描述：標題之後第一段一般文字（跳過 HTML、標題、清單、程式碼）
function extractMeta(md) {
  const lines = md.split("\n");
  const title = plain(lines.find((l) => l.startsWith("# "))?.slice(2) ?? "解題筆記");
  let description = "";
  let inCode = false;
  for (const line of lines) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode || !line.trim() || /^(#|<|>|-|\*|\d+\.|```)/.test(line.trim())) continue;
    description = plain(line);
    break;
  }
  if (description.length > 150) description = description.slice(0, 149) + "…";
  return { title, description };
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);

// 網站本身的檔案
for (const f of ["index.html", "post.html", "progress.json", ".nojekyll"]) {
  if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(OUT, f));
}
cpSync(join(ROOT, "assets"), join(OUT, "assets"), {
  recursive: true,
  filter: (src) => !src.endsWith("post-template.html"),
});

// 每一天：只放解答和筆記（input、example 不會出現在網站上）
const template = readFileSync(join(ROOT, "assets", "post-template.html"), "utf8");
const days = readdirSync(ROOT).filter((d) => /^day\d{2}$/.test(d)).sort();
for (const d of days) {
  const src = join(ROOT, d);
  const dst = join(OUT, d);
  mkdirSync(dst);
  if (existsSync(join(src, "solution.js"))) cpSync(join(src, "solution.js"), join(dst, "solution.js"));

  const notesFile = join(src, "notes.md");
  if (!existsSync(notesFile)) continue;
  cpSync(notesFile, join(dst, "notes.md"));

  const { title, description } = extractMeta(readFileSync(notesFile, "utf8"));
  const html = template
    .replaceAll("{{TITLE}}", escapeAttr(title))
    .replaceAll("{{DESCRIPTION}}", escapeAttr(description))
    .replaceAll("{{URL}}", `${SITE}/${d}/`)
    .replaceAll("{{DAY}}", d.slice(3));
  writeFileSync(join(dst, "index.html"), html);
  console.log(`${d}/  ${title}`);
}

console.log(`已產生 _site/（${days.length} 天）`);
