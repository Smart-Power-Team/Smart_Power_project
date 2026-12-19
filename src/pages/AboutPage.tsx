import React, { useState } from 'react';
import { Calculator, LineChart, Leaf } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { t } = useApp();
  const [studioImgErr, setStudioImgErr] = useState(false);
  const [avatarImgErr, setAvatarImgErr] = useState(false);

  const pillars = [
    {
      icon: <Calculator className="w-6 h-6" />,
      title: t('Precision', 'الدقة الهندسية'),
      desc: t(
        'Algorithms tuned to track watt-level appliance consumption across Egyptian residential voltage.',
        'خوارزميات دقيقة تقيس استهلاك كل جهاز منزلي بالواط وفق الجهد الكهربائي المصري.'
      ),
    },
    {
      icon: <LineChart className="w-6 h-6" />,
      title: t('Clarity', 'الوضوح والبساطة'),
      desc: t(
        'Complex meter telemetry distilled into clear daily and monthly actions that lower bills.',
        'تحويل قراءات العداد المعقدة إلى خطوات عملية واضحة تساعدك على خفض الفاتورة.'
      ),
    },
    {
      icon: <Leaf className="w-6 h-6" />,
      title: t('Sustainability', 'الاستدامة'),
      desc: t(
        'Built for a cleaner, more efficient Cairo by curbing wasted standby power.',
        'مصمم لقاهرة أكثر استدامة من خلال تقليل الهدر الكهربائي غير المرئي.'
      ),
    },
  ];

  const team = [
    { name: 'Ahmed Hossam', nameAr: 'أحمد حسام', role: t('Founder & CEO', 'المؤسس والرئيس التنفيذي'), initials: 'AH', hasPhoto: true },
    { name: 'Sara Mahmoud', nameAr: 'سارة محمود', role: t('Lead Systems Engineer', 'مهندسة النظم الرئيسية'), initials: 'SM', hasPhoto: false },
    { name: 'Omar Khaled', nameAr: 'عمر خالد', role: t('Product Designer', 'مصمم المنتج'), initials: 'OK', hasPhoto: false },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Intro */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {t('CairoEnergy · Downtown Cairo, Egypt', 'كايرو إنرجي · وسط البلد، القاهرة')}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-balance" style={{ color: 'var(--text-primary)' }}>
          {t('Powering the Future of Cairo Homes', 'نرسم مستقبل الطاقة في منازل القاهرة')}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {t(
            'We combine modern telemetry with practical Egyptian engineering to help every household understand and optimize its electricity consumption.',
            'نجمع بين التقنيات الحديثة والخبرة الهندسية المصرية لمساعدة كل أسرة على فهم استهلاك الكهرباء وتحسينه.'
          )}
        </p>
      </section>

      {/* Mission Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pillars.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border p-7 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {item.icon}
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {item.title}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {item.desc}
            </p>
          </div>
        ))}
      </section>

      {/* Story Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div
          className="lg:col-span-6 rounded-2xl border overflow-hidden aspect-[4/3]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {!studioImgErr ? (
            <img
              src="/src/assets/images/about_smart_office_1795737285743.jpg"
              alt={t('SmartPower Engineering Studio in Downtown Cairo', 'استوديو سمارت باور الهندسي في وسط البلد')}
              referrerPolicy="no-referrer"
              onError={() => setStudioImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t('Downtown Cairo Engineering Studio', 'الاستوديو الهندسي — وسط البلد، القاهرة')}
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>
            {t('Our Story', 'قصتنا')}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Founded in the heart of Downtown Cairo, CairoEnergy grew from a straightforward observation: households often pay high electricity bills simply because they lack real-time visibility into which appliances drive peak consumption.',
              'انطلقت كايرو إنرجي من قلب وسط البلد بالقاهرة بناءً على ملاحظة بسيطة: تدفع الأسر فواتير مرتفعة لأنها لا تملك رؤية لحظية للأجهزة التي ترفع الاستهلاك وقت الذروة.'
            )}
          </p>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Today our platform bridges smart meter telemetry with intuitive analytics, helping families budget accurately and live more efficiently across every season.',
              'اليوم تربط منصتنا بين قياسات العدادات الذكية والتحليلات الواضحة لمساعدة العائلات على إدارة ميزانيتها بكفاءة أعلى.'
            )}
          </p>
        </div>
      </section>

      {/* Team */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold text-center" style={{ color: 'var(--text-primary)' }}>
          {t('Engineering & Design Team', 'فريق الهندسة والتصميم')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {team.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl border p-6 flex flex-col items-center text-center space-y-3"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              {member.hasPhoto && !avatarImgErr ? (
                <img
                  src="/src/assets/images/avatar_engineer_default_1795737285757.jpg"
                  alt={member.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarImgErr(true)}
                  className="w-20 h-20 rounded-full object-cover border-2"
                  style={{ borderColor: 'var(--accent)' }}
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center text-xl font-extrabold border-2"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  {member.initials}
                </div>
              )}
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  {t(member.name, member.nameAr)}
                </h3>
                <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--accent)' }}>
                  {member.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
