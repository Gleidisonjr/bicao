import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { getPrefs } from '@/store/prefs';
import { play } from './sound';

const on = () => Platform.OS !== 'web' && getPrefs().haptics;
/** Retorno de toque: vibração no celular e som. */
export const buzz = {
  tap: () => void (play('tap'), on() && Haptics.selectionAsync().catch(() => {})),
  open: () => void (play('open'), on() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})),
  good: () => void (on() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})),
  bad: () => void (on() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})),
};
