import React from 'react';
import { KEYBOARD_ROWS, keyboardStats } from './keyboard.js';

export default function KeyboardHeatmap({ items }) {
  const stats = keyboardStats(items);
  return (
    <div className="keyboard" aria-label="Keyboard error rates">
      {KEYBOARD_ROWS.map((row, index) => (
        <div className="keyboard-row" key={index}>
          {row.map(key => {
            const result = stats.get(key);
            const label = key === ' ' ? 'Space' : key === '\n' ? 'Enter' : key.toUpperCase();
            const rate = result?.presses ? result.errors / result.presses : 0;
            const description = result
              ? `${label}: ${result.errors} errors in ${result.presses} presses, ${Math.round(rate * 100)}% error rate`
              : `${label}: no data`;
            return (
              <div
                key={key}
                className={`keyboard-key${key === ' ' ? ' keyboard-space' : ''}${key === '\n' ? ' keyboard-enter' : ''}`}
                style={result ? { backgroundColor: `rgba(244, 63, 94, ${Math.max(0.12, rate * 0.75)})` } : undefined}
                aria-label={description}
                title={description}
                tabIndex={0}
              >
                <b>{label}</b>
                {result && <small>{Math.round(rate * 100)}%</small>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
