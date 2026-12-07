// 半自動發文：產生文案、檢查連結是否已上線、打開發文頁面，最後由你自己按「發佈」
//
//   npm run share 1              X 和 LinkedIn 都開
//   npm run share 1 -- --x       只開 X
//   npm run share 1 -- --linkedin  只開 LinkedIn
//   npm run share 1 -- --dry     只印出文案，不開瀏覽器
//
// 文案來源：dayXX/share-x.txt、dayXX/share-linkedin.txt。
// 沒有這兩個檔案時，會用 progress.json 的題目名稱、星星和 note 自動產生。

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const SITE = "https://jaosn60810.github.io/advent-of-code-2026";
const pad = (d) => String(d).padStart(2, "0");

// X 的字數規則：中文等全形字算 2，網址一律算 23，上限 280
function xLength(text) {
  const withoutUrls = text.replace(/https?:\/\/\S+/g, "");
  const urls = (text.match(/https?:\/\/\S+/g) ?? []).length;
  let n = urls * 23;
  for (const ch of withoutUrls) {
    const cp = ch.codePointAt(0);
    const light =
      cp <= 0x10ff ||
      (cp >= 0x2000 && cp <= 0x200d) ||
      (cp >= 0x2010 && cp <= 0x201f) ||
      (cp >= 0x2032 && cp <= 0x2037);
    n += light ? 1 : 2;
  }
  return n;
}

function defaultTexts(day, info, link) {
  const stars = "★".repeat(info.stars ?? 0);
  const head = `#AdventOfCode 2026 Day ${day}：${info.title} ${stars}`;
  const note = info.note ? `\n\n${info.note}` : "";
  return {
    x: `${head}${note}\n\n${link}`,
    linkedin: `${head}${note}\n\n${info.notes ? "完整的解題筆記" : "解題進度和程式碼"}：${link}\n\n#AdventOfCode #JavaScript #NodeJS`,
  };
}

// 連結要先上線，不然貼出去別人點了是 404
async function checkLive(url) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

// 只看會影響這一天網頁的變更：已追蹤的檔案，加上這一天的資料夾
// （還沒做的 day06/ 之類沒 commit 的資料夾不算）
function hasUnpushedChanges(root, dir) {
  const run = (args) => spawnSync("git", args, { cwd: root, encoding: "utf8" }).stdout?.trim() ?? "";
  const dirty = run(["status", "--porcelain", "--untracked-files=no"]) || run(["status", "--porcelain", "--", dir]);
  const ahead = run(["rev-list", "--count", "@{u}..HEAD"]);
  return Boolean(dirty) || Number(ahead) > 0;
}

// 用 Windows 的預設瀏覽器打開網址（WSL）
// 不用 explorer.exe：網址帶 ? 和參數時常常打不開，而且它不管成功失敗都回傳 1
function openUrl(url) {
  const r = spawnSync("rundll32.exe", ["url.dll,FileProtocolHandler", url]);
  return r.status === 0;
}

// 複製到 Windows 剪貼簿：clip.exe 要 UTF-16LE，中文和 emoji 才不會變亂碼
function copyToClipboard(text) {
  const r = spawnSync("clip.exe", { input: Buffer.from(text.replace(/\n/g, "\r\n"), "utf16le") });
  return r.status === 0;
}

export async function cmdShare(root, day, flags) {
  const dir = join(root, `day${pad(day)}`);
  const progressFile = join(root, "progress.json");
  const progress = existsSync(progressFile) ? JSON.parse(readFileSync(progressFile, "utf8")) : {};
  const info = progress[day];
  if (!info) {
    console.error(`progress.json 裡沒有 Day ${day}，先跑 npm run sync`);
    process.exit(1);
  }

  const link = info.notes ? `${SITE}/day${pad(day)}/` : `${SITE}/`;
  const defaults = defaultTexts(day, info, link);
  const read = (name, fallback) => {
    const f = join(dir, name);
    return existsSync(f) ? readFileSync(f, "utf8").trim() : fallback;
  };
  const xText = read("share-x.txt", defaults.x);
  const linkedinText = read("share-linkedin.txt", defaults.linkedin);

  const onlyX = flags.includes("--x");
  const onlyLinkedin = flags.includes("--linkedin");
  const wantX = !onlyLinkedin;
  const wantLinkedin = !onlyX;
  const dry = flags.includes("--dry");

  if (wantX) {
    const len = xLength(xText);
    console.log(`──── X（${len} / 280）────\n${xText}\n`);
    if (len > 280) {
      console.error("X 文案超過 280，請改短 share-x.txt");
      process.exit(1);
    }
  }
  if (wantLinkedin) console.log(`──── LinkedIn（${linkedinText.length} 字）────\n${linkedinText}\n`);

  if (dry) return;

  // 發文前的檢查
  if (hasUnpushedChanges(root, dir)) {
    console.error("⚠️  還有沒 commit 或沒 push 的變更。網頁上的內容可能還是舊的，請先 commit 並 push。");
    process.exit(1);
  }
  if (!(await checkLive(link))) {
    console.error(`⚠️  ${link} 目前打不開，可能 GitHub Pages 還在建置，等一下再試。`);
    process.exit(1);
  }
  if (info.notes && !(await checkLive(`${SITE}/day${pad(day)}/notes.md`))) {
    console.error("⚠️  網站上還沒有這天的筆記，可能 GitHub Pages 還在建置，等一下再試。");
    process.exit(1);
  }

  if (wantX) {
    // X 可以直接把文字帶進發文框
    const url = `https://x.com/intent/post?text=${encodeURIComponent(xText)}`;
    const opened = openUrl(url);
    console.log(opened ? "✅ 已打開 X 發文頁，文字已經填好，確認後按「發佈」" : "⚠️  沒辦法自動打開瀏覽器");
    console.log(`   沒看到的話，Ctrl+點這個連結：\n   ${url}\n`);
  }
  if (wantLinkedin) {
    // LinkedIn 的網址帶不了這麼長的中文，改成複製到剪貼簿，再打開發文框
    const url = "https://www.linkedin.com/feed/?shareActive=true";
    if (copyToClipboard(linkedinText)) {
      const opened = openUrl(url);
      console.log(
        opened
          ? "✅ LinkedIn 文案已複製到剪貼簿，已打開發文框，按 Ctrl+V 貼上，確認後按「發佈」"
          : "⚠️  沒辦法自動打開瀏覽器；LinkedIn 文案已複製到剪貼簿",
      );
    } else {
      console.log("⚠️  複製到剪貼簿失敗，請自己複製上面的 LinkedIn 文案");
    }
    console.log(`   沒看到的話，Ctrl+點這個連結：\n   ${url}\n`);
  }
  if (wantX && wantLinkedin) {
    console.log("\n提醒：剪貼簿裡是 LinkedIn 的文案；X 的文字已經在發文框裡，不用貼。");
  }
}
