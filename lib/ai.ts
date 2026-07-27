// Computer opponent. `hard` is a full minimax search — provably unbeatable on a
// 3x3 board. `easy` and `medium` dial that strength down for a fair fight.

import {
  Board,
  Player,
  emptyIndices,
  applyMove,
  calculateWinner,
  other,
} from './game';

export type Difficulty = 'easy' | 'medium' | 'hard';

/**
 * Terminal score from the AI's perspective, or null if the board is non-terminal.
 * Depth-adjusted so the AI prefers winning sooner and losing later, which makes
 * it play the human-expected "go for the throat / drag out a loss" line.
 */
function terminalScore(board: Board, aiPlayer: Player, depth: number): number | null {
  const win = calculateWinner(board);
  if (win) return win.winner === aiPlayer ? 10 - depth : depth - 10;
  if (emptyIndices(board).length === 0) return 0; // draw
  return null;
}

// Minimax with alpha-beta pruning. Pruning cuts the ~550k-node full game tree
// down to a few thousand, which keeps Hard mode instant and the test suite fast.
function minimax(
  board: Board,
  toMove: Player,
  aiPlayer: Player,
  depth: number,
  alpha: number,
  beta: number,
): number {
  const terminal = terminalScore(board, aiPlayer, depth);
  if (terminal !== null) return terminal;

  const moves = emptyIndices(board);

  if (toMove === aiPlayer) {
    let best = -Infinity;
    for (const i of moves) {
      best = Math.max(best, minimax(applyMove(board, i, toMove), other(toMove), aiPlayer, depth + 1, alpha, beta));
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break; // opponent already has a better line elsewhere
    }
    return best;
  }

  let best = Infinity;
  for (const i of moves) {
    best = Math.min(best, minimax(applyMove(board, i, toMove), other(toMove), aiPlayer, depth + 1, alpha, beta));
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

/** The optimal move for `aiPlayer`. */
export function bestMove(board: Board, aiPlayer: Player): number {
  const moves = emptyIndices(board);
  let bestScore = -Infinity;
  let choice = moves[0];
  for (const i of moves) {
    const score = minimax(applyMove(board, i, aiPlayer), other(aiPlayer), aiPlayer, 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      choice = i;
    }
  }
  return choice;
}

function randomMove(board: Board): number {
  const moves = emptyIndices(board);
  return moves[Math.floor(Math.random() * moves.length)];
}

/** Pick a move for the given difficulty. Returns -1 only if the board is full. */
export function chooseMove(board: Board, aiPlayer: Player, difficulty: Difficulty): number {
  if (emptyIndices(board).length === 0) return -1;
  switch (difficulty) {
    case 'easy':
      return randomMove(board);
    case 'medium':
      // Half the time optimal, half random — beatable but not a pushover.
      return Math.random() < 0.5 ? randomMove(board) : bestMove(board, aiPlayer);
    case 'hard':
    default:
      return bestMove(board, aiPlayer);
  }
}
