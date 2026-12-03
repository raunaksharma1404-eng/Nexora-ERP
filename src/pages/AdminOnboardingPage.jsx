import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Search,
  Building2,
  UserCheck,
  Layers,
  Eye,
  X,
  Info,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import OnboardingTimeline from '../components/onboarding/OnboardingTimeline';
import {
  ONBOARDING_STAGES,
  getAllOnboardingApplications,
  updateApplicationStatus,
  maskEmail,
} from '../services/onboardingService';

export const AdminOnboardingPage = () => {
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All'); // 'All' | 'Customer' | 'Demo'
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusFeedback, setStatusFeedback] = useState('');

  const loadApplications = () => {
    setApplications(getAllOnboardingApplications());
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const submittedCount = applications.filter((a) => !a.isDemo).length;
  const demoCount = applications.filter((a) => a.isDemo).length;
  const pendingCount = applications.filter((a) => a.status === 'Pending Review').length;
  const approvedCount = applications.filter((a) => a.status === 'Onboarding Approved').length;

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.businessInfo.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.referenceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.contactPerson.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.erpRequirements.erpSolution.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesSource =
      sourceFilter === 'All' ||
      (sourceFilter === 'Customer' && !app.isDemo) ||
      (sourceFilter === 'Demo' && app.isDemo);

    return matchesSearch && matchesStatus && matchesSource;
  });

  const handleStatusChange = (referenceId, newStatus) => {
    const updated = updateApplicationStatus(referenceId, newStatus);
    if (updated) {
      loadApplications();
      if (selectedApp && selectedApp.referenceId === referenceId) {
        setSelectedApp(updated);
      }
      setStatusFeedback(`Updated ${referenceId} to "${newStatus}".`);
      setTimeout(() => setStatusFeedback(''), 3000);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Onboarding Approved':
        return 'success';
      case 'Pending Review':
        return 'warning';
      case 'Application Under Review':
      case 'Initial Consultation':
      case 'ERP Requirements Assessment':
        return 'primary';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-enterprise-500 mb-1">
            <span>Admin Operations</span>
            <span>/</span>
            <span className="text-brand-blue font-semibold">Customer Onboarding</span>
            <span>|</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-blue border border-blue-200">
              <Info className="w-3 h-3" />
              LOCAL STORAGE + DEMO SAMPLES
            </span>
          </div>
          <h1 className="text-2xl font-bold text-brand-navy">
            Customer Onboarding Applications
          </h1>
          <p className="text-xs text-enterprise-500">
            Review incoming customer onboarding requests, inspect ERP requirements, and manage onboarding stages.
          </p>
        </div>

        <Button variant="outline" size="sm" icon={RefreshCw} onClick={loadApplications}>
          Refresh List
        </Button>
      </div>

      {/* Distinction Notice */}
      <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-950">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-brand-blue shrink-0" />
          <span>
            <strong>Data Separation:</strong> Live customer submissions entered via the onboarding form are tagged <strong className="text-emerald-700">Customer Submission</strong> (saved in browser <code className="font-mono bg-white px-1 rounded">localStorage</code>), while pre-loaded records are clearly marked <strong className="text-amber-700">Demo Sample</strong>.
          </span>
        </div>
      </div>

      {statusFeedback && (
        <div className="p-3 rounded-xl bg-brand-green-light border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-brand-green shrink-0" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="space-y-1 border-l-4 border-l-brand-blue">
          <span className="text-xs font-bold uppercase tracking-wider text-enterprise-500">
            Customer Submissions
          </span>
          <p className="text-2xl font-bold text-brand-navy">{submittedCount}</p>
          <p className="text-[11px] text-enterprise-500">Stored locally in this browser</p>
        </Card>

        <Card padding="sm" className="space-y-1 border-l-4 border-l-amber-500">
          <span className="text-xs font-bold uppercase tracking-wider text-enterprise-500">
            Pending Review
          </span>
          <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
          <p className="text-[11px] text-enterprise-500">Awaiting initial intake check</p>
        </Card>

        <Card padding="sm" className="space-y-1 border-l-4 border-l-brand-green">
          <span className="text-xs font-bold uppercase tracking-wider text-enterprise-500">
            Onboarding Approved
          </span>
          <p className="text-2xl font-bold text-brand-green">{approvedCount}</p>
          <p className="text-[11px] text-enterprise-500">Ready for implementation</p>
        </Card>

        <Card padding="sm" className="space-y-1 border-l-4 border-l-enterprise-500">
          <span className="text-xs font-bold uppercase tracking-wider text-enterprise-500">
            Demo Sample Records
          </span>
          <p className="text-2xl font-bold text-enterprise-700">{demoCount}</p>
          <p className="text-[11px] text-enterprise-500">Reference demonstration data</p>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card padding="sm">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-enterprise-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search company, contact, reference ID, ERP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-enterprise-200 focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-enterprise-500 font-medium">Source:</span>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-enterprise-200 bg-white text-enterprise-700 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              >
                <option value="All">All Applications</option>
                <option value="Customer">Customer Submissions Only</option>
                <option value="Demo">Demo Samples Only</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-enterprise-500 font-medium">Stage:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-enterprise-200 bg-white text-enterprise-700 focus:outline-none focus:ring-2 focus:ring-brand-blue"
              >
                <option value="All">All Stages</option>
                {ONBOARDING_STAGES.map((st) => (
                  <option key={st.id} value={st.label}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Applications Table */}
      <Card padding="none" className="overflow-hidden border border-enterprise-200 shadow-subtle">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-enterprise-50 text-enterprise-600 border-b border-enterprise-200">
                <th className="py-3 px-4 font-semibold">Reference ID & Source</th>
                <th className="py-3 px-4 font-semibold">Company</th>
                <th className="py-3 px-4 font-semibold">Contact Person</th>
                <th className="py-3 px-4 font-semibold">ERP Solution</th>
                <th className="py-3 px-4 font-semibold">Requested Services</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-enterprise-100">
              {filteredApps.map((app) => (
                <tr key={app.referenceId} className="hover:bg-enterprise-50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-mono font-bold text-brand-blue block">
                      {app.referenceId}
                    </span>
                    {app.isDemo ? (
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        Demo Sample
                      </span>
                    ) : (
                      <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Customer Submission
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <p className="font-bold text-brand-navy">{app.businessInfo.companyName}</p>
                    <p className="text-[11px] text-enterprise-500">
                      {app.businessInfo.industry} • {app.businessInfo.country}
                    </p>
                  </td>

                  <td className="py-3 px-4">
                    <p className="font-semibold text-brand-navy">{app.contactPerson.fullName}</p>
                    <p className="text-[11px] text-enterprise-500">
                      {app.contactPerson.designation} • {maskEmail(app.contactPerson.workEmail)}
                    </p>
                  </td>

                  <td className="py-3 px-4">
                    <Badge variant="erp" size="sm">
                      {app.erpRequirements.erpSolution}
                    </Badge>
                  </td>

                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {app.erpRequirements.servicesRequired.slice(0, 2).map((srv) => (
                        <span
                          key={srv}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-enterprise-100 text-enterprise-700 font-medium"
                        >
                          {srv}
                        </span>
                      ))}
                      {app.erpRequirements.servicesRequired.length > 2 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-enterprise-200 text-enterprise-700 font-semibold">
                          +{app.erpRequirements.servicesRequired.length - 2} more
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app.referenceId, e.target.value)}
                      aria-label={`Change status for ${app.businessInfo.companyName}`}
                      className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border border-enterprise-200 bg-white text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue"
                    >
                      {ONBOARDING_STAGES.map((st) => (
                        <option key={st.id} value={st.label}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3 px-4 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Eye}
                      onClick={() => setSelectedApp(app)}
                    >
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}

              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-enterprise-500">
                    No onboarding applications match your current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Individual Application Details Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/60 backdrop-blur-sm"
          onClick={() => setSelectedApp(null)}
        >
          <div
            className="bg-white rounded-card shadow-elevated w-full max-w-3xl max-h-[90vh] flex flex-col border border-enterprise-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-enterprise-50 border-b border-enterprise-200 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand-blue">
                    {selectedApp.referenceId}
                  </span>
                  <Badge variant={getStatusBadgeVariant(selectedApp.status)} size="sm" dot>
                    {selectedApp.status}
                  </Badge>
                  {selectedApp.isDemo ? (
                    <Badge variant="warning" size="sm">Demo Sample</Badge>
                  ) : (
                    <Badge variant="success" size="sm">Customer Submission</Badge>
                  )}
                </div>
                <h2 className="text-lg font-bold text-brand-navy">
                  {selectedApp.businessInfo.companyName}
                </h2>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="p-1.5 rounded-lg text-enterprise-400 hover:text-brand-navy hover:bg-enterprise-200"
                aria-label="Close application details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Status Update Control */}
              <div className="p-4 rounded-xl bg-brand-blue-light/60 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-brand-navy">Update Onboarding Stage</p>
                  <p className="text-[11px] text-enterprise-600">
                    Updating status reflects immediately in the customer's onboarding tracking dashboard.
                  </p>
                </div>
                <select
                  value={selectedApp.status}
                  onChange={(e) => handleStatusChange(selectedApp.referenceId, e.target.value)}
                  className="text-xs font-semibold px-3 py-2 rounded-lg border border-blue-300 bg-white text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  {ONBOARDING_STAGES.map((st) => (
                    <option key={st.id} value={st.label}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Company & Contact Info Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-2.5">
                  <h3 className="font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-brand-blue" />
                    <span>Company Information</span>
                  </h3>
                  <div className="space-y-1.5 text-enterprise-700">
                    <p><strong>Company:</strong> {selectedApp.businessInfo.companyName}</p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-enterprise-400" />
                      <span>{selectedApp.businessInfo.businessEmail}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-enterprise-400" />
                      <span>{selectedApp.businessInfo.contactNumber}</span>
                    </p>
                    <p><strong>Industry:</strong> {selectedApp.businessInfo.industry}</p>
                    <p><strong>Size:</strong> {selectedApp.businessInfo.companySize}</p>
                    <p className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-enterprise-400" />
                      <span>{selectedApp.businessInfo.companyWebsite || 'Not provided'}</span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-enterprise-400 shrink-0 mt-0.5" />
                      <span>{selectedApp.businessInfo.businessAddress}, {selectedApp.businessInfo.country}</span>
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-enterprise-50 border border-enterprise-200 space-y-2.5">
                  <h3 className="font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-brand-blue" />
                    <span>Contact Person</span>
                  </h3>
                  <div className="space-y-1.5 text-enterprise-700">
                    <p><strong>Full Name:</strong> {selectedApp.contactPerson.fullName}</p>
                    <p><strong>Designation:</strong> {selectedApp.contactPerson.designation}</p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-enterprise-400" />
                      <span>{selectedApp.contactPerson.workEmail}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-enterprise-400" />
                      <span>{selectedApp.contactPerson.phoneNumber}</span>
                    </p>
                    <p className="pt-2 border-t border-enterprise-200 text-[11px] text-enterprise-500">
                      Submitted on:{' '}
                      <strong>
                        {new Date(selectedApp.submittedAt).toLocaleString()}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* ERP Requirements */}
              <div className="p-4 rounded-xl bg-white border border-enterprise-200 space-y-3">
                <h3 className="font-bold text-brand-navy uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-brand-blue" />
                  <span>ERP Solution & Requirements</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-enterprise-500 block">Selected ERP Solution</span>
                    <span className="font-bold text-brand-blue text-sm">
                      {selectedApp.erpRequirements.erpSolution}
                    </span>
                  </div>
                  <div>
                    <span className="text-enterprise-500 block">Current ERP System</span>
                    <span className="font-semibold text-brand-navy">
                      {selectedApp.erpRequirements.currentErpSystem || 'None specified'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-enterprise-500 block mb-1.5">Requested Services</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.erpRequirements.servicesRequired.map((srv) => (
                      <Badge key={srv} variant="primary" size="sm">
                        {srv}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-enterprise-500 block mb-1">Business Requirements</span>
                  <p className="p-3 rounded-lg bg-enterprise-50 border border-enterprise-200 text-brand-navy leading-relaxed">
                    {selectedApp.erpRequirements.businessRequirements}
                  </p>
                </div>
              </div>

              {/* Timeline Preview */}
              <div className="pt-2">
                <OnboardingTimeline status={selectedApp.status} />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-enterprise-50 border-t border-enterprise-200 flex items-center justify-end">
              <Button variant="primary" size="sm" onClick={() => setSelectedApp(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOnboardingPage;
