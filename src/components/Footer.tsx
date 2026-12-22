import { PROFILE_DATA } from '../data/profileData';

interface FooterProps {
  onNavigateHome: (sectionId?: string) => void;
}

export function Footer({ onNavigateHome }: FooterProps) {
  return (
    <footer className="bg-[var(--canvas-veil)] border-t border-[var(--line)] transition-colors">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-24 sm:pb-10 lg:pr-44 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="text-sm text-[var(--ink-muted)]">
          <span className="font-display font-semibold text-[var(--ink)]">
            {PROFILE_DATA.name}
          </span>
          <span aria-hidden="true" className="mx-2 text-[var(--line-strong)]">
            ·
          </span>
          <span>Thank you for visiting</span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-[var(--ink-muted)]"
        >
          <a
            href="#profile-info"
            onClick={(event) => {
              event.preventDefault();
              onNavigateHome('profile-info');
            }}
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            Profile
          </a>
          <a
            href="#about"
            onClick={(event) => {
              event.preventDefault();
              onNavigateHome('about');
            }}
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            About
          </a>
          <a
            href="#skills"
            onClick={(event) => {
              event.preventDefault();
              onNavigateHome('skills');
            }}
            className="hover:text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            Skills
          </a>
          <a
            href="#connect"
            onClick={(event) => {
              event.preventDefault();
              onNavigateHome('connect');
            }}
            className="text-[var(--accent)] hover:underline underline-offset-4 font-medium transition-colors whitespace-nowrap"
          >
            Contact Avoxx
          </a>
        </nav>
      </div>
    </footer>
  );
}
