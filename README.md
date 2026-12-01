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

每天的資料夾：

```
dayXX/
  solution.js        # 寫 part1 / part2
  solution.test.js   # 範例答案
  example.txt        # 題目範例（自動抓，不進 git）
  input.txt          # 你的 input（不進 git）
```
