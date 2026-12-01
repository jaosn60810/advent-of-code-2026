const parse = (data) => data.split("\n").map(Number);

// Map.groupBy：相同的 ID 分到同一組，每組的 length 就是出現次數
// 再依次數由多到少（降冪）排序
const ranked = (data) =>
  [...Map.groupBy(parse(data), (id) => id)].sort((a, b) => b[1].length - a[1].length);

const multiply = (entries) => entries.reduce((product, [id]) => product * id, 1);

// 最多的三個
export const part1 = (data) => multiply(ranked(data).slice(0, 3));

// 最少的三個（降冪排序的最後三個）
export const part2 = (data) => multiply(ranked(data).slice(-3));
