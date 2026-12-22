import {
  type ProfileData,
  type SkillFilter,
  type SkillItem,
} from '../data/profileData';

export function filterSkills(
  skills: SkillItem[],
  category: SkillFilter,
  query: string,
): SkillItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  return skills.filter((skill) => {
    const matchesCategory = category === 'all' || skill.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      skill.name,
      skill.categoryLabel,
      skill.shortNote,
      skill.description,
      ...skill.highlights,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function getSkillCounts(skills: SkillItem[]): Record<SkillFilter, number> {
  return skills.reduce<Record<SkillFilter, number>>(
    (counts, skill) => {
      counts.all += 1;
      counts[skill.category] += 1;
      return counts;
    },
    {
      all: 0,
      security: 0,
      development: 0,
      creative: 0,
    },
  );
}

export function getDaysUntilBirthday(
  month: number,
  day: number,
  referenceDate: Date = new Date(),
): number {
  const todayUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  let targetYear = referenceDate.getFullYear();
  let birthdayUtc = Date.UTC(targetYear, month - 1, day);

  if (birthdayUtc < todayUtc) {
    targetYear += 1;
    birthdayUtc = Date.UTC(targetYear, month - 1, day);
  }

  return Math.round((birthdayUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export function formatBirthdaySubtitle(
  month: number,
  day: number,
  referenceDate: Date = new Date(),
): string {
  const days = getDaysUntilBirthday(month, day, referenceDate);
  if (days === 0) {
    return 'Birthday is today';
  }
  if (days === 1) {
    return 'In 1 day';
  }
  return `In ${days} days`;
}

export function getChannelRatio(
  ownedCount: number,
  adminCount: number,
): {
  ownedPercent: number;
  adminPercent: number;
  totalRoles: number;
} {
  const safeOwned = Math.max(0, ownedCount);
  const safeAdmin = Math.max(0, adminCount);
  const totalRoles = safeOwned + safeAdmin;

  if (totalRoles === 0) {
    return { ownedPercent: 0, adminPercent: 0, totalRoles: 0 };
  }

  const ownedPercent = Math.round((safeOwned / totalRoles) * 100);
  const adminPercent = 100 - ownedPercent;

  return { ownedPercent, adminPercent, totalRoles };
}

export function formatBioText(profile: ProfileData): string {
  const skillsLine = profile.skills.map((skill) => skill.name).join(' · ');
  const socialLines = profile.socialLinks.map(
    (link) => `${link.platform}: ${link.url}`,
  );

  return [
    `${profile.appName} — ${profile.greeting}, I am ${profile.name}`,
    '',
    `Name: ${profile.name}`,
    `Birthday: ${profile.birthdayLabel}`,
    '',
    'Skills & Focus:',
    skillsLine,
    '',
    'Communities:',
    `Admin in ${profile.adminChannelsCount}+ Channels`,
    `Owner of ${profile.ownedChannelsCount} Channels`,
    '',
    'Contact Details:',
    ...socialLines,
    '',
    profile.closingNote,
  ].join('\n');
}
