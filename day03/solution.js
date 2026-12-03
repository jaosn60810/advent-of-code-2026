const parse = (data) => data.split("\n");

export function part1(data) {
  const grid = parse(data);
  const height = grid.length;
  const width = grid[0].length;
  const isTree = (row, col) => grid[row][col] === "#";

  // 最長的邊：從最上面一列到最下面一列（或最左到最右），取比較短的那個
  const maxSide = Math.min(height, width) - 1;
  let squares = 0;

  // 邊長從 1 試到最大值
  for (let side = 1; side <= maxSide; side++) {
    // 每個點當作正方形的「左上角」；右下角不能超出地圖
    for (let row = 0; row + side < height; row++) {
      for (let col = 0; col + side < width; col++) {
        if (
          isTree(row, col) &&                  // 左上
          isTree(row, col + side) &&           // 右上
          isTree(row + side, col) &&           // 左下
          isTree(row + side, col + side)       // 右下
        ) {
          squares++;
        }
      }
    }
  }

  return squares;
}

export function part2(data) {
  const grid = parse(data);
  const height = grid.length;
  const width = grid[0].length;
  // 超出地圖的位置用 ?. 回傳 undefined，就不是樹
  const isTree = (row, col) => grid[row]?.[col] === "#";

  let found = 0;

  // 每棵樹都當作正方形的第一個角
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      if (!isTree(row, col)) continue;

      // 窮舉第一條邊：往下走 a 格、往右走 b 格
      // 只試 a ≥ 0、b ≥ 1（往右下走，含正右、不含正下）：
      // 正方形的四條邊指向四個不同方向，剛好只有一條往右下，所以每個正方形只會被數到一次
      for (let a = 0; a < height; a++) {
        for (let b = 1; b < width; b++) {
          // 表格的四條邊：(a, b) → (b, -a) → (-a, -b) → (-b, a)，每次轉 90 度
          const r1 = row + a, c1 = col + b;   // 走第一條邊 (a, b)
          const r2 = r1 + b,  c2 = c1 - a;    // 走第二條邊 (b, -a)
          const r3 = r2 - a,  c3 = c2 - b;    // 走第三條邊 (-a, -b)
          // 第四條邊 (-b, a) 會走回起點，不用檢查

          if (isTree(r1, c1) && isTree(r2, c2) && isTree(r3, c3)) {
            found++;
          }
        }
      }
    }
  }

  return found;
}
