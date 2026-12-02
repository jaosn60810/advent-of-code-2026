# Day 2：解出來了，才發現自己沒看懂題目

<p class="meta">Advent of Code 2026 · Day 2 · JavaScript</p>

今天用雙指標解出了 Part 1，答案也交對了。但回頭解釋給自己聽的時候，才發現我對題目的理解有好幾個地方是錯的。

## 題目大意

路上有一排顏色路標，`roygbv`（紅橙黃綠藍紫）一直重複。輸入是一串顏色指令，機器人每讀一個指令，就往前走到下一個該顏色的路標。問總共走了幾步。

## Part 1：雙指標

我的想法是用兩個指標：

- **program 指標**：指向現在要執行哪個指令
- **instruction 指標**：指向機器人在路上的位置，一直加一，直到碰到目標顏色

```js
const COLORS = "roygbv";

let pos = 0;
let distance = 0;

for (let i = 0; i < program.length; i++) {
  const target = program[i];
  do {
    pos++;
    distance++;
  } while (COLORS[pos % COLORS.length] !== target);
}
```

範例全部通過，答案也交對了。

## 但我其實沒看懂題目

交對之後回頭看程式，問了自己幾個問題，才發現理解有誤。

**誤會 1：以為只要走完六個路標**

我一開始以為路就只有 `roygbv` 六格。其實路是**無限長**的，`roygbv` 一直重複。範例 `vvvvvv` 的答案是 35，如果路只有六格，根本不可能走這麼遠。

6 是顏色的種類，不是路的長度。程式裡只存一組 `roygbv`，是因為每組都一樣，用 `pos % 6` 對回去就好。這也是為什麼要「循環」。

**誤會 2：搞不清楚輸入是什麼**

路標是題目給的，每個人都一樣；輸入是**機器人的程式**，每個人不一樣。我的輸入有 1041 個指令，機器人照著走，最後經過了好幾百組 `roygbv`。

**誤會 3：顏色順序記錯**

我一度把順序記成 `vogyrb`。正確是 `roygbv`，就是彩虹的「紅橙黃綠藍紫」。順序錯了，每一步的距離都會算錯。

**細節：站在紅色又收到 r**

題目說機器人一定要走到「下一個」該顏色的路標，所以要走 6 步，不是 0 步。這就是為什麼要用 `do...while`：先走一步再檢查。用 `while` 的話，站在紅色時一步都不會走。

## 其實不用雙指標

想通之後發現：顏色順序固定，從某個顏色走到另一個顏色的步數也固定，可以直接用公式算：

```js
let pos = 0;
let distance = 0;
for (const color of program) {
  const target = COLORS.indexOf(color);
  distance += ((target - pos + 5) % 6) + 1;
  pos = target;
}
```

同顏色剛好算出 6，不用另外處理。

不過雙指標比較直觀，也比較不容易寫錯。先用模擬寫對，再找規律簡化，我覺得是不錯的順序。

## Part 2：每一步都挑最遠的

Part 2 可以把指令重新排列，每一步都要挑能讓機器人走最遠的顏色。

既然順序可以自己排，就只需要知道每個顏色還剩幾個（跟 Day 1 一樣用物件計數）。站在某個顏色上時，往**回**數第 `back` 個顏色要走 `6 - back` 步，所以從 `back = 0`（同顏色，6 步）開始試，第一個還有剩的就是最遠的。

```js
for (let step = 0; step < program.length; step++) {
  for (let back = 0; back < COLORS.length; back++) {
    const next = (pos - back + COLORS.length) % COLORS.length;
    const color = COLORS[next];
    if (count[color] > 0) {
      count[color]--;
      distance += COLORS.length - back;
      pos = next;
      break;
    }
  }
}
```

這段一開始我看不懂，是一步一步用範例 `rybryb` 追過一次才懂。`(pos - back + 6) % 6` 要先加 6，是因為往回數可能變成負數，而 JavaScript 的 `-1 % 6` 是 `-1`，不是 `5`。

## 今天學到的

- 答案對了，不代表真的看懂題目。試著把程式解釋給自己聽，很容易找到沒想清楚的地方
- `%` 可以把無限重複的東西，變成只存一份
- `do...while` 和 `while` 的差別：先做再檢查，還是先檢查再做
- 負數取餘數在 JavaScript 裡會是負的，要先加回正數

這次一樣是用 Claude Code 當 pair programmer：Part 1 的雙指標是我想的，它幫忙實作；Part 2 的程式和那些「為什麼」，是我一路追問它解釋才弄懂的。
