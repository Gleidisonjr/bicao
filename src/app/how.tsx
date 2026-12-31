import { View } from 'react-native';
import { useT } from '@/i18n';
import { Screen, T, Ticket } from '@/ui/kit';
import { C } from '@/ui/theme';

export default function How() {
  const { t } = useT();
  const steps = t('howSteps', { returnObjects: true }) as [string, string][];
  return (
    <Screen title={t('how')}>
      <Ticket top={<T v="title" color={C.ink}>{t('tagline')}</T>}>
        {steps.map(([title, text], i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
            <T v="show" color={C.beakDark} style={{ width: 30, fontSize: 32, lineHeight: 36 }}>
              {i + 1}
            </T>
            <View style={{ flex: 1 }}>
              <T v="strong" color={C.ink} style={{ fontSize: 18 }}>
                {title}
              </T>
              <T color={C.inkSoft}>{text}</T>
            </View>
          </View>
        ))}
      </Ticket>
      <T>{t('howQuestion')}</T>
      <T>{t('howDraw')}</T>
      <T>{t('howRoles')}</T>
      <T color={C.muted}>{t('howScore')}</T>
    </Screen>
  );
}
