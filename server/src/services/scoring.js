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

// Build a compact, server-derived WPM trend. No keystrokes are sent to spectators.
export function wpmSeries(text, keys) {
  if (!keys.length) return [];
  const final = replay(text, keys);
  const duration = final.finishT || keys.at(-1).t;
  if (duration <= 0) return [];
  const points = [];
  const step = Math.max(1000, Math.ceil(duration / 120000) * 1000);
  for (let time = step; time < duration; time += step) {
    const result = replay(text, keys.filter(key => key.t <= time));
    // WPM at this second uses elapsed wall time, including any pause.
    const minutes = time / 60000;
    const wpm = Math.max(0, (result.typedChars / 5 - result.uncorrectedErrors) / minutes);
    points.push({ second: time / 1000, wpm: Math.round(wpm * 10) / 10 });
  }
  points.push({ second: Math.round(duration / 100) / 10, wpm: Math.round(final.netWpm * 10) / 10 });
  return points;
}
