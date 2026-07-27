// Pure, framework-free tic-tac-toe rules. Single source of truth for the UI,
// the AI, and the tests. No React, no DOM, no side effects.

export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[]; // always length 9, index 0..8 = top-left..bottom-right

// The 8 ways to win: 3 rows, 3 columns, 2 diagonals.
export const WIN_LINES: readonly number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

export function emptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

export function other(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export interface WinInfo {
  winner: Player;
  line: number[];
}

/** First completed line, or null if nobody has won yet. */
export function calculateWinner(board: Board): WinInfo | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const v = board[a];
    if (v !== null && v === board[b] && v === board[c]) {
      return { winner: v, line: [...line] };
    }
  }
  return null;
}

export function isDraw(board: Board): boolean {
  return !calculateWinner(board) && board.every((c) => c !== null);
}

export type GameState = 'playing' | 'won' | 'draw';

export interface Status {
  state: GameState;
  winner: Player | null;
  line: number[] | null;
}

export function getStatus(board: Board): Status {
  const win = calculateWinner(board);
  if (win) return { state: 'won', winner: win.winner, line: win.line };
  if (board.every((c) => c !== null)) return { state: 'draw', winner: null, line: null };
  return { state: 'playing', winner: null, line: null };
}

export function emptyIndices(board: Board): number[] {
  const out: number[] = [];
  board.forEach((c, i) => {
    if (c === null) out.push(i);
  });
  return out;
}

/** Returns a NEW board with `player` placed at `i` (never mutates input). */
export function applyMove(board: Board, i: number, player: Player): Board {
  const next = board.slice();
  next[i] = player;
  return next;
}

/**
 * The one gatekeeper for anti-cheat. A move is legal only when the cell is
 * empty, the game is still in progress, and it is genuinely `mover`'s turn.
 * The reducer and the UI both route through this, so an out-of-turn, occupied,
 * or post-game click can never mutate state.
 */
export function isLegalMove(board: Board, i: number, mover: Player, turn: Player): boolean {
  return (
    Number.isInteger(i) &&
    i >= 0 &&
    i < 9 &&
    board[i] === null &&
    mover === turn &&
    getStatus(board).state === 'playing'
  );
}
