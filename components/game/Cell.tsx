'use client';

import { memo, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { Cell as CellValue } from '@/lib/game';

interface Props {
  value: CellValue;
  index: number;
  interactive: boolean;
  isWinning: boolean;
  tabIndex: number;
  onPlay: (i: number) => void;
  onFocus: (i: number) => void;
  innerRef: (el: HTMLButtonElement | null) => void;
}

/* memo'd because a move changes exactly one of nine cells, but re-rendered all
   nine. It only pays off because every prop below is now referentially stable
   across a move: `onPlay` is a useCallback in GameScreen, `onFocus` is a
   setState, and `innerRef` is one of nine callbacks created once in Board.
   Without those three, memo compares a fresh function each render and never
   skips anything. */
export const Cell = memo(function Cell({
  value,
  index,
  interactive,
  isWinning,
  tabIndex,
  onPlay,
  onFocus,
  innerRef,
}: Props) {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  const label = `Row ${row}, column ${col}, ${value ?? 'empty'}`;
  const glow = value === 'X' ? 'var(--x)' : 'var(--o)';

  return (
    <button
      ref={innerRef}
      type="button"
      role="gridcell"
      aria-label={label}
      aria-disabled={!interactive}
      tabIndex={tabIndex}
      onFocus={() => onFocus(index)}
      onClick={() => interactive && onPlay(index)}
      className={[
        'flex aspect-square items-center justify-center rounded-2xl',
        'font-mark text-[3.3rem] leading-none select-none transition-all sm:text-[4rem]',
        // Empty cells read as sockets stamped into the board; a played cell
        // becomes a piece sitting proud of it.
        value ? 'skeu-tile' : 'skeu-socket',
        interactive ? 'cursor-pointer hover:brightness-[1.04]' : 'cursor-default',
        isWinning ? 'win-cell' : '',
      ].join(' ')}
      style={isWinning ? ({ boxShadow: `inset 0 0 0 2px ${glow}` } as CSSProperties) : undefined}
    >
      {value && (
        <motion.span
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          className={value === 'X' ? 'text-x' : 'text-o'}
        >
          {value}
        </motion.span>
      )}
    </button>
  );
});
