import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ServiceOption } from '../data/agencyData';

interface StackedCapabilityDeckProps {
  onSelectService: (service: ServiceOption) => void;
  onConsultService: (service: ServiceOption) => void;
}

const ACCENT_HEADERS: Record<
  'cyan' | 'sapphire' | 'indigo' | 'gold' | 'sky' | 'violet',
  { gradient: string; stroke: string; badgeText: string }
> = {
  cyan: {
    gradient:
      'linear-gradient(145deg, #d8f3ff 0%, #7dd3fc 46%, #0ea5e9 100%)',
    stroke: '#0369a1',
    badgeText: 'text-sky-950',
  },
  sapphire: {
    gradient:
      'linear-gradient(145deg, #dbeafe 0%, #60a5fa 48%, #2563eb 100%)',
    stroke: '#1e3a8a',
    badgeText: 'text-blue-950',
  },
  indigo: {
    gradient:
      'linear-gradient(145deg, #e0e7ff 0%, #818cf8 48%, #4f46e5 100%)',
    stroke: '#312e81',
    badgeText: 'text-indigo-950',
  },
  gold: {
    gradient:
      'linear-gradient(145deg, #fef3c7 0%, #fcd34d 48%, #d97706 100%)',
    stroke: '#78350f',
    badgeText: 'text-amber-950',
  },
  sky: {
    gradient:
      'linear-gradient(145deg, #cffafe 0%, #38bdf8 48%, #0284c7 100%)',
    stroke: '#0c4a6e',
    badgeText: 'text-sky-950',
  },
  violet: {
    gradient:
      'linear-gradient(145deg, #e0f2fe 0%, #93c5fd 46%, #4338ca 100%)',
    stroke: '#1e1b4b',
    badgeText: 'text-slate-950',
  },
};

function CapabilityArtwork({
  service,
  stroke,
}: {
  service: ServiceOption;
  stroke: string;
}) {
  switch (service) {
    case 'Website Design & Development':
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <rect x="12" y="10" width="96" height="60" rx="10" stroke={stroke} strokeWidth="2.2" />
          <line x1="12" y1="24" x2="108" y2="24" stroke={stroke} strokeWidth="1.8" />
          <circle cx="22" cy="17" r="2.2" fill={stroke} />
          <circle cx="30" cy="17" r="2.2" fill={stroke} />
          <path d="M46 40 36 48l10 8" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M74 40 84 48l-10 8" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="63" y1="36" x2="57" y2="60" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'SEO & Content Strategy':
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <circle cx="52" cy="38" r="22" stroke={stroke} strokeWidth="2.4" />
          <line x1="68" y1="54" x2="88" y2="70" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <path d="M39 44 48 35l6 6 12-13" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 28h8v8" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Social Media Management':
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <circle cx="30" cy="40" r="10" stroke={stroke} strokeWidth="2.4" />
          <circle cx="88" cy="20" r="9" stroke={stroke} strokeWidth="2.4" />
          <circle cx="88" cy="60" r="9" stroke={stroke} strokeWidth="2.4" />
          <line x1="39" y1="36" x2="79" y2="23" stroke={stroke} strokeWidth="2.2" />
          <line x1="39" y1="44" x2="79" y2="57" stroke={stroke} strokeWidth="2.2" />
          <circle cx="60" cy="40" r="4" fill={stroke} />
        </svg>
      );
    case 'Branding & Creative Design':
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <polygon points="60,10 100,40 60,70 20,40" stroke={stroke} strokeWidth="2.3" />
          <circle cx="60" cy="40" r="14" stroke={stroke} strokeWidth="2.2" />
          <circle cx="60" cy="40" r="4.5" fill={stroke} />
        </svg>
      );
    case 'Performance Marketing':
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <path d="M18 66h84" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="26" y="44" width="12" height="22" rx="3" stroke={stroke} strokeWidth="2.2" />
          <rect x="48" y="34" width="12" height="32" rx="3" stroke={stroke} strokeWidth="2.2" />
          <rect x="70" y="20" width="12" height="46" rx="3" stroke={stroke} strokeWidth="2.2" />
          <path d="M26 36 52 24 88 12" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M80 10h10v10" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 80" className="h-24 w-36" fill="none" aria-hidden="true">
          <ellipse cx="60" cy="40" rx="42" ry="16" stroke={stroke} strokeWidth="2" />
          <ellipse cx="60" cy="40" rx="42" ry="16" transform="rotate(60 60 40)" stroke={stroke} strokeWidth="2" />
          <ellipse cx="60" cy="40" rx="42" ry="16" transform="rotate(120 60 40)" stroke={stroke} strokeWidth="2" />
          <circle cx="60" cy="40" r="6" fill={stroke} />
        </svg>
      );
  }
}

