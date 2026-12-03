export const DEFAULT_PREFERENCES = Object.freeze({ theme: 'arcade', fontSize: 24, sound: false });
export const THEMES = ['arcade', 'ocean', 'rose'];
export const PREFERENCES_KEY = 'typerace.preferences';

export function normalizePreferences(value) {
  const input = value && typeof value === 'object' ? value : {};
  const fontSize = Number(input.fontSize);
  return {
    theme: THEMES.includes(input.theme) ? input.theme : DEFAULT_PREFERENCES.theme,
    fontSize: Number.isFinite(fontSize) ? Math.max(18, Math.min(32, Math.round(fontSize))) : DEFAULT_PREFERENCES.fontSize,
    sound: typeof input.sound === 'boolean' ? input.sound : DEFAULT_PREFERENCES.sound,
  };
}
export function readPreferences(storage) {
  try { return normalizePreferences(JSON.parse(storage.getItem(PREFERENCES_KEY) || 'null')); }
  catch { return { ...DEFAULT_PREFERENCES }; }
}
export function savePreferences(storage, preferences) {
  try { storage.setItem(PREFERENCES_KEY, JSON.stringify(normalizePreferences(preferences))); return true; }
  catch { return false; }
}
