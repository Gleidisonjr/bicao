import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import { MAX_TEXT } from '@/game/engine';
import type { L, Player, PublicState, QuestionKind, Role, Special } from '@/game/types';
import { useT } from '@/i18n';
import { Bird } from './Bird';
import { Paper } from './Canvas';
import { buzz } from './haptics';
import { play } from './sound';
import { WordArt } from './WordArt';
import { Button, Field, PlayerRow, T, Ticket } from './kit';
import { C, noSelect, plume } from './theme';

export const nameOf = (players: Player[], id: string) => players.find((p) => p.id === id)?.name ?? '?';
type People = { players: Player[] };

// No navegador do celular, segurar abriria o menu de contexto.
const noMenu = { onContextMenu: (e: { preventDefault?: () => void }) => e.preventDefault?.() } as object;

/**
 * Convite fechado: só mostra o conteúdo enquanto o dedo segura.
 * O papel tem a mesma cor para todos, para o brilho da tela não denunciar o bicão.
 */
export function RoleCard({ role, players, onOpened }: { role: Role; players: Player[]; onOpened: () => void }) {
  const { t, l } = useT();
  const [open, setOpen] = useState(false);
  const lift = useSharedValue(0);
  const cover = useAnimatedStyle(() => ({ transform: [{ translateY: `${-101 * lift.value}%` }] }));
  const show = () => {
    setOpen(true);
    lift.value = withTiming(1, { duration: 240 });
    buzz.open();
  };
  const hide = () => {
    if (!open) return;
    setOpen(false);
    lift.value = withTiming(0, { duration: 160 });
    onOpened();
  };
  const word = l(role.word);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('holdToSee')}
      onPressIn={show}
      onPressOut={hide}
      {...noMenu}
      style={[s.card, noSelect]}
    >
      <View
        style={s.inside}
        aria-hidden={!open}
        importantForAccessibility={open ? 'yes' : 'no-hide-descendants'}
      >
        {open && role.impostor ? (
          <>
            <Bird color={C.ink} big size={92} />
            <T v="show" center color={C.redDark}>
              {t('youAreOut')}
            </T>
            <T center color={C.inkSoft}>
              {t('outText')}
            </T>
            {role.category ? <Fact label={t('categoryIs')} value={l(role.category)} /> : null}
            {role.hint ? <Fact label={t('hintIs')} value={l(role.hint)} /> : null}
            {role.partners?.length ? (
              <Fact label={t('partnersAre')} value={role.partners.map((p) => nameOf(players, p)).join(', ')} />
            ) : null}
          </>
        ) : null}
        {/* Carrega as figuras antes de o convite abrir. */}
        {!open ? (
          <View style={{ position: 'absolute', opacity: 0 }}>
            <WordArt art={role.word?.art} />
          </View>
        ) : null}
        {open && !role.impostor ? (
          <>
            <WordArt art={role.word?.art} />
            <T v="strong" color={C.inkSoft} center>
              {l(role.category)}
            </T>
            <T center color={C.inkSoft}>
              {t('theWord')}
            </T>
            <T v="show" center color={C.ink} style={{ fontSize: word.length > 14 ? 34 : 46, lineHeight: word.length > 14 ? 40 : 52 }}>
              {word}
            </T>
            {role.special ? (
              <>
                <T v="strong" center color={C.beakDark}>
                  {t('youAre', { role: t(`role.${role.special}`) })}
                </T>
                <T v="small" center color={C.inkSoft}>
                  {role.special === 'guard'
                    ? t('guardText')
                    : t('allyText', { names: (role.bosses ?? []).map((b) => nameOf(players, b)).join(', ') })}
                </T>
              </>
            ) : (
              <T v="small" center color={C.inkSoft}>
                {t('youAreIn')}
              </T>
            )}
          </>
        ) : null}
      </View>
      <Animated.View style={[s.cover, cover]}>
        <View style={s.seal}>
          <Bird color={C.ink} big size={72} />
        </View>
        <T v="title" center>
          {t('holdToSee')}
        </T>
      </Animated.View>
    </Pressable>
  );
}

