import React, { useState, useMemo } from 'react';
import { Activity, Coins, Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAppliancePhysics,
  calculateEgyptianTariff,
} from '../data/appliancesCatalog';
import type { HomeApplianceItem } from '../types';

export const AnalysisPage: React.FC = () => {
  const {
    t,
    lang,
    simulation,
    liveConsumedKwh,
    liveElapsedTicks,
    liveMeterOn,
    liveTelemetry,
  } = useApp();

  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const homeDevices = simulation?.homeDevices ?? [];
  const cardBalance = simulation?.cardBalance ?? 0;

  const computedDevices: HomeApplianceItem[] = useMemo(() => {
    const raw = homeDevices.map((d) => {
      const p = computeAppliancePhysics(d);

      return {
        id: d.id,
        typeId: d.typeId,
        brand: d.brand,
        sizeValue: d.sizeValue,
        variantValue: d.variantValue,
        quantity: d.quantity,
        hoursPerDay: d.hoursPerDay,
        enabled: d.enabled,
        nameEn: p.typeConfig.nameEn,
        nameAr: p.typeConfig.nameAr,
        sizeLabelEn: p.sizeLabelEn,
        sizeLabelAr: p.sizeLabelAr,
        variantLabelEn: p.variantLabelEn,
        variantLabelAr: p.variantLabelAr,
        isInverter: p.isInverter,
        voltage: p.voltage,
        cosPhi: p.cosPhi,
        dutyCycle: p.dutyCycle,
        currentPerUnit: p.currentPerUnit,
        wattPerUnit: p.wattPerUnit,
        effectiveWattsTotal: p.effectiveWattsTotal,
        dailyKwh: p.dailyKwh,
        monthlyKwh: p.monthlyKwh,
        sharePercent: 0,
      };
    });

    const totalDaily = raw.reduce(
      (s, x) => s + (x.enabled ? x.dailyKwh : 0),
      0
    );

    return raw.map((x) => ({
      ...x,
      sharePercent:
        totalDaily > 0
          ? Number(
              (((x.enabled ? x.dailyKwh : 0) / totalDaily) * 100).toFixed(1)
            )
          : 0,
    }));
  }, [homeDevices]);

  const homeTotals = useMemo(() => {
    const activeDevices = computedDevices.filter((d) => d.enabled);

    const dailyKwh = Number(
      activeDevices
        .reduce((s, d) => s + d.dailyKwh, 0)
        .toFixed(2)
    );

    const monthlyKwh = Number((dailyKwh * 30).toFixed(1));
    const tariff = calculateEgyptianTariff(monthlyKwh);

    const totalWatts = activeDevices.reduce(
      (s, d) => s + d.effectiveWattsTotal,
      0
    );

    const totalCurrent = Number(
      activeDevices
        .reduce((s, d) => s + d.currentPerUnit * d.quantity, 0)
        .toFixed(2)
    );

    const avgVoltage =
      activeDevices.length > 0
        ? Number(
            (
              activeDevices.reduce((s, d) => s + d.voltage, 0) /
              activeDevices.length
            ).toFixed(0)
          )
        : 0;

    const avgCosPhi =
      activeDevices.length > 0
        ? Number(
            (
              activeDevices.reduce((s, d) => s + d.cosPhi, 0) /
              activeDevices.length
            ).toFixed(2)
          )
        : 0;

    const daysRemaining =
      tariff.dailyCost > 0
        ? Number((cardBalance / tariff.dailyCost).toFixed(1))
        : cardBalance > 0
          ? 999
          : 0;

    return {
      dailyKwh,
      monthlyKwh,
      totalWatts,
      totalCurrent,
      avgVoltage,
      avgCosPhi,
      ...tariff,
      daysRemaining,
    };
  }, [computedDevices, cardBalance]);

  const voltage =
    liveMeterOn && liveTelemetry.voltage > 0
      ? liveTelemetry.voltage
      : homeTotals.avgVoltage;

  const current =
    liveMeterOn && liveTelemetry.current > 0
      ? liveTelemetry.current
      : homeTotals.totalCurrent;

  const power =
    liveMeterOn && liveTelemetry.power > 0
      ? liveTelemetry.power
      : homeTotals.totalWatts;

  const efficiency = Math.min(
    Math.round(homeTotals.avgCosPhi * 100),
    100
  );

  const statusOn = computedDevices.some((d) => d.enabled);

  const sessionCost = Number(
    (liveConsumedKwh * homeTotals.effectiveRate).toFixed(3)
  );

  const hourlyCost =
    liveMeterOn && liveTelemetry.hourlyCost > 0
      ? liveTelemetry.hourlyCost
      : homeTotals.effectiveRate > 0
        ? Number(
            ((power / 1000) * homeTotals.effectiveRate).toFixed(2)
          )
        : 0;

  const metrics = [
    {
      label: t('Voltage', 'الجهد'),
      pct: Math.min((voltage / 240) * 100, 100),
      display: `${voltage} V`,
    },
    {
      label: t('Current', 'التيار'),
      pct: Math.min((current / 32) * 100, 100),
      display: `${current.toFixed(2)} A`,
    },
    {
      label: t('Power', 'القدرة'),
      pct: Math.min((power / 2500) * 100, 100),
      display: `${power} W`,
    },
    {
      label: t('Efficiency', 'الكفاءة'),
      pct: efficiency,
      display: `${efficiency}%`,
    },
    {
      label: t('Session Cost', 'تكلفة الجلسة'),
      pct: Math.min((sessionCost / 50) * 100, 100),
      display: `${sessionCost.toFixed(3)} EGP`,
    },
    {
      label: t('Load', 'الحمل'),
      pct: statusOn
        ? Math.min((current / 32) * 100, 100)
        : 0,
      display: statusOn ? `${current.toFixed(2)} A` : '0.00 A',
    },
  ];

  const topDevice =
    computedDevices.length > 0
      ? computedDevices.reduce((max, d) =>
          d.enabled && d.effectiveWattsTotal > max.effectiveWattsTotal
            ? d
            : max
        )
      : null;

  const topPower = topDevice?.enabled
    ? topDevice.effectiveWattsTotal
    : 0;

  const topDeg = Math.min((topPower / 2500) * 360, 360);

  const powerFactor =
    liveMeterOn && homeTotals.totalWatts > 0
      ? liveTelemetry.power / homeTotals.totalWatts
      : 1;

  const currentFactor =
    liveMeterOn && homeTotals.totalCurrent > 0
      ? liveTelemetry.current / homeTotals.totalCurrent
      : 1;

  const liveVoltage =
    liveMeterOn && liveTelemetry.voltage > 0
      ? liveTelemetry.voltage
      : homeTotals.avgVoltage;

  const logs = computedDevices
    .filter((d) => d.enabled)
    .map((d) => {
      const deviceCurrent = Number(
        (d.currentPerUnit * d.quantity * currentFactor).toFixed(2)
      );

      const devicePower = Math.round(
        d.effectiveWattsTotal * powerFactor
      );

      const deviceHourlyCost = Number(
        ((devicePower / 1000) * homeTotals.effectiveRate).toFixed(3)
      );

      return {
        label: lang === 'ar' ? d.nameAr : d.nameEn,
        device: d.brand,
        voltage: Number(liveVoltage.toFixed(1)),
        current: deviceCurrent,
        power: devicePower,
        cost: deviceHourlyCost,
        efficiency: Math.min(
          Math.round(d.cosPhi * 100),
          100
        ),
      };
    })
    .reverse();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* Page Header */}
      <div>
        <p
          className="text-xs font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          {t(
            'Live Monitoring · Smart Meter Stream',
            'المراقبة الحية · بث العداد الذكي'
          )}
        </p>

        <h1
          className="text-3xl font-extrabold tracking-tight mt-1"
          style={{ color: 'var(--text-primary)' }}
        >
          {t(
            'Real-Time Energy Analysis',
            'تحليل الطاقة اللحظي'
          )}
        </h1>

        <p
          className="text-sm mt-1.5"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t(
            'Aggregated live metrics from your Home Simulator — every figure tracks the devices you configured.',
            'مؤشرات مجمّعة مباشرة من محاكاة بيتك — كل رقم بيتتبع الأجهزة اللي ضبطها.'
          )}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Current Load */}
        <div
          className="rounded-2xl border p-6 space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="flex items-center justify-between text-xs font-semibold"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>{t('Current Load', 'الحمل الحالي')}</span>
            <Activity
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {current.toFixed(2)}{' '}
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              A
            </span>
          </div>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Total draw across', 'إجمالي السحب عبر')}{' '}
            <strong>{computedDevices.filter((d) => d.enabled).length}</strong>{' '}
            {t('devices', 'جهاز')} · {power} W
          </p>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t(
              'Live session consumption:',
              'الاستهلاك الفعلي للجلسة:'
            )}{' '}
            <strong>{liveConsumedKwh.toFixed(4)} kWh</strong>
            {' · '}
            {t('Updates:', 'عدد التحديثات:')}{' '}
            <strong>{liveElapsedTicks}</strong>
          </p>
        </div>

        {/* Hourly Run Cost */}
        <div
          className="rounded-2xl border p-6 space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="flex items-center justify-between text-xs font-semibold"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>
              {t('Hourly Run Cost', 'تكلفة التشغيل / ساعة')}
            </span>
            <Coins
              className="w-4 h-4"
              style={{ color: 'var(--status-success)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {hourlyCost.toFixed(3)}{' '}
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--status-success)' }}
            >
              EGP
            </span>
          </div>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Daily estimate:', 'التقدير اليومي:')}{' '}
            <strong>{homeTotals.dailyCost.toFixed(2)}</strong> EGP
            {' · '}
            {t('Monthly estimate:', 'التقدير الشهري:')}{' '}
            <strong>{homeTotals.monthlyCost.toFixed(2)}</strong> EGP
          </p>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Live session cost:', 'تكلفة الجلسة الحالية:')}{' '}
            <strong>{sessionCost.toFixed(3)} EGP</strong>
          </p>
        </div>

        {/* Efficiency */}
        <div
          className="rounded-2xl border p-6 space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="flex items-center justify-between text-xs font-semibold"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>{t('Efficiency Score', 'نسبة الكفاءة')}</span>
            <Gauge
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {efficiency}{' '}
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              / 100
            </span>
          </div>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Avg cos φ:', 'متوسط cos φ:')}{' '}
            <strong>{homeTotals.avgCosPhi.toFixed(2)}</strong>
            {' · '}
            {t('Card days left:', 'أيام الكارت:')}{' '}
            <strong>
              {homeTotals.daysRemaining >= 999
                ? '∞'
                : homeTotals.daysRemaining}
            </strong>
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Bar Chart */}
        <div
          className="lg:col-span-8 rounded-2xl border p-6 flex flex-col justify-between space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <h2
              className="text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t(
                'System Metrics Analysis',
                'تحليل مؤشرات النظام'
              )}
            </h2>

            {hoveredBar !== null && metrics[hoveredBar] && (
              <span
                className="text-xs font-mono-tabular font-bold"
                style={{ color: 'var(--accent)' }}
              >
                {metrics[hoveredBar].label}:{' '}
                {metrics[hoveredBar].display}
              </span>
            )}
          </div>

          {/* Updated Live Bar Chart */}
          <div
            className="h-64 flex items-end justify-between gap-3 sm:gap-6 pt-4 pb-2 border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {metrics.map((m, idx) => {
              const safePct = Math.max(0, Math.min(m.pct, 100));
              const barHeight = (safePct / 100) * 190;

              return (
                <div
                  key={m.label}
                  className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-2 group"
                  onMouseEnter={() => setHoveredBar(idx)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  <span
                    className="text-[11px] font-mono-tabular font-bold transition-opacity"
                    style={{
                      color: 'var(--accent)',
                      opacity: hoveredBar === idx ? 1 : 0.75,
                    }}
                  >
                    {m.display}
                  </span>

                  <div className="w-full h-[190px] flex items-end justify-center">
                    <div
                      className="w-full max-w-[44px] rounded-t-lg cursor-pointer"
                      style={{
                        height: `${barHeight}px`,
                        minHeight: safePct > 0 ? '3px' : '0px',
                        backgroundColor: 'var(--accent)',
                        opacity:
                          hoveredBar === null || hoveredBar === idx
                            ? 1
                            : 0.65,
                        transition: 'height 700ms ease-in-out, opacity 300ms ease',
                        boxShadow: liveMeterOn
                          ? '0 0 12px var(--accent)'
                          : 'none',
                      }}
                    />
                  </div>

                  <span
                    className="text-xs font-medium truncate max-w-full"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Donut Chart */}
        <div
          className="lg:col-span-4 rounded-2xl border p-6 flex flex-col items-center justify-between space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <h2
            className="text-lg font-bold self-start"
            style={{ color: 'var(--text-primary)' }}
          >
            {t(
              'Top Appliance Load',
              'حمل أعلى جهاز استهلاكاً'
            )}
          </h2>

          <div
            className="w-44 h-44 rounded-full flex items-center justify-center transition-all"
            style={{
              background: `conic-gradient(var(--accent) 0deg ${topDeg}deg, var(--bg-elevated) ${topDeg}deg 360deg)`,
            }}
          >
            <div
              className="w-32 h-32 rounded-full flex flex-col items-center justify-center border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <span
                className="text-2xl font-extrabold font-mono-tabular"
                style={{ color: 'var(--text-primary)' }}
              >
                {topPower} W
              </span>

              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {t('Peak Device', 'الجهاز الأعلى')}
              </span>
            </div>
          </div>

          <div className="w-full space-y-2.5 text-xs">
            <div
              className="flex items-center justify-between px-3 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <span
                className="font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {topDevice
                  ? lang === 'ar'
                    ? topDevice.nameAr
                    : topDevice.nameEn
                  : t('No device selected', 'لم يتم اختيار جهاز')}
              </span>

              <span
                className="font-mono-tabular font-bold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {topDevice
                  ? topDevice.enabled
                    ? t('Running', 'يعمل')
                    : t('Off', 'متوقف')
                  : '—'}
              </span>
            </div>

            <div
              className="flex items-center justify-between px-3 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <span
                className="font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {t(
                  'Power reference',
                  'الحد المرجعي للقدرة'
                )}
              </span>

              <span
                className="font-mono-tabular font-bold"
                style={{ color: 'var(--text-secondary)' }}
              >
                2500 W
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Meter Data Stream */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2
            className="text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {t(
              'Smart Meter Telemetry Log',
              'سجل قراءات العداد الذكي'
            )}
          </h2>

          <span
            className="text-xs font-mono-tabular"
            style={{ color: 'var(--text-muted)' }}
          >
            {logs.length} {t('entries', 'قراءة')}
          </span>
        </div>

        {logs.length === 0 ? (
          <div
            className="p-10 text-center text-sm"
            style={{ color: 'var(--text-muted)' }}
          >
            {t(
              'No telemetry yet — add appliances in the Simulation page.',
              'لا توجد قراءات بعد — أضف أجهزة من صفحة المحاكاة.'
            )}
          </div>
        ) : (
          <div
            className="divide-y max-h-72 overflow-y-auto"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {logs.map((entry, i) => (
              <div
                key={`${entry.label}_${i}`}
                className="px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular"
              >
                <span
                  className="font-bold"
                  style={{ color: 'var(--accent)' }}
                >
                  {entry.label} · {entry.device}
                </span>

                <span style={{ color: 'var(--text-secondary)' }}>
                  V: {entry.voltage}V · I: {entry.current}A · P:{' '}
                  {entry.power}W · Cost: {entry.cost.toFixed(3)} EGP ·
                  Eff: {entry.efficiency}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};