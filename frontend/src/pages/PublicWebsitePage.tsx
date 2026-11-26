import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Website, WebsiteSection, Business, WebsiteTheme } from '../types';
import { WebsiteRenderer } from '../components/WebsiteRenderer';
import { Globe, ArrowLeft, ShieldCheck } from 'lucide-react';

export const PublicWebsitePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [website, setWebsite] = useState<Website | null>(null);
  const [sections, setSections] = useState<WebsiteSection[]>([]);
  const [business, setBusiness] = useState<Business | undefined>(undefined);
  const [theme, setTheme] = useState<WebsiteTheme | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPublicSite = async () => {
      try {
        const res = await api.get(`/public/sites/${slug}`);
        setWebsite(res.data.website);
        setSections(res.data.sections);
        setBusiness(res.data.business);
        setTheme(res.data.theme);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Website not found or not published.');
      } finally {
        setLoading(false);
      }
    };
    fetchPublicSite();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-500 text-sm">
        <span>Loading live published website...</span>
      </div>
    );
  }

  if (error || !website) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <Globe className="w-12 h-12 text-slate-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">404 - Website Not Found</h2>
        <p className="text-sm text-slate-600 max-w-md mb-6">
          {error || 'This website has not been published yet or the URL is incorrect.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-sm font-semibold text-teal-600 hover:text-teal-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Top Verification Ribbon */}
      <div className="bg-slate-900 text-slate-300 py-1.5 px-4 text-[11px] flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
          <span>Verified Business Profile • 100% Fact Checked</span>
        </div>
        <Link to="/" className="text-teal-400 hover:underline">
          Built with AI Builds My Website
        </Link>
      </div>

      <WebsiteRenderer
        sections={sections}
        business={business}
        theme={theme}
        previewMode="desktop"
      />
    </div>
  );
};
