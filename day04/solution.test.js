import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2, minInstructions } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 題目裡每個條碼的最少指令數
const BARCODES = [
  ["rgbrgbrgbr", 3],
  ["?rv", 2],
  ["o??v???y", 5],
  ["??bg?v??", 4],
  ["??b?????", 1],
  ["???", 1],
];

const PART1_EXPECTED = 16;
const PART2_EXPECTED = null;

BARCODES.forEach(([barcode, expected]) => {
  test(`part 1: ${barcode}`, () => {
    assert.equal(minInstructions(barcode), expected);
  });
});

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

test("part 2", { skip: PART2_EXPECTED === null && "還沒填 part 2 範例答案" }, () => {
  assert.equal(part2(EXAMPLE), PART2_EXPECTED);
});
