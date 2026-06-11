import { StyleSheet } from 'react-native';

export const typography = StyleSheet.create({
  'display-hero': {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 48,
    lineHeight: 52,
  },
  'display-stat': {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 38,
  },
  'headline-lg': {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 24,
    lineHeight: 30,
  },
  'headline-md': {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 18,
    lineHeight: 25,
  },
  'body-lead': {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 28,
  },
  'body-md': {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  'label-bold': {
    fontFamily: 'DMSans_700Bold',
    fontSize: 13,
    letterSpacing: 0.3,
  },
  'micro-label': {
    fontFamily: 'DMSans_800ExtraBold',
    fontSize: 11,
    letterSpacing: 1,
  },
});
