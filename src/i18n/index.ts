import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import type { L, Lang } from '@/game/types';
import { getPrefs, setPrefs } from '@/store/prefs';
import en from './en';
import pt from './pt';

i18n.use(initReactI18next).init({
  resources: { pt: { translation: pt }, en: { translation: en } },
  lng: 'pt',
  fallbackLng: 'pt',
  interpolation: { escapeValue: false },
  initAsync: false,
});

/** Português é o padrão; inglês entra se o aparelho estiver em inglês ou se a pessoa escolher. */
export function applyLang() {
  const lang = getPrefs().lang ?? (getLocales()[0]?.languageCode === 'en' ? 'en' : 'pt');
  i18n.changeLanguage(lang);
}
export function setLang(lang: Lang) {
  setPrefs({ lang });
  i18n.changeLanguage(lang);
}
export function useT() {
  const { t, i18n: inst } = useTranslation();
  const lang: Lang = inst.language === 'en' ? 'en' : 'pt';
  return { t, lang, l: (x?: L) => (x ? x[lang] : '') };
}
