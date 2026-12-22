export type ThemeChoice =
  | 'green-mix'
  | 'red-mix'
  | 'blue-mix'
  | 'neon-mix'
  | 'system';

export type ResolvedTheme =
  | 'green-mix'
  | 'red-mix'
  | 'blue-mix'
  | 'neon-mix'
  | 'system-light'
  | 'system-dark';

export interface ThemeOption {
  id: ThemeChoice;
  label: string;
  swatch: string;
}

export const THEME_STORAGE_KEY = 'ravindu-theme';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'green-mix',
    label: 'Green Mix',
    swatch: 'linear-gradient(135deg, #34d399 0%, #10b981 50%, #22d3ee 100%)',
  },
  {
    id: 'red-mix',
    label: 'Red Mix',
    swatch: 'linear-gradient(135deg, #fb7185 0%, #e11d48 50%, #fb923c 100%)',
  },
  {
    id: 'blue-mix',
    label: 'Blue Mix',
    swatch: 'linear-gradient(135deg, #38bdf8 0%, #3b82f6 50%, #818cf8 100%)',
  },
  {
    id: 'neon-mix',
    label: 'Neon Mix',
    swatch: 'linear-gradient(135deg, #22d3ee 0%, #e879f9 55%, #34d399 100%)',
  },
  {
    id: 'system',
    label: 'System',
    swatch: 'linear-gradient(135deg, #0f766e 0%, #3bd4cb 50%, #f3f7fa 100%)',
  },
];

const VALID_THEME_IDS = new Set<string>(THEME_OPTIONS.map((opt) => opt.id));

export function isValidThemeChoice(value: string | null | undefined): value is ThemeChoice {
  return typeof value === 'string' && VALID_THEME_IDS.has(value);
}

export function normalizeThemeChoice(
  value: string | null | undefined,
  fallback: ThemeChoice = 'neon-mix',
): ThemeChoice {
  return isValidThemeChoice(value) ? value : fallback;
}

export function resolveTheme(
  choice: ThemeChoice,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (choice === 'system') {
    return systemPrefersDark ? 'system-dark' : 'system-light';
  }
  return choice;
}

export function getThemeMode(resolved: ResolvedTheme): 'light' | 'dark' {
  return resolved === 'system-light' ? 'light' : 'dark';
}
