import React from 'react';
import { WebsiteSection, Business, WebsiteTheme } from '../types';
import { Phone, Mail, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';

interface WebsiteRendererProps {
  sections: WebsiteSection[];
  business?: Business;
  theme?: WebsiteTheme;
  previewMode?: 'desktop' | 'tablet' | 'mobile';
}

export const WebsiteRenderer: React.FC<WebsiteRendererProps> = ({
  sections,
  business,
  theme,
  previewMode = 'desktop'
}) => {
  const containerClasses = {
    desktop: 'w-full',
    tablet: 'max-w-2xl mx-auto border-x border-slate-200 shadow-lg',
    mobile: 'max-w-sm mx-auto border-x border-slate-200 shadow-xl'
  }[previewMode];

  const primaryColor = theme?.color_palette?.primary || '#0d9488';
  const isMinimal = theme?.slug === 'minimal-elegant';
  const isCreative = theme?.slug === 'creative-professional';

  return (
    <div className={`min-h-screen bg-white text-slate-800 transition-all duration-300 ${containerClasses}`}>
      {/* Brand Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className={`text-xl font-bold tracking-tight ${isMinimal ? 'font-serif' : ''}`}>
            {business?.name || 'Verified Business'}
          </span>
          <div className="hidden sm:flex items-center space-x-6 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-slate-900 transition">About</a>
            <a href="#services" className="hover:text-slate-900 transition">Services</a>
            <a href="#contact" className="hover:text-slate-900 transition">Contact</a>
          </div>
          {business?.phone && (
            <a
              href={`tel:${business.phone}`}
              style={{ backgroundColor: primaryColor }}
              className="text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm hover:opacity-95 transition"
            >
              Call Us
            </a>
          )}
        </div>
      </header>

      {/* Render Sections Dynamically */}
      <main>
        {sections.map(section => {
          if (!section.is_visible) return null;

          switch (section.section_type) {
            case 'hero':
              return (
                <section
                  key={section.id}
                  id="hero"
                  className={`py-20 lg:py-28 px-6 text-center ${
                    isCreative ? 'bg-gradient-to-b from-purple-50/50 to-white' : 'bg-slate-50/50'
                  }`}
                >
                  <div className="max-w-4xl mx-auto">
                    {section.subheading && (
                      <p
                        style={{ color: primaryColor }}
                        className="text-xs font-bold uppercase tracking-wider mb-4"
                      >
                        {section.subheading}
                      </p>
                    )}
                    <h1 className={`text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6 ${
                      isMinimal ? 'font-serif' : ''
                    }`}>
                      {section.heading}
                    </h1>
                    {section.content && (
                      <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
                        {section.content}
                      </p>
                    )}
                    {section.cta && (
                      <a
                        href={section.cta.url}
                        style={{ backgroundColor: primaryColor }}
                        className="inline-flex items-center space-x-2 text-white font-medium text-sm px-6 py-3 rounded-xl shadow-md hover:opacity-90 transition"
                      >
                        <span>{section.cta.label}</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </section>
              );

            case 'about':
              return (
                <section key={section.id} id="about" className="py-20 px-6 max-w-6xl mx-auto">
                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                      <h2 className={`text-3xl font-extrabold text-slate-900 mb-4 ${isMinimal ? 'font-serif' : ''}`}>
                        {section.heading}
                      </h2>
                      {section.subheading && (
                        <p className="text-teal-600 font-medium text-sm mb-4">{section.subheading}</p>
                      )}
                      <p className="text-slate-600 leading-relaxed mb-6">{section.content}</p>

                      {section.items && (
                        <div className="space-y-3">
                          {section.items.map((it: any, i: number) => (
                            <div key={i} className="flex items-start space-x-3">
                              <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold text-slate-900 text-sm">{it.title}: </span>
                                <span className="text-slate-600 text-sm">{it.description}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-100 bg-slate-100 h-72 md:h-96">
                      <img
                        src={section.media?.images?.[0] || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'}
                        alt="About Us"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </section>
              );

            case 'services':
              return (
                <section key={section.id} id="services" className="py-20 px-6 bg-slate-50/60 border-y border-slate-100">
                  <div className="max-w-6xl mx-auto">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                      <h2 className={`text-3xl font-extrabold text-slate-900 mb-3 ${isMinimal ? 'font-serif' : ''}`}>
                        {section.heading}
                      </h2>
                      <p className="text-slate-600 text-sm">{section.subheading}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {(section.items || []).map((srv: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition">
                          <h3 className="font-bold text-slate-900 text-lg mb-2">{srv.title}</h3>
                          <p className="text-slate-600 text-sm leading-relaxed">{srv.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );

            case 'contact':
              return (
                <section key={section.id} id="contact" className="py-20 px-6 max-w-6xl mx-auto">
                  <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className={`text-3xl font-extrabold text-slate-900 mb-3 ${isMinimal ? 'font-serif' : ''}`}>
                      {section.heading}
                    </h2>
                    <p className="text-slate-600 text-sm">{section.subheading}</p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl bg-white border border-slate-100 text-center shadow-sm">
                      <MapPin className="w-6 h-6 text-teal-600 mx-auto mb-3" />
                      <h4 className="font-bold text-slate-900 text-sm mb-1">Our Location</h4>
                      <p className="text-xs text-slate-600">{business?.address || business?.city || 'Available upon inquiry'}</p>
                    </div>

                    <div className="p-6 rounded-2xl bg-white border border-slate-100 text-center shadow-sm">
                      <Phone className="w-6 h-6 text-teal-600 mx-auto mb-3" />
                      <h4 className="font-bold text-slate-900 text-sm mb-1">Direct Phone</h4>
                      <p className="text-xs text-slate-600">{business?.phone || 'Available upon inquiry'}</p>
                    </div>

                    <div className="p-6 rounded-2xl bg-white border border-slate-100 text-center shadow-sm">
                      <Mail className="w-6 h-6 text-teal-600 mx-auto mb-3" />
                      <h4 className="font-bold text-slate-900 text-sm mb-1">Email</h4>
                      <p className="text-xs text-slate-600">{business?.email || 'Available upon inquiry'}</p>
                    </div>
                  </div>
                </section>
              );

            case 'footer':
              return (
                <footer key={section.id} className="py-12 px-6 bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
                  <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-white font-bold">{business?.name}</p>
                    <p>{section.subheading || `All rights reserved © ${new Date().getFullYear()}`}</p>
                    <p className="text-slate-500">Built with Verified AI Engine</p>
                  </div>
                </footer>
              );

            default:
              return (
                <section key={section.id} className="py-16 px-6 max-w-6xl mx-auto">
                  <h3 className="text-2xl font-bold mb-3">{section.heading}</h3>
                  <p className="text-slate-600 text-sm">{section.content}</p>
                </section>
              );
          }
        })}
      </main>
    </div>
  );
};
