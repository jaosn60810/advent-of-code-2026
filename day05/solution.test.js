import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2, press, reachable } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 把題目範例的答案填進來，填好就會開始驗證
const PART1_EXPECTED = 4268;
const PART2_EXPECTED = 35332647;

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

// 題目說明每個按鈕時舉的例子：[起始值, 按鈕, 結果]
const PRESS_CASES = [
  [0, "3", 3], [3, "3", 33],
  [0, "*11", 0], [123, "*11", 1353],
  [118, "/7", 16], [16, "/7", 2],
  [101, "1->8", 808], [0, "0->8", 8],
  [123, "oct", 173], [173, "oct", 255],
  [26, "bksp", 2], [2, "bksp", 0], [0, "bksp", 0],
];
for (const [value, button, expected] of PRESS_CASES) {
  test(`press: ${value} [${button}] → ${expected}`, () => {
    assert.equal(press(value, button), expected);
  });
}

test("part 1: 範例列出的 22 個數字", () => {
  const expected = [0, 1, 2, 4, 5, 8, 9, 11, 13, 36, 40, 49, 81, 89, 99, 119, 121, 143, 729, 819, 891, 999];
  const seen = reachable(["9", "*9", "/2", "1->9", "oct", "bksp"], 3);
  assert.deepEqual([...seen].sort((a, b) => a - b), expected);
});

test("part 2: 4096 [*2] → 8192，8192 [*2] 沒作用", () => {
  // 先用 [4096] 從 0 變成 4096，再一直按 [*2]：8192 之後就超過 4 位數，按了沒作用
  const seen = reachable(["4096", "*2"], Infinity, 9999);
  assert.deepEqual([...seen].sort((a, b) => a - b), [0, 4096, 8192]);
});

test("part 2", { skip: PART2_EXPECTED === null && "還沒填 part 2 範例答案" }, () => {
  assert.equal(part2(EXAMPLE), PART2_EXPECTED);
});
