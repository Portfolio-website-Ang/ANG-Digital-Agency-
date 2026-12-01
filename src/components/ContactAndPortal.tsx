import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Archive,
  ArrowUpRight,
  CheckCircle2,
  LogIn,
  LogOut,
  Trash2,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import {
  AGENCY_CONTACT,
  SERVICE_OPTIONS,
  ServiceOption,
} from '../data/agencyData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ScrollReveal } from './ScrollReveal';

interface StoredEnquiry {
  id: string;
  ownerId: string;
  fullName: string;
  email: string;
  businessName: string;
  serviceType: ServiceOption;
  details: string;
  status: 'submitted' | 'in_review' | 'archived';
}

interface ContactAndPortalProps {
  selectedService: ServiceOption | '';
  prefilledDetails?: string;
  onOpenLogin: () => void;
}

export function ContactAndPortal({
  selectedService,
  prefilledDetails,
  onOpenLogin,
}: ContactAndPortalProps) {
  const { user, authReady, isAdmin, signOutUser, authError } = useFirebase();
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

  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>([]);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [viewAllAdmin, setViewAllAdmin] = useState(false);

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

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setEnquiries([]);
      return;
    }

    const q =
      isAdmin && viewAllAdmin
        ? query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'))
        : query(
            collection(db, 'enquiries'),
            where('ownerId', '==', user.uid)
          );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: StoredEnquiry[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: String(data.ownerId || ''),
              fullName: String(data.fullName || ''),
              email: String(data.email || ''),
              businessName: String(data.businessName || ''),
              serviceType: data.serviceType as ServiceOption,
              details: String(data.details || ''),
              status: (data.status === 'in_review' || data.status === 'archived'
                ? data.status
                : 'submitted') as 'submitted' | 'in_review' | 'archived',
              createdAtMs: data.createdAt?.toMillis?.() ?? 0,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
          .map(({ createdAtMs: _unused, ...rest }) => rest);
        setEnquiries(items);
        setPortalError(null);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'enquiries');
        } catch (err) {
          setPortalError(
            err instanceof Error ? err.message : 'Unable to fetch saved enquiries.'
          );
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user, isAdmin, viewAllAdmin]);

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

      if (user && user.emailVerified) {
        try {
          await addDoc(collection(db, 'enquiries'), {
            ownerId: user.uid,
            fullName: cleanName.slice(0, 120),
            email: cleanEmail.slice(0, 180),
            businessName: cleanBusiness.slice(0, 120),
            serviceType,
            details: cleanDetails.slice(0, 3000),
            status: 'submitted',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (fsError) {
          handleFirestoreError(fsError, OperationType.CREATE, 'enquiries');
        }
      }

      setDetails('');
      setBusinessName('');
      const refId = String(apiData.referenceId || '');
      setSubmitStatus({
        type: 'success',
        message: user
          ? copy.contact.successSignedIn(refId)
          : copy.contact.successGuest(refId),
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

  const handleArchiveEnquiry = async (enquiryId: string) => {
    const path = `enquiries/${enquiryId}`;
    try {
      await updateDoc(doc(db, 'enquiries', enquiryId), {
        status: 'archived',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAdminStatusChange = async (
    enquiryId: string,
    newStatus: 'submitted' | 'in_review' | 'archived'
  ) => {
    const path = `enquiries/${enquiryId}`;
    try {
      await updateDoc(doc(db, 'enquiries', enquiryId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteEnquiry = async (enquiryId: string) => {
    const path = `enquiries/${enquiryId}`;
    try {
      await deleteDoc(doc(db, 'enquiries', enquiryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <section
      id="contact"
      className="bg-ang-section-alt relative overflow-hidden border-t border-white/[0.08] py-24 text-white"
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
                    {copy.contact.directEmailLabel}
                  </p>
                  <a
                    href={`mailto:${AGENCY_CONTACT.email}`}
                    className="mt-1.5 inline-block text-lg font-bold text-white transition-colors hover:text-amber-300"
                    dir="ltr"
                  >
                    {AGENCY_CONTACT.email}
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
                    {copy.contact.allianceValue}
                  </p>
                </div>
              </div>
            </div>

            <div className="ang-card mt-10 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="font-display text-base font-bold text-white">
                    {copy.contact.portalTitle}
                  </p>
                  <p className="text-xs text-slate-400">
                    {user
                      ? `${copy.contact.portalSignedInPrefix} ${user.email}`
                      : copy.contact.portalGuestSubtitle}
                  </p>
                </div>

                {user ? (
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.contact.signOut}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition-all hover:brightness-105"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.contact.clientLogin}</span>
                  </button>
                )}
              </div>

              {authError && (
                <p className="mt-3 text-xs text-red-300">{authError}</p>
              )}

              {user && isAdmin && (
                <div className="mt-3 flex items-center justify-between border-b border-white/10 pb-3 text-xs">
                  <span className="font-semibold text-amber-300">{copy.contact.adminView}</span>
                  <button
                    type="button"
                    onClick={() => setViewAllAdmin((prev) => !prev)}
                    className="font-semibold text-blue-300 underline hover:text-blue-200"
                  >
                    {viewAllAdmin ? copy.contact.showMyBriefs : copy.contact.showAllBriefs}
                  </button>
                </div>
              )}

              {portalError && (
                <p className="mt-3 text-xs text-red-300">{portalError}</p>
              )}

              {user ? (
                enquiries.length === 0 ? (
                  <p className="mt-4 text-xs leading-relaxed text-slate-400">
                    {copy.contact.noSavedBriefs}
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {enquiries.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-[#060b18]/80 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-white">
                              {copy.servicesSection.serviceLabels[item.serviceType] ||
                                item.serviceType}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {item.businessName || item.fullName} · {copy.contact.statusLabel}:{' '}
                              <span className="font-semibold text-amber-300">
                                {copy.contact.statuses[item.status]}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isAdmin && (
                              <select
                                aria-label="Update enquiry status"
                                value={item.status}
                                onChange={(e) =>
                                  void handleAdminStatusChange(
                                    item.id,
                                    e.target.value as 'submitted' | 'in_review' | 'archived'
                                  )
                                }
                                className="rounded border border-white/15 bg-[#0c142a] px-2 py-1 text-xs font-medium text-slate-200"
                              >
                                <option value="submitted">{copy.contact.statuses.submitted}</option>
                                <option value="in_review">{copy.contact.statuses.in_review}</option>
                                <option value="archived">{copy.contact.statuses.archived}</option>
                              </select>
                            )}
                            {!isAdmin && item.status !== 'archived' && (
                              <button
                                type="button"
                                onClick={() => void handleArchiveEnquiry(item.id)}
                                title={copy.contact.archiveAria}
                                aria-label={copy.contact.archiveAria}
                                className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white"
                              >
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteEnquiry(item.id)}
                              title={copy.contact.deleteAria}
                              aria-label={copy.contact.deleteAria}
                              className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 hover:border-red-400/40 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                          {item.details}
                        </p>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
                    <img
                      src={AGENCY_CONTACT.loginBannerImage}
                      alt="ANG Digital Agency Client Portal — Elevating Brands. Inspiring Growth."
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {copy.contact.guestPortalNote}
                  </p>
                </div>
              )}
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
