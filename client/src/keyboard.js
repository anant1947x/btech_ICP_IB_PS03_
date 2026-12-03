export const KEYBOARD_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", '\n'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  [' '],
];

const shifted = '~!@#$%^&*()_+{}|:"<>?';
const unshifted = "`1234567890-=[]\\;',./";

export function keyboardStats(items) {
  const stats = new Map();
  for (const item of items) {
    const character = item.key.toLowerCase();
    const shiftedIndex = shifted.indexOf(character);
    const key = shiftedIndex === -1 ? character : unshifted[shiftedIndex];
    const current = stats.get(key) || { presses: 0, errors: 0 };
    current.presses += item.presses;
    current.errors += item.errors;
    stats.set(key, current);
  }
  return stats;
}
