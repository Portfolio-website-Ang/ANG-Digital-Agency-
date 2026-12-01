import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Layers,
  Minus,
  Pause,
  Play,
  Plus,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  AGENCY_CONTACT,
  FaqCategory,
  ServiceCategoryFilter,
  ServiceOption,
  ShowcaseProject,
  TestimonialFilter,
  WorkFilter,
} from '../data/agencyData';
import { ScrollReveal } from './ScrollReveal';

const StrategyAssistant = lazy(() =>
  import('./StrategyAssistant').then((m) => ({ default: m.StrategyAssistant }))
);
const ContactAndPortal = lazy(() =>
  import('./ContactAndPortal').then((m) => ({ default: m.ContactAndPortal }))
);
const NewsletterSignup = lazy(() =>
  import('./NewsletterSignup').then((m) => ({ default: m.NewsletterSignup }))
);

interface AgencyShowcasePageProps {
  selectedService: ServiceOption | '';
  prefilledDetails: string;
  assistantPrompt: { text: string; serviceContext?: string; nonce: number } | null;
  onSelectService: (service: ServiceOption) => void;
  onConsultService: (service: ServiceOption) => void;
  onConsultProject: (project: ShowcaseProject) => void;
  onApplyToEnquiry: (summary: string) => void;
  onBackToCosmic: () => void;
}

const VALUE_PILLARS_EN = [
  {
    number: '01',
    title: 'All-Under-One-Roof Execution',
    description:
      'Replace fragmented freelancers and disconnected retainers with one coordinated strategy, design, SEO, and paid media partner.',
  },
  {
    number: '02',
    title: 'Conversion & Speed Engineering',
    description:
      'Mobile-first web architecture engineered for fast load times, executive clarity, and qualified consultation bookings.',
  },
  {
    number: '03',
    title: 'AI-Enhanced Growth Systems',
    description:
      'Combine disciplined human creative craft with practical Gemini strategy workflows to scale demand without inflating overhead.',
  },
];

const VALUE_PILLARS_AR = [
  {
    number: '01',
    title: 'تنفيذ متكامل تحت سقف واحد',
    description:
      'استبدل تشتت المزودين بشريك واحد ينسق الاستراتيجية وتصميم المواقع وSEO والإعلانات المدفوعة.',
  },
  {
    number: '02',
    title: 'هندسة السرعة ومعدلات التحويل',
    description:
      'بنية رقمية متوافقة مع الجوال ومصممة لسرعة التحميل ومسارات قرار واضحة ترفع حجوزات الاستشارات المؤهلة.',
  },
  {
    number: '03',
    title: 'أنظمة نمو مدعومة بالذكاء الاصطناعي',
    description:
      'دمج الإبداع البشري المنضبط مع تدفقات عمل استراتيجية ذكية لتوسيع الطلب بكفاءة دون تضخيم التكاليف.',
  },
];

const LEDGER_ROWS_EN = [
  {
    title: 'Unified Multi-Channel Execution',
    subtitle: 'Web · SEO · Branding · Social · Paid Acquisition',
    body: 'Instead of coordinating separate vendors, one dedicated ANG Digital Agency team aligns every channel around conversion and pipeline.',
    metric: '5 Pillars',
    metricCaption: 'Under one roof with shared KPIs',
  },
  {
    title: 'Rapid Milestone Reporting Cadence',
    subtitle: 'Discovery · Roadmap · Weekly Sprints · Live Portal',
    body: 'Transparent deliverables, testing outcomes, and client brief updates tracked cleanly inside your ANG Client Portal.',
    metric: '48 Hrs',
    metricCaption: 'Structured brief & sprint response',
  },
  {
    title: 'Complete Client Asset Control',
    subtitle: 'Source Code · Domains · Analytics · Ad Accounts',
    body: 'Every website, brand kit, search property, and paid acquisition account belongs fully to your business from day one.',
    metric: '100%',
    metricCaption: 'Full ownership & zero lock-in',
  },
];

const LEDGER_ROWS_AR = [
  {
    title: 'تنفيذ موحد عبر جميع القنوات الرقمية',
    subtitle: 'المواقع · السيو · الهوية · السوشيال · الإعلانات المدفوعة',
    body: 'بدلاً من تشتت الجهود بين عدة جهات، ينسق فريق وكالة ANG الرقمية كافة القنوات حول أهداف التحويل والنمو الفعلي.',
    metric: '5 ركائز',
    metricCaption: 'تحت سقف واحد بمؤشرات أداء مشتركة',
  },
  {
    title: 'إيقاع متابعة وتقارير مرحلية واضحة',
    subtitle: 'الاكتشاف · خارطة الطريق · سباقات أسبوعية · بوابة العملاء',
    body: 'رؤية مباشرة للمخرجات ونتائج الاختبارات وتحديثات المشروع داخل بوابة عملاء ANG الرقمية.',
    metric: '48 ساعة',
    metricCaption: 'استجابة منظمة للملخصات والمراحل',
  },
  {
    title: 'ملكية كاملة لجميع الأصول الرقمية',
    subtitle: 'الشيفرة المصدرية · النطاقات · التحليلات · الحسابات الإعلانية',
    body: 'كل موقع وهوية بصرية وحساب إعلاني وتحليلي يظل مملوكاً بالكامل لشركتك منذ اليوم الأول دون أي قيود.',
    metric: '100%',
    metricCaption: 'ملكية تامة دون أي احتكار',
  },
];

const TWO_WAYS_EN = {
  leftEyebrow: 'Done for you',
  leftMeta: 'End-to-End Agency Delivery',
  leftTitle: 'Ready to scale your digital growth?',
  leftBody:
    'Partner directly with ANG Digital Agency to architect your website, brand identity, search visibility, and paid acquisition engine.',
  leftSectionLabel: 'FULL AGENCY DELIVERY',
  leftPoints: [
    'Custom conversion-focused website & UX architecture',
    'Technical SEO, content clusters & authority building',
    'Brand identity system & performance ad creatives',
    'Dedicated Al Nibras Group partner team & 100% ownership',
  ],
  leftCta: 'Start Your Project Brief',
  rightEyebrow: 'Explore first',
  rightMeta: 'Gemini Free · Client Portal',
  rightTitle: 'See how ANG maps your roadmap.',
  rightBody:
    'Test campaign structures, channel budgets, and 90-day growth plans instantly with our live Strategy AI before committing budget.',
  rightSectionLabel: 'WHAT YOU CAN DO NOW',
  rightPoints: [
    'Multi-turn Gemini Free Strategy AI consultation',
    'Instant channel sequencing across Web, SEO & Paid Ads',
    'Copy AI strategy directly into your project brief',
    'Track live brief status inside the ANG Client Portal',
  ],
  rightCta: 'Consult Strategy AI',
  reassurance:
    'Not sure which fits? Explore a free roadmap with Strategy AI or submit a brief below — our senior strategists respond within 48 hours.',
};

