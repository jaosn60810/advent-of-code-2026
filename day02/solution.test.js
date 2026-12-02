import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 題目裡的範例：[program, 答案]
const PART1_CASES = [
  [EXAMPLE, 16],
  ["roygbv", 11],
  ["vbgyor", 30],
  ["vvvvvv", 35],
];
const PART2_CASES = [
  ["rybryb", 32],
  ["vrvbvg", 33],
  ["groovyyoyo", 55],
  ["roygbvroygbvroygbv", 103],
];

for (const [program, expected] of PART1_CASES) {
  test(`part 1: ${program}`, () => {
    assert.equal(part1(program), expected);
  });
}

for (const [program, expected] of PART2_CASES) {
  test(`part 2: ${program}`, () => {
    assert.equal(part2(program), expected);
  });
}
