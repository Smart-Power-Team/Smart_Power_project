import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Bolt, Gauge, Coins, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAppliancePhysics,
  calculateEgyptianTariff,
} from '../data/appliancesCatalog';
import type { HomeApplianceItem } from '../types';

type PeriodMode = 'daily' | 'weekly' | 'monthly' | 'yearly';

export const DashboardPage: React.FC = () => {
  const {
    t,
    lang,
    simulation,
    navigate,
    liveMeterOn,
    liveTelemetry,
    liveConsumedKwh,
  } = useApp();

  const [period, setPeriod] = useState<PeriodMode>('monthly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const homeDevices = simulation?.homeDevices ?? [];
  const cardBalance = simulation?.cardBalance ?? 0;

  // Calculate appliance data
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

    const totalDaily = raw.reduce((s, x) => s + x.dailyKwh, 0);

    return raw.map((x) => ({
      ...x,
      sharePercent:
        totalDaily > 0
          ? Number(((x.dailyKwh / totalDaily) * 100).toFixed(1))
          : 0,
    }));
  }, [homeDevices]);

  // Home totals
  const homeTotals = useMemo(() => {
    const dailyKwh = Number(
      computedDevices.reduce((s, d) => s + d.dailyKwh, 0).toFixed(2)
    );

    const monthlyKwh = Number((dailyKwh * 30).toFixed(1));
    const tariff = calculateEgyptianTariff(monthlyKwh);

    const totalWatts = computedDevices.reduce(
      (s, d) => s + d.effectiveWattsTotal,
      0
    );

    const totalCurrent = Number(
      computedDevices
        .reduce((s, d) => s + d.currentPerUnit * d.quantity, 0)
        .toFixed(2)
    );

    const avgVoltage =
      computedDevices.length > 0
        ? Number(
            (
              computedDevices.reduce((s, d) => s + d.voltage, 0) /
              computedDevices.length
            ).toFixed(0)
          )
        : 0;

    const avgCosPhi =
      computedDevices.length > 0
        ? Number(
            (
              computedDevices.reduce((s, d) => s + d.cosPhi, 0) /
              computedDevices.length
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

  // Live total power
  const currentTrendValue =
    liveMeterOn && liveTelemetry.power > 0
      ? liveTelemetry.power
      : homeTotals.totalWatts;

  // Keep the latest live value available to the chart timer
  const trendValueRef = useRef(currentTrendValue);

  useEffect(() => {
    trendValueRef.current = currentTrendValue;
  }, [currentTrendValue]);

  // Store the last 30 readings
  const [trendHistory, setTrendHistory] = useState<number[]>([]);

  // Start with a full chart when devices are available
  useEffect(() => {
    if (computedDevices.length > 0) {
      setTrendHistory(Array(30).fill(currentTrendValue));
    } else {
      setTrendHistory([]);
    }
  }, [computedDevices.length]);

  // Add a new reading every 2 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (computedDevices.length === 0) return;

      setTrendHistory((previous) => [
        ...previous.slice(-29),
        trendValueRef.current,
      ]);
    }, 2000);

    return () => window.clearInterval(interval);
  }, [computedDevices.length]);

  // Live factors from the shared AppContext telemetry
  const powerFactor =
    liveMeterOn && homeTotals.totalWatts > 0
      ? liveTelemetry.power / homeTotals.totalWatts
      : 1;

  const voltageFactor =
    liveMeterOn && homeTotals.avgVoltage > 0
      ? liveTelemetry.voltage / homeTotals.avgVoltage
      : 1;

  const currentFactor =
    liveMeterOn && homeTotals.totalCurrent > 0
      ? liveTelemetry.current / homeTotals.totalCurrent
      : 1;

  // Period scaling
  const mult =
    period === 'daily'
      ? 1
      : period === 'weekly'
        ? 7
        : period === 'monthly'
          ? 30
          : 360;

  const totalKwh = Number(
    (
      homeTotals.dailyKwh * mult +
      (liveMeterOn ? liveConsumedKwh : 0)
    ).toFixed(2)
  );

  const estimatedCost = Number(
    (
      homeTotals.dailyCost * mult +
      (liveMeterOn
        ? liveConsumedKwh * homeTotals.effectiveRate
        : 0)
    ).toFixed(2)
  );

  const displayedDailyKwh = Number(
    (
      homeTotals.dailyKwh +
      (liveMeterOn ? liveConsumedKwh : 0)
    ).toFixed(2)
  );

  // Single dynamic trend line
  const series = useMemo(() => {
    if (computedDevices.length === 0) return [];

    return trendHistory.map((value, i) => ({
      label: `${i + 1}`,
      name: t('Total Load', 'إجمالي الحمل'),
      value: Number(value.toFixed(1)),
    }));
  }, [computedDevices.length, trendHistory, lang]);

  // SVG chart
  const width = 760;
  const height = 240;
  const padX = 32;
  const padY = 24;

  const maxVal =
    Math.max(...series.map((s) => s.value), 1) * 1.15;

  const points = series.map((pt, i) => {
    const x =
      series.length === 1
        ? width / 2
        : (i / (series.length - 1)) * (width - padX * 2) + padX;

    const y =
      height -
      padY -
      (pt.value / maxVal) * (height - padY * 2);

    return { x, y, ...pt };
  });

  // Smooth curved line
  const linePath = points
    .map((p, idx) => {
      if (idx === 0) {
        return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }

      const previous = points[idx - 1];
      const controlX1 = previous.x + (p.x - previous.x) / 3;
      const controlX2 = p.x - (p.x - previous.x) / 3;

      return `C ${controlX1.toFixed(1)} ${previous.y.toFixed(1)}, ${controlX2.toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${
          height - padY
        } L ${points[0].x} ${height - padY} Z`
      : '';

  const voltagePct = Math.min(
    Math.round(
      ((liveMeterOn && liveTelemetry.voltage > 0
        ? liveTelemetry.voltage
        : homeTotals.avgVoltage) /
        240) *
        100
    ),
    100
  );

  const currentPct = Math.min(
    Math.round(
      ((liveMeterOn && liveTelemetry.current > 0
        ? liveTelemetry.current
        : homeTotals.totalCurrent) /
        32) *
        100
    ),
    100
  );

  const efficiencyPct = Math.min(
    Math.round(homeTotals.avgCosPhi * 100),
    100
  );

  const periodLabels: Record<
    PeriodMode,
    { en: string; ar: string }
  > = {
    daily: { en: 'Daily', ar: 'يومي' },
    weekly: { en: 'Weekly', ar: 'أسبوعي' },
    monthly: { en: 'Monthly', ar: 'شهري' },
    yearly: { en: 'Yearly', ar: 'سنوي' },
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p
            className="text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            {t(
              'Telemetry Overview · Smart Meter Node',
              'نظرة عامة على القياسات · العداد الذكي'
            )}
          </p>

          <h1
            className="text-3xl font-extrabold tracking-tight mt-1"
            style={{ color: 'var(--text-primary)' }}
          >
            {t('Energy Dashboard', 'لوحة تحكم الطاقة')}
          </h1>

          <p
            className="text-sm mt-1.5"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t(
              'Live figures synced from your Home Simulator — devices, kWh, cost and card balance update in real time.',
              'الأرقام متصلة مباشرة بمحاكاة بيتك — الأجهزة والاستهلاك والتكلفة ورصيد الكارت بتتحدّث لحظياً.'
            )}
          </p>
        </div>

        {/* Period Filter */}
        <div
          className="inline-flex items-center p-1 rounded-xl border self-start"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {(['daily', 'weekly', 'monthly', 'yearly'] as PeriodMode[]).map(
            (p) => {
              const active = period === p;

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent)'
                      : 'transparent',
                    color: active
                      ? 'var(--accent-fg)'
                      : 'var(--text-secondary)',
                  }}
                >
                  {t(periodLabels[p].en, periodLabels[p].ar)}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <span>{t('Total Consumption', 'إجمالي الاستهلاك')}</span>
            <Bolt
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {totalKwh.toFixed(2)}{' '}
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              kWh
            </span>
          </div>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Daily:', 'اليومي:')}{' '}
            <strong>{displayedDailyKwh.toFixed(2)}</strong> kWh ·{' '}
            {t('Monthly:', 'الشهري:')}{' '}
            <strong>
              {(homeTotals.monthlyKwh +
                (liveMeterOn ? liveConsumedKwh : 0)
              ).toFixed(2)}
            </strong>{' '}
            kWh
          </p>
        </div>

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
            <span>{t('Estimated Cost', 'التكلفة التقديرية')}</span>
            <Coins
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {estimatedCost.toFixed(2)}{' '}
            <span
              className="text-sm font-semibold"
              style={{ color: 'var(--text-muted)' }}
            >
              EGP
            </span>
          </div>

          <p
            className="text-[11px] font-mono-tabular"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t('Avg Rate:', 'متوسط السعر:')}{' '}
            <strong>{homeTotals.effectiveRate.toFixed(2)}</strong> EGP/kWh ·{' '}
            {lang === 'ar'
              ? homeTotals.tierLabelAr
              : homeTotals.tierLabelEn}
          </p>
        </div>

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
            <span>{t('Efficiency Score', 'مؤشر الكفاءة')}</span>
            <Gauge
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
          </div>

          <div
            className="text-3xl font-extrabold font-mono-tabular"
            style={{ color: 'var(--text-primary)' }}
          >
            {efficiencyPct}{' '}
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
            {t('Avg Power Factor:', 'متوسط معامل القدرة:')}{' '}
            <strong>{homeTotals.avgCosPhi.toFixed(2)}</strong> ·{' '}
            {t('Card:', 'الكارت:')}{' '}
            <strong>{cardBalance.toFixed(0)}</strong> EGP ·{' '}
            {homeTotals.daysRemaining >= 999
              ? '∞'
              : homeTotals.daysRemaining}{' '}
            {t('days', 'يوم')}
          </p>
        </div>
      </div>

      {/* Main Chart + Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Trend Chart */}
        <div
          className="lg:col-span-8 rounded-2xl border p-6 space-y-4"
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
                `${periodLabels[period].en} Consumption by Appliance`,
                `استهلاك ${periodLabels[period].ar} حسب الجهاز`
              )}
            </h2>

            {hoveredIdx !== null && points[hoveredIdx] && (
              <span
                className="text-xs font-mono-tabular font-bold"
                style={{ color: 'var(--accent)' }}
              >
                {points[hoveredIdx].name} · {points[hoveredIdx].value} W
              </span>
            )}
          </div>

          {series.length === 0 ? (
            <div
              className="h-64 flex flex-col items-center justify-center text-center gap-2"
              style={{ color: 'var(--text-muted)' }}
            >
              <p
                className="text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t('No appliances yet', 'لا توجد أجهزة بعد')}
              </p>

              <p className="text-sm">
                {t(
                  'Add devices in the Simulation page to see live consumption.',
                  'أضف أجهزة من صفحة المحاكاة لعرض الاستهلاك لحظياً.'
                )}
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-64 overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="dashAreaGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--accent)"
                      stopOpacity="0.35"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--accent)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((ratio) => {
                  const y =
                    padY + ratio * (height - padY * 2);

                  return (
                    <line
                      key={ratio}
                      x1={padX}
                      y1={y}
                      x2={width - padX}
                      y2={y}
                      stroke="var(--border-subtle)"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {areaPath && (
                  <path
                    d={areaPath}
                    fill="url(#dashAreaGrad)"
                    style={{
                      transition: 'all 700ms ease-in-out',
                    }}
                  />
                )}

                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transition: 'all 700ms ease-in-out',
                    }}
                  />
                )}

                {points.map((pt, idx) => (
                  <g key={`${pt.label}_${idx}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hoveredIdx === idx ? 7 : 3}
                      fill="var(--bg-surface)"
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                    />

                    <text
                      x={pt.x}
                      y={height - 4}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--text-muted)"
                      className="font-mono-tabular"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}
        </div>

        {/* Consumption Breakdown */}
        <div
          className="lg:col-span-4 rounded-2xl border p-6 flex flex-col justify-between space-y-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="space-y-5">
            <h2
              className="text-lg font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t('Consumption Breakdown', 'تحليل الاستهلاك')}
            </h2>

            {[
              {
                label: t('Voltage Stability', 'استقرار الجهد'),
                pct: voltagePct,
                color: 'var(--status-warning)',
              },
              {
                label: t('Current Load Ratio', 'نسبة التيار'),
                pct: currentPct,
                color: 'var(--status-info)',
              },
              {
                label: t('Efficiency Index', 'مؤشر الكفاءة'),
                pct: efficiencyPct,
                color: 'var(--status-success)',
              },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {item.label}
                  </span>

                  <span
                    className="font-mono-tabular"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.pct}%
                  </span>
                </div>

                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.pct}%`,
                      minWidth: item.pct > 0 ? '4px' : '0px',
                      backgroundColor: item.color,
                      transition: 'width 700ms ease-in-out',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('simulation')}
            className="w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Sliders
              className="w-4 h-4"
              style={{ color: 'var(--accent)' }}
            />
            <span>{t('Adjust Appliance Load', 'تعديل حمل الأجهزة')}</span>
          </button>
        </div>
      </div>

      {/* Active Devices Table */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2
            className="text-base font-bold"
            style={{ color: 'var(--text-primary)' }}
          >
            {t('Active Monitored Devices', 'الأجهزة المتصلة بالعداد')} (
            {computedDevices.length})
          </h2>

          <span
            className="text-xs font-mono-tabular font-bold"
            style={{ color: 'var(--accent)' }}
          >
            {Math.round(
              liveMeterOn && liveTelemetry.power > 0
                ? liveTelemetry.power
                : homeTotals.totalWatts
            )}{' '}
            W {t('effective draw', 'سحب فعلي')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                }}
              >
                <th className="text-start px-6 py-3 font-semibold text-xs">
                  {t('Device Name', 'اسم الجهاز')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('Power Usage', 'القدرة')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('Current', 'التيار')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('Voltage', 'الجهد')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('Daily kWh', 'يومي kWh')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('Share', 'النسبة')}
                </th>

                <th className="text-end px-6 py-3 font-semibold text-xs">
                  {t('State', 'الحالة')}
                </th>
              </tr>
            </thead>

            <tbody>
              {computedDevices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-sm"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {t(
                      'No devices added yet — open the Simulation page to build your home.',
                      'لم تتم إضافة أجهزة بعد — افتح صفحة المحاكاة لبناء منزلك.'
                    )}
                  </td>
                </tr>
              ) : (
                computedDevices.map((dev) => {
                  const devicePower =
                    dev.effectiveWattsTotal * powerFactor;

                  const deviceCurrent =
                    dev.currentPerUnit * dev.quantity * currentFactor;

                  const deviceVoltage =
                    dev.voltage * voltageFactor;

                  const deviceDailyKwh =
                    dev.dailyKwh +
                    (liveMeterOn
                      ? liveConsumedKwh * (dev.sharePercent / 100)
                      : 0);

                  return (
                    <tr
                      key={dev.id}
                      className="border-t"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <td
                        className="px-6 py-4 font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {lang === 'ar' ? dev.nameAr : dev.nameEn}

                        <span
                          className="block text-[11px] font-normal"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {dev.brand}
                        </span>
                      </td>

                      <td
                        className="px-6 py-4 text-end font-mono-tabular"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {Math.round(devicePower)} W
                      </td>

                      <td
                        className="px-6 py-4 text-end font-mono-tabular"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {deviceCurrent.toFixed(2)} A
                      </td>

                      <td
                        className="px-6 py-4 text-end font-mono-tabular"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {deviceVoltage.toFixed(1)} V
                      </td>

                      <td
                        className="px-6 py-4 text-end font-mono-tabular"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {deviceDailyKwh.toFixed(2)}
                      </td>

                      <td
                        className="px-6 py-4 text-end font-mono-tabular"
                        style={{ color: 'var(--accent)' }}
                      >
                        {dev.sharePercent}%
                      </td>

                      <td
                        className="px-6 py-4 text-end font-bold"
                        style={{
                          color: dev.enabled
                            ? 'var(--status-success)'
                            : 'var(--status-danger)',
                        }}
                      >
                        {dev.enabled
                          ? t('ON', 'يعمل')
                          : t('OFF', 'متوقف')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};