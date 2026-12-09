import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { part1, part2, deduce, draw } from "./solution.js";

// 題目內容不公開：範例都放在 example*.txt（已加進 .gitignore），沒有檔案就跳過
const read = (name) => {
  const url = new URL(`./${name}`, import.meta.url);
  return existsSync(url) ? readFileSync(url, "utf8").trimEnd() : null;
};
const EXAMPLE = read("example.txt");
const SMALL = read("example-small.txt");           // 3×3，全部完好
const LARGE = read("example-large.txt");           // 10×10
const SOLVED = read("example-solved.txt");         // 範例推理完的圖
const LARGE_SOLVED = read("example-large-solved.txt");

const PART1_EXPECTED = 290521;
const PART2_EXPECTED = 662985;

test("part 1", { skip: (PART1_EXPECTED === null || !EXAMPLE) && "沒有範例" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

test("part 1：3×3 全部完好，只測算分數", { skip: !SMALL && "沒有範例" }, () => {
  assert.equal(part1(SMALL), 50104);
});

test("part 1：10×10", { skip: !LARGE && "沒有範例" }, () => {
  assert.equal(part1(LARGE), 1853455);
});

test("推理完的圖跟題目一樣", { skip: !(EXAMPLE && SOLVED && LARGE && LARGE_SOLVED) && "沒有範例" }, () => {
  assert.equal(draw(deduce(EXAMPLE)), SOLVED);
  assert.equal(draw(deduce(LARGE)), LARGE_SOLVED);
});

test("part 2：10×10", { skip: !LARGE && "沒有範例" }, () => {
  assert.equal(part2(LARGE), 2663193);
});

test("part 2", { skip: (PART2_EXPECTED === null || !EXAMPLE) && "還沒填 part 2 範例答案" }, () => {
  assert.equal(part2(EXAMPLE), PART2_EXPECTED);
});

// 自己編的小板子：最後一下要把整條繩子的兩頭接起來，這是大圈不是小圈
// （拿掉 lineSize 的例外，這裡就會報錯「沒有任何形狀放得下」）
test("part 2：最後一下接成大圈", () => {
  assert.equal(draw(deduce("F-7\n|#|\nL..", { singleLoop: true })), "F-7\n|#|\nL-J");
});
