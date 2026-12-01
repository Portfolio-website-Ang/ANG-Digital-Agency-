import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function HelixMetricsSection() {
  const { copy, isRtl } = useLanguage();
  const items = copy.cosmic.helixMetrics;
  const total = items.length;

  const runwayRef = useRef<HTMLElement | null>(null);
  const [floatIndex, setFloatIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Sticky scroll-scrubbed orbital rotation: user scrolls through all 5 DNA metrics (01 -> 05)
  // before the section releases smoothly into the Ocean Horizon statement below.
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
      setFloatIndex(rawProgress * (total - 1));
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

  const scrollToMetric = (targetIdx: number) => {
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

  return (
    <section
      id="dna-metrics"
      ref={runwayRef}
      data-cosmic-scene="helix"
      className="relative text-white"
      style={
        reducedMotion
          ? undefined
          : { height: `${total * 56 + 32}vh` }
      }
    >
      <div className="sticky top-0 flex min-h-screen flex-col items-center justify-center overflow-x-clip px-5 py-20 lg:px-8">
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          {/* Header sits gracefully above the glowing DNA helix */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.22em] text-sky-300 uppercase">
              {copy.cosmic.helixEyebrow}
            </p>
            <h2
              className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.cosmic.helixHeadline}
            </h2>
            <p className="mt-3 text-sm text-slate-400">{copy.cosmic.helixHint}</p>
          </div>

          {/* 3D Orbital Perspective Stage hovering around the 3D WebGL DNA Helix */}
          <div
            className="relative mx-auto mt-10 flex h-[380px] w-full max-w-5xl items-center justify-center sm:h-[420px]"
            style={{ perspective: '1250px' }}
          >
            {items.map((card, idx) => {
              const delta = idx - floatIndex;
              const absDelta = Math.abs(delta);
              const isCenter = absDelta < 0.45;
              const directionSign = isRtl ? -1 : 1;

              const angleDeg = delta * 34 * directionSign;
              const translateX = delta * 255 * directionSign;
              const translateZ = 70 - absDelta * 135;
              const translateY = absDelta * 26;
              const scale = Math.max(0.72, 1 - absDelta * 0.12);
              const opacity = absDelta > 2.2 ? 0 : Math.max(0, 1 - absDelta * 0.38);
              const zIndex = Math.max(5, 35 - Math.round(absDelta * 10));

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => scrollToMetric(idx)}
                  aria-pressed={idx === activeIndex}
                  className={`ang-cosmic-glass absolute w-[268px] cursor-pointer rounded-2xl p-6 text-start will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:w-[310px] sm:p-7 ${
                    isCenter
                      ? 'border-sky-300/60 shadow-[0_0_55px_rgba(56,189,248,0.28)]'
                      : 'hover:border-sky-300/45'
                  }`}
                  style={{
                    zIndex,
                    transform: `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${-angleDeg}deg) scale(${scale})`,
                    opacity,
                    pointerEvents: opacity > 0.05 ? 'auto' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between border-b border-sky-300/15 pb-3 text-[11px] font-semibold tracking-[0.18em] uppercase">
                    <span className="font-mono tabular-nums text-sky-300">
                      0{idx + 1} / 0{total}
                    </span>
                    <span className={isCenter ? 'text-amber-300' : 'text-slate-400'}>
                      {card.tag}
                    </span>
                  </div>

                  <p className="font-display ang-gradient-headline mt-6 text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
                    {card.metric}
                  </p>

                  <h3 className="font-display mt-3 text-lg font-bold text-white">
                    {card.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {card.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Synchronized Orbit Controls */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => scrollToMetric(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label={copy.cosmic.helixPrevAria}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sky-300/30 bg-[#040a1a]/90 text-sky-200 transition-colors hover:border-sky-300/75 hover:text-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <ChevronLeft className={`h-5 w-5 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToMetric(idx)}
                  aria-label={`${item.metric} ${item.title}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
                    idx === activeIndex
                      ? 'w-9 bg-gradient-to-r from-sky-400 to-amber-300'
                      : 'w-2.5 bg-slate-600 hover:bg-sky-300/70'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToMetric(activeIndex + 1)}
              disabled={activeIndex === total - 1}
              aria-label={copy.cosmic.helixNextAria}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sky-300/30 bg-[#040a1a]/90 text-sky-200 transition-colors hover:border-sky-300/75 hover:text-white disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <ChevronRight className={`h-5 w-5 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
