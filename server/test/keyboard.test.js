import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEYBOARD_ROWS, keyboardStats } from '../../client/src/keyboard.js';

test('combines uppercase and shifted characters into physical keyboard keys', () => {
  const stats = keyboardStats([
    { key: 'a', presses: 8, errors: 1 },
    { key: 'A', presses: 2, errors: 1 },
    { key: '!', presses: 4, errors: 2 },
    { key: '1', presses: 6, errors: 1 },
    { key: ' ', presses: 5, errors: 0 },
    { key: '\n', presses: 2, errors: 1 },
  ]);
  assert.deepEqual(stats.get('a'), { presses: 10, errors: 2 });
  assert.deepEqual(stats.get('1'), { presses: 10, errors: 3 });
  assert.deepEqual(stats.get(' '), { presses: 5, errors: 0 });
  assert.deepEqual(stats.get('\n'), { presses: 2, errors: 1 });
  assert.ok(KEYBOARD_ROWS.flat().includes(' '));
  assert.ok(KEYBOARD_ROWS.flat().includes('\n'));
});
