import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 把題目範例的答案填進來，填好就會開始驗證
const PART1_EXPECTED = "dceacbed";
const PART2_EXPECTED = "edebcaac";

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

test("part 2", { skip: PART2_EXPECTED === null && "還沒填 part 2 範例答案" }, () => {
  assert.equal(part2(EXAMPLE), PART2_EXPECTED);
});
