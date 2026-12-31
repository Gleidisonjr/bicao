import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

/** Mantém a tela acesa durante a partida; navegadores sem suporte seguem sem isso. */
export function useAwake() {
  useEffect(() => {
    const ready = activateKeepAwakeAsync('bicao').catch(() => {});
    return () => void ready.then(() => deactivateKeepAwake('bicao')).catch(() => {});
  }, []);
}
