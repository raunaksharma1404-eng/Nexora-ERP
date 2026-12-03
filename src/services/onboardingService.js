/**
 * Customer Onboarding Data Service
 *
 * Manages onboarding applications using browser localStorage for frontend demonstration
 * and persistence. Structured cleanly so methods can be replaced with async REST/GraphQL
 * API calls when a backend is connected.
 */

const STORAGE_KEY = 'nexora_onboarding_applications_v1';
const LAST_SUBMITTED_ID_KEY = 'nexora_last_onboarding_ref_v1';

export const ONBOARDING_STAGES = [
  {
    id: 'pending_review',
    label: 'Pending Review',
    timelineTitle: 'Application Submitted',
    stageNumber: 1,
    description: 'Your application has been logged and assigned a unique Nexora reference ID.',
  },
  {
    id: 'under_review',
    label: 'Application Under Review',
    timelineTitle: 'Application Under Review',
    stageNumber: 2,
    description: 'Our intake specialists are reviewing your organization profile and ERP scope.',
  },
  {
    id: 'initial_consultation',
    label: 'Initial Consultation',
    timelineTitle: 'Initial Consultation',
    stageNumber: 3,
    description: 'A Principal ERP Architect will meet with your leadership team to align on goals.',
  },
  {
    id: 'requirements_assessment',
    label: 'ERP Requirements Assessment',
    timelineTitle: 'ERP Requirements Assessment',
    stageNumber: 4,
    description: 'Detailed blueprint mapping across manufacturing, inventory, and financial modules.',
  },
  {
    id: 'approved',
    label: 'Onboarding Approved',
    timelineTitle: 'Onboarding Approved',
    stageNumber: 5,
    description: 'Engagement charter signed off and implementation workspace provisioned.',
  },
];

export const ERP_SOLUTION_OPTIONS = [
  {
    value: 'SAP',
    label: 'SAP',
    subtitle: 'S/4HANA & Business One',
  },
  {
    value: 'Oracle NetSuite',
    label: 'Oracle NetSuite',
    subtitle: 'Cloud ERP & OneWorld',
  },
  {
    value: 'Microsoft Dynamics 365',
    label: 'Microsoft Dynamics 365',
    subtitle: 'Finance, Supply Chain & Business Central',
  },
  {
    value: 'Other',
    label: 'Other',
    subtitle: 'Custom or Advisory Assessment Needed',
  },
];

export const SERVICE_OPTIONS = [
  'ERP Implementation',
  'ERP Consulting',
  'ERP Integration',
  'ERP Migration',
  'ERP Customization',
  'ERP Support and Maintenance',
];

export const INDUSTRY_OPTIONS = [
  'Discrete Manufacturing',
  'Process Manufacturing',
  'Wholesale & Distribution',
  'Logistics & Supply Chain',
  'Automotive & Aerospace',
  'Industrial Equipment',
  'Retail & eCommerce',
  'Other',
];

export const COMPANY_SIZE_OPTIONS = [
  '1–50 employees',
  '51–200 employees',
  '201–500 employees',
  '501–1,000 employees',
  '1,000+ employees',
];

/**
 * Sample demonstration applications clearly marked with isDemo: true.
 * Never mixed ambiguously with actual customer submissions.
 */
export const DEMO_ONBOARDING_APPLICATIONS = [
  {
    referenceId: 'NX-ONB-2026-DEMO01',
    isDemo: true,
    status: 'Initial Consultation',
    submittedAt: '2026-11-28T10:30:00.000Z',
    businessInfo: {
      companyName: 'Vanguard Precision Metals Inc.',
      businessEmail: 'ops-intake@vanguardmetals-demo.example',
      contactNumber: '+1 (312) 555-0148',
      industry: 'Discrete Manufacturing',
      companyWebsite: 'https://vanguardmetals-demo.example',
      companySize: '201–500 employees',
      country: 'United States',
      businessAddress: '450 Industrial Parkway, Chicago, IL 60607',
    },
    contactPerson: {
      fullName: 'Claire Thornton',
      designation: 'VP of Operations',
      workEmail: 'c.thornton@vanguardmetals-demo.example',
      phoneNumber: '+1 (312) 555-0192',
    },
    erpRequirements: {
      erpSolution: 'SAP',
      currentErpSystem: 'Legacy On-Premise AS400 & Excel',
      businessRequirements:
        'Need multi-plant MRP II scheduling, real-time shop floor WIP visibility, and automated lot traceability across 3 Midwest fabrication plants.',
      servicesRequired: [
        'ERP Implementation',
        'ERP Migration',
        'ERP Integration',
      ],
    },
  },
  {
    referenceId: 'NX-ONB-2026-DEMO02',
    isDemo: true,
    status: 'ERP Requirements Assessment',
    submittedAt: '2026-11-30T14:15:00.000Z',
    businessInfo: {
      companyName: 'Meridian Wholesale Distribution Ltd.',
      businessEmail: 'erp@meridianwholesale-demo.example',
      contactNumber: '+44 20 7946 0921',
      industry: 'Wholesale & Distribution',
      companyWebsite: 'https://meridianwholesale-demo.example',
      companySize: '51–200 employees',
      country: 'United Kingdom',
      businessAddress: '88 Docklands Logistics Hub, London E14 5AB',
    },
    contactPerson: {
      fullName: 'Henrik Lindqvist',
      designation: 'Supply Chain Director',
      workEmail: 'h.lindqvist@meridianwholesale-demo.example',
      phoneNumber: '+44 20 7946 0955',
    },
    erpRequirements: {
      erpSolution: 'Oracle NetSuite',
      currentErpSystem: 'QuickBooks Enterprise + Custom WMS',
      businessRequirements:
        'Consolidating 4 regional warehouses onto a unified cloud inventory ledger with automated EDI 850/856/810 processing for retail partners.',
      servicesRequired: [
        'ERP Implementation',
        'ERP Consulting',
        'ERP Customization',
        'ERP Support and Maintenance',
      ],
    },
  },
];

