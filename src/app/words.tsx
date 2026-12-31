import { useState } from 'react';
import { View } from 'react-native';
import { CUSTOM_ID } from '@/data/categories';
import { useT } from '@/i18n';
import { getPrefs, setPrefs, usePrefs } from '@/store/prefs';
import { Button, Field, IconButton, Screen, T } from '@/ui/kit';
import { C } from '@/ui/theme';

const on = (list: string[]) => (list.includes(CUSTOM_ID) ? list : [...list, CUSTOM_ID]);

export default function Words() {
  const { t } = useT();
  const { words } = usePrefs();
  const [word, setWord] = useState('');
  const [hint, setHint] = useState('');
  const clean = word.trim();
  const taken = words.some((w) => w.word.toLowerCase() === clean.toLowerCase());
  const add = () => {
    if (!clean || taken) return;
    const p = getPrefs();
    setPrefs({
      words: [{ word: clean, hint: hint.trim() }, ...words],
      // A lista já entra ligada na primeira palavra.
      ...(words.length
        ? {}
        : {
            local: { ...p.local, categories: on(p.local.categories) },
            online: { ...p.online, categories: on(p.online.categories) },
          }),
    });
    setWord('');
    setHint('');
  };
  return (
    <Screen title={t('myWords')}>
      <T color={C.muted}>{t('wordsIntro')}</T>
      <View style={{ gap: 10 }}>
        <Field value={word} onChangeText={setWord} maxLength={30} placeholder={t('wordPh')} />
        <Field value={hint} onChangeText={setHint} maxLength={30} placeholder={t('hintPh')} onSubmitEditing={add} />
        {taken ? <T color={C.yolk}>{t('wordTaken')}</T> : null}
        <Button label={t('add')} onPress={add} disabled={!clean || taken} />
      </View>
      <View>
        {words.length ? null : <T color={C.muted}>{t('wordsEmpty')}</T>}
        {words.map((w) => (
          <View key={w.word} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52 }}>
            <View style={{ flex: 1 }}>
              <T v="strong">{w.word}</T>
              {w.hint ? <T v="small">{w.hint}</T> : null}
            </View>
            <IconButton icon="close" label={t('remove', { name: w.word })} onPress={() => setPrefs({ words: words.filter((x) => x !== w) })} />
          </View>
        ))}
      </View>
    </Screen>
  );
}
