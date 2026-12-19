import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import {
  computeAppliancePhysics,
  calculateEgyptianTariff,
} from '../data/appliancesCatalog';

import type {
  ThemeMode,
  LanguageMode,
  PageId,
  UserProfile,
  SimulationState,
  NotificationItem,
  HomeApplianceDraft,
} from '../types';

import { apiFetch, setMemoryAuthToken } from '../lib/api';

import {
  fetchSupabaseTheme,
  saveSupabaseTheme,
  isSupabaseConfigured,
} from '../lib/supabase';

interface ToastState {
  id: number;
  title: string;
  message: string;
  variant: 'success' | 'error' | 'info';
}

interface SaveHomeSimulationPayload {
  homeDevices: HomeApplianceDraft[];
  cardBalance: number;
  initialCardBalance: number;
}

interface LiveTelemetry {
  voltage: number;
  current: number;
  power: number;
  hourlyCost: number;
}

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  lang: LanguageMode;
  setLang: (next: LanguageMode) => void;
  t: (en: string, ar: string) => string;

  page: PageId;
  navigate: (next: PageId) => void;

  user: UserProfile | null;
  authLoading: boolean;

  login: (email: string, password: string) => Promise<void>;

  signup: (payload: {
    name: string;
    email: string;
    phone: string;
    city: string;
    password: string;
  }) => Promise<void>;

  logout: () => Promise<void>;
  updateProfile: (payload: Partial<UserProfile>) => Promise<void>;

  simulation: SimulationState | null;
  refreshSimulation: () => Promise<void>;

  saveHomeSimulation: (
    payload: SaveHomeSimulationPayload
  ) => Promise<void>;

  runSimulation: (payload: {
    device: string;
    voltage: number;
    current: number;
    efficiency: number;
    status: 'ON' | 'OFF';
    operatingHours?: number;
    daysPerMonth?: number;
  }) => Promise<void>;

  liveMeterOn: boolean;
  setLiveMeterOn: (value: boolean) => void;
  liveConsumedKwh: number;
  liveElapsedTicks: number;
  liveTelemetry: LiveTelemetry;

  notifications: NotificationItem[];
  deleteNotification: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  resetNotifications: () => Promise<void>;

  toast: ToastState | null;

  showToast: (
    title: string,
    message: string,
    variant?: 'success' | 'error' | 'info'
  ) => void;

  clientKeyId: string;
}

const AppContext = createContext<AppContextValue | null>(null);

const VALID_PAGES: PageId[] = [
  'home',
  'recover',
  'dashboard',
  'analysis',
  'simulation',
  'pricing',
  'about',
  'notifications',
  'profile',
];

