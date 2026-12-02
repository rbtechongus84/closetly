// Closetly design tokens: cream, white, gold and blush.
export const colors = {
  cream: '#FBF6EF',
  creamDeep: '#F4EADC',
  white: '#FFFFFF',
  gold: '#B8924A',
  goldSoft: '#E9D9B4',
  blush: '#F3D6D8',
  blushDeep: '#D99AA2',
  cocoa: '#3B2E2A',
  cocoaSoft: '#7A6A62',
  line: '#EADFD0',
  danger: '#B5474F',
  success: '#5E8C6A',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  displayBold: 'PlayfairDisplay_700Bold',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
} as const;

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const shadow = {
  shadowColor: '#7A5A3A',
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;
