import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  UserCheck,
  Layers,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Calendar,
  FileText,
  Edit3,
  Search,
  RefreshCw,
  Info,
  Sparkles,
  Check,
  PhoneCall,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import OnboardingTimeline from '../components/onboarding/OnboardingTimeline';
import {
  ERP_SOLUTION_OPTIONS,
  SERVICE_OPTIONS,
  INDUSTRY_OPTIONS,
  COMPANY_SIZE_OPTIONS,
  saveOnboardingApplication,
  getLastSubmittedApplication,
  getApplicationByReferenceId,
  clearLastSubmittedPointer,
} from '../services/onboardingService';

const STEPS = [
  { number: 1, title: 'Business Information', shortTitle: 'Business Info', icon: Building2 },
  { number: 2, title: 'Contact Person Details', shortTitle: 'Contact Person', icon: UserCheck },
  { number: 3, title: 'ERP Requirements', shortTitle: 'ERP Scope', icon: Layers },
  { number: 4, title: 'Review & Submit', shortTitle: 'Review', icon: ClipboardCheck },
];

const INITIAL_FORM_STATE = {
  businessInfo: {
    companyName: '',
    businessEmail: '',
    contactNumber: '',
    industry: '',
    companyWebsite: '',
    companySize: '',
    country: '',
    businessAddress: '',
  },
  contactPerson: {
    fullName: '',
    designation: '',
    workEmail: '',
    phoneNumber: '',
  },
  erpRequirements: {
    erpSolution: '',
    currentErpSystem: '',
    businessRequirements: '',
    servicesRequired: [],
  },
  acceptedTerms: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i;

function isValidPhone(phone) {
  if (!phone) return false;
  const cleaned = phone.trim();
  if (!/^[+\d\s().-]+$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export const CustomerOnboarding = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [stepErrorBanner, setStepErrorBanner] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmed / Active Onboarding Application Dashboard state
  const [submittedApp, setSubmittedApp] = useState(null);
  const [justSubmitted, setJustSubmitted] = useState(false);

  // Reference ID Status Lookup state
  const [lookupMode, setLookupMode] = useState(false);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState('');

  // Restore last submitted application across page refreshes
  useEffect(() => {
    const existing = getLastSubmittedApplication();
    if (existing) {
      setSubmittedApp(existing);
    }
  }, []);

  const updateBusinessField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      businessInfo: { ...prev.businessInfo, [field]: value },
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setStepErrorBanner('');
  };

  const updateContactField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      contactPerson: { ...prev.contactPerson, [field]: value },
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setStepErrorBanner('');
  };

  const updateErpField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      erpRequirements: { ...prev.erpRequirements, [field]: value },
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    setStepErrorBanner('');
  };

  const toggleService = (serviceName) => {
    setFormData((prev) => {
      const current = prev.erpRequirements.servicesRequired;
      const exists = current.includes(serviceName);
      const updated = exists
        ? current.filter((item) => item !== serviceName)
        : [...current, serviceName];
      return {
        ...prev,
        erpRequirements: { ...prev.erpRequirements, servicesRequired: updated },
      };
    });
    if (errors.servicesRequired) {
      setErrors((prev) => ({ ...prev, servicesRequired: '' }));
    }
    setStepErrorBanner('');
  };

  const validateStep = (stepNumber) => {
    const newErrors = {};

    if (stepNumber === 1) {
      const {
        companyName,
        businessEmail,
        contactNumber,
        industry,
        companyWebsite,
        companySize,
        country,
        businessAddress,
      } = formData.businessInfo;

      if (!companyName.trim() || companyName.trim().length < 2) {
        newErrors.companyName = 'Company name is required (at least 2 characters).';
      }
      if (!businessEmail.trim()) {
        newErrors.businessEmail = 'Business email is required.';
      } else if (!EMAIL_REGEX.test(businessEmail.trim())) {
        newErrors.businessEmail = 'Please enter a valid business email address.';
      }
      if (!contactNumber.trim()) {
        newErrors.contactNumber = 'Contact number is required.';
      } else if (!isValidPhone(contactNumber)) {
        newErrors.contactNumber = 'Please enter a valid phone number (7–15 digits).';
      }
      if (!industry.trim()) {
        newErrors.industry = 'Please select your industry.';
      }
      if (companyWebsite.trim() && !URL_REGEX.test(companyWebsite.trim())) {
        newErrors.companyWebsite = 'Please enter a valid website URL (e.g., https://company.com).';
      }
      if (!companySize.trim()) {
        newErrors.companySize = 'Please select your company size.';
      }
      if (!country.trim()) {
        newErrors.country = 'Country is required.';
      }
      if (!businessAddress.trim() || businessAddress.trim().length < 5) {
        newErrors.businessAddress = 'Please enter a complete business address.';
      }
    }

    if (stepNumber === 2) {
      const { fullName, designation, workEmail, phoneNumber } = formData.contactPerson;

      if (!fullName.trim() || fullName.trim().length < 2) {
        newErrors.fullName = 'Full name is required.';
      }
      if (!designation.trim()) {
        newErrors.designation = 'Designation / role title is required.';
      }
      if (!workEmail.trim()) {
        newErrors.workEmail = 'Work email is required.';
      } else if (!EMAIL_REGEX.test(workEmail.trim())) {
        newErrors.workEmail = 'Please enter a valid work email address.';
      }
      if (!phoneNumber.trim()) {
        newErrors.phoneNumber = 'Phone number is required.';
      } else if (!isValidPhone(phoneNumber)) {
        newErrors.phoneNumber = 'Please enter a valid phone number (7–15 digits).';
      }
    }

    if (stepNumber === 3) {
      const { erpSolution, businessRequirements, servicesRequired } = formData.erpRequirements;

      if (!erpSolution) {
        newErrors.erpSolution = 'Please select a target ERP solution.';
      }
      if (!businessRequirements.trim() || businessRequirements.trim().length < 15) {
        newErrors.businessRequirements =
          'Please describe your business requirements (minimum 15 characters).';
      }
      if (!servicesRequired || servicesRequired.length === 0) {
        newErrors.servicesRequired = 'Please select at least one required service.';
      }
    }

    if (stepNumber === 4) {
      if (!formData.acceptedTerms) {
        newErrors.acceptedTerms = 'You must accept the Terms and Conditions to submit.';
      }
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setStepErrorBanner('Please complete all required fields highlighted below before continuing.');
      return false;
    }

    setStepErrorBanner('');
    return true;
  };

  const handleNext = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    setStepErrorBanner('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToStep = (stepNumber) => {
    setStepErrorBanner('');
    setCurrentStep(stepNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitApplication = (e) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent duplicate submissions

    if (!validateStep(4)) return;

    setIsSubmitting(true);
    setTimeout(() => {
      try {
        const saved = saveOnboardingApplication({
          businessInfo: formData.businessInfo,
          contactPerson: formData.contactPerson,
          erpRequirements: formData.erpRequirements,
        });
        setSubmittedApp(saved);
        setJustSubmitted(true);
        setIsSubmitting(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        setIsSubmitting(false);
        setStepErrorBanner('Unable to save your application in local storage. Please check browser storage settings.');
      }
    }, 800);
  };

  const handleStartNewApplication = () => {
    clearLastSubmittedPointer();
    setSubmittedApp(null);
    setJustSubmitted(false);
    setFormData(INITIAL_FORM_STATE);
    setCurrentStep(1);
    setErrors({});
    setStepErrorBanner('');
    setLookupMode(false);
  };

  const handleLookupSubmit = (e) => {
    e.preventDefault();
    setLookupError('');
    if (!lookupInput.trim()) {
      setLookupError('Please enter your Onboarding Reference ID.');
      return;
    }
    const found = getApplicationByReferenceId(lookupInput);
    if (!found) {
      setLookupError('No application found with that Reference ID in this browser.');
      return;
    }
    setSubmittedApp(found);
    setJustSubmitted(false);
    setLookupMode(false);
  };

  const handleRefreshStatus = () => {
    if (!submittedApp) return;
    const latest = getApplicationByReferenceId(submittedApp.referenceId);
    if (latest) {
      setSubmittedApp(latest);
    }
  };

  const progressPercentage = Math.round((currentStep / STEPS.length) * 100);

  const renderFieldError = (fieldName) =>
    errors[fieldName] ? (
      <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{errors[fieldName]}</span>
      </p>
    ) : null;

  const inputClass = (fieldName) =>
    `w-full text-sm px-3.5 py-2.5 rounded-lg border bg-white text-brand-navy placeholder:text-enterprise-400 transition-all focus:outline-none focus:ring-2 ${
      errors[fieldName]
        ? 'border-rose-500 focus:ring-rose-200'
        : 'border-enterprise-300 focus:border-brand-blue focus:ring-blue-100'
    }`;

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* ========================================================= */}
      {/* 1. NEXORA ONBOARDING HEADER SECTION                       */}
      {/* ========================================================= */}
      <section className="bg-gradient-to-b from-enterprise-50 to-white border-b border-enterprise-200 py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              {/* Nexora Brand Mark */}
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-brand-blue-light border border-blue-200">
                <div className="w-5 h-5 rounded-md bg-brand-navy text-white flex items-center justify-center">
                  <Layers className="w-3 h-3 text-brand-blue" />
                </div>
                <span className="text-xs font-bold tracking-wide text-brand-navy uppercase">
                  NEXORA <span className="text-brand-blue">Customer Onboarding</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
                Welcome to Nexora
              </h1>

              <p className="text-sm sm:text-base text-enterprise-600 max-w-2xl">
                Let's get your business onboarded. Complete the following steps to get started.
              </p>
            </div>

            {/* Right Quick Actions */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {!submittedApp && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Search}
                  onClick={() => {
                    setLookupMode(!lookupMode);
                    setLookupError('');
                  }}
                >
                  {lookupMode ? 'Back to Onboarding Form' : 'Track Application'}
                </Button>
              )}
              <Link to="/customer-login">
                <Button variant="ghost" size="sm">
                  Existing Customer? Login &rarr;
                </Button>
              </Link>
            </div>
          </div>

          {/* Reference ID Lookup Panel */}
          {lookupMode && !submittedApp && (
            <div className="mt-6 p-4 rounded-xl bg-white border border-enterprise-200 shadow-subtle max-w-xl">
              <form onSubmit={handleLookupSubmit} className="space-y-2">
                <label className="block text-xs font-semibold text-brand-navy">
                  Check Onboarding Status by Reference ID
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="e.g. NX-ONB-2026-DEMO01"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    className="flex-1 text-xs px-3.5 py-2 rounded-lg border border-enterprise-300 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  />
                  <Button type="submit" variant="primary" size="sm">
                    Check Status
                  </Button>
                </div>
                {lookupError && (
                  <p className="text-xs text-rose-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{lookupError}</span>
                  </p>
                )}
              </form>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. MAIN CONTENT: CONFIRMATION DASHBOARD OR MULTI-STEP FORM*/}
      {/* ========================================================= */}
      <section id="onboarding-form" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {submittedApp ? (
          /* ------------------------------------------------------- */
          /* 5. CUSTOMER ONBOARDING DASHBOARD / CONFIRMATION PAGE    */
          /* ------------------------------------------------------- */
          <div className="space-y-8">
            {/* Success Banner */}
            {justSubmitted && (
              <div className="p-6 rounded-2xl bg-brand-green-light border border-emerald-200 shadow-subtle flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-green text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-bold text-emerald-950">
                    Your onboarding application has been submitted successfully!
                  </h2>
                  <p className="text-sm text-emerald-800">
                    Thank you for choosing Nexora. Our team will review your details and contact you shortly.
                  </p>
                </div>
              </div>
            )}

            {/* Local Storage Demonstration Notice */}
            <div className="p-3.5 rounded-xl bg-brand-blue-light border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-brand-navy">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-blue shrink-0" />
                <span>
                  <strong>Frontend Demo Persistence:</strong> This application is saved locally in your browser's <code className="font-mono bg-white px-1 py-0.5 rounded">localStorage</code> for demonstration. No data is transmitted to an external server.
                </span>
              </div>
              {submittedApp.isDemo && (
                <Badge variant="warning" size="sm">Sample Demo Record</Badge>
              )}
            </div>

            {/* Application Summary Header Card */}
            <Card className="p-6 sm:p-8 border-t-4 border-t-brand-blue shadow-card">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-enterprise-100">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-enterprise-500">
                      Customer Onboarding Dashboard
                    </span>
                    <Badge
                      variant={
                        submittedApp.status === 'Onboarding Approved'
                          ? 'success'
                          : submittedApp.status === 'Pending Review'
                          ? 'warning'
                          : 'primary'
                      }
                      size="md"
                      dot
                    >
                      {submittedApp.status}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-extrabold text-brand-navy">
                    {submittedApp.businessInfo.companyName}
                  </h2>
                  <p className="text-xs text-enterprise-500">
                    Primary Contact: <strong className="text-brand-navy">{submittedApp.contactPerson.fullName}</strong> ({submittedApp.contactPerson.designation})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="outline" size="sm" icon={RefreshCw} onClick={handleRefreshStatus}>
                    Refresh Status
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleStartNewApplication}>
                    New Application
                  </Button>
                </div>
              </div>

              {/* Key Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-enterprise-100">
                <div className="p-3.5 rounded-xl bg-enterprise-50 border border-enterprise-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-enterprise-500">
                    Onboarding Reference ID
                  </p>
                  <p className="text-sm font-mono font-bold text-brand-blue mt-1">
                    {submittedApp.referenceId}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-enterprise-50 border border-enterprise-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-enterprise-500">
                    Application Status
                  </p>
                  <p className="text-sm font-bold text-brand-navy mt-1">
                    {submittedApp.status}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-enterprise-50 border border-enterprise-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-enterprise-500">
                    Submission Date
                  </p>
                  <p className="text-sm font-bold text-brand-navy mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-blue" />
                    <span>
                      {new Date(submittedApp.submittedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-enterprise-50 border border-enterprise-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-enterprise-500">
                    Target ERP Platform
                  </p>
                  <p className="text-sm font-bold text-brand-navy mt-1">
                    {submittedApp.erpRequirements.erpSolution}
                  </p>
                </div>
              </div>

              {/* 5-Stage Onboarding Timeline & Next Steps */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
                <div className="lg:col-span-7">
                  <OnboardingTimeline status={submittedApp.status} />
                </div>

                <div className="lg:col-span-5 space-y-5">
                  <div className="p-5 rounded-xl bg-brand-navy text-white space-y-4">
                    <div className="flex items-center gap-2 text-brand-green">
                      <Sparkles className="w-4 h-4" />
                      <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                        Next Steps Information
                      </h3>
                    </div>

                    <ul className="space-y-3 text-xs text-enterprise-200">
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-brand-blue text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          1
                        </span>
                        <span>
                          <strong>Application Verification:</strong> Our onboarding desk verifies your company details and target ERP landscape within 1 business day.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-brand-blue text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          2
                        </span>
                        <span>
                          <strong>Initial Consultation Call:</strong> We will schedule a 45-minute discovery session with <strong>{submittedApp.contactPerson.fullName}</strong> to review operational workflows.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-brand-blue text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          3
                        </span>
                        <span>
                          <strong>Requirements Blueprint:</strong> Receive a scoped implementation plan covering <strong>{submittedApp.erpRequirements.servicesRequired.join(', ')}</strong>.
                        </span>
                      </li>
                    </ul>

                    <div className="pt-3 border-t border-enterprise-800 flex items-center justify-between text-xs">
                      <span className="text-enterprise-400">Questions?</span>
                      <Link to="/contact" className="text-brand-blue hover:text-blue-300 font-semibold flex items-center gap-1">
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Contact Advisory Team</span>
                      </Link>
                    </div>
                  </div>

                  {/* Submitted Services & Requirements Summary */}
                  <div className="p-5 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-brand-navy">
                      Requested Services ({submittedApp.erpRequirements.servicesRequired.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {submittedApp.erpRequirements.servicesRequired.map((srv) => (
                        <Badge key={srv} variant="primary" size="sm">
                          {srv}
                        </Badge>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-enterprise-200">
                      <p className="text-[11px] font-semibold text-enterprise-500">Business Requirements:</p>
                      <p className="text-xs text-enterprise-700 mt-1 leading-relaxed">
                        {submittedApp.erpRequirements.businessRequirements}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          /* ------------------------------------------------------- */
          /* 3. MULTI-STEP ONBOARDING REGISTRATION WIZARD            */
          /* ------------------------------------------------------- */
          <div className="space-y-8">
            {/* Step Progress Card */}
            <Card padding="sm" className="border border-enterprise-200 shadow-subtle">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-navy">
                    Step {currentStep} of {STEPS.length}: <span className="text-brand-blue">{STEPS[currentStep - 1].title}</span>
                  </span>
                  <span className="font-semibold text-enterprise-500">
                    {progressPercentage}% Complete
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-enterprise-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-blue rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>

                {/* Step Indicators */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {STEPS.map((step) => {
                    const StepIcon = step.icon;
                    const isActive = currentStep === step.number;
                    const isDone = currentStep > step.number;

                    return (
                      <div
                        key={step.number}
                        className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs transition-all ${
                          isActive
                            ? 'bg-brand-blue-light border-blue-200 text-brand-blue font-bold'
                            : isDone
                            ? 'bg-brand-green-light border-emerald-200 text-emerald-800 font-semibold'
                            : 'bg-enterprise-50 border-enterprise-200 text-enterprise-500'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold ${
                            isActive
                              ? 'bg-brand-blue text-white'
                              : isDone
                              ? 'bg-brand-green text-white'
                              : 'bg-enterprise-200 text-enterprise-600'
                          }`}
                        >
                          {isDone ? <Check className="w-3.5 h-3.5" /> : <StepIcon className="w-3.5 h-3.5" />}
                        </div>
                        <span className="truncate">{step.shortTitle}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>

            {/* Step Error Summary Alert */}
            {stepErrorBanner && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{stepErrorBanner}</span>
              </div>
            )}

            {/* Form Card */}
            <Card className="p-6 sm:p-8 border border-enterprise-200 shadow-card">
              <form onSubmit={handleSubmitApplication} noValidate>
                {/* ================================================= */}
                {/* STEP 1: BUSINESS INFORMATION                      */}
                {/* ================================================= */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="border-b border-enterprise-100 pb-4">
                      <h2 className="text-xl font-bold text-brand-navy">Step 1: Business Information</h2>
                      <p className="text-xs text-enterprise-500 mt-1">
                        Provide core organizational details so we can configure your onboarding profile.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Apex Precision Manufacturing"
                          value={formData.businessInfo.companyName}
                          onChange={(e) => updateBusinessField('companyName', e.target.value)}
                          className={inputClass('companyName')}
                        />
                        {renderFieldError('companyName')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Business Email *
                        </label>
                        <input
                          type="email"
                          placeholder="operations@company.com"
                          value={formData.businessInfo.businessEmail}
                          onChange={(e) => updateBusinessField('businessEmail', e.target.value)}
                          className={inputClass('businessEmail')}
                        />
                        {renderFieldError('businessEmail')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Contact Number *
                        </label>
                        <input
                          type="tel"
                          placeholder="e.g. +1 (312) 555-0190"
                          value={formData.businessInfo.contactNumber}
                          onChange={(e) => updateBusinessField('contactNumber', e.target.value)}
                          className={inputClass('contactNumber')}
                        />
                        {renderFieldError('contactNumber')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Industry *
                        </label>
                        <select
                          value={formData.businessInfo.industry}
                          onChange={(e) => updateBusinessField('industry', e.target.value)}
                          className={inputClass('industry')}
                        >
                          <option value="">Select Industry Vertical</option>
                          {INDUSTRY_OPTIONS.map((ind) => (
                            <option key={ind} value={ind}>
                              {ind}
                            </option>
                          ))}
                        </select>
                        {renderFieldError('industry')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Company Website <span className="text-enterprise-400 font-normal">(Optional)</span>
                        </label>
                        <input
                          type="url"
                          placeholder="https://www.company.com"
                          value={formData.businessInfo.companyWebsite}
                          onChange={(e) => updateBusinessField('companyWebsite', e.target.value)}
                          className={inputClass('companyWebsite')}
                        />
                        {renderFieldError('companyWebsite')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Company Size *
                        </label>
                        <select
                          value={formData.businessInfo.companySize}
                          onChange={(e) => updateBusinessField('companySize', e.target.value)}
                          className={inputClass('companySize')}
                        >
                          <option value="">Select Employee Headcount</option>
                          {COMPANY_SIZE_OPTIONS.map((size) => (
                            <option key={size} value={size}>
                              {size}
                            </option>
                          ))}
                        </select>
                        {renderFieldError('companySize')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Country *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. United States"
                          value={formData.businessInfo.country}
                          onChange={(e) => updateBusinessField('country', e.target.value)}
                          className={inputClass('country')}
                        />
                        {renderFieldError('country')}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Business Address *
                        </label>
                        <textarea
                          rows={2}
                          placeholder="Street address, suite, city, state/province, postal code"
                          value={formData.businessInfo.businessAddress}
                          onChange={(e) => updateBusinessField('businessAddress', e.target.value)}
                          className={inputClass('businessAddress')}
                        />
                        {renderFieldError('businessAddress')}
                      </div>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 2: CONTACT PERSON DETAILS                    */}
                {/* ================================================= */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="border-b border-enterprise-100 pb-4">
                      <h2 className="text-xl font-bold text-brand-navy">Step 2: Contact Person Details</h2>
                      <p className="text-xs text-enterprise-500 mt-1">
                        Identify the primary stakeholder who will coordinate with Nexora's ERP architects.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Alexander Wright"
                          value={formData.contactPerson.fullName}
                          onChange={(e) => updateContactField('fullName', e.target.value)}
                          className={inputClass('fullName')}
                        />
                        {renderFieldError('fullName')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Designation *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. VP of Operations / CIO"
                          value={formData.contactPerson.designation}
                          onChange={(e) => updateContactField('designation', e.target.value)}
                          className={inputClass('designation')}
                        />
                        {renderFieldError('designation')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Work Email *
                        </label>
                        <input
                          type="email"
                          placeholder="name@company.com"
                          value={formData.contactPerson.workEmail}
                          onChange={(e) => updateContactField('workEmail', e.target.value)}
                          className={inputClass('workEmail')}
                        />
                        {renderFieldError('workEmail')}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          placeholder="e.g. +1 (312) 555-0142"
                          value={formData.contactPerson.phoneNumber}
                          onChange={(e) => updateContactField('phoneNumber', e.target.value)}
                          className={inputClass('phoneNumber')}
                        />
                        {renderFieldError('phoneNumber')}
                      </div>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 3: ERP REQUIREMENTS                          */}
                {/* ================================================= */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="border-b border-enterprise-100 pb-4">
                      <h2 className="text-xl font-bold text-brand-navy">Step 3: ERP Requirements</h2>
                      <p className="text-xs text-enterprise-500 mt-1">
                        Select your preferred ERP platform, existing landscape, and required consulting services.
                      </p>
                    </div>

                    {/* Select ERP Solution */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-brand-navy">
                        Select ERP Solution *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ERP_SOLUTION_OPTIONS.map((opt) => {
                          const selected = formData.erpRequirements.erpSolution === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => updateErpField('erpSolution', opt.value)}
                              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                                selected
                                  ? 'bg-brand-blue-light border-brand-blue ring-2 ring-blue-100'
                                  : 'bg-white border-enterprise-200 hover:border-enterprise-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-brand-navy">{opt.label}</span>
                                <span
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    selected ? 'border-brand-blue bg-brand-blue text-white' : 'border-enterprise-300'
                                  }`}
                                >
                                  {selected && <Check className="w-2.5 h-2.5" />}
                                </span>
                              </div>
                              <p className="text-xs text-enterprise-500 mt-1">{opt.subtitle}</p>
                            </button>
                          );
                        })}
                      </div>
                      {renderFieldError('erpSolution')}
                    </div>

                    {/* Current ERP System */}
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                        Current ERP / Accounting System <span className="text-enterprise-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. QuickBooks Enterprise, Legacy AS400, Excel Spreadsheets, None"
                        value={formData.erpRequirements.currentErpSystem}
                        onChange={(e) => updateErpField('currentErpSystem', e.target.value)}
                        className={inputClass('currentErpSystem')}
                      />
                    </div>

                    {/* Services Required */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-semibold text-brand-navy">
                        Services Required * <span className="text-enterprise-400 font-normal">(Select all that apply)</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {SERVICE_OPTIONS.map((service) => {
                          const checked = formData.erpRequirements.servicesRequired.includes(service);
                          return (
                            <label
                              key={service}
                              className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                                checked
                                  ? 'bg-brand-blue-light/80 border-brand-blue text-brand-navy font-semibold'
                                  : 'bg-white border-enterprise-200 text-enterprise-700 hover:bg-enterprise-50'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleService(service)}
                                className="rounded border-enterprise-300 text-brand-blue focus:ring-brand-blue"
                              />
                              <span>{service}</span>
                            </label>
                          );
                        })}
                      </div>
                      {renderFieldError('servicesRequired')}
                    </div>

                    {/* Business Requirements */}
                    <div>
                      <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                        Business Requirements & Objectives *
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Describe your operational workflows, number of warehouses/plants, integration needs (WMS, CRM, EDI), and target timeline..."
                        value={formData.erpRequirements.businessRequirements}
                        onChange={(e) => updateErpField('businessRequirements', e.target.value)}
                        className={inputClass('businessRequirements')}
                      />
                      {renderFieldError('businessRequirements')}
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 4: REVIEW AND SUBMIT                         */}
                {/* ================================================= */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <div className="border-b border-enterprise-100 pb-4">
                      <h2 className="text-xl font-bold text-brand-navy">Step 4: Review and Submit</h2>
                      <p className="text-xs text-enterprise-500 mt-1">
                        Verify all details below before submitting your onboarding application. You can edit any section.
                      </p>
                    </div>

                    {/* Review Section 1: Business Information */}
                    <div className="p-5 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-3">
                      <div className="flex items-center justify-between border-b border-enterprise-200 pb-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-navy flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-brand-blue" />
                          <span>Business Information</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleJumpToStep(1)}
                          className="text-xs font-semibold text-brand-blue hover:underline flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-enterprise-500 block">Company Name</span>
                          <span className="font-semibold text-brand-navy">{formData.businessInfo.companyName}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Business Email</span>
                          <span className="font-semibold text-brand-navy">{formData.businessInfo.businessEmail}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Contact Number</span>
                          <span className="font-semibold text-brand-navy">{formData.businessInfo.contactNumber}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Industry & Size</span>
                          <span className="font-semibold text-brand-navy">
                            {formData.businessInfo.industry} ({formData.businessInfo.companySize})
                          </span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Country</span>
                          <span className="font-semibold text-brand-navy">{formData.businessInfo.country}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Website</span>
                          <span className="font-semibold text-brand-navy">
                            {formData.businessInfo.companyWebsite || 'Not provided'}
                          </span>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-enterprise-500 block">Business Address</span>
                          <span className="font-semibold text-brand-navy">{formData.businessInfo.businessAddress}</span>
                        </div>
                      </div>
                    </div>

                    {/* Review Section 2: Contact Person Details */}
                    <div className="p-5 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-3">
                      <div className="flex items-center justify-between border-b border-enterprise-200 pb-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-navy flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-brand-blue" />
                          <span>Contact Person Details</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleJumpToStep(2)}
                          className="text-xs font-semibold text-brand-blue hover:underline flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-enterprise-500 block">Full Name</span>
                          <span className="font-semibold text-brand-navy">{formData.contactPerson.fullName}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Designation</span>
                          <span className="font-semibold text-brand-navy">{formData.contactPerson.designation}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Work Email</span>
                          <span className="font-semibold text-brand-navy">{formData.contactPerson.workEmail}</span>
                        </div>
                        <div>
                          <span className="text-enterprise-500 block">Phone Number</span>
                          <span className="font-semibold text-brand-navy">{formData.contactPerson.phoneNumber}</span>
                        </div>
                      </div>
                    </div>

                    {/* Review Section 3: ERP Requirements */}
                    <div className="p-5 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-3">
                      <div className="flex items-center justify-between border-b border-enterprise-200 pb-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-navy flex items-center gap-2">
                          <Layers className="w-4 h-4 text-brand-blue" />
                          <span>ERP Requirements</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleJumpToStep(3)}
                          className="text-xs font-semibold text-brand-blue hover:underline flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <span className="text-enterprise-500 block">Selected ERP Solution</span>
                            <span className="font-bold text-brand-blue">{formData.erpRequirements.erpSolution}</span>
                          </div>
                          <div>
                            <span className="text-enterprise-500 block">Current ERP System</span>
                            <span className="font-semibold text-brand-navy">
                              {formData.erpRequirements.currentErpSystem || 'None specified'}
                            </span>
                          </div>
                        </div>

                        <div>
                          <span className="text-enterprise-500 block mb-1.5">Services Required</span>
                          <div className="flex flex-wrap gap-1.5">
                            {formData.erpRequirements.servicesRequired.map((srv) => (
                              <Badge key={srv} variant="primary" size="sm">
                                {srv}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-enterprise-500 block mb-1">Business Requirements</span>
                          <p className="text-brand-navy bg-white p-3 rounded-lg border border-enterprise-200 leading-relaxed">
                            {formData.erpRequirements.businessRequirements}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Terms & Conditions */}
                    <div className="p-4 rounded-xl bg-white border border-enterprise-200 space-y-2">
                      <label className="flex items-start gap-3 cursor-pointer text-xs text-enterprise-700">
                        <input
                          type="checkbox"
                          checked={formData.acceptedTerms}
                          onChange={(e) => {
                            setFormData((prev) => ({ ...prev, acceptedTerms: e.target.checked }));
                            if (errors.acceptedTerms) {
                              setErrors((prev) => ({ ...prev, acceptedTerms: '' }));
                            }
                            setStepErrorBanner('');
                          }}
                          className="mt-0.5 rounded border-enterprise-300 text-brand-blue focus:ring-brand-blue"
                        />
                        <span>
                          I confirm that the business details provided are accurate and accept Nexora Enterprise Solutions'{' '}
                          <span className="font-semibold text-brand-navy">Terms and Conditions</span> and{' '}
                          <span className="font-semibold text-brand-navy">Confidentiality Protocol</span>. (Note: In this frontend demo, data is stored locally in browser storage.)
                        </span>
                      </label>
                      {renderFieldError('acceptedTerms')}
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* NAVIGATION BUTTONS (PREVIOUS / NEXT / SUBMIT)     */}
                {/* ================================================= */}
                <div className="pt-8 mt-8 border-t border-enterprise-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <div>
                    {currentStep > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="md"
                        icon={ArrowLeft}
                        onClick={handlePrevious}
                        disabled={isSubmitting}
                      >
                        Previous Step
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    {currentStep < 4 ? (
                      <Button
                        key="btn-next-step"
                        type="button"
                        variant="primary"
                        size="md"
                        icon={ArrowRight}
                        iconPosition="right"
                        onClick={handleNext}
                        className="w-full sm:w-auto"
                      >
                        Next Step
                      </Button>
                    ) : (
                      <Button
                        key="btn-submit-application"
                        type="submit"
                        variant="success"
                        size="md"
                        icon={CheckCircle2}
                        loading={isSubmitting}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto"
                      >
                        {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
};

export default CustomerOnboarding;
