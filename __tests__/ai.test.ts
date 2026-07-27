import { describe, it, expect } from 'vitest';
import { bestMove, chooseMove } from '../lib/ai';
import {
  emptyBoard,
  applyMove,
  emptyIndices,
  getStatus,
  other,
  type Board,
  type Player,
} from '../lib/game';

describe('bestMove', () => {
  it('takes an immediate win', () => {
    // X has 0,1 — winning move is 2.
    const b: Board = ['X', 'X', null, 'O', 'O', null, null, null, null];
    expect(bestMove(b, 'X')).toBe(2);
  });

  it('blocks an immediate loss', () => {
    // O threatens 0,1 — X must block at 2.
    const b: Board = ['O', 'O', null, 'X', null, null, null, null, null];
    expect(bestMove(b, 'X')).toBe(2);
  });
});

/** Play a full game: `aiPlayer` uses hard minimax, the opponent plays randomly. */
function hardAiVsRandom(aiPlayer: Player): Player | 'draw' {
  let board = emptyBoard();
  let turn: Player = 'X';
  while (getStatus(board).state === 'playing') {
    let move: number;
    if (turn === aiPlayer) {
      move = chooseMove(board, aiPlayer, 'hard');
    } else {
      const open = emptyIndices(board);
      move = open[Math.floor(Math.random() * open.length)];
    }
    board = applyMove(board, move, turn);
    turn = other(turn);
  }
  const s = getStatus(board);
  return s.state === 'won' ? s.winner! : 'draw';
}

describe('hard AI is unbeatable', () => {
  it('never loses over many random games, as both X and O', () => {
    for (let game = 0; game < 200; game++) {
      const ai: Player = game % 2 === 0 ? 'X' : 'O';
      const result = hardAiVsRandom(ai);
      expect(result).not.toBe(other(ai)); // the opponent never wins
    }
  });
});
