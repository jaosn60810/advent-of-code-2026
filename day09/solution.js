// 每種形狀連到哪兩個方向
const CONNECTS = {
  "|": ["上", "下"],
  "-": ["左", "右"],
  F: ["下", "右"],
  7: ["下", "左"],
  L: ["上", "右"],
  J: ["上", "左"],
};
const SHAPES = Object.keys(CONNECTS);

// 往某個方向走一格，列和行要怎麼變；以及對面的方向
const MOVE = { 上: [-1, 0], 下: [1, 0], 左: [0, -1], 右: [0, 1] };
const OPPOSITE = { 上: "下", 下: "上", 左: "右", 右: "左" };

const PRINT_TIME = { "|": 2, "-": 3, F: 5, 7: 7, L: 11, J: 13 };

const connects = (shape, direction) => CONNECTS[shape].includes(direction);

// 推理：每格記住「還可能是哪幾種形狀」，一直刪到沒有變化就停
// singleLoop = true 時（Part 2），多一條規則：不能圍成小圈
// 回傳一樣大小的格子：每格是一個 Set（# 是 null）
export function deduce(data, { singleLoop = false } = {}) {
  const rows = data.split("\n");

  // 記住：每格還可能是哪幾種形狀
  //   # → null（不是線路）
  //   . → 6 種都有可能
  //   已知形狀 → 只有那一種
  const possible = rows.map((row) =>
    [...row].map((tile) => {
      if (tile === "#") return null;
      if (tile === ".") return new Set(SHAPES);
      return new Set([tile]);
    }),
  );
  const totalCells = possible.flat().filter(Boolean).length;   // 所有線路格子的數量

  // 往 direction 走一格的位置，和那一格的資料（超出邊界就是 undefined）
  const stepFrom = (row, col, direction) => {
    const [rowStep, colStep] = MOVE[direction];
    return [row + rowStep, col + colStep];
  };
  const neighborOf = (row, col, direction) => {
    const [nextRow, nextCol] = stepFrom(row, col, direction);
    return possible[nextRow]?.[nextCol];
  };

  // 這格和 direction 那格之間的連接「已經確定」了嗎？
  // 只要其中一邊的每一種可能都會連過去，就確定會連
  const certainlyConnected = (row, col, direction) => {
    const here = possible[row][col];
    const neighbor = neighborOf(row, col, direction);
    if (!neighbor) return false;   // 鄰居是 # 或板子外，不可能連

    // 我的每一種可能，都會往 direction 連過去嗎？
    const iAlwaysConnect = [...here].every((shape) => connects(shape, direction));
    // 鄰居的每一種可能，都會往我這邊連過來嗎？
    const neighborAlwaysConnects = [...neighbor].every((other) => connects(other, OPPOSITE[direction]));

    // 其中一邊一定會連，另一邊就一定要連回來（Part 1 的規則），所以這個連接確定了
    return iAlwaysConnect || neighborAlwaysConnects;
  };

  // ── Part 2：幫每條繩子編號 ──
  // 沿著「已經確定的連接」BFS，連在一起的格子編號一樣
  // lineNumber[列][行] = 第幾條繩子；lineSize[編號] = 這條繩子有幾格
  let lineNumber = [];
  let lineSize = [];
  const numberLines = () => {
    lineNumber = possible.map((row) => row.map(() => null));
    lineSize = [];
    for (let row = 0; row < possible.length; row++) {
      for (let col = 0; col < possible[row].length; col++) {
        if (!possible[row][col] || lineNumber[row][col] !== null) continue;   // # 或已經編過了

        // 從這格出發 BFS，走到的格子都是同一條繩子
        const number = lineSize.length;
        lineNumber[row][col] = number;
        let size = 1;
        let layer = [[row, col]];
        while (layer.length > 0) {
          const next = [];
          for (const [r, c] of layer) {
            for (const direction of Object.keys(MOVE)) {
              if (!certainlyConnected(r, c, direction)) continue;   // 只走確定的連接
              const [nextRow, nextCol] = stepFrom(r, c, direction);
              if (lineNumber[nextRow][nextCol] !== null) continue;  // 走過了
              lineNumber[nextRow][nextCol] = number;
              size++;
              next.push([nextRow, nextCol]);
            }
          }
          layer = next;
        }
        lineSize.push(size);
      }
    }
  };

  // 判斷：這格放 shape 還說得通嗎？四個方向都要跟鄰居講好
  const fits = (row, col, shape) => {
    for (const direction of Object.keys(MOVE)) {
      const neighbor = neighborOf(row, col, direction);   // Set、null（#）或 undefined（邊界外）
      const back = OPPOSITE[direction];

      if (connects(shape, direction)) {
        // 我連過去 → 鄰居一定要是線路，而且還有可能連回來
        if (!neighbor) return false;
        if (![...neighbor].some((other) => connects(other, back))) return false;

        // Part 2：新接到一格，如果那格的編號跟自己一樣，就會圍成圈
        // 例外：這條繩子已經串過所有格子，那就是題目要的大圈
        if (singleLoop && !certainlyConnected(row, col, direction)) {
          const [nextRow, nextCol] = stepFrom(row, col, direction);
          const myNumber = lineNumber[row][col];
          if (lineNumber[nextRow][nextCol] === myNumber && lineSize[myNumber] < totalCells) return false;
        }
      } else {
        // 我不連過去 → 鄰居不能「一定會連過來」
        if (neighbor && [...neighbor].every((other) => connects(other, back))) return false;
      }
    }
    return true;
  };

  // 重複：每一輪把整張板子掃一遍，刪掉說不通的形狀（Part 2 每輪先重新編號）
  // 停：一整輪都沒有刪到東西
  let changed = true;
  while (changed) {
    changed = false;
    if (singleLoop) numberLines();
    for (let row = 0; row < possible.length; row++) {
      for (let col = 0; col < possible[row].length; col++) {
        const shapes = possible[row][col];
        if (!shapes || shapes.size === 1) continue;   // # 或已經確定了
        for (const shape of [...shapes]) {
          if (!fits(row, col, shape)) {
            shapes.delete(shape);
            changed = true;
          }
        }
        if (shapes.size === 0) throw new Error(`第 ${row} 列第 ${col} 行沒有任何形狀放得下`);
      }
    }
  }
  return possible;
}

