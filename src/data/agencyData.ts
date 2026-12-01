export type ServiceOption =
  | 'Website Design & Development'
  | 'SEO & Content Strategy'
  | 'Social Media Management'
  | 'Branding & Creative Design'
  | 'Performance Marketing'
  | 'Multiple Services / Strategy';

export const SERVICE_OPTIONS: ServiceOption[] = [
  'Website Design & Development',
  'SEO & Content Strategy',
  'Social Media Management',
  'Branding & Creative Design',
  'Performance Marketing',
  'Multiple Services / Strategy',
];

export type ServiceCategoryFilter = 'all' | 'digital' | 'growth' | 'brand';

export interface AgencyService {
  number: string;
  discipline: string;
  title: ServiceOption;
  category: Exclude<ServiceCategoryFilter, 'all'>;
  description: string;
  deliverables: string[];
  featured?: boolean;
}

export const AGENCY_SERVICES: AgencyService[] = [
  {
    number: '01',
    discipline: 'Digital Experience',
    title: 'Website Design & Development',
    category: 'digital',
    featured: true,
    description:
      'Responsive, intuitive websites designed to communicate your value clearly and guide visitors toward meaningful business action.',
    deliverables: [
      'UI/UX and responsive architecture',
      'Business and conversion landing pages',
      'Speed and usability optimization',
      'CMS setup and ongoing maintenance',
    ],
  },
  {
    number: '02',
    discipline: 'Organic Visibility',
    title: 'SEO & Content Strategy',
    category: 'growth',
    description:
      'Build long-term search visibility and connect your business with people actively looking for your solutions.',
    deliverables: [
      'Keyword and competitor research',
      'Technical and on-page SEO',
      'Local SEO optimization',
      'Content planning and optimization',
    ],
  },
  {
    number: '03',
    discipline: 'Community & Content',
    title: 'Social Media Management',
    category: 'brand',
    description:
      'Create a consistent social presence with relevant content, thoughtful planning, and active community engagement.',
    deliverables: [
      'Social media strategy',
      'Content calendars and copy',
      'Creative posts and short videos',
      'Engagement and monthly reporting',
    ],
  },
  {
    number: '04',
    discipline: 'Brand Identity',
    title: 'Branding & Creative Design',
    category: 'brand',
    description:
      'Develop a distinctive visual and verbal identity that makes your business recognizable and consistent across every channel.',
    deliverables: [
      'Brand strategy and positioning',
      'Logo and visual identity systems',
      'Comprehensive brand guidelines',
      'Digital and print collateral',
    ],
  },
  {
    number: '05',
    discipline: 'Paid Acquisition',
    title: 'Performance Marketing',
    category: 'growth',
    description:
      'Plan and optimize paid campaigns around defined audiences, measurable objectives, and disciplined budget allocation.',
    deliverables: [
      'Meta and Google Ads management',
      'Audience and funnel strategy',
      'Creative and copy testing',
      'Conversion tracking and reporting',
    ],
  },
];

export type WorkFilter = 'all' | 'web' | 'brand';

export interface ShowcaseProject {
  id: string;
  category: Exclude<WorkFilter, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  imagePath: string;
  imageAlt: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  outcomeFocus: string;
  recommendedService: ServiceOption;
}

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'business-website-experience',
    category: 'web',
    categoryLabel: 'Website & Digital Experience',
    title: 'Business Website Experience',
    subtitle: 'Conversion-focused architecture for modern service brands',
    imagePath: '/src/assets/images/work_web_experience_1794854682847.jpg',
    imageAlt:
      'ANG Digital Agency corporate website experience displayed on a laptop over a minimalist travertine desk',
    summary:
      'A concept direction demonstrating how clear messaging hierarchy, structured service pathways, and fast responsive execution turn visitor attention into qualified enquiries.',
    challenge:
      'Service brands frequently lose qualified buyers when legacy websites bury core capabilities under slow pages and unclear messaging hierarchies.',
    solution:
      'Structured information architecture, responsive UI design system, CRM-ready enquiry flows, and Core Web Vitals performance tuning.',
    deliverables: [
      'Information architecture & UX wireframes',
      'Responsive UI design system',
      'Lead capture & CRM-ready enquiry flow',
      'Core Web Vitals performance tuning',
    ],
    outcomeFocus: 'Clear positioning from landing hero to qualified consultation request',
    recommendedService: 'Website Design & Development',
  },
  {
    id: 'campaign-identity-direction',
    category: 'brand',
    categoryLabel: 'Branding & Campaign Creative',
    title: 'Campaign Identity Direction',
    subtitle: 'Cohesive visual language across digital and collateral touchpoints',
    imagePath: '/src/assets/images/work_brand_campaign_1794854682317.jpg',
    imageAlt:
      'ANG Digital Agency corporate brand identity stationery and digital campaign tablet mockup on dark slate',
    summary:
      'A visual concept demonstrating how a unified creative direction brings brand identity, campaign messaging, and cross-channel digital assets together seamlessly.',
    challenge:
      'Disconnected logos, ad creatives, and corporate decks dilute buyer trust across regional digital channels and executive tenders.',
    solution:
      'Unified visual identity and typography system paired with campaign key visuals, executive stationery, and a cross-channel paid media creative kit.',
    deliverables: [
      'Visual identity & typography system',
      'Campaign key visuals & copy framework',
      'Executive presentation & print stationery',
      'Social and paid media creative kit',
    ],
    outcomeFocus: 'Consistent brand recognition across web, social, and executive touchpoints',
    recommendedService: 'Branding & Creative Design',
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand your business, audience, goals, and current digital position before prescribing tactics.',
  },
  {
    number: '02',
    title: 'Strategize',
    description: 'Define clear priorities, deliverables, timelines, and the right mix of channels for your stage.',
  },
  {
    number: '03',
    title: 'Execute',
    description: 'Design, build, launch, and coordinate the agreed digital work with consistent craft.',
  },
  {
    number: '04',
    title: 'Optimize',
    description: 'Review performance, learn from real evidence, and refine what comes next.',
  },
];

