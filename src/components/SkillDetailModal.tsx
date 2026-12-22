import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { SkillItem } from '../data/profileData';

interface SkillDetailModalProps {
  skill: SkillItem | null;
  onClose: () => void;
}

export function SkillDetailModal({ skill, onClose }: SkillDetailModalProps) {
  useEffect(() => {
    if (!skill) return;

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
  }, [skill, onClose]);

  if (!skill) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[var(--accent)]">
              {skill.categoryLabel}
            </p>
            <h2
              id="skill-modal-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]"
            >
              {skill.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close skill details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-elevated)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          {skill.description}
        </p>

        <div className="mt-6 pt-5 border-t border-[var(--line)]">
          <h3 className="text-xs font-semibold text-[var(--ink)] mb-3">
            Key Focus Areas
          </h3>
          <ul className="space-y-2.5 text-sm text-[var(--ink-muted)]">
            {skill.highlights.map((item) => (
              <li key={item} className="flex items-baseline gap-2.5">
                <span aria-hidden="true" className="text-[var(--accent)]">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="theme-cta px-5 py-2.5 text-sm font-semibold rounded-lg min-h-[42px]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
