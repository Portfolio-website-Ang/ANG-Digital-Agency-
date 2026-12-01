import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HelixMetricsSection } from './components/HelixMetricsSection';
import { OceanStatementSection } from './components/OceanStatementSection';
import { AGENCY_CONTACT, ServiceOption, ShowcaseProject } from './data/agencyData';

const CosmicParticleCanvas = lazy(() =>
  import('./components/CosmicParticleCanvas').then((m) => ({
    default: m.CosmicParticleCanvas,
  }))
);

const StackedCapabilityDeck = lazy(() =>
  import('./components/StackedCapabilityDeck').then((m) => ({
    default: m.StackedCapabilityDeck,
  }))
);

const CosmicFaqSection = lazy(() =>
  import('./components/CosmicFaqSection').then((m) => ({
    default: m.CosmicFaqSection,
  }))
);

const GalaxyShowcaseSection = lazy(() =>
  import('./components/GalaxyShowcaseSection').then((m) => ({
    default: m.GalaxyShowcaseSection,
  }))
);

const AgencyShowcasePage = lazy(() =>
  import('./components/AgencyShowcasePage').then((m) => ({
    default: m.AgencyShowcasePage,
  }))
);

type ActivePage = 'cosmic' | 'agency';

const AGENCY_SECTION_IDS = new Set([
  'agency',
  'agency-top',
  'services',
  'about',
  'work',
  'process',
  'faq',
  'testimonials',
  'assistant',
  'assistant-banner',
  'contact',
  'insights',
]);

