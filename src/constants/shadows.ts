import { Platform, StyleSheet } from 'react-native';

export const shadows = StyleSheet.create({
  shadowCard: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
      },
    }),
  },
  shadowPrimary: {
    ...Platform.select({
      ios: {
        shadowColor: '#4a9b8e',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0px 4px 12px rgba(74, 155, 142, 0.4)',
      },
    }),
  },
  shadowCrisis: {
    ...Platform.select({
      ios: {
        shadowColor: '#C53030',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0px 4px 12px rgba(197, 48, 48, 0.4)',
      },
    }),
  },
});
