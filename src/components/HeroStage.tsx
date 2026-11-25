import { useEffect, useRef, useState } from 'react';

interface HeroStageProps {
  onOpenListen: () => void;
}

declare global {
  interface Window {
    __darlingtonEntrance?: boolean;
  }
}

const WORDMARK = 'DARLINGTON';
const HEADLINE_WORDS = ['POP', 'THAT', 'PUSHES', 'YOU', 'FORWARD'];

const DEFAULT_LID_SLICES = [
  { x: 10, width: 130 },
  { x: 138, width: 132 },
  { x: 268, width: 126 },
  { x: 392, width: 112 },
  { x: 502, width: 76 },
  { x: 576, width: 134 },
  { x: 708, width: 134 },
  { x: 840, width: 120 },
  { x: 958, width: 146 },
  { x: 1102, width: 168 },
];

export function HeroStage({ onOpenListen }: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const bandRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const navLinksRef = useRef<HTMLDivElement>(null);
  const lidRefs = useRef<Array<SVGRectElement | null>>([]);
  const hasAnimatedRef = useRef(false);

  const [menuOpen, setMenuOpen] = useState(false);

  // Sync --band-h and auto-close menu on desktop resize
  useEffect(() => {
    const stage = stageRef.current;
    const band = bandRef.current;
    if (!stage || !band) return;

    const updateBandHeight = () => {
      const bh = band.getBoundingClientRect().height;
      stage.style.setProperty('--band-h', `${bh}px`);
      const layout =
        getComputedStyle(document.documentElement)
          .getPropertyValue('--layout')
          .trim() || 'desktop';
      if (layout === 'desktop') {
        setMenuOpen(false);
      }
    };

    updateBandHeight();
    window.addEventListener('resize', updateBandHeight);
    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(updateBandHeight);
      ro.observe(stage);
    }
    if (document.fonts) {
      void document.fonts.ready.then(updateBandHeight);
    }

    return () => {
      window.removeEventListener('resize', updateBandHeight);
      ro?.disconnect();
    };
  }, []);

  // Close menu on Escape and outside pointerdown
  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  const handleToggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => {
          const firstLink = navLinksRef.current?.querySelector('a, button') as HTMLElement | null;
          firstLink?.focus({ preventScroll: true });
        });
      } else {
        menuBtnRef.current?.focus();
      }
      return next;
    });
  };

  const handleNavClick = (sectionId: string) => {
    setMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Refined entrance animation with exact SVG glyph-measured lid positions + word-by-word masked rise
  useEffect(() => {
    if (hasAnimatedRef.current) return;
    const root = document.documentElement;
    if (!root.classList.contains('is-entering')) return;

    const EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
    const QUART = 'cubic-bezier(0.76, 0, 0.24, 1)';
    const waits: Promise<unknown>[] = [];
    if (document.fonts) {
      waits.push(document.fonts.ready);
    }

    let cancelled = false;

    Promise.race([
      Promise.all(waits),
      new Promise((resolve) => setTimeout(resolve, 700)),
    ]).then(() => {
      if (cancelled || hasAnimatedRef.current || !root.classList.contains('is-entering')) return;
      hasAnimatedRef.current = true;
      window.__darlingtonEntrance = true;

      const desk =
        (getComputedStyle(root).getPropertyValue('--layout').trim() || 'desktop') === 'desktop';
      const lift = desk ? 6 : 4;
      const anims: Animation[] = [];

      const play = (
        el: Element | null,
        kf: Keyframe[],
        t: number,
        d: number,
        easing = EXPO
      ) => {
        if (!el || typeof el.animate !== 'function') return;
        anims.push(
          el.animate(kf, {
            delay: t * 1000,
            duration: d * 1000,
            easing,
            fill: 'both',
          })
        );
      };

      const rise = (px: number): Keyframe[] => [
        { opacity: 0, transform: `translateY(${px}px)` },
        { opacity: 1, transform: 'none' },
      ];

      // 1. Staggered left-to-right upward reveal for each letter of DARLINGTON
      lidRefs.current.forEach((lid, i) => {
        play(
          lid,
          [
            { opacity: 1, transform: 'scaleY(1)' },
            { opacity: 1, transform: 'scaleY(0)' },
          ],
          0.05 + i * 0.052,
          0.88,
          QUART
        );
      });

      // 2. Navigation columns / mobile menu button
      const navEls = desk
        ? Array.from(document.querySelectorAll('.hero-nav .col'))
        : [document.querySelector('.menu-btn')];
      navEls.forEach((el, i) => play(el, rise(lift), 0.48 + i * 0.06, 0.6));

      // 3. Tagline
      play(document.querySelector('.tagline'), rise(lift), 0.68, 0.6);

      // 4. Word-by-word masked upward rise for the headline
      document.querySelectorAll('.headline-word').forEach((wordEl, i) => {
        play(
          wordEl,
          [
            { opacity: 0, transform: 'translateY(115%)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          0.76 + i * 0.065,
          0.82,
          EXPO
        );
      });

      // 5. Primary CTA wipe-in
      play(
        document.querySelector('.cta'),
        [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
        1.08,
        0.72
      );

      // 6. Bottom release strip rise
      play(document.querySelector('.release-meta'), rise(lift + 2), 1.22, 0.68);

      root.classList.remove('is-entering');

      Promise.all(anims.map((a) => a.finished))
        .then(() => {
          anims.forEach((a) => a.cancel());
        })
        .catch(() => undefined);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="stage" id="stage" ref={stageRef} aria-label="Darlington hero">
      <div className="stage-backdrop" aria-hidden="true" />
      <div className="lift" aria-hidden="true" />
      <div className="wordmark-sheen" aria-hidden="true" />
      <div className="stage-floor-glow" aria-hidden="true" />

      <header className="band" ref={bandRef} aria-label="DARLINGTON">
        <span className="band-top" />
        <span />
        <h1>
          <span className="sr">DARLINGTON</span>
          <svg
            viewBox="0 120 1280 190"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <mask
                id="darlington-knockout"
                maskUnits="userSpaceOnUse"
                x="-20"
                y="100"
                width="1320"
                height="230"
              >
                <rect x="-20" y="100" width="1320" height="230" fill="#ffffff" />
                <text
                  x="640"
                  y="278"
                  textAnchor="middle"
                  fill="#000000"
                  fontFamily="Hanken, sans-serif"
                  fontWeight="900"
                  fontSize="178"
                  letterSpacing="-4"
                  textLength="1256"
                  lengthAdjust="spacingAndGlyphs"
                >
                  DARLINGTON
                </text>
              </mask>
            </defs>

            <rect
              x="-20"
              y="112"
              width="1320"
              height="206"
              fill="#000000"
              mask="url(#darlington-knockout)"
            />

            <g fill="#000000" aria-hidden="true">
              {DEFAULT_LID_SLICES.map((slice, idx) => (
                <rect
                  key={idx}
                  ref={(el) => {
                    lidRefs.current[idx] = el;
                  }}
                  className="lid"
                  x={slice.x}
                  y="124"
                  width={slice.width}
                  height="182"
                />
              ))}
            </g>
          </svg>
        </h1>
        <span />
        <span className="band-bot" />
      </header>

      <nav
        className={`hero-nav ${menuOpen ? 'is-open' : ''}`}
        ref={navRef}
        aria-label="Main navigation"
      >
        <button
          ref={menuBtnRef}
          className="menu-btn"
          id="menuBtn"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="navLinks"
          onClick={handleToggleMenu}
        >
          <i aria-hidden="true" />
          <span className="menu-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        </button>

        <div className="nav-links" id="navLinks" ref={navLinksRef}>
          <ul
            className="col"
            style={{ left: 'calc(7 * var(--u))', top: 'calc(10.5 * var(--u))' }}
          >
            <li>
              <a
                href="#stage"
                style={{ '--ls': '-1.2' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('stage');
                }}
              >
                HOME
              </a>
            </li>
            <li>
              <a
                href="#about"
                style={{ '--ls': '-1.0' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('about');
                }}
              >
                ABOUT
              </a>
            </li>
            <li>
              <button
                type="button"
                style={{ '--ls': '-0.8' } as React.CSSProperties}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenListen();
                }}
              >
                MUSIC
              </button>
            </li>
          </ul>

          <ul
            className="col"
            style={{ left: 'calc(117 * var(--u))', top: 'calc(10.5 * var(--u))' }}
          >
            <li>
              <button
                type="button"
                style={{ '--ls': '-0.9' } as React.CSSProperties}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenListen();
                }}
              >
                STORY OF MY LIFE
              </button>
            </li>
            <li>
              <a
                href="#about"
                style={{ '--ls': '-0.85' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('about');
                }}
              >
                BIOGRAPHY
              </a>
            </li>
            <li>
              <a
                href="#about"
                style={{ '--ls': '-0.75' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('about');
                }}
              >
                THE SOUND
              </a>
            </li>
          </ul>

          <ul
            className="col"
            style={{ left: 'calc(258 * var(--u))', top: 'calc(10.5 * var(--u))' }}
          >
            <li>
              <a
                href="#follow"
                style={{ '--ls': '-0.9' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('follow');
                }}
              >
                JOURNEY
              </a>
            </li>
            <li>
              <button
                type="button"
                style={{ '--ls': '-0.9' } as React.CSSProperties}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenListen();
                }}
              >
                LISTEN
              </button>
            </li>
            <li>
              <a
                href="#follow"
                style={{ '--ls': '-0.9' } as React.CSSProperties}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('follow');
                }}
              >
                FOLLOW
              </a>
            </li>
          </ul>
        </div>

        <p className="tagline">STORYTELLING THROUGH POP MUSIC</p>

        <button type="button" className="cta" onClick={onOpenListen}>
          <svg viewBox="0 0 9 9" aria-hidden="true">
            <path d="M1.6 .4V6H6.2" fill="none" stroke="#1a0b1f" strokeWidth="1.45" />
            <path d="M5.6 3.6 8.6 6 5.6 8.4Z" fill="#1a0b1f" />
          </svg>
          <span>
            <b style={{ letterSpacing: 'calc(-1.1 * var(--cu))' }}>LISTEN</b>{' '}
            <b style={{ letterSpacing: 'calc(-0.9 * var(--cu))' }}>STORY</b>{' '}
            <b style={{ letterSpacing: 'calc(-0.7 * var(--cu))' }}>OF MY LIFE</b>
          </span>
        </button>
      </nav>

      <section className="copy" aria-label="Introduction">
        <p className="headline" aria-label="Pop that pushes you forward">
          {HEADLINE_WORDS.map((word) => (
            <span key={word} className="headline-word-mask">
              <span className="headline-word">{word}</span>
            </span>
          ))}
        </p>
        <button
          type="button"
          className="release-meta"
          onClick={onOpenListen}
          aria-label="Listen to Debut Single Story of My Life"
        >
          <span className="rm-word">Story of My Life</span>
          <span className="rm-mono" aria-hidden="true">
            Pop Single · Out Now · Listen →
          </span>
        </button>
      </section>
    </section>
  );
}
