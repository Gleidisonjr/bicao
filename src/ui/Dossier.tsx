import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import type { PublicState } from '@/game/types';
import { useT } from '@/i18n';
import { record } from '@/store/dossier';
import { getPrefs, setPrefs } from '@/store/prefs';
import { Button } from './kit';

// Rodadas locais recomeçam do 1 a cada abertura do app.
const opened = Date.now().toString(36);

export function useDossier(state: PublicState | null, game: string) {
  const over = state?.phase === 'result' ? state.round : 0;
  useEffect(() => {
    if (!over || !state) return;
    const before = getPrefs().dossier;
    const next = record(before, state, game === 'local' ? opened : game);
    if (next !== before) setPrefs({ dossier: next });
    // Só importa a chegada ao resultado, não cada atualização da sala.
  }, [over, game]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function DossierLink() {
  const { t } = useT();
  const router = useRouter();
  return <Button kind="soft" icon="folder-account-outline" label={t('dossier')} onPress={() => router.push('/dossie')} />;
}
