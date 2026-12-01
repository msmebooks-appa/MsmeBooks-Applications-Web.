import React, { useState } from 'react';
import { PartnerFormSubmission } from '../types/marketplace';
import { X, CheckCircle2, ShieldCheck, ArrowRight, Code, Send } from 'lucide-react';
import { CATEGORIES } from '../data/marketplaceData';

interface PartnerApplicationModalProps {
  onClose: () => void;
  onSubmitSuccess: (data: PartnerFormSubmission) => void;
}

export const PartnerApplicationModal: React.FC<PartnerApplicationModalProps> = ({
  onClose,
  onSubmitSuccess,
}) => {
  const [formData, setFormData] = useState<PartnerFormSubmission>({
    organizationName: '',
    contactPerson: '',
    businessEmail: '',
    website: '',
    productName: '',
    category: 'Accounting and Finance',
    integrationType: 'Native REST API',
    targetMarkets: 'Nigeria, Ghana, Kenya',
    documentationUrl: '',
    securityInfo: '',
    commercialModel: 'Revenue Share (75% Partner / 25% MsmeBooks)',
    notes: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.organizationName || !formData.contactPerson || !formData.businessEmail || !formData.productName) {
      setErrorMsg('Please complete all required fields (*)');
      return;
    }
    const generatedId = `MSME-PARTNER-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmissionId(generatedId);
    setSubmitted(true);
    onSubmitSuccess(formData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-150">
      <div
        className="bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1B36] flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A58CA] dark:text-[#84CC16]">
              <Code className="w-3.5 h-3.5" />
              <span>PARTNER & DEVELOPER ENROLLMENT</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
              Submit an App or Become a Partner
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitted ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-[#84CC16]" />
              </div>

              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Application Received</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Thank you for applying to the MsmeBooks Partner Ecosystem. Your submission reference ID is:
                </p>
                <div className="p-3 bg-slate-100 dark:bg-[#132345] rounded-xl font-mono text-sm font-bold text-slate-900 dark:text-white inline-block">
                  {submissionId}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 leading-relaxed">
                  Our integration review team will review your application and send sandbox API credentials to{' '}
                  <strong className="text-slate-800 dark:text-slate-200">{formData.businessEmail}</strong> within 2 business days.
                </p>
              </div>

              <div className="pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#0A58CA] text-white text-xs font-semibold rounded-xl hover:bg-[#07419A]"
                >
                  Return to Marketplace
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Organization Name *</label>
                  <input
                    type="text"
                    name="organizationName"
                    required
                    value={formData.organizationName}
                    onChange={handleChange}
                    placeholder="e.g. PayFlow Software Ltd"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Contact Person *</label>
                  <input
                    type="text"
                    name="contactPerson"
                    required
                    value={formData.contactPerson}
                    onChange={handleChange}
                    placeholder="e.g. Chinedu Okafor"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Business Email *</label>
                  <input
                    type="email"
                    name="businessEmail"
                    required
                    value={formData.businessEmail}
                    onChange={handleChange}
                    placeholder="partner@company.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Company Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://company.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-900 dark:text-white block mb-3">Product & Integration Profile</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Product or App Name *</label>
                    <input
                      type="text"
                      name="productName"
                      required
                      value={formData.productName}
                      onChange={handleChange}
                      placeholder="e.g. QuickLogistics Dispatcher"
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Marketplace Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.name} className="dark:bg-[#0B152B]">
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Integration Type</label>
                    <select
                      name="integrationType"
                      value={formData.integrationType}
                      onChange={handleChange}
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                    >
                      <option value="Native REST API" className="dark:bg-[#0B152B]">Native REST API</option>
                      <option value="Direct Webhook & Connector" className="dark:bg-[#0B152B]">Direct Webhook & Connector</option>
                      <option value="Embedded App / iframe" className="dark:bg-[#0B152B]">Embedded App / iframe</option>
                      <option value="Third-Party SaaS Connector" className="dark:bg-[#0B152B]">Third-Party SaaS Connector</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Commercial Model</label>
                    <select
                      name="commercialModel"
                      value={formData.commercialModel}
                      onChange={handleChange}
                      className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                    >
                      <option value="Free / Open Integration" className="dark:bg-[#0B152B]">Free / Open Integration</option>
                      <option value="Monthly SaaS Subscription" className="dark:bg-[#0B152B]">Monthly SaaS Subscription</option>
                      <option value="Usage / Transaction Fee" className="dark:bg-[#0B152B]">Usage / Transaction Fee</option>
                      <option value="Revenue Share (75% Partner / 25% MsmeBooks)" className="dark:bg-[#0B152B]">Revenue Share (75% Partner / 25% MsmeBooks)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Technical Documentation URL</label>
                <input
                  type="url"
                  name="documentationUrl"
                  value={formData.documentationUrl}
                  onChange={handleChange}
                  placeholder="https://docs.company.com/api"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Data & Security Handling Summary</label>
                <textarea
                  name="securityInfo"
                  rows={2}
                  value={formData.securityInfo}
                  onChange={handleChange}
                  placeholder="Describe how customer data is encrypted in transit and at rest, and scopes needed."
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white bg-white dark:bg-[#132345] focus:border-[#0A58CA] outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0A58CA] hover:bg-[#07419A] text-white font-semibold rounded-xl shadow-xs transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit for Review</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
