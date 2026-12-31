import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { getPrefs } from '@/store/prefs';

const on = () => Platform.OS !== 'web' && getPrefs().haptics;
export const buzz = {
  tap: () => void (on() && Haptics.selectionAsync().catch(() => {})),
  open: () => void (on() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})),
  good: () => void (on() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})),
  bad: () => void (on() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})),
};
