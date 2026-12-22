import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CommunitiesSection } from './components/CommunitiesSection';
import { ConnectSection } from './components/ConnectSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LightboxModal } from './components/LightboxModal';
import { MrAvoxxChat } from './components/MrAvoxxChat';
import { ProfileCardModal } from './components/ProfileCardModal';
import { ProfileInfoSection } from './components/ProfileInfoSection';
import { SkillDetailModal } from './components/SkillDetailModal';
import { SkillsSection } from './components/SkillsSection';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { ThreeBackground } from './components/ThreeBackground';
import {
  PROFILE_DATA,
  type SkillFilter,
  type SkillItem,
} from './data/profileData';
import { type AppAction } from './utils/chat';
import {
  FONT_COLOR_STORAGE_KEY,
  normalizeFontColor,
  type FontColorChoice,
} from './utils/fontColor';
import {
  BACKGROUND_MUSIC_SRC,
  MUSIC_ENABLED_STORAGE_KEY,
  MUSIC_VOLUME_STORAGE_KEY,
  SFX_ENABLED_STORAGE_KEY,
  clampVolume,
  parseStoredBoolean,
  parseStoredVolume,
  playClickSound,
} from './utils/sound';
import {
  THEME_STORAGE_KEY,
  getThemeMode,
  normalizeThemeChoice,
  resolveTheme,
  type ThemeChoice,
} from './utils/theme';

