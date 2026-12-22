import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';
import { AvoxxArtwork } from './AvoxxArtwork';

interface ProfileCardModalProps {
  open: boolean;
  onNavigateContact: () => void;
  onClose: () => void;
}

export function ProfileCardModal({
  open,
  onNavigateContact,
  onClose,
}: ProfileCardModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-card-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] overflow-hidden"
      >
        <div className="relative aspect-[3/2] border-b border-[var(--line)]">
          <AvoxxArtwork
            src={PROFILE_DATA.photoSrc}
            alt={PROFILE_DATA.photoAlt}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile card"
            className="absolute top-3 right-3 inline-flex items-center justify-center w-10 h-10 rounded-lg bg-black/80 border border-white/25 text-white hover:bg-black transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="profile-card-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]"
            >
              {PROFILE_DATA.name}
            </h2>
          </div>

          <p className="mt-2 text-sm text-[var(--ink-muted)]">
            Birthday: {PROFILE_DATA.birthdayLabel}
            <span aria-hidden="true" className="mx-2 text-[var(--line-strong)]">
              ·
            </span>
            Admin in {PROFILE_DATA.adminChannelsCount}+ Channels
            <span aria-hidden="true" className="mx-2 text-[var(--line-strong)]">
              ·
            </span>
            Owner of {PROFILE_DATA.ownedChannelsCount} Channels
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[var(--ink-muted)] border-t border-[var(--line)] pt-5">
            {PROFILE_DATA.skills.map((skill) => skill.name).join(' · ')}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigateContact();
              }}
              className="theme-cta inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg min-h-[42px]"
            >
              <span>Contact Avoxx</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent)] rounded-lg transition-colors min-h-[42px]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
