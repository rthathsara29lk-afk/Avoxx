import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  IdCard,
  MessageSquare,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';
import { SocialIcon } from './SocialIcon';

interface ConnectSectionProps {
  onOpenProfileCard: () => void;
  onOpenChat: () => void;
}

export function ConnectSection({
  onOpenProfileCard,
  onOpenChat,
}: ConnectSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  async function handleTogglePlay() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  function handleToggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }

  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
      className="scroll-mt-16 py-20 lg:py-24 bg-[var(--surface-alt-veil)] border-t border-[var(--line)] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-glass)] p-6 sm:p-10 lg:p-12">
          {/* Header + action buttons */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--line)]">
            <div>
              <p className="text-sm font-medium text-[var(--accent)] mb-2">
                Reach Out Anytime
              </p>
              <h2
                id="connect-heading"
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ink)]"
              >
                Contact <span className="theme-gradient-text">Avoxx</span>
              </h2>
              <p className="mt-3 text-base text-[var(--ink-muted)] max-w-xl">
                {PROFILE_DATA.closingNote} Choose any platform below to open it
                directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenChat}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[var(--ink)] bg-[var(--surface-elevated)] border border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] rounded-full transition-colors whitespace-nowrap min-h-[42px]"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Ask Mr Avoxx</span>
              </button>

              <button
                type="button"
                onClick={onOpenProfileCard}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] bg-transparent border border-[var(--line-strong)] hover:border-[var(--accent)] rounded-full transition-colors whitespace-nowrap min-h-[42px]"
              >
                <IdCard className="w-4 h-4" aria-hidden="true" />
                <span>Profile Card</span>
              </button>
            </div>
          </div>

          {/* Main grid: Editorial hairline-ruled social rows + Video loop */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Minimalist ruled horizontal row list */}
            <div className="lg:col-span-7 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
              {PROFILE_DATA.socialLinks.map((social, index) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center justify-between gap-4 py-4 px-3 sm:px-4 -mx-1 rounded-lg hover:bg-[var(--surface-elevated)]/85 transition-colors overflow-hidden"
                >
                  {/* Hover left accent stripe */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: social.brandColor }}
                  />

                  <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1 pl-1">
                    <span className="hidden sm:inline-block font-mono text-[11px] text-[var(--ink-muted)]/70 tabular-nums w-5 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span
                      className="inline-flex items-center justify-center w-10 h-10 rounded-full border bg-[var(--surface)] shrink-0 transition-transform duration-200 group-hover:scale-105"
                      style={{
                        color: social.brandColor,
                        borderColor: `color-mix(in srgb, ${social.brandColor} 45%, transparent)`,
                      }}
                    >
                      <SocialIcon platform={social.id} className="w-4 h-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                          {social.platform}
                        </h3>
                        <span
                          className="font-mono text-xs"
                          style={{ color: social.brandColor }}
                        >
                          {social.handle}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                        {social.description}
                      </p>
                    </div>
                  </div>

                  {/* Sleek brand-tinted circular-arrow action button */}
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 min-h-[36px] text-[var(--ink)] border-[var(--line-strong)] bg-[var(--surface)] group-hover:border-transparent"
                  >
                    <span className="hidden sm:inline">{social.ctaLabel}</span>
                    <span className="sm:hidden">Open</span>
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${social.brandColor} 22%, transparent)`,
                        color: social.brandColor,
                      }}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </a>
              ))}
            </div>

            {/* Compact cyberpunk video preview */}
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
                <div className="relative aspect-video bg-black">
                  {videoError ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <p className="font-display text-lg font-semibold text-[var(--ink)]">
                        Contact Video
                      </p>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        Video preview could not load in this browser.
                      </p>
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      src={PROFILE_DATA.contactVideoSrc}
                      aria-label={PROFILE_DATA.contactVideoLabel}
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onError={() => setVideoError(true)}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-[var(--line)] bg-[var(--surface-glass)]">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    Visual Loop
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      disabled={videoError}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink)] bg-[var(--surface-elevated)] border border-[var(--line)] hover:border-[var(--accent)] rounded-full transition-colors disabled:opacity-50 min-h-[32px]"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      disabled={videoError}
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--ink)] bg-[var(--surface-elevated)] border border-[var(--line)] hover:border-[var(--accent)] rounded-full transition-colors disabled:opacity-50 min-h-[32px]"
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Unmute</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          <span>Mute</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