/** Segurança: escolhe uma pessoa e descobre na hora. */
export function Inspect({ role, players, me, onPick }: { role: Role; players: Player[]; me: string; onPick: (id: string) => void }) {
  const { t } = useT();
  if (role.special !== 'guard') return null;
  if (role.inspected)
    return (
      <Ticket>
        <T v="title" color={role.inspected.impostor ? C.redDark : C.ink}>
          {t(role.inspected.impostor ? 'guardYes' : 'guardNo', { name: nameOf(players, role.inspected.target) })}
        </T>
        <T color={C.inkSoft}>{t('guardTip')}</T>
      </Ticket>
    );
  return (
    <View style={{ gap: 12 }}>
      <T v="strong">{t('guardPick')}</T>
      <View style={s.grid}>
        {players
          .filter((p) => p.id !== me)
          .map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              onPress={() => {
                buzz.tap();
                onPick(p.id);
              }}
              style={[s.chip, noSelect]}
            >
              <Bird color={plume(p.color)} size={28} />
              <T v="strong">{p.name}</T>
            </Pressable>
          ))}
      </View>
    </View>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <View style={s.fact}>
    <T v="small" color={C.inkSoft} center>
      {label}
    </T>
    <T v="strong" color={C.ink} center style={{ fontSize: 20, lineHeight: 26 }}>
      {value}
    </T>
  </View>
);

export function AnswerForm({ question, kind, label, onSend }: { question?: L; kind: QuestionKind; label: string; onSend: (t: string) => void }) {
  const { t, l } = useT();
  const [text, setText] = useState('');
  const ready = text.trim().length > 0;
  return (
    <View style={{ gap: 16 }}>
      <Ticket top={<T v="small" color={C.inkSoft}>{t(`answerLabel.${kind}`)}</T>}>
        <T v="title" color={C.ink}>
          {l(question)}
        </T>
        {kind === 'score' ? (
          <View style={s.grid}>
            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ checked: n === text }}
                accessibilityLabel={n}
                onPress={() => {
                  buzz.tap();
                  setText(n);
                }}
                style={[s.note, noSelect, n === text ? { backgroundColor: C.beak } : null]}
              >
                <T v="strong" color={C.ink} style={{ fontSize: 19 }}>
                  {n}
                </T>
              </Pressable>
            ))}
          </View>
        ) : (
          <Field
            paper
            value={text}
            onChangeText={setText}
            maxLength={kind === 'emoji' ? 30 : MAX_TEXT}
            placeholder={t(kind === 'emoji' ? 'emojiPh' : 'answerPh')}
            onSubmitEditing={() => ready && onSend(text)}
          />
        )}
      </Ticket>
      <Button label={label} disabled={!ready} onPress={() => onSend(text)} />
    </View>
  );
}

export function Answers({ state }: { state: PublicState }) {
  const { t, l } = useT();
  return (
    <Ticket
      top={
        <>
          <T v="small" color={C.inkSoft}>
            {t('realQuestion')}
          </T>
          <T v="title" color={C.ink}>
            {l(state.secret?.real)}
          </T>
        </>
      }
    >
      {state.order.map((id) => {
        const p = state.players.find((x) => x.id === id);
        return p ? (
          <View key={id} style={s.said}>
            <Bird color={plume(p.color)} size={34} />
            <View style={{ flex: 1 }}>
              <T v="small" color={C.inkSoft}>
                {p.name}
              </T>
              <T v="strong" color={C.ink} style={{ fontSize: 18, lineHeight: 25 }}>
                {state.answers[id] ?? t('noAnswer')}
              </T>
            </View>
          </View>
        ) : null;
      })}
    </Ticket>
  );
}

export function Clues({ state }: { state: PublicState }) {
  const { t } = useT();
  if (!state.clues.length) return null;
  return (
    <Ticket top={<T v="strong" color={C.ink}>{t('clues')}</T>}>
      {state.clues.map((c, i) => {
        const p = state.players.find((x) => x.id === c.by);
        return (
          <View key={i} style={s.said}>
            <Bird color={plume(p?.color ?? 0)} size={34} />
            <View style={{ flex: 1 }}>
              <T v="small" color={C.inkSoft}>
                {p?.name ?? '?'}
              </T>
              <T v="strong" color={C.ink} style={{ fontSize: 18, lineHeight: 25 }}>
                {c.text}
              </T>
            </View>
          </View>
        );
      })}
    </Ticket>
  );
}

export function ClueForm({ onSend }: { onSend: (t: string) => void }) {
  const { t } = useT();
  const [text, setText] = useState('');
  const ready = text.trim().length > 0;
  return (
    <View style={{ gap: 12 }}>
      <T color={C.muted}>{t('clueRule')}</T>
      <Field value={text} onChangeText={setText} maxLength={40} placeholder={t('cluePh')} onSubmitEditing={() => ready && onSend(text)} />
      <Button label={t('send')} disabled={!ready} onPress={() => onSend(text)} />
    </View>
  );
}

