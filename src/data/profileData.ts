export type SkillCategory = 'security' | 'development' | 'creative';

export type SkillFilter = 'all' | SkillCategory;

export type SocialPlatformId =
  | 'telegram'
  | 'youtube'
  | 'tiktok'
  | 'facebook'
  | 'github';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  categoryLabel: string;
  shortNote: string;
  description: string;
  highlights: string[];
}

export interface SocialLinkItem {
  id: SocialPlatformId;
  platform: string;
  handle: string;
  url: string;
  description: string;
  ctaLabel: string;
  brandColor: string;
}

export interface ProfileData {
  appName: string;
  name: string;
  handle: string;
  birthdayLabel: string;
  birthdayMonth: number;
  birthdayDay: number;
  adminChannelsCount: number;
  ownedChannelsCount: number;
  greeting: string;
  introHeading: string;
  introSummary: string;
  closingNote: string;
  photoSrc: string;
  photoAlt: string;
  contactVideoSrc: string;
  contactVideoLabel: string;
  skills: SkillItem[];
  socialLinks: SocialLinkItem[];
}

export const CATEGORY_LABELS: Record<SkillFilter, string> = {
  all: 'All',
  security: 'Security & Systems',
  development: 'Development & Data',
  creative: 'Creative & Media',
};

export const PROFILE_DATA: ProfileData = {
  appName: 'Ravindu',
  name: 'Ravindu',
  handle: 'Avoxx',
  birthdayLabel: 'August 29',
  birthdayMonth: 8,
  birthdayDay: 29,
  adminChannelsCount: 200,
  ownedChannelsCount: 24,
  greeting: 'Hello There',
  introHeading: 'Just a few words about myself',
  introSummary:
    'I put this page together so friends who do not know the details about me can quickly see what I work on, what I study, and the online communities I help run.',
  closingNote:
    'This page is for friends who do not know the details about me yet. Thank you for stopping by.',
  photoSrc: '/assets/aistudio/1797856332299_f49c1007.jpg',
  photoAlt:
    'AVOXX banner artwork showing a hooded figure typing on a laptop beside a glowing cyan dragon graphic',
  contactVideoSrc: '/assets/aistudio/animation.gif_3ac0ff1b.mp4',
  contactVideoLabel:
    'Animated cyberpunk rainy city street loop playing for Ravindu',
  skills: [
    {
      id: 'programming',
      name: 'Programming',
      category: 'development',
      categoryLabel: 'Development & Data',
      shortNote: 'Scripting, logic & software building',
      description:
        'Writing clean scripts and practical programs with a strong focus on Python, automation, problem-solving, and structured code.',
      highlights: ['Python scripting & utilities', 'Automation workflows', 'Logic & debugging'],
    },
    {
      id: 'database',
      name: 'Database',
      category: 'development',
      categoryLabel: 'Development & Data',
      shortNote: 'Data modeling & storage systems',
      description:
        'Organizing structured information cleanly so apps, bots, and channels can store, retrieve, and maintain records reliably.',
      highlights: ['Schema design', 'Structured record management', 'Reliable lookups'],
    },
    {
      id: 'networking',
      name: 'Networking',
      category: 'security',
      categoryLabel: 'Security & Systems',
      shortNote: 'Protocols, routing & connectivity',
      description:
        'Understanding how devices, packets, ports, and services communicate across local networks and the wider internet.',
      highlights: ['Core network protocols', 'Connectivity diagnostics', 'Traffic analysis basics'],
    },
    {
      id: 'sql',
      name: 'SQL',
      category: 'development',
      categoryLabel: 'Development & Data',
      shortNote: 'Structured queries & data handling',
      description:
        'Querying, filtering, and managing relational databases with structured SQL statements for accurate data workflows.',
      highlights: ['Relational queries & joins', 'Data filtering & sorting', 'Database maintenance'],
    },
    {
      id: 'comptia-pentest-plus',
      name: 'CompTIA PenTest+',
      category: 'security',
      categoryLabel: 'Security & Systems',
      shortNote: 'Penetration testing & assessment',
      description:
        'Focused on structured penetration testing concepts, vulnerability assessment, scoping, and security reporting.',
      highlights: ['Assessment methodology', 'Vulnerability discovery', 'Security testing mindset'],
    },
    {
      id: 'cybersecurity',
      name: 'Cybersecurity',
      category: 'security',
      categoryLabel: 'Security & Systems',
      shortNote: 'Defensive & offensive security focus',
      description:
        'Exploring how systems are secured, how vulnerabilities arise, and how to keep online communities and platforms safer.',
      highlights: ['Security fundamentals', 'Threat awareness', 'Platform protection'],
    },
    {
      id: 'linux',
      name: 'Linux',
      category: 'security',
      categoryLabel: 'Security & Systems',
      shortNote: 'Command line & system administration',
      description:
        'Comfortable working inside Linux environments for scripting, security exploration, server tasks, and daily workflows.',
      highlights: ['Shell & CLI workflows', 'System configuration', 'Security tooling environment'],
    },
    {
      id: 'malware',
      name: 'Malware',
      category: 'security',
      categoryLabel: 'Security & Systems',
      shortNote: 'Malware study & threat research',
      description:
        'Studying malware behavior and indicators from a research and defense perspective to better recognize and counter threats.',
      highlights: ['Threat behavior study', 'Defensive awareness', 'Safe analysis concepts'],
    },
    {
      id: 'logo-designer',
      name: 'Logo Designer',
      category: 'creative',
      categoryLabel: 'Creative & Media',
      shortNote: 'Brand marks & visual identity',
      description:
        'Designing clean logos, badges, and recognizable visual marks tailored for channels, creators, and personal pages.',
      highlights: ['Custom emblems & marks', 'Channel branding', 'High-contrast visuals'],
    },
    {
      id: 'photo-video-editor',
      name: 'Photo & Video Editor',
      category: 'creative',
      categoryLabel: 'Creative & Media',
      shortNote: 'Visual retouching & motion edits',
      description:
        'Editing photos, banners, and video clips to deliver polished visuals ready for channels and social sharing.',
      highlights: ['Banner & photo retouching', 'Video trimming & pacing', 'Clean visual presentation'],
    },
    {
      id: 'web-developer',
      name: 'Web Developer',
      category: 'development',
      categoryLabel: 'Development & Data',
      shortNote: 'Modern responsive websites',
      description:
        'Building responsive, fast websites and personal profile pages that stay readable across desktop and mobile screens.',
      highlights: ['Responsive layouts', 'Interactive UI components', 'Clean front-end structure'],
    },
    {
      id: 'bot-developing',
      name: 'Bot Developing',
      category: 'development',
      categoryLabel: 'Development & Data',
      shortNote: 'Chat & channel automation bots',
      description:
        'Developing helpful bots that automate repetitive tasks, moderation workflows, and member utilities across busy channels.',
      highlights: ['Channel automation', 'Moderation helpers', 'Custom bot commands'],
    },
  ],
  socialLinks: [
    {
      id: 'telegram',
      platform: 'Telegram',
      handle: '@avoxx23',
      url: 'https://t.me/avoxx23',
      description: 'Direct chat, updates, and community channels on Telegram.',
      ctaLabel: 'Open Telegram',
      brandColor: '#26A5E4',
    },
    {
      id: 'youtube',
      platform: 'YouTube',
      handle: '@thathsara23',
      url: 'https://www.youtube.com/@thathsara23',
      description: 'Videos, edits, and creative uploads on YouTube.',
      ctaLabel: 'Visit YouTube',
      brandColor: '#FF2D2D',
    },
    {
      id: 'tiktok',
      platform: 'TikTok',
      handle: '@avoxx4',
      url: 'https://www.tiktok.com/@avoxx4?_r=1&_t=ZS-9CQTgw4jlOG',
      description: 'Short clips, edits, and daily posts on TikTok.',
      ctaLabel: 'Follow on TikTok',
      brandColor: '#25F4EE',
    },
    {
      id: 'facebook',
      platform: 'Facebook',
      handle: 'Avoxx',
      url: 'https://www.facebook.com/share/1JwWBJUXbh/',
      description: 'Connect and stay in touch through Facebook.',
      ctaLabel: 'Open Facebook',
      brandColor: '#3B82F6',
    },
    {
      id: 'github',
      platform: 'GitHub',
      handle: 'rthathsara29lk-afk',
      url: 'https://github.com/rthathsara29lk-afk',
      description: 'Projects, scripts, bots, and code repositories on GitHub.',
      ctaLabel: 'View GitHub',
      brandColor: '#C084FC',
    },
  ],
};

export const MARQUEE_ITEMS = PROFILE_DATA.skills.map((skill) => skill.name);
