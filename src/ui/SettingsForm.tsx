import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { library } from '@/data/categories';
import { byForm, maxImpostors, SPECIALS_FROM } from '@/game/engine';
import type { Mode, Settings } from '@/game/types';
import { useT } from '@/i18n';
import { usePrefs } from '@/store/prefs';
import { buzz } from './haptics';
import { Choice, Link, Section, T, Toggle } from './kit';
import { C, noSelect } from './theme';

export function SettingsForm({
  value,
  onChange,
  players,
  online,
}: {
  value: Settings;
  onChange: (s: Settings) => void;
  players: number;
  online?: boolean;
}) {
  const { t, l, lang } = useT();
  const { words } = usePrefs();
  const cats = byForm(library(words, lang), value.words).filter((c) => (value.mode === 'question' ? c.questions : c.words).length);
  const set = (p: Partial<Settings>) => onChange({ ...value, ...p });
  const max = Math.max(1, Math.min(3, maxImpostors(players)));
  const all = cats.every((c) => value.categories.includes(c.id));
  const question = value.mode === 'question';
  const rounds = value.mode === 'draw' || (online && value.mode === 'word' && value.typedClues);
  return (
    <>
      <Section title={t('mode')}>
        <Choice<Mode>
          value={value.mode}
          onChange={(mode) => set({ mode })}
          options={(['word', 'question', 'draw'] as const).map((m) => ({ value: m, label: t(`modes.${m}`) }))}
        />
        <T v="small">{t(`modeSub.${value.mode}`)}</T>
      </Section>

      {!question ? (
        <Section title={t('wordForm')}>
          <Choice<Settings['words']>
            value={value.words}
            onChange={(w) => set({ words: w })}
            options={(['simple', 'compound', 'all'] as const).map((w) => ({ value: w, label: t(`wordForms.${w}`) }))}
          />
          <T v="small">{t(`wordFormSub.${value.words}`)}</T>
        </Section>
      ) : null}

      <Section
        title={t('categories')}
        right={<Link label={t(all ? 'none' : 'all')} onPress={() => set({ categories: all ? [] : cats.map((c) => c.id) })} />}
      >
        {!question ? (
          <T v="small">
            {t('wordCount', {
              n: cats.filter((c) => value.categories.includes(c.id)).reduce((n, c) => n + c.words.length, 0).toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR'),
            })}
          </T>
        ) : null}
        <View style={s.cats}>
          {cats.map((c) => {
            const on = value.categories.includes(c.id);
            return (
              <Pressable
                key={c.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={l(c.name)}
                onPress={() => {
                  buzz.tap();
                  set({ categories: on ? value.categories.filter((x) => x !== c.id) : [...value.categories, c.id] });
                }}
                style={[s.cat, noSelect, on ? { backgroundColor: C.yolk } : null]}
              >
                <Icon name={c.icon as never} size={20} color={on ? C.ink : C.muted} />
                <T v="strong" color={on ? C.ink : C.muted} style={{ fontSize: 15 }}>
                  {l(c.name)}
                </T>
              </Pressable>
            );
          })}
        </View>
      </Section>

      {!question ? (
        <Section title={t('roles')}>
          <T v="small">{t('rolesFrom', { n: SPECIALS_FROM })}</T>
          {(['guard', 'ally', 'vip'] as const).map((k) => (
            <Toggle key={k} label={t(`role.${k}`)} sub={t(`roleSub.${k}`)} value={value[k]} onChange={(on) => set({ [k]: on })} />
          ))}
        </Section>
      ) : null}

      <Section title={t('rules')}>
        {max > 1 ? (
          <View style={{ gap: 8 }}>
            <T>{t('impostors')}</T>
            <Choice
              value={Math.min(value.impostors, max)}
              onChange={(impostors) => set({ impostors })}
              options={Array.from({ length: max }, (_, i) => ({ value: i + 1, label: String(i + 1) }))}
            />
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          <T>{t('timer')}</T>
          <Choice
            value={value.timer}
            onChange={(timer) => set({ timer })}
            options={[0, 60, 180, 300].map((v) => ({ value: v, label: v ? t('min', { n: v / 60 }) : t('noLimit') }))}
          />
        </View>
        {online && value.mode === 'word' ? (
          <Toggle label={t('typedClues')} sub={t('typedCluesSub')} value={value.typedClues} onChange={(typedClues) => set({ typedClues })} />
        ) : null}
        {rounds ? (
          <View style={{ gap: 8 }}>
            <T>{t(value.mode === 'draw' ? 'rounds.draw' : 'rounds.clues')}</T>
            <Choice value={value.rounds} onChange={(r) => set({ rounds: r })} options={[1, 2, 3].map((v) => ({ value: v, label: String(v) }))} />
          </View>
        ) : null}
        {!question ? (
          <>
            <Toggle label={t('hint')} value={value.hint} onChange={(hint) => set({ hint })} />
            <Toggle label={t('showCategory')} value={value.showCategory} onChange={(showCategory) => set({ showCategory })} />
            {max > 1 && value.impostors > 1 ? (
              <Toggle label={t('partners')} value={value.partners} onChange={(partners) => set({ partners })} />
            ) : null}
          </>
        ) : null}
        {!online ? (
          <Toggle label={t('secretVote')} sub={t('secretVoteSub')} value={value.secretVote} onChange={(secretVote) => set({ secretVote })} />
        ) : null}
      </Section>
    </>
  );
}

const s = StyleSheet.create({
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, borderRadius: 12, paddingHorizontal: 13, backgroundColor: C.panel },
});
