'use client';

import { motion } from 'framer-motion';
import type { Player } from '@/lib/game';
import { Magnetic } from '@/components/ui/magnetic';

interface Props {
  chooserName: string;
  /** Replaces the default subtitle — used to name the other player in pvp. */
  hint?: string;
  onSelect: (symbol: Player) => void;
  onBack?: () => void;
}

export function SideSelect({ chooserName, hint, onSelect, onBack }: Props) {
  /* Markup helper, not a component — see the note in ModeSelect. Remounting
     this one would also throw away the autoFocus on the X button. */
  const side = ({ symbol, focus }: { symbol: Player; focus?: boolean }) => (
    <motion.button
      type="button"
      autoFocus={focus}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(symbol)}
      aria-label={`Play as ${symbol}`}
      className={`flow-btn skeu-btn font-mark flex aspect-square flex-1 items-center justify-center rounded-3xl text-[4rem] ${
        symbol === 'X' ? 'text-x' : 'text-o'
      }`}
    >
      {symbol}
    </motion.button>
  );

  return (
    <div className="relative w-full max-w-md rounded-3xl skeu-raised p-6 text-center">
      <h2 className="font-display text-[2.05rem]">{chooserName}, pick your side</h2>
      <p className="font-support mt-3 text-[12px] text-muted">
        {hint ?? 'X or O — chosen fresh each round.'}
      </p>
      <div className="mt-5 flex gap-4">
        {side({ symbol: 'X', focus: true })}
        {side({ symbol: 'O' })}
      </div>
      {onBack && (
        <Magnetic className="mt-5">
          <button
            type="button"
            onClick={onBack}
            className="flow-btn skeu-btn font-ui rounded-xl px-5 py-2 text-[0.95rem] font-semibold tracking-[0.12em] text-muted uppercase"
          >
            ← Back
          </button>
        </Magnetic>
      )}
    </div>
  );
}
