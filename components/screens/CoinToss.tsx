'use client';

import { useState } from 'react';
import { Magnetic } from '@/components/ui/magnetic';

interface Props {
  p1Name: string;
  p2Name: string;
  onDone: (winner: 1 | 2) => void;
  onBack?: () => void;
}

/* The toss is decided the moment the screen mounts — the animation reports a
   result that already exists rather than producing one, so a dropped frame or
   a backgrounded tab can never change who won. */
export function CoinToss({ p1Name, p2Name, onDone, onBack }: Props) {
  const [winner] = useState<1 | 2>(() => (Math.random() < 0.5 ? 1 : 2));
  const [landed, setLanded] = useState(false);

  const winnerName = winner === 1 ? p1Name : p2Name;

  /* Struck type is scaled to the die, not the other way round. Bands measured
     by rendering into the real .coin__name style, not estimated — this face is
     proportional and runs wide, so canvas arithmetic came out ~5px optimistic
     and "BARTHOLOMEW" overflowed by a single pixel. Against the disc's 108px
     of usable line, in caps at 700:

       ≤ 7   17.3px  "SARTHAK"      =  90px   one line
       8–9   14.7px  "JONATHAN"     =  94px   one line
       ≥ 10  11.5px  "BARTHOLOMEW"  = 104px   one line

     The long band grows least on purpose: it is the one already near the edge,
     and the same step the others took would push "BARTHOLOMEW" to 110px and
     wrap it again. Past ~11 characters no readable size fits — 16 would need
     ~9px type, which is fine print, not a coin — so those wrap to two lines
     rather than shrinking into illegibility. */
  const nameSize = (n: string) =>
    n.length <= 7 ? '1.08rem' : n.length <= 9 ? '0.92rem' : '0.72rem';

  return (
    <div className="relative w-full max-w-md rounded-3xl skeu-raised p-6 text-center">
      <h2 className="font-display text-[2.05rem]">Coin toss</h2>
      <p className="font-support mt-3 text-[12px] text-muted">Winner picks X or O.</p>

      <div className="coin-stage mt-6">
        <div
          className="coin"
          // 1800deg and 1980deg are both five full turns; the second lands a
          // half-turn further on, showing the reverse face.
          style={{ ['--coin-end' as string]: winner === 1 ? '1800deg' : '1980deg' }}
          onAnimationEnd={() => setLanded(true)}
          aria-hidden
        >
          <div className="coin__face coin__face--heads">
            <span className="coin__name" style={{ fontSize: nameSize(p1Name) }}>
              {p1Name}
            </span>
          </div>
          <div className="coin__face coin__face--tails">
            <span className="coin__name" style={{ fontSize: nameSize(p2Name) }}>
              {p2Name}
            </span>
          </div>
        </div>
      </div>

      {/* Reserved height either way, so the result does not shunt the card
          upward the instant the coin settles. */}
      <div className="mt-6 min-h-[104px]" aria-live="polite">
        {landed && (
          <>
            <p className="coin-result font-display text-[1.65rem]">{winnerName} won the toss</p>
            <p className="coin-result font-support mt-2 text-[12px] text-muted">
              First pick of X or O.
            </p>
            <Magnetic className="coin-result mt-4 block">
              <button
                type="button"
                autoFocus
                onClick={() => onDone(winner)}
                className="flow-btn flow-btn-invert skeu-btn-accent font-ui w-full rounded-xl px-5 py-3 text-[0.95rem] font-bold tracking-[0.12em] text-on-accent uppercase"
              >
                Continue
              </button>
            </Magnetic>
          </>
        )}
      </div>

      {onBack && (
        <Magnetic className="mt-3">
          <button
            type="button"
            onClick={onBack}
            className="flow-btn skeu-btn font-ui rounded-xl px-5 py-2 text-[0.95rem] font-semibold tracking-[0.12em] text-text uppercase"
          >
            ← Back
          </button>
        </Magnetic>
      )}
    </div>
  );
}
