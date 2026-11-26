import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Business, Website } from '../types';
import { Plus, Globe, Building2, ExternalLink, Edit3, ArrowUpRight, Sparkles, CheckCircle, Clock } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bizRes, webRes] = await Promise.all([
          api.get('/businesses'),
          api.get('/websites')
        ]);
        setBusinesses(bizRes.data);
        setWebsites(webRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const publishedCount = websites.filter(w => w.status === 'published').length;
  const draftCount = websites.filter(w => w.status === 'draft').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-slate-200/80 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Business Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Manage verified profiles, AI pipelines, and live websites</p>
        </div>

        <Link
          to="/onboarding"
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Website</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
        <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Businesses</span>
            <Building2 className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">{businesses.length}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Websites Generated</span>
            <Sparkles className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">{websites.length}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Published Live</span>
            <CheckCircle className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">{publishedCount}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Drafts / In Review</span>
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">{draftCount}</p>
        </div>
      </div>

      {/* Recent Websites Section */}
      <div className="mt-12">
        <h2 className="text-lg font-bold text-slate-900 mb-6">Generated Websites</h2>

        {websites.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
            <Globe className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-700">No websites generated yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Start by onboarding your business. Our AI pipeline will extract facts and build your site.
            </p>
            <Link
              to="/onboarding"
              className="mt-5 inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 font-medium text-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Start Onboarding Wizard</span>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {websites.map(site => (
              <div key={site.id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                    site.status === 'published' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}>
                    {site.status}
                  </span>
                  <span className="text-xs text-slate-400">Theme: {site.theme_slug}</span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-1">{site.title}</h3>
                <p className="text-xs text-slate-500 mb-6">slug: /sites/{site.slug}</p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <Link
                    to={`/editor/${site.id}`}
                    className="inline-flex items-center space-x-1.5 text-sm font-semibold text-teal-600 hover:text-teal-700"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Open Editor</span>
                  </Link>

                  {site.status === 'published' && (
                    <a
                      href={`/sites/${site.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1 text-xs text-slate-500 hover:text-slate-800"
                    >
                      <span>Public Link</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
