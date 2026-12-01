import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ScrollReveal } from './ScrollReveal';

interface OceanStatementSectionProps {
  onExploreCapabilities: () => void;
  onStartProject: () => void;
}

export function OceanStatementSection({
  onExploreCapabilities,
  onStartProject,
}: OceanStatementSectionProps) {
  const { copy, isRtl } = useLanguage();

  return (
    <section
      id="ocean-vision"
      data-cosmic-scene="ocean"
      className="relative flex min-h-[96vh] flex-col items-center justify-center overflow-hidden px-5 pb-32 pt-24 text-center text-white lg:px-8"
    >
      {/* Keep lower half open so the rolling 3D cyan particle ocean glows clearly underneath */}
      <div className="relative z-10 mx-auto max-w-5xl">
        <ScrollReveal distancePx={28}>
          <h2
            className="font-display font-extrabold tracking-tight uppercase"
            style={{
              fontSize: 'clamp(2.35rem, 5.4vw, 4.75rem)',
              lineHeight: 1.06,
              textWrap: 'balance',
            }}
          >
            <span className="block text-white">{copy.cosmic.oceanHeadlineStrong}</span>
            <span className="mt-1 block text-slate-500/80">
              {copy.cosmic.oceanHeadlineMuted}
            </span>
          </h2>
        </ScrollReveal>

        <ScrollReveal delayMs={120} distancePx={22}>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            {copy.cosmic.oceanBody}
          </p>
        </ScrollReveal>

        <ScrollReveal delayMs={210} distancePx={18}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onExploreCapabilities}
              className="ang-cosmic-btn-primary group inline-flex min-h-[50px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full py-2 pe-2.5 ps-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <span>{copy.cosmic.oceanPrimaryCta}</span>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sky-300/50 bg-sky-400/15 text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight
                  className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onStartProject}
              className="ang-cosmic-btn-secondary inline-flex min-h-[50px] shrink-0 items-center whitespace-nowrap rounded-full px-7 py-3 text-sm font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <span>{copy.cosmic.oceanSecondaryCta}</span>
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
