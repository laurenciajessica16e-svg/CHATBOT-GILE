import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import Head from 'expo-router/head';
import { useFonts } from 'expo-font';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { DMSans_400Regular, DMSans_700Bold, DMSans_800ExtraBold } from '@expo-google-fonts/dm-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../../global.css';

// Suppress specific React Native Web warnings from third-party libraries (react-native-gifted-charts, react-native-svg)
if (Platform.OS === 'web') {
  const originalWarn = console.warn;
  const originalError = console.error;

  console.warn = (...args) => {
    const msg = args.map(a => String(a)).join(' ');
    if (
      msg.includes('props.pointerEvents is deprecated') ||
      msg.includes('TouchableMixin is deprecated')
    ) {
      return;
    }
    originalWarn(...args);
  };

  console.error = (...args) => {
    const msg = args.map(a => String(a)).join(' ');
    if (
      msg.includes('transform-origin') ||
      msg.includes('onStartShouldSetResponder') ||
      msg.includes('onResponder') ||
      msg.includes('onPressOut')
    ) {
      return;
    }
    originalError(...args);
  };
}

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    DMSerifDisplay_400Regular,
    DMSans_400Regular,
    DMSans_700Bold,
    DMSans_800ExtraBold,
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Head>
        <title>MindSpace AI - Asisten Kesehatan Mental Berbasis AI</title>
        <meta name="description" content="Platform kesehatan mental berbasis AI untuk chat suportif, pelacakan mood, dashboard emosi, rekomendasi psikolog, dan dukungan krisis." />
      </Head>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  );
}
