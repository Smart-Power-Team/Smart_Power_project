import React, { useState } from 'react';
import { Sun, Moon, Sunset, Menu, X, Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId, ThemeMode } from '../types';

export const Navbar: React.FC = () => {
  const { theme, setTheme, lang, setLang, t, page, navigate, user, notifications } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageId; en: string; ar: string }[] = [
    { id: 'home', en: 'Home', ar: 'الرئيسية' },
    { id: 'dashboard', en: 'Dashboard', ar: 'لوحة التحكم' },
    { id: 'analysis', en: 'Analysis', ar: 'التحليل' },
    { id: 'simulation', en: 'Simulation', ar: 'المحاكاة' },
    { id: 'pricing', en: 'Pricing', ar: 'الأسعار' },
    { id: 'about', en: 'About', ar: 'عن المنصة' },
    { id: 'notifications', en: 'Alerts', ar: 'التنبيهات' },
    { id: 'profile', en: 'Profile', ar: 'الحساب' },
  ];

  const themes: { id: ThemeMode; en: string; ar: string; icon: React.ReactNode }[] = [
    { id: 'light', en: 'Day', ar: 'نهاري', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'dark', en: 'Night', ar: 'ليلي', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'sunset', en: 'Sunset', ar: 'غروب', icon: <Sunset className="w-3.5 h-3.5" /> },
  ];

  const handleNav = (id: PageId) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-md px-1"
          style={{ color: 'var(--text-primary)' }}
        >
          Smart<span style={{ color: 'var(--accent)' }}>Power</span>
        </button>

        {/* Zone 2: Clean Typography Navigation Links */}
        <nav className="hidden xl:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {t(item.en, item.ar)}
                {item.id === 'notifications' && notifications.length > 0 && (
                  <span
                    className="ms-1 text-[11px] font-mono-tabular"
                    style={{ color: 'var(--accent)' }}
                  >
                    ({notifications.length})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute bottom-0 inset-x-0 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Switcher + Language + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* 3-Theme Switcher (Day / Night / Sunset) */}
          <div
            role="group"
            aria-label={t('Theme selector', 'اختيار المظهر')}
            className="flex items-center p-1 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {themes.map((th) => {
              const active = theme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setTheme(th.id)}
                  title={t(th.en, th.ar)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {th.icon}
                  <span className="hidden sm:inline">{t(th.en, th.ar)}</span>
                </button>
              );
            })}
          </div>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            aria-label={t('Switch language to Arabic', 'تبديل اللغة إلى الإنجليزية')}
          >
            <Globe className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
          </button>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => handleNav(user ? 'profile' : 'home')}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            {user ? user.name.split(' ')[0] : t('Sign In', 'تسجيل الدخول')}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden p-2 rounded-lg border cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
            aria-label={t('Toggle navigation menu', 'فتح قائمة التنقل')}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="xl:hidden border-t px-4 py-4 space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className="text-start px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {t(item.en, item.ar)}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => handleNav('recover')}
            className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            {t('Recover Forgotten Email / Password', 'استعادة الإيميل أو كلمة المرور')}
          </button>
        </div>
      )}
    </header>
  );
};
