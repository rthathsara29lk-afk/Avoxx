import { PROFILE_DATA } from '../data/profileData';
import { formatBirthdaySubtitle } from '../utils/profile';

export function AboutSection() {
  const birthdaySubtitle = formatBirthdaySubtitle(
    PROFILE_DATA.birthdayMonth,
    PROFILE_DATA.birthdayDay,
  );

  return (
    <section
      id="about"
      className="scroll-mt-16 py-20 lg:py-24 bg-[var(--canvas-veil)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Editorial note */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
              {PROFILE_DATA.introHeading}
            </h2>

            <div className="mt-6 space-y-5 text-base leading-relaxed text-[var(--ink-muted)] max-w-[65ch]">
              <p>
                Hello there—I am{' '}
                <strong className="text-[var(--ink)] font-semibold">
                  {PROFILE_DATA.name}
                </strong>
                . I spend my time exploring cybersecurity, Linux systems,
                networking, and malware research alongside software development,
                databases, SQL, web building, and custom bot development.
              </p>
              <p>
                On the creative side, I also enjoy logo design and photo &amp;
                video editing. Outside of building projects, I help keep active
                online spaces running smoothly—serving as an admin across more
                than{' '}
                <span className="text-[var(--ink)] tabular-nums font-medium">
                  {PROFILE_DATA.adminChannelsCount}+
                </span>{' '}
                channels and owning{' '}
                <span className="text-[var(--ink)] tabular-nums font-medium">
                  {PROFILE_DATA.ownedChannelsCount}
                </span>{' '}
                channels of my own.
              </p>
              <p className="text-[var(--ink)] font-medium">
                {PROFILE_DATA.closingNote}
              </p>
            </div>
          </div>

          {/* Unboxed hairline-ruled quick facts */}
          <div className="lg:col-span-6">
            <div className="border-t border-[var(--line)]">
              <dl className="divide-y divide-[var(--line)]">
                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <dt className="text-sm text-[var(--ink-muted)]">Name</dt>
                  <dd className="text-base font-semibold text-[var(--ink)]">
                    {PROFILE_DATA.name}
                  </dd>
                </div>

                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <dt className="text-sm text-[var(--ink-muted)]">Known As</dt>
                  <dd className="text-base font-semibold text-[var(--accent)]">
                    {PROFILE_DATA.handle}
                  </dd>
                </div>

                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <dt className="text-sm text-[var(--ink-muted)]">Birthday</dt>
                  <dd className="text-base font-semibold text-[var(--ink)] sm:text-right">
                    <span>{PROFILE_DATA.birthdayLabel}</span>
                    <span className="ml-2 text-xs font-normal text-[var(--ink-muted)] tabular-nums">
                      ({birthdaySubtitle})
                    </span>
                  </dd>
                </div>

                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <dt className="text-sm text-[var(--ink-muted)]">Focus Areas</dt>
                  <dd className="text-base text-[var(--ink)] sm:text-right">
                    Cybersecurity · Development · Creative Media
                  </dd>
                </div>

                <div className="py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <dt className="text-sm text-[var(--ink-muted)]">
                    Channels Managed
                  </dt>
                  <dd className="text-base text-[var(--ink)] tabular-nums sm:text-right">
                    {PROFILE_DATA.adminChannelsCount}+ Admin ·{' '}
                    {PROFILE_DATA.ownedChannelsCount} Owned
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
