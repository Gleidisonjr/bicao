import { BagelFatOne_400Regular } from '@expo-google-fonts/bagel-fat-one/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { Figtree_800ExtraBold } from '@expo-google-fonts/figtree/800ExtraBold';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { applyLang } from '@/i18n';
import { loadPrefs } from '@/store/prefs';
import { C } from '@/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [fonts, fontError] = useFonts({
    BagelFatOne_400Regular,
    Figtree_500Medium,
    Figtree_700Bold,
    Figtree_800ExtraBold,
    ...Icon.font,
  });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    loadPrefs().finally(() => {
      applyLang();
      setLoaded(true);
    });
  }, []);
  const ready = loaded && (fonts || !!fontError);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade' }}>
        <Stack.Screen name="local/round" options={{ gestureEnabled: false }} />
        <Stack.Screen name="online/room" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
