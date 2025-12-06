import { Platform } from 'react-native';

// Workshop Color Palette - Tema Bengkel Motor
export const WorkshopColors = {
  // Primary Colors
  primary: '#FF6B35',      // Orange - Energi & Action
  primaryDark: '#E55A2B',   // Dark Orange
  secondary: '#004E89',    // Blue - Kepercayaan & Profesional
  secondaryDark: '#003B6B', // Dark Blue

  // Accent Colors
  accent: '#FFD23F',       // Yellow - Perhatian & Warning
  success: '#4CAF50',      // Green - Success & Complete
  error: '#F44336',        // Red - Error & Danger
  warning: '#FF9800',      // Orange - Warning

  // Neutral Colors
  background: '#F5F5F5',   // Light Gray Background
  surface: '#FFFFFF',      // White Surface
  text: '#212121',         // Dark Gray Text
  textSecondary: '#757575', // Light Gray Text
  border: '#E0E0E0',       // Border Color

  // Status Colors
  statusNew: '#2196F3',         // Blue
  statusInProgress: '#FF9800',   // Orange
  statusWaiting: '#9C27B0',     // Purple
  statusCompleted: '#4CAF50',   // Green
  statusPickedUp: '#607D8B',    // Gray

  // Additional Colors
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#FF6B35',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#FF6B35',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#FFD23F',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#FFD23F',
  },
} as const;

// Legacy Colors for compatibility
export const Colors = {
  light: WorkshopColors.light,
  dark: WorkshopColors.dark,
} as const;

// Typography
export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// Border Radius
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
} as const;

// Shadows
export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
    },
    android: {
      elevation: 2,
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    android: {
      elevation: 4,
    },
  }),
  lg: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
    },
    android: {
      elevation: 8,
    },
  }),
} as const;

// Status Colors Map
export const StatusColors = {
  new: WorkshopColors.statusNew,
  in_progress: WorkshopColors.statusInProgress,
  waiting_parts: WorkshopColors.statusWaiting,
  completed: WorkshopColors.statusCompleted,
  picked_up: WorkshopColors.statusPickedUp,
  cancelled: WorkshopColors.error,
  pending: WorkshopColors.warning,
  partial: WorkshopColors.statusInProgress,
  paid: WorkshopColors.success,
  overpaid: WorkshopColors.accent,
  low: WorkshopColors.warning,
  medium: WorkshopColors.statusInProgress,
  high: WorkshopColors.error,
} as const;

// Payment Method Icons
export const PaymentMethodIcons = {
  cash: '💵',
  transfer: '🏦',
  credit_card: '💳',
  e_wallet: '📱',
} as const;

// Service Type Labels
export const ServiceTypeLabels = {
  general_service: 'Service Umum',
  oil_change: 'Ganti Oli',
  tune_up: 'Tune Up',
  repair: 'Perbaikan',
  other: 'Lainnya',
} as const;

// Service Status Labels
export const ServiceStatusLabels = {
  new: 'Baru',
  in_progress: 'Diproses',
  waiting_parts: 'Menunggu Suku Cadang',
  completed: 'Selesai',
  picked_up: 'Diambil',
  cancelled: 'Dibatalkan',
} as const;

// Unit Labels
export const UnitLabels = {
  pcs: 'Pcs',
  liter: 'Liter',
  set: 'Set',
  kg: 'Kg',
  meter: 'Meter',
  bottle: 'Botol',
  can: 'Kaleng',
  pack: 'Pack',
} as const;

// Part Categories
export const PartCategories = [
  'Oli',
  'Ban',
  'Aki',
  'Kampas Rem',
  'Rantai',
  'Busi',
  'Filter',
  'Lampu',
  'Spare Part',
  'Aksesoris',
  'Lainnya',
] as const;

// Motorcycle Brands
export const MotorcycleBrands = [
  'Honda',
  'Yamaha',
  'Suzuki',
  'Kawasaki',
  'TVS',
  'Bajaj',
  'Vespa',
  'KTM',
  'Harley Davidson',
  'Lainnya',
] as const;

// Service Types
export const ServiceTypes = [
  { value: 'general_service', label: 'Service Umum' },
  { value: 'oil_change', label: 'Ganti Oli' },
  { value: 'tune_up', label: 'Tune Up' },
  { value: 'repair', label: 'Perbaikan' },
  { value: 'other', label: 'Lainnya' },
] as const;

// Payment Methods
export const PaymentMethods = [
  { value: 'cash', label: 'Tunai', icon: '💵' },
  { value: 'transfer', label: 'Transfer Bank', icon: '🏦' },
  { value: 'credit_card', label: 'Kartu Kredit', icon: '💳' },
  { value: 'e_wallet', label: 'E-Wallet', icon: '📱' },
] as const;

// Priority Levels
export const PriorityLevels = [
  { value: 'low', label: 'Rendah', color: WorkshopColors.success },
  { value: 'medium', label: 'Menengah', color: WorkshopColors.statusInProgress },
  { value: 'high', label: 'Tinggi', color: WorkshopColors.error },
] as const;

// Default App Settings
export const DefaultSettings = {
  currency: 'IDR',
  currencySymbol: 'Rp',
  taxRate: 0.11, // 11% PPN
  timezone: 'Asia/Jakarta',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: 'HH:mm',
  language: 'id',
  theme: 'light',
  notifications: true,
  autoBackup: true,
  backupInterval: 7, // days
} as const;

// Animation Configs
export const Animations = {
  spring: {
    tension: 100,
    friction: 8,
  },
  timing: {
    duration: 300,
    easing: 'easeInOut',
  },
} as const;

// Layout Constants
export const Layout = {
  screenPadding: Spacing.md,
  cardPadding: Spacing.md,
  headerHeight: 60,
  tabBarHeight: 60,
  buttonHeight: 48,
  inputHeight: 48,
  maxContentWidth: 1200,
} as const;
