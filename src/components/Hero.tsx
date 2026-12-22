import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { MARQUEE_ITEMS, PROFILE_DATA } from '../data/profileData';
import { AvoxxArtwork } from './AvoxxArtwork';

interface HeroProps {
  onOpenLightbox: () => void;
  onNavigateContact: () => void;
}

export function Hero({ onOpenLightbox, onNavigateContact }: HeroProps) {
  const repeatedMarquee = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section
      id="top"
      className="theme-ambient relative bg-[var(--canvas-veil)] overflow-x-clip transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        {/* Split-screen hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left column: Typographic hierarchy */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-sm font-medium text-[var(--accent)] tracking-wide mb-4">
              {PROFILE_DATA.greeting}
            </p>

            <h1 className="font-display font-bold text-[var(--ink)] tracking-tight leading-[1.06] text-[clamp(2.5rem,5vw,4.25rem)]">
              I am{' '}
              <span className="theme-gradient-text">{PROFILE_DATA.name}.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--ink-muted)] max-w-xl">
              {PROFILE_DATA.introSummary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onNavigateContact}
                className="theme-cta inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>Contact Avoxx</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href="#skills"
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-[var(--ink)] bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--accent)] hover:bg-[var(--surface-elevated)] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                Explore Skills
              </a>
            </div>
          </div>

          {/* Right column: Uploaded AVOXX photo in exact 3:2 ratio */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <button
              type="button"
              onClick={onOpenLightbox}
              aria-label="Open full-size AVOXX banner artwork"
              className="theme-artwork-frame group relative block w-full aspect-[3/2] rounded-2xl overflow-hidden border border-[var(--line)] hover:border-[var(--accent)] bg-[var(--surface)] text-left transition-colors"
            >
              <AvoxxArtwork
                src={PROFILE_DATA.photoSrc}
                alt={PROFILE_DATA.photoAlt}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/80 text-xs font-medium text-white border border-white/20 opacity-90 group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>View photo</span>
              </span>
            </button>
          </div>
        </div>

        {/* Full-width 4-column key facts row directly below hero split */}
        <dl className="mt-12 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--line)]">
          <div className="py-6 pr-5 lg:pr-6">
            <dt className="text-xs font-medium text-[var(--ink-muted)]">
              Channels Admin
            </dt>
            <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.adminChannelsCount}+
            </dd>
          </div>

          <div className="py-6 pl-5 lg:px-6 border-l border-[var(--line)]">
            <dt className="text-xs font-medium text-[var(--ink-muted)]">
              Channels Owned
            </dt>
            <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.ownedChannelsCount}
            </dd>
          </div>

          <div className="py-6 pr-5 lg:px-6 border-t lg:border-t-0 lg:border-l border-[var(--line)]">
            <dt className="text-xs font-medium text-[var(--ink-muted)]">
              Core Disciplines
            </dt>
            <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.skills.length}
            </dd>
          </div>

          <div className="py-6 pl-5 lg:pl-6 border-t border-l lg:border-t-0 border-[var(--line)]">
            <dt className="text-xs font-medium text-[var(--ink-muted)]">
              Birthday
            </dt>
            <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.birthdayLabel}
            </dd>
          </div>
        </dl>
      </div>

      {/* Subtle marquee text divider */}
      <div
        aria-hidden="true"
        className="marquee-wrapper border-b border-[var(--line)] bg-[var(--surface-alt-veil)] py-3.5 overflow-hidden select-none"
      >
        <div className="marquee-track text-sm text-[var(--ink-muted)] tracking-wide">
          {repeatedMarquee.map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center">
              <span className="px-5 whitespace-nowrap">{item}</span>
              <span className="text-[var(--accent)]">·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
