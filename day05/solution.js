// "[oct] [bksp] [0->2] ..." → ["oct", "bksp", "0->2", ...]
const parse = (data) => data.trim().split(/\s+/).map((b) => b.slice(1, -1));

// 按一次按鈕，回傳新的數字
function press(value, button) {
  if (button === "oct") return Number(value.toString(8));    // 八進位的寫法，再當成十進位
  if (button === "bksp") return Math.floor(value / 10);      // 刪掉最後一位，一位數會變 0
  if (button.startsWith("*")) return value * Number(button.slice(1));
  if (button.startsWith("/")) return Math.floor(value / Number(button.slice(1)));
  if (button.includes("->")) {
    const [from, to] = button.split("->");
    return Number(String(value).replaceAll(from, to));       // "00" 之類的會變回 0
  }
  // 剩下的是 [A]：接在後面；畫面是 0 的話直接變成 A
  return value === 0 ? Number(button) : Number(String(value) + button);
}

// 按最多 times 次，所有到得了的數字
// max：螢幕最多能顯示的數字，超過的話那個按鈕沒作用
function reachable(buttons, times = Infinity, max = Infinity) {
  const seen = new Set([0]);   // 第 0 層：一次都不按
  let layer = new Set([0]);

  // 一直跑，直到次數用完，或某一層已經沒有新數字
  for (let step = 1; step <= times && layer.size > 0; step++) {
    const next = new Set();
    // 上一層的每個數字，各按一次每個按鈕
    for (const value of layer) {
      for (const button of buttons) {
        let result = press(value, button);
        if (result > max) result = value;   // 超過螢幕位數：按了沒作用

        // 只有沒看過的數字才放進下一層，看過的再走一次也只會繞圈
        if (!seen.has(result)) {
          seen.add(result);
          next.add(result);
        }
      }
    }
    layer = next;
  }

  return seen;
}

const sum = (values) => [...values].reduce((total, value) => total + value, 0);

export function part1(data) {
  return sum(reachable(parse(data), 3));
}

// 不限次數，螢幕最多 4 位數
export function part2(data) {
  return sum(reachable(parse(data), Infinity, 9999));
}

export { press, reachable };
