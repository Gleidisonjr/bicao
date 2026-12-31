import { View } from 'react-native';
import { setLang, useT } from '@/i18n';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Choice, Screen, Section, T, Toggle } from '@/ui/kit';
import { C } from '@/ui/theme';

export default function Options() {
  const { t, lang } = useT();
  const { haptics, sound } = usePrefs();
  return (
    <Screen title={t('options')}>
      <Section title={t('language')}>
        <Choice
          value={lang}
          onChange={setLang}
          options={[
            { value: 'pt', label: 'Português' },
            { value: 'en', label: 'English' },
          ]}
        />
      </Section>
      <Toggle label={t('sound')} value={sound} onChange={(v) => setPrefs({ sound: v })} />
      <Toggle label={t('haptics')} value={haptics} onChange={(v) => setPrefs({ haptics: v })} />
      <View style={{ gap: 10 }}>
        <T color={C.muted}>{t('about')}</T>
        <T v="small">{t('privacy')}</T>
        <T v="small">{t('credits')}</T>
      </View>
    </Screen>
  );
}
