import React, { useState } from 'react';
import { Mail, Lock, User, Phone, MapPin, ArrowRight, KeyRound, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch } from '../lib/api';

type AuthTab = 'login' | 'signup' | 'forgot-email';

export const HomePage: React.FC = () => {
  const { t, navigate, user, login, signup, simulation, showToast } = useApp();
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [busy, setBusy] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupCity, setSignupCity] = useState('Cairo');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  // Quick Forgotten Email lookup state
  const [recoverPhone, setRecoverPhone] = useState('');
  const [recoverName, setRecoverName] = useState('');
  const [recoveredResult, setRecoveredResult] = useState<{
    name: string;
    maskedEmail: string;
    recoveredEmail: string;
  } | null>(null);

  const [imgError, setImgError] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err: unknown) {
      showToast(
        t('Sign in failed', 'تعذر تسجيل الدخول'),
        err instanceof Error ? err.message : t('Invalid credentials', 'بيانات الدخول غير صحيحة'),
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signupPassword !== signupConfirm) {
      showToast(
        t('Password mismatch', 'كلمة المرور غير متطابقة'),
        t('Please make sure both passwords match.', 'تأكد من تطابق كلمتي المرور.'),
        'error'
      );
      return;
    }
    setBusy(true);
    try {
      await signup({
        name: signupName,
        email: signupEmail,
        phone: signupPhone,
        city: signupCity,
        password: signupPassword,
      });
    } catch (err: unknown) {
      showToast(
        t('Registration failed', 'فشل إنشاء الحساب'),
        err instanceof Error ? err.message : t('Could not create account', 'تعذر إنشاء الحساب'),
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleQuickRecoverEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setRecoveredResult(null);
    try {
      const res = await apiFetch<{
        found: boolean;
        name: string;
        maskedEmail: string;
        recoveredEmail: string;
      }>('/api/auth/recover-email', {
        method: 'POST',
        body: JSON.stringify({ phone: recoverPhone, name: recoverName }),
      });
      setRecoveredResult(res);
      showToast(
        t('Email located', 'تم العثور على الإيميل'),
        t(`Account matched for ${res.name}.`, `تم العثور على الحساب الخاص بـ ${res.name}.`)
      );
    } catch (err: unknown) {
      showToast(
        t('Not found', 'لم يتم العثور على الحساب'),
        err instanceof Error ? err.message : t('Check your phone number', 'تحقق من رقم الهاتف'),
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const fillDemoCredentials = () => {
    setAuthTab('login');
    setLoginEmail('demo@cairoenergy.com');
    setLoginPassword('123456');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      {/* Main Hero & Auth Split Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Hero Media & Value Proposition */}
        <div
          className="lg:col-span-7 rounded-2xl border overflow-hidden flex flex-col justify-between relative min-h-[440px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Background Image with Contrast Scrim */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden">
            {!imgError ? (
              <img
                src="/src/assets/images/hero_cairo_energy_1795737286237.jpg"
                alt={t('Cairo smart energy skyline', 'أفق القاهرة والطاقة الذكية')}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="absolute bottom-5 inset-x-6 text-white">
              <p className="text-xs font-medium text-white/80 mb-1.5">
                {t('Downtown Cairo · Real-Time Telemetry', 'وسط البلد، القاهرة · قياس فوري للطاقة')}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance leading-tight">
                {t(
                  'Smart Energy Control for the Modern Egyptian Home',
                  'تحكم ذكي في طاقة منزلك المصري الحديث'
                )}
              </h1>
            </div>
          </div>

          {/* Bottom Action & Live Telemetry Strip */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 flex-1">
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t(
                'Monitor live appliance draw in watts, track EGP hourly costs across Egyptian electricity tiers, simulate home loads, and recover or manage your account seamlessly.',
                'راقب استهلاك أجهزتك بالواط لحظة بلحظة، تابع التكلفة بالجنيه المصري، جرب محاكاة الأحمال، واستعد بريدك الإلكتروني أو كلمة المرور بسهولة.'
              )}
            </p>

            {/* Quick Telemetry Summary Row (unboxed tabular figures separated by dividers) */}
            <div
              className="grid grid-cols-3 gap-4 py-4 border-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t('Active Device', 'الجهاز النشط')}
                </div>
                <div className="text-sm sm:text-base font-bold mt-0.5 truncate" style={{ color: 'var(--text-primary)' }}>
                  {simulation?.device || 'Air Conditioner'}
                </div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t('Live Draw', 'السحب الحالي')}
                </div>
                <div className="text-sm sm:text-base font-bold font-mono-tabular mt-0.5" style={{ color: 'var(--accent)' }}>
                  {simulation?.power ?? 1496} W
                </div>
              </div>
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t('Hourly Cost', 'التكلفة / ساعة')}
                </div>
                <div className="text-sm sm:text-base font-bold font-mono-tabular mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {(simulation?.cost ?? 2.17).toFixed(2)} EGP
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                <span>{t('Open Dashboard', 'افتح لوحة التحكم')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('simulation')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {t('Run Simulation', 'تشغيل المحاكاة')}
              </button>
              <button
                type="button"
                onClick={() => navigate('recover')}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <KeyRound className="w-4 h-4" />
                <span>{t('Forgot Email?', 'نسيت الإيميل؟')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Authentication & Email Recovery Card */}
        <div
          className="lg:col-span-5 rounded-2xl border p-6 sm:p-8 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {user ? (
            <div className="my-auto space-y-6">
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {t('Signed In Account', 'الحساب النشط')}
                </p>
                <h2 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                  {user.name}
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {user.email} · {user.city} · {user.plan}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="px-4 py-3 rounded-xl font-bold text-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-fg)',
                  }}
                >
                  {t('Dashboard', 'لوحة التحكم')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  className="px-4 py-3 rounded-xl border font-semibold text-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {t('Edit Profile', 'تعديل الحساب')}
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Segmented Auth Tabs */}
              <div
                className="grid grid-cols-3 gap-1 p-1 rounded-xl border mb-6"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className="py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: authTab === 'login' ? 'var(--accent)' : 'transparent',
                    color: authTab === 'login' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {t('Log In', 'تسجيل الدخول')}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('signup')}
                  className="py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: authTab === 'signup' ? 'var(--accent)' : 'transparent',
                    color: authTab === 'signup' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {t('Sign Up', 'حساب جديد')}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('forgot-email')}
                  className="py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: authTab === 'forgot-email' ? 'var(--accent)' : 'transparent',
                    color: authTab === 'forgot-email' ? 'var(--accent-fg)' : 'var(--text-secondary)',
                  }}
                >
                  {t('Forgot Email', 'نسيت الإيميل')}
                </button>
              </div>

              {/* Login Form */}
              {authTab === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {t('Email Address', 'البريد الإلكتروني')}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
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
                      {t('Password', 'كلمة المرور')}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute top-3.5 start-3.5" style={{ color: 'var(--text-muted)' }} />
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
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
                    disabled={busy}
                    className="w-full py-3 rounded-xl font-bold text-sm transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    {busy ? t('Signing in...', 'جاري الدخول...') : t('Access Account', 'دخول للحساب')}
                  </button>

                  <div className="flex items-center justify-between pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => navigate('recover')}
                      className="font-semibold hover:underline cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      {t('Forgot email or password?', 'نسيت الإيميل أو كلمة المرور؟')}
                    </button>
                    <button
                      type="button"
                      onClick={fillDemoCredentials}
                      className="font-semibold hover:underline cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t('Use Demo Account', 'تعبئة حساب تجريبي')}
                    </button>
                  </div>
                </form>
              )}

              {/* Sign Up Form */}
              {authTab === 'signup' && (
                <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Full Name', 'الاسم الكامل')}
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 absolute top-3 start-3" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          required
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          placeholder={t('Ahmed Ali', 'أحمد علي')}
                          className="w-full ps-9 pe-3 py-2 rounded-xl border text-sm focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Phone Number', 'رقم الهاتف')}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute top-3 start-3" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="tel"
                          required
                          value={signupPhone}
                          onChange={(e) => setSignupPhone(e.target.value)}
                          placeholder="+20 10xxxxxxxx"
                          className="w-full ps-9 pe-3 py-2 rounded-xl border text-sm focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Email Address', 'البريد الإلكتروني')}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute top-3 start-3" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="email"
                          required
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="user@cairoenergy.com"
                          className="w-full ps-9 pe-3 py-2 rounded-xl border text-sm focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('City', 'المدينة')}
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 absolute top-3 start-3" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          required
                          value={signupCity}
                          onChange={(e) => setSignupCity(e.target.value)}
                          className="w-full ps-9 pe-3 py-2 rounded-xl border text-sm focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Password', 'كلمة المرور')}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder={t('Min 6 chars', '٦ أحرف على الأقل')}
                        className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Confirm Password', 'تأكيد كلمة المرور')}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={signupConfirm}
                        onChange={(e) => setSignupConfirm(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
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
                    disabled={busy}
                    className="w-full py-3 rounded-xl font-bold text-sm transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-fg)',
                    }}
                  >
                    {busy ? t('Creating account...', 'جاري التسجيل...') : t('Create Account', 'إنشاء الحساب')}
                  </button>
                </form>
              )}

              {/* Quick Forgot Email Tab */}
              {authTab === 'forgot-email' && (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {t(
                      'Forgot which email you registered with? Enter your phone number to retrieve your email address.',
                      'نسيت البريد الإلكتروني المسجل به؟ أدخل رقم هاتفك المسجل لاستعادة الإيميل الخاص بك فوراً.'
                    )}
                  </p>
                  <form onSubmit={handleQuickRecoverEmail} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Registered Phone Number', 'رقم الهاتف المسجل')}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute top-3 start-3" style={{ color: 'var(--text-muted)' }} />
                        <input
                          type="tel"
                          required
                          value={recoverPhone}
                          onChange={(e) => setRecoverPhone(e.target.value)}
                          placeholder="+201001234567"
                          className="w-full ps-9 pe-3 py-2.5 rounded-xl border text-sm focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {t('Full Name (Optional)', 'الاسم الكامل (اختياري)')}
                      </label>
                      <input
                        type="text"
                        value={recoverName}
                        onChange={(e) => setRecoverName(e.target.value)}
                        placeholder={t('Ahmed Hossam', 'أحمد حسام')}
                        className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-fg)',
                      }}
                    >
                      <Search className="w-4 h-4" />
                      <span>{busy ? t('Searching...', 'جاري البحث...') : t('Find My Email', 'ابحث عن إيميلي')}</span>
                    </button>
                  </form>

                  {recoveredResult && (
                    <div
                      className="p-3.5 rounded-xl border space-y-2"
                      style={{
                        backgroundColor: 'var(--status-success-bg)',
                        borderColor: 'var(--status-success)',
                      }}
                    >
                      <p className="text-xs font-bold" style={{ color: 'var(--status-success)' }}>
                        {t('Account Found:', 'تم العثور على الحساب:')} {recoveredResult.name}
                      </p>
                      <p className="text-sm font-mono-tabular font-bold" style={{ color: 'var(--text-primary)' }}>
                        {recoveredResult.recoveredEmail}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail(recoveredResult.recoveredEmail);
                          setAuthTab('login');
                        }}
                        className="text-xs font-bold underline cursor-pointer"
                        style={{ color: 'var(--accent)' }}
                      >
                        {t('Use this email to sign in', 'استخدم هذا الإيميل لتسجيل الدخول')}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate('recover')}
                    className="w-full py-2 text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t('Open Full Account & Password Recovery Page', 'فتح صفحة استعادة الحساب وكلمة المرور الكاملة')}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
