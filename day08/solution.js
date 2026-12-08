// "Seed: abcde"、"Password start: 60"、"Password length: 8"
// 每一行取 ": " 後面那段 → "abcde"、"60"、"8"
const parse = (data) => data.split("\n").map((line) => line.split(": ")[1]);

export function part1(data) {
  const [seed, start, length] = parse(data);
  const startNumber = Number(start);     // 字串 "60" → 數字 60
  const lengthNumber = Number(length);   // 字串 "8"  → 數字 8

  // 第 step 步：從第 step 個字母開始取 step 個，倒過來接到最後面
  // 停：長度夠取到密碼的最後一個字母
  let extend = seed;
  for (let step = 1; extend.length < startNumber + lengthNumber - 1; step++) {
    const piece = extend.slice(step - 1, step - 1 + step);   // 第 step 個字母的 index 是 step - 1
    extend += [...piece].reverse().join("");                  // 拆成陣列 → 倒過來 → 接回字串
  }

  // 題目的「第 60 個」是 index 59
  return extend.slice(startNumber - 1, startNumber - 1 + lengthNumber);
}

export function part2(data) {
  const [seed, start, length] = parse(data);
  const startNumber = Number(start) + 100000000000000;   // Part 2：起點加 100 兆
  const lengthNumber = Number(length);

  // 密碼的每一個位置，各自往回找出字母，再接起來
  let password = "";
  for (let position = startNumber; position < startNumber + lengthNumber; position++) {
    password += letterAt(seed, position);
  }
  return password;
}

// 第 position 個字母是在第幾步接上去的？回傳 [步驟, 這步之後有幾個字母]
function whichStep(seed, position) {
  let step = 0;
  let stepLength = seed.length;   // 還沒開始延長：只有種子
  while (position > stepLength) {
    step++;
    stepLength += step;           // 第 step 步接上 step 個字母
  }
  return [step, stepLength];
}

// 不把字串做出來，往回找第 position 個字母
function letterAt(seed, position) {
  while (position > seed.length) {                             // 還不在種子裡，就繼續往回找
    const [step, stepLength] = whichStep(seed, position);
    position = stepLength + step - position;                   // 換成「從第幾個抄來」
  }
  return seed[position - 1];                                    // 在種子裡了：第 1 個是 index 0
}
