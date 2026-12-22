import { useState } from 'react';
import { Shield } from 'lucide-react';

interface AvoxxArtworkProps {
  src: string;
  alt: string;
  className?: string;
}

export function AvoxxArtwork({ src, alt, className = '' }: AvoxxArtworkProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[var(--surface)] via-[var(--surface-elevated)] to-[var(--canvas)] text-center p-6 ${className}`}
      >
        <Shield className="w-10 h-10 text-[var(--accent)] mb-3" strokeWidth={1.5} />
        <p className="font-display text-2xl font-bold tracking-tight text-[var(--ink)]">
          AVOXX
        </p>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">Ravindu</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
