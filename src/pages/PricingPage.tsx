import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PricingPage: React.FC = () => {
  const { t, user, updateProfile, showToast, navigate } = useApp();
  const [yearly, setYearly] = useState(false);

  const plans = [
    {
      id: 'Starter',
      audience: t('For apartments & individuals', 'للشقق والأفراد'),
      name: t('Starter', 'الأساسية'),
      monthly: 0,
      yearly: 0,
      desc: t('Essential monitoring for small homes.', 'متابعة أساسية لاستهلاك الشقق الصغيرة.'),
      features: [
        { label: t('5 tracked devices', 'متابعة ٥ أجهزة'), ok: true },
        { label: t('Monthly summary reports', 'تقارير شهرية ملخصة'), ok: true },
        { label: t('Basic EGP cost estimation', 'حساب تكلفة تقريبية بالجنيه'), ok: true },
        { label: t('Real-time peak alerts', 'تنبيهات الذروة الفورية'), ok: false },
        { label: t('AI consumption forecasts', 'توقعات الذكاء الاصطناعي'), ok: false },
      ],
    },
    {
      id: 'Smart Family',
      audience: t('For households & large homes', 'للعائلات والمنازل الكبيرة'),
      name: t('Smart Family', 'العائلة الذكية'),
      monthly: 19,
      yearly: 15,
      popular: true,
      desc: t('Full real-time analytics and AI energy advice.', 'تحليلات فورية شاملة ونصائح ذكية للتوفير.'),
      features: [
        { label: t('Unlimited tracked devices', 'عدد غير محدود من الأجهزة'), ok: true },
        { label: t('Real-time peak & voltage alerts', 'تنبيهات الجهد والذروة الفورية'), ok: true },
        { label: t('Bilingual AI advisor', 'مساعد ذكي بالعربية والإنجليزية'), ok: true },
        { label: t('Monthly & yearly bill forecasts', 'توقعات الفواتير الشهرية والسنوية'), ok: true },
        { label: t('Priority support', 'دعم فني متقدم'), ok: true },
      ],
    },
    {
      id: 'Enterprise',
      audience: t('For villas & commercial sites', 'للفيلات والمباني التجارية'),
      name: t('Enterprise', 'الأعمال'),
      monthly: 49,
      yearly: 39,
      desc: t('Multi-building monitoring and custom API exports.', 'إدارة متعددة المباني وتصدير البيانات.'),
      features: [
        { label: t('Multi-building telemetry', 'قياس متعدد المباني'), ok: true },
        { label: t('REST & Supabase API sync', 'ربط قواعد البيانات و API'), ok: true },
        { label: t('Dedicated energy auditor', 'مستشار طاقة مخصص'), ok: true },
        { label: t('Exportable CSV & PDF ledgers', 'تصدير التقارير بصيغة CSV/PDF'), ok: true },
        { label: t('Custom tariff brackets', 'شرائح تسعير مخصصة'), ok: true },
      ],
    },
  ];

  const handleSelectPlan = async (planId: string) => {
    if (user) {
      try {
        await updateProfile({ plan: planId });
      } catch {
        // fallback toast
      }
    } else {
      showToast(
        t('Plan selected', 'تم اختيار الباقة'),
        t(`Selected ${planId}. Sign in on Home to bind it to your account.`, `تم اختيار باقة ${planId}. سجل الدخول لربطها بحسابك.`),
        'info'
      );
      navigate('home');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('Transparent Subscription Tiers', 'خطط اشتراك واضحة ومرنة')}
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance" style={{ color: 'var(--text-primary)' }}>
          {t('Energy Plans for Every Home', 'باقات طاقة تناسب كل منزل')}
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
          {t(
            'Start monitoring your appliances for free or upgrade for real-time alerts and forecasts.',
            'ابدأ مراقبة أجهزتك مجاناً أو قم بالترقية للحصول على تنبيهات فورية وتوقعات ذكية.'
          )}
        </p>

        {/* Billing Toggle */}
        <div
          className="inline-flex items-center p-1 rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setYearly(false)}
            className="px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
            style={{
              backgroundColor: !yearly ? 'var(--accent)' : 'transparent',
              color: !yearly ? 'var(--accent-fg)' : 'var(--text-secondary)',
            }}
          >
            {t('Monthly', 'شهري')}
          </button>
          <button
            type="button"
            onClick={() => setYearly(true)}
            className="px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
            style={{
              backgroundColor: yearly ? 'var(--accent)' : 'transparent',
              color: yearly ? 'var(--accent-fg)' : 'var(--text-secondary)',
            }}
          >
            {t('Yearly · Save 20%', 'سنوي · وفر ٢٠٪')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          const isCurrent = user?.plan === plan.id;
          return (
            <div
              key={plan.id}
              className="rounded-2xl border p-7 flex flex-col justify-between space-y-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: plan.popular ? 'var(--accent)' : 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium" style={{ color: plan.popular ? 'var(--accent)' : 'var(--text-muted)' }}>
                    {plan.audience}
                  </p>
                  <h2 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                    {plan.name}
                  </h2>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold font-mono-tabular" style={{ color: 'var(--text-primary)' }}>
                    ${price}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    {t('/mo', '/شهر')}
                  </span>
                </div>

                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {plan.desc}
                </p>

                <ul className="space-y-3 pt-2 border-t text-sm" style={{ borderColor: 'var(--border-subtle)' }}>
                  {plan.features.map((feat) => (
                    <li
                      key={feat.label}
                      className="flex items-center gap-2.5"
                      style={{
                        color: feat.ok ? 'var(--text-primary)' : 'var(--text-muted)',
                        textDecoration: feat.ok ? 'none' : 'line-through',
                      }}
                    >
                      {feat.ok ? (
                        <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      ) : (
                        <X className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                      )}
                      <span>{feat.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.id)}
                className="w-full py-3 rounded-xl font-bold text-sm transition-opacity hover:opacity-90 cursor-pointer border"
                style={{
                  backgroundColor: plan.popular || isCurrent ? 'var(--accent)' : 'var(--bg-elevated)',
                  borderColor: plan.popular || isCurrent ? 'var(--accent)' : 'var(--border-subtle)',
                  color: plan.popular || isCurrent ? 'var(--accent-fg)' : 'var(--text-primary)',
                }}
              >
                {isCurrent
                  ? t('Current Plan', 'باقتك الحالية')
                  : t(`Choose ${plan.name}`, `اختر ${plan.name}`)}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
