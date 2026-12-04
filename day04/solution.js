const parse = (data) => data.split("\n");

// 指令長度 p 可行：第 i 格印的是指令第 i % p 個顏色，
// 所以同一組（i % p 相同）裡看得到的顏色必須都一樣，? 隨便
function fits(barcode, p) {
  for (let i = p; i < barcode.length; i++) {
    const color = barcode[i];
    if (color === "?") continue;
    // 往前找同一組裡第一個看得到的顏色就好：只要每格都跟它一樣，整組就一樣
    for (let j = i % p; j < i; j += p) {
      if (barcode[j] !== "?") {
        if (barcode[j] !== color) return false;
        break;
      }
    }
  }
  return true;
}

// 從 1 開始試，第一個可行的長度就是最少指令數（p = 長度一定可行）
export function minInstructions(barcode) {
  let p = 1;
  while (!fits(barcode, p)) p++;
  return p;
}

export function part1(data) {
  return parse(data).reduce((sum, barcode) => sum + minInstructions(barcode), 0);
}

export function part2(data) {
  const lines = parse(data);
  return null;
}
