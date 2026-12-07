// 每一行讀成 { name, deps, compute }：
//   name    這一行在描述哪個地點
//   deps    要先知道哪些地點的座標
//   compute 拿到 deps 的座標後，算出 name 的座標
function parse(data) {
  return data.split("\n").map((line) => {
    let m;
    if ((m = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/))) {
      const [, name, x, y] = m;
      return { name, deps: [], compute: () => [Number(x), Number(y)] };
    }
    if ((m = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/))) {
      const [, name, dx, dy, base] = m;
      return { name, deps: [base], compute: ([x, y]) => [x + Number(dx), y + Number(dy)] };
    }
    if ((m = line.match(/^(\w+) is between (\w+) and (\w+)$/))) {
      const [, name, a, b] = m;
      return { name, deps: [a, b], compute: (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] };
    }
    throw new Error(`看不懂這行：${line}`);
  });
}

// 從 at 開始往外算：一直把整份說明書掃過一遍，
// 只要某一行要用的地點都已經知道了，就把它算出來；一整遍都沒有新的就停
function locate(rules) {
  const known = new Map();
  let changed = true;

  while (changed) {
    changed = false;
    for (const { name, deps, compute } of rules) {
      if (known.has(name)) continue;                       // 算過了
      if (!deps.every((dep) => known.has(dep))) continue;  // 還缺東西，下一遍再來
      known.set(name, compute(...deps.map((dep) => known.get(dep))));
      changed = true;
    }
  }
  return known;
}

export function part1(data) {
  const known = locate(parse(data));
  if (!known.has("SHOVEL")) throw new Error("算不出 SHOVEL");
  return known.get("SHOVEL").join(",");
}

// ── Part 2：代入消去法 ──────────────────────────────
//
// 每一行都當成一個「等式」，寫成「... = 0」的形式。
// 等式用 Map 存：地點 → 它前面乘的數字；單獨的數字放在「常數」底下。
//
//   書店 is between 家 and 公園   →  2×書店 − 家 − 公園 = 0  →  Map { 書店: 2, 家: -1, 公園: -1 }
//   公園 is +4,+0 from 書店       →  公園 − 書店 − 4 = 0     →  Map { 公園: 1, 書店: -1, 常數: -4 }
//   家 is at 0,0                 →  家 − 0 = 0             →  Map { 家: 1, 常數: -0 }
const CONSTANT = "常數";   // 地點名稱都是大寫英文字母，不會跟它撞名

// 一行說明書 → [x 的等式, y 的等式]
function toEquations(line) {
  let m;
  if ((m = line.match(/^(\S+) is at (-?\d+),(-?\d+)$/))) {
    const [, name, x, y] = m;
    return [
      new Map([[name, 1], [CONSTANT, -Number(x)]]),
      new Map([[name, 1], [CONSTANT, -Number(y)]]),
    ];
  }
  if ((m = line.match(/^(\S+) is ([+-]\d+),([+-]\d+) from (\S+)$/))) {
    const [, name, dx, dy, base] = m;
    return [
      new Map([[name, 1], [base, -1], [CONSTANT, -Number(dx)]]),
      new Map([[name, 1], [base, -1], [CONSTANT, -Number(dy)]]),
    ];
  }
  if ((m = line.match(/^(\S+) is between (\S+) and (\S+)$/))) {
    const [, name, a, b] = m;
    const equation = () => new Map([[name, 2], [a, -1], [b, -1]]);
    return [equation(), equation()];
  }
  throw new Error(`看不懂這行：${line}`);
}

// 把 formula 乘上 times 倍，加進 equation（加完變成 0 的就拿掉）
function addTo(equation, formula, times) {
  for (const [key, number] of formula) {
    const sum = (equation.get(key) ?? 0) + number * times;
    if (Math.abs(sum) < 1e-9) equation.delete(key);
    else equation.set(key, sum);
  }
}

// 代入：在 equation 裡，把 place 換成它等於的式子 formula
function substitute(equation, place, formula) {
  if (!equation.has(place)) return;
  const times = equation.get(place);   // place 前面乘多少
  equation.delete(place);              // 把 place 拿掉
  addTo(equation, formula, times);     // 換成「times 倍的 formula」
}

// 一行一行解，回傳每個解得出來的地點 → 數字
function solve(equations) {
  // 記事本：「地點 → 它等於的式子」，式子裡只會有還沒記進記事本的地點
  const notebook = new Map();

  for (const original of equations) {
    const equation = new Map(original);

    // 1. 代入：記事本裡有的地點，換成它等於的式子
    for (const place of [...equation.keys()]) {
      if (notebook.has(place)) substitute(equation, place, notebook.get(place));
    }

    // 2. 挑一個要解的地點（還沒記過的）；沒有的話，這行沒有新資訊
    const place = [...equation.keys()].find((key) => key !== CONSTANT);
    if (place === undefined) continue;

    // 3. 移項：「front × 地點 + 其他 = 0」→「地點 = 其他每一項變號、再除以 front」
    const front = equation.get(place);   // 要解的地點前面乘的數字
    equation.delete(place);              // 拿掉之後，剩下的就是「其他」
    const formula = new Map();
    for (const [key, number] of equation) {
      formula.set(key, -number / front);
    }

    // 4. 記進記事本；記事本裡其他式子如果用到這個地點，也代換掉
    for (const other of notebook.values()) substitute(other, place, formula);
    notebook.set(place, formula);
  }

  // 式子裡只剩常數的，就是解出來了
  const values = new Map();
  for (const [place, formula] of notebook) {
    if ([...formula.keys()].every((key) => key === CONSTANT)) {
      values.set(place, Math.round(formula.get(CONSTANT) ?? 0));
    }
  }
  return values;
}

export function part2(data, target = "X") {
  const lines = data.split("\n");
  const equations = lines.map(toEquations);
  const xs = solve(equations.map(([eqX]) => eqX));
  const ys = solve(equations.map(([, eqY]) => eqY));

  // 檢查：解出來的座標代回每一行，等式都要剛好成立
  for (const [i, [eqX, eqY]] of equations.entries()) {
    for (const [eq, values] of [[eqX, xs], [eqY, ys]]) {
      const names = [...eq.keys()].filter((key) => key !== CONSTANT);
      if (!names.every((name) => values.has(name))) continue;
      const total = names.reduce((sum, name) => sum + eq.get(name) * values.get(name), eq.get(CONSTANT) ?? 0);
      if (total !== 0) throw new Error(`第 ${i + 1} 行不成立：${lines[i]}`);
    }
  }

  if (!xs.has(target) || !ys.has(target)) throw new Error(`算不出 ${target}`);
  return `${xs.get(target)},${ys.get(target)}`;
}