function useCountdown(endsAt: number | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const i = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(i);
  }, [endsAt]);
  return endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : null;
}

export function Discuss({ state, spoken }: { state: PublicState; spoken: boolean }) {
  const { t } = useT();
  const left = useCountdown(state.endsAt);
  const warned = useRef(false);
  useEffect(() => {
    if (left === 0 && !warned.current) {
      warned.current = true;
      buzz.bad();
      play('timeUp');
    } else if (left && left <= 5) play('tick');
  }, [left]);
  const mode = state.settings.mode;
  const total = state.settings.timer;
  return (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 6 }}>
        {left === null ? (
          <T v="show">{t('discuss')}</T>
        ) : (
          <>
            <T
              v="show"
              color={left <= 15 ? C.yolk : C.cream}
              style={{ fontSize: left ? 68 : 40, lineHeight: left ? 76 : 46, fontVariant: ['tabular-nums'] }}
              accessibilityRole="timer"
            >
              {left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : t('timeUp')}
            </T>
            <View style={s.bar}>
              <View style={[s.fill, { width: `${(left / total) * 100}%` }]} />
            </View>
          </>
        )}
        <T color={C.muted} style={{ marginTop: 6 }}>
          {mode === 'question'
            ? t('discussAsk')
            : spoken
              ? t('discussWord', { name: nameOf(state.players, state.order[0]) })
              : t('discussOpen')}
        </T>
      </View>
      {mode === 'question' ? <Answers state={state} /> : null}
      {mode === 'draw' ? <Paper strokes={state.strokes} /> : null}
      <Clues state={state} />
    </View>
  );
}

export function Pick({
  players,
  exclude,
  seats,
  label,
  onDone,
}: {
  players: Player[];
  exclude?: string;
  seats: number;
  label: string;
  onDone: (ids: string[]) => void;
}) {
  const [ids, setIds] = useState<string[]>([]);
  const toggle = (id: string) => {
    buzz.tap();
    setIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x.slice(seats === 1 ? 1 : 0), id].slice(-seats)));
  };
  return (
    <View style={{ gap: 18 }}>
      <View style={s.grid}>
        {players
          .filter((p) => p.id !== exclude)
          .map((p) => {
            const on = ids.includes(p.id);
            return (
              <Pressable
                key={p.id}
                accessibilityRole={seats === 1 ? 'radio' : 'checkbox'}
                accessibilityState={{ checked: on }}
                accessibilityLabel={p.name}
                onPress={() => toggle(p.id)}
                style={[s.suspect, noSelect, on ? { backgroundColor: C.cream } : null]}
              >
                <Bird color={plume(p.color)} size={56} big={on} />
                <T v="strong" color={on ? C.ink : C.cream} center numberOfLines={1}>
                  {p.name}
                </T>
              </Pressable>
            );
          })}
      </View>
      <Button label={label} disabled={ids.length !== seats} onPress={() => onDone(ids)} />
    </View>
  );
}

export function Guess({ state, onGuess }: { state: PublicState; onGuess?: (i: number) => void }) {
  const { t, l } = useT();
  const names = state.impostors.map((id) => nameOf(state.players, id)).join(', ');
  return (
    <View style={{ gap: 18 }}>
      <T v="show">{t('caught', { names })}</T>
      <T color={C.muted}>{onGuess ? t('guessText') : t('guessWait', { name: names })}</T>
      <View style={{ gap: 10 }}>
        {state.options.map((o, i) =>
          onGuess ? (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={l(o)}
              onPress={() => {
                play('drum');
                onGuess(i);
              }}
              style={({ pressed }) => [s.option, noSelect, { opacity: pressed ? 0.7 : 1 }]}
            >
              <WordArt art={o.art} size={58} />
              <T v="strong" style={{ fontSize: 18, flex: 1 }}>
                {l(o)}
              </T>
            </Pressable>
          ) : (
            <T key={i} v="strong" center style={{ paddingVertical: 8 }}>
              {l(o)}
            </T>
          ),
        )}
      </View>
    </View>
  );
}

