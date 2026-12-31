import { useState } from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { awards, emptyDossier } from '@/store/dossier';
import { setPrefs, usePrefs } from '@/store/prefs';
import { Bird } from '@/ui/Bird';
import { Ask, Button, PlayerRow, Screen, Section, T, Ticket } from '@/ui/kit';
import { shareText } from '@/ui/share';
import { C, plume } from '@/ui/theme';

const ICON = { liar: '🎭', nose: '🔎', guilty: '😬', feud: '🥊', lost: '🧭' };

export default function DossierScreen() {
  const { t } = useT();
  const { dossier } = usePrefs();
  const [ask, setAsk] = useState(false);
  const [copied, setCopied] = useState(false);
  const list = awards(dossier);
  const people = Object.values(dossier.people).sort((a, b) => b.rounds - a.rounds);
  const line = (a: (typeof list)[number]) => t(`awardText.${a.id}`, { n: a.n, other: a.other?.name ?? '' });
  const share = async () => {
    const text = [`*${t('dossier')}* (Bicão)`, ...list.map((a) => `${ICON[a.id]} *${t(`awards.${a.id}`)}*: ${a.person.name}\n${line(a)}`)].join('\n\n');
    if (await shareText(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };
  return (
    <>
      <Screen title={t('dossier')} footer={list.length ? <Button icon="share-variant" label={t(copied ? 'copied' : 'shareDossier')} onPress={share} /> : null}>
        <T color={C.muted}>{t(people.length ? 'dossierIntro' : 'dossierEmpty')}</T>
        {list.map((a) => (
          <Ticket key={a.id} top={<T v="title" color={C.ink}>{t(`awards.${a.id}`)}</T>}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Bird color={plume(a.person.color)} size={58} big={a.id === 'liar'} />
              {a.other ? <Bird color={plume(a.other.color)} size={44} /> : null}
              <View style={{ flex: 1 }}>
                <T v="strong" color={C.ink} style={{ fontSize: 20, lineHeight: 26 }}>
                  {a.person.name}
                </T>
                <T color={C.inkSoft}>{line(a)}</T>
              </View>
            </View>
          </Ticket>
        ))}
        {people.length ? (
          <Section title={t('everyone')}>
            <View>
              {people.map((p) => (
                <PlayerRow key={p.name} player={p} note={t('personLine', { rounds: p.rounds, bicao: p.bicao, won: p.won })} />
              ))}
            </View>
            <Button kind="text" label={t('clear')} onPress={() => setAsk(true)} />
          </Section>
        ) : null}
      </Screen>
      <Ask
        open={ask}
        title={t('clear')}
        text={t('clearText')}
        yes={t('clear')}
        onYes={() => {
          setPrefs({ dossier: emptyDossier });
          setAsk(false);
        }}
        onNo={() => setAsk(false)}
      />
    </>
  );
}
