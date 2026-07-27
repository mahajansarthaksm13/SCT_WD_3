'use client';

import { useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useGame } from '@/hooks/useGame';
import { chooseMove } from '@/lib/ai';
import { other, type Player, type Status } from '@/lib/game';
import type { Setup } from '@/lib/types';
import { Board } from './Board';
import { PlayerPanel } from './PlayerPanel';
import { ResultOverlay, type Outcome } from './ResultOverlay';
import { Magnetic } from '@/components/ui/magnetic';

interface Props {
  setup: Setup;
  startingPlayer: Player;
  onGameEnd: (status: Status) => void;
  onPlayAgain: () => void;
  onMenu: () => void;
}

export function GameScreen({ setup, startingPlayer, onGameEnd, onPlayAgain, onMenu }: Props) {
  // `play` for the local player (mover comes from reducer state, so the
  // callback is stable), `place` for the AI moving as a named symbol.
  const { state, play, place, undo, reset } = useGame(startingPlayer);
  const { board, current, status, history } = state;

  const isCpu = setup.mode === 'cpu';
  const humanSymbol = setup.chooserSymbol; // in cpu mode this is the human's pick
  const aiSymbol = other(humanSymbol);

  const nameFor = (s: Player): string => (s === 'X' ? setup.nameX : setup.nameO);
  const nameX = setup.nameX;
  const nameO = setup.nameO;

  const thinking = isCpu && status.state === 'playing' && current === aiSymbol;
  const gameOver = status.state !== 'playing';
  const interactive = !gameOver && !thinking;

  // The computer takes its turn (briefly delayed so it feels deliberate).
  useEffect(() => {
    if (!thinking) return;
    const t = setTimeout(() => {
      const move = chooseMove(board, aiSymbol, setup.difficulty);
      if (move >= 0) place(move, aiSymbol);
    }, 480);
    return () => clearTimeout(t);
  }, [thinking, board, aiSymbol, setup.difficulty, place]);

  // Outcome from the local viewer's perspective.
  const outcome: Outcome | null = useMemo(() => {
    if (status.state === 'draw') return 'draw';
    if (status.state === 'won') {
      if (!isCpu) return 'win'; // pvp: the winner celebrates
      return status.winner === humanSymbol ? 'win' : 'lose';
    }
    return null;
  }, [status, isCpu, humanSymbol]);

  // Bump the score + celebrate exactly once per game. This component is keyed by
  // round in App, so the ref resets each new game.
  const endedRef = useRef(false);
  useEffect(() => {
    if (gameOver && !endedRef.current) {
      endedRef.current = true;
      onGameEnd(status);
      if (outcome === 'win') {
        confetti({ particleCount: 140, spread: 70, origin: { y: 0.6 } });
      }
    }
  }, [gameOver, status, outcome, onGameEnd]);

  const announcement = gameOver
    ? status.state === 'draw'
      ? "It's a draw."
      : `${nameFor(status.winner!)} wins.`
    : thinking
      ? 'Computer is thinking.'
      : `${nameFor(current)}'s turn, ${current}.`;

  const title =
    status.state === 'draw'
      ? "It's a draw!"
      : outcome === 'win'
        ? isCpu
          ? 'You win!'
          : `${nameFor(status.winner!)} wins!`
        : 'Computer wins';

  const subtitle =
    status.state === 'draw'
      ? 'Nobody blinked.'
      : outcome === 'lose'
        ? 'The machine holds the line — try Easy or Medium?'
        : `${nameFor(status.winner!)} (${status.winner}) takes the round.`;

  const undoSteps = isCpu ? 2 : 1;
  const canUndo = interactive && history.length > 0;

  const controlBtn =
    'flow-btn skeu-btn font-ui rounded-xl px-4 py-2 text-[0.85rem] font-semibold tracking-[0.14em] uppercase disabled:opacity-40';

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-stretch gap-2">
        <PlayerPanel name={nameX} symbol="X" active={current === 'X' && !gameOver} thinking={thinking && aiSymbol === 'X'} />
        <PlayerPanel name={nameO} symbol="O" active={current === 'O' && !gameOver} thinking={thinking && aiSymbol === 'O'} />
      </div>

      <div className="relative">
        <Board
          board={board}
          onPlay={play}
          interactive={interactive}
          winningLine={status.line}
          shake={outcome === 'lose'}
        />
        {gameOver && outcome && (
          <ResultOverlay
            outcome={outcome}
            title={title}
            subtitle={subtitle}
            onPlayAgain={onPlayAgain}
            onMenu={onMenu}
          />
        )}
      </div>

      <div className="flex items-center justify-center gap-2">
        <Magnetic>
          <button type="button" onClick={() => undo(undoSteps)} disabled={!canUndo} className={controlBtn}>
            ↶ Undo
          </button>
        </Magnetic>
        <Magnetic>
          <button type="button" onClick={() => reset(startingPlayer)} className={controlBtn}>
            ↻ Restart
          </button>
        </Magnetic>
        <Magnetic>
          <button type="button" onClick={onMenu} className={controlBtn}>
            ⌂ Menu
          </button>
        </Magnetic>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