function getInitialTheme(): ThemeChoice {
  try {
    return normalizeThemeChoice(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'green-mix';
  }
}

function getInitialFontColor(): FontColorChoice {
  try {
    return normalizeFontColor(window.localStorage.getItem(FONT_COLOR_STORAGE_KEY));
  } catch {
    return 'default';
  }
}

function getInitialBool(key: string, fallback: boolean): boolean {
  try {
    return parseStoredBoolean(window.localStorage.getItem(key), fallback);
  } catch {
    return fallback;
  }
}

function getInitialVolume(): number {
  try {
    return parseStoredVolume(
      window.localStorage.getItem(MUSIC_VOLUME_STORAGE_KEY),
      0.35,
    );
  } catch {
    return 0.35;
  }
}

export default function App() {
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>(getInitialTheme);
  const [fontColor, setFontColor] = useState<FontColorChoice>(getInitialFontColor);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() =>
    getInitialBool(MUSIC_ENABLED_STORAGE_KEY, true),
  );
  const [musicVolume, setMusicVolume] = useState<number>(getInitialVolume);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() =>
    getInitialBool(SFX_ENABLED_STORAGE_KEY, true),
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [skillSearch, setSkillSearch] = useState('');

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [profileCardOpen, setProfileCardOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme = resolveTheme(themeChoice, systemPrefersDark);

  useEffect(() => {
    const mode = getThemeMode(resolvedTheme);
    const root = document.documentElement;
    root.setAttribute('data-theme', themeChoice);
    root.setAttribute('data-resolved-theme', resolvedTheme);
    root.setAttribute('data-mode', mode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeChoice);
    } catch {
      // Ignore storage errors
    }
  }, [themeChoice, resolvedTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-color', fontColor);
    try {
      window.localStorage.setItem(FONT_COLOR_STORAGE_KEY, fontColor);
    } catch {
      // Ignore storage errors
    }
  }, [fontColor]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = clampVolume(musicVolume);
    try {
      window.localStorage.setItem(
        MUSIC_VOLUME_STORAGE_KEY,
        String(clampVolume(musicVolume)),
      );
    } catch {
      // Ignore storage errors
    }
  }, [musicVolume]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MUSIC_ENABLED_STORAGE_KEY, String(musicEnabled));
    } catch {
      // Ignore storage errors
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (!musicEnabled) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    let cancelled = false;
    const tryPlay = () => {
      if (cancelled) return;
      audio
        .play()
        .then(() => {
          if (!cancelled) setMusicPlaying(true);
        })
        .catch(() => {
          if (!cancelled) setMusicPlaying(false);
        });
    };

    tryPlay();

    const unlockOnGesture = () => {
      if (!cancelled && audio.paused) {
        tryPlay();
      }
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, [musicEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SFX_ENABLED_STORAGE_KEY, String(sfxEnabled));
    } catch {
      // Ignore storage errors
    }

    if (!sfxEnabled) return;

    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, [role="tab"], [role="button"]',
      );
      if (interactive && !interactive.hasAttribute('disabled')) {
        playClickSound();
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => document.removeEventListener('click', handleGlobalClick, true);
  }, [sfxEnabled]);

  const navigateHome = useCallback((sectionId?: string) => {
    const targetHash =
      sectionId && sectionId !== 'top' ? `#${sectionId}` : '#top';
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.requestAnimationFrame(() => {
      if (!sectionId || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      const audio = audioRef.current;
      if (audio) {
        if (next) {
          audio
            .play()
            .then(() => setMusicPlaying(true))
            .catch(() => setMusicPlaying(false));
        } else {
          audio.pause();
          setMusicPlaying(false);
        }
      }
      return next;
    });
  }, []);

  const handleExecuteActions = useCallback(
    (actions: AppAction[]) => {
      for (const action of actions) {
        switch (action.type) {
          case 'navigate':
            navigateHome(action.section);
            break;
          case 'set_theme':
            setThemeChoice(action.theme);
            break;
          case 'set_font_color':
            setFontColor(action.color);
            break;
          case 'reset_appearance':
            setThemeChoice('green-mix');
            setFontColor('default');
            break;
          case 'set_audio':
            if (typeof action.musicEnabled === 'boolean') {
              setMusicEnabled(action.musicEnabled);
            }
            if (typeof action.sfxEnabled === 'boolean') {
              setSfxEnabled(action.sfxEnabled);
            }
            break;
          case 'filter_skills':
            setSkillFilter(action.category);
            setSkillSearch(action.query ?? '');
            navigateHome('skills');
            break;
          case 'open_skill': {
            const match = PROFILE_DATA.skills.find(
              (item) => item.id === action.skillId,
            );
            if (match) {
              setSelectedSkill(match);
            }
            break;
          }
          case 'open_photo_viewer':
            setLightboxOpen(true);
            break;
          case 'open_profile_card':
            setProfileCardOpen(true);
            break;
        }
      }
    },
    [navigateHome],
  );

  return (
    <div className="relative min-h-screen text-[var(--ink)] flex flex-col transition-colors">
      {/* Interactive 3D WebGL Background */}
      <ThreeBackground resolvedTheme={resolvedTheme} />

      <div className="relative z-10 flex-1 flex flex-col">
      {/* Background music loop */}
      <audio
        ref={audioRef}
        src={BACKGROUND_MUSIC_SRC}
        loop
        preload="auto"
        onPlay={() => setMusicPlaying(true)}
        onPause={() => setMusicPlaying(false)}
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold theme-cta"
      >
        Skip to content
      </a>

      <Header onNavigateHome={navigateHome} />

      <ThemeSwitcher
        activeTheme={themeChoice}
        activeFontColor={fontColor}
        systemPrefersDark={systemPrefersDark}
        musicEnabled={musicEnabled}
        musicPlaying={musicPlaying}
        musicVolume={musicVolume}
        sfxEnabled={sfxEnabled}
        onSelectTheme={setThemeChoice}
        onSelectFontColor={setFontColor}
        onToggleMusic={handleToggleMusic}
        onVolumeChange={(v) => setMusicVolume(clampVolume(v))}
        onToggleSfx={() => setSfxEnabled((prev) => !prev)}
      />

      <main id="main-content" className="flex-1">
        <Hero
          onOpenLightbox={() => setLightboxOpen(true)}
          onNavigateContact={() => navigateHome('connect')}
        />
        <ProfileInfoSection />
        <AboutSection />
        <SkillsSection
          onSelectSkill={setSelectedSkill}
          activeFilter={skillFilter}
          searchQuery={skillSearch}
          onFilterChange={setSkillFilter}
          onSearchChange={setSkillSearch}
        />
        <CommunitiesSection />
        <ConnectSection
          onOpenProfileCard={() => setProfileCardOpen(true)}
          onOpenChat={() => setChatOpen(true)}
        />
      </main>

      <Footer onNavigateHome={navigateHome} />
      </div>

      <LightboxModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
      <SkillDetailModal
        skill={selectedSkill}
        onClose={() => setSelectedSkill(null)}
      />
      <ProfileCardModal
        open={profileCardOpen}
        onNavigateContact={() => navigateHome('connect')}
        onClose={() => setProfileCardOpen(false)}
      />

      <MrAvoxxChat
        open={chatOpen}
        onToggleOpen={setChatOpen}
        appState={{
          theme: themeChoice,
          fontColor,
          musicEnabled,
          sfxEnabled,
        }}
        onExecuteActions={handleExecuteActions}
      />
    </div>
  );
}
