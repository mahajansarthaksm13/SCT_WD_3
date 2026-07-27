'use client';

import { useState } from 'react';
import type { Mode } from '@/lib/types';
import type { Difficulty } from '@/lib/ai';
import { Magnetic } from '@/components/ui/magnetic';

interface Props {
  initialMode?: Mode;
  initialDifficulty?: Difficulty;
  onSelect: (mode: Mode, difficulty: Difficulty) => void;
  onBack?: () => void;
}

const DIFFS: { id: Difficulty; label: string; note: string }[] = [
  { id: 'easy', label: 'Easy', note: 'Random' },
  { id: 'medium', label: 'Medium', note: 'Half-smart' },
  { id: 'hard', label: 'Hard', note: 'Unbeatable' },
];

export function ModeSelect({ initialMode, initialDifficulty = 'hard', onSelect, onBack }: Props) {
  const [mode, setMode] = useState<Mode | null>(initialMode ?? null);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);

  /* A markup helper, not a component — lowercase and called directly below.
     Declared as a component it would be a fresh type on every render, which
     remounts the button (and drops focus) each time mode changes. */
  const modeCard = ({ id, title, desc, icon }: { id: Mode; title: string; desc: string; icon: string }) => (
    <button
      type="button"
      onClick={() => setMode(id)}
      aria-pressed={mode === id}
      className={`flow-btn flex flex-1 flex-col items-start gap-1 rounded-2xl p-4 text-left ${
        // Selected reads as latched down into the card; unselected stands proud.
        mode === id ? 'skeu-latched' : 'skeu-btn'
      }`}
    >
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <span className={`text-[1.1rem] font-bold ${mode === id ? 'text-[var(--accent)]' : ''}`}>
        {title}
      </span>
      <span className="text-[0.95rem] text-muted">{desc}</span>
    </button>
  );

  return (
    <div className="relative w-full max-w-md rounded-3xl skeu-raised p-6">
      <h2 className="font-display text-[2.05rem]">Choose a mode</h2>
      <div className="mt-4 flex gap-3">
        {modeCard({ id: 'cpu', title: 'vs Computer', desc: 'Play the AI', icon: '🤖' })}
        {modeCard({ id: 'pvp', title: 'Multiplayer', desc: 'Two players, one device', icon: '👥' })}
      </div>

      {mode === 'cpu' && (
        <div className="mt-5">
          <p className="mb-2 text-[0.95rem] font-semibold text-muted">Difficulty</p>
          <div className="flex gap-2">
            {DIFFS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDifficulty(d.id)}
                aria-pressed={difficulty === d.id}
                className={`flow-btn flex-1 rounded-xl px-3 py-2 text-center text-[0.95rem] ${
                  difficulty === d.id ? 'skeu-latched font-bold' : 'skeu-btn'
                }`}
              >
                <span className={`block ${difficulty === d.id ? 'text-[var(--accent)]' : ''}`}>
                  {d.label}
                </span>
                <span className="block text-[12px] text-muted">{d.note}</span>
              </button>
            ))}
          </div>
        </div>
      )}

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
            disabled={!mode}
            onClick={() => mode && onSelect(mode, difficulty)}
            className="flow-btn flow-btn-invert skeu-btn-accent font-ui w-full rounded-xl px-5 py-3 text-[0.95rem] font-bold tracking-[0.12em] text-on-accent uppercase"
          >
            Continue
          </button>
        </Magnetic>
      </div>
    </div>
  );
}
