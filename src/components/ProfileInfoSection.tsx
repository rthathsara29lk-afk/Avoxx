import { Calendar, Code2, Layers, Shield, User, Users } from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';
import { formatBirthdaySubtitle } from '../utils/profile';

export function ProfileInfoSection() {
  const birthdaySubtitle = formatBirthdaySubtitle(
    PROFILE_DATA.birthdayMonth,
    PROFILE_DATA.birthdayDay,
  );

  const items = [
    {
      label: 'Name',
      value: PROFILE_DATA.name,
      note: 'Personal profile',
      icon: User,
    },
    {
      label: 'Known As',
      value: PROFILE_DATA.handle,
      note: 'Online handle',
      icon: Shield,
    },
    {
      label: 'Birthday',
      value: PROFILE_DATA.birthdayLabel,
      note: birthdaySubtitle,
      icon: Calendar,
    },
    {
      label: 'Channels Admin',
      value: `${PROFILE_DATA.adminChannelsCount}+ Channels`,
      note: 'Active administration',
      icon: Users,
    },
    {
      label: 'Channels Owned',
      value: `${PROFILE_DATA.ownedChannelsCount} Channels`,
      note: 'Founder & owner',
      icon: Layers,
    },
    {
      label: 'Core Skills',
      value: `${PROFILE_DATA.skills.length} Disciplines`,
      note: 'Security · Dev · Creative',
      icon: Code2,
    },
  ];

  return (
    <section
      id="profile-info"
      aria-labelledby="profile-info-heading"
      className="scroll-mt-16 py-16 lg:py-20 bg-[var(--surface-alt-veil)] border-b border-[var(--line)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-medium text-[var(--accent)] mb-2">
              Quick Overview
            </p>
            <h2
              id="profile-info-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]"
            >
              Profile <span className="theme-gradient-text">Information</span>
            </h2>
          </div>
          <p className="text-sm text-[var(--ink-muted)] max-w-md">
            Everything at a glance—who I am, my core disciplines, and the
            communities I run.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="theme-card-glow flex items-start gap-4 p-5 rounded-2xl bg-[var(--surface-glass)] border border-[var(--line)]"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--surface-elevated)] border border-[var(--line-strong)] text-[var(--accent)] shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-[var(--ink-muted)]">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-display text-xl font-bold text-[var(--ink)] tabular-nums truncate">
                    {item.value}
                  </dd>
                  <p className="mt-0.5 text-xs text-[var(--ink-muted)] truncate">
                    {item.note}
                  </p>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
