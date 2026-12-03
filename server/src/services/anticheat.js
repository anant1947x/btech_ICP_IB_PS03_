export function analyse(keys, result, options = {}) {
  const reasons = []; let score = 0, hard = false;
  const add = (name, weight = 0, isHard = false) => { reasons.push(name); score += weight; hard ||= isHard; };
  const chars = keys.filter(x => x.k !== 'Backspace');
  if (result.netWpm > Number(process.env.SPEED_CEILING_WPM || 220)) add('SPEED_CEILING', 0, true);
  let left = 0;
  for (let right = 0; right < chars.length; right++) {
    while (chars[right].t - chars[left].t > 2000) left++;
    if (right - left + 1 > 50 && !reasons.includes('SPEED_CEILING')) add('SPEED_CEILING', 0, true);
  }
  const counts = new Map(); for (const key of chars) counts.set(key.t, (counts.get(key.t) || 0) + 1);
  if (options.timeMismatch) add('TIME_MISMATCH', 0, true);
  if (options.paste || [...counts.values()].some(n => n > 20)) add('PASTE', 0, true);
  const gaps = chars.slice(1).map((k, i) => k.t - chars[i].t);
  if (chars.length >= 50) { const mean = gaps.reduce((a,b)=>a+b,0)/gaps.length; const sd = Math.sqrt(gaps.reduce((a,b)=>a+(b-mean)**2,0)/gaps.length); if (sd < 12) add('LOW_VARIANCE', .6); }
  if (options.seqGap) add('SEQ_GAP', .5);
  if (options.blur) add('BLUR', .4);
  if (chars.length && chars[0].t < 120) add('IMPOSSIBLE_FIRST_KEY', .3);
  return { flagged: hard || score >= .8, reasons, score };
}