function getInitialPage(): PageId {
  const hash = window.location.hash
    .replace('#/', '')
    .replace('#', '') as PageId;

  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function getOrCreateClientKeyId(): string {
  const storageKey = 'smartpower_client_key';

  try {
    let existing = window.localStorage.getItem(storageKey);

    if (!existing) {
      existing = `guest_${crypto.randomUUID()}`;
      window.localStorage.setItem(storageKey, existing);
    }

    return existing;
  } catch {
    return 'guest_default';
  }
}

export const AppProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [clientKeyId] = useState<string>(() =>
    getOrCreateClientKeyId()
  );

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const cached = window.localStorage.getItem(
        'smartpower_theme'
      ) as ThemeMode | null;

      if (
        cached === 'light' ||
        cached === 'dark' ||
        cached === 'sunset'
      ) {
        return cached;
      }
    } catch {
      // ignore
    }

    return 'dark';
  });

  const [lang, setLangState] = useState<LanguageMode>(() => {
    try {
      const cached = window.localStorage.getItem(
        'smartpower_lang'
      ) as LanguageMode | null;

      if (cached === 'en' || cached === 'ar') {
        return cached;
      }
    } catch {
      // ignore
    }

    return 'en';
  });

  const [page, setPage] = useState<PageId>(getInitialPage);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [simulation, setSimulation] =
    useState<SimulationState | null>(null);

  const simulationRef = useRef<SimulationState | null>(null);

  const [liveMeterOn, setLiveMeterOn] = useState(false);
  const [liveConsumedKwh, setLiveConsumedKwh] = useState(0);
  const [liveElapsedTicks, setLiveElapsedTicks] = useState(0);

  const [liveTelemetry, setLiveTelemetry] =
    useState<LiveTelemetry>({
      voltage: 0,
      current: 0,
      power: 0,
      hourlyCost: 0,
    });

  const telemetryPhaseRef = useRef(0);

  const [notifications, setNotifications] =
    useState<NotificationItem[]>([]);

  const [toast, setToast] = useState<ToastState | null>(null);

  // Keep the latest simulation available to the timer.
  simulationRef.current = simulation;

  const showToast = useCallback(
    (
      title: string,
      message: string,
      variant: 'success' | 'error' | 'info' = 'success'
    ) => {
      const id = Date.now();

      setToast({ id, title, message, variant });

      window.setTimeout(() => {
        setToast((curr) =>
          curr && curr.id === id ? null : curr
        );
      }, 3600);
    },
    []
  );

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove(
      'theme-light',
      'theme-dark',
      'theme-sunset',
      'dark'
    );

    root.classList.add(`theme-${theme}`);

    if (theme === 'dark' || theme === 'sunset') {
      root.classList.add('dark');
    }

    try {
      window.localStorage.setItem('smartpower_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;

    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';

    try {
      window.localStorage.setItem('smartpower_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    const onHashChange = () => {
      setPage(getInitialPage());
    };

    window.addEventListener('hashchange', onHashChange);

    return () =>
      window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next: PageId) => {
    setPage(next);
    window.location.hash = `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const t = useCallback(
    (en: string, ar: string) =>
      lang === 'ar' ? ar : en,
    [lang]
  );

  const activePrefKey = user?.id || clientKeyId;

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);

      apiFetch('/api/preferences', {
        method: 'PUT',
        body: JSON.stringify({
          userId: activePrefKey,
          theme: next,
          lang,
        }),
      }).catch(() => {});

      if (isSupabaseConfigured) {
        saveSupabaseTheme(activePrefKey, next).catch(() => {});
      }
    },
    [activePrefKey, lang]
  );

  const setLang = useCallback(
    (next: LanguageMode) => {
      setLangState(next);

      apiFetch('/api/preferences', {
        method: 'PUT',
        body: JSON.stringify({
          userId: activePrefKey,
          theme,
          lang: next,
        }),
      }).catch(() => {});
    },
    [activePrefKey, theme]
  );

  const refreshSimulation = useCallback(async () => {
    try {
      const data = await apiFetch<SimulationState>(
        '/api/energy/state'
      );

      setSimulation(data);
    } catch {
      // ignore
    }
  }, []);

  const saveHomeSimulation = useCallback(
    async (payload: SaveHomeSimulationPayload) => {
      const updated = await apiFetch<SimulationState>(
        '/api/energy/home',
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );

      setSimulation((current) => {
        const next = {
          ...current,
          ...updated,
          homeDevices: updated.homeDevices ?? payload.homeDevices,
          cardBalance:
            updated.cardBalance ?? payload.cardBalance,
          initialCardBalance:
            updated.initialCardBalance ??
            payload.initialCardBalance,
        };

        simulationRef.current = next as SimulationState;
        return next as SimulationState;
      });
    },
    []
  );

  // Live meter timer + dynamic telemetry.
  // It keeps running when the user navigates between pages.
  useEffect(() => {
    if (!liveMeterOn) return;

    const currentSimulation = simulationRef.current;

    if (!currentSimulation) return;

    const devices = currentSimulation.homeDevices ?? [];

    const enabledDevices = devices.filter(
      (device) => device.enabled
    );

    const dailyKwh = enabledDevices.reduce((total, device) => {
      const physics = computeAppliancePhysics(device);
      return total + physics.dailyKwh;
    }, 0);

    const monthlyKwh = Number((dailyKwh * 30).toFixed(2));
    const tariff = calculateEgyptianTariff(monthlyKwh);

    const basePower = enabledDevices.reduce((total, device) => {
      const physics = computeAppliancePhysics(device);
      return total + physics.effectiveWattsTotal;
    }, 0);

    const baseCurrent = enabledDevices.reduce((total, device) => {
      const physics = computeAppliancePhysics(device);
      return total + physics.currentPerUnit * device.quantity;
    }, 0);

    const baseVoltage =
      enabledDevices.length > 0
        ? enabledDevices.reduce((total, device) => {
            const physics = computeAppliancePhysics(device);
            return total + physics.voltage;
          }, 0) / enabledDevices.length
        : 0;

    const energyStep = dailyKwh * 0.03;
    const costStep = tariff.dailyCost * 0.03;

    if (energyStep <= 0 || costStep <= 0) return;

    const timer = window.setInterval(() => {
      const latest = simulationRef.current;

      if (!latest) {
        setLiveMeterOn(false);
        return;
      }

      const currentBalance = latest.cardBalance ?? 0;

      if (currentBalance <= 0) {
        setLiveMeterOn(false);
        return;
      }

      // Small simulated meter fluctuations.
      telemetryPhaseRef.current += 0.7;

      const phase = telemetryPhaseRef.current;

      const powerFactor = 1 + Math.sin(phase) * 0.06;
      const voltageFactor = 1 + Math.sin(phase * 0.65) * 0.015;

      const liveVoltage = Number(
        (baseVoltage * voltageFactor).toFixed(1)
      );

      const livePower = Math.max(
        0,
        Math.round(basePower * powerFactor)
      );

      const liveCurrent = Number(
        (baseCurrent * powerFactor).toFixed(2)
      );

      const liveHourlyCost = Number(
        ((livePower / 1000) * tariff.effectiveRate).toFixed(3)
      );

      setLiveTelemetry({
        voltage: liveVoltage,
        current: liveCurrent,
        power: livePower,
        hourlyCost: liveHourlyCost,
      });

      const nextBalance = Math.max(
        0,
        Number((currentBalance - costStep).toFixed(2))
      );

      const nextSimulation: SimulationState = {
        ...latest,
        cardBalance: nextBalance,
      };

      simulationRef.current = nextSimulation;
      setSimulation(nextSimulation);

      setLiveConsumedKwh((previous) =>
        Number((previous + energyStep).toFixed(4))
      );

      setLiveElapsedTicks((previous) => previous + 1);

      // Save the updated balance to MySQL.
      apiFetch<SimulationState>('/api/energy/home', {
        method: 'PUT',
        body: JSON.stringify({
          homeDevices: latest.homeDevices ?? [],
          cardBalance: nextBalance,
          initialCardBalance: latest.initialCardBalance ?? 0,
        }),
      }).catch(() => {});

      if (nextBalance <= 0) {
        setLiveMeterOn(false);
      }
    }, 2000);

    return () => window.clearInterval(timer);
  }, [liveMeterOn, simulation?.homeDevices]);

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await apiFetch<{
        notifications: NotificationItem[];
      }>('/api/notifications');

      setNotifications(data.notifications);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const me = await apiFetch<{
          user: UserProfile | null;
          token?: string;
        }>('/api/auth/me');

        if (mounted && me.user) {
          setUser(me.user);

          if (me.token) {
            setMemoryAuthToken(me.token);
          }
        }

        const prefKey = me.user?.id || clientKeyId;

        if (isSupabaseConfigured) {
          const supaTheme = await fetchSupabaseTheme(prefKey);

          if (mounted && supaTheme) {
            setThemeState(supaTheme);
          }
        } else {
          const pref = await apiFetch<{
            theme?: ThemeMode;
            lang?: LanguageMode;
          }>(
            `/api/preferences?userId=${encodeURIComponent(
              prefKey
            )}`
          );

          if (
            mounted &&
            pref.theme &&
            ['light', 'dark', 'sunset'].includes(pref.theme)
          ) {
            setThemeState(pref.theme);
          }

          if (
            mounted &&
            pref.lang &&
            ['en', 'ar'].includes(pref.lang)
          ) {
            setLangState(pref.lang);
          }
        }
      } catch {
        // ignore
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }

      await Promise.all([
        refreshSimulation(),
        refreshNotifications(),
      ]);
    }

    init();

    return () => {
      mounted = false;
    };
  }, [
    clientKeyId,
    refreshNotifications,
    refreshSimulation,
  ]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiFetch<{
        user: UserProfile;
        token: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      setMemoryAuthToken(res.token);
      setUser(res.user);

      showToast(
        t('Welcome back', 'مرحباً بعودتك'),
        t(
          `Signed in as ${res.user.name}`,
          `تم تسجيل الدخول باسم ${res.user.name}`
        )
      );

      navigate('dashboard');
    },
    [navigate, showToast, t]
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      city: string;
      password: string;
    }) => {
      const res = await apiFetch<{
        user: UserProfile;
        token: string;
      }>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setMemoryAuthToken(res.token);
      setUser(res.user);

      showToast(
        t('Account created', 'تم إنشاء الحساب'),
        t(
          `Welcome to SmartPower, ${res.user.name}`,
          `أهلاً بك في سمارت باور، ${res.user.name}`
        )
      );

      navigate('profile');
    },
    [navigate, showToast, t]
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/auth/logout', {
      method: 'POST',
    }).catch(() => {});

    setMemoryAuthToken(null);
    setUser(null);
    setLiveMeterOn(false);

    showToast(
      t('Signed out', 'تم تسجيل الخروج'),
      t(
        'Your session has been closed.',
        'تم إغلاق جلستك بأمان.'
      ),
      'info'
    );

    navigate('home');
  }, [navigate, showToast, t]);

  const updateProfile = useCallback(
    async (payload: Partial<UserProfile>) => {
      const res = await apiFetch<{ user: UserProfile }>(
        '/api/profile',
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );

      setUser(res.user);

      showToast(
        t('Profile saved', 'تم حفظ الملف الشخصي'),
        t(
          'Your account settings have been updated.',
          'تم تحديث بيانات حسابك بنجاح.'
        )
      );
    },
    [showToast, t]
  );

  const runSimulation = useCallback(
    async (payload: {
      device: string;
      voltage: number;
      current: number;
      efficiency: number;
      status: 'ON' | 'OFF';
      operatingHours?: number;
      daysPerMonth?: number;
    }) => {
      const updated = await apiFetch<SimulationState>(
        '/api/energy/simulate',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );

      simulationRef.current = updated;
      setSimulation(updated);
      await refreshNotifications();
    },
    [refreshNotifications]
  );

  const deleteNotification = useCallback(
    async (id: string) => {
      const res = await apiFetch<{
        notifications: NotificationItem[];
      }>(
        `/api/notifications/${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      );

      setNotifications(res.notifications);
    },
    []
  );

  const clearNotifications = useCallback(async () => {
    const res = await apiFetch<{
      notifications: NotificationItem[];
    }>('/api/notifications', {
      method: 'DELETE',
    });

    setNotifications(res.notifications);
  }, []);

  const resetNotifications = useCallback(async () => {
    const res = await apiFetch<{
      notifications: NotificationItem[];
    }>('/api/notifications/reset', {
      method: 'POST',
    });

    setNotifications(res.notifications);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        lang,
        setLang,
        t,
        page,
        navigate,
        user,
        authLoading,
        login,
        signup,
        logout,
        updateProfile,
        simulation,
        refreshSimulation,
        saveHomeSimulation,
        runSimulation,
        liveMeterOn,
        setLiveMeterOn,
        liveConsumedKwh,
        liveElapsedTicks,
        liveTelemetry,
        notifications,
        deleteNotification,
        clearNotifications,
        resetNotifications,
        toast,
        showToast,
        clientKeyId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);

  if (!ctx) {
    throw new Error(
      'useApp must be used inside AppProvider'
    );
  }

  return ctx;
}