import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { ActiveRoute } from '../types/curriculum';

interface LayoutProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  maintenanceBanner?: string;
  studentName?: string;
  children: React.ReactNode;
}

const PRIMARY_NAV: { route: ActiveRoute; label: string }[] = [
  { route: 'courses', label: 'Dersler' },
  { route: 'curriculum', label: 'Müfredat' },
  { route: 'tests', label: 'Test Merkezi' },
  { route: 'tutor', label: 'AI Öğretmen' },
  { route: 'reports', label: 'Raporlar' },
];

export function Layout({
  activeRoute,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  maintenanceBanner,
  studentName,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: ActiveRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0F172A] dark:bg-[#0B1220] dark:text-[#E2E8F0] transition-colors duration-200">
      {/* Strictly 3-zone single-row Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark (no attached badges/subtitles) */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-lg font-bold tracking-tight text-[#0B4F8A] dark:text-sky-300 hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            ATB AKADEMİ 9
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Ana gezinme"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {PRIMARY_NAV.map((item) => {
              const isActive =
                activeRoute === item.route ||
                (item.route === 'courses' && (activeRoute === 'subject' || activeRoute === 'topic'));
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#0B4F8A] dark:text-sky-300 font-semibold'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#0B4F8A] dark:bg-sky-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (desktop) + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B4F8A] hover:bg-[#083B68] dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {studentName && studentName !== 'Misafir Öğrenci' ? 'Öğrenci Paneli' : 'Öğrenci Paneli'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobil gezinme"
          className="lg:hidden bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-1"
        >
          {[
            { route: 'home' as ActiveRoute, label: 'Ana Sayfa' },
            ...PRIMARY_NAV,
            { route: 'dashboard' as ActiveRoute, label: 'Öğrenci Paneli & Gelişim' },
            { route: 'cloudflare' as ActiveRoute, label: 'Mimari & Cloudflare' },
            { route: 'admin' as ActiveRoute, label: 'Yönetici Girişi' },
          ].map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeRoute === item.route
                  ? 'bg-[#0B4F8A]/10 text-[#0B4F8A] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}

      {maintenanceBanner && maintenanceBanner.trim().length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 px-4 py-2 text-center text-xs font-medium text-amber-900 dark:text-amber-200">
          {maintenanceBanner}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {children}
      </main>

      {/* Quiet Editorial Footer on every page with required MADE BY ATB signature */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-display font-bold text-slate-900 dark:text-white">
              <span>ATB AKADEMİ 9</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono text-xs tracking-wider text-[#0B4F8A] dark:text-sky-300">
                MADE BY ATB
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Türkiye Yüzyılı Maarif Modeli (2026–2027) 9. sınıf müfredatına uyumlu dijital eğitim platformu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => handleNav('curriculum')}
              className="hover:text-[#0B4F8A] dark:hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              Müfredat Tablosu
            </button>
            <button
              type="button"
              onClick={() => handleNav('reports')}
              className="hover:text-[#0B4F8A] dark:hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              PDF Raporlar
            </button>
            <button
              type="button"
              onClick={() => handleNav('cloudflare')}
              className="hover:text-[#0B4F8A] dark:hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              Cloudflare & Mimari
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="hover:text-[#0B4F8A] dark:hover:text-sky-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              Yönetici Girişi
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Açık temaya geç' : 'Koyu temaya geç'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{darkMode ? 'Açık Tema' : 'Koyu Tema'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
