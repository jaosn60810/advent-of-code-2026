const parse = (data) => data.split("\n");

// 指令長度 p 行不行：位置 i 會印出第 i % p 個指令，
// 所以 i % p 相同的位置是同一組，每一組裡已知的顏色最多只能有一種
function fits(barcode, p) {
  // 長度 p 的陣列，每一格是一個 Set，記錄這一組出現過哪些顏色
  const groups = Array.from({ length: p }, () => new Set());

  for (let i = 0; i < barcode.length; i++) {
    if (barcode[i] === "?") continue; // 看不清楚的，印什麼都可以
    groups[i % p].add(barcode[i]);
  }

  // 每一組不是空的（全是 ?），就是只有一種顏色
  return groups.every((set) => set.size <= 1);
}

function minInstructions(barcode) {
  // p 個指令最多只能印出 p 種顏色，所以從「顏色種類數」開始試
  // 全部都是 ? 的話種類是 0，但至少要 1 個指令
  const colors = new Set(barcode.replaceAll("?", ""));
  let p = Math.max(colors.size, 1);

  // p = 條碼長度一定行（每個位置各一個指令），所以這個迴圈一定會停
  while (!fits(barcode, p)) p++;
  return p;
}

export function part1(data) {
  return parse(data).reduce((sum, barcode) => sum + minInstructions(barcode), 0);
}

// 整份輸入其實是同一條條碼：把換行拿掉接起來，再用 Part 1 的方法算
export function part2(data) {
  return minInstructions(data.replaceAll("\n", ""));
}
