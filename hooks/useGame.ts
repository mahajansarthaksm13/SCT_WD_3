'use client';

import { useReducer, useCallback } from 'react';
import {
  Board,
  Player,
  Status,
  emptyBoard,
  getStatus,
  isLegalMove,
  applyMove,
  other,
} from '@/lib/game';

interface Snapshot {
  board: Board;
  current: Player;
}

export interface GameState {
  board: Board;
  current: Player; // whose turn it is
  status: Status;
  history: Snapshot[]; // one snapshot per move, for undo
}

type Action =
  // PLAY: the local player taps a cell. The mover is whoever's turn it is, so
  // the reducer reads it from its own state — which means the handler needs no
  // arguments beyond the index and can be a permanently stable callback.
  | { type: 'PLAY'; index: number }
  // PLACE: a move on behalf of a named player (the AI). Keeps the explicit
  // mover so an out-of-turn move is still rejected by the gate below.
  | { type: 'PLACE'; index: number; mover: Player }
  | { type: 'UNDO'; steps?: number }
  | { type: 'RESET'; starting: Player };

function init(starting: Player): GameState {
  const board = emptyBoard();
  return { board, current: starting, status: getStatus(board), history: [] };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'PLAY':
    case 'PLACE': {
      const index = action.index;
      const mover = action.type === 'PLACE' ? action.mover : state.current;
      // The single anti-cheat gate. Occupied cells, out-of-turn moves (mover
      // must equal the current player), and any move after the game is decided
      // are ignored — the only way state changes is a legal move.
      if (!isLegalMove(state.board, index, mover, state.current)) return state;
      const board = applyMove(state.board, index, mover);
      return {
        board,
        current: other(state.current),
        status: getStatus(board),
        history: [...state.history, { board: state.board, current: state.current }],
      };
    }
    case 'UNDO': {
      const steps = Math.min(action.steps ?? 1, state.history.length);
      if (steps <= 0) return state;
      const target = state.history[state.history.length - steps];
      return {
        board: target.board,
        current: target.current,
        status: getStatus(target.board),
        history: state.history.slice(0, state.history.length - steps),
      };
    }
    case 'RESET':
      return init(action.starting);
    default:
      return state;
  }
}

export function useGame(starting: Player) {
  const [state, dispatch] = useReducer(reducer, starting, init);

  /* Stable for the lifetime of the component — no dependency on `current`,
     which is what lets Board and every Cell keep a memo'd identity across a
     move. */
  const play = useCallback((index: number) => dispatch({ type: 'PLAY', index }), []);
  const place = useCallback(
    (index: number, mover: Player) => dispatch({ type: 'PLACE', index, mover }),
    [],
  );
  const undo = useCallback((steps = 1) => dispatch({ type: 'UNDO', steps }), []);
  const reset = useCallback((s: Player) => dispatch({ type: 'RESET', starting: s }), []);

  return { state, play, place, undo, reset };
}
