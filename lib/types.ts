import type { Difficulty } from './ai';
import type { Player } from './game';

export type Mode = 'cpu' | 'pvp';

/** Everything gathered across the setup screens. */
export interface Setup {
  mode: Mode;
  difficulty: Difficulty;
  /* Names resolved to symbols once, by App, rather than shipped as p1/p2 plus
     a rule every consumer re-implements. In pvp the chooser is whoever won the
     toss — not necessarily Player 1 — and that was exactly the assumption two
     separate derivations used to get wrong. */
  nameX: string;
  nameO: string;
  /** Symbol the chooser picked on the Side screen. */
  chooserSymbol: Player;
}

export interface Scores {
  X: number;
  O: number;
  draws: number;
}

export const emptyScores: Scores = { X: 0, O: 0, draws: 0 };
