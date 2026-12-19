import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Power,
  CreditCard,
  Zap,
  CalendarClock,
  Play,
  Pause,
  BellRing,
  Calculator,
  RotateCcw,
  BrainCircuit,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  APPLIANCE_TYPES,
  BRANDS_BY_CATEGORY,
  computeAppliancePhysics,
  calculateEgyptianTariff,
  type ApplianceTypeId,
} from '../data/appliancesCatalog';
import type { HomeApplianceItem } from '../types';

interface DraftDevice {
  id: string;
  typeId: ApplianceTypeId;
  brand: string;
  sizeValue: string;
  variantValue?: string;
  quantity: number;
  hoursPerDay: number;
  enabled: boolean;
}

export const SimulationPage: React.FC = () => {
  const {
    t,
    lang,
    simulation,
    saveHomeSimulation,
    showToast,
    navigate,
    notifications,
    liveMeterOn,
    setLiveMeterOn,
    liveConsumedKwh,
    liveElapsedTicks,
  } = useApp();

  // Local editable mirror of home devices & card balance
  const [devices, setDevices] = useState<DraftDevice[]>([]);
  const [cardBalance, setCardBalance] = useState<number>(450);
  const [initialCardBalance, setInitialCardBalance] = useState<number>(450);
  const [saving, setSaving] = useState(false);

  // Builder form state
  const [newTypeId, setNewTypeId] = useState<ApplianceTypeId>('air_conditioner');

  const selectedTypeConfig = useMemo(
    () => APPLIANCE_TYPES.find((a) => a.id === newTypeId) || APPLIANCE_TYPES[0],
    [newTypeId]
  );

  const availableBrands = useMemo(
    () => BRANDS_BY_CATEGORY[selectedTypeConfig.category],
    [selectedTypeConfig]
  );

  const [newBrand, setNewBrand] = useState<string>(BRANDS_BY_CATEGORY.climate[0]);

  const [newSizeValue, setNewSizeValue] = useState<string>(
    APPLIANCE_TYPES.find((a) => a.id === 'air_conditioner')!.sizeOptions[0].value
  );

  const [newVariantValue, setNewVariantValue] = useState<string | undefined>(
    APPLIANCE_TYPES.find((a) => a.id === 'air_conditioner')!.variants?.[1]?.value
  );

  const [newQuantity, setNewQuantity] = useState<number>(1);
  const [newHours, setNewHours] = useState<number>(6);

  // Sync from backend state when loaded or updated
  useEffect(() => {
    if (!simulation) return;

    if (Array.isArray(simulation.homeDevices)) {
      setDevices(
        simulation.homeDevices.map((d) => ({
          id: d.id,
          typeId: d.typeId,
          brand: d.brand,
          sizeValue: d.sizeValue,
          variantValue: d.variantValue,
          quantity: d.quantity,
          hoursPerDay: d.hoursPerDay,
          enabled: d.enabled,
        }))
      );
    }

    if (typeof simulation.cardBalance === 'number') {
      setCardBalance(simulation.cardBalance);
    }

    if (typeof simulation.initialCardBalance === 'number') {
      setInitialCardBalance(simulation.initialCardBalance);
    }
  }, [simulation]);

  // Reset builder defaults when appliance type changes
  const handleTypeChange = (nextId: ApplianceTypeId) => {
    setNewTypeId(nextId);

    const cfg = APPLIANCE_TYPES.find((a) => a.id === nextId) || APPLIANCE_TYPES[0];

    setNewBrand(BRANDS_BY_CATEGORY[cfg.category][0]);
    setNewSizeValue(cfg.sizeOptions[0].value);
    setNewVariantValue(
      cfg.variants ? cfg.variants[cfg.variants.length - 1].value : undefined
    );
    setNewQuantity(cfg.defaultQuantity);
    setNewHours(cfg.defaultHours);
  };

  // Live physics preview for the device being added
  const draftPreview = useMemo(
    () =>
      computeAppliancePhysics({
        typeId: newTypeId,
        brand: newBrand,
        sizeValue: newSizeValue,
        variantValue: newVariantValue,
        quantity: newQuantity,
        hoursPerDay: newHours,
        enabled: true,
      }),
    [newTypeId, newBrand, newSizeValue, newVariantValue, newQuantity, newHours]
  );

  // Live physics calculations for all devices in the home list
  const computedDevices: HomeApplianceItem[] = useMemo(() => {
    const raw = devices.map((d) => {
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
        effectiveWattsTotal: d.enabled ? p.effectiveWattsTotal : 0,
        dailyKwh: d.enabled ? p.dailyKwh : 0,
        monthlyKwh: d.enabled ? p.monthlyKwh : 0,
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
  }, [devices]);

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
      ...tariff,
      daysRemaining,
    };
  }, [computedDevices, cardBalance]);

  // Save home simulation to backend
  const persistToBackend = async (
    nextDevices: DraftDevice[],
    nextBalance: number,
    nextInitialBalance?: number,
    toastMessage?: string
  ) => {
    setSaving(true);

    try {
      await saveHomeSimulation({
        homeDevices: nextDevices,
        cardBalance: nextBalance,
        initialCardBalance: nextInitialBalance ?? initialCardBalance,
      });

      if (toastMessage) {
        showToast(
          t('Saved & Calculated', 'تم الحفظ والحساب'),
          toastMessage,
          'success'
        );
      }
    } catch {
      showToast(
        t('Sync error', 'خطأ في الحفظ'),
        t(
          'Could not save home simulation.',
          'تعذر حفظ بيانات المحاكاة على الخادم.'
        ),
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  // Start or pause the global live meter
  const handleToggleLiveMeter = async () => {
    if (liveMeterOn) {
      // Pause the meter globally
      setLiveMeterOn(false);

      const latestBalance =
        typeof simulation?.cardBalance === 'number'
          ? simulation.cardBalance
          : cardBalance;

      await persistToBackend(
        devices,
        latestBalance,
        initialCardBalance,
        t(
          `Card balance synced (${latestBalance.toFixed(2)} EGP)`,
          `تم حفظ رصيد الكارت (${latestBalance.toFixed(2)} جنيه)`
        )
      );
    } else {
      if (cardBalance <= 0) {
        showToast(
          t('Empty Card', 'الكارت فارغ'),
          t(
            'Enter a recharge amount above 0 EGP first.',
            'أدخل قيمة شحن أكبر من صفر أولاً.'
          ),
          'error'
        );
        return;
      }

      if (homeTotals.dailyCost <= 0) {
        showToast(
          t('No Active Consumption', 'لا يوجد استهلاك'),
          t(
            'Turn on at least one appliance with daily usage hours.',
            'شغّل جهازاً واحداً على الأقل وحدد ساعات تشغيله.'
          ),
          'error'
        );
        return;
      }

      // Start the meter in AppContext.
      // It keeps running when navigating between pages.
      setLiveMeterOn(true);
    }
  };

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();

    const added: DraftDevice = {
      id: `dev_${Date.now()}`,
      typeId: newTypeId,
      brand: newBrand,
      sizeValue: newSizeValue,
      variantValue: newVariantValue,
      quantity: Math.max(1, Math.round(newQuantity)),
      hoursPerDay: Math.max(0, Math.min(24, newHours)),
      enabled: true,
    };

    const nextList = [...devices, added];
    setDevices(nextList);

    await persistToBackend(
      nextList,
      cardBalance,
      initialCardBalance,
      t(
        `Added ${added.quantity}x ${selectedTypeConfig.nameEn}`,
        `تمت إضافة ${added.quantity} × ${selectedTypeConfig.nameAr}`
      )
    );
  };

  const handleToggleDevice = async (id: string) => {
    const nextList = devices.map((d) =>
      d.id === id ? { ...d, enabled: !d.enabled } : d
    );

    setDevices(nextList);
    await persistToBackend(nextList, cardBalance);
  };

  const handleUpdateDeviceField = async (
    id: string,
    field: 'quantity' | 'hoursPerDay',
    value: number
  ) => {
    const clamped =
      field === 'quantity'
        ? Math.max(1, Math.min(200, Math.round(value || 1)))
        : Math.max(0, Math.min(24, Number(value) || 0));

    const nextList = devices.map((d) =>
      d.id === id ? { ...d, [field]: clamped } : d
    );

    setDevices(nextList);
    await persistToBackend(nextList, cardBalance);
  };

  const handleDeleteDevice = async (id: string) => {
    const nextList = devices.filter((d) => d.id !== id);
    setDevices(nextList);

    await persistToBackend(
      nextList,
      cardBalance,
      initialCardBalance,
      t('Device removed', 'تم حذف الجهاز')
    );
  };

  const handleRechargeCard = async (amountToAdd: number) => {
    const nextBalance = Number((cardBalance + amountToAdd).toFixed(2));
    const nextInit = Math.max(initialCardBalance, nextBalance);

    setCardBalance(nextBalance);
    setInitialCardBalance(nextInit);

    await persistToBackend(
      devices,
      nextBalance,
      nextInit,
      t(
        `Recharged +${amountToAdd} EGP`,
        `تم شحن الكارت بمبلغ ${amountToAdd} جنيه`
      )
    );
  };

  const handleApplyBalanceInput = async () => {
    const clean = Math.max(0, Number(cardBalance) || 0);

    setCardBalance(clean);
    setInitialCardBalance(clean);

    await persistToBackend(
      devices,
      clean,
      clean,
      t(
        `Meter card balance set to ${clean.toFixed(2)} EGP`,
        `تم ضبط رصيد الكارت إلى ${clean.toFixed(2)} جنيه`
      )
    );
  };

  const handleResetSampleHome = async () => {
    const sample: DraftDevice[] = [
      {
        id: 'dev_fridge_1',
        typeId: 'refrigerator',
        brand: 'Toshiba (توشيبا)',
        sizeValue: '16ft',
        variantValue: 'digital_inverter',
        quantity: 1,
        hoursPerDay: 24,
        enabled: true,
      },
      {
        id: 'dev_ac_1',
        typeId: 'air_conditioner',
        brand: 'Carrier (كاريير)',
        sizeValue: '1.5hp',
        variantValue: 'inverter',
        quantity: 1,
        hoursPerDay: 6,
        enabled: true,
      },
      {
        id: 'dev_tv_1',
        typeId: 'tv',
        brand: 'Samsung (سامسونج)',
        sizeValue: '55in',
        variantValue: 'qled',
        quantity: 1,
        hoursPerDay: 5,
        enabled: true,
      },
      {
        id: 'dev_heater_1',
        typeId: 'water_heater',
        brand: 'Olympic Electric (أوليمبيك إلكتريك)',
        sizeValue: '50L',
        quantity: 1,
        hoursPerDay: 3,
        enabled: true,
      },
      {
        id: 'dev_lights_1',
        typeId: 'lighting',
        brand: 'Venus (فينوس)',
        sizeValue: '12w',
        quantity: 10,
        hoursPerDay: 6,
        enabled: true,
      },
    ];

    setDevices(sample);
    setCardBalance(450);
    setInitialCardBalance(450);

    await persistToBackend(
      sample,
      450,
      450,
      t(
        'Sample Egyptian home loaded',
        'تم تحميل أجهزة منزل مصري نموذجي'
      )
    );
  };

  const balancePct =
    initialCardBalance > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((cardBalance / initialCardBalance) * 100))
        )
      : 0;

  const alertLevel =
    cardBalance <= 0 || homeTotals.daysRemaining <= 3
      ? 'danger'
      : homeTotals.daysRemaining <= 7
        ? 'warning'
        : 'success';

  const simAlertsCount = notifications.filter(
    (n) => n.source === 'simulator'
  ).length;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {t(
              'Real Physics Simulator · P = V × I × cos(φ) · Prepaid Card Tracker',
              'محاكاة فيزيائية حقيقية · حساب شحن كارت الكهرباء بالمعادلات الهندسية'
            )}
          </p>

          <h1
            className="text-3xl font-extrabold tracking-tight mt-1"
            style={{ color: 'var(--text-primary)' }}
          >
            {t(
              'Home Electricity & Meter Card Simulator',
              'محاكاة كهرباء المنزل وكارت العداد'
            )}
          </h1>

          <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
            {t(
              'Build your exact home appliance list, enter your meter card recharge amount, and track daily kWh and days remaining.',
              'أضف أجهزة بيتك بالعدد وساعات التشغيل، وأدخل قيمة شحن الكارت لتعرف استهلاكك اليومي وعدد الأيام المتبقية بدقة.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('ai-model')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <BrainCircuit className="w-4 h-4" />
            <span>{t('AI Energy Model', 'تشغيل مودل AI')}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('notifications')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor:
                alertLevel === 'danger'
                  ? 'var(--status-danger)'
                  : 'var(--border-subtle)',
              color:
                alertLevel === 'danger'
                  ? 'var(--status-danger)'
                  : 'var(--text-primary)',
            }}
          >
            <BellRing className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>
              {t('Alerts', 'التنبيهات والإنذارات')} ({simAlertsCount})
            </span>
          </button>

          <button
            type="button"
            onClick={handleResetSampleHome}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('Load Sample Home', 'نموذج منزل مصري')}</span>
          </button>
        </div>
      </div>

      {/* Top Row: Prepaid Meter Card Control & Live Home KPIs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Prepaid Meter Card Input & Live Tick */}
        <div
          className="lg:col-span-5 rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('Prepaid Meter Card Balance', 'رصيد وشحن كارت العداد')}
              </h2>
            </div>

            <span
              className="text-xs font-bold font-mono-tabular"
              style={{
                color:
                  alertLevel === 'danger'
                    ? 'var(--status-danger)'
                    : alertLevel === 'warning'
                      ? 'var(--status-warning)'
                      : 'var(--status-success)',
              }}
            >
              {alertLevel === 'danger'
                ? t('Critical Low', 'رصيد حرج')
                : alertLevel === 'warning'
                  ? t('Recharge Soon', 'قرب على الانتهاء')
                  : t('Balance Healthy', 'الرصيد جيد')}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label
                htmlFor="cardBalanceInput"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t(
                  'Current Card / Recharge Amount (EGP)',
                  'قيمة شحن الكارت أو الرصيد الحالي (جنيه)'
                )}
              </label>

              <input
                id="cardBalanceInput"
                type="number"
                min="0"
                step="10"
                value={cardBalance}
                onChange={(e) =>
                  setCardBalance(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-4 py-3 rounded-xl border text-base font-bold font-mono-tabular focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleApplyBalanceInput}
              disabled={saving}
              className="sm:self-end px-5 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              {t('Set Balance', 'تثبيت الرصيد')}
            </button>
          </div>

          {/* Quick Recharge Steppers */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {t('Quick Top-up:', 'شحن سريع:')}
            </span>

            {[100, 200, 500].map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={saving}
                onClick={() => handleRechargeCard(amt)}
                className="px-3 py-1.5 rounded-lg border text-xs font-bold font-mono-tabular cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                +{amt} {t('EGP', 'جنيه')}
              </button>
            ))}
          </div>

          {/* Progress Bar + Live Countdown Toggle */}
          <div
            className="space-y-3 pt-2 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span style={{ color: 'var(--text-secondary)' }}>
                {t('Remaining Card Credit', 'الرصيد المتبقي لحظياً')}
              </span>

              <span
                className="font-mono-tabular font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {cardBalance.toFixed(2)} {t('EGP', 'جنيه')} ({balancePct}%)
              </span>
            </div>

            <div
              className="h-2.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${balancePct}%`,
                  backgroundColor:
                    alertLevel === 'danger'
                      ? 'var(--status-danger)'
                      : alertLevel === 'warning'
                        ? 'var(--status-warning)'
                        : 'var(--status-success)',
                }}
              />
            </div>

            <button
              type="button"
              onClick={handleToggleLiveMeter}
              className="w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: liveMeterOn
                  ? 'var(--status-danger-bg)'
                  : 'var(--bg-elevated)',
                borderColor: liveMeterOn
                  ? 'var(--status-danger)'
                  : 'var(--border-subtle)',
                color: liveMeterOn
                  ? 'var(--status-danger)'
                  : 'var(--text-primary)',
              }}
            >
              {liveMeterOn ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}

              <span>
                {liveMeterOn
                  ? t('Pause Live Meter Countdown', 'إيقاف عداد الخصم اللحظي')
                  : t('Simulate Live Meter Countdown', 'تجربة خصم العداد لحظة بلحظة')}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Live Home Telemetry KPIs */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className="rounded-2xl border p-6 flex flex-col justify-between"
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
              <span>{t('Estimated Days Until Recharge', 'الأيام المتوقعة قبل انتهاء الشحن')}</span>
              <CalendarClock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </div>

            <div className="mt-3">
              <div
                className="text-4xl font-extrabold font-mono-tabular"
                style={{
                  color:
                    alertLevel === 'danger'
                      ? 'var(--status-danger)'
                      : alertLevel === 'warning'
                        ? 'var(--status-warning)'
                        : 'var(--text-primary)',
                }}
              >
                {homeTotals.daysRemaining >= 999 ? '∞' : homeTotals.daysRemaining}{' '}
                <span className="text-base font-bold">{t('Days', 'يوم')}</span>
              </div>

              <p className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                {t('Daily burn rate:', 'معدل السحب اليومي:')}{' '}
                <span className="font-mono-tabular font-bold">
                  {homeTotals.dailyCost.toFixed(2)}
                </span>{' '}
                {t('EGP / day', 'جنيه / يوم')}
              </p>
            </div>
          </div>

          <div
            className="rounded-2xl border p-6 flex flex-col justify-between"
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
              <span>{t('Total Daily & Monthly Usage', 'الاستهلاك اليومي والشهري')}</span>
              <Zap className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            </div>

            <div className="mt-3">
              <div
                className="text-3xl font-extrabold font-mono-tabular"
                style={{ color: 'var(--text-primary)' }}
              >
                {homeTotals.dailyKwh.toFixed(2)}{' '}
                <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                  kWh/day
                </span>
              </div>

              <p
                className="text-xs mt-1.5 font-mono-tabular"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('Monthly:', 'الشهري:')}{' '}
                <strong>{homeTotals.monthlyKwh.toFixed(1)}</strong> kWh ·{' '}
                {homeTotals.totalWatts} W {t('effective draw', 'سحب فعلي')}
              </p>
            </div>
          </div>

          {/* Live Session Consumption */}
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {t('Live Session Consumption', 'الاستهلاك الحي للجلسة')}
            </div>

            <div
              className="text-3xl font-extrabold mt-3 font-mono-tabular"
              style={{ color: 'var(--accent)' }}
            >
              {liveConsumedKwh.toFixed(3)} kWh
            </div>

            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
              {t('Elapsed simulation ticks:', 'عدد تحديثات المحاكاة:')}{' '}
              {liveElapsedTicks}
            </p>

            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {liveMeterOn
                ? t('Live meter is running', 'العداد يعمل حالياً')
                : t('Live meter is paused', 'العداد متوقف مؤقتاً')}
            </p>
          </div>

          <div
            className="rounded-2xl border p-6 flex flex-col justify-between sm:col-span-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {t(
                  'Projected Monthly Bill & Egyptian Tariff Bracket',
                  'الفاتورة الشهرية المتوقعة وشريحة الكهرباء'
                )}
              </span>

              <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                {lang === 'ar' ? homeTotals.tierLabelAr : homeTotals.tierLabelEn}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
              <div
                className="text-3xl font-extrabold font-mono-tabular"
                style={{ color: 'var(--text-primary)' }}
              >
                {homeTotals.monthlyCost.toFixed(2)}{' '}
                <span className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {t('EGP / month', 'جنيه / شهر')}
                </span>
              </div>

              <div
                className="text-xs font-mono-tabular"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('Avg Rate:', 'متوسط السعر:')} {homeTotals.effectiveRate.toFixed(2)}{' '}
                {t('EGP/kWh', 'جنيه/ك.و.س')} · 220 V
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Left = Add Appliance Builder | Right = Home Appliance List */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Add Appliance Form */}
        <form
          onSubmit={handleAddDevice}
          className="lg:col-span-5 rounded-2xl border p-6 sm:p-7 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {t('Add Home Appliance', 'إضافة جهاز إلى بيتك')}
            </h2>

            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {t(
                'Pick the device, brand, size, quantity, and daily hours.',
                'اختر نوع الجهاز، الماركة، الحجم أو القدرة، العدد في البيت، وساعات التشغيل.'
              )}
            </p>
          </div>

          {/* 1. Appliance Type */}
          <div>
            <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {t('1. Appliance Type', '١. نوع الجهاز')}
            </label>

            <select
              value={newTypeId}
              onChange={(e) => handleTypeChange(e.target.value as ApplianceTypeId)}
              className="w-full px-3.5 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {APPLIANCE_TYPES.map((item) => (
                <option key={item.id} value={item.id}>
                  {lang === 'ar'
                    ? `${item.nameAr} (${item.nameEn})`
                    : `${item.nameEn} (${item.nameAr})`}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Brand */}
          <div>
            <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {t('2. Brand (Egyptian & Global)', '٢. الماركة (المصرية والعالمية)')}
            </label>

            <select
              value={newBrand}
              onChange={(e) => setNewBrand(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Size & Variant */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? `٣. ${selectedTypeConfig.sizeLabelAr}`
                  : `3. ${selectedTypeConfig.sizeLabelEn}`}
              </label>

              <select
                value={newSizeValue}
                onChange={(e) => setNewSizeValue(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {selectedTypeConfig.sizeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'ar' ? opt.labelAr : opt.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {selectedTypeConfig.variants && (
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar'
                    ? selectedTypeConfig.variantLabelAr
                    : selectedTypeConfig.variantLabelEn}
                </label>

                <select
                  value={newVariantValue}
                  onChange={(e) => setNewVariantValue(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border text-sm font-semibold focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {selectedTypeConfig.variants.map((v) => (
                    <option key={v.value} value={v.value}>
                      {lang === 'ar' ? v.labelAr : v.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 4. Quantity & Hours */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {t('4. Quantity (How many?)', '٤. العدد (كام قطعة في البيت؟)')}
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNewQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 rounded-xl border text-base font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  -
                </button>

                <input
                  type="number"
                  min="1"
                  max="200"
                  value={newQuantity}
                  onChange={(e) =>
                    setNewQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="flex-1 text-center py-2.5 rounded-xl border text-sm font-bold font-mono-tabular focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />

                <button
                  type="button"
                  onClick={() => setNewQuantity((q) => Math.min(200, q + 1))}
                  className="w-11 h-11 rounded-xl border text-base font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {t('5. Daily Hours (0–24)', '٥. ساعات التشغيل يومياً')}
              </label>

              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={newHours}
                onChange={(e) =>
                  setNewHours(Math.min(24, Math.max(0, Number(e.target.value) || 0)))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold font-mono-tabular focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />

              <input
                type="range"
                min="0"
                max="24"
                step="0.5"
                value={newHours}
                onChange={(e) => setNewHours(Number(e.target.value))}
                className="w-full mt-2 accent-[var(--accent)]"
              />
            </div>
          </div>

          {/* Live Physics Preview */}
          <div
            className="p-4 rounded-xl border space-y-2"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--accent)' }}>
              <span className="flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                {t('Real-Time Physics Calculation', 'الحساب الفيزيائي الفوري')}
              </span>

              <span className="font-mono-tabular">
                {draftPreview.dailyKwh} kWh/day
              </span>
            </div>

            <div className="text-xs font-mono-tabular space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <div>
                P = {draftPreview.voltage}V × {draftPreview.currentPerUnit}A ×{' '}
                {draftPreview.cosPhi} ={' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  {draftPreview.wattPerUnit} W
                </strong>{' '}
                {t('per unit', 'للقطعة')}
              </div>

              <div>
                E = ({draftPreview.wattPerUnit}W × {newQuantity} × {newHours}h / 1000) ×{' '}
                {draftPreview.dutyCycle} ({t('Duty Cycle', 'معامل الفصل')}) ={' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  {draftPreview.dailyKwh} kWh
                </strong>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>{t('Add Device to Home', 'إضافة الجهاز إلى قائمة البيت')}</span>
          </button>
        </form>

        {/* Right: Home Devices List & Breakdown */}
        <div
          className="lg:col-span-7 rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {t('My Home Appliances', 'قائمة أجهزة منزلي')} ({computedDevices.length})
              </h2>

              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {t(
                  'Edit quantity or hours inline, toggle power, or remove any device.',
                  'عدّل العدد أو الساعات مباشرة، أو أوقف/احذف أي جهاز.'
                )}
              </p>
            </div>

            <span className="text-xs font-mono-tabular font-bold" style={{ color: 'var(--accent)' }}>
              {homeTotals.dailyKwh.toFixed(2)} kWh/day ·{' '}
              {homeTotals.monthlyKwh.toFixed(1)} kWh/mo
            </span>
          </div>

          {computedDevices.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('No appliances added yet', 'لم تضف أي أجهزة بعد')}
              </p>

              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {t(
                  'Use the form on the left to add your fridge, AC, TV, lights, and other home appliances.',
                  'استخدم النموذج لإضافة الثلاجة، التكييف، الشاشة، اللمبات، وبقية أجهزة منزلك.'
                )}
              </p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {computedDevices.map((dev) => (
                <div key={dev.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                          {lang === 'ar' ? dev.nameAr : dev.nameEn}
                        </h3>

                        <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                          · {dev.brand}
                        </span>
                      </div>

                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {lang === 'ar' ? dev.sizeLabelAr : dev.sizeLabelEn}
                        {dev.variantLabelEn &&
                          ` · ${lang === 'ar' ? dev.variantLabelAr : dev.variantLabelEn}`}
                        {' · '}
                        <span className="font-mono-tabular">
                          {dev.wattPerUnit}W · cosφ {dev.cosPhi} · D {dev.dutyCycle}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleDevice(dev.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: dev.enabled
                            ? 'var(--status-success-bg)'
                            : 'var(--bg-elevated)',
                          borderColor: dev.enabled
                            ? 'var(--status-success)'
                            : 'var(--border-subtle)',
                          color: dev.enabled
                            ? 'var(--status-success)'
                            : 'var(--text-muted)',
                        }}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{dev.enabled ? t('ON', 'يعمل') : t('OFF', 'متوقف')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteDevice(dev.id)}
                        aria-label={t('Delete appliance', 'حذف الجهاز')}
                        className="p-2 rounded-lg border cursor-pointer hover:opacity-75"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--status-danger)',
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Controls & Share Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center pt-1">
                    <label className="text-xs flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                      <span>{t('Qty:', 'العدد:')}</span>

                      <input
                        type="number"
                        min="1"
                        max="200"
                        value={dev.quantity}
                        onChange={(e) =>
                          handleUpdateDeviceField(
                            dev.id,
                            'quantity',
                            Number(e.target.value)
                          )
                        }
                        className="w-16 px-2 py-1.5 rounded-lg border text-xs font-bold font-mono-tabular"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </label>

                    <label className="text-xs flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                      <span>{t('Hrs/d:', 'ساعة/يوم:')}</span>

                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.5"
                        value={dev.hoursPerDay}
                        onChange={(e) =>
                          handleUpdateDeviceField(
                            dev.id,
                            'hoursPerDay',
                            Number(e.target.value)
                          )
                        }
                        className="w-16 px-2 py-1.5 rounded-lg border text-xs font-bold font-mono-tabular"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </label>

                    <div className="text-xs font-mono-tabular" style={{ color: 'var(--text-primary)' }}>
                      <strong>{dev.dailyKwh.toFixed(2)}</strong> kWh/d (
                      {dev.monthlyKwh.toFixed(1)}/mo)
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono-tabular font-bold">
                        <span style={{ color: 'var(--text-muted)' }}>
                          {t('Share', 'النسبة')}
                        </span>

                        <span style={{ color: 'var(--accent)' }}>
                          {dev.sharePercent}%
                        </span>
                      </div>

                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: 'var(--bg-elevated)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, dev.sharePercent)}%`,
                            backgroundColor: 'var(--accent)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};