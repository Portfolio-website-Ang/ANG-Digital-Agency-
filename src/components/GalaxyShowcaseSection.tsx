import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { AGENCY_CONTACT } from '../data/agencyData';
import { ScrollReveal } from './ScrollReveal';

interface GalaxyShowcaseSectionProps {
  onStartProject: () => void;
  onOpenAssistant: () => void;
  onOpenAgencyPage: () => void;
}

export function GalaxyShowcaseSection({
  onStartProject,
  onOpenAssistant,
  onOpenAgencyPage,
}: GalaxyShowcaseSectionProps) {
  const { copy, isRtl } = useLanguage();

  return (
    <section
      id="galaxy-showcase"
      data-cosmic-scene="galaxy"
      className="relative flex min-h-[104vh] flex-col items-center justify-between overflow-hidden px-5 py-24 text-center text-white lg:px-8 lg:py-28"
    >
      {/* Top bold editorial banner positioned above the luminous 3D spiral galaxy */}
      <ScrollReveal className="relative z-10 mx-auto max-w-5xl" distancePx={28}>
        <h2
          className="font-display font-extrabold tracking-tight uppercase"
          style={{
            fontSize: 'clamp(2.2rem, 5vw, 4.4rem)',
            lineHeight: 1.07,
            textWrap: 'balance',
          }}
        >
          <span className="block text-white">{copy.cosmic.galaxyHeadlineLine1}</span>
          <span className="ang-gradient-headline mt-1 block">
            {copy.cosmic.galaxyHeadlineLine2}
          </span>
        </h2>
      </ScrollReveal>

      {/* Central open space framing the rotating 3D WebGL Spiral Galaxy Vortex */}
      <div
        aria-hidden="true"
        className="pointer-events-none my-10 h-[240px] w-full sm:h-[310px]"
      />

      {/* Bottom editorial copy + twin cosmic CTAs + Next Page Gateway */}
      <ScrollReveal className="relative z-10 mx-auto w-full max-w-3xl" delayMs={120} distancePx={24}>
        <p className="mx-auto max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
          {copy.cosmic.galaxyBody}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onStartProject}
            className="ang-cosmic-btn-primary group inline-flex min-h-[50px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-2 pe-2.5 ps-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <span>{copy.cosmic.galaxyPrimaryCta}</span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sky-300/50 bg-sky-400/15 text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight
                className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAssistant}
            className="ang-cosmic-btn-secondary inline-flex min-h-[50px] shrink-0 items-center whitespace-nowrap rounded-full px-7 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <span>{copy.cosmic.galaxySecondaryCta}</span>
          </button>
        </div>

        {/* Next Page Transition Gateway → Agency Showcase Page */}
        <div className="mt-12 rounded-2xl border border-[#33bce8]/30 bg-[#050a14]/92 px-6 py-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:px-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#33bce8] uppercase">
            {copy.approach.eyebrow}
          </p>
          <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {copy.approach.headline}
          </h3>
          <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-slate-300">
            {copy.agencyPage.nextPageHint}
          </p>
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={onOpenAgencyPage}
              className="group inline-flex min-h-[50px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#33bce8] px-7 py-3 text-sm font-bold text-[#05070c] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#52c9ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#33bce8]"
            >
              <span>{copy.agencyPage.nextPageCta}</span>
              <ArrowRight
                className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 ${
                  isRtl ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium tracking-wider text-slate-400">
          <span>{copy.cosmic.galaxyAllianceNote}</span>
          <span aria-hidden="true" className="text-white/20">
            ·
          </span>
          <a
            href={AGENCY_CONTACT.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#35c2ee] transition-colors hover:text-white"
          >
            <svg
              className="h-3.5 w-3.5 shrink-0 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
            </svg>
            <span>Facebook ({AGENCY_CONTACT.facebookHandle})</span>
          </a>
        </div>
      </ScrollReveal>
    </section>
  );
}
