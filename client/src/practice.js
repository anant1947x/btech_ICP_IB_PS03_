// Practice is local and never submitted as a verified race result.
export function scorePractice(text, keys) {
  let typed = '', correct = 0, total = 0, finishMs = 0;
  for (const { k, t } of keys) {
    if (k === 'Backspace') { typed = typed.slice(0, -1); continue; }
    if (typeof k !== 'string' || k.length !== 1 || typed.length >= text.length) continue;
    total++;
    if (k === text[typed.length]) correct++;
    typed += k;
    if (typed === text) { finishMs = t; break; }
  }
  const elapsedMs = finishMs || keys.at(-1)?.t || 0;
  const errors = [...typed].filter((character, index) => character !== text[index]).length;
  const minutes = elapsedMs / 60000;
  const wpm = minutes > 0 ? Math.max(0, (typed.length / 5 - errors) / minutes) : 0;
  return { typed, wpm, accuracy: total ? (correct / total) * 100 : 100, elapsedMs, finished: typed === text && text.length > 0 };
}