export function Result({ state }: { state: PublicState }) {
  const { t, l } = useT();
  const o = state.outcome!;
  const won = o.winner === 'guests';
  useEffect(() => {
    if (won) buzz.good();
    else buzz.bad();
    play(won ? 'win' : 'bicao');
  }, [won]);
  const cast = (['guard', 'ally', 'vip'] as Special[]).filter((k) => state.specials[k]);
  const imps = state.impostors.map((id) => state.players.find((p) => p.id === id)).filter((p): p is Player => !!p);
  const count: Record<string, number> = {};
  Object.values(state.votes).forEach((v) => (count[v] = (count[v] ?? 0) + 1));
  const ranking = [...state.players].sort((a, b) => b.score - a.score);
  const { mode } = state.settings;
  return (
    <View style={{ gap: 24 }}>
      <Animated.View entering={ZoomIn.duration(260)} style={{ gap: 4 }}>
        <T v="show" color={won ? C.mint : C.yolk}>
          {t(`end.${o.reason}`)}
        </T>
        <T color={C.muted}>{t(`endSub.${o.reason}`)}</T>
      </Animated.View>
      <Ticket
        top={
          <>
            <T v="small" color={C.inkSoft}>
              {t('bicaoWas', { count: imps.length })}
            </T>
            {imps.map((p) => (
              <Animated.View key={p.id} entering={FadeInDown.delay(180)} style={s.unmask}>
                <Bird color={plume(p.color)} big size={76} />
                <T v="show" color={C.ink} style={{ flex: 1, fontSize: 32, lineHeight: 38 }} numberOfLines={2}>
                  {p.name}
                </T>
              </Animated.View>
            ))}
          </>
        }
      >
        {mode === 'question' ? (
          <>
            <Reveal label={t('realQuestion')} value={l(state.secret?.real)} />
            <Reveal label={t('bicaoQuestion')} value={l(state.secret?.fake)} />
          </>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ flex: 1 }}>
              <Reveal label={t('theWord')} value={l(state.secret?.word)} big />
            </View>
            <WordArt art={state.secret?.word?.art} size={110} />
          </View>
        )}
        {cast.length ? (
          <View style={{ gap: 4 }}>
            <T v="small" color={C.inkSoft}>
              {t('specials')}
            </T>
            {cast.map((k) => (
              <T key={k} v="strong" color={C.ink}>
                {`${t(`role.${k}`)}: ${nameOf(state.players, state.specials[k]!)}`}
                {k === 'vip' ? ` (${t('vipWord', { word: l(state.secret?.decoy) })})` : ''}
              </T>
            ))}
          </View>
        ) : null}
      </Ticket>
      {mode === 'draw' ? <Paper strokes={state.strokes} /> : null}
      <View style={{ gap: 4 }}>
        <T v="strong" style={{ fontSize: 18, marginBottom: 6 }} accessibilityRole="header">
          {t('score')}
        </T>
        {ranking.map((p) => (
          <PlayerRow
            key={p.id}
            player={p}
            big={state.impostors.includes(p.id)}
            note={count[p.id] ? t('votes', { count: count[p.id] }) : undefined}
            right={
              <View style={s.score}>
                {o.deltas[p.id] ? (
                  <T v="strong" color={C.mint}>
                    +{o.deltas[p.id]}
                  </T>
                ) : null}
                <T v="title" style={{ minWidth: 34, textAlign: 'right' }}>
                  {p.score}
                </T>
              </View>
            }
          />
        ))}
      </View>
    </View>
  );
}

const Reveal = ({ label, value, big }: { label: string; value: string; big?: boolean }) => (
  <View>
    <T v="small" color={C.inkSoft}>
      {label}
    </T>
    <T v={big ? 'title' : 'strong'} color={C.ink}>
      {value}
    </T>
  </View>
);

const s = StyleSheet.create({
  card: { width: '100%', flexGrow: 1, minHeight: 380, maxHeight: 540, borderRadius: 22, overflow: 'hidden', backgroundColor: C.cream },
  inside: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  cover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.panel,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    padding: 24,
    borderBottomWidth: 6,
    borderColor: C.line,
  },
  seal: { width: 150, height: 150, borderRadius: 75, backgroundColor: C.beak, alignItems: 'center', justifyContent: 'center', paddingLeft: 6 },
  fact: { alignItems: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.panel },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, borderRadius: 12, paddingHorizontal: 12, backgroundColor: C.panel },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { width: '17%', flexGrow: 1, minHeight: 48, borderRadius: 10, backgroundColor: C.creamDim, alignItems: 'center', justifyContent: 'center' },
  said: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.beak },
  suspect: { width: '47%', flexGrow: 1, minHeight: 112, borderRadius: 16, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10 },
  unmask: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  score: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