// 推理完的板子畫回字串（還不確定的格子畫成 .），用來對照題目的圖
export function draw(possible) {
  return possible
    .map((row) => row.map((shapes) => (!shapes ? "#" : shapes.size === 1 ? [...shapes][0] : ".")).join(""))
    .join("\n");
}

// 把所有確定形狀的格子的時間加起來
function totalPrintTime(possible) {
  let total = 0;
  for (let row = 0; row < possible.length; row++) {
    for (let col = 0; col < possible[row].length; col++) {
      const shapes = possible[row][col];
      if (!shapes || shapes.size !== 1) continue;      // # 和推不出來的不算
      const [shape] = shapes;
      const positionFactor = 1 + row + 1000 * col;     // 1 + 上面有幾格 + 1000 × 左邊有幾格
      total += PRINT_TIME[shape] * positionFactor;
    }
  }
  return total;
}

export function part1(data) {
  return totalPrintTime(deduce(data));
}

export function part2(data) {
  const possible = deduce(data, { singleLoop: true });

  // 檢查 1：每一格都要推出形狀
  const cells = [];
  possible.forEach((row, r) => row.forEach((shapes, c) => shapes && cells.push([r, c])));
  const undecided = cells.filter(([r, c]) => possible[r][c].size !== 1).length;
  if (undecided > 0) throw new Error(`還有 ${undecided} 格推不出來`);

  // 檢查 2：從第一格沿著線走，要走過每一格再回到原點
  const shapeAt = (r, c) => [...possible[r][c]][0];
  const [startRow, startCol] = cells[0];
  let [row, col] = [startRow, startCol];
  let cameFrom = null;
  let steps = 0;
  do {
    const direction = CONNECTS[shapeAt(row, col)].find((d) => d !== cameFrom);
    const [rowStep, colStep] = MOVE[direction];
    [row, col] = [row + rowStep, col + colStep];
    cameFrom = OPPOSITE[direction];
    steps++;
  } while ((row !== startRow || col !== startCol) && steps <= cells.length);
  if (steps !== cells.length) throw new Error(`繞一圈只走了 ${steps} 格，總共有 ${cells.length} 格`);

  return totalPrintTime(possible);
}
