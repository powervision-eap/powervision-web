'use client';

import { useEffect, useState } from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Left side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary-400/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-emerald-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-primary-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        {/* Organic pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="leaf-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M10 0 Q15 5 10 10 Q5 5 10 0" fill="currentColor" className="text-ivory" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#leaf-pattern)" />
          </svg>
        </div>

        {/* Content */}
        <div className={`relative z-10 flex flex-col justify-between p-12 xl:p-16 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Top quote */}
          <div className="max-w-lg">
            <blockquote className="text-2xl xl:text-3xl font-light text-ivory/90 leading-relaxed">
              &ldquo;Empowering organizations to support their people through every challenge.&rdquo;
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <div className="w-12 h-px bg-ivory/40" />
              <span className="text-ivory/60 text-sm tracking-wider uppercase">PowerVision EAP</span>
            </div>
          </div>

          {/* Bottom stats */}
          <div className="grid grid-cols-3 gap-8 mt-auto">
            {[
              { value: '50K+', label: 'Employees Supported' },
              { value: '200+', label: 'Partner Organizations' },
              { value: '24/7', label: 'Crisis Support' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className={`transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                style={{ transitionDelay: `${300 + i * 150}ms` }}
              >
                <div className="text-3xl xl:text-4xl font-bold text-ivory">{stat.value}</div>
                <div className="text-sm text-ivory/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative leaves */}
        <svg className="absolute bottom-0 right-0 w-96 h-96 text-ivory/5" viewBox="0 0 200 200">
          <path d="M100 20 Q150 60 140 120 Q120 180 100 180 Q80 180 60 120 Q50 60 100 20" fill="currentColor" />
          <path d="M160 80 Q180 100 170 140 Q150 170 140 170 Q130 170 120 140 Q110 100 160 80" fill="currentColor" transform="translate(20, 20)" />
        </svg>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 bg-gradient-to-b from-stone-50 to-stone-100">
        <div className={`w-full max-w-md transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: '200ms' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
