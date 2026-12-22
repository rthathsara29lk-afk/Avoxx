import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';

interface HeaderProps {
  onNavigateHome: (sectionId?: string) => void;
}

const HOME_LINKS = [
  { id: 'profile-info', label: 'Profile' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'communities', label: 'Communities' },
];

export function Header({ onNavigateHome }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--line)] transition-colors"
      style={{ backgroundColor: 'var(--header-bg)' }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome('top');
          }}
          className="font-display text-xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
        >
          {PROFILE_DATA.name}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-muted)]"
        >
          {HOME_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                onNavigateHome(link.id);
              }}
              className="whitespace-nowrap shrink-0 hover:text-[var(--ink)] hover:underline underline-offset-8 decoration-[var(--accent)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome('connect');
            }}
            className="hidden sm:inline-flex items-center justify-center theme-cta px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 min-h-[38px]"
          >
            Contact Avoxx
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 flex flex-col gap-1"
        >
          {HOME_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(event) => {
                event.preventDefault();
                setMobileMenuOpen(false);
                onNavigateHome(link.id);
              }}
              className="py-3 px-2 text-base font-medium text-[var(--ink)] hover:text-[var(--accent)] border-b border-[var(--line)] last:border-b-0 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome('connect');
            }}
            className="theme-cta mt-3 w-full inline-flex items-center justify-center py-3 px-4 text-sm font-semibold rounded-lg min-h-[44px]"
          >
            Contact Avoxx
          </button>
        </nav>
      )}
    </header>
  );
}
