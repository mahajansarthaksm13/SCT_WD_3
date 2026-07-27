'use client';

import { motion } from 'framer-motion';
import type { Player } from '@/lib/game';

interface Props {
  name: string;
  symbol: Player;
  active: boolean;
  thinking?: boolean;
}

export function PlayerPanel({ name, symbol, active, thinking }: Props) {
  const color = symbol === 'X' ? 'text-x' : 'text-o';
  return (
    <motion.div
      animate={{ scale: active ? 1 : 0.97, opacity: active ? 1 : 0.6 }}
      transition={{ duration: 0.2 }}
      className={[
        'flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition-shadow',
        active ? 'skeu-raised' : 'skeu-inset',
      ].join(' ')}
    >
      <span className={`font-mark text-[2rem] ${color}`}>{symbol}</span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[1.2rem] font-semibold text-chip-text">{name}</span>
        <span className="font-ui h-4 text-[12px] font-semibold tracking-[0.18em] text-chip-muted uppercase">
          {active ? (thinking ? 'Thinking…' : 'To move') : ''}
        </span>
      </span>
    </motion.div>
  );
}
