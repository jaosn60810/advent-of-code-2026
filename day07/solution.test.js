import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 把題目範例的答案填進來，填好就會開始驗證
const PART1_EXPECTED = "10185,13797";

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

// 題目說明三種寫法時舉的例子
test("part 1: 三種寫法", () => {
  const data = ["X is at 123,456", "Y is -2,+8 from X", "Z is between X and Y", "SHOVEL is +0,+0 from Z"].join("\n");
  assert.equal(part1(data), "122,460");
  assert.equal(part1(["X is at 123,456", "SHOVEL is -2,+8 from X"].join("\n")), "121,464");
});

// 自己編的例子：書店和公園互相依賴，Part 1 的方法會卡住
test("part 2: 書店和公園互相依賴", () => {
  const data = ["家 is at 0,0", "書店 is between 家 and 公園", "公園 is +4,+0 from 書店"].join("\n");
  assert.equal(part2(data, "書店"), "4,0");
  assert.equal(part2(data, "公園"), "8,0");
});

// 換成解方程式，範例的 SHOVEL 也要算出一樣的答案
test("part 2: 範例的 SHOVEL 跟 Part 1 一樣", () => {
  assert.equal(part2(EXAMPLE, "SHOVEL"), "10185,13797");
});
