export type FontColorChoice =
  | 'default'
  | 'green'
  | 'red'
  | 'blue'
  | 'cyan'
  | 'gold'
  | 'purple';

export interface FontColorOption {
  id: FontColorChoice;
  label: string;
  swatch: string;
}

export const FONT_COLOR_STORAGE_KEY = 'ravindu-font-color';

export const FONT_COLOR_OPTIONS: FontColorOption[] = [
  { id: 'default', label: 'Default', swatch: '#eef4f7' },
  { id: 'green', label: 'Green', swatch: '#4ade80' },
  { id: 'red', label: 'Red', swatch: '#fb7185' },
  { id: 'blue', label: 'Blue', swatch: '#60a5fa' },
  { id: 'cyan', label: 'Cyan', swatch: '#22d3ee' },
  { id: 'gold', label: 'Gold', swatch: '#facc15' },
  { id: 'purple', label: 'Purple', swatch: '#e879f9' },
];

const VALID_FONT_COLORS = new Set<string>(FONT_COLOR_OPTIONS.map((opt) => opt.id));

export function isValidFontColor(
  value: string | null | undefined,
): value is FontColorChoice {
  return typeof value === 'string' && VALID_FONT_COLORS.has(value);
}

export function normalizeFontColor(
  value: string | null | undefined,
  fallback: FontColorChoice = 'default',
): FontColorChoice {
  return isValidFontColor(value) ? value : fallback;
}
