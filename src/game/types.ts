export type Lang = 'pt' | 'en';
/** Texto nos dois idiomas: cada aparelho mostra o seu, mesmo na mesma sala. */
export type L = { pt: string; en: string };
/** Texto com ilustrações (índices de src/data/art.ts). */
export type Pic = L & { art?: number[] };

export type Mode = 'word' | 'question' | 'draw';
export type QuestionKind = 'text' | 'score' | 'emoji';

export type Word = { id: string; word: Pic; hint: L; ptOnly?: boolean; form?: WordForm };
/** simple: uma palavra só; compound: expressão; sem valor (nomes próprios, lista da turma): entra sempre. */
export type WordForm = 'simple' | 'compound';
/** Papéis de festa: sempre entre os convidados. */
export type Special = 'guard' | 'ally' | 'vip';
export type QuestionPair = { id: string; kind: QuestionKind; real: L; fake: L };
export type Category = {
  id: string;
  name: L;
  icon: string;
  words: Word[];
  questions: QuestionPair[];
};

export type Settings = {
  mode: Mode;
  categories: string[];
  words: WordForm | 'all';
  impostors: number;
  /** O bicão recebe uma dica (palavra e desenho). */
  hint: boolean;
  /** O bicão vê o nome da categoria. */
  showCategory: boolean;
  /** Com 2+ bicões, eles sabem quem são os parceiros. */
  partners: boolean;
  /** Segurança: investiga uma pessoa ao abrir o convite. */
  guard: boolean;
  /** Cúmplice: sabe a palavra, sabe quem é o bicão e torce por ele. */
  ally: boolean;
  /** Penetra VIP: recebe uma palavra parecida, sem ser avisado. */
  vip: boolean;
  /** Tempo de conversa em segundos; 0 = sem limite. */
  timer: number;
  /** Voltas de pistas ou de desenho. */
  rounds: number;
  /** Local: passar o celular para votar em segredo. */
  secretVote: boolean;
  /** Online: pistas digitadas. Local: faladas. */
  typedClues: boolean;
};

export type Phase = 'lobby' | 'reveal' | 'answer' | 'clues' | 'draw' | 'discuss' | 'vote' | 'guess' | 'result';

export type Player = { id: string; name: string; color: number; score: number; online: boolean };
export type Stroke = { by: string; color: string; width: number; pts: number[] };
export type Secret = {
  category: L;
  word?: Pic;
  /** Palavra do Penetra VIP. */
  decoy?: Pic;
  hint?: L;
  kind?: QuestionKind;
  real?: L;
  fake?: L;
};
export type Outcome = {
  winner: 'guests' | 'impostors';
  reason: 'caught' | 'escaped' | 'guessed';
  deltas: Record<string, number>;
};

/** Estado completo. Só existe no aparelho que conduz a partida. */
export type GameState = {
  phase: Phase;
  settings: Settings;
  players: Player[];
  round: number;
  /** Quem está nesta rodada, na ordem de jogo. */
  order: string[];
  turn: number;
  secret: Secret | null;
  impostors: string[];
  specials: Partial<Record<Special, string>>;
  inspected: { target: string; impostor: boolean } | null;
  ready: string[];
  answers: Record<string, string>;
  clues: { by: string; text: string }[];
  strokes: Stroke[];
  votes: Record<string, string>;
  accused: string[];
  options: Pic[];
  guess: number | null;
  outcome: Outcome | null;
  endsAt: number | null;
  /** Conteúdo já usado, para não repetir. */
  used: string[];
};

/** O que cada jogador recebe em particular. */
export type Role = {
  round: number;
  impostor: boolean;
  /** Só o Segurança e o Cúmplice sabem o próprio papel. */
  special?: 'guard' | 'ally';
  inspected?: { target: string; impostor: boolean };
  /** Para o Cúmplice: quem são os bicões. */
  bosses?: string[];
  word?: Pic;
  hint?: L;
  category?: L;
  question?: L;
  kind?: QuestionKind;
  partners?: string[];
};

/** O que todos na sala podem ver. */
export type PublicState = Omit<GameState, 'secret' | 'impostors' | 'votes' | 'used' | 'answers' | 'inspected'> & {
  secret: Secret | null;
  impostors: string[];
  votes: Record<string, string>;
  voted: string[];
  answered: string[];
  answers: Record<string, string>;
};

export type Action =
  | { type: 'ready'; by: string }
  | { type: 'inspect'; by: string; target: string }
  | { type: 'answer'; by: string; text: string }
  | { type: 'clue'; by: string; text: string }
  | { type: 'stroke'; by: string; stroke: Omit<Stroke, 'by'> }
  | { type: 'pass'; by: string }
  | { type: 'vote'; by: string; target: string }
  | { type: 'guess'; by: string; index: number }
  /** Local, sem voto secreto: o grupo aponta junto. */
  | { type: 'accuse'; targets: string[] }
  /** Quem conduz empurra a partida para a frente. */
  | { type: 'advance' };
