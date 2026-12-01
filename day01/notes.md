# Day 1：我以為是 Two Sum，結果不是

<p class="meta">Advent of Code 2026 · Day 1 · JavaScript</p>

今年開始用 JavaScript 玩 [Advent of Code](https://adventofcode.com/2026)（每天一題程式謎題，到 12/12）。Day 1 題目很短，但我踩了好幾個坑，記錄一下。

## 題目大意

給一串 ID。Part 1 找出現最多的三個 ID 相乘，Part 2 找出現最少的三個相乘。

## 坑 1：看到「相乘」就以為是 Two Sum

我的第一反應是「這是 Two Sum 吧？」，但這題要的其實是統計次數，跟 Two Sum 完全不同。

還好我的另一個直覺是對的：用物件記錄每個 ID 出現幾次，排序後把答案乘出來。

> 教訓：先把題目讀完，再決定要套哪個模板。

## 第一版：用物件計數

```js
const count = {};
for (const id of ids) {
  count[id] = (count[id] ?? 0) + 1;
}

return Object.entries(count)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3)
  .reduce((product, [id]) => product * Number(id), 1);
```

寫的時候才發現 `Object.entries` 和 `reduce` 我都忘了，重新學了一次：

- `Object.entries` 把物件轉成 `[key, value]` 陣列，這樣才能排序
- 物件的 key 一律是字串，所以要用 `Number(id)` 轉回數字
- `reduce` 從起始值 `1` 開始，把每個 ID 一個一個乘進去

## 坑 2：sort 的 a、b 一直用猜的

這次終於搞懂：sort 只看回傳值的正負，負數代表 a 排前面。

```js
[3, 1, 2].sort((a, b) => a - b); // [1, 2, 3]  小到大
[3, 1, 2].sort((a, b) => b - a); // [3, 2, 1]  大到小
```

另外 `.sort()` 不給 function 的話，會把數字當字串比：

```js
[10, 9, 1].sort(); // [1, 10, 9]
```

## 坑 3：Part 2 交成範例的答案

Part 2 交出去被判 too low，還要等一分鐘才能再交。

重新下載 input、逐行檢查、交叉驗算了半天，結果程式完全沒錯，是我把題目範例的答案交出去了 😅

> 教訓：答案錯了，先確認自己交的是哪個數字。

## 第二版：Map.groupBy

```js
const ranked = (data) =>
  [...Map.groupBy(parse(data), (id) => id)]
    .sort((a, b) => b[1].length - a[1].length);

const multiply = (entries) =>
  entries.reduce((product, [id]) => product * id, 1);

export const part1 = (data) => multiply(ranked(data).slice(0, 3));
export const part2 = (data) => multiply(ranked(data).slice(-3));
```

- `Map.groupBy` 一行就把相同的 ID 分在同一組，每組的 `length` 就是出現次數
- `Map` 的 key 會保留數字型別，不用再寫 `Number()`
- 只排序一次：最多的取前三，最少的取後三

不過第二版雖然比較短，也比較密；第一版比較好讀，各有取捨。

## 順便做的東西

我用 Node.js 寫了一個小工具，可以自動下載 input 和範例、跑測試、同步星星數，還做了[這個進度網頁](./)。這次是用 Claude Code 當 pair programmer：我想解法，它幫忙實作和解釋語法。

程式碼都在 [GitHub](https://github.com/jaosn60810/advent-of-code-2026)。