const TWO_WAYS_AR = {
  leftEyebrow: 'تنفيذ متكامل',
  leftMeta: 'فريق وكالة ANG المتخصص',
  leftTitle: 'جاهز لتسريع نموك الرقمي؟',
  leftBody:
    'تعاون مباشرة مع وكالة ANG الرقمية لبناء موقعك وهويتك البصرية وظهورك في محركات البحث وحملاتك الإعلانية المدفوعة.',
  leftSectionLabel: 'التنفيذ الشامل للوكالة',
  leftPoints: [
    'تصميم وتطوير موقع مخصص يركز على التحويل والسرعة',
    'تحسين محركات البحث التقني وبناء استراتيجية المحتوى',
    'نظام هوية بصرية متكامل وتصاميم حملات إعلانية احترافية',
    'فريق شريك لمجموعة النبراس مع ملكية 100% لجميع الأصول',
  ],
  leftCta: 'ابدأ ملخص مشروعك الآن',
  rightEyebrow: 'استكشف أولاً',
  rightMeta: 'Gemini مجاني · بوابة العملاء',
  rightTitle: 'اختبر خارطة طريقك الرقمية أولاً.',
  rightBody:
    'استكشف هيكلة الحملات وتوزيع القنوات وخطة 90 يوماً فوراً عبر مستشار ANG الاستراتيجي المجاني قبل اعتماد الميزانية.',
  rightSectionLabel: 'ما يمكنك فعله الآن',
  rightPoints: [
    'استشارة فورية متعددة الأدوار عبر Gemini المجاني',
    'ترتيب أولويات الموقع والسيو والإعلانات المدفوعة',
    'نسخ الخطة المقترحة مباشرة إلى نموذج ملخص المشروع',
    'متابعة حالة طلبك ومراجعاته من داخل بوابة عملاء ANG',
  ],
  rightCta: 'استشر الذكاء الاستراتيجي',
  reassurance:
    'غير متأكد من الخيار الأنسب؟ جرّب مستشار الاستراتيجية المجاني أو أرسل ملخص مشروعك أدناه وسيتواصل معك فريقنا خلال 48 ساعة.',
};

function ServiceIcon({ title }: { title: ServiceOption }) {
  switch (title) {
    case 'Website Design & Development':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M3 9h18" />
          <path d="M9.5 13.5 7.5 15l2 1.5" />
          <path d="M14.5 13.5 16.5 15l-2 1.5" />
        </svg>
      );
    case 'SEO & Content Strategy':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5 21 21" />
          <path d="M7.5 12 9.8 9.7l1.6 1.6L14 8.5" />
        </svg>
      );
    case 'Social Media Management':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5.5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="18.5" r="2.5" />
          <path d="M8.3 10.8 15.7 6.7" />
          <path d="M8.3 13.2 15.7 17.3" />
        </svg>
      );
    case 'Branding & Creative Design':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m14.5 3.5 6 6-9.5 9.5H5v-6l9.5-9.5Z" />
          <path d="M12.5 5.5 18.5 11.5" />
          <path d="M4 20h16" />
        </svg>
      );
    case 'Performance Marketing':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 3v18h18" />
          <path d="m7 15 4-4 3 3 6-7" />
          <path d="M16 7h4v4" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="m14.8 9.2-1.8 4.6-4.6 1.8 1.8-4.6 4.6-1.8Z" />
        </svg>
      );
  }
}

