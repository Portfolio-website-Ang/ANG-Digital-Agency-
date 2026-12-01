import React, { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FaqCategory } from '../data/agencyData';
import { ScrollReveal } from './ScrollReveal';

interface CosmicFaqSectionProps {
  onStartProject: () => void;
  onOpenAssistant: () => void;
}

export function CosmicFaqSection({
  onStartProject,
  onOpenAssistant,
}: CosmicFaqSectionProps) {
  const { copy, isRtl } = useLanguage();
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('all');
  const [openFaqId, setOpenFaqId] = useState<string>(
    copy.faqSection.items[0]?.id ?? ''
  );

  const visibleFaqs =
    faqCategory === 'all'
      ? copy.faqSection.items
      : copy.faqSection.items.filter((item) => item.category === faqCategory);

  const handleCategoryChange = (nextCategory: FaqCategory) => {
    setFaqCategory(nextCategory);
    const matching =
      nextCategory === 'all'
        ? copy.faqSection.items
        : copy.faqSection.items.filter((item) => item.category === nextCategory);
    if (matching.length > 0 && !matching.some((item) => item.id === openFaqId)) {
      setOpenFaqId(matching[0].id);
    }
  };

  return (
    <section
      id="cosmic-faq"
      data-cosmic-scene="agency"
      aria-labelledby="cosmic-faq-heading"
      className="ang-below-fold relative px-5 py-24 text-white lg:px-8"
    >
      <div className="relative z-10 mx-auto max-w-4xl">
        <ScrollReveal distancePx={22} className="text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#35c2ee] uppercase">
            {copy.faqSection.eyebrow}
          </p>
          <h2
            id="cosmic-faq-heading"
            className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {copy.faqSection.headline}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {copy.faqSection.subtitle}
          </p>

          <div
            className="mt-7 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/12 bg-[#060b16]/90 p-1"
            role="tablist"
            aria-label={copy.faqSection.filterAria}
          >
            {copy.faqSection.filters.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={faqCategory === tab.id}
                onClick={() => handleCategoryChange(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  faqCategory === tab.id
                    ? 'bg-[#35c2ee] text-[#05070c]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80} className="mt-10 space-y-3">
          {visibleFaqs.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#050a14]/92 transition-colors hover:border-[#35c2ee]/40"
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`cosmic-faq-panel-${item.id}`}
                    onClick={() =>
                      setOpenFaqId((prev) => (prev === item.id ? '' : item.id))
                    }
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee] sm:px-6"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[#35c2ee]">
                        {item.number}
                      </span>
                      <span className="text-sm font-semibold text-white sm:text-base">
                        {item.question}
                      </span>
                    </span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/12 bg-white/[0.04] text-[#35c2ee]">
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </h3>
                <div
                  id={`cosmic-faq-panel-${item.id}`}
                  hidden={!isOpen}
                  className="border-t border-white/10 px-5 pb-5 pt-3.5 text-sm leading-7 text-slate-300 sm:px-6"
                >
                  {item.answer}
                </div>
              </article>
            );
          })}
        </ScrollReveal>

        <ScrollReveal
          delayMs={120}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={onStartProject}
            className="ang-cosmic-btn-primary group inline-flex min-h-[46px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full py-2 pe-2.5 ps-5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 sm:text-sm"
          >
            <span>{copy.faqSection.ctaProposal}</span>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-sky-300/50 bg-sky-400/15 text-sky-200 transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight
                className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="ang-cosmic-btn-secondary inline-flex min-h-[46px] shrink-0 items-center whitespace-nowrap rounded-full px-6 py-2.5 text-xs font-semibold text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:text-white sm:text-sm"
          >
            <span>{copy.faqSection.ctaAskAi}</span>
          </button>
        </ScrollReveal>
      </div>
    </section>
  );
}
