import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { getPrefs } from '@/store/prefs';

const FILES = {
  tap: require('../../assets/sons/toque.wav'),
  open: require('../../assets/sons/abrir.wav'),
  join: require('../../assets/sons/entrou.wav'),
  turn: require('../../assets/sons/vez.wav'),
  tick: require('../../assets/sons/tique.wav'),
  timeUp: require('../../assets/sons/fim-do-tempo.wav'),
  drum: require('../../assets/sons/rufar.wav'),
  win: require('../../assets/sons/vitoria.wav'),
  bicao: require('../../assets/sons/bicao.wav'),
};
const players: Partial<Record<keyof typeof FILES, AudioPlayer>> = {};

export function play(name: keyof typeof FILES) {
  if (!getPrefs().sound) return;
  try {
    const p = (players[name] ??= createAudioPlayer(FILES[name]));
    // O navegador recusa som antes do primeiro toque: segue sem ele.
    Promise.resolve(p.seekTo(0)).catch(() => {});
    Promise.resolve(p.play() as unknown).catch(() => {});
  } catch {}
}
