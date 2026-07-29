'use client';

import type { Player } from '@/lib/game';
import { Magnetic } from '@/components/ui/magnetic';

interface Props {
  nameX: string;
  nameO: string;
  /** Already decided by the time this screen shows — never changed here. */
  startingPlayer: Player;
  onStart: () => void;
  onBack?: () => void;
}

/* Sits between the side pick and the first move: the symbols are settled, the
   board is not yet playable. This screen only reads that assignment — it has
   no setter for it — so there is no path by which showing the rules can alter
   who plays what. */
export function Rules({ nameX, nameO, startingPlayer, onStart, onBack }: Props) {
  const starterName = startingPlayer === 'X' ? nameX : nameO;

  const RULES = [
    'The board is a 3 × 3 grid of nine empty squares.',
    `Players alternate turns, one mark per turn. ${starterName} (${startingPlayer}) moves first.`,
    'A mark can only be placed on an empty square. A taken square stays taken.',
    'Line up three of your own marks — across, down, or diagonally — to win.',
    'If all nine squares fill with no line, the round is a draw.',
    'The round ends the instant a line is made.',
  ];

  return (
    <div className="relative w-full max-w-md rounded-3xl skeu-raised p-6">
      <h2 className="font-display text-[2.05rem]">How it plays</h2>
      <p className="font-support mt-3 text-[12px] text-muted">Read before the first move.</p>

      {/* Acknowledges the choice just made, without offering any way to change
          it — the assignment is displayed, not editable. */}
      <div className="mt-5 flex items-stretch gap-2">
        {(
          [
            ['X', nameX] as const,
            ['O', nameO] as const,
          ]
        ).map(([symbol, name]) => (
          <div key={symbol} className="skeu-inset flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3">
            <span className={`font-mark text-[2rem] ${symbol === 'X' ? 'text-x' : 'text-o'}`}>
              {symbol}
            </span>
            <span className="truncate text-[1.05rem] font-semibold">{name}</span>
          </div>
        ))}
      </div>

      <ol className="mt-5 flex flex-col gap-3">
        {RULES.map((rule, i) => (
          <li key={i} className="flex gap-3">
            <span
              className="font-ui mt-0.5 shrink-0 text-[0.8rem] font-bold text-[var(--accent)]"
              aria-hidden
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-[0.98rem] leading-snug text-muted">{rule}</span>
          </li>
        ))}
      </ol>

      <p className="mt-4 text-[0.9rem] leading-snug text-muted">
        <span className="font-semibold text-text">Undo</span> takes back the last move.{' '}
        <span className="font-semibold text-text">Restart</span> clears the board and keeps the
        scores.
      </p>

      <div className="mt-6 flex gap-2">
        {onBack && (
          <Magnetic>
            <button
              type="button"
              onClick={onBack}
              className="flow-btn skeu-btn font-ui rounded-xl px-5 py-3 text-[0.95rem] font-semibold tracking-[0.12em] text-text uppercase"
            >
              Back
            </button>
          </Magnetic>
        )}
        <Magnetic className="flex-1">
          <button
            type="button"
            autoFocus
            onClick={onStart}
            className="flow-btn flow-btn-invert skeu-btn-accent font-ui w-full rounded-xl px-5 py-3 text-[0.95rem] font-bold tracking-[0.12em] text-on-accent uppercase"
          >
            Start game
          </button>
        </Magnetic>
      </div>
    </div>
  );
}