export function StackedCapabilityDeck({
  onSelectService,
  onConsultService,
}: StackedCapabilityDeckProps) {
  const { copy, isRtl } = useLanguage();
  const items = copy.cosmic.deckItems;
  const total = items.length;

  const runwayRef = useRef<HTMLElement | null>(null);
  const [floatIndex, setFloatIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Continuously scrub through service 01 -> 06 while sticky-pinned in the viewport.
  // Only after reaching service 06 does the section unpin and reveal the next features below.
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced) return;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const runway = runwayRef.current;
      if (!runway) return;

      const rect = runway.getBoundingClientRect();
      const scrollableDistance = Math.max(1, rect.height - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollableDistance));
      const mapped = rawProgress * (total - 1);
      setFloatIndex(mapped);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [total]);

  const activeIndex = Math.min(total - 1, Math.max(0, Math.round(floatIndex)));
  const activeItem = items[activeIndex];
  const progressPercent = ((floatIndex + 1) / total) * 100;

  // Synchronize manual click / button navigation directly with the sticky scroll runway
  const scrollToCard = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(total - 1, targetIdx));
    if (reducedMotion || !runwayRef.current) {
      setFloatIndex(clamped);
      return;
    }

    const runway = runwayRef.current;
    const scrollableDistance = Math.max(1, runway.offsetHeight - window.innerHeight);
    const runwayDocTop = runway.getBoundingClientRect().top + window.scrollY;
    const targetScrollY = runwayDocTop + (clamped / (total - 1)) * scrollableDistance;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const goPrev = () => scrollToCard(activeIndex - 1);
  const goNext = () => scrollToCard(activeIndex + 1);

  return (
    <section
      id="capability-deck"
      ref={runwayRef}
      data-cosmic-scene="deck"
      className="relative text-white"
      style={
        reducedMotion
          ? undefined
          : { height: `${total * 72 + 28}vh` }
      }
    >
      {/* Sticky full-viewport stage stays locked while user scrolls from 01/06 through 06/06 */}
      <div className="sticky top-0 flex min-h-screen items-center overflow-x-clip py-20 lg:py-24">
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-12">
            {/* LEFT COLUMN: Kicker, Headline, Live NOW INSPECTING panel & Twin CTAs */}
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-sky-300 uppercase">
                {copy.cosmic.deckEyebrow}
              </p>

              <h2
                className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {copy.cosmic.deckHeadline}
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {copy.cosmic.deckSubtitle}
              </p>

              {/* Live "NOW INSPECTING" dark-glass readout updating automatically as user scrolls 01 -> 06 */}
              <div className="ang-cosmic-glass mt-7 rounded-2xl p-6 transition-all duration-300">
                <div className="flex items-center justify-between border-b border-sky-300/15 pb-3">
                  <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-sky-300 uppercase">
                    {copy.cosmic.deckInspectingLabel}
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-amber-300">
                    {activeItem.number} / 0{total}
                  </span>
                </div>

                <h3 className="font-display mt-4 text-xl font-extrabold text-white sm:text-2xl">
                  {activeItem.title}
                </h3>

                <p className="mt-2.5 text-sm leading-7 text-slate-300">
                  {activeItem.summary}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tracking-wider uppercase">
                  <span className="text-sky-300/90">
                    {activeItem.discipline} · {activeItem.deliverablesCount}{' '}
                    {copy.cosmic.deckDeliverablesSuffix}
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectService(activeItem.service)}
                  className="ang-cosmic-btn-primary group inline-flex min-h-[48px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-2 pe-2.5 ps-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <span>{copy.cosmic.deckRequestCta}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sky-300/50 bg-sky-400/15 text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight
                      className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onConsultService(activeItem.service)}
                  className="ang-cosmic-btn-secondary inline-flex min-h-[48px] shrink-0 items-center whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <span>{copy.cosmic.deckConsultCta}</span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Scroll-Scrubbed 3D Vertically Stacked Card Deck + Vertical 01/06 Progress Rail */}
            <div className="relative flex items-center justify-center gap-5 sm:gap-8">
              <div
                className="relative h-[420px] w-full max-w-[400px] sm:h-[460px]"
                style={{ perspective: '1200px' }}
              >
                {items.map((item, idx) => {
                  // Linear offset relative to continuous floatIndex:
                  // < 0 => scrolled past (glides up & fades cleanly away)
                  //   0 => currently focused front card
                  // > 0 => upcoming cards stacked neatly behind/below
                  const offset = idx - floatIndex;
                  const isFront = Math.abs(offset) < 0.45;
                  const isPassed = offset < -0.05;

                  let translateY = 0;
                  let translateZ = 0;
                  let scale = 1;
                  let rotateX = 0;
                  let opacity = 1;

                  if (isPassed) {
                    const pastDist = Math.min(2, -offset);
                    translateY = -pastDist * 135;
                    translateZ = -pastDist * 70;
                    scale = Math.max(0.84, 1 - pastDist * 0.1);
                    rotateX = pastDist * 10;
                    opacity = Math.max(0, 1 - pastDist * 1.15);
                  } else {
                    const aheadDist = Math.max(0, offset);
                    translateY = aheadDist * 34;
                    translateZ = 36 - aheadDist * 85;
                    scale = Math.max(0.76, 1 - aheadDist * 0.075);
                    rotateX = -aheadDist * 4.5;
                    opacity =
                      aheadDist > 2.6
                        ? 0
                        : Math.max(0, 1 - aheadDist * 0.34);
                  }

                  const visible = opacity > 0.02;
                  const zIndex = isPassed
                    ? 5
                    : Math.max(10, 40 - Math.round(Math.max(0, offset) * 10));
                  const theme = ACCENT_HEADERS[item.accent];

                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-label={`${item.number} ${item.title}`}
                      aria-current={idx === activeIndex ? 'true' : undefined}
                      className={`absolute inset-x-0 top-1/2 -mt-[190px] flex h-[380px] w-full cursor-pointer flex-col overflow-hidden rounded-[22px] border text-start will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:-mt-[205px] sm:h-[410px] ${
                        isFront
                          ? 'border-sky-300/65 shadow-[0_28px_80px_rgba(2,10,30,0.92),0_0_45px_rgba(56,189,248,0.24)]'
                          : 'border-white/15 hover:border-sky-300/40'
                      }`}
                      style={{
                        zIndex,
                        transform: `translate3d(0, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) scale(${scale})`,
                        opacity,
                        pointerEvents: visible ? 'auto' : 'none',
                        backgroundColor: '#050b18',
                      }}
                    >
                      {/* Luminous icy-cyan / electric-blue top visual half */}
                      <div
                        className="relative flex h-[54%] w-full flex-col justify-between p-6"
                        style={{ background: theme.gradient }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-xs font-extrabold tracking-[0.18em] uppercase ${theme.badgeText}`}
                          >
                            {item.discipline}
                          </span>
                          <span
                            className={`font-mono text-xs font-extrabold tabular-nums ${theme.badgeText}`}
                          >
                            {item.number} / 0{total}
                          </span>
                        </div>

                        <div className="flex flex-1 items-center justify-center">
                          <CapabilityArtwork service={item.service} stroke={theme.stroke} />
                        </div>
                      </div>

                      {/* Pitch-dark lower card body */}
                      <div className="flex flex-1 flex-col justify-between bg-gradient-to-b from-[#070f23] to-[#030712] p-6">
                        <div>
                          <h3 className="font-display text-xl font-extrabold tracking-tight text-white">
                            {item.title}
                          </h3>
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
                            {item.summary}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold">
                          <span className="text-sky-300">
                            {item.deliverablesCount} {copy.cosmic.deckDeliverablesSuffix}
                          </span>
                          <span className="font-mono text-slate-400">ANG</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right-Edge Vertical 01 / 06 Progress Rail synced smoothly to scroll */}
              <div className="flex shrink-0 flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={activeIndex === 0}
                  aria-label={copy.cosmic.deckPrevAria}
                  className="grid h-11 w-11 place-items-center rounded-full border border-sky-300/30 bg-[#040a1a]/90 text-sky-200 transition-colors hover:border-sky-300/75 hover:text-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <ChevronUp className="h-5 w-5" aria-hidden="true" />
                </button>

                <span className="font-mono text-xs font-bold tabular-nums text-sky-200">
                  {activeItem.number}
                </span>

                <div className="relative h-40 w-1.5 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="w-full rounded-full bg-gradient-to-b from-sky-300 via-blue-400 to-amber-300"
                    style={{ height: `${progressPercent}%` }}
                  />
                </div>

                <span className="font-mono text-xs font-semibold tabular-nums text-slate-500">
                  0{total}
                </span>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={activeIndex === total - 1}
                  aria-label={copy.cosmic.deckNextAria}
                  className="grid h-11 w-11 place-items-center rounded-full border border-sky-300/30 bg-[#040a1a]/90 text-sky-200 transition-colors hover:border-sky-300/75 hover:text-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <ChevronDown className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
