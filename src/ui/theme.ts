import { Platform } from 'react-native';

export const C = {
  bg: '#0E2B2E',
  panel: '#17403F',
  line: '#2B5B58',
  cream: '#FFF3DA',
  creamDim: '#EBD9B4',
  ink: '#10201F',
  inkSoft: '#5B5A48',
  muted: '#A9C9C2',
  beak: '#FF8A1F',
  beakDark: '#C75F05',
  yolk: '#FFC93C',
  red: '#E5432D',
  redDark: '#A82B1A',
  mint: '#7FD6B4',
  mintDark: '#3F9B7B',
};

export const F = {
  show: 'BagelFatOne_400Regular',
  body: 'Figtree_500Medium',
  strong: 'Figtree_700Bold',
  heavy: 'Figtree_800ExtraBold',
};

/** Penas dos jogadores: legíveis no papel creme e no fundo escuro. */
export const PLUMES = [
  '#D9483B', '#2F7DD1', '#3C9A4E', '#B4529E', '#C98A12', '#1E9AA6',
  '#7A5BD0', '#A3622E', '#E0709A', '#6B8E23', '#5F7484', '#F0672B',
];
export const plume = (i: number) => PLUMES[((i % PLUMES.length) + PLUMES.length) % PLUMES.length];

export const noSelect = Platform.OS === 'web' ? ({ userSelect: 'none', touchAction: 'manipulation' } as object) : {};
