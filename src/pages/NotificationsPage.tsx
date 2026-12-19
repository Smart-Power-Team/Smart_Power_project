import React, { useState } from 'react';
import { Bell, AlertTriangle, CheckCircle2, XCircle, Info, Trash2, RotateCcw, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationsPage: React.FC = () => {
  const { t, lang, notifications, deleteNotification, clearNotifications, resetNotifications, navigate } = useApp();
  const [filter, setFilter] = useState<'all' | 'warning' | 'danger' | 'success' | 'info'>('all');

  const filtered =
    filter === 'all' ? notifications : notifications.filter((n) => n.type === filter);

  const getStatusStyle = (type: string) => {
    switch (type) {
      case 'warning':
        return {
          color: 'var(--status-warning)',
          bg: 'var(--status-warning-bg)',
          icon: <AlertTriangle className="w-5 h-5" />,
        };
      case 'danger':
        return {
          color: 'var(--status-danger)',
          bg: 'var(--status-danger-bg)',
          icon: <XCircle className="w-5 h-5" />,
        };
      case 'success':
        return {
          color: 'var(--status-success)',
          bg: 'var(--status-success-bg)',
          icon: <CheckCircle2 className="w-5 h-5" />,
        };
      default:
        return {
          color: 'var(--status-info)',
          bg: 'var(--status-info-bg)',
          icon: <Info className="w-5 h-5" />,
        };
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Card */}
      <div
        className="rounded-2xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {t('Notification Center', 'مركز التنبيهات')}
            </h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Real-time energy alerts, voltage warnings, and smart meter updates.',
              'تنبيهات استهلاك الطاقة الفورية، تحذيرات الجهد، وتحديثات العداد الذكي.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="text-xs font-mono-tabular font-bold" style={{ color: 'var(--text-muted)' }}>
            {notifications.length} {t('Alerts', 'تنبيه')}
          </span>
          <button
            type="button"
            onClick={() => navigate('simulation')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>{t('Open Simulator', 'صفحة المحاكاة')}</span>
          </button>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearNotifications}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('Clear All', 'مسح الكل')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {[
          { id: 'all', en: 'All', ar: 'الكل' },
          { id: 'warning', en: 'Warnings', ar: 'تحذيرات' },
          { id: 'danger', en: 'Critical', ar: 'حرجة' },
          { id: 'success', en: 'System', ar: 'النظام' },
          { id: 'info', en: 'Reports', ar: 'تقارير' },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
              }}
            >
              {t(tab.en, tab.ar)}
            </button>
          );
        })}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div
          className="rounded-2xl border p-12 text-center space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Bell className="w-10 h-10 mx-auto" style={{ color: 'var(--text-muted)' }} />
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {t('All Caught Up', 'لا توجد تنبيهات حالياً')}
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t('No alerts match this view right now.', 'لا توجد إشعارات مطابقة لهذا التصنيف الآن.')}
            </p>
          </div>
          <button
            type="button"
            onClick={resetNotifications}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('Restore Sample Alerts', 'استعادة تنبيهات تجريبية')}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const st = getStatusStyle(item.type);
            return (
              <div
                key={item.id}
                className="rounded-2xl border p-5 flex items-start sm:items-center gap-4 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: st.bg, color: st.color }}
                >
                  {st.icon}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {lang === 'ar' ? item.titleAr : item.title}
                    </h3>
                    <span className="text-xs font-mono-tabular" style={{ color: 'var(--text-muted)' }}>
                      · {item.time}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? item.messageAr : item.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => deleteNotification(item.id)}
                  aria-label={t('Delete alert', 'حذف التنبيه')}
                  className="p-2 rounded-lg transition-colors cursor-pointer hover:opacity-75 shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