function getInitialPageFromHash(): ActivePage {
  if (typeof window === 'undefined') return 'cosmic';
  const hash = window.location.hash.replace(/^#/, '');
  return AGENCY_SECTION_IDS.has(hash) ? 'agency' : 'cosmic';
}

function AgencyExperience() {
  const { copy } = useLanguage();
  const [activePage, setActivePage] = useState<ActivePage>(getInitialPageFromHash);
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const hash = window.location.hash.replace(/^#/, '');
    return hash && hash !== 'agency' && AGENCY_SECTION_IDS.has(hash) ? hash : null;
  });
  const [selectedService, setSelectedService] = useState<ServiceOption | ''>('');
  const [prefilledDetails, setPrefilledDetails] = useState<string>('');
  const [assistantPrompt, setAssistantPrompt] = useState<{
    text: string;
    serviceContext?: string;
    nonce: number;
  } | null>(null);
  const [mountCanvas, setMountCanvas] = useState(false);

  useEffect(() => {
    if (activePage !== 'cosmic') return;
    if (mountCanvas) return;

    let cancelled = false;
    const enable = () => {
      if (!cancelled) setMountCanvas(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let timerId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(enable, { timeout: 250 });
      } else {
        timerId = window.setTimeout(enable, 80);
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [activePage, mountCanvas]);

  const scrollToElementById = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (AGENCY_SECTION_IDS.has(hash)) {
        setActivePage('agency');
        if (hash !== 'agency') {
          setPendingSectionId(hash);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        setActivePage('cosmic');
        if (hash && hash !== 'home') {
          setPendingSectionId(hash);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!pendingSectionId) return;
    let attempts = 0;
    let timerId = 0;

    const tryScroll = () => {
      if (scrollToElementById(pendingSectionId) || attempts >= 12) {
        setPendingSectionId(null);
        return;
      }
      attempts += 1;
      timerId = window.setTimeout(tryScroll, 80);
    };

    const frameId = window.requestAnimationFrame(tryScroll);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
    };
  }, [activePage, pendingSectionId, scrollToElementById]);

  const navigateToAgency = useCallback(
    (sectionId?: string) => {
      const targetHash = sectionId ? `#${sectionId}` : '#agency';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }

      if (activePage === 'agency') {
        if (sectionId) {
          scrollToElementById(sectionId);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      setActivePage('agency');
      if (sectionId) {
        setPendingSectionId(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [activePage, scrollToElementById]
  );

  const navigateToCosmic = useCallback(() => {
    if (window.location.hash && window.location.hash !== '#home') {
      window.history.pushState(null, '', '#home');
    }
    if (activePage === 'cosmic') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActivePage('cosmic');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activePage]);

  const handleSelectPage = useCallback(
    (page: ActivePage) => {
      if (page === 'agency') {
        navigateToAgency();
      } else {
        navigateToCosmic();
      }
    },
    [navigateToAgency, navigateToCosmic]
  );

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      if (AGENCY_SECTION_IDS.has(sectionId)) {
        navigateToAgency(sectionId);
      } else if (activePage === 'cosmic') {
        scrollToElementById(sectionId);
      } else {
        setActivePage('cosmic');
        setPendingSectionId(sectionId);
      }
    },
    [activePage, navigateToAgency, scrollToElementById]
  );

  const handleSelectService = (service: ServiceOption) => {
    setSelectedService(service);
    navigateToAgency('contact');
  };

  const handleConsultService = (service: ServiceOption) => {
    const localizedLabel = copy.servicesSection.serviceLabels[service];
    setAssistantPrompt({
      text: copy.assistant.externalPromptTemplate(localizedLabel),
      serviceContext: service,
      nonce: Date.now(),
    });
    navigateToAgency('assistant');
  };

  const handleConsultProject = (project: ShowcaseProject) => {
    setAssistantPrompt({
      text: copy.assistant.externalProjectTemplate(project.title, project.categoryLabel),
      serviceContext: project.recommendedService,
      nonce: Date.now(),
    });
    navigateToAgency('assistant');
  };

  const handleApplyToEnquiry = (summary: string) => {
    setPrefilledDetails(summary);
    navigateToAgency('contact');
  };

  return (
    <div
      className={`relative min-h-screen ${
        activePage === 'agency' ? 'bg-[#030508]' : 'bg-[#02050d]'
      } text-slate-100`}
    >
      {activePage === 'cosmic' && mountCanvas && (
        <Suspense fallback={null}>
          <CosmicParticleCanvas />
        </Suspense>
      )}

      <div className="relative z-10">
        <ScrollProgressBar />
        <Navbar
          activePage={activePage}
          onSelectPage={handleSelectPage}
          onNavigateSection={handleNavigateSection}
          onStartProject={() => navigateToAgency('contact')}
        />

        {activePage === 'cosmic' ? (
          <>
            <main>
              <HeroSection
                onStartProject={() => navigateToAgency('contact')}
                onOpenAssistant={() => navigateToAgency('assistant')}
              />
              <HelixMetricsSection />
              <OceanStatementSection
                onExploreCapabilities={() => scrollToElementById('capability-deck')}
                onStartProject={() => navigateToAgency('contact')}
              />
              <Suspense
                fallback={<div className="min-h-[60vh] bg-[#02050d]" aria-hidden="true" />}
              >
                <StackedCapabilityDeck
                  onSelectService={handleSelectService}
                  onConsultService={handleConsultService}
                />
              </Suspense>
              <Suspense
                fallback={<div className="min-h-[40vh] bg-[#02050d]" aria-hidden="true" />}
              >
                <CosmicFaqSection
                  onStartProject={() => navigateToAgency('contact')}
                  onOpenAssistant={() => navigateToAgency('assistant')}
                />
              </Suspense>
              <Suspense
                fallback={<div className="min-h-[50vh] bg-[#02050d]" aria-hidden="true" />}
              >
                <GalaxyShowcaseSection
                  onStartProject={() => navigateToAgency('contact')}
                  onOpenAssistant={() => navigateToAgency('assistant')}
                  onOpenAgencyPage={() => navigateToAgency()}
                />
              </Suspense>
            </main>

            <footer className="relative z-10 border-t border-white/10 bg-[#02050d]/95 px-5 py-8 text-xs text-slate-400 lg:px-8">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-start">
                <div>
                  <p className="font-semibold text-slate-200">
                    {copy.brand.fullName} ·{' '}
                    <a
                      href={AGENCY_CONTACT.parentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#35c2ee] underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {AGENCY_CONTACT.partnerName}
                    </a>
                  </p>
                  <p className="mt-1 text-slate-400">{AGENCY_CONTACT.regionsServedLabel}</p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                  <a
                    href={AGENCY_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#35c2ee] transition-colors hover:text-white"
                  >
                    Facebook ({AGENCY_CONTACT.facebookHandle})
                  </a>
                  <span aria-hidden="true" className="text-white/20">
                    ·
                  </span>
                  <a
                    href={AGENCY_CONTACT.parentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    alnibras.pk
                  </a>
                </div>
              </div>
            </footer>
          </>
        ) : (
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#030508] pt-20 text-sm text-slate-400">
                Loading ANG Digital Agency...
              </div>
            }
          >
            <AgencyShowcasePage
              selectedService={selectedService}
              prefilledDetails={prefilledDetails}
              assistantPrompt={assistantPrompt}
              onSelectService={handleSelectService}
              onConsultService={handleConsultService}
              onConsultProject={handleConsultProject}
              onApplyToEnquiry={handleApplyToEnquiry}
              onBackToCosmic={navigateToCosmic}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AgencyExperience />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
