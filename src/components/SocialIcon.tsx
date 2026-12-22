import type { SocialPlatformId } from '../data/profileData';

interface SocialIconProps {
  platform: SocialPlatformId;
  className?: string;
}

export function SocialIcon({ platform, className = 'w-5 h-5' }: SocialIconProps) {
  switch (platform) {
    case 'telegram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M21.93 4.24a1.2 1.2 0 0 0-1.3-.18L2.64 11.42a1.15 1.15 0 0 0 .08 2.16l4.64 1.56 1.77 5.38a1 1 0 0 0 1.65.41l2.7-2.55 4.92 3.63a1.2 1.2 0 0 0 1.88-.72l2.9-15.65a1.2 1.2 0 0 0-.25-1.4ZM8.62 14.37l9.28-5.73a.25.25 0 0 1 .3.4l-7.72 7.03-.31 3.16-1.55-4.86Z" />
        </svg>
      );

    case 'youtube':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15.1V8.9l5.2 3.1L10 15.1Z" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2-2.75V9.4a6.34 6.34 0 1 0 5.44 6.27V8.73a8.16 8.16 0 0 0 4.77 1.52V6.82a4.8 4.8 0 0 1-.99-.13Z" />
        </svg>
      );

    case 'facebook':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M13.5 21v-8.1h2.72l.41-3.16H13.5V7.72c0-.91.26-1.54 1.57-1.54h1.68V3.35A22.2 22.2 0 0 0 14.3 3.2c-2.42 0-4.08 1.48-4.08 4.2v2.34H7.5v3.16h2.72V21h3.28Z" />
        </svg>
      );

    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      );
  }
}
