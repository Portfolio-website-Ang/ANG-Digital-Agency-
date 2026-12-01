import React, { useEffect, useMemo, useState } from 'react';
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
  CheckCircle2,
  Clock,
  CreditCard,
  FolderKanban,
  Lock,
  LogOut,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useLanguage } from '../context/LanguageContext';
import { SERVICE_OPTIONS, ServiceOption } from '../data/agencyData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ScrollReveal } from './ScrollReveal';

type ProjectPhase =
  | 'discovery'
  | 'strategy'
  | 'design'
  | 'development'
  | 'launch'
  | 'completed';

type ProjectStatus = 'on_track' | 'in_review' | 'action_needed' | 'completed';
type BillingStatus = 'paid' | 'pending' | 'overdue' | 'void';
type DashboardTab = 'projects' | 'billing';

interface ClientProjectRecord {
  id: string;
  ownerId: string;
  title: string;
  serviceType: ServiceOption;
  phase: ProjectPhase;
  status: ProjectStatus;
  progressPercent: number;
  latestUpdate: string;
  nextMilestone: string;
  updatedAtMs: number;
}

interface BillingHistoryRecord {
  id: string;
  ownerId: string;
  invoiceNumber: string;
  description: string;
  amountUsd: number;
  status: BillingStatus;
  billingDate: string;
  dueDate: string;
  updatedAtMs: number;
}

interface SubmittedEnquirySummary {
  id: string;
  serviceType: ServiceOption;
  businessName: string;
  fullName: string;
  status: 'submitted' | 'in_review' | 'archived';
  updatedAtMs: number;
}

