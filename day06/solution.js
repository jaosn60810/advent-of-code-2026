// 讀成鄰接表：燈的編號 → 連到的燈
// 每條電線只寫一次，所以兩邊都要加
function parse(data) {
  const graph = new Map();
  const connect = (a, b) => {
    if (!graph.has(a)) graph.set(a, []);
    graph.get(a).push(b);
  };

  for (const line of data.split("\n")) {
    const [id, rest] = line.split("-");   // "5-7,6,2" → "5", "7,6,2"
    for (const other of rest.split(",")) {
      connect(id, other);
      connect(other, id);
    }
  }
  return graph;
}

export function part1(data) {
  const graph = parse(data);

  // 第一層：最外圈，度數 2（角落）和 3（邊上）的燈
  let layer = [...graph.keys()].filter((id) => graph.get(id).length < 4);
  const seen = new Set(layer);

  // 一圈一圈往內：每一圈是上一圈的鄰居裡，還沒看過的燈
  while (true) {
    const next = [];
    for (const id of layer) {
      for (const neighbor of graph.get(id)) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          next.push(neighbor);
        }
      }
    }
    if (next.length === 0) break;   // 沒有更裡面的了
    layer = next;
  }

  // 最後一圈就是正中間；邊長是奇數的話只會剩一盞
  if (layer.length !== 1) throw new Error(`最後一圈有 ${layer.length} 盞燈`);
  return Number(layer[0]);
}

// 從 start 出發 BFS，回傳每盞燈離 start 幾步
function distancesFrom(graph, start) {
  const dist = new Map([[start, 0]]);
  let layer = [start];
  for (let step = 1; layer.length > 0; step++) {
    const next = [];
    for (const id of layer) {
      for (const neighbor of graph.get(id)) {
        if (!dist.has(neighbor)) {
          dist.set(neighbor, step);
          next.push(neighbor);
        }
      }
    }
    layer = next;
  }
  return dist;
}

// 把格子攤開：每盞燈 → [列, 行]
function unfold(graph) {
  const corners = [...graph.keys()].filter((id) => graph.get(id).length === 2);
  const last = Math.sqrt(graph.size) - 1;   // 邊長 − 1，41×41 就是 40

  // 第一個角落當作 (列 0, 行 0)
  const distA = distancesFrom(graph, corners[0]);
  // 第二個角落要在同一條邊上：離第一個角落剛好「邊長 − 1」步（對角是兩倍遠）
  const cornerB = corners.find((id) => distA.get(id) === last);
  const distB = distancesFrom(graph, cornerB);

  // a = 列 + 行，b = 列 + (last − 行)，聯立解出列和行
  const position = new Map();
  for (const id of graph.keys()) {
    const a = distA.get(id);
    const b = distB.get(id);
    position.set(id, [(a + b - last) / 2, (a - b + last) / 2]);
  }
  return position;
}

// 格子的 8 種擺法：要不要把列和行對調，x、y 各自是正向還是反向
// x = x0 + sx × (列 或 行)，y = y0 + sy × (另一個)
const ORIENTATIONS = [];
for (const swap of [false, true]) {
  for (const sx of [1, -1]) {
    for (const sy of [1, -1]) {
      ORIENTATIONS.push(([row, col]) => (swap ? [sx * col, sy * row] : [sx * row, sy * col]));
    }
  }
}

// 題目給的 3 盞燈的座標
const PINS = { 1: [47, 30], 2: [29, 59], 3: [56, 35] };

export function part2(data, pins = PINS, target = 2026) {
  const position = unfold(parse(data));
  const ids = Object.keys(pins);

  // 8 種擺法一個一個試：用第一盞燈算出位移 (x0, y0)，再看其他燈有沒有對上
  const matches = [];
  for (const orient of ORIENTATIONS) {
    const [fx, fy] = orient(position.get(ids[0]));
    const x0 = pins[ids[0]][0] - fx;
    const y0 = pins[ids[0]][1] - fy;
    const place = (id) => {
      const [dx, dy] = orient(position.get(String(id)));
      return [x0 + dx, y0 + dy];
    };
    const ok = ids.every((id) => {
      const [x, y] = place(id);
      return x === pins[id][0] && y === pins[id][1];
    });
    if (ok) matches.push(place(target));
  }

  // 3 盞不在同一直線上的燈，應該剛好只有一種擺法對得上
  if (matches.length !== 1) throw new Error(`有 ${matches.length} 種擺法對得上`);
  return matches[0].join(",");
}

export { unfold };
