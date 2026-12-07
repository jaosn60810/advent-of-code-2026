import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { part1, part2, unfold } from "./solution.js";

const EXAMPLE = readFileSync(new URL("./example.txt", import.meta.url), "utf8").trimEnd();

// 把題目範例的答案填進來，填好就會開始驗證
const PART1_EXPECTED = 6;

test("part 1", { skip: PART1_EXPECTED === null && "還沒填 part 1 範例答案" }, () => {
  assert.equal(part1(EXAMPLE), PART1_EXPECTED);
});

// 範例攤開後，每盞燈的列和行要符合格子的規則：相連的燈剛好差一格
test("part 2: 攤開後相連的燈都相鄰", () => {
  const graph = parseGraph(EXAMPLE);
  const position = unfold(graph);
  for (const [a, neighbors] of graph) {
    for (const b of neighbors) {
      const [r1, c1] = position.get(a);
      const [r2, c2] = position.get(b);
      assert.equal(Math.abs(r1 - r2) + Math.abs(c1 - c2), 1, `${a} 和 ${b} 應該相鄰`);
    }
  }
  // 9 個位置剛好填滿 3×3
  const cells = new Set([...position.values()].map((p) => p.join(",")));
  assert.equal(cells.size, 9);
});

// 範例：燈 1、2、3 放在 11,20、10,22、12,20 時，燈 7 在 12,22
test("part 2: 範例燈 7 在 12,22", () => {
  const pins = { 1: [11, 20], 2: [10, 22], 3: [12, 20] };
  assert.equal(part2(EXAMPLE, pins, 7), "12,22");
});

function parseGraph(data) {
  const graph = new Map();
  const connect = (a, b) => (graph.get(a) ?? graph.set(a, []).get(a)).push(b);
  for (const line of data.split("\n")) {
    const [id, rest] = line.split("-");
    for (const other of rest.split(",")) {
      connect(id, other);
      connect(other, id);
    }
  }
  return graph;
}
