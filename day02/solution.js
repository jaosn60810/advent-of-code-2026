const COLORS = "roygbv";

const parse = (data) => data.trim();

export function part1(data) {
  const program = parse(data);
  let pos = 0; // instruction 指標：機器人目前在第幾個路標（從紅色開始）
  let distance = 0;

  // program 指標：一個一個取出要去的顏色
  for (let i = 0; i < program.length; i++) {
    const target = program[i];

    // instruction 指標一直加一，直到碰到目標顏色
    // 用 do...while 是因為至少要走一步：同顏色也要走到「下一個」
    do {
      pos++;
      distance++;
    } while (COLORS[pos % COLORS.length] !== target);
  }

  return distance;
}

export function part2(data) {
  const program = parse(data);

  // 顏色可以重新排列，所以只需要知道每個顏色還剩幾個
  const count = {};
  for (const color of program) {
    count[color] = (count[color] ?? 0) + 1;
  }

  let pos = 0; // 目前站在 COLORS 的第幾個顏色（從紅色開始）
  let distance = 0;

  for (let step = 0; step < program.length; step++) {
    // 從最遠的開始試：同顏色走 6 步，前一個顏色走 5 步，再前一個走 4 步……
    for (let back = 0; back < COLORS.length; back++) {
      const next = (pos - back + COLORS.length) % COLORS.length;
      const color = COLORS[next];
      if (count[color] > 0) {
        count[color]--;
        distance += COLORS.length - back;
        pos = next;
        break;
      }
    }
  }

  return distance;
}
