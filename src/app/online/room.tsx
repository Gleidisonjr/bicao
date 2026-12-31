import { useAwake } from '@/ui/useAwake';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { library } from '@/data/categories';
import { canStart, currentTurn, MAX_PLAYERS } from '@/game/engine';
import type { GameState } from '@/game/types';
import { useT } from '@/i18n';
import { session, useRoom } from '@/online/session';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Canvas, Paper } from '@/ui/Canvas';
import { Ask, Button, IconButton, PlayerRow, Screen, Section, T, Ticket } from '@/ui/kit';
import { DossierLink, useDossier } from '@/ui/Dossier';
import { AnswerForm, ClueForm, Clues, Discuss, Guess, Inspect, nameOf, Pick, Result, RoleCard } from '@/ui/phases';
import { inviteUrl, Qr } from '@/ui/Qr';
import { useRoomSounds } from '@/ui/useRoomSounds';
import { shareText } from '@/ui/share';
import { SettingsForm } from '@/ui/SettingsForm';
import { C, F, plume } from '@/ui/theme';

export default function RoomScreen() {
  useAwake();
  const { t, l, lang } = useT();
  const router = useRouter();
  const room = useRoom();
  const { words } = usePrefs();
  const [ask, setAsk] = useState(false);
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(0);

  const ended = !room || ['notfound', 'full', 'closed', 'kicked'].includes(room.status);
  const exit = () => {
    session.leave();
    router.replace('/online');
  };
  const back = () => (ended || room?.status !== 'in' ? exit() : setAsk(true));
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  });
  useDossier(room?.state ?? null, room?.code ?? '');
  useRoomSounds(room);
  if (!room) return <Redirect href="/online" />;
  const { state, me, isHost, role, code } = room;

  if (ended)
    return (
      <Screen title={code} onBack={exit} footer={<Button label={t('back')} onPress={exit} />}>
        <T v="title">{t(`status.${room.status as 'closed'}`)}</T>
      </Screen>
    );
  if (!state || room.status !== 'in')
    return (
      <Screen title={code} onBack={exit}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <ActivityIndicator color={C.beak} size="large" />
          <T center>{t('joining', { code })}</T>
        </View>
      </Screen>
    );

  const host = session.host();
  const { phase, settings } = state;
  const online = state.players.filter((p) => p.online);
  const inRound = state.order.includes(me);
  const seated = state.players.filter((p) => state.order.includes(p.id));
  const missing = (done: string[]) => t('waitingFor', { n: seated.filter((p) => p.online && !done.includes(p.id)).map((p) => p.name).join(', ') });
  const turn = state.order.length ? currentTurn(state) : '';
  const myTurn = turn === me;
  const move = session.get()!.move.bind(session.get());

  const share = async () => {
    const message = `${t('shareText', { code })} ${inviteUrl(code)}`;
    if (!(await shareText(message))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  let title = t(`modes.${settings.mode}`);
  let body = null;
  let footer = null;
  const push = host ? <Button kind="text" label={t('advance')} onPress={host.advance} /> : null;

  if (phase === 'lobby') {
    title = t('online');
    const ok = canStart(state as unknown as GameState, library(words, lang));
    body = (
      <>
        <Ticket top={<T v="small" color={C.inkSoft}>{t('roomCode')}</T>}>
          <T
            selectable
            color={C.ink}
            center
            style={{ fontFamily: F.show, fontSize: 54, lineHeight: 62, letterSpacing: 8 }}
            accessibilityLabel={code.split('').join(' ')}
          >
            {code}
          </T>
          <Qr code={code} size={150} />
          <T v="small" center color={C.inkSoft}>
            {t('scan')}
          </T>
          <Button icon="share-variant" label={t(copied ? 'copied' : 'share')} onPress={share} />
        </Ticket>
        <Section title={`${t('players')} ${online.length}/${MAX_PLAYERS}`}>
          <View>
            {state.players.map((p) => (
              <PlayerRow
                key={p.id}
                player={p}
                dim={!p.online}
                note={[p.id === me && t('you'), p.id === room.hostId && t('host'), !p.online && t('away'), p.score > 0 && `${p.score}`]
                  .filter(Boolean)
                  .join(', ')}
                right={host && p.id !== me ? <IconButton icon="close" label={t('remove', { name: p.name })} onPress={() => host.kick(p.id)} /> : null}
              />
            ))}
          </View>
        </Section>
        {host ? (
          <SettingsForm
            online
            value={settings}
            players={online.length}
            onChange={(v) => {
              setPrefs({ online: v });
              host.configure(v);
            }}
          />
        ) : (
          <T color={C.muted}>{t(`modeSub.${settings.mode}`)}</T>
        )}
      </>
    );
    footer = host ? (
      <>
        {ok ? null : (
          <T center color={C.yolk}>
            {t(online.length < 3 ? 'needPlayers' : 'needCategory')}
          </T>
        )}
        <Button label={t('start')} disabled={!ok} onPress={host.start} />
      </>
    ) : (
      <T center color={C.muted}>
        {t('waitHost')}
      </T>
    );
  } else if (phase === 'result') {
    title = t('score');
    body = (
      <>
        <Result state={state} />
        <DossierLink />
      </>
    );
    footer = host ? (
      <>
        <Button label={t('again')} onPress={host.start} />
        <Button kind="text" label={t('change')} onPress={host.lobby} />
      </>
    ) : (
      <T center color={C.muted}>
        {t('waitHostNext')}
      </T>
    );
  } else if (!inRound) {
    body = <T v="title">{t('waitNext')}</T>;
    footer = push;
  } else if (phase === 'reveal') {
    const ready = state.ready.includes(me);
    body = role ? (
      <>
        <RoleCard key={state.round} role={role} players={state.players} onOpened={() => setOpened(state.round)} />
        {opened === state.round ? <Inspect role={role} players={seated} me={me} onPick={(target) => move({ type: 'inspect', target })} /> : null}
      </>
    ) : (
      <ActivityIndicator color={C.beak} />
    );
    footer = ready ? (
      <>
        <T center color={C.muted}>
          {missing(state.ready)}
        </T>
        {push}
      </>
    ) : (
      <Button label={t('seen')} disabled={opened !== state.round} onPress={() => move({ type: 'ready' })} />
    );
  } else if (phase === 'answer') {
    if (state.answered.includes(me) || !role) {
      body = (
        <View style={{ gap: 8 }}>
          <T v="title">{t('sent')}</T>
          <T color={C.muted}>{missing(state.answered)}</T>
        </View>
      );
      footer = push;
    } else
      body = (
        <AnswerForm
          key={state.round}
          question={role.question}
          kind={role.kind!}
          label={t('send')}
          onSend={(text) => move({ type: 'answer', text })}
        />
      );
  } else if (phase === 'clues' || phase === 'draw') {
    title = myTurn ? t('yourTurn') : t('clueTurn', { name: nameOf(state.players, turn) });
    const reminder = role ? (
      <T color={C.muted}>
        {role.impostor ? t('youAreOut') + (role.hint ? `. ${t('hintIs')}: ${l(role.hint)}` : '') : `${t('theWord')} ${l(role.word)}`}
      </T>
    ) : null;
    body =
      phase === 'clues' ? (
        <>
          {reminder}
          {myTurn ? <ClueForm key={state.turn} onSend={(text) => move({ type: 'clue', text })} /> : null}
          <Clues state={state} />
        </>
      ) : (
        <>
          {reminder}
          {myTurn ? (
            <Canvas
              key={state.turn}
              strokes={state.strokes}
              color={plume(state.players.find((p) => p.id === me)!.color)}
              onStroke={(stroke) => move({ type: 'stroke', stroke })}
              onPass={() => move({ type: 'pass' })}
            />
          ) : (
            <Paper strokes={state.strokes} />
          )}
        </>
      );
    footer = myTurn ? null : push;
  } else if (phase === 'discuss') {
    body = <Discuss state={state} spoken={settings.mode === 'word' && !settings.typedClues} />;
    footer = host ? <Button label={t('goVote')} onPress={host.advance} /> : null;
  } else if (phase === 'vote') {
    title = t('vote');
    if (state.voted.includes(me)) {
      body = (
        <View style={{ gap: 8 }}>
          <T v="title">{t('voted')}</T>
          <T color={C.muted}>{missing(state.voted)}</T>
        </View>
      );
      footer = push;
    } else
      body = (
        <>
          <T color={C.muted}>{t('voteOne')}</T>
          <Pick key={state.round} players={seated} exclude={me} seats={1} label={t('confirm')} onDone={([target]) => move({ type: 'vote', target })} />
          {settings.mode === 'question' ? null : <Clues state={state} />}
        </>
      );
  } else if (phase === 'guess') {
    title = t('guessTitle');
    const mine = state.impostors.includes(me);
    body = <Guess state={state} onGuess={mine ? (index) => move({ type: 'guess', index }) : undefined} />;
    footer = mine ? null : push;
  }

  const warn = room.net !== 'online' ? t('reconnecting') : room.hostAway ? t('hostAway') : '';
  return (
    <>
      <Screen key={`${state.round}/${phase}`} title={title} onBack={back} footer={footer}>
        {warn ? (
          <T color={C.yolk} accessibilityRole="alert">
            {warn}
          </T>
        ) : null}
        {body}
      </Screen>
      <Ask
        open={ask}
        title={t('leaveTitle')}
        text={t(isHost ? 'leaveHost' : 'leaveGuest')}
        yes={t('leave')}
        onYes={exit}
        onNo={() => setAsk(false)}
      />
    </>
  );
}
