import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  AGENCY_CONTACT,
  SERVICE_OPTIONS,
  ServiceOption,
} from '../data/agencyData';
import { ScrollReveal } from './ScrollReveal';

interface ContactAndPortalProps {
  selectedService: ServiceOption | '';
  prefilledDetails?: string;
}

export function ContactAndPortal({
  selectedService,
  prefilledDetails,
}: ContactAndPortalProps) {
  const { copy, isRtl, language } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceType, setServiceType] = useState<ServiceOption | ''>(
    selectedService || ''
  );
  const [details, setDetails] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (selectedService) {
      setServiceType(selectedService);
    }
  }, [selectedService]);

  useEffect(() => {
    if (prefilledDetails) {
      const heading =
        language === 'ar' ? 'مرجع ملخص الاستراتيجية:' : 'Strategy Brief Reference:';
      const tail =
        language === 'ar' ? 'الجدول الزمني والأهداف:' : 'Timeline & Objectives:';
      setDetails(`${heading}\n${prefilledDetails}\n\n${tail}`);
    }
  }, [prefilledDetails, language]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanBusiness = businessName.trim();
    const cleanDetails = details.trim();

    if (cleanName.length < 2) {
      setSubmitStatus({ type: 'error', message: copy.contact.validationName });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSubmitStatus({ type: 'error', message: copy.contact.validationEmail });
      return;
    }
    if (!serviceType) {
      setSubmitStatus({ type: 'error', message: copy.contact.validationService });
      return;
    }
    if (cleanDetails.length < 10) {
      setSubmitStatus({
        type: 'error',
        message: copy.contact.validationDetails,
      });
      return;
    }

    setSubmitting(true);
    try {
      const apiRes = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: cleanName,
          email: cleanEmail,
          businessName: cleanBusiness,
          service: serviceType,
          details: cleanDetails,
        }),
      });
      const apiData = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        throw new Error(apiData.error || 'Unable to submit enquiry.');
      }

      setDetails('');
      setBusinessName('');
      const refId = String(apiData.referenceId || '');
      setSubmitStatus({
        type: 'success',
        message: copy.contact.successGuest(refId),
      });
    } catch (error: unknown) {
      setSubmitStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Submission failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-ang-section-alt ang-below-fold relative overflow-hidden border-t border-white/[0.08] py-24 text-white"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(245,158,11,0.12), transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <ScrollReveal className="flex flex-col justify-between" distancePx={24}>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                {copy.contact.eyebrow}
              </p>
              <h2
                className="font-display ang-gradient-headline mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {copy.contact.headline}
              </h2>
              <p className="mt-5 max-w-md text-base leading-8 text-slate-300">
                {copy.contact.subtitle}
              </p>

              <div className="mt-10 space-y-6 border-t border-white/10 pt-8">
                <div>
                  <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                    {language === 'ar' ? 'الموقع الرسمي' : 'Official Website'}
                  </p>
                  <a
                    href={AGENCY_CONTACT.website}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-lg font-bold text-white transition-colors hover:text-amber-300"
                    dir="ltr"
                  >
                    <span>{AGENCY_CONTACT.websiteLabel}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                    {language === 'ar' ? 'فيسبوك الرسمي' : 'Official Facebook Page'}
                  </p>
                  <a
                    href={AGENCY_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-2 text-base font-bold text-[#35c2ee] transition-colors hover:text-white"
                    dir="ltr"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                    </svg>
                    <span>{AGENCY_CONTACT.facebookHandle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <p className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                    {copy.contact.allianceLabel}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-slate-300">
                    <a
                      href={AGENCY_CONTACT.parentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-200 underline-offset-4 transition-colors hover:text-[#35c2ee] hover:underline"
                    >
                      {AGENCY_CONTACT.partnerName}
                    </a>{' '}
                    · {AGENCY_CONTACT.headquarters}
                  </p>
                </div>
              </div>
            </div>

            <div className="ang-card mt-10 rounded-2xl p-5">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
                <img
                  src={AGENCY_CONTACT.loginBannerImage}
                  alt="ANG Digital Agency — Strategy, Web Engineering & Growth Marketing, Part of Al Nibras Group"
                  width={1200}
                  height={675}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-3.5 text-xs leading-relaxed text-slate-400">
                {language === 'ar'
                  ? 'شريك فخور لمجموعة النبراس — يراجع فريقنا كل ملخص مشروع ويستجيب خلال 48 ساعة عمل.'
                  : 'Proud Partner of Al Nibras Group — our senior strategists review every project brief and respond within 48 business hours.'}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={130} distancePx={26}>
            <div className="ang-card-featured rounded-2xl p-6 shadow-[0_24px_70px_rgba(3,6,15,0.65)] sm:p-9">
              <h3 className="font-display text-2xl font-extrabold text-white">
                {copy.contact.formTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-400">{copy.contact.formRequiredNote}</p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="mb-2 block text-sm font-semibold text-slate-200"
                    >
                      {copy.contact.fullNameLabel}
                    </label>
                    <input
                      id="enquiry-name"
                      name="fullName"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={copy.contact.fullNamePlaceholder}
                      className="min-h-[46px] w-full rounded-lg border border-white/15 bg-[#060b18]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-blue-400 focus:bg-[#081024]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="mb-2 block text-sm font-semibold text-slate-200"
                    >
                      {copy.contact.emailLabel}
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      required
                      maxLength={180}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.contact.emailPlaceholder}
                      dir="ltr"
                      className="min-h-[46px] w-full rounded-lg border border-white/15 bg-[#060b18]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-blue-400 focus:bg-[#081024]"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-business"
                      className="mb-2 block text-sm font-semibold text-slate-200"
                    >
                      {copy.contact.businessLabel}
                    </label>
                    <input
                      id="enquiry-business"
                      name="businessName"
                      type="text"
                      maxLength={120}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={copy.contact.businessPlaceholder}
                      className="min-h-[46px] w-full rounded-lg border border-white/15 bg-[#060b18]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-blue-400 focus:bg-[#081024]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-service"
                      className="mb-2 block text-sm font-semibold text-slate-200"
                    >
                      {copy.contact.serviceLabel}
                    </label>
                    <select
                      id="enquiry-service"
                      name="serviceType"
                      required
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value as ServiceOption)}
                      className="min-h-[46px] w-full rounded-lg border border-white/15 bg-[#060b18]/90 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-400 focus:bg-[#081024]"
                    >
                      <option value="" className="bg-[#080d1b] text-slate-300">
                        {copy.contact.chooseService}
                      </option>
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option} className="bg-[#080d1b] text-white">
                          {copy.servicesSection.serviceLabels[option]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-details"
                    className="mb-2 block text-sm font-semibold text-slate-200"
                  >
                    {copy.contact.detailsLabel}
                  </label>
                  <textarea
                    id="enquiry-details"
                    name="details"
                    rows={5}
                    required
                    maxLength={3000}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={copy.contact.detailsPlaceholder}
                    className="w-full resize-y rounded-lg border border-white/15 bg-[#060b18]/90 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-blue-400 focus:bg-[#081024]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-[0_14px_34px_rgba(37,99,235,0.3)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                >
                  <span>{submitting ? copy.contact.submitting : copy.contact.submitButton}</span>
                  <ArrowUpRight
                    className={`h-4 w-4 ${isRtl ? '-scale-x-100' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {submitStatus && (
                  <div
                    role={submitStatus.type === 'error' ? 'alert' : 'status'}
                    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                      submitStatus.type === 'success'
                        ? 'border-emerald-400/30 bg-emerald-950/60 text-emerald-100'
                        : 'border-red-400/35 bg-red-950/60 text-red-100'
                    }`}
                  >
                    {submitStatus.type === 'success' ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                        aria-hidden="true"
                      />
                    )}
                    <span>{submitStatus.message}</span>
                  </div>
                )}
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
