#!/usr/bin/env node
// Advent of Code 2026 小幫手
//
//   npm run new 1          建立 day01 並下載 input
//   npm run day 1          用 input.txt 跑 day01
//   npm run day 1 -- -e    用 example.txt 跑 day01
//   npm test 1             跑 day01 的測試（不給數字就跑全部）

import { existsSync, readFileSync, writeFileSync, cpSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const YEAR = 2026;
const ROOT = dirname(fileURLToPath(import.meta.url));
const pad = (d) => String(d).padStart(2, "0");
const dayDir = (d) => join(ROOT, `day${pad(d)}`);

function loadSession() {
  if (process.env.AOC_SESSION) return process.env.AOC_SESSION.trim();
  const env = join(ROOT, ".env");
  if (!existsSync(env)) return null;
  for (const line of readFileSync(env, "utf8").split("\n")) {
    const [key, ...rest] = line.split("=");
    if (key.trim() === "AOC_SESSION") return rest.join("=").trim().replace(/^["']|["']$/g, "");
  }
  return null;
}

async function fetchInput(day) {
  const target = join(dayDir(day), "input.txt");
  if (existsSync(target) && statSync(target).size > 0) {
    console.log(`已有 day${pad(day)}/input.txt，略過下載`);
    return;
  }
  const session = loadSession();
  if (!session) {
    console.log("找不到 AOC_SESSION（放在 .env 或環境變數），請自己把 input 貼到 input.txt");
    writeFileSync(target, "");
    return;
  }
  const res = await fetch(`https://adventofcode.com/${YEAR}/day/${day}/input`, {
    headers: {
      Cookie: `session=${session}`,
      // AoC 要求自動化工具帶 User-Agent
      "User-Agent": "advent-of-code-2026 personal helper (node fetch)",
    },
  });
  if (!res.ok) {
    console.log(`下載失敗：HTTP ${res.status}（題目還沒解鎖或 session 過期？）`);
    writeFileSync(target, "");
    return;
  }
  writeFileSync(target, await res.text());
  console.log(`已下載 day${pad(day)}/input.txt`);
}

const decode = (s) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

// 題目頁第一個 <pre><code> 通常就是範例（少數題目例外，抓錯就自己改）
async function fetchExample(day) {
  const target = join(dayDir(day), "example.txt");
  if (existsSync(target) && statSync(target).size > 0) {
    console.log(`已有 day${pad(day)}/example.txt，略過`);
    return;
  }
  const session = loadSession();
  const res = await fetch(`https://adventofcode.com/${YEAR}/day/${day}`, {
    headers: {
      ...(session && { Cookie: `session=${session}` }),
      "User-Agent": "advent-of-code-2026 personal helper (node fetch)",
    },
  });
  const match = res.ok && (await res.text()).match(/<pre><code>([\s\S]*?)<\/code><\/pre>/);
  if (!match) {
    console.log("抓不到範例，請自己貼到 example.txt");
    return;
  }
  const example = decode(match[1]);
  writeFileSync(target, example);
  console.log(`已抓範例 day${pad(day)}/example.txt（${example.trimEnd().split("\n").length} 行）`);
}

async function cmdNew(day) {
  const d = dayDir(day);
  if (existsSync(d)) console.log(`day${pad(day)} 已存在`);
  else {
    cpSync(join(ROOT, "template"), d, { recursive: true });
    console.log(`已建立 day${pad(day)}/`);
  }
  await fetchInput(day);
  await fetchExample(day);
  console.log(`題目：https://adventofcode.com/${YEAR}/day/${day}`);
}

async function cmdRun(day, example) {
  const file = join(dayDir(day), example ? "example.txt" : "input.txt");
  const data = existsSync(file) ? readFileSync(file, "utf8").trimEnd() : "";
  if (!data) {
    console.error(`day${pad(day)}/${example ? "example" : "input"}.txt 是空的`);
    process.exit(1);
  }
  const solution = await import(pathToFileURL(join(dayDir(day), "solution.js")));
  for (const name of ["part1", "part2"]) {
    const start = performance.now();
    const answer = solution[name](data);
    console.log(`${name}: ${answer}  (${(performance.now() - start).toFixed(1)} ms)`);
  }
}

function cmdTest(day) {
  const pattern = day ? `day${pad(day)}/*.test.js` : "day*/*.test.js";
  const r = spawnSync(process.execPath, ["--test", pattern], { cwd: ROOT, stdio: "inherit" });
  process.exit(r.status ?? 1);
}

const [cmd, dayArg, ...flags] = process.argv.slice(2);
const day = dayArg ? Number(dayArg) : undefined;
const usage = "用法：node aoc.js <new|run|test> <day> [-e]";

if (cmd === "test") cmdTest(day);
else if (!day || Number.isNaN(day)) {
  console.error(usage);
  process.exit(1);
} else if (cmd === "new") await cmdNew(day);
else if (cmd === "run") await cmdRun(day, flags.includes("-e") || flags.includes("--example"));
else {
  console.error(usage);
  process.exit(1);
}
