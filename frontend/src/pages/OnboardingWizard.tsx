import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Building2, Globe, Upload, CheckCircle2, ArrowRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export const OnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [businessData, setBusinessData] = useState({
    name: '',
    category: 'Restaurants',
    city: 'Mumbai',
    address: '',
    description: '',
    phone: '',
    email: '',
    website_url: '',
    google_business_url: '',
    instagram: '',
    facebook: '',
    linkedin: ''
  });

  const [files, setFiles] = useState<File[]>([]);
  const [createdBusinessId, setCreatedBusinessId] = useState<number | null>(null);

  // Categories
  const categories = [
    'Restaurants',
    'Cafes',
    'Salons & Spa',
    'Clinics & Healthcare',
    'Retail & Boutique',
    'Consultants & Advisory',
    'Agencies & Studios',
    'Local Services',
    'Educational & Training'
  ];

  const handleNext = async () => {
    setError('');

    if (step === 1) {
      if (!businessData.name || !businessData.category || !businessData.city) {
        setError('Business Name, Category, and City are required.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      // Create business and upload files
      setLoading(true);
      try {
        const social_links = [
          { platform: 'instagram', url: businessData.instagram },
          { platform: 'facebook', url: businessData.facebook },
          { platform: 'linkedin', url: businessData.linkedin }
        ].filter(l => l.url.trim() !== '');

        const res = await api.post('/businesses', {
          ...businessData,
          social_links
        });

        const bizId = res.data.id;
        setCreatedBusinessId(bizId);

        // Upload files if any
        if (files.length > 0) {
          const formData = new FormData();
          files.forEach(f => formData.append('files', f));
          formData.append('document_type', 'general');

          await api.post(`/businesses/${bizId}/documents`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }

        setStep(5);
        startAiPipeline(bizId);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to initialize business onboarding.');
        setLoading(false);
      }
    }
  };

  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [pipelineComplete, setPipelineComplete] = useState(false);
  const [generatedWebsiteId, setGeneratedWebsiteId] = useState<number | null>(null);

  const startAiPipeline = async (bizId: number) => {
    setLoading(true);
    setPipelineLogs(prev => [...prev, 'Reading business parameters and initial facts...']);

    try {
      // Step A: Web Research
      await new Promise(r => setTimeout(r, 600));
      setPipelineLogs(prev => [...prev, 'Auditing online listings and verified directory sources...']);
      await api.post(`/businesses/${bizId}/research`);

      // Step B: Document Extraction Status Check
      await new Promise(r => setTimeout(r, 600));
      setPipelineLogs(prev => [...prev, 'Scanning documents and extracting price/service entities (Injection Redaction active)...']);

      // Step C: Identity Corroboration & Conflict Detection
      await new Promise(r => setTimeout(r, 600));
      setPipelineLogs(prev => [...prev, 'Validating physical location and checking for conflicting claims...']);

      // Step D: AI Website Generation
      await new Promise(r => setTimeout(r, 800));
      setPipelineLogs(prev => [...prev, 'Invoking Gemini AI engine with grounded factual evidence...']);
      const genRes = await api.post(`/businesses/${bizId}/generate`);

      setPipelineLogs(prev => [...prev, 'Website structure and validated sections successfully compiled!']);
      setGeneratedWebsiteId(genRes.data.website.id);
      setPipelineComplete(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Pipeline encountered an unexpected error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Step Indicator */}
      <div className="mb-10">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          <span className={step >= 1 ? 'text-teal-600 font-bold' : ''}>1. Business Info</span>
          <span className={step >= 2 ? 'text-teal-600 font-bold' : ''}>2. Online Presence</span>
          <span className={step >= 3 ? 'text-teal-600 font-bold' : ''}>3. Upload Files</span>
          <span className={step >= 4 ? 'text-teal-600 font-bold' : ''}>4. Review</span>
          <span className={step >= 5 ? 'text-teal-600 font-bold' : ''}>5. AI Generation</span>
        </div>
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-teal-600 h-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-center space-x-3 text-rose-700 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 1: Business Profile</h2>
              <p className="text-sm text-slate-500 mt-1">Provide core business credentials to anchor verified search.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Subko Coffee Roasters"
                  value={businessData.name}
                  onChange={e => setBusinessData({ ...businessData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Category *</label>
                <select
                  value={businessData.category}
                  onChange={e => setBusinessData({ ...businessData, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">City & Region *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mumbai, Maharashtra"
                  value={businessData.city}
                  onChange={e => setBusinessData({ ...businessData, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Direct Phone</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98200 12345"
                  value={businessData.phone}
                  onChange={e => setBusinessData({ ...businessData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Physical Street Address</label>
              <input
                type="text"
                placeholder="e.g. Mary Lodge, 21A, Chapel Rd, Ranwar, Bandra West"
                value={businessData.address}
                onChange={e => setBusinessData({ ...businessData, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Description / Specialty</label>
              <textarea
                rows={3}
                placeholder="Describe your craft, specialties, founding mission, and offerings..."
                value={businessData.description}
                onChange={e => setBusinessData({ ...businessData, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
          </div>
        )}

        {/* STEP 2: Online Presence */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 2: Online Presence</h2>
              <p className="text-sm text-slate-500 mt-1">Provide any existing profiles or web pages for cross-referencing.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Existing Website URL</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={businessData.website_url}
                  onChange={e => setBusinessData({ ...businessData, website_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Google Business Profile URL</label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={businessData.google_business_url}
                  onChange={e => setBusinessData({ ...businessData, google_business_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Instagram</label>
                  <input
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={businessData.instagram}
                    onChange={e => setBusinessData({ ...businessData, instagram: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Facebook</label>
                  <input
                    type="url"
                    placeholder="https://facebook.com/..."
                    value={businessData.facebook}
                    onChange={e => setBusinessData({ ...businessData, facebook: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">LinkedIn</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/..."
                    value={businessData.linkedin}
                    onChange={e => setBusinessData({ ...businessData, linkedin: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Upload Files */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 3: Upload Business Documents</h2>
              <p className="text-sm text-slate-500 mt-1">
                Upload menus, price sheets, brochures, or photos. We extract genuine facts and citations.
              </p>
            </div>

            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center bg-slate-50 hover:bg-slate-100/50 transition">
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">Drag and drop documents or click to browse</p>
              <p className="text-xs text-slate-400 mt-1">Supports PDF, JPG, PNG, WEBP, DOCX, TXT (up to 15MB each)</p>

              <input
                type="file"
                multiple
                onChange={e => {
                  if (e.target.files) {
                    setFiles(Array.from(e.target.files));
                  }
                }}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="mt-4 inline-flex items-center px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer transition"
              >
                Select Files
              </label>

              {files.length > 0 && (
                <div className="mt-6 text-left border-t border-slate-200 pt-4">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Selected Files ({files.length}):</p>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {files.map((f, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        <span>{f.name} ({(f.size / 1024).toFixed(1)} KB)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: Review */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 4: Review Information</h2>
              <p className="text-sm text-slate-500 mt-1">Confirm entered parameters before AI research begins.</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 text-sm space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <span className="text-slate-400 font-medium">Business:</span>
                <span className="text-slate-900 font-semibold">{businessData.name}</span>

                <span className="text-slate-400 font-medium">Category:</span>
                <span className="text-slate-900">{businessData.category}</span>

                <span className="text-slate-400 font-medium">City:</span>
                <span className="text-slate-900">{businessData.city}</span>

                <span className="text-slate-400 font-medium">Phone:</span>
                <span className="text-slate-900">{businessData.phone || 'Not provided'}</span>

                <span className="text-slate-400 font-medium">Address:</span>
                <span className="text-slate-900">{businessData.address || 'Not provided'}</span>

                <span className="text-slate-400 font-medium">Attached Files:</span>
                <span className="text-slate-900">{files.length} document(s)</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: Real-time AI Progress */}
        {step === 5 && (
          <div className="space-y-6">
            <div className="text-center py-4">
              <h2 className="text-2xl font-bold text-slate-900">AI Fact Verification & Website Generation</h2>
              <p className="text-sm text-slate-500 mt-1">Executing ground-truth extraction and synthesis...</p>
            </div>

            <div className="bg-slate-900 text-slate-100 rounded-xl p-6 font-mono text-xs space-y-2 max-h-72 overflow-y-auto">
              {pipelineLogs.map((log, idx) => (
                <div key={idx} className="flex items-start space-x-2">
                  <span className="text-teal-400 font-bold">&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
              {loading && (
                <div className="flex items-center space-x-2 text-slate-400 pt-2 animate-pulse">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing pipeline stage...</span>
                </div>
              )}
            </div>

            {pipelineComplete && generatedWebsiteId && (
              <div className="text-center pt-4">
                <button
                  onClick={() => navigate(`/editor/${generatedWebsiteId}`)}
                  className="inline-flex items-center space-x-2 px-8 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-md transition"
                >
                  <span>Open Website Editor</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 5 && (
          <div className="flex items-center justify-between pt-8 border-t border-slate-100 mt-8">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : <div />}

            <button
              type="button"
              disabled={loading}
              onClick={handleNext}
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl shadow-sm transition disabled:opacity-50"
            >
              <span>{step === 4 ? 'Start AI Generation' : 'Next Step'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
