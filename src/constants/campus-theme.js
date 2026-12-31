export const COLORS = {
  primary: '#0F4C4C',
  primaryDark: '#0A3335',
  primaryLight: '#176666',
  primarySoft: '#E6F2F1',
  primaryBorder: '#B7D7D5',

  accent: '#D97706',
  accentSoft: '#FEF3C7',
  accentBorder: '#FCD34D',
  accentText: '#92400E',

  background: '#F6F7F4',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F2EE',
  border: '#E2E6E0',
  borderStrong: '#CFD6CC',

  text: '#111C1C',
  textSecondary: '#516161',
  textMuted: '#7E8E8D',
  textOnPrimary: '#FFFFFF',
  textOnPrimaryMuted: '#CBE2E0',

  lostBg: '#FFF1F2',
  lostBorder: '#FECDD3',
  lostText: '#BE123C',

  foundBg: '#ECFDF5',
  foundBorder: '#A7F3D0',
  foundText: '#047857',

  openBg: '#F0FDFA',
  openBorder: '#99F6E4',
  openText: '#0F766E',

  returnedBg: '#F1F5F9',
  returnedBorder: '#CBD5E1',
  returnedText: '#334155',

  pendingBg: '#FFFBEB',
  pendingBorder: '#FDE68A',
  pendingText: '#B45309',

  approvedBg: '#ECFDF5',
  approvedBorder: '#A7F3D0',
  approvedText: '#047857',

  rejectedBg: '#FFF1F2',
  rejectedBorder: '#FECDD3',
  rejectedText: '#BE123C',

  danger: '#BE123C',
  dangerSoft: '#FFF1F2',
  dangerBorder: '#FECDD3',

  overlay: 'rgba(10, 28, 28, 0.58)',
};

export const GRADIENTS = {
  brand: ['#0A3335', '#0F4C4C', '#176666'],
  header: ['#0A3335', '#0F4C4C'],
  accentButton: ['#0F4C4C', '#176666'],
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#0A2525',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#0A2525',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  fab: {
    shadowColor: '#0A3335',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
};

export const CATEGORY_ICON_NAMES = {
  'ID Card': 'card-outline',
  Wallet: 'wallet-outline',
  Keys: 'key-outline',
  Phone: 'phone-portrait-outline',
  Bag: 'briefcase-outline',
  Other: 'cube-outline',
};

export function getCategoryIonicon(category) {
  return CATEGORY_ICON_NAMES[category] || 'cube-outline';
}
