'use client';

import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Board as BoardType } from '@/lib/game';
import { Cell } from './Cell';

interface Props {
  board: BoardType;
  onPlay: (i: number) => void;
  /** false while the AI is thinking or the game is over */
  interactive: boolean;
  winningLine: number[] | null;
  shake?: boolean;
}

export function Board({ board, onPlay, interactive, winningLine, shake }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focused, setFocused] = useState(0);

  /* Nine ref callbacks, created once. Inline `(el) => { refs.current[i] = el }`
     is a fresh function on every render, which both defeats Cell's memo and
     makes React detach and re-attach every ref on each pass. */
  const setCellRef = useMemo(
    () =>
      Array.from(
        { length: 9 },
        (_, i) => (el: HTMLButtonElement | null) => {
          refs.current[i] = el;
        },
      ),
    [],
  );

  const focusCell = (i: number) => {
    const clamped = Math.max(0, Math.min(8, i));
    setFocused(clamped);
    refs.current[clamped]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next = focused;
    switch (e.key) {
      case 'ArrowRight': next = focused % 3 === 2 ? focused : focused + 1; break;
      case 'ArrowLeft': next = focused % 3 === 0 ? focused : focused - 1; break;
      case 'ArrowDown': next = focused + 3 > 8 ? focused : focused + 3; break;
      case 'ArrowUp': next = focused - 3 < 0 ? focused : focused - 3; break;
      case 'Home': next = 0; break;
      case 'End': next = 8; break;
      default: return;
    }
    e.preventDefault();
    focusCell(next);
  };

  const winSet = new Set(winningLine ?? []);

  return (
    <div
      role="grid"
      aria-label="Tic tac toe board"
      onKeyDown={handleKeyDown}
      className={`skeu-inset grid grid-cols-3 gap-2 rounded-3xl p-2 sm:gap-3 sm:p-3 ${shake ? 'shake' : ''}`}
    >
      {[0, 1, 2].map((r) => (
        // display:contents keeps the CSS grid flat while giving valid grid > row > gridcell semantics
        <div role="row" key={r} className="contents">
          {[0, 1, 2].map((c) => {
            const i = r * 3 + c;
            return (
              <Cell
                key={i}
                value={board[i]}
                index={i}
                interactive={interactive && board[i] === null}
                isWinning={winSet.has(i)}
                tabIndex={i === focused ? 0 : -1}
                onPlay={onPlay}
                onFocus={setFocused}
                innerRef={setCellRef[i]}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
