'use client';

import type { Scores } from '@/lib/types';

interface Props {
  scores: Scores;
  nameX: string;
  nameO: string;
  onReset?: () => void;
}

function Stat({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    /* A flex child defaults to min-width:auto and refuses to shrink below its
       content, which is what pushed the whole board off-screen. But shrinking
       to 0 is the opposite failure — the names disappear entirely — so the
       floor is an explicit 3.75rem and `truncate` takes it from there. */
    <div className="flex min-w-[3.75rem] flex-col items-center px-2">
      <span className="font-ui w-full max-w-[14ch] truncate text-center text-[11px] font-semibold tracking-[0.08em] text-chip-muted uppercase">
        {label}
      </span>
      <span className={`font-ui text-[1.2rem] font-bold tabular-nums ${color ?? ''}`}>{value}</span>
    </div>
  );
}

export function Scoreboard({ scores, nameX, nameO, onReset }: Props) {
  return (
    // Same reason as the columns: this is itself a flex child of the header,
    // and needs to be allowed to shrink before it will hand that room down.
    <div className="skeu-inset flex min-w-0 max-w-full items-center gap-1 rounded-full px-2 py-1">
      <Stat label={`${nameX} (X)`} value={scores.X} color="text-x" />
      <span className="h-6 w-px shrink-0 bg-chip-2" />
      <Stat label="Draws" value={scores.draws} color="text-chip-text" />
      <span className="h-6 w-px shrink-0 bg-chip-2" />
      <Stat label={`${nameO} (O)`} value={scores.O} color="text-o" />
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset scores"
          title="Reset scores"
          className="flow-btn ml-1 shrink-0 rounded-full px-2 py-1 text-xs text-chip-muted"
        >
          ↺
        </button>
      )}
    </div>
  );
}
