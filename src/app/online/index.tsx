import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useT } from '@/i18n';
import { CODE_SIZE, cleanCode } from '@/online/room';
import { session } from '@/online/session';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Button, Field, Screen, Section, T } from '@/ui/kit';
import { C } from '@/ui/theme';

export default function Online() {
  const { t } = useT();
  const router = useRouter();
  const { sala } = useLocalSearchParams<{ sala?: string }>();
  const { name, hosting, lastRoom } = usePrefs();
  const invited = cleanCode(sala ?? '');
  const [code, setCode] = useState(invited || (hosting ? '' : (lastRoom ?? '')));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const named = name.trim().length > 0;

  const create = async () => {
    if (!named) return setError(t('needName'));
    setError('');
    setBusy(true);
    const ok = await session.create();
    setBusy(false);
    if (ok) router.replace('/online/room');
    else setError(t('noServer'));
  };
  const join = () => {
    if (!named) return setError(t('needName'));
    if (code.length !== CODE_SIZE) return setError(t('badCode'));
    session.join(code);
    router.replace('/online/room');
  };
  const enter = (
    <Section title={t('joinTitle')}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field
            value={code}
            onChangeText={(v) => setCode(cleanCode(v))}
            placeholder={t('codePh')}
            autoCapitalize="characters"
            autoCorrect={false}
            onSubmitEditing={join}
            style={{ letterSpacing: code ? 6 : 0 }}
          />
        </View>
        <Button kind={invited ? 'main' : 'soft'} label={t('join')} onPress={join} disabled={busy} />
      </View>
    </Section>
  );
  return (
    <Screen title={t('online')}>
      <Section title={t('yourName')}>
        <Field
          value={name}
          onChangeText={(v) => setPrefs({ name: v })}
          maxLength={14}
          placeholder={t('yourNamePh')}
          autoCapitalize="words"
          autoFocus={!named}
        />
      </Section>
      {error ? (
        <T color={C.yolk} accessibilityRole="alert">
          {error}
        </T>
      ) : null}
      {invited ? enter : null}
      {hosting ? (
        <Button
          label={t('resume', { code: hosting.code })}
          onPress={() => {
            session.resume();
            router.replace(hosting.tv ? '/tv' : '/online/room');
          }}
        />
      ) : null}
      {busy ? (
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 54 }}>
          <ActivityIndicator color={C.beak} />
          <T>{t('creating')}</T>
        </View>
      ) : (
        <Button kind={invited || hosting ? 'soft' : 'main'} label={t('create')} onPress={create} />
      )}
      {invited ? null : enter}
      {invited ? null : (
        <Section title={t('tv')}>
          <T v="small">{t('tvIntro')}</T>
          <Button kind="soft" icon="television" label={t('tv')} onPress={() => router.push('/tv')} />
        </Section>
      )}
      <T v="small">{t('privacy')}</T>
    </Screen>
  );
}
