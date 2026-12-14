/** Canonical built-in skin identifiers. */
export const THEME_NAMES = ['modern', 'classic', 'metro', 'simple', 'tuber', 'venom', 'ruclassic'] as const;
export type ThemeName = 'modern' | 'classic' | 'metro' | 'simple' | 'tuber' | 'venom' | 'ruclassic';

export function normalizeTheme(name: unknown): ThemeName {
  return THEME_NAMES.includes(name as ThemeName) ? name as ThemeName : 'venom';
}
