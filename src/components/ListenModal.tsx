import { useEffect, useRef, useState } from 'react';
import { X, ArrowUpRight, Check, Copy, Play, Pause } from 'lucide-react';
import { PopPreviewEngine } from '../utils/audioPreview';

interface ListenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PLATFORMS = [
  {
    name: 'Spotify',
    detail: 'Stream "Story of My Life" (Pop Single)',
    href: 'https://open.spotify.com/search/Darlington%20Story%20of%20My%20Life',
  },
  {
    name: 'Apple Music',
    detail: 'Listen on Apple Music',
    href: 'https://music.apple.com/us/search?term=Darlington%20Story%20of%20My%20Life',
  },
  {
    name: 'YouTube',
    detail: 'Watch & listen on YouTube',
    href: 'https://www.youtube.com/results?search_query=Darlington+Story+of+My+Life',
  },
  {
    name: 'Audiomack',
    detail: 'Stream on Audiomack',
    href: 'https://audiomack.com/search?q=Darlington%20Story%20of%20My%20Life',
  },
];

const SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/darlinggtonnn?bqrl=Z29kYXNwdXp6eGk4&utm_source=qr',
  },
  {
    label: 'X',
    href: 'https://x.com/darlingtonkako1?s=11',
  },
  {
    label: 'Snapchat',
    href: 'https://www.snapchat.com/add/darling.ton01?share_id=yTPQix3AQoibvqDB-vFmfg&locale=en_UG',
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/19tQ2FhpKv/?mibextid=wwXIfr',
  },
];

function formatTime(seconds: number): string {
  const s = Math.floor(seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function ListenModal({ isOpen, onClose }: ListenModalProps) {
  const engineRef = useRef<PopPreviewEngine | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(32);

  useEffect(() => {
    const engine = new PopPreviewEngine((time, dur, playing) => {
      setCurrentTime(time);
      setDuration(dur);
      setIsPlaying(playing);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      engineRef.current?.pause();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="listen-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#0a0a0e] border border-white/15 p-6 sm:p-8 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#DEC1FC]">
              Pop Single · Out Now
            </p>
            <h2 id="listen-modal-title" className="mt-1.5 text-2xl font-light tracking-tight">
              Story of My Life — Darlington
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close streaming dialog"
            className="p-2 text-[#c2c2c2] hover:text-white border border-white/12 rounded-[2px] transition cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Compact audio preview bar inside modal */}
        <div className="mt-5 flex items-center justify-between gap-4 border border-white/10 bg-black px-4 py-3">
          <button
            type="button"
            onClick={() => engineRef.current?.togglePlay()}
            className="inline-flex items-center gap-2.5 text-xs font-mono-meta uppercase tracking-[0.08em] text-[#DEC1FC] hover:text-white transition cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Pause Sound Preview</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Play Sound Preview</span>
              </>
            )}
          </button>
          <span className="font-mono-meta text-xs text-[#8e8e98] tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="mt-5 divide-y divide-white/10 border-t border-b border-white/10">
          {PLATFORMS.map((platform) => (
            <a
              key={platform.name}
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-4 flex items-center justify-between gap-4 group hover:bg-white/[0.03] px-2 -mx-2 transition-colors"
            >
              <div>
                <p className="text-base font-normal text-white group-hover:text-[#DEC1FC] transition-colors">
                  {platform.name}
                </p>
                <p className="text-xs font-mono-meta text-[#8e8e98]">{platform.detail}</p>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-[#a1a1aa] group-hover:text-[#DEC1FC] transition-colors shrink-0"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>

        {/* Direct social follow strip */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-mono-meta uppercase tracking-[0.1em] text-[#8e8e98]">
            Follow Darlington
          </span>
          <div className="flex flex-wrap items-center gap-4">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#c2c2c2] hover:text-[#DEC1FC] transition-colors whitespace-nowrap"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/15 text-xs font-mono-meta uppercase tracking-[0.08em] text-[#e4e4ec] hover:text-white hover:border-white/35 rounded-[2px] transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#DEC1FC]" aria-hidden="true" />
                <span>Page Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Page Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#DEC1FC] text-[#1a0b1f] text-xs font-medium uppercase tracking-[0.08em] rounded-[2px] hover:brightness-105 transition cursor-pointer"
          >
            <span>Read Darlington&apos;s Story</span>
          </button>
        </div>
      </div>
    </div>
  );
}
