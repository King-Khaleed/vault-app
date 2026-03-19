export const COLORS = {
  background: '#0A0A0F',
  card: '#13131A',
  cardElevated: '#1A1A24',
  accent: '#6C63FF',
  accentSoft: '#6C63FF20',
  accentGlow: '#6C63FF40',
  success: '#00D4AA',
  successSoft: '#00D4AA20',
  danger: '#FF6B6B',
  dangerSoft: '#FF6B6B20',
  warning: '#FFB547',
  warningSoft: '#FFB54720',
  textPrimary: '#FFFFFF',
  textSecondary: '#8A8A9A',
  textMuted: '#3A3A4A',
  border: '#1E1E2E',
  borderLight: '#2A2A3A',
  white: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.6)',
};

export const FONTS = {
  regular: { fontWeight: '400' as const },
  medium: { fontWeight: '500' as const },
  semiBold: { fontWeight: '600' as const },
  bold: { fontWeight: '700' as const },
  extraBold: { fontWeight: '800' as const },
};

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  borderRadius: 16,
  borderRadiusLg: 24,
  borderRadiusSm: 8,
};

export const CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Education',
  'Others',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Others',
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  Food: '🍔',
  Transport: '🚗',
  Bills: '💡',
  Shopping: '🛍️',
  Health: '❤️',
  Entertainment: '🎬',
  Education: '📚',
  Others: '📦',
  Salary: '💼',
  Freelance: '💻',
  Business: '🏢',
  Investment: '📈',
};

export const GOAL_EMOJIS = ['🏠', '🚗', '✈️', '💍', '📱', '💻', '🎓', '👶', '🏖️', '💰', '🎯', '🌟'];