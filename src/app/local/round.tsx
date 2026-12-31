import { useAwake } from '@/ui/useAwake';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { currentTurn, publicView, roleOf } from '@/game/engine';
import type { Player } from '@/game/types';
import { useT } from '@/i18n';
import { localGame, useLocalGame } from '@/store/local';
import { Bird } from '@/ui/Bird';
import { Canvas } from '@/ui/Canvas';
import { Ask, Button, Screen, T } from '@/ui/kit';
import { AnswerForm, Discuss, Guess, Inspect, Pick, Result, RoleCard } from '@/ui/phases';
import { DossierLink, useDossier } from '@/ui/Dossier';
import { C, plume } from '@/ui/theme';

export default function Round() {
  useAwake();
  const { t } = useT();
  const router = useRouter();
  const game = useLocalGame();
  /** Quem confirmou que está com o celular na mão, nesta etapa. */
  const [holder, setHolder] = useState('');
  const [opened, setOpened] = useState('');
  const [ask, setAsk] = useState(false);

  const playing = !!game && game.phase !== 'result' && game.phase !== 'lobby';
  const exit = () => router.replace('/local/setup');
  const back = () => (playing ? setAsk(true) : exit());
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  });
  useDossier(game ? publicView(game) : null, 'local');
  if (!game || game.phase === 'lobby') return <Redirect href="/local/setup" />;

  const view = publicView(game);
  const { phase, settings } = game;
  const seats = game.players.filter((p) => game.order.includes(p.id));
  const done = phase === 'reveal' ? game.ready : phase === 'answer' ? Object.keys(game.answers) : Object.keys(game.votes);
  const next = seats.find((p) => !done.includes(p.id));
  const stage = `${game.round}/${phase}/`;
  const passing = phase === 'reveal' || phase === 'answer' || (phase === 'vote' && settings.secretVote);
  const drawer = phase === 'draw' ? game.players.find((p) => p.id === currentTurn(game)) : undefined;

  let title = t(`modes.${settings.mode}`);
  let body = null;
  let footer = null;

  if (passing && next && holder !== stage + next.id) {
    title = `${seats.indexOf(next) + 1}/${seats.length}`;
    body = <Handoff player={next} />;
    footer = <Button label={t('iAm', { name: next.name })} onPress={() => setHolder(stage + next.id)} />;
  } else if (phase === 'reveal' && next) {
    title = next.name;
    const role = roleOf(game, next.id)!;
    const seen = opened === stage + next.id;
    body = (
      <>
        <RoleCard key={next.id} role={role} players={game.players} onOpened={() => setOpened(stage + next.id)} />
        {seen ? <Inspect role={role} players={seats} me={next.id} onPick={(target) => localGame.act({ type: 'inspect', by: next.id, target })} /> : null}
      </>
    );
    footer = (
      <Button
        label={t('seenPass')}
        disabled={opened !== stage + next.id}
        onPress={() => localGame.act({ type: 'ready', by: next.id })}
      />
    );
  } else if (phase === 'answer' && next) {
    const role = roleOf(game, next.id)!;
    title = next.name;
    body = (
      <AnswerForm
        key={next.id}
        question={role.question}
        kind={role.kind!}
        label={t('sendPass')}
        onSend={(text) => localGame.act({ type: 'answer', by: next.id, text })}
      />
    );
  } else if (drawer) {
    title = t('clueTurn', { name: drawer.name });
    body = (
      <>
        <T color={C.muted}>{t('drawRule')}</T>
        <Canvas
          key={game.turn}
          strokes={game.strokes}
          color={plume(drawer.color)}
          onStroke={(stroke) => localGame.act({ type: 'stroke', by: drawer.id, stroke })}
          onPass={() => localGame.act({ type: 'pass', by: drawer.id })}
        />
      </>
    );
  } else if (phase === 'discuss') {
    body = <Discuss state={view} spoken={settings.mode === 'word'} />;
    footer = <Button label={t('goVote')} onPress={() => localGame.act({ type: 'advance' })} />;
  } else if (phase === 'vote') {
    const count = game.impostors.length;
    const secret = settings.secretVote && next;
    title = secret ? next.name : t('vote');
    body = (
      <>
        <View style={{ gap: 4 }}>
          <T v="show">{t('vote')}</T>
          <T color={C.muted}>{secret ? t('voteOne') : t('votePick', { count })}</T>
        </View>
        <Pick
          key={secret ? next.id : 'all'}
          players={seats}
          exclude={secret ? next.id : undefined}
          seats={secret ? 1 : count}
          label={t(secret ? 'confirmPass' : 'confirm')}
          onDone={(ids) =>
            localGame.act(secret ? { type: 'vote', by: next.id, target: ids[0] } : { type: 'accuse', targets: ids })
          }
        />
      </>
    );
  } else if (phase === 'guess') {
    title = t('guessTitle');
    body = <Guess state={view} onGuess={(index) => localGame.act({ type: 'guess', by: game.impostors[0], index })} />;
  } else if (phase === 'result') {
    title = t('score');
    body = (
      <>
        <Result state={view} />
        <DossierLink />
      </>
    );
    footer = (
      <>
        <Button label={t('again')} onPress={localGame.again} />
        <Button kind="text" label={t('change')} onPress={exit} />
      </>
    );
  }
  return (
    <>
      <Screen key={stage + (next?.id ?? '') + game.turn} title={title} onBack={back} footer={footer}>
        {body}
      </Screen>
      <Ask open={ask} title={t('leaveTitle')} text={t('leaveText')} yes={t('leave')} onYes={exit} onNo={() => setAsk(false)} />
    </>
  );
}

function Handoff({ player }: { player: Player }) {
  const { t } = useT();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <Bird color={plume(player.color)} size={150} />
      <T color={C.muted} style={{ fontSize: 18 }}>
        {t('passTo')}
      </T>
      <T v="show" center style={{ fontSize: 48, lineHeight: 54 }}>
        {player.name}
      </T>
      <T v="small" center>
        {t('onlyYou')}
      </T>
    </View>
  );
}
