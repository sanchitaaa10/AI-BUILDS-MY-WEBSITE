import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Website, WebsiteSection } from '../types';
import { WebsiteRenderer } from '../components/WebsiteRenderer';
import {
  Monitor,
  Tablet,
  Smartphone,
  Sparkles,
  Save,
  Globe,
  RotateCcw,
  Eye,
  CheckCircle2,
  Trash2,
  MoveUp,
  MoveDown,
  Layers,
  Palette,
  ExternalLink,
  HelpCircle
} from 'lucide-react';

export const WebsiteEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [website, setWebsite] = useState<Website | null>(null);
  const [sections, setSections] = useState<WebsiteSection[]>([]);
  const [selectedSection, setSelectedSection] = useState<WebsiteSection | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [regenDirective, setRegenDirective] = useState('make it more professional');
  const [regenPreview, setRegenPreview] = useState<WebsiteSection | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    fetchWebsite();
  }, [id]);

  const fetchWebsite = async () => {
    try {
      const res = await api.get(`/websites/${id}`);
      setWebsite(res.data);
      setSections(res.data.sections || []);
      if (res.data.sections?.length > 0) {
        setSelectedSection(res.data.sections[0]);
      }
    } catch (err) {
      console.error('Error fetching website data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSection = async () => {
    if (!selectedSection) return;
    setIsSaving(true);
    try {
      await api.put(`/sections/${selectedSection.id}`, selectedSection);
      setStatusMessage('Section changes saved successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
      fetchWebsite();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!selectedSection) return;
    setIsRegenerating(true);
    setRegenPreview(null);
    try {
      const res = await api.post(`/sections/${selectedSection.id}/regenerate`, {
        directive: regenDirective
      });
      setRegenPreview(res.data.preview);
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleAcceptRegen = async () => {
    if (!regenPreview) return;
    setIsSaving(true);
    try {
      await api.put(`/sections/${regenPreview.id}`, regenPreview);
      setSelectedSection(regenPreview);
      setRegenPreview(null);
      setStatusMessage('AI refinement accepted and saved.');
      setTimeout(() => setStatusMessage(''), 3000);
      fetchWebsite();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!website) return;
    setIsSaving(true);
    try {
      const endpoint = website.status === 'published' ? `/websites/${website.id}/unpublish` : `/websites/${website.id}/publish`;
      const res = await api.post(endpoint);
      setWebsite(res.data.website);
      setStatusMessage(res.data.message);
      setTimeout(() => setStatusMessage(''), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleThemeChange = async (newThemeSlug: string) => {
    if (!website) return;
    try {
      await api.put(`/websites/${website.id}`, { theme_slug: newThemeSlug });
      fetchWebsite();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !website) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        <span>Loading Website Studio...</span>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Studio Bar */}
      <div className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-20">
        <div className="flex items-center space-x-3">
          <Link to="/dashboard" className="text-xs font-semibold text-slate-500 hover:text-slate-800">
            &larr; Dashboard
          </Link>
          <span className="text-slate-300">|</span>
          <span className="font-bold text-slate-900 text-sm">{website.title}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${
            website.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {website.status}
          </span>
        </div>

        {/* Viewport switchers */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl space-x-1">
          <button
            onClick={() => setPreviewDevice('desktop')}
            className={`p-1.5 rounded-lg ${previewDevice === 'desktop' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-400'}`}
          >
            <Monitor className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPreviewDevice('tablet')}
            className={`p-1.5 rounded-lg ${previewDevice === 'tablet' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-400'}`}
          >
            <Tablet className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPreviewDevice('mobile')}
            className={`p-1.5 rounded-lg ${previewDevice === 'mobile' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-400'}`}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3">
          {statusMessage && (
            <span className="text-xs text-emerald-600 font-medium animate-pulse">{statusMessage}</span>
          )}

          <button
            onClick={handlePublish}
            disabled={isSaving}
            className={`px-4 py-1.5 rounded-xl font-medium text-xs flex items-center space-x-1.5 transition ${
              website.status === 'published'
                ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{website.status === 'published' ? 'Unpublish' : 'Publish to Web'}</span>
          </button>

          {website.status === 'published' && (
            <a
              href={`/sites/${website.slug}`}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-50"
              title="Open Public Site"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>

      {/* Main Studio Work Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Sections List & Themes */}
        <div className="w-72 bg-white border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Website Sections</span>
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                onClick={() => {
                  setSelectedSection(sec);
                  setRegenPreview(null);
                }}
                className={`p-3 rounded-xl cursor-pointer text-xs transition border flex items-center justify-between ${
                  selectedSection?.id === sec.id
                    ? 'bg-teal-50/80 border-teal-200 text-teal-900 font-semibold'
                    : 'bg-slate-50/60 border-slate-100 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div>
                  <span className="text-slate-400 mr-2">{idx + 1}.</span>
                  <span className="capitalize">{sec.section_type}</span>
                </div>
                <span className="text-[10px] text-slate-400 uppercase">{sec.heading?.slice(0, 15)}...</span>
              </div>
            ))}
          </div>

          {/* Theme Palette Switcher */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5 mb-2">
              <Palette className="w-3.5 h-3.5" />
              <span>Theme Preset</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { slug: 'modern-business', name: 'Modern' },
                { slug: 'minimal-elegant', name: 'Minimal' },
                { slug: 'creative-professional', name: 'Creative' }
              ].map(t => (
                <button
                  key={t.slug}
                  onClick={() => handleThemeChange(t.slug)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border text-center transition ${
                    website.theme_slug === t.slug
                      ? 'bg-white border-teal-500 text-teal-700 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-white'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center Canvas: Live Website Preview */}
        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-slate-100/80">
          <div className="w-full h-fit transition-all duration-300">
            <WebsiteRenderer
              sections={sections}
              business={website.business}
              theme={website.theme}
              previewMode={previewDevice}
            />
          </div>
        </div>

        {/* Right Sidebar: Section Editor & AI Controls */}
        {selectedSection && (
          <div className="w-80 bg-white border-l border-slate-200 flex flex-col overflow-y-auto">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Edit Section: <span className="text-slate-900">{selectedSection.section_type}</span>
              </span>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={selectedSection.heading}
                  onChange={e => setSelectedSection({ ...selectedSection, heading: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subheading</label>
                <input
                  type="text"
                  value={selectedSection.subheading || ''}
                  onChange={e => setSelectedSection({ ...selectedSection, subheading: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Content Body</label>
                <textarea
                  rows={4}
                  value={selectedSection.content || ''}
                  onChange={e => setSelectedSection({ ...selectedSection, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              {selectedSection.cta && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Button CTA Text</label>
                  <input
                    type="text"
                    value={selectedSection.cta.label || ''}
                    onChange={e => setSelectedSection({
                      ...selectedSection,
                      cta: { ...selectedSection.cta!, label: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              )}

              <button
                onClick={handleUpdateSection}
                disabled={isSaving}
                className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-xl shadow-xs transition"
              >
                {isSaving ? 'Saving...' : 'Apply Manual Edits'}
              </button>

              {/* AI Section Regeneration Studio */}
              <div className="pt-6 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 flex items-center space-x-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>AI Section Refiner</span>
                </span>
                <p className="text-[11px] text-slate-500 mb-3">
                  Ground-truth preserved: AI refines tone and style without inventing new claims.
                </p>

                <select
                  value={regenDirective}
                  onChange={e => setRegenDirective(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white mb-3"
                >
                  <option value="make it more professional">Make it more professional</option>
                  <option value="make it shorter and punchy">Make it shorter & concise</option>
                  <option value="make it more engaging">Make it more engaging</option>
                  <option value="improve SEO with local keywords">Improve SEO & local terms</option>
                  <option value="rewrite in simple accessible language">Rewrite in simple language</option>
                </select>

                <button
                  onClick={handleRegenerate}
                  disabled={isRegenerating}
                  className="w-full py-2 px-3 bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 font-semibold text-xs rounded-xl transition flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isRegenerating ? 'Refining with AI...' : 'Regenerate Section'}</span>
                </button>

                {/* Regeneration Preview Comparison */}
                {regenPreview && (
                  <div className="mt-4 p-3 bg-teal-50/70 border border-teal-200 rounded-xl space-y-2">
                    <p className="text-[11px] font-bold text-teal-900">AI Preview:</p>
                    <p className="text-xs font-semibold text-slate-800">{regenPreview.heading}</p>
                    <p className="text-[11px] text-slate-600">{regenPreview.content}</p>

                    <div className="flex items-center space-x-2 pt-2">
                      <button
                        onClick={handleAcceptRegen}
                        className="flex-1 py-1 px-2 bg-teal-600 text-white rounded-lg text-xs font-medium hover:bg-teal-700 transition"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => setRegenPreview(null)}
                        className="py-1 px-2 bg-white text-slate-600 border border-slate-200 rounded-lg text-xs font-medium hover:bg-slate-50 transition"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