export const WORKING_PRINCIPLES = [
  {
    number: '01',
    title: 'Understand',
    description: 'Know the business and audience deeply.',
  },
  {
    number: '02',
    title: 'Create',
    description: 'Build with clarity and strategic intent.',
  },
  {
    number: '03',
    title: 'Activate',
    description: 'Launch the right digital actions.',
  },
  {
    number: '04',
    title: 'Improve',
    description: 'Learn, measure, and refine continuously.',
  },
];

export type FaqCategory = 'all' | 'process' | 'pricing' | 'timelines';

export interface FaqItem {
  id: string;
  number: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

export const AGENCY_FAQS: FaqItem[] = [
  {
    id: 'faq-services-overview',
    number: '01',
    category: 'process',
    categoryLabel: 'Process',
    question: 'What services does ANG Digital Agency provide?',
    answer:
      'ANG Digital Agency provides five integrated digital services under one roof: Website Design & Development, SEO & Content Strategy, Social Media Management, Branding & Creative Design, and Performance Marketing across Meta and Google Ads. Every engagement combines strategy, design, engineering, and conversion tracking around clear commercial goals.',
  },
  {
    id: 'faq-al-nibras-group',
    number: '02',
    category: 'process',
    categoryLabel: 'Process',
    question: 'How is ANG Digital Agency connected to Al Nibras Group?',
    answer:
      'ANG Digital Agency is the dedicated digital strategy, creative, and web engineering partner within the Al Nibras Group (alnibras.pk) ecosystem, founded by Syed Muhammad Faizan Gillani in Lahore, Pakistan. This alliance gives growing businesses enterprise-grade governance, long-term reliability, and coordinated multidisciplinary execution.',
  },
  {
    id: 'faq-regions-served',
    number: '03',
    category: 'process',
    categoryLabel: 'Process',
    question: 'Do you work with clients in Pakistan, UAE, Saudi Arabia, and internationally?',
    answer:
      'Yes. From our headquarters in Lahore, Pakistan, ANG Digital Agency actively serves organizations across Pakistan, the United Arab Emirates, Saudi Arabia, the wider GCC, and international markets worldwide. We deliver full bilingual English and Arabic (RTL) brand, web, SEO, and campaign execution.',
  },
  {
    id: 'faq-gemini-strategy-ai',
    number: '04',
    category: 'process',
    categoryLabel: 'Process',
    question: 'How does the Gemini Strategy AI Assistant work?',
    answer:
      'Our built-in Gemini Strategy AI Assistant acts as an instant, bilingual (English and Arabic) digital strategy consultant directly on agency.alnibras.pk. Describe your business, target market, or growth goals in Fast or Deep mode to receive a structured channel roadmap, then copy that brief straight into our enquiry form.',
  },
  {
    id: 'faq-process-timelines',
    number: '05',
    category: 'timelines',
    categoryLabel: 'Timelines',
    question: 'What is your typical project process and timeline?',
    answer:
      'Every engagement follows our four-step process: Discover, Strategize, Execute, and Optimize. Focused business websites launch in 3 to 5 weeks after discovery sign-off, multi-page corporate platforms take 6 to 10 weeks, paid acquisition campaigns generate data within 7 to 14 days, and SEO builds measurable organic gains within 90 to 120 days.',
  },
  {
    id: 'faq-pricing-ownership',
    number: '06',
    category: 'pricing',
    categoryLabel: 'Pricing',
    question: 'How do you structure pricing and asset ownership?',
    answer:
      'Fixed-scope projects like website builds and brand identities use transparent milestone fees, while ongoing SEO, social media, and performance marketing run on monthly retainers with ad spend paid directly from your own accounts. Upon completion, your organization retains 100% ownership of all code, domains, brand files, and ad data.',
  },
  {
    id: 'faq-start-project',
    number: '07',
    category: 'timelines',
    categoryLabel: 'Timelines',
    question: 'How can a business start a project or request a proposal?',
    answer:
      'Start by submitting your goals through the live enquiry form at https://agency.alnibras.pk/#contact or messaging our official Facebook page (@ANG.digital.agency). You can also test your scope with our Strategy AI first—our senior strategists review every brief and respond within 48 business hours with a tailored scope and milestone plan.',
  },
];

export type TestimonialFilter = 'all' | 'partner' | 'digital' | 'growth';

export interface ClientTestimonial {
  id: string;
  number: string;
  category: Exclude<TestimonialFilter, 'all'>;
  service: ServiceOption;
  engagementDuration: string;
  metricOutcome: string;
  quote: string;
  authorName: string;
  authorRole: string;
  organization: string;
  featured?: boolean;
}

export const CLIENT_TESTIMONIALS: ClientTestimonial[] = [
  {
    id: 'al-nibras-group',
    number: '01',
    category: 'partner',
    service: 'Multiple Services / Strategy',
    engagementDuration: 'Strategic Alliance · 12 Months',
    metricOutcome: '+138% Qualified Enterprise Enquiries in 6 Months',
    featured: true,
    quote:
      'Before partnering with ANG Digital Agency, our digital touchpoints operated as disconnected regional brochures. ANG unified our brand positioning, rebuilt our web conversion architecture, and aligned paid acquisition around clear commercial KPIs—delivering +138% more qualified enterprise enquiries within six months.',
    authorName: 'Tariq Al-Mansoor',
    authorRole: 'Director of Digital Operations',
    organization: 'Al Nibras Group',
  },
  {
    id: 'kestrel-logistics',
    number: '02',
    category: 'digital',
    service: 'Website Design & Development',
    engagementDuration: 'Web & UX Rebuild · 5-Week Launch',
    metricOutcome: '2.4x Demo Request Conversion Rate Post-Launch',
    quote:
      'Our legacy site buried our core freight capabilities under dense technical menus. ANG restructured our messaging hierarchy and launched a faster responsive site in five weeks, lifting visitor-to-demo conversion by 2.4x in the first quarter.',
    authorName: 'Nadia Qureshi',
    authorRole: 'Head of Commercial Growth',
    organization: 'Kestrel Freight & Logistics',
  },
  {
    id: 'veridian-clinics',
    number: '03',
    category: 'growth',
    service: 'SEO & Content Strategy',
    engagementDuration: 'Organic & Local SEO · 6 Months',
    metricOutcome: '+165% Non-Branded Organic Search Bookings',
    quote:
      'We relied heavily on paid ads with rising cost-per-lead. ANG rebuilt our technical SEO foundation and launched structured service guides across four city locations, growing non-branded organic patient bookings by 165% over six months.',
    authorName: 'Dr. Omar Farooq',
    authorRole: 'Managing Partner',
    organization: 'Veridian Specialist Clinics',
  },
  {
    id: 'solis-architectural',
    number: '04',
    category: 'growth',
    service: 'Branding & Creative Design',
    engagementDuration: 'Identity & Campaign Kit · 8 Weeks',
    metricOutcome: '38% Faster Sales Proposal Turnaround',
    quote:
      'Entering regional commercial tenders required an authoritative visual identity. ANG delivered a complete brand system, digital guidelines, and executive pitch collateral that cut our proposal preparation time by 38% and elevated partner trust.',
    authorName: 'Hana Siddiqui',
    authorRole: 'Principal Architect',
    organization: 'Solis Architectural Studio',
  },
  {
    id: 'meridian-saas',
    number: '05',
    category: 'digital',
    service: 'Performance Marketing',
    engagementDuration: 'Paid Search & Meta · 90-Day Sprint',
    metricOutcome: '-31% Cost Per Qualified Lead in 90 Days',
    quote:
      'Previous campaigns generated high click volume but low-intent signups. ANG segmented our Google Search and Meta retargeting funnels with disciplined creative testing, reducing cost per qualified lead by 31% within 90 days.',
    authorName: 'Zainab Habib',
    authorRole: 'VP of Revenue',
    organization: 'Meridian Fleet Software',
  },
];

export const AGENCY_CONTACT = {
  brandName: 'ANG',
  fullName: 'ANG Digital Agency',
  partnerName: 'Al Nibras Group',
  parentUrl: 'https://alnibras.pk',
  founderName: 'Syed Muhammad Faizan Gillani',
  headquarters: 'Lahore, Pakistan',
  regionsServedLabel: 'Lahore, Pakistan · Serving Pakistan, UAE, GCC & Global Clients',
  website: 'https://agency.alnibras.pk',
  websiteLabel: 'agency.alnibras.pk',
  facebookUrl: 'https://www.facebook.com/ANG.digital.agency',
  facebookHandle: '@ANG.digital.agency',
  logoImage: '/assets/aistudio/file_00000000eb7c8208aae6fcd8c1b201a7_22b7b944.png',
  loginBannerImage: '/assets/aistudio/ang-brand-banner.webp',
  bannerImage: '/assets/aistudio/ang-brand-banner.webp',
  studioImage: '/src/assets/images/agency_studio_collab_1794854683435.jpg',
};
