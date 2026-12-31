import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { library } from '@/data/categories';
import { COLORS, MAX_PLAYERS, MIN_PLAYERS, usable } from '@/game/engine';
import { useT } from '@/i18n';
import { localGame, useLocalGame } from '@/store/local';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Button, Field, IconButton, Link, PlayerRow, Screen, Section, T } from '@/ui/kit';
import { SettingsForm } from '@/ui/SettingsForm';
import { C } from '@/ui/theme';

export default function Setup() {
  const { t, lang } = useT();
  const router = useRouter();
  const { players, local, words } = usePrefs();
  const game = useLocalGame();
  const [name, setName] = useState('');
  const clean = name.trim();
  const taken = players.some((p) => p.name.toLowerCase() === clean.toLowerCase());
  const add = () => {
    if (!clean || taken || players.length >= MAX_PLAYERS) return;
    const color = Array.from({ length: COLORS }, (_, i) => i).find((c) => !players.some((p) => p.color === c)) ?? 0;
    setPrefs({ players: [...players, { id: `${Date.now()}-${color}`, name: clean, color }] });
    setName('');
  };
  const noPeople = players.length < MIN_PLAYERS;
  const noCats = !usable(library(words, lang), local).length;
  return (
    <Screen
      title={t('local')}
      footer={
        <>
          {noPeople || noCats ? (
            <T center color={C.yolk}>
              {t(noPeople ? 'needPlayers' : 'needCategory')}
            </T>
          ) : null}
          <Button
            label={t('start')}
            disabled={noPeople || noCats}
            onPress={() => {
              localGame.begin();
              router.replace('/local/round');
            }}
          />
        </>
      }
    >
      <Section
        title={`${t('players')} ${players.length}/${MAX_PLAYERS}`}
        right={game?.players.some((p) => p.score) ? <Link label={t('resetScore')} onPress={localGame.resetScores} /> : null}
      >
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Field
              value={name}
              onChangeText={setName}
              maxLength={14}
              placeholder={t('playerPh')}
              onSubmitEditing={add}
              submitBehavior="submit"
              autoCapitalize="words"
              returnKeyType="done"
            />
          </View>
          <Button label={t('add')} onPress={add} disabled={!clean || taken || players.length >= MAX_PLAYERS} />
        </View>
        {clean && taken ? <T color={C.yolk}>{t('nameTaken')}</T> : null}
        <View>
          {players.map((p) => (
            <PlayerRow
              key={p.id}
              player={p}
              right={
                <IconButton
                  icon="close"
                  label={t('remove', { name: p.name })}
                  onPress={() => setPrefs({ players: players.filter((x) => x !== p) })}
                />
              }
            />
          ))}
        </View>
      </Section>
      <SettingsForm value={local} onChange={(v) => setPrefs({ local: v })} players={players.length} />
    </Screen>
  );
}
