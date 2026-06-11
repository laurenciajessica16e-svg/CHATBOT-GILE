/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary Brand
        primary: '#00685c',
        'on-primary': '#ffffff',
        'primary-container': '#2d8175',
        'on-primary-container': '#f4fffb',
        'inverse-primary': '#85d5c7',

        // Background & Surface
        background: '#e5fff8',
        surface: '#e5fff8',
        'surface-white': '#FFFFFF',
        'surface-container': '#d5f4ec',
        'surface-container-low': '#dbfaf2',
        'surface-container-high': '#d0efe7',
        'surface-container-highest': '#cae9e1',
        'sage-tint': '#EFF7F4',

        // Text
        'on-surface': '#03201b',
        'on-surface-variant': '#3e4946',
        outline: '#6e7976',
        'outline-variant': '#bec9c5',

        // Emotional Accent Colors
        'anxiety-red': '#E53E3E',
        'energy-blue': '#63B3ED',
        'social-purple': '#A07BC0',
        'crisis-crimson': '#C53030',
        'warning-orange': '#F6AD55',

        // Error
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error': '#ffffff',
      },
      fontFamily: {
        'display-hero': ['DMSerifDisplay_400Regular'],
        'display-stat': ['DMSerifDisplay_400Regular'],
        'headline-lg': ['DMSerifDisplay_400Regular'],
        'headline-md': ['DMSerifDisplay_400Regular'],
        'body-lead': ['DMSans_400Regular'],
        'body-md': ['DMSans_400Regular'],
        'label-bold': ['DMSans_700Bold'],
        'micro-label': ['DMSans_800ExtraBold'],
      },
      fontSize: {
        'display-hero': ['48px', { lineHeight: '52px' }],
        'display-stat': ['34px', { lineHeight: '38px', fontWeight: '900' }],
        'headline-lg': ['24px', { lineHeight: '30px' }],
        'headline-md': ['18px', { lineHeight: '25px' }],
        'body-lead': ['16px', { lineHeight: '28px' }],
        'body-md': ['14px', { lineHeight: '22px' }],
        'label-bold': ['13px', { letterSpacing: '0.3px' }],
        'micro-label': ['11px', { letterSpacing: '1px' }],
      },
      borderRadius: {
        sm: '4px',
        md: '12px',
        lg: '18px',
        xl: '24px',
        modal: '32px',
        full: '9999px',
        chatBubbleSent: '22px', // Specific corners handled in styles
        chatBubbleReceived: '22px',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '36px',
      },
    },
  },
  plugins: [],
}
