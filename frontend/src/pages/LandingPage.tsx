import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Search, FileText, ArrowRight, CheckCircle2, Globe, Cpu } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-28 lg:pb-36">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/60 mb-8">
            <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-pulse"></span>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              Zero Hallucinations Guarantee
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            AI Builds Your Website with <span className="text-teal-600">100% Verified</span> Business Facts.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Upload your documents, menus, social links, or Google Profile. Our verified research pipeline extracts genuine data, resolves conflicts, and generates production-ready websites.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-base shadow-lg shadow-teal-600/25 transition transform active:scale-95"
            >
              <span>Build My Website Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base border border-slate-200 shadow-sm transition"
            >
              View Live Demo
            </Link>
          </div>

          {/* Social Proof Badges */}
          <div className="mt-14 pt-10 border-t border-slate-200/80 max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 text-left">
            <div>
              <p className="text-2xl font-bold text-slate-900">100%</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Fact Verified</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">&lt; 3 mins</p>
              <p className="text-xs text-slate-500 font-medium mt-1">End-to-End Build</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">3 Themes</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Designer Crafted</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">Instant</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Public Publishing</p>
            </div>
          </div>
        </div>
      </section>

      {/* Golden Rule Feature Box */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-teal-600 uppercase mb-3">Engineered for Accuracy</h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              The Golden Rule: Never Invent Business Facts
            </p>
            <p className="mt-4 text-slate-600">
              Unlike generic AI web builders that hallucinate fake phone numbers, non-existent awards, or fictitious prices, our architecture strictly grounds every section in verified sources.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 relative group hover:border-teal-200 transition">
              <div className="w-12 h-12 rounded-xl bg-teal-100/80 flex items-center justify-center text-teal-700 mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Multi-Document Intelligence</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Upload PDFs, menus, brochures, or price sheets. Extracted entities are linked directly to evidence, safely scanned against prompt injection.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 relative group hover:border-teal-200 transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-100/80 flex items-center justify-center text-emerald-700 mb-6">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Web & Identity Verification</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Corroborates business name, city, address, and official profiles. Identifies discrepancies and prompts you before publishing.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 relative group hover:border-teal-200 transition">
              <div className="w-12 h-12 rounded-xl bg-purple-100/80 flex items-center justify-center text-purple-700 mb-6">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Section-by-Section AI Editor</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Regenerate individual sections (e.g. 'More Professional', 'Shorter', 'Improve SEO') with full preview and version history.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
