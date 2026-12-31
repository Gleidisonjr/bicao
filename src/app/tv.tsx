import { useAwake } from '@/ui/useAwake';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, BackHandler, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { library } from '@/data/categories';
import { canStart, currentTurn, MAX_PLAYERS } from '@/game/engine';
import type { GameState } from '@/game/types';
import { useT } from '@/i18n';
import { CODE_SIZE, cleanCode } from '@/online/room';
import { session, useRoom } from '@/online/session';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Bird } from '@/ui/Bird';
import { Paper } from '@/ui/Canvas';
import { useDossier } from '@/ui/Dossier';
import { Ask, Button, Field, IconButton, Screen, Section, T } from '@/ui/kit';
import { Answers, Clues, Discuss, Guess, nameOf, Result } from '@/ui/phases';
import { Qr } from '@/ui/Qr';
import { SettingsForm } from '@/ui/SettingsForm';
import { C, plume } from '@/ui/theme';
import { useRoomSounds } from '@/ui/useRoomSounds';

export default function Tv() {
  useAwake();
  const { t, lang } = useT();
  const router = useRouter();
  const win = useWindowDimensions();
  const room = useRoom();
  const { words, hosting } = usePrefs();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState('');
  const [rules, setRules] = useState(false);
  const [ask, setAsk] = useState(false);
  useDossier(room?.state ?? null, room?.code ?? '');
  useRoomSounds(room);
  const exit = () => {
    session.leave();
    setAsk(false);
    router.replace('/online');
  };
  useEffect(() => {
    if (!room) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setAsk(true);
      return true;
    });
    return () => sub.remove();
  }, [room]);

  if (!room) {
    const create = async () => {
      setError('');
      setBusy(true);
      if (!(await session.create(true))) setError(t('noServer'));
      setBusy(false);
    };
    return (
      <Screen title={t('tv')}>
        <T>{t('tvIntro')}</T>
        {error ? <T color={C.yolk}>{error}</T> : null}
        {hosting?.tv ? <Button label={t('resume', { code: hosting.code })} onPress={session.resume} /> : null}
        {busy ? <ActivityIndicator color={C.beak} /> : <Button kind={hosting?.tv ? 'soft' : 'main'} label={t('tvCreate')} onPress={create} />}
        <Section title={t('tvWatch')}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Field value={code} onChangeText={(v) => setCode(cleanCode(v))} placeholder={t('codePh')} autoCapitalize="characters" autoCorrect={false} />
            </View>
            <Button kind="soft" label={t('tvShow')} disabled={code.length !== CODE_SIZE} onPress={() => session.join(code, true)} />
          </View>
        </Section>
      </Screen>
    );
  }

  const { state } = room;
  if (['notfound', 'full', 'closed', 'kicked'].includes(room.status))
    return (
      <Screen title={room.code} onBack={exit} footer={<Button label={t('back')} onPress={exit} />}>
        <T v="title">{t(`status.${room.status as 'closed'}`)}</T>
      </Screen>
    );
  if (!state)
    return (
      <Screen title={room.code} onBack={exit}>
        <ActivityIndicator color={C.beak} size="large" />
      </Screen>
    );

  const host = session.host();
  const { phase, settings } = state;
  const wide = win.width >= 860;
  // Texto de telão: cresce com a tela.
  const k = Math.max(0.7, Math.min(2, Math.min(win.width / 1280, win.height / 720)));
  const Big = ({ children }: { children: ReactNode }) => (
    <T v="show" style={{ fontSize: 60 * k, lineHeight: 68 * k }}>
      {children}
    </T>
  );
  const done = { reveal: state.ready, answer: state.answered, vote: state.voted }[phase as 'vote'] as string[] | undefined;
  const turn = state.order.length && (phase === 'clues' || phase === 'draw') ? currentTurn(state) : '';
  const seated = phase === 'lobby' ? state.players : state.players.filter((p) => state.order.includes(p.id));
  const online = state.players.filter((p) => p.online);
  const paper = Math.min(win.height - 250, win.width * (wide ? 0.55 : 0.9));

  let main: ReactNode = null;
  if (phase === 'lobby')
    main = rules && host ? (
      <View style={{ maxWidth: 560, gap: 24 }}>
        <SettingsForm
          online
          value={settings}
          players={online.length}
          onChange={(v) => {
            setPrefs({ online: v });
            host.configure(v);
          }}
        />
      </View>
    ) : (
      <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'center', gap: 44 * k }}>
        <Qr code={room.code} size={Math.min(330 * k, win.width * 0.8)} />
        <View style={{ gap: 6, flexShrink: 1 }}>
          <Big>Bicão</Big>
          <T style={{ fontSize: 22 * k, lineHeight: 30 * k }}>{t('scan')}</T>
          <T color={C.yolk} v="show" style={{ fontSize: 84 * k, lineHeight: 96 * k, letterSpacing: 8 * k }}>
            {room.code}
          </T>
        </View>
      </View>
    );
  else if (phase === 'reveal') main = <Big>{t('tvReveal')}</Big>;
  else if (phase === 'answer') main = <Big>{t('tvAnswer')}</Big>;
  else if (phase === 'clues')
    main = (
      <>
        <Big>{t('clueTurn', { name: nameOf(state.players, turn) })}</Big>
        <Clues state={state} />
      </>
    );
  else if (phase === 'draw')
    main = (
      <>
        <Big>{t('clueTurn', { name: nameOf(state.players, turn) })}</Big>
        <View style={{ width: paper }}>
          <Paper strokes={state.strokes} />
        </View>
      </>
    );
  else if (phase === 'discuss')
    main = (
      <View style={{ maxWidth: settings.mode === 'draw' ? paper : 760 }}>
        <Discuss state={state} spoken={settings.mode === 'word' && !settings.typedClues} />
      </View>
    );
  else if (phase === 'vote')
    main = (
      <>
        <Big>{t('vote')}</Big>
        <T style={{ fontSize: 22 * k, lineHeight: 30 * k }}>{t('tvVote')}</T>
        {settings.mode === 'draw' ? (
          <View style={{ width: paper * 0.8 }}>
            <Paper strokes={state.strokes} />
          </View>
        ) : settings.mode === 'question' ? (
          <Answers state={state} />
        ) : (
          <Clues state={state} />
        )}
      </>
    );
  else if (phase === 'guess') main = <Guess state={state} />;
  else if (phase === 'result')
    main = (
      <View style={{ width: '100%', maxWidth: 720 }}>
        <Result state={state} />
      </View>
    );

  const action =
    host &&
    (phase === 'lobby' ? (
      <>
        <Button kind="soft" label={t(rules ? 'tvReady' : 'tvRules')} onPress={() => setRules(!rules)} style={s.action} />
        <Button label={t('start')} disabled={!canStart(state as unknown as GameState, library(words, lang))} onPress={host.start} style={s.action} />
      </>
    ) : phase === 'result' ? (
      <>
        <Button kind="soft" label={t('change')} onPress={host.lobby} style={s.action} />
        <Button label={t('again')} onPress={host.start} style={s.action} />
      </>
    ) : phase === 'discuss' ? (
      <Button label={t('goVote')} onPress={host.advance} style={s.action} />
    ) : (
      <Button kind="text" label={t('advance')} onPress={host.advance} />
    ));
  const warn = room.net !== 'online' ? t('reconnecting') : room.hostAway ? t('hostAway') : '';

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.top}>
        <IconButton icon="arrow-left" label={t('back')} onPress={() => setAsk(true)} />
        <T v="title" style={{ flex: 1 }}>
          {phase === 'lobby' ? t('tv') : t(`modes.${settings.mode}`)}
        </T>
        {warn ? <T color={C.yolk}>{warn}</T> : null}
        {phase === 'lobby' ? null : <T v="title">{room.code}</T>}
      </View>
      <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={s.main}>
          {main}
        </ScrollView>
        <ScrollView style={wide ? { width: 300 * Math.max(1, k * 0.9), flexGrow: 0 } : { maxHeight: 190, flexGrow: 0 }} contentContainerStyle={s.side}>
          <T v="strong" style={{ fontSize: 18 }}>
            {phase === 'lobby' ? `${t('players')} ${online.length}/${MAX_PLAYERS}` : t('players')}
          </T>
          {seated.map((p) => {
            const lit = done ? done.includes(p.id) : turn ? turn === p.id : true;
            return (
              <View key={p.id} style={[s.person, { opacity: p.online && lit ? 1 : 0.4 }]}>
                <Bird color={plume(p.color)} size={44 * Math.max(1, k * 0.9)} big={phase === 'result' && state.impostors.includes(p.id)} />
                <T v="strong" numberOfLines={1} style={{ flex: 1, fontSize: 19 * Math.max(1, k * 0.9), lineHeight: 26 * Math.max(1, k * 0.9) }}>
                  {p.name}
                </T>
                {p.score ? <T v="title">{p.score}</T> : null}
              </View>
            );
          })}
          {phase === 'lobby' && online.length < 3 ? <T color={C.yolk}>{t('needPlayers')}</T> : null}
        </ScrollView>
      </View>
      {action ? <View style={s.bottom}>{action}</View> : null}
      <Ask open={ask} title={t('leaveTitle')} text={t(host ? 'leaveHost' : 'leaveGuest')} yes={t('leave')} onYes={exit} onNo={() => setAsk(false)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, minHeight: 60 },
  main: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 40, paddingVertical: 20, gap: 22 },
  side: { padding: 20, gap: 12 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bottom: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingHorizontal: 28, paddingVertical: 16 },
  action: { minWidth: 220 },
});