export function AgencyShowcasePage({
  selectedService,
  prefilledDetails,
  assistantPrompt,
  onSelectService,
  onConsultService,
  onConsultProject,
  onApplyToEnquiry,
  onBackToCosmic,
}: AgencyShowcasePageProps) {
  const { copy, isRtl, language } = useLanguage();

  // Band 1: 3D Tilted Vertical Showcase Coverflow Carousel
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  // Interactive section states
  const [serviceFilter, setServiceFilter] = useState<ServiceCategoryFilter>('all');
  const [testimonialFilter, setTestimonialFilter] = useState<TestimonialFilter>('all');
  const [reviewOffset, setReviewOffset] = useState(0);
  const [workFilter, setWorkFilter] = useState<WorkFilter>('all');
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('all');
  const [openFaqId, setOpenFaqId] = useState<string>(copy.faqSection.items[0].id);
  const [openProcessStep, setOpenProcessStep] = useState<string>('01');
  const [activeProject, setActiveProject] = useState<ShowcaseProject | null>(null);
  const [studioImgFailed, setStudioImgFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Build 4 portrait coverflow showcase cards from ANG's real verified engagements & projects
  const carouselSlides = [
    {
      id: 'slide-al-nibras',
      category: copy.testimonialsSection.items[0].engagementDuration,
      title: copy.brand.partnerName,
      metricLine1: copy.testimonialsSection.items[0].metricOutcome,
      metricLine2: copy.servicesSection.serviceLabels[copy.testimonialsSection.items[0].service],
      image: AGENCY_CONTACT.bannerImage,
      service: 'Multiple Services / Strategy' as ServiceOption,
    },
    {
      id: 'slide-web',
      category: copy.workSection.projects[0].categoryLabel,
      title: copy.workSection.projects[0].title,
      metricLine1: copy.testimonialsSection.items[1].metricOutcome,
      metricLine2: copy.workSection.projects[0].subtitle,
      image: copy.workSection.projects[0].imagePath,
      service: copy.workSection.projects[0].recommendedService,
    },
    {
      id: 'slide-brand',
      category: copy.workSection.projects[1].categoryLabel,
      title: copy.workSection.projects[1].title,
      metricLine1: copy.testimonialsSection.items[3].metricOutcome,
      metricLine2: copy.workSection.projects[1].subtitle,
      image: copy.workSection.projects[1].imagePath,
      service: copy.workSection.projects[1].recommendedService,
    },
    {
      id: 'slide-seo',
      category: copy.testimonialsSection.items[2].engagementDuration,
      title: copy.testimonialsSection.items[2].organization,
      metricLine1: copy.testimonialsSection.items[2].metricOutcome,
      metricLine2: copy.servicesSection.serviceLabels[copy.testimonialsSection.items[2].service],
      image: AGENCY_CONTACT.studioImage,
      service: 'SEO & Content Strategy' as ServiceOption,
    },
  ];

  const slideCount = carouselSlides.length;

  useEffect(() => {
    if (carouselPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % slideCount);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, slideCount]);

  const scrollToLocal = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const visibleServices =
    serviceFilter === 'all'
      ? copy.servicesSection.items
      : copy.servicesSection.items.filter((item) => item.category === serviceFilter);

  const visibleTestimonials =
    testimonialFilter === 'all'
      ? copy.testimonialsSection.items
      : copy.testimonialsSection.items.filter((item) => item.category === testimonialFilter);

  const orderedTestimonials =
    visibleTestimonials.length > 1
      ? [
          ...visibleTestimonials.slice(reviewOffset % visibleTestimonials.length),
          ...visibleTestimonials.slice(0, reviewOffset % visibleTestimonials.length),
        ]
      : visibleTestimonials;

  const visibleProjects =
    workFilter === 'all'
      ? copy.workSection.projects
      : copy.workSection.projects.filter((project) => project.category === workFilter);

  const visibleFaqs =
    faqCategory === 'all'
      ? copy.faqSection.items
      : copy.faqSection.items.filter((item) => item.category === faqCategory);

  const valuePillars = language === 'ar' ? VALUE_PILLARS_AR : VALUE_PILLARS_EN;
  const ledgerRows = language === 'ar' ? LEDGER_ROWS_AR : LEDGER_ROWS_EN;
  const twoWays = language === 'ar' ? TWO_WAYS_AR : TWO_WAYS_EN;

  const handleFaqCategoryChange = (nextCategory: FaqCategory) => {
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
    <div id="agency-top" className="min-h-screen bg-[#030508] text-slate-100">
      <main>
      {/* =====================================================================
          BAND 1 — JET-BLACK HERO + GLOWING 3D INFINITY LOOP + VOLUMETRIC CYAN BEAM
          + TALL VERTICAL 3D COVERFLOW CAROUSEL
      ===================================================================== */}
      <section
        id="approach"
        className="relative overflow-hidden bg-[#030508] pb-24 pt-28 text-white lg:pb-28 lg:pt-32"
      >
        {/* Dramatic diagonal volumetric cyan beam sweeping down-right across jet black */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 46% 36% at 50% 19%, rgba(53, 194, 238, 0.34) 0%, rgba(14, 165, 233, 0.12) 40%, transparent 72%), linear-gradient(122deg, rgba(53, 194, 238, 0.0) 14%, rgba(53, 194, 238, 0.13) 44%, rgba(53, 194, 238, 0.04) 60%, rgba(53, 194, 238, 0.0) 78%)',
          }}
        />

        {/* Subtle geometric polygon wireframe halo behind infinity loop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 280"
          className="pointer-events-none absolute left-1/2 top-20 h-[240px] w-[540px] -translate-x-1/2 opacity-20"
          fill="none"
        >
          <polygon points="300,18 465,78 515,180 390,250 210,250 85,180 135,78" stroke="#35c2ee" strokeWidth="0.7" />
          <polygon points="300,52 425,100 450,185 300,228 150,185 175,100" stroke="#7dd3fc" strokeWidth="0.6" />
          <line x1="135" y1="78" x2="450" y2="185" stroke="#35c2ee" strokeWidth="0.5" />
          <line x1="465" y1="78" x2="150" y2="185" stroke="#35c2ee" strokeWidth="0.5" />
        </svg>

        <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
          {/* Quiet return link to Page 1 */}
          <div className="mb-6 flex items-center justify-center">
            <button
              type="button"
              onClick={onBackToCosmic}
              className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium tracking-wider text-slate-400 transition-colors hover:text-[#35c2ee] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#35c2ee]"
            >
              <ArrowLeft
                className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              <span>{copy.agencyPage.backToCosmic}</span>
            </button>
          </div>

          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            {/* Luminous 3D Neon-Glass Infinity Emblem matching video top focal */}
            <div className="relative flex h-36 w-72 items-center justify-center sm:h-44 sm:w-[340px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(53,194,238,0.5) 0%, rgba(14,165,233,0.18) 55%, transparent 78%)',
                }}
              />
              <svg
                viewBox="0 0 300 130"
                className="relative h-full w-full drop-shadow-[0_0_26px_rgba(53,194,238,0.9)]"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="angInfinityOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e0f7ff" />
                    <stop offset="35%" stopColor="#35c2ee" />
                    <stop offset="68%" stopColor="#bae6fd" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                  <linearGradient id="angInfinityCore" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="50%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>
                {/* Wide glowing glass tube */}
                <path
                  d="M82 24C48 24 24 44 24 65C24 86 48 106 82 106C118 106 138 65 150 65C162 65 182 106 218 106C252 106 276 86 276 65C276 44 252 24 218 24C182 24 162 65 150 65C138 65 118 24 82 24Z"
                  stroke="url(#angInfinityOuter)"
                  strokeWidth="15"
                  strokeLinecap="round"
                  opacity="0.32"
                />
                <path
                  d="M82 24C48 24 24 44 24 65C24 86 48 106 82 106C118 106 138 65 150 65C162 65 182 106 218 106C252 106 276 86 276 65C276 44 252 24 218 24C182 24 162 65 150 65C138 65 118 24 82 24Z"
                  stroke="url(#angInfinityOuter)"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                {/* Crisp white specular inner filament */}
                <path
                  d="M82 28C51 28 30 46 30 65C30 84 51 102 82 102C116 102 137 65 150 65C163 65 184 102 218 102C249 102 270 84 270 65C270 46 249 28 218 28C184 28 163 65 150 65C137 65 116 28 82 28Z"
                  stroke="url(#angInfinityCore)"
                  strokeWidth="2.2"
                  opacity="0.9"
                />
              </svg>
              {!logoFailed && (
                <img
                  src={AGENCY_CONTACT.logoImage}
                  alt={`${copy.brand.fullName} — ${copy.brand.partnerName}`}
                  width={112}
                  height={112}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="absolute h-24 w-24 rounded-full border-2 border-[#bae6fd]/85 bg-[#04070d] object-cover shadow-[0_0_36px_rgba(53,194,238,0.88)] sm:h-28 sm:w-28"
                />
              )}
            </div>

            {/* Mixed bold-white + thin translucent gray display headline matching video */}
            <h1
              className="font-display mt-3 max-w-3xl tracking-tight"
              style={{
                fontSize: 'clamp(2.35rem, 5.2vw, 4.25rem)',
                lineHeight: 1.07,
                textWrap: 'balance',
              }}
            >
              {language === 'ar' ? (
                <>
                  <span className="block">
                    <span className="font-extrabold text-white">{copy.brand.shortName}</span>{' '}
                    <span className="font-light text-slate-400">{copy.approach.eyebrow}</span>
                  </span>
                  <span className="mt-1 block font-extrabold text-white">
                    {copy.approach.headline}
                  </span>
                </>
              ) : (
                <>
                  <span className="block">
                    <span className="font-extrabold text-white">ANG</span>{' '}
                    <span className="font-light text-slate-400">Digital Agency</span>
                  </span>
                  <span className="mt-1 block">
                    <span className="font-extrabold text-white">Good marketing</span>{' '}
                    <span className="font-light text-slate-400">is more than</span>
                  </span>
                  <span className="block font-light text-slate-400">being seen.</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-[15px]">
              {copy.approach.body}
            </p>

            {/* Twin video-exact CTAs: Solid cyan pill w/ solid black circle arrow + dark capsule */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollToLocal('contact')}
                className="group inline-flex min-h-[46px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#35c2ee] py-1.5 pe-1.5 ps-5 text-xs font-bold text-[#05070c] shadow-[0_0_32px_rgba(53,194,238,0.34)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#52cef5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee] sm:text-sm"
              >
                <span>{copy.hero.primaryCta}</span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#05070c] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight
                    className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToLocal('assistant')}
                className="group inline-flex min-h-[46px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/15 bg-[#0b0e14] py-1.5 pe-5 ps-2 text-xs font-medium text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#35c2ee]/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee] sm:text-sm"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-[#35c2ee]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{copy.hero.secondaryCta}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => scrollToLocal('work')}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-[#35c2ee]"
            >
              <span>{copy.agencyPage.viewCaseStudies}</span>
              <ArrowRight
                className={`h-3 w-3 ${isRtl ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* 3D Tilted Portrait Coverflow Showcase Carousel (video 00:01–00:05) */}
          <div className="mt-12">
            <div
              className="relative mx-auto flex h-[380px] w-full max-w-4xl items-center justify-center sm:h-[420px]"
              style={{ perspective: '1250px' }}
            >
              {carouselSlides.map((slide, idx) => {
                let delta = idx - carouselIndex;
                if (delta > slideCount / 2) delta -= slideCount;
                if (delta < -slideCount / 2) delta += slideCount;

                const absDelta = Math.abs(delta);
                const isCenter = delta === 0;
                const dir = isRtl ? -1 : 1;

                const translateX = delta * 245 * dir;
                const translateZ = isCenter ? 55 : -115 - absDelta * 45;
                const rotateY = delta * -26 * dir;
                const scale = isCenter ? 1 : Math.max(0.76, 0.87 - absDelta * 0.08);
                const opacity = absDelta > 1 ? 0 : isCenter ? 1 : 0.68;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        onSelectService(slide.service);
                      } else {
                        setCarouselIndex(idx);
                      }
                    }}
                    className={`absolute flex h-[350px] w-[245px] cursor-pointer flex-col overflow-hidden rounded-2xl border bg-[#080a0f] text-start transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee] sm:h-[385px] sm:w-[275px] ${
                      isCenter
                        ? 'z-30 border-white/22 shadow-[0_30px_80px_rgba(0,0,0,0.92),0_0_32px_rgba(53,194,238,0.14)]'
                        : 'z-10 border-white/10 hover:border-white/25'
                    }`}
                    style={{
                      transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      opacity,
                      pointerEvents: absDelta > 1 ? 'none' : 'auto',
                    }}
                  >
                    <div className="relative h-[55%] w-full overflow-hidden bg-[#05070b]">
                      <img
                        src={slide.image}
                        alt={`${slide.title} — ${slide.category} by ANG Digital Agency`}
                        width={1000}
                        height={747}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#080a0f] to-transparent" />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.16em] text-[#35c2ee] uppercase">
                          {slide.category}
                        </p>
                        <h2 className="font-display mt-1.5 text-base font-bold text-white sm:text-lg">
                          {slide.title}
                        </h2>
                      </div>
                      <div className="space-y-1 border-t border-white/10 pt-3">
                        <p className="font-mono text-xs font-semibold tabular-nums text-slate-200">
                          {slide.metricLine1}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">{slide.metricLine2}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Minimal dark circular carousel controls matching video 00:02 */}
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setCarouselIndex((prev) => (prev - 1 + slideCount) % slideCount)}
                aria-label={copy.agencyPage.prevSlideAria}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-[#0a0d13] text-slate-400 transition-colors hover:border-[#35c2ee] hover:text-white"
              >
                <ArrowLeft className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCarouselPaused((prev) => !prev)}
                aria-label={
                  carouselPaused
                    ? copy.agencyPage.playCarouselAria
                    : copy.agencyPage.pauseCarouselAria
                }
                className="grid h-9 w-9 place-items-center rounded-full border border-white/18 bg-[#0e121a] text-white transition-colors hover:border-[#35c2ee] hover:text-[#35c2ee]"
              >
                {carouselPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCarouselIndex((prev) => (prev + 1) % slideCount)}
                aria-label={copy.agencyPage.nextSlideAria}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-[#0a0d13] text-slate-400 transition-colors hover:border-[#35c2ee] hover:text-white"
              >
                <ArrowRight className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2 — PURE-WHITE EDITORIAL "ABOUT ANG" SPLIT + 3-COL STATS + HAIRLINE DIRECTORY
          (Matched to video 00:06–00:10)
      ===================================================================== */}
      <section id="about" className="bg-white py-24 text-slate-900">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[1.12fr_0.88fr]">
            <ScrollReveal distancePx={22}>
              <h2
                className="font-display text-3xl tracking-tight sm:text-5xl"
                style={{ lineHeight: 1.12, textWrap: 'balance' }}
              >
                <span className="block font-light text-slate-400">{copy.about.eyebrow}</span>
                <span className="mt-0.5 block font-bold text-slate-950">
                  {copy.about.headline}
                </span>
              </h2>

              <p className="mt-7 text-sm leading-7 text-slate-600 sm:text-[15px]">
                {copy.about.paragraphOnePrefix}{' '}
                <strong className="font-semibold text-slate-950">
                  {copy.brand.partnerName}
                </strong>
                , {copy.about.paragraphOneSuffix}
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-[15px]">
                {copy.about.paragraphTwo}
              </p>

              <div className="mt-8 flex items-center gap-3.5 pt-2">
                {!logoFailed && (
                  <img
                    src={AGENCY_CONTACT.logoImage}
                    alt={`${copy.brand.fullName} logo`}
                    width={44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-full border border-slate-200 bg-slate-950 object-cover"
                  />
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-950">
                    {copy.brand.fullName} ·{' '}
                    <a
                      href={AGENCY_CONTACT.parentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#0284c7]"
                    >
                      {copy.brand.partnerName}
                    </a>
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToLocal('contact')}
                    className="mt-0.5 text-xs font-medium text-slate-600 underline underline-offset-4 transition-colors hover:text-slate-950"
                  >
                    {AGENCY_CONTACT.websiteLabel}
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {/* Tall editorial portrait frame matching video 00:07 */}
            <ScrollReveal delayMs={100} distancePx={22}>
              <div className="overflow-hidden rounded-lg bg-slate-100">
                <div className="aspect-[3/4] max-h-[450px] w-full overflow-hidden">
                  {!studioImgFailed ? (
                    <img
                      src={AGENCY_CONTACT.studioImage}
                      alt={`${copy.about.studioFallbackTitle} — ANG Digital Agency studio team`}
                      width={1000}
                      height={747}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => setStudioImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 p-8 text-center text-white">
                      <Building2 className="h-10 w-10 text-[#35c2ee]" aria-hidden="true" />
                      <p className="font-display mt-3 text-lg font-bold">
                        {copy.about.studioFallbackTitle}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* 3-Column Light Editorial Metrics Strip (video 00:08) */}
          <ScrollReveal
            delayMs={80}
            className="mt-14 grid gap-8 border-y border-slate-200 py-9 md:grid-cols-3"
          >
            {copy.agencyPage.metricsStrip.map((metric) => (
              <div key={metric.value}>
                <p className="font-display text-2xl font-light tracking-tight text-slate-500 sm:text-3xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-xs leading-6 text-slate-500">{metric.label}</p>
              </div>
            ))}
          </ScrollReveal>

          {/* Ultra-Clean Hairline Directory Table (video 00:09–00:10) */}
          <ScrollReveal delayMs={100} className="mt-14">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {copy.agencyPage.directoryHeadline}
            </h3>

            <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
              {copy.about.principles.map((principle) => (
                <div
                  key={principle.number}
                  className="grid items-center gap-2 py-4 sm:grid-cols-[0.34fr_0.58fr_0.08fr]"
                >
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">
                      {copy.about.workingPrincipleEyebrow} · {principle.number}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-950">
                      {principle.title}
                    </p>
                  </div>
                  <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                    {principle.description}
                  </p>
                  <div className="hidden justify-end sm:flex">
                    <ArrowRight
                      className={`h-3.5 w-3.5 text-slate-400 ${isRtl ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ))}

              {copy.about.pillars.map((pillar) => (
                <button
                  key={pillar.title}
                  type="button"
                  onClick={() => scrollToLocal('services')}
                  className="group grid w-full items-center gap-2 py-4 text-start transition-colors hover:bg-slate-50 sm:grid-cols-[0.34fr_0.58fr_0.08fr]"
                >
                  <div>
                    <p className="text-[11px] font-medium text-slate-400">{copy.brand.shortName}</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-950 group-hover:text-[#0284c7]">
                      {pillar.title}
                    </p>
                  </div>
                  <p className="text-xs leading-6 text-slate-500 sm:text-sm">
                    {pillar.description}
                  </p>
                  <div className="hidden justify-end sm:flex">
                    <ArrowRight
                      className={`h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0284c7] ${
                        isRtl ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>

            {/* Video-exact cyan pill button with solid black circle arrow */}
            <div className="mt-8 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={() => scrollToLocal('assistant')}
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#35c2ee] py-1.5 pe-1.5 ps-5 text-[11px] font-bold tracking-wider text-[#05070c] uppercase transition-all hover:bg-[#52cef5]"
              >
                <span>{copy.agencyPage.directoryCta}</span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#05070c] text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight
                    className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <p className="text-xs text-slate-500">
                {copy.agencyPage.faqCtaPrompt}{' '}
                <button
                  type="button"
                  onClick={() => scrollToLocal('contact')}
                  className="font-semibold text-slate-900 underline underline-offset-4 hover:text-[#0284c7]"
                >
                  {copy.hero.primaryCta}
                </button>
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          BAND 3 — JET-BLACK "WHAT WE DO FOR YOUR BUSINESS." ARCHITECTURAL 2-COL HAIRLINE GRID
          (Matched to video 00:11)
      ===================================================================== */}
      <section id="services" className="bg-[#030508] py-24 text-white">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <ScrollReveal className="mx-auto max-w-xl text-center" distancePx={22}>
            <h2
              className="font-display text-3xl tracking-tight sm:text-5xl"
              style={{ lineHeight: 1.12, textWrap: 'balance' }}
            >
              <span className="font-bold text-white">
                {copy.agencyPage.servicesHeadingBold}
              </span>{' '}
              <span className="block font-light text-slate-400">
                {copy.agencyPage.servicesHeadingLight}
              </span>
            </h2>
            <p className="mt-4 text-xs leading-6 text-slate-400 sm:text-sm">
              {copy.servicesSection.subtitle}
            </p>

            <div
              className="mt-7 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-[#090c12] p-1"
              role="tablist"
              aria-label={copy.servicesSection.filterAria}
            >
              {copy.servicesSection.filters.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={serviceFilter === tab.id}
                  onClick={() => setServiceFilter(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    serviceFilter === tab.id
                      ? 'bg-[#35c2ee] text-[#05070c]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </ScrollReveal>

          {/* Tight Architectural Hairline 2-Column Bento Matrix matching video frame 6 */}
          <div className="mt-12 grid overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.09] gap-px md:grid-cols-2">
            {visibleServices.map((service) => {
              const localizedTitle = copy.servicesSection.serviceLabels[service.title];
              return (
                <article
                  key={service.number}
                  className="group flex flex-col justify-between bg-[#06080d] p-7 transition-colors duration-200 hover:bg-[#0b0f17] sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500">
                        {service.number}
                      </span>
                      <span className="text-slate-500 transition-colors group-hover:text-[#35c2ee]">
                        <ServiceIcon title={service.title} />
                      </span>
                    </div>

                    <h3 className="font-display mt-4 text-xl font-bold text-white sm:text-2xl">
                      {localizedTitle}
                    </h3>

                    <p className="mt-2.5 text-xs leading-6 text-slate-400 sm:text-sm">
                      {service.description}
                    </p>

                    <ul className="mt-5 space-y-1.5 text-xs text-slate-300">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#35c2ee]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => onConsultService(service.title)}
                      className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase transition-colors hover:text-white"
                    >
                      {copy.servicesSection.planWithAi}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectService(service.title)}
                      aria-label={`${copy.servicesSection.requestScope}: ${localizedTitle}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#35c2ee] text-[#05070c] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:bg-[#52cef5]"
                    >
                      <ArrowRight
                        className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}

            {/* 06 Custom Roadmap cell completing the architectural matrix */}
            <article className="group flex flex-col justify-between bg-[#080d14] p-7 transition-colors duration-200 hover:bg-[#0d1521] sm:p-8">
              <div>
                <span className="font-mono text-[11px] font-medium tabular-nums text-[#35c2ee]">
                  06
                </span>
                <h3 className="font-display mt-4 text-xl font-bold text-white sm:text-2xl">
                  {copy.servicesSection.customRoadmapTitle}
                </h3>
                <p className="mt-2.5 text-xs leading-6 text-slate-300 sm:text-sm">
                  {copy.servicesSection.customRoadmapBody}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between pt-4">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[#35c2ee] uppercase">
                  {copy.servicesSection.customRoadmapCta}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectService('Multiple Services / Strategy')}
                  aria-label={copy.servicesSection.customRoadmapCta}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#35c2ee] text-[#05070c] transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <ArrowRight
                    className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </article>
          </div>

          {/* Centered video-exact bottom CTA pair below the services grid */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => scrollToLocal('contact')}
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#35c2ee] py-1.5 pe-1.5 ps-5 text-[11px] font-bold tracking-wider text-[#05070c] uppercase transition-all hover:bg-[#52cef5]"
            >
              <span>{copy.hero.primaryCta}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#05070c] text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight
                  className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToLocal('assistant')}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[11px] font-semibold tracking-wider text-slate-300 uppercase transition-colors hover:text-white"
            >
              <span>{copy.hero.secondaryCta}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/20 text-white">
                <ArrowRight
                  className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 4 — JET-BLACK AI GROWTH & TYPOGRAPHIC VALUE LEDGER + LIVE GEMINI FREE ASSISTANT
          (Matched to video 00:13–00:15)
      ===================================================================== */}
      <section
        id="assistant-banner"
        className="relative overflow-hidden border-t border-white/[0.08] bg-[#030508] pt-24 text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72"
          style={{
            background:
              'radial-gradient(ellipse 55% 50% at 50% 0%, rgba(53, 194, 238, 0.22), transparent 72%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-5xl px-5 lg:px-8">
          <ScrollReveal className="mx-auto max-w-3xl text-center" distancePx={22}>
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#35c2ee] uppercase">
              {copy.agencyPage.aiEyebrow}
            </p>
            <h2
              className="font-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.agencyPage.aiHeadingStart}{' '}
              <span className="text-[#35c2ee]">{copy.agencyPage.aiHeadingAccent}</span>{' '}
              {copy.agencyPage.aiHeadingEnd}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-xs leading-6 text-slate-400 sm:text-sm">
              {copy.assistant.subtitle}
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => scrollToLocal('assistant')}
                className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-full bg-[#35c2ee] px-6 py-2 text-xs font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
              >
                {copy.hero.secondaryCta}
              </button>
            </div>
          </ScrollReveal>

          {/* 3 Dark Minimal AI Pillar Cards */}
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {valuePillars.map((pillar, idx) => (
              <ScrollReveal key={pillar.number} delayMs={idx * 80} distancePx={18} className="flex">
                <div className="w-full rounded-xl border border-white/[0.09] bg-[#080b11] p-6 transition-colors hover:border-[#35c2ee]/45">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-[#35c2ee]/30 bg-[#35c2ee]/10 font-mono text-xs font-bold text-[#35c2ee]">
                    {pillar.number}
                  </span>
                  <h3 className="font-display mt-4 text-base font-bold text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-400">{pillar.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* Signature High-Contrast Typographic Value Ledger (video Strip 2 Frame 1) */}
          <ScrollReveal
            delayMs={100}
            className="mt-16 divide-y divide-white/10 border-y border-white/10"
          >
            {ledgerRows.map((row) => (
              <div
                key={row.title}
                className="grid items-center gap-6 py-8 md:grid-cols-[1.25fr_0.75fr]"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                    {row.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{row.subtitle}</p>
                  <p className="mt-3 max-w-xl text-xs leading-6 text-slate-400 sm:text-sm">
                    {row.body}
                  </p>
                </div>
                <div className="md:text-end">
                  <p className="font-display text-3xl font-extrabold tracking-tight tabular-nums text-white sm:text-4xl">
                    {row.metric}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{row.metricCaption}</p>
                </div>
              </div>
            ))}
          </ScrollReveal>
        </div>

        {/* Live Multi-Turn Gemini Free Strategy Assistant */}
        <div className="mt-4">
          <Suspense
            fallback={<div className="min-h-[420px] bg-[#030508]" aria-hidden="true" />}
          >
            <StrategyAssistant
              externalPrompt={assistantPrompt}
              onApplyToEnquiry={onApplyToEnquiry}
            />
          </Suspense>
        </div>
      </section>

      {/* =====================================================================
          BAND 5 — PURE-WHITE "CLIENT VOICES: HEAR WHAT THEY SAY!" + DARK 5.0 CARD
          (Matched to video Strip 2 Frame 1 & Frame 5)
      ===================================================================== */}
      <section id="testimonials" className="bg-white py-24 text-slate-900">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <ScrollReveal distancePx={22}>
            <p className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
              <span className="text-[#35c2ee]">—</span> {copy.testimonialsSection.eyebrow}
            </p>
            <h2
              className="font-display mt-2 text-3xl tracking-tight sm:text-5xl"
              style={{ lineHeight: 1.08, textWrap: 'balance' }}
            >
              {language === 'ar' ? (
                <>
                  <span className="font-extrabold text-slate-950">
                    {copy.agencyPage.reviewsHeadingBold}
                  </span>{' '}
                  <span className="block font-light text-slate-400">
                    {copy.agencyPage.reviewsHeadingMuted}
                  </span>
                </>
              ) : (
                <>
                  <span className="block">
                    <span className="font-extrabold text-slate-950">Client</span>{' '}
                    <span className="font-light text-slate-400">Voices:</span>
                  </span>
                  <span className="block">
                    <span className="font-extrabold text-slate-950">Hear What</span>{' '}
                    <span className="font-light text-slate-400">They Say!</span>
                  </span>
                </>
              )}
            </h2>
            <p className="mt-3 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
              {copy.agencyPage.reviewsSubnote}
            </p>
          </ScrollReveal>

          {/* Compact Solid Black 5.0 Rating Summary Card (exact video look) */}
          <ScrollReveal delayMs={80} distancePx={18} className="mt-7">
            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-[#07090e] p-6 text-white shadow-[0_20px_50px_rgba(15,23,42,0.16)] md:flex-row md:items-center">
              <div className="flex items-center gap-4">
                <span className="font-display text-4xl font-extrabold tabular-nums text-white sm:text-5xl">
                  5.0
                </span>
                <div>
                  <div className="flex items-center gap-1 text-amber-400" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {copy.agencyPage.reviewsScoreCaption}
                  </p>
                </div>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="tablist"
                aria-label={copy.testimonialsSection.filterAria}
              >
                {copy.testimonialsSection.filters.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={testimonialFilter === tab.id}
                    onClick={() => {
                      setTestimonialFilter(tab.id);
                      setReviewOffset(0);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      testimonialFilter === tab.id
                        ? 'bg-[#35c2ee] text-[#05070c]'
                        : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Clean Crisp White Review Cards matching video */}
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {orderedTestimonials.slice(0, 3).map((item) => {
              const localizedService = copy.servicesSection.serviceLabels[item.service];
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-display grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#35c2ee]/15 text-xs font-extrabold text-[#0284c7]">
                        {item.authorName.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display truncate text-sm font-bold text-slate-950">
                          {item.authorName}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {item.authorRole} · {item.organization}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-0.5 text-amber-400">
                      {[0, 1, 2, 3, 4].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    <p className="font-display mt-4 text-sm font-bold text-slate-950">
                      {item.metricOutcome}
                    </p>

                    <blockquote className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                      “{item.quote}”
                    </blockquote>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-[11px] text-slate-500">
                    <span className="truncate">{localizedService}</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(item.service)}
                      className="shrink-0 font-semibold text-[#0284c7] hover:text-slate-950"
                    >
                      {copy.testimonialsSection.exploreScope}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Review Carousel Pager + CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => scrollToLocal('contact')}
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#35c2ee] py-1.5 pe-1.5 ps-5 text-[11px] font-bold tracking-wider text-[#05070c] uppercase transition-all hover:bg-[#52cef5]"
            >
              <span>{copy.agencyPage.reviewsCtaLabel}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#05070c] text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight
                  className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {visibleTestimonials.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setReviewOffset(
                      (prev) => (prev - 1 + visibleTestimonials.length) % visibleTestimonials.length
                    )
                  }
                  aria-label={copy.agencyPage.prevSlideAria}
                  className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 transition-colors hover:border-slate-950 hover:text-slate-950"
                >
                  <ArrowLeft className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReviewOffset((prev) => (prev + 1) % visibleTestimonials.length)
                  }
                  aria-label={copy.agencyPage.nextSlideAria}
                  className="grid h-9 w-9 place-items-center rounded-full bg-slate-950 text-white transition-colors hover:bg-[#0284c7]"
                >
                  <ArrowRight className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 6 — JET-BLACK "HOW OUR PROCESS WORKS" EXPANDABLE ACCORDION
          (Matched to video Strip 2 Frame 2 top)
      ===================================================================== */}
      <section id="process" className="bg-[#030508] py-24 text-white">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <ScrollReveal className="mx-auto max-w-xl text-center" distancePx={22}>
            <h2
              className="font-display text-3xl font-bold tracking-tight sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              <span className="text-white">{copy.agencyPage.processHeadingBold}</span>{' '}
              <span className="text-[#35c2ee]">{copy.agencyPage.processHeadingAccent}</span>
            </h2>
            <p className="mt-3 text-xs leading-6 text-slate-400 sm:text-sm">
              {copy.processSection.subtitle}
            </p>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {copy.processSection.steps.map((step) => {
              const isOpen = openProcessStep === step.number;
              return (
                <div key={step.number}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenProcessStep((prev) => (prev === step.number ? '' : step.number))
                    }
                    className="flex min-h-[68px] w-full items-center justify-between gap-4 py-4 text-start transition-colors hover:text-[#35c2ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35c2ee]"
                  >
                    <div className="flex items-baseline gap-6 sm:gap-9">
                      <span className="font-mono text-xl font-light tabular-nums text-[#35c2ee] sm:text-2xl">
                        {step.number}
                      </span>
                      <span className="font-display text-lg font-semibold text-white sm:text-xl">
                        {step.title}
                      </span>
                    </div>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-[#35c2ee]">
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pb-5 ps-12 pe-6 text-xs leading-7 text-slate-300 sm:ps-16 sm:text-sm">
                      {step.description}
                    </div>
                  )}
                </div>
              );
            })}
          </ScrollReveal>

          {/* Compact video-exact bottom strip ("Step one is a clear discovery conversation...") */}
          <ScrollReveal
            delayMs={120}
            className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-full border border-white/10 bg-[#080b11] px-6 py-3"
          >
            <p className="text-xs font-medium text-slate-300 sm:text-sm">
              {copy.agencyPage.processBannerText}
            </p>
            <button
              type="button"
              onClick={() => scrollToLocal('contact')}
              className="inline-flex min-h-[38px] shrink-0 items-center whitespace-nowrap rounded-full bg-[#35c2ee] px-5 py-1.5 text-xs font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
            >
              {copy.agencyPage.processBannerCta}
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          BAND 7 — PURE-WHITE EDITORIAL "SELECTED WORK:" SHOWCASE
          (Matched to video Strip 2 Frames 2–3)
      ===================================================================== */}
      <section id="work" className="ang-below-fold bg-white py-24 text-slate-900">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <ScrollReveal
            className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
            distancePx={22}
          >
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {copy.workSection.eyebrow}:
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-6 text-slate-500 sm:text-sm">
                {copy.workSection.subtitle}
              </p>
            </div>

            <div
              className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1"
              role="tablist"
              aria-label={copy.workSection.filterAria}
            >
              {copy.workSection.filters.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={workFilter === tab.id}
                  onClick={() => setWorkFilter(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    workFilter === tab.id
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {visibleProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delayMs={idx * 90} distancePx={20} className="flex">
                <article className="group flex w-full flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
                    {!failedImages[project.id] ? (
                      <img
                        src={project.imagePath}
                        alt={project.imageAlt}
                        width={1000}
                        height={747}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 p-8 text-center text-white">
                        <Layers className="h-10 w-10 text-[#35c2ee]" aria-hidden="true" />
                        <p className="font-display mt-3 text-xl font-bold">{project.title}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-1 flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.16em] text-[#0284c7] uppercase">
                        {project.categoryLabel} · {copy.workSection.showcaseLabel}
                      </p>
                      <h3 className="font-display mt-1.5 text-xl font-bold text-slate-950">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                        {project.summary}
                      </p>

                      <dl className="mt-4 space-y-2 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs leading-5">
                        <div>
                          <dt className="inline font-bold text-slate-900">
                            {language === 'ar' ? 'التحدي: ' : 'Challenge: '}
                          </dt>
                          <dd className="inline text-slate-600">{project.challenge}</dd>
                        </div>
                        <div>
                          <dt className="inline font-bold text-slate-900">
                            {language === 'ar' ? 'الحل: ' : 'Solution: '}
                          </dt>
                          <dd className="inline text-slate-600">{project.solution}</dd>
                        </div>
                        <div>
                          <dt className="inline font-bold text-[#0284c7]">
                            {language === 'ar' ? 'النتيجة: ' : 'Outcome: '}
                          </dt>
                          <dd className="inline font-medium text-slate-900">
                            {project.outcomeFocus}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs text-slate-500">{project.subtitle}</span>
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="group/btn inline-flex min-h-[38px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-[#35c2ee] py-1 pe-1.5 ps-4 text-[11px] font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
                      >
                        <span>{copy.workSection.inspectDirection}</span>
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#05070c] text-white">
                          <ArrowRight
                            className={`h-3 w-3 ${isRtl ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 8 — SOFT LIGHT #f7f8fa "FREQUENTLY ASKED QUESTIONS"
          (Matched to video Strip 2 Frame 3 bottom)
      ===================================================================== */}
      <section id="faq" className="ang-below-fold border-t border-slate-200/80 bg-[#f7f8fa] py-24 text-slate-900">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <ScrollReveal distancePx={20}>
            <p className="text-[11px] font-bold tracking-[0.2em] text-slate-500 uppercase">
              <span className="text-[#35c2ee]">—</span> {copy.faqSection.eyebrow}
            </p>
            <h2
              className="font-display mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.faqSection.headline}
            </h2>
            <p className="mt-2.5 text-xs leading-6 text-slate-500 sm:text-sm">
              {copy.faqSection.subtitle}
            </p>

            <div
              className="mt-6 inline-flex flex-wrap items-center gap-1 rounded-full border border-slate-200 bg-white p-1"
              role="tablist"
              aria-label={copy.faqSection.filterAria}
            >
              {copy.faqSection.filters.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={faqCategory === tab.id}
                  onClick={() => handleFaqCategoryChange(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    faqCategory === tab.id
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="mt-8 space-y-2.5">
            {visibleFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-slate-200/85 bg-white transition-colors hover:border-slate-300"
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === item.id ? '' : item.id))
                      }
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-3.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                    >
                      <span className="text-sm font-semibold text-slate-900">
                        {item.question}
                      </span>
                      <span className="shrink-0 text-[#0ea5e9]">
                        {isOpen ? (
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  </h3>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-xs leading-6 text-slate-600 sm:text-sm">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </ScrollReveal>

          <ScrollReveal delayMs={120} className="mt-9 text-center">
            <p className="text-xs font-medium text-slate-600">{copy.agencyPage.faqCtaPrompt}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => scrollToLocal('contact')}
                className="group inline-flex min-h-[44px] shrink-0 items-center gap-3 whitespace-nowrap rounded-full bg-[#35c2ee] py-1.5 pe-1.5 ps-5 text-[11px] font-bold tracking-wider text-[#05070c] uppercase transition-all hover:bg-[#52cef5]"
              >
                <span>{copy.faqSection.ctaProposal}</span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#05070c] text-white transition-transform group-hover:translate-x-0.5">
                  <ArrowRight
                    className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToLocal('assistant')}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-700 underline underline-offset-4 transition-colors hover:text-slate-950"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0284c7]" aria-hidden="true" />
                <span>{copy.faqSection.ctaAskAi}</span>
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          BAND 9 — JET-BLACK "TWO WAYS IN. SAME AGENCY TEAM BEHIND BOTH."
          2-CARD COMPARISON + LIVE CONTACT FORM & CLIENT PORTAL
          (Matched to video Strip 2 Frame 4 top)
      ===================================================================== */}
      <div className="border-t border-white/[0.08] bg-[#030508] pt-24 text-white">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <ScrollReveal distancePx={22}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              <span className="text-slate-200">{copy.agencyPage.twoWaysKickerLeft}</span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-[#35c2ee]">{copy.agencyPage.twoWaysKickerRight}</span>
            </div>
            <h2
              className="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              <span className="text-white">{copy.agencyPage.twoWaysHeadlineWhite}</span>{' '}
              <span className="text-[#35c2ee]">{copy.agencyPage.twoWaysHeadlineCyan}</span>
            </h2>
          </ScrollReveal>

          {/* Video-Exact 2-Column Dark Comparison Cards */}
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <ScrollReveal delayMs={60} distancePx={20} className="flex">
              <div className="flex w-full flex-col justify-between rounded-2xl border border-[#35c2ee]/50 bg-[#070b12] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[#35c2ee]">{twoWays.leftEyebrow}</span>
                    <span className="text-slate-400">{twoWays.leftMeta}</span>
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-white">
                    {twoWays.leftTitle}
                  </h3>
                  <p className="mt-2.5 text-xs leading-6 text-slate-400 sm:text-sm">
                    {twoWays.leftBody}
                  </p>
                  <p className="mt-6 text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    {twoWays.leftSectionLabel}
                  </p>
                  <ul className="mt-3 space-y-2.5 text-xs text-slate-200">
                    {twoWays.leftPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#35c2ee]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToLocal('contact')}
                  className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#35c2ee] px-5 py-2.5 text-xs font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
                >
                  <span>{twoWays.leftCta}</span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={120} distancePx={20} className="flex">
              <div className="flex w-full flex-col justify-between rounded-2xl border border-white/12 bg-[#070a10] p-7">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-300">{twoWays.rightEyebrow}</span>
                    <span className="text-slate-400">{twoWays.rightMeta}</span>
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-white">
                    {twoWays.rightTitle}
                  </h3>
                  <p className="mt-2.5 text-xs leading-6 text-slate-400 sm:text-sm">
                    {twoWays.rightBody}
                  </p>
                  <p className="mt-6 text-[10px] font-bold tracking-[0.18em] text-slate-500 uppercase">
                    {twoWays.rightSectionLabel}
                  </p>
                  <ul className="mt-3 space-y-2.5 text-xs text-slate-200">
                    {twoWays.rightPoints.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#35c2ee]"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToLocal('assistant')}
                  className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/18 bg-white/[0.03] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#35c2ee] hover:text-[#35c2ee]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#35c2ee]" aria-hidden="true" />
                  <span>{twoWays.rightCta}</span>
                </button>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal
            delayMs={150}
            className="mt-5 rounded-xl border border-white/10 bg-[#080b11] px-5 py-3.5 text-xs leading-6 text-slate-400"
          >
            {twoWays.reassurance}
          </ScrollReveal>
        </div>

        {/* Full Live Contact Form */}
        <div className="mt-6">
          <Suspense
            fallback={<div className="min-h-[480px] bg-[#030508]" aria-hidden="true" />}
          >
            <ContactAndPortal
              selectedService={selectedService}
              prefilledDetails={prefilledDetails}
            />
          </Suspense>
        </div>
      </div>
      </main>

      {/* =====================================================================
          BAND 10 — JET-BLACK EDITORIAL FOOTER + INDUSTRY INSIGHTS + 4-COL DIRECTORY
          (Matched to video Strip 2 Frame 4 bottom)
      ===================================================================== */}
      <footer className="relative overflow-hidden border-t border-white/10 bg-[#030508] pb-12 pt-20 text-slate-400">
        <ScrollReveal className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8" distancePx={18}>
          {/* Industry Insights Newsletter Block */}
          <div className="grid items-start gap-10 border-b border-white/10 pb-14 lg:grid-cols-[0.88fr_1.12fr]">
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                {!logoFailed && (
                  <img
                    src={AGENCY_CONTACT.logoImage}
                    alt={`${copy.brand.fullName} — ${copy.brand.partnerName}`}
                    width={44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 rounded-xl border border-[#35c2ee]/35 bg-[#050914] object-cover"
                  />
                )}
                <div>
                  <p className="font-display text-lg font-extrabold text-white">
                    {copy.brand.fullName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {copy.footer.taglinePrefix}{' '}
                    <a
                      href={AGENCY_CONTACT.parentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#35c2ee] underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {copy.brand.partnerName}
                    </a>
                  </p>
                </div>
              </div>

              <p className="max-w-md text-xs leading-6 text-slate-400 sm:text-sm">
                {copy.footer.summary}
              </p>

              <p className="text-xs font-medium text-slate-300">
                {language === 'ar'
                  ? 'لاهور، باكستان · نخدم العملاء في باكستان والإمارات والسعودية ودول الخليج وعالمياً'
                  : AGENCY_CONTACT.regionsServedLabel}
              </p>

              <button
                type="button"
                onClick={onBackToCosmic}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#35c2ee] transition-colors hover:text-white"
              >
                <ArrowLeft
                  className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
                <span>{copy.agencyPage.backToCosmic}</span>
              </button>
            </div>

            <Suspense
              fallback={<div className="min-h-[140px] rounded-xl bg-[#070b14]" aria-hidden="true" />}
            >
              <NewsletterSignup />
            </Suspense>
          </div>

          {/* 4-Column Clean Directory matching video footer */}
          <div className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#35c2ee] uppercase">
                {copy.agencyPage.footerColServices}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                {copy.servicesSection.items.slice(0, 4).map((s) => (
                  <li key={s.number}>
                    <button
                      type="button"
                      onClick={() => onSelectService(s.title)}
                      className="text-start transition-colors hover:text-white"
                    >
                      {copy.servicesSection.serviceLabels[s.title]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#35c2ee] uppercase">
                {copy.agencyPage.footerColCapabilities}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                {copy.hero.capabilityStrip.map((item) => (
                  <li key={item}>
                    <a href="#services" className="transition-colors hover:text-white">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#35c2ee] uppercase">
                {copy.agencyPage.footerColExplore}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                {copy.footer.navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="transition-colors hover:text-white">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#35c2ee] uppercase">
                {copy.agencyPage.footerColContact}
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <a
                    href={AGENCY_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 text-[#35c2ee] transition-colors hover:text-white"
                  >
                    <svg
                      className="h-3.5 w-3.5 shrink-0 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                    </svg>
                    <span>Facebook · {AGENCY_CONTACT.facebookHandle}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={AGENCY_CONTACT.parentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="text-slate-300 transition-colors hover:text-[#35c2ee]"
                  >
                    {AGENCY_CONTACT.partnerName} (alnibras.pk)
                  </a>
                </li>
                <li>{AGENCY_CONTACT.headquarters}</li>
                <li>{AGENCY_CONTACT.websiteLabel}</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {copy.footer.rights}
            </p>
            <div className="flex items-center gap-4">
              <a
                href={AGENCY_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ANG Digital Agency on Facebook"
                className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-[#35c2ee]"
              >
                <svg
                  className="h-4 w-4 shrink-0 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                </svg>
                <span>Facebook</span>
              </a>
              <span aria-hidden="true" className="text-white/15">
                |
              </span>
              <p>{AGENCY_CONTACT.websiteLabel}</p>
            </div>
          </div>
        </ScrollReveal>
      </footer>

      {/* Project Detail Inspection Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050d]/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="agency-project-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#080b11] p-6 text-white shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#35c2ee] uppercase">
                  {activeProject.categoryLabel}
                </p>
                <h3
                  id="agency-project-modal-title"
                  className="font-display mt-1.5 text-2xl font-extrabold text-white"
                >
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={copy.workSection.closeModalAria}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-300">{activeProject.summary}</p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  {language === 'ar' ? 'التحدي' : 'Challenge'}
                </p>
                <p className="mt-1.5 text-xs leading-6 text-slate-200">{activeProject.challenge}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  {language === 'ar' ? 'الحل' : 'Solution'}
                </p>
                <p className="mt-1.5 text-xs leading-6 text-slate-200">{activeProject.solution}</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#35c2ee]/30 bg-[#35c2ee]/[0.07] p-5">
              <p className="text-xs font-bold tracking-wider text-[#35c2ee] uppercase">
                {copy.workSection.targetOutcome}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {activeProject.outcomeFocus}
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                {copy.workSection.includedDeliverables}
              </p>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {activeProject.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-200">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#35c2ee]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  const chosen = activeProject;
                  setActiveProject(null);
                  onConsultProject(chosen);
                }}
                className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copy.workSection.askAiAboutThis}
              </button>
              <button
                type="button"
                onClick={() => {
                  const service = activeProject.recommendedService;
                  setActiveProject(null);
                  onSelectService(service);
                }}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#35c2ee] px-5 py-2 text-xs font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
              >
                <span>{copy.workSection.startSimilarProject}</span>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 ${isRtl ? '-scale-x-100' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
