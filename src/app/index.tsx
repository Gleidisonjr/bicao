import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useT } from '@/i18n';
import { Toucan } from '@/ui/Bird';
import { buzz } from '@/ui/haptics';
import { Link, Screen, T } from '@/ui/kit';
import { C, noSelect } from '@/ui/theme';

export default function Home() {
  const { t } = useT();
  const router = useRouter();
  const win = useWindowDimensions();
  const { sala } = useLocalSearchParams<{ sala?: string }>();
  const wide = win.width >= 760;
  const width = Math.min(win.width, 520);
  const bird = Math.min(width * 0.94, (win.height - (wide ? 520 : 430)) / 0.62, 460);
  // Link de convite: abre direto na entrada da sala.
  if (sala) return <Redirect href={{ pathname: '/online', params: { sala } }} />;
  return (
    <Screen
      scroll={false}
      footer={
        <View style={s.links}>
          <Link label={t('how')} onPress={() => router.push('/how')} />
          <Link label={t('dossier')} onPress={() => router.push('/dossie')} />
          <Link label={t('myWords')} onPress={() => router.push('/words')} />
          <Link label={t('options')} onPress={() => router.push('/options')} />
        </View>
      }
    >
      <View>
        <T v="show" style={{ fontSize: 76, lineHeight: 84 }} accessibilityRole="header">
          Bicão
        </T>
        <T style={{ fontSize: 18 }} color={C.muted}>
          {t('tagline')}
        </T>
      </View>
      <View style={{ flex: 1 }} />
      <View>
        <View style={{ marginLeft: -20 }}>{bird > 120 ? <Toucan width={bird} /> : null}</View>
        <View style={s.door}>
          <Entry icon="cellphone" title={t('local')} sub={t('localSub')} main onPress={() => router.push('/local/setup')} />
          <Entry icon="earth" title={t('online')} sub={t('onlineSub')} onPress={() => router.push('/online')} />
          {wide ? <Entry icon="television" title={t('tv')} sub={t('tvSub')} onPress={() => router.push('/tv')} /> : null}
        </View>
      </View>
    </Screen>
  );
}

function Entry({ icon, title, sub, main, onPress }: { icon: string; title: string; sub: string; main?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        buzz.tap();
        onPress();
      }}
      style={({ pressed }) => [s.entry, noSelect, { backgroundColor: main ? C.beak : C.cream, opacity: pressed ? 0.85 : 1 }]}
    >
      <Icon name={icon as never} size={28} color={C.ink} />
      <View style={{ flex: 1 }}>
        <T v="title" color={C.ink} style={{ fontSize: 22, lineHeight: 27 }}>
          {title}
        </T>
        <T v="small" color={C.ink}>
          {sub}
        </T>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  door: { gap: 12 },
  entry: { minHeight: 78, borderRadius: 18, paddingHorizontal: 20, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 16 },
  links: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 14, rowGap: 10, paddingVertical: 8 },
});
