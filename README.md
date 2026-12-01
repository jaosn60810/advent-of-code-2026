# Advent of Code 2026

🌐 進度網頁：https://jaosn60810.github.io/advent-of-code-2026/

https://adventofcode.com/2026

純 Node.js（>= 22），不用裝任何套件。

## 設定（一次就好）

1. 登入 adventofcode.com，打開 DevTools → Application → Cookies，複製 `session` 的值
2. 建立 `.env`：
   ```
   AOC_SESSION=貼上你的session
   ```
   （沒設也可以，就自己把 input 貼到 `dayXX/input.txt`）

## 每天的流程

```bash
npm run new 1          # 建立 day01/，下載 input 和題目範例
# 把題目裡的範例答案填進 day01/solution.test.js
npm test 1             # 用範例驗證（npm test 不給數字就跑全部）
npm run day 1 -- -e    # 用 example.txt 跑
npm run day 1          # 用真正的 input 跑，拿答案去交
```

交對之後，跑 `npm run sync`，它會用你的 cookie 讀每天的星星數和題目名稱，寫進 `progress.json`。
想在網頁上顯示解法說明的話，在 `progress.json` 那天加上 `note`（sync 不會覆蓋它）：

```json
"1": { "title": "Dusty Shed", "stars": 2, "note": "一句話說明解法" }
```

commit 並 push 後網頁就會更新。

## 寫解題筆記和發文

1. 把筆記寫在 `dayXX/notes.md`（第一行 `# 標題` 和第一段文字會變成連結預覽的標題和描述），在 `progress.json` 那天加上 `"notes": true`。push 後會產生獨立頁面 `https://jaosn60810.github.io/advent-of-code-2026/dayXX/`，進度網頁也會出現連結
2. 發文文案寫在 `dayXX/share-x.txt` 和 `dayXX/share-linkedin.txt`（沒寫的話會用題目名稱和 note 自動產生）
3. commit 並 push，然後：

```bash
npm run share 1 -- --dry       # 先看文案，不開瀏覽器
npm run share 1                # 打開 X（文字已填好）和 LinkedIn（文案已複製，Ctrl+V 貼上）
npm run share 1 -- --x         # 只發 X
npm run share 1 -- --linkedin  # 只發 LinkedIn
```

發文前會先檢查變更都已經 push、連結打得開，最後由你自己按「發佈」。

## 網站怎麼部署

每次 push 到 main，GitHub Actions（`.github/workflows/pages.yml`）會跑 `build.js`，產生 `_site/` 並部署到 GitHub Pages。
網站上只有解答和筆記，input 和範例不會被放上去。想先在本機看：`npm run preview`，打開 http://localhost:8000

每天的資料夾：

```
dayXX/
  solution.js        # 寫 part1 / part2
  solution.test.js   # 範例答案
  example.txt        # 題目範例（自動抓，不進 git）
  input.txt          # 你的 input（不進 git）
```
