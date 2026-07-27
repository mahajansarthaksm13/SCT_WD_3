import { describe, it, expect } from 'vitest';
import {
  calculateWinner,
  isDraw,
  getStatus,
  isLegalMove,
  emptyBoard,
  WIN_LINES,
  type Board,
} from '../lib/game';

describe('calculateWinner', () => {
  it('detects a win on every line', () => {
    for (const line of WIN_LINES) {
      const b = emptyBoard();
      for (const i of line) b[i] = 'X';
      const win = calculateWinner(b);
      expect(win?.winner).toBe('X');
      expect(win?.line).toEqual(line);
    }
  });

  it('returns null on empty and partial boards', () => {
    expect(calculateWinner(emptyBoard())).toBeNull();
    const b = emptyBoard();
    b[0] = 'X';
    b[1] = 'O';
    expect(calculateWinner(b)).toBeNull();
  });
});

describe('isDraw / getStatus', () => {
  it('detects a full draw', () => {
    // X O X / X X O / O X O — full board, no line completed.
    const b: Board = ['X', 'O', 'X', 'X', 'X', 'O', 'O', 'X', 'O'];
    expect(calculateWinner(b)).toBeNull();
    expect(isDraw(b)).toBe(true);
    expect(getStatus(b).state).toBe('draw');
  });

  it('reports playing and won states', () => {
    expect(getStatus(emptyBoard()).state).toBe('playing');
    const win: Board = ['X', 'X', 'X', null, null, null, null, null, null];
    const s = getStatus(win);
    expect(s.state).toBe('won');
    expect(s.winner).toBe('X');
    expect(s.line).toEqual([0, 1, 2]);
  });
});

describe('isLegalMove (anti-cheat gate)', () => {
  it('accepts an empty cell on your turn', () => {
    expect(isLegalMove(emptyBoard(), 4, 'X', 'X')).toBe(true);
  });

  it('rejects a filled cell', () => {
    const b = emptyBoard();
    b[4] = 'O';
    expect(isLegalMove(b, 4, 'X', 'X')).toBe(false);
  });

  it('rejects an out-of-turn move', () => {
    // mover is O but it is X's turn.
    expect(isLegalMove(emptyBoard(), 0, 'O', 'X')).toBe(false);
  });

  it('rejects a move after the game is decided', () => {
    const b: Board = ['X', 'X', 'X', null, null, null, 'O', 'O', null];
    expect(isLegalMove(b, 3, 'O', 'O')).toBe(false);
  });
});
