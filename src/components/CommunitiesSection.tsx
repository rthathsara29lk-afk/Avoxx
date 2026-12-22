import { PROFILE_DATA } from '../data/profileData';
import { getChannelRatio } from '../utils/profile';

export function CommunitiesSection() {
  const ratio = getChannelRatio(
    PROFILE_DATA.ownedChannelsCount,
    PROFILE_DATA.adminChannelsCount,
  );

  return (
    <section
      id="communities"
      className="scroll-mt-16 py-20 lg:py-24 bg-[var(--canvas-veil)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]">
            Channels &amp; Communities
          </h2>
          <p className="mt-3 text-base text-[var(--ink-muted)] leading-relaxed">
            Alongside coding, security, and design, I stay active managing and
            building online channel communities.
          </p>
        </div>

        {/* Two balanced panels */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 border border-[var(--line)] rounded-2xl overflow-hidden bg-[var(--surface-glass)] divide-y md:divide-y-0 md:divide-x divide-[var(--line)]">
          <div className="p-8 sm:p-10">
            <p className="text-sm font-medium text-[var(--ink-muted)]">
              Community Administration
            </p>
            <p className="mt-3 font-display text-5xl sm:text-6xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.adminChannelsCount}+
            </p>
            <p className="mt-2 text-lg font-semibold theme-gradient-text">
              Admin in 200+ Channels
            </p>
            <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-md">
              Trusted with moderation, channel safety, bot automation, and daily
              administration across more than two hundred active channels.
            </p>
          </div>

          <div className="p-8 sm:p-10">
            <p className="text-sm font-medium text-[var(--ink-muted)]">
              Independent Ownership
            </p>
            <p className="mt-3 font-display text-5xl sm:text-6xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
              {PROFILE_DATA.ownedChannelsCount}
            </p>
            <p className="mt-2 text-lg font-semibold theme-gradient-text">
              Owner of 24 Channels
            </p>
            <p className="mt-4 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-md">
              Founder and owner of twenty-four dedicated channels—shaped with
              custom branding, structured rules, and steady community support.
            </p>
          </div>
        </div>

        {/* Proportional ratio bar */}
        <div className="mt-8 pt-6 border-t border-[var(--line)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="text-[var(--ink)] font-medium">
              Channel Role Breakdown
            </span>
            <span className="text-[var(--ink-muted)] tabular-nums">
              {PROFILE_DATA.adminChannelsCount}+ Admin ({ratio.adminPercent}%)
              <span aria-hidden="true" className="mx-2 text-[var(--line-strong)]">
                ·
              </span>
              {PROFILE_DATA.ownedChannelsCount} Owned ({ratio.ownedPercent}%)
            </span>
          </div>

          <div
            role="img"
            aria-label={`Channel roles breakdown: ${ratio.adminPercent}% administered (${PROFILE_DATA.adminChannelsCount}+ channels) and ${ratio.ownedPercent}% owned (${PROFILE_DATA.ownedChannelsCount} channels)`}
            className="mt-3 h-3 w-full rounded-full overflow-hidden bg-[var(--surface-elevated)] flex"
          >
            <div
              className="h-full transition-colors"
              style={{
                width: `${ratio.adminPercent}%`,
                backgroundColor: 'var(--accent-bar-muted)',
              }}
            />
            <div
              className="h-full theme-divider-bar"
              style={{ width: `${ratio.ownedPercent}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-6 text-xs text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: 'var(--accent-bar-muted)' }}
              />
              <span>Admin Roles ({PROFILE_DATA.adminChannelsCount}+)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-sm theme-divider-bar"
              />
              <span>Owned Channels ({PROFILE_DATA.ownedChannelsCount})</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
