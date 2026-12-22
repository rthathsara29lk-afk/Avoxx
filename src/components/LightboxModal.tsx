import { useEffect } from 'react';
import { X } from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';
import { AvoxxArtwork } from './AvoxxArtwork';

interface LightboxModalProps {
  open: boolean;
  onClose: () => void;
}

export function LightboxModal({ open, onClose }: LightboxModalProps) {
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
      aria-labelledby="lightbox-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/88"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-5xl rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[var(--line)]">
          <div>
            <h2
              id="lightbox-title"
              className="font-display text-lg font-semibold text-[var(--ink)]"
            >
              AVOXX Banner Artwork
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              {PROFILE_DATA.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-[var(--canvas)] flex items-center justify-center p-3 sm:p-5">
          <div className="w-full aspect-[3/2] max-h-[75vh] overflow-hidden rounded-xl border border-[var(--line)]">
            <AvoxxArtwork
              src={PROFILE_DATA.photoSrc}
              alt={PROFILE_DATA.photoAlt}
              className="w-full h-full object-contain bg-[#070A0D]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
