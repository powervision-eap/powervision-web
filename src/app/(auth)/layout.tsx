'use client';

import { useEffect, useState } from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="flex min-h-screen">
      {/* Left side - Decorative */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 lg:flex lg:w-1/2 xl:w-3/5">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0">
          <div className="absolute -left-20 top-1/4 h-96 w-96 animate-pulse rounded-full bg-primary-400/30 blur-3xl" />
          <div
            className="absolute bottom-1/4 right-0 h-80 w-80 animate-pulse rounded-full bg-emerald-300/20 blur-3xl"
            style={{ animationDelay: '1s' }}
          />
          <div
            className="absolute left-1/3 top-1/2 h-64 w-64 animate-pulse rounded-full bg-primary-300/20 blur-3xl"
            style={{ animationDelay: '2s' }}
          />
        </div>

        {/* Organic pattern overlay */}
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern
                id="leaf-pattern"
                x="0"
                y="0"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path d="M10 0 Q15 5 10 10 Q5 5 10 0" fill="currentColor" className="text-ivory" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#leaf-pattern)" />
          </svg>
        </div>

        {/* Content */}
        <div
          className={`relative z-10 flex flex-col justify-between p-12 transition-all duration-1000 xl:p-16 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
        >
          {/* Top quote */}
          <div className="max-w-lg">
            <blockquote className="text-2xl font-light leading-relaxed text-ivory/90 xl:text-3xl">
              &ldquo;Empowering organizations to support their people through every
              challenge.&rdquo;
            </blockquote>
            <div className="mt-6 flex items-center gap-3">
              <div className="h-px w-12 bg-ivory/40" />
              <span className="text-sm uppercase tracking-wider text-ivory/60">
                PowerVision EAP
              </span>
            </div>
          </div>

          {/* Bottom stats */}
          <div className="mt-auto grid grid-cols-3 gap-8">
            {[
              { value: '50K+', label: 'Employees Supported' },
              { value: '200+', label: 'Partner Organizations' },
              { value: '24/7', label: 'Crisis Support' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className={`transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
                style={{ transitionDelay: `${300 + i * 150}ms` }}
              >
                <div className="text-3xl font-bold text-ivory xl:text-4xl">{stat.value}</div>
                <div className="mt-1 text-sm text-ivory/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative leaves */}
        <svg className="absolute bottom-0 right-0 h-96 w-96 text-ivory/5" viewBox="0 0 200 200">
          <path
            d="M100 20 Q150 60 140 120 Q120 180 100 180 Q80 180 60 120 Q50 60 100 20"
            fill="currentColor"
          />
          <path
            d="M160 80 Q180 100 170 140 Q150 170 140 170 Q130 170 120 140 Q110 100 160 80"
            fill="currentColor"
            transform="translate(20, 20)"
          />
        </svg>
      </div>

      {/* Right side - Form */}
      <div className="flex flex-1 items-center justify-center bg-gradient-to-b from-stone-50 to-stone-100 p-6 sm:p-8 lg:p-12">
        <div
          className={`w-full max-w-md transition-all duration-700 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
          style={{ transitionDelay: '200ms' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
