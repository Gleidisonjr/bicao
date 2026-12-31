import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

/** Abre o compartilhar do celular; no computador, copia. Devolve true se copiou. */
export async function shareText(message: string): Promise<boolean> {
  if (Platform.OS !== 'web') {
    await Share.share({ message }).catch(() => {});
    return false;
  }
  if (typeof navigator !== 'undefined' && 'share' in navigator && /Mobi/.test(navigator.userAgent)) {
    await navigator.share({ text: message }).catch(() => {});
    return false;
  }
  await Clipboard.setStringAsync(message);
  return true;
}
