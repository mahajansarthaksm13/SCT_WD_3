'use client';

import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/flow-hover-button';
import { Magnetic } from '@/components/ui/magnetic';

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center gap-8 text-center">
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
        className="flex flex-col items-center gap-3"
      >
        <div className="flex gap-2">
          {(['X', 'O', 'X'] as const).map((s, i) => (
            <motion.span
              key={i}
              variants={{ hidden: { opacity: 0, y: 24, rotate: -18 }, show: { opacity: 1, y: 0, rotate: 0 } }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className={`font-mark text-[3.3rem] ${
                s === 'X'
                  ? 'text-x'
                  : 'text-o'
              }`}
            >
              {s}
            </motion.span>
          ))}
        </div>
        {/* The geometric lowercase, as the reference sets its title. Back down
            a step from the serif: this face has a large x-height and wide round
            bowls, so it fills the same space at a smaller value. */}
        <motion.h1
          variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
          className="font-display text-[4.1rem] sm:text-[4.9rem]"
        >
          Tic-Tac-Toe
        </motion.h1>
        {/* Futura caps beneath it, tracked wide — the reference's whole
            gesture. Small on purpose: at this tracking the line reads as a
            deck rule under the title, not as a sentence competing with it. */}
        <motion.p
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
          className="font-support mt-5 max-w-sm text-[12px] text-muted"
        >
          Play a friend, or take on an unbeatable AI. Your move.
        </motion.p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Magnetic radius={110} strength={0.4} max={18}>
        <Button
          animateOnLoad
          onClick={onStart}
          autoFocus
          icon={<Play className="h-5 w-5" fill="currentColor" />}
          /* The sweep is bound to hover only. It used to fire on
             :focus-visible as well, and because this button is autoFocus'd —
             and browsers treat programmatic focus as focus-visible — it landed
             already swept, dark, and stayed that way. The outline suppression
             went with it: keyboard focus is now shown by the global Palesun
             ring rather than by a state indistinguishable from hover. */
          className="skeu-btn-accent font-ui rounded-2xl px-8 py-3 text-[1.08rem] font-semibold tracking-[0.14em] text-on-accent uppercase
          hover:text-sun
          before:bg-deep"
        >
          Start
        </Button>
        </Magnetic>
      </motion.div>
    </div>
  );
}
