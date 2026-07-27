'use client';

import { motion } from 'framer-motion';

export type Outcome = 'win' | 'lose' | 'draw';

interface Props {
  outcome: Outcome;
  title: string;
  subtitle?: string;
  onPlayAgain: () => void;
  onMenu: () => void;
}

const EMOJI: Record<Outcome, string> = { win: '🎉', lose: '🤖', draw: '🤝' };

export function ResultOverlay({ outcome, title, subtitle, onPlayAgain, onMenu }: Props) {
  const accent = outcome === 'win' ? 'text-x' : outcome === 'lose' ? 'text-o' : 'text-chip-text';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-black/40 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
    >
      <motion.div
        initial={{ scale: 0.8, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="relative w-full max-w-xs rounded-3xl skeu-raised p-6 text-center"
      >
        <div className="text-4xl" aria-hidden>
          {EMOJI[outcome]}
        </div>
        <h2 className={`font-display mt-2 text-[2.45rem] ${accent}`}>{title}</h2>
        {subtitle && (
          <p className="font-support mt-3 text-[12px] text-chip-muted">{subtitle}</p>
        )}
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={onPlayAgain}
            className="flow-btn flow-btn-invert skeu-btn-accent font-ui rounded-xl px-5 py-3 text-[0.95rem] font-bold tracking-[0.12em] text-on-accent uppercase"
          >
            Play again
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="flow-btn skeu-btn font-ui rounded-xl px-5 py-3 text-[0.95rem] font-semibold tracking-[0.12em] text-chip-muted uppercase"
          >
            Main menu
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
