import React, { useState } from 'react';
import { Mail, Phone, User, KeyRound, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

export const RecoverPage: React.FC = () => {
  const { t, navigate, showToast } = useApp();

  // Mode 1: Recover Forgotten Email
  const [phoneForEmail, setPhoneForEmail] = useState('');
  const [nameForEmail, setNameForEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailResult, setEmailResult] = useState<{
    name: string;
    maskedEmail: string;
    recoveredEmail: string;
    city: string;
  } | null>(null);

  // Mode 2: Reset Forgotten Password
  const [resetEmail, setResetEmail] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleFindEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    setEmailResult(null);
    try {
      const res = await apiFetch<{
        found: boolean;
        name: string;
        maskedEmail: string;
        recoveredEmail: string;
        city: string;
      }>('/api/auth/recover-email', {
        method: 'POST',
        body: JSON.stringify({ phone: phoneForEmail, name: nameForEmail }),
      });
      setEmailResult(res);
      setResetEmail(res.recoveredEmail);
      showToast(
        t('Email recovered', 'تم استعادة الإيميل'),
        t(`Found account for ${res.name}`, `تم العثور على حساب ${res.name}`)
      );
    } catch (err: unknown) {
      showToast(
        t('Recovery failed', 'تعذر الاستعادة'),
        err instanceof Error ? err.message : t('No matching record found', 'لا يوجد حساب مطابق'),
        'error'
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      const res = await apiFetch<{ ok: boolean; verificationCode: string }>(
        '/api/auth/request-reset',
        {
          method: 'POST',
          body: JSON.stringify({ email: resetEmail, phone: resetPhone }),
        }
      );
      setCodeSent(true);
      setPreviewCode(res.verificationCode);
      setResetCode(res.verificationCode);
      showToast(
        t('Verification code ready', 'تم إنشاء كود التحقق'),
        t('Enter the 6-digit code and your new password below.', 'أدخل كود التحقق وكلمة المرور الجديدة بالأسفل.')
      );
    } catch (err: unknown) {
      showToast(
        t('Request failed', 'فشل الطلب'),
        err instanceof Error ? err.message : t('Account not found', 'الحساب غير موجود'),
        'error'
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: resetEmail,
          code: resetCode,
          newPassword,
        }),
      });
      setResetDone(true);
      showToast(
        t('Password updated', 'تم تحديث كلمة المرور'),
        t('You can now sign in with your new password.', 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.')
      );
    } catch (err: unknown) {
      showToast(
        t('Reset failed', 'فشل التحديث'),
        err instanceof Error ? err.message : t('Invalid verification code', 'كود التحقق غير صحيح'),
        'error'
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {t('Account Recovery · Security Center', 'استعادة الحساب · مركز الأمان')}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1" style={{ color: 'var(--text-primary)' }}>
            {t('Recover Forgotten Email or Password', 'استعادة الإيميل المنسي أو كلمة المرور')}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('Back to Sign In', 'العودة لتسجيل الدخول')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Card 1: Find Forgotten Email */}
        <div
          className="rounded-2xl border p-6 sm:p-8 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('1. Find My Registered Email', '١. البحث عن البريد الإلكتروني المسجل')}
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t(
                'Forgot the email address linked to your SmartPower account? Verify using your phone number.',
                'هل نسيت الإيميل المرتبط بحسابك؟ أدخل رقم الهاتف المسجل واسمك لعرض الإيميل.'
              )}
            </p>
          </div>

          <form onSubmit={handleFindEmail} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {t('Phone Number', 'رقم الهاتف')}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="tel"
                  required
                  value={phoneForEmail}
                  onChange={(e) => setPhoneForEmail(e.target.value)}
                  placeholder="+201001234567"
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border text-sm focus:outline-none"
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
                {t('Full Name (Optional)', 'الاسم الكامل (اختياري)')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={nameForEmail}
                  onChange={(e) => setNameForEmail(e.target.value)}
                  placeholder={t('Ahmed Hossam', 'أحمد حسام')}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={emailLoading}
              className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {emailLoading ? t('Searching records...', 'جاري البحث...') : t('Recover Email Address', 'استعادة البريد الإلكتروني')}
            </button>
          </form>

          {emailResult && (
            <div
              className="p-4 rounded-xl border space-y-2"
              style={{
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success)',
              }}
            >
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--status-success)' }}>
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('Account Verified', 'تم التحقق من الحساب')}</span>
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {emailResult.name} · {emailResult.city}
              </div>
              <div className="text-base font-mono-tabular font-bold" style={{ color: 'var(--text-primary)' }}>
                {emailResult.recoveredEmail}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {t('Masked:', 'الصيغة المخفية:')} {emailResult.maskedEmail}
              </p>
            </div>
          )}
        </div>

        {/* Card 2: Reset Forgotten Password */}
        <div
          className="rounded-2xl border p-6 sm:p-8 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('2. Reset Forgotten Password', '٢. إعادة تعيين كلمة المرور')}
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t(
                'Verify your email and phone number to generate a 6-digit recovery code and set a new password.',
                'تحقق من الإيميل ورقم الهاتف لإنشاء كود استعادة من ٦ أرقام وتعيين كلمة مرور جديدة.'
              )}
            </p>
          </div>

          {!codeSent ? (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('Account Email', 'البريد الإلكتروني للحساب')}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="demo@cairoenergy.com"
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border text-sm focus:outline-none"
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
                  {t('Phone Verification (Optional)', 'التحقق برقم الهاتف (اختياري)')}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="tel"
                    value={resetPhone}
                    onChange={(e) => setResetPhone(e.target.value)}
                    placeholder="+201001234567"
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                {resetLoading ? t('Generating code...', 'جاري الإنشاء...') : t('Send Verification Code', 'إرسال كود التحقق')}
              </button>
            </form>
          ) : resetDone ? (
            <div
              className="p-5 rounded-xl border space-y-3"
              style={{
                backgroundColor: 'var(--status-success-bg)',
                borderColor: 'var(--status-success)',
              }}
            >
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--status-success)' }}>
                <CheckCircle2 className="w-5 h-5" />
                <span>{t('Password Reset Complete', 'تم تغيير كلمة المرور بنجاح')}</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {t(
                  'Your new password is active in the database. Return to the Home page to sign in.',
                  'كلمة المرور الجديدة محفوظة في قاعدة البيانات. يمكنك العودة للرئيسية لتسجيل الدخول.'
                )}
              </p>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                {t('Go to Sign In', 'الانتقال لتسجيل الدخول')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleConfirmReset} className="space-y-4">
              {previewCode && (
                <div
                  className="p-3 rounded-xl border text-xs"
                  style={{
                    backgroundColor: 'var(--status-info-bg)',
                    borderColor: 'var(--status-info)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {t('Verification code:', 'كود التحقق الخاص بك:')}{' '}
                  <span className="font-mono-tabular font-bold">{previewCode}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {t('6-Digit Verification Code', 'كود التحقق المكون من ٦ أرقام')}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border text-sm font-mono-tabular focus:outline-none"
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
                  {t('New Password', 'كلمة المرور الجديدة')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t('Min 6 characters', '٦ أحرف على الأقل')}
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
                disabled={resetLoading}
                className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                {resetLoading ? t('Updating...', 'جاري التحديث...') : t('Update Password', 'تحديث كلمة المرور')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
