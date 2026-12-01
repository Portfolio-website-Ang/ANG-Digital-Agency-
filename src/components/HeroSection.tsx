import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { AGENCY_CONTACT } from '../data/agencyData';

interface HeroSectionProps {
  onStartProject: () => void;
  onOpenAssistant: () => void;
}

export function HeroSection({ onStartProject, onOpenAssistant }: HeroSectionProps) {
  const { copy, isRtl } = useLanguage();
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <section
      id="home"
      data-cosmic-scene="hero"
      className="relative flex min-h-[96vh] flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-28 text-center text-white lg:px-8"
    >
      {/* Subtle radial vignette behind center copy so text stays razor-sharp over the cosmic wave edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 50% 50%, rgba(2, 5, 13, 0.72) 0%, rgba(2, 5, 13, 0.25) 68%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
        {/* Centered Horizontal Brand Lockup matching video opening */}
        <div className="flex items-center gap-3.5">
          {!logoFailed && (
            <img
              src={AGENCY_CONTACT.logoImage}
              alt={`${copy.brand.fullName} — ${copy.brand.partnerName}`}
              width={56}
              height={56}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-12 w-12 rounded-xl border border-sky-300/35 bg-[#040917] object-cover shadow-[0_0_24px_rgba(56,189,248,0.28)] sm:h-14 sm:w-14"
            />
          )}
          <div className="text-start">
            <p className="font-display text-lg font-extrabold tracking-[0.14em] text-white uppercase sm:text-xl">
              {copy.brand.fullName}
            </p>
            <p className="text-[11px] font-medium tracking-[0.2em] text-sky-300/90 uppercase">
              {copy.hero.partnerLabel}
            </p>
          </div>
        </div>

        {/* Bold Centered Hero Headline */}
        <h1
          className="font-display mt-8 max-w-4xl font-extrabold tracking-tight text-white"
          style={{
            fontSize: 'clamp(2.55rem, 5.4vw, 4.65rem)',
            lineHeight: 1.07,
            textWrap: 'balance',
          }}
        >
          <span className="block">{copy.cosmic.heroHeadlineLead}</span>
          <span className="ang-gradient-headline mt-1 block">
            {copy.cosmic.heroHeadlineAccent}
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
          {copy.cosmic.heroSubtitle}
        </p>

        {/* Video-style Twin Rounded Cosmic Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onStartProject();
            }}
            className="ang-cosmic-btn-primary group inline-flex min-h-[50px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-2 pe-2.5 ps-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <span>{copy.hero.primaryCta}</span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sky-300/50 bg-sky-400/15 text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight
                className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </a>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="ang-cosmic-btn-secondary inline-flex min-h-[50px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-7 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <span>{copy.hero.secondaryCta}</span>
          </button>
        </div>

        {/* Clean Unboxed Alliance & Domain Metadata */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium tracking-wider text-slate-400">
          <span className="text-slate-300">{copy.hero.eyebrow}</span>
          <span aria-hidden="true" className="text-sky-400/50">
            ·
          </span>
          <span className="font-mono text-sky-200/80">{AGENCY_CONTACT.websiteLabel}</span>
        </div>
      </div>

      {/* Subtle scroll guide anchored cleanly near bottom wave */}
      <a
        href="#dna-metrics"
        aria-label="Scroll to agency metrics"
        className="absolute bottom-6 start-1/2 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-sky-300/25 bg-[#030816]/80 text-sky-300 transition-colors hover:border-sky-300/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
      >
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </a>
    </section>
  );
}
