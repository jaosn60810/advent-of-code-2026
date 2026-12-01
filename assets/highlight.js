// 很簡單的語法上色：只處理註解、字串、關鍵字、數字
const KEYWORDS = new Set("const let var function return export import from for of in if else while new class async await null undefined true false".split(" "));
export function highlight(code) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const token = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)/g;
  let out = "";
  let last = 0;
  for (const m of code.matchAll(token)) {
    out += esc(code.slice(last, m.index));
    const [text, comment, string, number, word] = m;
    if (comment) out += `<span class="c-comment">${esc(text)}</span>`;
    else if (string) out += `<span class="c-string">${esc(text)}</span>`;
    else if (number) out += `<span class="c-number">${text}</span>`;
    else if (KEYWORDS.has(word)) out += `<span class="c-keyword">${word}</span>`;
    else out += esc(text);
    last = m.index + text.length;
  }
  return out + esc(code.slice(last));
}
