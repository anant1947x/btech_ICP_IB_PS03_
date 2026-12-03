// A character counts toward gross speed only while it remains in the final input.
export function replay(text, keys) {
  let typed = '', correct = 0, total = 0, finishT = 0;
  for (const { k, t } of keys) {
    if (k === 'Backspace') { typed = typed.slice(0, -1); continue; }
    if (typeof k !== 'string' || k.length !== 1 || typed.length >= text.length) continue;
    total++;
    if (k === text[typed.length]) correct++;
    typed += k;
    if (typed === text) { finishT = t; break; }
  }
  const errors = [...typed].filter((c, i) => c !== text[i]).length;
  const elapsed = finishT || keys.at(-1)?.t || 0;
  const minutes = elapsed / 60000;
  const grossWpm = minutes > 0 ? (typed.length / 5) / minutes : 0;
  return { typed, pos: typed.length, typedChars: typed.length, correctKeystrokes: correct, totalCharKeystrokes: total, uncorrectedErrors: errors, finishT, grossWpm, netWpm: Math.max(0, grossWpm - (minutes ? errors / minutes : 0)), accuracy: total ? correct / total * 100 : 100, done: Boolean(finishT) };
}