interface ClientDashboardProps {
  onStartNewBrief: () => void;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_INVOICE_REGEX = /^[A-Z0-9-]{3,40}$/;

const PHASE_OPTIONS: ProjectPhase[] = [
  'discovery',
  'strategy',
  'design',
  'development',
  'launch',
  'completed',
];

const PROJECT_STATUS_OPTIONS: ProjectStatus[] = [
  'on_track',
  'in_review',
  'action_needed',
  'completed',
];

const BILLING_STATUS_OPTIONS: BillingStatus[] = ['paid', 'pending', 'overdue', 'void'];

const COPY = {
  en: {
    eyebrow: 'Verified Client Workspace',
    title: 'Client Dashboard',
    subtitle:
      'Live milestone progress, agency status updates, and billing history synced securely to your account.',
    verifiedBadge: 'Firebase Auth Verified',
    adminBadge: 'Agency Admin',
    signOut: 'Sign Out',
    newBrief: 'New Project Brief',
    myAccount: 'My Account',
    allClients: 'All Clients',
    tabProjects: 'Project Status Updates',
    tabBilling: 'Billing History',
    kpiProjects: 'Active Projects',
    kpiAvgProgress: 'Avg. completion',
    kpiPaid: 'Total Paid',
    kpiSettledInvoices: 'Settled invoices',
    kpiBalance: 'Open Balance',
    kpiPendingOverdue: 'Pending & overdue',
    addProjectBtn: 'Publish Project Update',
    addInvoiceBtn: 'Issue Invoice',
    cancel: 'Cancel',
    saveProject: 'Save Project Update',
    saveInvoice: 'Create Invoice Record',
    saving: 'Saving...',
    latestUpdateLabel: 'Latest Agency Update',
    nextMilestoneLabel: 'Next Milestone',
    updatedLabel: 'Updated',
    progressLabel: 'Progress',
    emptyProjectsTitle: 'No active project tracks published yet',
    emptyProjectsBody:
      'Once your engagement kicks off, your dedicated ANG strategist will publish live phase milestones and weekly status updates right here.',
    emptyBillingTitle: 'No billing records on file yet',
    emptyBillingBody:
      'Milestone invoices, retainer statements, and payment confirmations linked to your account will appear here automatically.',
    recentBriefsHeading: 'Your Submitted Project Briefs',
    filterAll: 'All',
    colInvoice: 'Invoice #',
    colDescription: 'Description',
    colIssued: 'Issued',
    colDue: 'Due Date',
    colAmount: 'Amount',
    colStatus: 'Status',
    colActions: 'Manage',
    clientUidLabel: 'Client UID (defaults to your UID)',
    projectTitleLabel: 'Project Title',
    serviceLabel: 'Service Discipline',
    phaseLabel: 'Current Phase',
    statusLabel: 'Status',
    progressInputLabel: 'Completion (%)',
    updateNotesLabel: 'Latest Status Update',
    milestoneInputLabel: 'Next Milestone',
    invoiceNumberLabel: 'Invoice Number (e.g. ANG-2026-001)',
    invoiceDescLabel: 'Description',
    amountLabel: 'Amount (USD)',
    issuedDateLabel: 'Billing Date',
    dueDateLabel: 'Due Date',
    phases: {
      discovery: 'Discovery',
      strategy: 'Strategy',
      design: 'Design',
      development: 'Development',
      launch: 'Launch',
      completed: 'Completed',
    },
    projectStatuses: {
      on_track: 'On Track',
      in_review: 'In Review',
      action_needed: 'Action Needed',
      completed: 'Completed',
    },
    billingStatuses: {
      paid: 'Paid',
      pending: 'Pending',
      overdue: 'Overdue',
      void: 'Void',
    },
    enquiryStatuses: {
      submitted: 'Submitted',
      in_review: 'In Review',
      archived: 'Archived',
    },
  },
  ar: {
    eyebrow: 'مساحة عمل العميل الموثقة',
    title: 'لوحة تحكم العميل',
    subtitle:
      'متابعة مباشرة لمراحل المشروع وتحديثات وكالة ANG وسجل الفواتير المرتبط بحسابك بشكل آمن.',
    verifiedBadge: 'موثق عبر Firebase Auth',
    adminBadge: 'إدارة الوكالة',
    signOut: 'تسجيل الخروج',
    newBrief: 'طلب مشروع جديد',
    myAccount: 'حسابي',
    allClients: 'جميع العملاء',
    tabProjects: 'تحديثات حالة المشاريع',
    tabBilling: 'سجل الفواتير والمدفوعات',
    kpiProjects: 'المشاريع النشطة',
    kpiAvgProgress: 'متوسط الإنجاز',
    kpiPaid: 'إجمالي المدفوع',
    kpiSettledInvoices: 'الفواتير المسددة',
    kpiBalance: 'الرصيد المستحق',
    kpiPendingOverdue: 'قيد الانتظار والمتأخرة',
    addProjectBtn: 'نشر تحديث مشروع',
    addInvoiceBtn: 'إصدار فاتورة',
    cancel: 'إلغاء',
    saveProject: 'حفظ تحديث المشروع',
    saveInvoice: 'إنشاء سجل الفاتورة',
    saving: 'جارٍ الحفظ...',
    latestUpdateLabel: 'آخر تحديث من الفريق',
    nextMilestoneLabel: 'المرحلة القادمة',
    updatedLabel: 'آخر تحديث',
    progressLabel: 'نسبة الإنجاز',
    emptyProjectsTitle: 'لا توجد مشاريع نشطة منشورة بعد',
    emptyProjectsBody:
      'فور بدء التنفيذ، سينشر فريق وكالة ANG تحديثات المراحل ونسب الإنجاز الأسبوعية هنا مباشرة.',
    emptyBillingTitle: 'لا توجد فواتير مسجلة حالياً',
    emptyBillingBody:
      'ستظهر هنا جميع فواتير المراحل والاشتراكات الشهرية وتأكيدات الدفع الخاصة بحسابك تلقائياً.',
    recentBriefsHeading: 'ملخصات المشاريع المرسلة',
    filterAll: 'الكل',
    colInvoice: 'رقم الفاتورة',
    colDescription: 'الوصف',
    colIssued: 'تاريخ الإصدار',
    colDue: 'تاريخ الاستحقاق',
    colAmount: 'المبلغ',
    colStatus: 'الحالة',
    colActions: 'إدارة',
    clientUidLabel: 'معرّف العميل (UID)',
    projectTitleLabel: 'اسم المشروع',
    serviceLabel: 'الخدمة',
    phaseLabel: 'المرحلة الحالية',
    statusLabel: 'الحالة',
    progressInputLabel: 'نسبة الإنجاز (%)',
    updateNotesLabel: 'تفاصيل التحديث الأخير',
    milestoneInputLabel: 'الهدف القادم',
    invoiceNumberLabel: 'رقم الفاتورة (مثل ANG-2026-001)',
    invoiceDescLabel: 'وصف الفاتورة',
    amountLabel: 'المبلغ (بالدولار)',
    issuedDateLabel: 'تاريخ الإصدار',
    dueDateLabel: 'تاريخ الاستحقاق',
    phases: {
      discovery: 'الاكتشاف',
      strategy: 'الاستراتيجية',
      design: 'التصميم',
      development: 'التطوير',
      launch: 'الإطلاق',
      completed: 'مكتمل',
    },
    projectStatuses: {
      on_track: 'ضمن المسار',
      in_review: 'قيد المراجعة',
      action_needed: 'يتطلب إجراء',
      completed: 'مكتمل',
    },
    billingStatuses: {
      paid: 'مدفوعة',
      pending: 'قيد الانتظار',
      overdue: 'متأخرة',
      void: 'ملغاة',
    },
    enquiryStatuses: {
      submitted: 'مُرسَل',
      in_review: 'قيد المراجعة',
      archived: 'مؤرشف',
    },
  },
} as const;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

function formatTimestamp(ms: number, lang: 'en' | 'ar'): string {
  if (!ms) return lang === 'ar' ? 'الآن' : 'Just now';
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ClientDashboard({ onStartNewBrief }: ClientDashboardProps) {
  const { user, authReady, isAdmin, signOutUser } = useFirebase();
  const { language, copy: siteCopy } = useLanguage();
  const t = COPY[language];

  const [activeTab, setActiveTab] = useState<DashboardTab>('projects');
  const [billingFilter, setBillingFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [viewAllClients, setViewAllClients] = useState(false);

  const [projects, setProjects] = useState<ClientProjectRecord[]>([]);
  const [billingRecords, setBillingRecords] = useState<BillingHistoryRecord[]>([]);
  const [enquiries, setEnquiries] = useState<SubmittedEnquirySummary[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingBilling, setLoadingBilling] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Admin create forms
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [projOwnerId, setProjOwnerId] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [projService, setProjService] = useState<ServiceOption>('Website Design & Development');
  const [projPhase, setProjPhase] = useState<ProjectPhase>('development');
  const [projStatus, setProjStatus] = useState<ProjectStatus>('on_track');
  const [projProgress, setProjProgress] = useState(45);
  const [projUpdate, setProjUpdate] = useState('');
  const [projMilestone, setProjMilestone] = useState('');

  const [invOwnerId, setInvOwnerId] = useState('');
  const [invNumber, setInvNumber] = useState('ANG-2026-001');
  const [invDescription, setInvDescription] = useState('');
  const [invAmount, setInvAmount] = useState('1500');
  const [invStatus, setInvStatus] = useState<BillingStatus>('pending');
  const [invBillingDate, setInvBillingDate] = useState(getTodayIso);
  const [invDueDate, setInvDueDate] = useState(getTodayIso);

  const isAuthenticatedClient = Boolean(authReady && user && user.emailVerified);

  useEffect(() => {
    if (user?.uid) {
      setProjOwnerId((prev) => prev || user.uid);
      setInvOwnerId((prev) => prev || user.uid);
    }
  }, [user?.uid]);

  // Attach real-time Firestore listeners ONLY after verified Firebase Auth
  useEffect(() => {
    if (!isAuthenticatedClient || !user) {
      setProjects([]);
      setBillingRecords([]);
      setEnquiries([]);
      setLoadingProjects(false);
      setLoadingBilling(false);
      return;
    }

    setLoadingProjects(true);
    setLoadingBilling(true);
    setDashboardError(null);

    const projectsQuery =
      isAdmin && viewAllClients
        ? query(collection(db, 'clientProjects'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'clientProjects'), where('ownerId', '==', user.uid));

    const billingQuery =
      isAdmin && viewAllClients
        ? query(collection(db, 'billingRecords'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'billingRecords'), where('ownerId', '==', user.uid));

    const enquiriesQuery =
      isAdmin && viewAllClients
        ? query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'enquiries'), where('ownerId', '==', user.uid));

    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        const rows: ClientProjectRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const rawPhase = String(data.phase || 'discovery') as ProjectPhase;
            const rawStatus = String(data.status || 'on_track') as ProjectStatus;
            const numProgress = Number(data.progressPercent);
            return {
              id: d.id,
              ownerId: String(data.ownerId || ''),
              title: String(data.title || ''),
              serviceType: (SERVICE_OPTIONS.includes(data.serviceType as ServiceOption)
                ? data.serviceType
                : 'Multiple Services / Strategy') as ServiceOption,
              phase: PHASE_OPTIONS.includes(rawPhase) ? rawPhase : 'discovery',
              status: PROJECT_STATUS_OPTIONS.includes(rawStatus) ? rawStatus : 'on_track',
              progressPercent: Number.isFinite(numProgress)
                ? Math.min(100, Math.max(0, Math.round(numProgress)))
                : 0,
              latestUpdate: String(data.latestUpdate || ''),
              nextMilestone: String(data.nextMilestone || ''),
              updatedAtMs:
                data.updatedAt?.toMillis?.() ?? data.createdAt?.toMillis?.() ?? 0,
            };
          })
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setProjects(rows);
        setLoadingProjects(false);
      },
      (error) => {
        setLoadingProjects(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'clientProjects');
        } catch (err) {
          setDashboardError(
            err instanceof Error ? err.message : 'Unable to load project status updates.'
          );
        }
      }
    );

    const unsubBilling = onSnapshot(
      billingQuery,
      (snap) => {
        const rows: BillingHistoryRecord[] = snap.docs
          .map((d) => {
            const data = d.data();
            const rawStatus = String(data.status || 'pending') as BillingStatus;
            const amount = Number(data.amountUsd);
            return {
              id: d.id,
              ownerId: String(data.ownerId || ''),
              invoiceNumber: String(data.invoiceNumber || ''),
              description: String(data.description || ''),
              amountUsd: Number.isFinite(amount) ? amount : 0,
              status: BILLING_STATUS_OPTIONS.includes(rawStatus) ? rawStatus : 'pending',
              billingDate: String(data.billingDate || ''),
              dueDate: String(data.dueDate || ''),
              updatedAtMs:
                data.updatedAt?.toMillis?.() ?? data.createdAt?.toMillis?.() ?? 0,
            };
          })
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setBillingRecords(rows);
        setLoadingBilling(false);
      },
      (error) => {
        setLoadingBilling(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'billingRecords');
        } catch (err) {
          setDashboardError(
            err instanceof Error ? err.message : 'Unable to load billing history.'
          );
        }
      }
    );

    const unsubEnquiries = onSnapshot(
      enquiriesQuery,
      (snap) => {
        const rows: SubmittedEnquirySummary[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              serviceType: (SERVICE_OPTIONS.includes(data.serviceType as ServiceOption)
                ? data.serviceType
                : 'Multiple Services / Strategy') as ServiceOption,
              businessName: String(data.businessName || ''),
              fullName: String(data.fullName || ''),
              status: (data.status === 'in_review' || data.status === 'archived'
                ? data.status
                : 'submitted') as 'submitted' | 'in_review' | 'archived',
              updatedAtMs:
                data.updatedAt?.toMillis?.() ?? data.createdAt?.toMillis?.() ?? 0,
            };
          })
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
          .slice(0, 4);
        setEnquiries(rows);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'enquiries');
        } catch {
          // Non-blocking supplementary list
        }
      }
    );

    return () => {
      unsubProjects();
      unsubBilling();
      unsubEnquiries();
    };
  }, [isAuthenticatedClient, user, isAdmin, viewAllClients]);

  const metrics = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status !== 'completed').length;
    const avgProgress =
      projects.length > 0
        ? Math.round(
            projects.reduce((sum, p) => sum + p.progressPercent, 0) / projects.length
          )
        : 0;
    const totalPaid = billingRecords
      .filter((b) => b.status === 'paid')
      .reduce((sum, b) => sum + b.amountUsd, 0);
    const openBalance = billingRecords
      .filter((b) => b.status === 'pending' || b.status === 'overdue')
      .reduce((sum, b) => sum + b.amountUsd, 0);

    return { activeProjects, avgProgress, totalPaid, openBalance };
  }, [projects, billingRecords]);

  const filteredBilling = useMemo(() => {
    if (billingFilter === 'all') return billingRecords;
    return billingRecords.filter((item) => item.status === billingFilter);
  }, [billingRecords, billingFilter]);

  // Strict auth gate: render NOTHING when unauthenticated
  if (!isAuthenticatedClient || !user) {
    return null;
  }

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setFormFeedback(null);

    const targetUid = (projOwnerId.trim() || user.uid).slice(0, 128);
    const cleanTitle = projTitle.trim().slice(0, 140);
    const cleanUpdate = projUpdate.trim().slice(0, 1000);
    const cleanMilestone = projMilestone.trim().slice(0, 200);
    const safeProgress = Math.min(100, Math.max(0, Math.round(Number(projProgress) || 0)));

    if (!VALID_ID_REGEX.test(targetUid)) {
      setFormFeedback({ type: 'error', message: 'Invalid client UID format.' });
      return;
    }
    if (cleanTitle.length < 2 || cleanUpdate.length < 5 || cleanMilestone.length < 2) {
      setFormFeedback({
        type: 'error',
        message: 'Please provide a project title, status update (5+ chars), and next milestone.',
      });
      return;
    }

    setSavingForm(true);
    try {
      await addDoc(collection(db, 'clientProjects'), {
        ownerId: targetUid,
        title: cleanTitle,
        serviceType: projService,
        phase: projPhase,
        status: projStatus,
        progressPercent: safeProgress,
        latestUpdate: cleanUpdate,
        nextMilestone: cleanMilestone,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProjTitle('');
      setProjUpdate('');
      setProjMilestone('');
      setProjProgress(45);
      setShowProjectForm(false);
      setFormFeedback({ type: 'success', message: 'Project status update published.' });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'clientProjects');
      } catch (wrapped) {
        setFormFeedback({
          type: 'error',
          message: wrapped instanceof Error ? wrapped.message : 'Unable to save project update.',
        });
      }
    } finally {
      setSavingForm(false);
    }
  };

  const handleUpdateProjectQuick = async (
    project: ClientProjectRecord,
    patch: Partial<Pick<ClientProjectRecord, 'status' | 'phase' | 'progressPercent'>>
  ) => {
    if (!isAdmin) return;
    const path = `clientProjects/${project.id}`;
    try {
      await updateDoc(doc(db, 'clientProjects', project.id), {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.phase ? { phase: patch.phase } : {}),
        ...(typeof patch.progressPercent === 'number'
          ? { progressPercent: Math.min(100, Math.max(0, Math.round(patch.progressPercent))) }
          : {}),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (wrapped) {
        setDashboardError(
          wrapped instanceof Error ? wrapped.message : 'Unable to update project.'
        );
      }
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!isAdmin) return;
    const path = `clientProjects/${projectId}`;
    try {
      await deleteDoc(doc(db, 'clientProjects', projectId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch (wrapped) {
        setDashboardError(
          wrapped instanceof Error ? wrapped.message : 'Unable to delete project.'
        );
      }
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setFormFeedback(null);

    const targetUid = (invOwnerId.trim() || user.uid).slice(0, 128);
    const cleanInvoiceNo = invNumber.trim().toUpperCase().slice(0, 40);
    const cleanDesc = invDescription.trim().slice(0, 200);
    const parsedAmount = Number(invAmount);
    const cleanBillingDate = invBillingDate.trim().slice(0, 32);
    const cleanDueDate = invDueDate.trim().slice(0, 32);

    if (!VALID_ID_REGEX.test(targetUid)) {
      setFormFeedback({ type: 'error', message: 'Invalid client UID format.' });
      return;
    }
    if (!VALID_INVOICE_REGEX.test(cleanInvoiceNo)) {
      setFormFeedback({
        type: 'error',
        message: 'Invoice number must be 3–40 uppercase letters, digits, or hyphens.',
      });
      return;
    }
    if (cleanDesc.length < 3 || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 10000000) {
      setFormFeedback({
        type: 'error',
        message: 'Enter a valid description (3+ chars) and positive USD amount.',
      });
      return;
    }
    if (cleanBillingDate.length < 4 || cleanDueDate.length < 4) {
      setFormFeedback({ type: 'error', message: 'Provide valid billing and due dates.' });
      return;
    }

    setSavingForm(true);
    try {
      await addDoc(collection(db, 'billingRecords'), {
        ownerId: targetUid,
        invoiceNumber: cleanInvoiceNo,
        description: cleanDesc,
        amountUsd: Math.round(parsedAmount * 100) / 100,
        status: invStatus,
        billingDate: cleanBillingDate,
        dueDate: cleanDueDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setInvDescription('');
      setInvAmount('1500');
      setShowInvoiceForm(false);
      setFormFeedback({ type: 'success', message: `Invoice ${cleanInvoiceNo} recorded.` });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'billingRecords');
      } catch (wrapped) {
        setFormFeedback({
          type: 'error',
          message: wrapped instanceof Error ? wrapped.message : 'Unable to save invoice.',
        });
      }
    } finally {
      setSavingForm(false);
    }
  };

  const handleUpdateInvoiceStatus = async (invoiceId: string, newStatus: BillingStatus) => {
    if (!isAdmin) return;
    const path = `billingRecords/${invoiceId}`;
    try {
      await updateDoc(doc(db, 'billingRecords', invoiceId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (wrapped) {
        setDashboardError(
          wrapped instanceof Error ? wrapped.message : 'Unable to update invoice status.'
        );
      }
    }
  };

  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!isAdmin) return;
    const path = `billingRecords/${invoiceId}`;
    try {
      await deleteDoc(doc(db, 'billingRecords', invoiceId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch (wrapped) {
        setDashboardError(
          wrapped instanceof Error ? wrapped.message : 'Unable to delete invoice.'
        );
      }
    }
  };

  const statusTone = (status: ProjectStatus) => {
    switch (status) {
      case 'completed':
        return 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300';
      case 'in_review':
        return 'border-amber-400/35 bg-amber-500/12 text-amber-300';
      case 'action_needed':
        return 'border-rose-400/35 bg-rose-500/12 text-rose-300';
      default:
        return 'border-[#35c2ee]/35 bg-[#35c2ee]/12 text-[#35c2ee]';
    }
  };

  const billingTone = (status: BillingStatus) => {
    switch (status) {
      case 'paid':
        return 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300';
      case 'overdue':
        return 'border-rose-400/35 bg-rose-500/12 text-rose-300';
      case 'void':
        return 'border-slate-500/35 bg-slate-500/10 text-slate-400';
      default:
        return 'border-amber-400/35 bg-amber-500/12 text-amber-300';
    }
  };

  const initials = (user.displayName || user.email || 'AC')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <section
      id="client-dashboard"
      aria-labelledby="client-dashboard-heading"
      className="relative border-y border-white/10 bg-[#05080f] py-20 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(53, 194, 238, 0.14), transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 lg:px-8">
        <ScrollReveal distancePx={18}>
          {/* Authenticated Header Bar */}
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#35c2ee] uppercase">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.eyebrow}</span>
              </p>
              <h2
                id="client-dashboard-heading"
                className="font-display mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                {t.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                {t.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090e1a] px-3.5 py-2">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Client avatar'}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-lg border border-white/15 object-cover"
                  />
                ) : (
                  <div className="font-display grid h-9 w-9 place-items-center rounded-lg border border-[#35c2ee]/35 bg-[#35c2ee]/12 text-xs font-bold text-[#35c2ee]">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {user.displayName || 'ANG Client'}
                  </p>
                  <p className="truncate text-[11px] text-slate-400" dir="ltr">
                    {user.email}
                  </p>
                </div>
                <span
                  title={t.verifiedBadge}
                  className="ms-1 inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {isAdmin ? t.adminBadge : t.verifiedBadge}
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={onStartNewBrief}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#35c2ee] px-4 py-2 text-xs font-bold text-[#05070c] transition-colors hover:bg-[#52cef5]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.newBrief}</span>
              </button>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.signOut}</span>
              </button>
            </div>
          </div>

          {/* 3 Live Account KPI Cards */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#080c16] p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>{t.kpiProjects}</span>
                <FolderKanban className="h-4 w-4 text-[#35c2ee]" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-extrabold tabular-nums text-white">
                {metrics.activeProjects}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {t.kpiAvgProgress}:{' '}
                <span className="font-semibold tabular-nums text-[#35c2ee]">
                  {metrics.avgProgress}%
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080c16] p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>{t.kpiPaid}</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-extrabold tabular-nums text-white" dir="ltr">
                {currencyFormatter.format(metrics.totalPaid)}
              </p>
              <p className="mt-1 text-xs text-slate-400">{t.kpiSettledInvoices}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080c16] p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>{t.kpiBalance}</span>
                <CreditCard className="h-4 w-4 text-amber-300" aria-hidden="true" />
              </div>
              <p className="font-display mt-3 text-3xl font-extrabold tabular-nums text-white" dir="ltr">
                {currencyFormatter.format(metrics.openBalance)}
              </p>
              <p className="mt-1 text-xs text-slate-400">{t.kpiPendingOverdue}</p>
            </div>
          </div>

          {dashboardError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/50 px-4 py-3 text-xs text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{dashboardError}</span>
            </div>
          )}

          {formFeedback && (
            <div
              role={formFeedback.type === 'error' ? 'alert' : 'status'}
              className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
                formFeedback.type === 'success'
                  ? 'border-emerald-400/35 bg-emerald-950/50 text-emerald-100'
                  : 'border-rose-400/35 bg-rose-950/50 text-rose-100'
              }`}
            >
              {formFeedback.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              )}
              <span>{formFeedback.message}</span>
            </div>
          )}

          {/* Tab Bar + Admin Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#080c16] p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'projects'}
                onClick={() => setActiveTab('projects')}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'projects'
                    ? 'bg-[#35c2ee] text-[#05070c]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabProjects}</span>
                <span className="font-mono text-[11px] opacity-80">({projects.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'billing'}
                onClick={() => setActiveTab('billing')}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'billing'
                    ? 'bg-[#35c2ee] text-[#05070c]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabBilling}</span>
                <span className="font-mono text-[11px] opacity-80">({billingRecords.length})</span>
              </button>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#080c16] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setViewAllClients(false)}
                    className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                      !viewAllClients
                        ? 'bg-white/12 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.myAccount}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewAllClients(true)}
                    className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                      viewAllClients
                        ? 'bg-white/12 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.allClients}
                  </button>
                </div>

                {activeTab === 'projects' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShowProjectForm((prev) => !prev);
                      setShowInvoiceForm(false);
                      setFormFeedback(null);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#35c2ee]/40 bg-[#35c2ee]/12 px-3.5 py-1.5 text-xs font-bold text-[#35c2ee] transition-colors hover:bg-[#35c2ee]/20"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showProjectForm ? t.cancel : t.addProjectBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowInvoiceForm((prev) => !prev);
                      setShowProjectForm(false);
                      setFormFeedback(null);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#35c2ee]/40 bg-[#35c2ee]/12 px-3.5 py-1.5 text-xs font-bold text-[#35c2ee] transition-colors hover:bg-[#35c2ee]/20"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showInvoiceForm ? t.cancel : t.addInvoiceBtn}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ===============================================================
              TAB 1: PROJECT STATUS UPDATES
          =============================================================== */}
          {activeTab === 'projects' && (
            <div className="mt-6 space-y-6">
              {isAdmin && showProjectForm && (
                <form
                  onSubmit={handleCreateProject}
                  className="rounded-xl border border-[#35c2ee]/30 bg-[#080d19] p-6"
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.projectTitleLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        value={projTitle}
                        onChange={(e) => setProjTitle(e.target.value)}
                        placeholder="Corporate Website Redesign"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.serviceLabel}
                      </label>
                      <select
                        value={projService}
                        onChange={(e) => setProjService(e.target.value as ServiceOption)}
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#050912]">
                            {siteCopy.servicesSection.serviceLabels[opt]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.clientUidLabel}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={128}
                        value={projOwnerId}
                        onChange={(e) => setProjOwnerId(e.target.value)}
                        dir="ltr"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 font-mono text-xs text-slate-200 outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.phaseLabel}
                      </label>
                      <select
                        value={projPhase}
                        onChange={(e) => setProjPhase(e.target.value as ProjectPhase)}
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      >
                        {PHASE_OPTIONS.map((ph) => (
                          <option key={ph} value={ph} className="bg-[#050912]">
                            {t.phases[ph]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.statusLabel}
                      </label>
                      <select
                        value={projStatus}
                        onChange={(e) => setProjStatus(e.target.value as ProjectStatus)}
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      >
                        {PROJECT_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-[#050912]">
                            {t.projectStatuses[st]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.progressInputLabel}: <span className="font-mono text-[#35c2ee]">{projProgress}%</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={projProgress}
                        onChange={(e) => setProjProgress(Number(e.target.value))}
                        className="mt-2.5 w-full accent-[#35c2ee]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.updateNotesLabel}
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={5}
                        maxLength={1000}
                        value={projUpdate}
                        onChange={(e) => setProjUpdate(e.target.value)}
                        placeholder="Completed responsive UI staging build and Core Web Vitals optimization."
                        className="w-full rounded-lg border border-white/15 bg-[#050912] p-3 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.milestoneInputLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={200}
                        value={projMilestone}
                        onChange={(e) => setProjMilestone(e.target.value)}
                        placeholder="Client UAT sign-off & production launch"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowProjectForm(false)}
                      className="min-h-[40px] rounded-lg border border-white/15 px-4 text-xs font-semibold text-slate-300 hover:bg-white/5"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={savingForm}
                      className="min-h-[40px] rounded-lg bg-[#35c2ee] px-5 text-xs font-bold text-[#05070c] hover:bg-[#52cef5] disabled:opacity-60"
                    >
                      {savingForm ? t.saving : t.saveProject}
                    </button>
                  </div>
                </form>
              )}

              {loadingProjects ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="h-48 animate-pulse rounded-xl border border-white/10 bg-[#080c16]"
                    />
                  ))}
                </div>
              ) : projects.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#080c16] p-8 text-center">
                  <FolderKanban
                    className="mx-auto h-8 w-8 text-slate-500"
                    aria-hidden="true"
                  />
                  <h3 className="font-display mt-3 text-base font-bold text-white">
                    {t.emptyProjectsTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-400">
                    {t.emptyProjectsBody}
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {projects.map((project) => (
                    <article
                      key={project.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#080c16] p-6 transition-colors hover:border-[#35c2ee]/35"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-semibold tracking-wider text-[#35c2ee] uppercase">
                              {siteCopy.servicesSection.serviceLabels[project.serviceType] ||
                                project.serviceType}
                            </p>
                            <h3 className="font-display mt-1 text-lg font-bold text-white">
                              {project.title}
                            </h3>
                          </div>

                          <span
                            className={`inline-flex items-center rounded-md border px-2.5 py-1 text-[11px] font-semibold ${statusTone(
                              project.status
                            )}`}
                          >
                            {t.projectStatuses[project.status]}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">
                              {t.phases[project.phase]} · {t.progressLabel}
                            </span>
                            <span className="font-mono font-bold tabular-nums text-white">
                              {project.progressPercent}%
                            </span>
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#35c2ee] to-sky-300 transition-all duration-300"
                              style={{ width: `${project.progressPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-5 rounded-lg border border-white/[0.07] bg-[#050811] p-4">
                          <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                            {t.latestUpdateLabel}
                          </p>
                          <p className="mt-1.5 text-xs leading-6 text-slate-200">
                            {project.latestUpdate}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                        <div>
                          <span className="text-slate-500">{t.nextMilestoneLabel}: </span>
                          <span className="font-semibold text-slate-200">
                            {project.nextMilestone}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {t.updatedLabel}: {formatTimestamp(project.updatedAtMs, language)}
                          </span>
                        </div>
                      </div>

                      {isAdmin && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label="Update project phase"
                              value={project.phase}
                              onChange={(e) =>
                                void handleUpdateProjectQuick(project, {
                                  phase: e.target.value as ProjectPhase,
                                })
                              }
                              className="rounded-md border border-white/15 bg-[#050811] px-2 py-1 text-xs text-slate-200"
                            >
                              {PHASE_OPTIONS.map((ph) => (
                                <option key={ph} value={ph}>
                                  {t.phases[ph]}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label="Update project status"
                              value={project.status}
                              onChange={(e) =>
                                void handleUpdateProjectQuick(project, {
                                  status: e.target.value as ProjectStatus,
                                  ...(e.target.value === 'completed'
                                    ? { progressPercent: 100 }
                                    : {}),
                                })
                              }
                              className="rounded-md border border-white/15 bg-[#050811] px-2 py-1 text-xs text-slate-200"
                            >
                              {PROJECT_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {t.projectStatuses[st]}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateProjectQuick(project, {
                                  progressPercent: Math.min(100, project.progressPercent + 10),
                                })
                              }
                              className="rounded-md border border-[#35c2ee]/35 bg-[#35c2ee]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#35c2ee] hover:bg-[#35c2ee]/20"
                            >
                              +10%
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleDeleteProject(project.id)}
                            aria-label="Delete project"
                            className="grid h-8 w-8 place-items-center rounded-md border border-white/15 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}

              {/* Supplementary live link to user's submitted enquiries */}
              {enquiries.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#080c16]/75 p-5">
                  <p className="text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                    {t.recentBriefsHeading}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {enquiries.map((brief) => (
                      <div
                        key={brief.id}
                        className="rounded-lg border border-white/[0.08] bg-[#050811] p-3.5"
                      >
                        <p className="truncate text-xs font-bold text-white">
                          {siteCopy.servicesSection.serviceLabels[brief.serviceType] ||
                            brief.serviceType}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-slate-400">
                          {brief.businessName || brief.fullName}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold text-[#35c2ee]">
                          {t.enquiryStatuses[brief.status]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===============================================================
              TAB 2: BILLING HISTORY
          =============================================================== */}
          {activeTab === 'billing' && (
            <div className="mt-6 space-y-5">
              {isAdmin && showInvoiceForm && (
                <form
                  onSubmit={handleCreateInvoice}
                  className="rounded-xl border border-[#35c2ee]/30 bg-[#080d19] p-6"
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.invoiceNumberLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={40}
                        value={invNumber}
                        onChange={(e) => setInvNumber(e.target.value.toUpperCase())}
                        dir="ltr"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 font-mono text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.amountLabel}
                      </label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={10000000}
                        step="0.01"
                        value={invAmount}
                        onChange={(e) => setInvAmount(e.target.value)}
                        dir="ltr"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 font-mono text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.statusLabel}
                      </label>
                      <select
                        value={invStatus}
                        onChange={(e) => setInvStatus(e.target.value as BillingStatus)}
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      >
                        {BILLING_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st} className="bg-[#050912]">
                            {t.billingStatuses[st]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.invoiceDescLabel}
                      </label>
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={200}
                        value={invDescription}
                        onChange={(e) => setInvDescription(e.target.value)}
                        placeholder="Phase 2 Web Architecture & SEO Retainer"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.issuedDateLabel}
                      </label>
                      <input
                        type="date"
                        required
                        value={invBillingDate}
                        onChange={(e) => setInvBillingDate(e.target.value)}
                        dir="ltr"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                        {t.dueDateLabel}
                      </label>
                      <input
                        type="date"
                        required
                        value={invDueDate}
                        onChange={(e) => setInvDueDate(e.target.value)}
                        dir="ltr"
                        className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#050912] px-3.5 text-sm text-white outline-none focus:border-[#35c2ee]"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      {t.clientUidLabel}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={128}
                      value={invOwnerId}
                      onChange={(e) => setInvOwnerId(e.target.value)}
                      dir="ltr"
                      className="min-h-[42px] w-full max-w-md rounded-lg border border-white/15 bg-[#050912] px-3.5 font-mono text-xs text-slate-200 outline-none focus:border-[#35c2ee]"
                    />
                  </div>

                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowInvoiceForm(false)}
                      className="min-h-[40px] rounded-lg border border-white/15 px-4 text-xs font-semibold text-slate-300 hover:bg-white/5"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={savingForm}
                      className="min-h-[40px] rounded-lg bg-[#35c2ee] px-5 text-xs font-bold text-[#05070c] hover:bg-[#52cef5] disabled:opacity-60"
                    >
                      {savingForm ? t.saving : t.saveInvoice}
                    </button>
                  </div>
                </form>
              )}

              {/* Billing Status Filter */}
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'paid', 'pending', 'overdue'] as const).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBillingFilter(key)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      billingFilter === key
                        ? 'border-[#35c2ee]/50 bg-[#35c2ee]/15 text-[#35c2ee]'
                        : 'border-white/10 bg-[#080c16] text-slate-400 hover:text-white'
                    }`}
                  >
                    {key === 'all' ? t.filterAll : t.billingStatuses[key]}
                  </button>
                ))}
              </div>

              {loadingBilling ? (
                <div className="h-44 animate-pulse rounded-xl border border-white/10 bg-[#080c16]" />
              ) : filteredBilling.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#080c16] p-8 text-center">
                  <Receipt className="mx-auto h-8 w-8 text-slate-500" aria-hidden="true" />
                  <h3 className="font-display mt-3 text-base font-bold text-white">
                    {t.emptyBillingTitle}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-400">
                    {t.emptyBillingBody}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#080c16]">
                  <table className="w-full min-w-[640px] border-collapse text-start text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[11px] tracking-wider text-slate-400 uppercase">
                        <th className="px-5 py-3.5 text-start font-semibold">{t.colInvoice}</th>
                        <th className="px-5 py-3.5 text-start font-semibold">{t.colDescription}</th>
                        <th className="px-5 py-3.5 text-start font-semibold">{t.colIssued}</th>
                        <th className="px-5 py-3.5 text-start font-semibold">{t.colDue}</th>
                        <th className="px-5 py-3.5 text-end font-semibold">{t.colAmount}</th>
                        <th className="px-5 py-3.5 text-start font-semibold">{t.colStatus}</th>
                        {isAdmin && (
                          <th className="px-5 py-3.5 text-end font-semibold">{t.colActions}</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.07]">
                      {filteredBilling.map((record) => (
                        <tr key={record.id} className="transition-colors hover:bg-white/[0.02]">
                          <td className="px-5 py-4 font-mono font-semibold text-white" dir="ltr">
                            {record.invoiceNumber}
                          </td>
                          <td className="px-5 py-4 text-slate-200">{record.description}</td>
                          <td className="px-5 py-4 font-mono text-slate-400" dir="ltr">
                            {record.billingDate}
                          </td>
                          <td className="px-5 py-4 font-mono text-slate-400" dir="ltr">
                            {record.dueDate}
                          </td>
                          <td
                            className="px-5 py-4 text-end font-mono font-bold tabular-nums text-white"
                            dir="ltr"
                          >
                            {currencyFormatter.format(record.amountUsd)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${billingTone(
                                record.status
                              )}`}
                            >
                              {t.billingStatuses[record.status]}
                            </span>
                          </td>
                          {isAdmin && (
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <select
                                  aria-label={`Update status for ${record.invoiceNumber}`}
                                  value={record.status}
                                  onChange={(e) =>
                                    void handleUpdateInvoiceStatus(
                                      record.id,
                                      e.target.value as BillingStatus
                                    )
                                  }
                                  className="rounded-md border border-white/15 bg-[#050811] px-2 py-1 text-xs text-slate-200"
                                >
                                  {BILLING_STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {t.billingStatuses[st]}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteInvoice(record.id)}
                                  aria-label={`Delete invoice ${record.invoiceNumber}`}
                                  className="grid h-8 w-8 place-items-center rounded-md border border-white/15 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
