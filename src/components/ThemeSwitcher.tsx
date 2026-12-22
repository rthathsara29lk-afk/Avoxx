import {
  Monitor,
  Music,
  Palette,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FONT_COLOR_OPTIONS,
  type FontColorChoice,
} from '../utils/fontColor';
import { THEME_OPTIONS, type ThemeChoice } from '../utils/theme';

interface ThemeSwitcherProps {
  activeTheme: ThemeChoice;
  activeFontColor: FontColorChoice;
  systemPrefersDark: boolean;
  musicEnabled: boolean;
  musicPlaying: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  onSelectTheme: (theme: ThemeChoice) => void;
  onSelectFontColor: (color: FontColorChoice) => void;
  onToggleMusic: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleSfx: () => void;
}

export function ThemeSwitcher({
  activeTheme,
  activeFontColor,
  systemPrefersDark,
  musicEnabled,
  musicPlaying,
  musicVolume,
  sfxEnabled,
  onSelectTheme,
  onSelectFontColor,
  onToggleMusic,
  onVolumeChange,
  onToggleSfx,
}: ThemeSwitcherProps) {
  return (
    <div className="border-b border-[var(--line)] bg-[var(--surface-alt-veil)] transition-colors">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2.5 space-y-2.5">
        {/* Row 1: Theme color mix + Audio Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] mr-1 shrink-0">
              <Palette className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Theme</span>
            </span>

            <div
              role="group"
              aria-label="Choose website theme color mix"
              className="flex flex-wrap items-center gap-1.5"
            >
              {THEME_OPTIONS.map((option) => {
                const isActive = activeTheme === option.id;
                const label =
                  option.id === 'system'
                    ? `System (${systemPrefersDark ? 'Dark' : 'Light'})`
                    : option.label;

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectTheme(option.id)}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                      isActive
                        ? 'bg-[var(--surface-elevated)] border-[var(--accent)] text-[var(--ink)]'
                        : 'bg-transparent border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] hover:bg-[var(--surface)]'
                    }`}
                  >
                    {option.id === 'system' ? (
                      <Monitor className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full shrink-0 border border-white/25"
                        style={{ backgroundImage: option.swatch }}
                      />
                    )}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Background music + Click sound effect controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={musicEnabled}
              onClick={onToggleMusic}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                musicEnabled
                  ? 'border-[var(--accent)] bg-[var(--surface-elevated)] text-[var(--ink)]'
                  : 'border-[var(--line)] bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
              }`}
            >
              <Music
                className={`w-3.5 h-3.5 ${
                  musicPlaying ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                }`}
                aria-hidden="true"
              />
              <span>
                Music: {musicEnabled ? (musicPlaying ? 'Playing' : 'Ready') : 'Off'}
              </span>
            </button>

            {musicEnabled && (
              <label className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink-muted)] min-h-[32px]">
                <span className="sr-only">Background music volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVolume}
                  onChange={(event) =>
                    onVolumeChange(Number.parseFloat(event.target.value))
                  }
                  aria-label="Music volume"
                  className="w-16 sm:w-20 accent-[var(--accent)] cursor-pointer"
                />
              </label>
            )}

            <button
              type="button"
              aria-pressed={sfxEnabled}
              onClick={onToggleSfx}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                sfxEnabled
                  ? 'border-[var(--accent)] bg-[var(--surface-elevated)] text-[var(--ink)]'
                  : 'border-[var(--line)] bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
              }`}
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
              )}
              <span>Click SFX: {sfxEnabled ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Font Color Style Picker */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--line)]/60">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] mr-1 shrink-0">
            <Type className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>Font Color</span>
          </span>

          <div
            role="group"
            aria-label="Choose website font color"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FONT_COLOR_OPTIONS.map((option) => {
              const isActive = activeFontColor === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectFontColor(option.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 min-h-[30px] ${
                    isActive
                      ? 'bg-[var(--surface-elevated)] border-[var(--accent)] text-[var(--ink)]'
                      : 'bg-transparent border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--line-strong)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: option.swatch }}
                  />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
