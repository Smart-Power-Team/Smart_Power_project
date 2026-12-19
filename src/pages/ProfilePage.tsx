import React, { useState, useEffect } from 'react';
import { Camera, Save, LogOut, Database, Copy, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured } from '../lib/supabase';

const SUPABASE_SCHEMA_PREVIEW = `-- Run in Supabase SQL Editor
create or replace function public.set_config(config_key text, new_value text, is_local boolean default true)
returns text language plpgsql security definer as $$
begin
  perform set_config(config_key, new_value, is_local);
  return new_value;
end;
$$;

create table if not exists public.user_preferences (
  user_id text primary key,
  theme text not null default 'dark' check (theme in ('light', 'dark', 'sunset', 'system')),
  lang text not null default 'en' check (lang in ('en', 'ar')),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  user_id text not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  direction text not null default 'ltr' check (direction in ('ltr', 'rtl')),
  created_at timestamptz not null default now()
);`;

export const ProfilePage: React.FC = () => {
  const { t, user, authLoading, navigate, updateProfile, logout, showToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [about, setAbout] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('/src/assets/images/avatar_engineer_default_1795737285757.jpg');
  const [saving, setSaving] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setCity(user.city || '');
      setAbout(user.about || '');
      setAvatarUrl(user.avatarUrl || '/src/assets/images/avatar_engineer_default_1795737285757.jpg');
    }
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      showToast(
        t('File too large', 'حجم الصورة كبير'),
        t('Please select an image smaller than 1.5 MB.', 'يرجى اختيار صورة أصغر من ١.٥ ميجابايت.'),
        'error'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, email, phone, city, about, avatarUrl });
    } catch (err: unknown) {
      showToast(
        t('Save failed', 'تعذر الحفظ'),
        err instanceof Error ? err.message : t('Unable to save profile', 'فشل حفظ البيانات'),
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_PREVIEW);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // ignore
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-[1040px] mx-auto px-4 py-16 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        {t('Loading account...', 'جاري تحميل الحساب...')}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-[680px] mx-auto px-4 py-12">
        <div
          className="rounded-2xl border p-8 text-center space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {t('Sign in to manage your profile', 'سجل الدخول لإدارة حسابك')}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Access your saved SmartPower account settings, energy plan, and profile photo.',
              'اعرض وعدّل بيانات حسابك، الباقة المشترك بها، وصورة ملفك الشخصي.'
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {t('Go to Sign In', 'الذهاب لتسجيل الدخول')}
            </button>
            <button
              type="button"
              onClick={() => navigate('recover')}
              className="px-5 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {t('Forgot Email / Password?', 'نسيت الإيميل أو كلمة المرور؟')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar Card */}
        <div
          className="lg:col-span-4 rounded-2xl border p-6 sm:p-8 flex flex-col items-center text-center space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="relative w-32 h-32">
            <img
              src={avatarUrl}
              alt={name}
              referrerPolicy="no-referrer"
              className="w-32 h-32 rounded-full object-cover border-2"
              style={{ borderColor: 'var(--accent)' }}
            />
            <label
              htmlFor="avatarUpload"
              title={t('Change avatar', 'تغيير الصورة')}
              className="absolute bottom-0 end-0 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shadow-md"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Camera className="w-4 h-4" />
            </label>
            <input
              id="avatarUpload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div>
            <h2 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {name}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {email}
            </p>
            <p className="text-xs font-semibold mt-1" style={{ color: 'var(--accent)' }}>
              {user.plan} · {city}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--status-danger-bg)',
              borderColor: 'var(--status-danger)',
              color: 'var(--status-danger)',
            }}
          >
            <LogOut className="w-4 h-4" />
            <span>{t('Log Out', 'تسجيل الخروج')}</span>
          </button>
        </div>

        {/* Right Form Card */}
        <div
          className="lg:col-span-8 rounded-2xl border p-6 sm:p-8 space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {t('Account Settings', 'إعدادات الحساب')}
            </h1>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {t('Changes persist directly to your server database.', 'يتم حفظ التغييرات مباشرة في قاعدة بيانات الخادم.')}
            </p>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('Full Name', 'الاسم الكامل')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('Email Address', 'البريد الإلكتروني')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('Phone Number', 'رقم الهاتف')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('City', 'المدينة')}
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {t('About Me', 'نبذة عني')}
              </label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? t('Saving...', 'جاري الحفظ...') : t('Save Changes', 'حفظ التغييرات')}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Supabase SQL Schema Reference Accordion */}
      <div
        className="rounded-2xl border p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('Supabase Database Integration & SQL Schema', 'ربط قاعدة بيانات Supabase ومخطط الجداول')}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {isSupabaseConfigured
                  ? t('Supabase client active via VITE_SUPABASE_URL', 'تم تفعيل Supabase عبر متغيرات البيئة')
                  : t('Active via Express database · Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to mirror to Supabase', 'يعمل عبر قاعدة بيانات الخادم · أضف متغيرات Supabase للمزامنة السحابية')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSql((p) => !p)}
            className="px-4 py-2 rounded-lg border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {showSql ? t('Hide SQL Schema', 'إخفاء كود SQL') : t('View Supabase SQL', 'عرض كود Supabase SQL')}
          </button>
        </div>

        {showSql && (
          <div className="space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={copySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? t('Copied', 'تم النسخ') : t('Copy SQL', 'نسخ الكود')}</span>
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-4 rounded-xl border text-xs font-mono-tabular overflow-x-auto leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {SUPABASE_SCHEMA_PREVIEW}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
