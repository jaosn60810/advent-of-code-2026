const parse = (data) => data.split("\n");

// 指令長度 p 可行嗎？第 i 格印的是指令第 i % p 個，
// 所以 i % p 相同的格子是同一組，同一組裡看得到的顏色只能有一種
function fits(barcode, p) {
  const groups = Array.from({ length: p }, () => new Set());
  for (let i = 0; i < barcode.length; i++) {
    if (barcode[i] === "?") continue; // ? 印什麼都可以，跳過
    groups[i % p].add(barcode[i]);
  }
  return groups.every((colors) => colors.size <= 1);
}

// 從 1 開始試，第一個可行的長度就是最少指令數（p = 條碼長度一定可行）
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
