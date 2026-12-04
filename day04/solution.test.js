import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 把題目範例的答案填進來，填好就會開始驗證
const PART1_EXPECTED = 16;
// Part 2 的範例跟 Part 1 不同，14 行接起來才是一條條碼
const PART2_EXAMPLE = [
  "rro??", "?g", "?g???", "??r?????", "??g?", "??", "yy?v?o",
  "???v", "b?g??", "?y??v?or", "????r?o", "??", "?????", "?r??v?r",
].join("\n");
const PART2_EXPECTED = 16;

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

// 題目逐條列出的答案
const PART1_EACH = [
  ["rgbrgbrgbr", 3],
  ["?rv", 2],
  ["o??v???y", 5],
  ["??bg?v??", 4],
  ["??b?????", 1],
  ["???", 1],
];
for (const [barcode, expected] of PART1_EACH) {
  test(`part 1: ${barcode} → ${expected}`, () => {
    assert.equal(part1(barcode), expected);
  });
}

test("part 2", { skip: PART2_EXPECTED === null && "還沒填 part 2 範例答案" }, () => {
  assert.equal(part2(PART2_EXAMPLE), PART2_EXPECTED);
});