/**
 * Generates a unique onboarding reference ID (e.g., NX-ONB-2026-482913)
 */
export function generateReferenceId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  const timeSuffix = String(Date.now()).slice(-2);
  return `NX-ONB-${year}-${randomDigits}${timeSuffix}`;
}

/**
 * Reads customer-submitted onboarding applications from localStorage.
 * Returns only non-demo records stored locally.
 */
export function getSubmittedApplications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Returns both customer-submitted applications (first) and clearly tagged demo records.
 */
export function getAllOnboardingApplications() {
  const submitted = getSubmittedApplications();
  const demoOverrides = getDemoStatusOverrides();

  const mergedDemos = DEMO_ONBOARDING_APPLICATIONS.map((demo) => ({
    ...demo,
    status: demoOverrides[demo.referenceId] || demo.status,
  }));

  return [...submitted, ...mergedDemos];
}

const DEMO_OVERRIDES_KEY = 'nexora_demo_onboarding_overrides_v1';

function getDemoStatusOverrides() {
  try {
    const raw = localStorage.getItem(DEMO_OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persists a new customer onboarding submission to localStorage.
 */
export function saveOnboardingApplication(formPayload) {
  const referenceId = generateReferenceId();
  const newApplication = {
    referenceId,
    isDemo: false,
    status: 'Pending Review',
    submittedAt: new Date().toISOString(),
    businessInfo: { ...formPayload.businessInfo },
    contactPerson: { ...formPayload.contactPerson },
    erpRequirements: { ...formPayload.erpRequirements },
  };

  const existing = getSubmittedApplications();
  const updated = [newApplication, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  localStorage.setItem(LAST_SUBMITTED_ID_KEY, referenceId);

  return newApplication;
}

/**
 * Finds a single application (submitted or demo) by reference ID.
 */
export function getApplicationByReferenceId(referenceId) {
  if (!referenceId) return null;
  const normalized = referenceId.trim().toUpperCase();
  const all = getAllOnboardingApplications();
  return all.find((app) => app.referenceId.toUpperCase() === normalized) || null;
}

/**
 * Retrieves the most recently submitted customer application from this browser session/storage.
 */
export function getLastSubmittedApplication() {
  try {
    const refId = localStorage.getItem(LAST_SUBMITTED_ID_KEY);
    if (!refId) return null;
    return getApplicationByReferenceId(refId);
  } catch {
    return null;
  }
}

/**
 * Clears the active "last submitted" pointer so the customer can start a fresh onboarding form.
 */
export function clearLastSubmittedPointer() {
  try {
    localStorage.removeItem(LAST_SUBMITTED_ID_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Updates the status of an application (customer-submitted or demo override) in localStorage.
 */
export function updateApplicationStatus(referenceId, newStatus) {
  const submitted = getSubmittedApplications();
  const idx = submitted.findIndex((app) => app.referenceId === referenceId);

  if (idx !== -1) {
    submitted[idx] = {
      ...submitted[idx],
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submitted));
    return submitted[idx];
  }

  // Otherwise check if it's a demo record so admin can test status transitions safely
  const demo = DEMO_ONBOARDING_APPLICATIONS.find((d) => d.referenceId === referenceId);
  if (demo) {
    const overrides = getDemoStatusOverrides();
    overrides[referenceId] = newStatus;
    localStorage.setItem(DEMO_OVERRIDES_KEY, JSON.stringify(overrides));
    return { ...demo, status: newStatus };
  }

  return null;
}

/**
 * Maps an application status label to its timeline stage index (1..5).
 */
export function getStageNumberForStatus(status) {
  switch (status) {
    case 'Pending Review':
      return 1;
    case 'Application Under Review':
      return 2;
    case 'Initial Consultation':
      return 3;
    case 'ERP Requirements Assessment':
      return 4;
    case 'Onboarding Approved':
      return 5;
    default:
      return 1;
  }
}

/**
 * Masks sensitive contact info slightly for summary table views if needed.
 */
export function maskEmail(email) {
  if (!email || !email.includes('@')) return email || '—';
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}
