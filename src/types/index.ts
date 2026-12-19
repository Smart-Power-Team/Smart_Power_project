import type { ApplianceTypeId } from '../data/appliancesCatalog';
// App / UI


export type ThemeMode = 'light' | 'dark' | 'sunset';

export type LanguageMode = 'en' | 'ar';

export type PageId =
  | 'home'
  | 'recover'
  | 'dashboard'
  | 'analysis'
  | 'simulation'
  | 'pricing'
  | 'about'
  | 'notifications'
  | 'profile'
  | 'ai-model';

// User

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  about?: string;
  plan?: string;
  avatarUrl?: string;
  createdAt?: string;
}

// Chat

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  direction: 'ltr' | 'rtl';
  createdAt: string;
}

// Home appliance simulation

export interface HomeApplianceDraft {
  id: string;
  typeId: ApplianceTypeId;
  brand: string;
  sizeValue: string;
  variantValue?: string;
  quantity: number;
  hoursPerDay: number;
  enabled: boolean;
}

export interface HomeApplianceItem extends HomeApplianceDraft {
  nameEn: string;
  nameAr: string;
  sizeLabelEn: string;
  sizeLabelAr: string;
  variantLabelEn?: string;
  variantLabelAr?: string;
  isInverter: boolean;
  voltage: number;
  cosPhi: number;
  dutyCycle: number;
  currentPerUnit: number;
  wattPerUnit: number;
  effectiveWattsTotal: number;
  dailyKwh: number;
  monthlyKwh: number;
  sharePercent: number;
}

// Legacy telemetry

export interface SimulationHistoryPoint {
  label: string;
  device: string;
  voltage: number;
  current: number;
  power: number;
  cost: number;
  efficiency: number;
  timestamp?: string | number;
}

// Simulation state

export interface SimulationState {
  homeDevices?: HomeApplianceDraft[];
  cardBalance?: number;
  initialCardBalance?: number;

  device?: string;
  voltage?: number;
  current?: number;
  power?: number;
  efficiency?: number;
  cost?: number;
  status?: 'ON' | 'OFF';

  operatingHours?: number;
  daysPerMonth?: number;

  history?: SimulationHistoryPoint[];
  updatedAt?: string;
}

// Notifications

export interface NotificationItem {
  id: string;
  type: 'warning' | 'success' | 'danger' | 'info';
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  time: string;
  createdAt?: string | number;
  source?: string;
  read?: boolean;
}

// Appliance presets

export interface AppliancePreset {
  id: number;
  name: string;
  nameAr: string;
  voltage: number;
  current: number;
  efficiency: number;
  category: string;
}

// Telemetry

export interface TelemetryPoint {
  timestamp: string;
  label: string;
  voltage: number;
  current: number;
  power: number;
  cost: number;
  efficiency: number;
  device: string;
  status: 'ON' | 'OFF';
}