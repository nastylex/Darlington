import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';

interface FollowSectionProps {
  onOpenListenModal: () => void;
}

const WORLD_WORD = 'WORLD';
const WORLD_COLORS = [
  '#DEC1FC', // Lilac
  '#E29D47', // Warm Gold
  '#60A5FA', // Royal Blue
  '#FB7185', // Crimson Rose
  '#FDE68A', // Pale Gold
];

const SOCIAL_CHANNELS = [
  {
    platform: 'Instagram',
    handle: '@darlinggtonnn',
    href: 'https://www.instagram.com/darlinggtonnn?bqrl=Z29kYXNwdXp6eGk4&utm_source=qr',
  },
  {
    platform: 'X',
    handle: '@darlingtonkako1',
    href: 'https://x.com/darlingtonkako1?s=11',
  },
  {
    platform: 'Snapchat',
    handle: 'darling.ton01',
    href: 'https://www.snapchat.com/add/darling.ton01?share_id=yTPQix3AQoibvqDB-vFmfg&locale=en_UG',
  },
  {
    platform: 'Facebook',
    handle: 'Darlington',
    href: 'https://www.facebook.com/share/19tQ2FhpKv/?mibextid=wwXIfr',
  },
];

export function FollowSection({ onOpenListenModal }: FollowSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [cycle, setCycle] = useState(0);
  const [visibleChars, setVisibleChars] = useState(WORLD_WORD.length);

  // Cycle color every 3 seconds and replay typewriter fade-in on WORLD
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setVisibleChars(WORLD_WORD.length);
      const colorTimer = window.setInterval(() => {
        setCycle((c) => c + 1);
      }, 3000);
      return () => window.clearInterval(colorTimer);
    }

    const typeTimers: number[] = [];

    const runTypewriter = () => {
      typeTimers.forEach((id) => window.clearTimeout(id));
      typeTimers.length = 0;
      setVisibleChars(0);
      for (let i = 1; i <= WORLD_WORD.length; i++) {
        const id = window.setTimeout(() => {
          setVisibleChars(i);
        }, i * 110);
        typeTimers.push(id);
      }
    };

    runTypewriter();

    const intervalId = window.setInterval(() => {
      setCycle((c) => c + 1);
      runTypewriter();
    }, 3000);

    return () => {
      window.clearInterval(intervalId);
      typeTimers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const currentWorldColor = WORLD_COLORS[cycle % WORLD_COLORS.length];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    try {
      const existing = JSON.parse(localStorage.getItem('darlington_subscribers') || '[]') as Array<{
        name: string;
        email: string;
        joinedAt: string;
      }>;
      existing.push({
        name: name.trim(),
        email: trimmedEmail,
        joinedAt: new Date().toISOString(),
      });
      localStorage.setItem('darlington_subscribers', JSON.stringify(existing));
    } catch {
      // Ignore storage quota errors
    }
    setSubmitted(true);
  };

  return (
    <footer
      id="follow"
      className="relative bg-black border-t border-white/10 pt-20 pb-12 px-5 sm:px-8 lg:px-12"
      aria-labelledby="follow-heading"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          <div className="lg:col-span-6">
            <p className="font-mono-meta text-xs uppercase tracking-[0.18em] text-[#DEC1FC]">
              Follow the Journey
            </p>
            <h2
              id="follow-heading"
              aria-label="Darlington to the WORLD"
              className="mt-3 text-3xl sm:text-5xl font-light tracking-[-0.03em] leading-[1.08] text-white text-balance"
            >
              Darlington to the{' '}
              <span
                className="relative inline-block font-normal transition-colors duration-700"
                style={{ color: currentWorldColor }}
                aria-hidden="true"
              >
                <span className="invisible select-none">{WORLD_WORD}</span>
                <span className="absolute left-0 top-0 whitespace-nowrap">
                  {WORLD_WORD.slice(0, visibleChars)
                    .split('')
                    .map((char, idx) => (
                      <span key={`${cycle}-${idx}`} className="world-char">
                        {char}
                      </span>
                    ))}
                  <span className="world-caret" />
                </span>
              </span>
            </h2>
            <p className="mt-5 text-base font-light leading-relaxed text-[#c2c2c2] max-w-lg">
              Stream his pop single{' '}
              <em className="text-white not-italic">Story of My Life</em>, follow him across socials, or reach out directly.
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenListenModal}
                className="inline-flex items-center gap-2.5 px-5 py-3 border border-white/20 text-sm text-white hover:border-[#DEC1FC] hover:text-[#DEC1FC] rounded-[2px] transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Streaming Links</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Socials & Direct Contact Directory */}
            <div className="mt-10 border-t border-white/10 divide-y divide-white/10">
              {SOCIAL_CHANNELS.map((item) => (
                <a
                  key={item.platform}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 flex items-center justify-between gap-4 group hover:bg-white/[0.025] px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#8e8e98] w-24 shrink-0">
                      {item.platform}
                    </span>
                    <span className="text-sm text-white group-hover:text-[#DEC1FC] transition-colors">
                      {item.handle}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#8e8e98] group-hover:text-[#DEC1FC] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}

              <a
                href="tel:+256770556047"
                className="py-3.5 flex items-center justify-between gap-4 group hover:bg-white/[0.025] px-2 -mx-2 transition-colors"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#8e8e98] w-24 shrink-0">
                    Phone
                  </span>
                  <span className="text-sm text-white group-hover:text-[#DEC1FC] transition-colors tabular-nums">
                    0770556047
                  </span>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[#8e8e98] group-hover:text-[#DEC1FC] transition-colors shrink-0"
                  aria-hidden="true"
                />
              </a>

              <a
                href="mailto:dkakoba5@gmail.com"
                className="py-3.5 flex items-center justify-between gap-4 group hover:bg-white/[0.025] px-2 -mx-2 transition-colors"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#8e8e98] w-24 shrink-0">
                    Email
                  </span>
                  <span className="text-sm text-white group-hover:text-[#DEC1FC] transition-colors">
                    dkakoba5@gmail.com
                  </span>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[#8e8e98] group-hover:text-[#DEC1FC] transition-colors shrink-0"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8">
            {submitted ? (
              <div className="border border-white/15 bg-[#08080b] p-8">
                <div className="inline-flex items-center gap-2 text-[#DEC1FC] font-mono-meta text-xs uppercase tracking-[0.14em]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>You&apos;re on the list</span>
                </div>
                <p className="mt-3 text-xl font-light text-white">
                  Thanks{name ? `, ${name}` : ''}. You&apos;ll be first to know when Darlington&apos;s next pop release arrives.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="mt-6 text-xs font-mono-meta text-[#a1a1aa] underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Add another email
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-white/12 bg-[#08080b] p-6 sm:p-8 space-y-5"
              >
                <div className="pb-2 border-b border-white/10">
                  <p className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#DEC1FC]">
                    Listener Updates
                  </p>
                  <p className="mt-1.5 text-sm font-light text-[#c2c2c2]">
                    Leave your email to hear first when the next pop single drops.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="listener-name"
                    className="block font-mono-meta text-xs uppercase tracking-[0.12em] text-[#a1a1aa]"
                  >
                    First Name (Optional)
                  </label>
                  <input
                    id="listener-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full bg-black border border-white/15 px-4 py-3 text-sm text-white placeholder:text-[#666670] rounded-[2px] focus:border-[#DEC1FC] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="listener-email"
                    className="block font-mono-meta text-xs uppercase tracking-[0.12em] text-[#a1a1aa]"
                  >
                    Email Address
                  </label>
                  <input
                    id="listener-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    className="mt-2 w-full bg-black border border-white/15 px-4 py-3 text-sm text-white placeholder:text-[#666670] rounded-[2px] focus:border-[#DEC1FC] focus:outline-none"
                  />
                  {error && (
                    <p className="mt-2 text-xs text-[#fca5a5]" role="alert">
                      {error}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#DEC1FC] text-[#1a0b1f] text-sm font-normal rounded-[2px] hover:brightness-105 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Follow Chapter Updates</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Quiet Editorial Footer */}
        <div className="pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#8e8e98]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-white font-normal tracking-wide">DARLINGTON</span>
            <span aria-hidden="true">·</span>
            <span>Ryeko Daniel Kakoba</span>
            <span aria-hidden="true">·</span>
            <span>Uganda</span>
            <span aria-hidden="true">·</span>
            <a href="mailto:dkakoba5@gmail.com" className="hover:text-white transition-colors">
              dkakoba5@gmail.com
            </a>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Footer navigation">
            <a href="#stage" className="hover:text-white transition-colors whitespace-nowrap">
              Home
            </a>
            <button
              type="button"
              onClick={onOpenListenModal}
              className="hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Story of My Life
            </button>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap">
              About
            </a>
            {SOCIAL_CHANNELS.map((item) => (
              <a
                key={item.platform}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {item.platform}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
