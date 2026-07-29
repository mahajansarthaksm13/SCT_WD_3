'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Player, Status } from '@/lib/game';
import type { Difficulty } from '@/lib/ai';
import { emptyScores, type Mode, type Scores, type Setup } from '@/lib/types';
import { usePersistedState } from '@/hooks/usePersistedState';
import { Scoreboard } from './Scoreboard';
import { Intro } from './screens/Intro';
import { NameEntry } from './screens/NameEntry';
import { ModeSelect } from './screens/ModeSelect';
import { CoinToss } from './screens/CoinToss';
import { SideSelect } from './screens/SideSelect';
import { Rules } from './screens/Rules';
import { GameScreen } from './game/GameScreen';

/* Mode is chosen first — it decides how many names the next screen asks for,
   so asking for names ahead of it would mean coming back for another. */
/* 'rules' sits between the side pick and the board: symbols are settled, but
   no move is possible until it is dismissed. There is no transition from
   'side' straight to 'game'. */
type Phase = 'intro' | 'mode' | 'names' | 'toss' | 'side' | 'rules' | 'game';

export function App() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [mode, setMode] = useState<Mode>('cpu');
  const [difficulty, setDifficulty] = useState<Difficulty>('hard');
  const [p1Name, setP1Name] = useState('');
  const [p2Name, setP2Name] = useState('');
  const [chooserSymbol, setChooserSymbol] = useState<Player>('X');
  const [startingPlayer, setStartingPlayer] = useState<Player>('X');
  /* pvp only: which player won the toss, and so gets first pick of symbol.
     The loser takes whatever is left. Solo play never tosses — it is always
     the one human choosing. */
  const [tossWinner, setTossWinner] = useState<1 | 2>(1);
  const [round, setRound] = useState(0);
  const [scores, setScores] = usePersistedState<Scores>('ttt-scores', emptyScores);

  const p1 = p1Name || 'Player 1';
  const p2 = p2Name || 'Player 2';
  const chooser = mode === 'cpu' ? p1Name || 'You' : tossWinner === 1 ? p1 : p2;
  const nonChooser = mode === 'cpu' ? 'Computer' : tossWinner === 1 ? p2 : p1;

  // chooserSymbol is the symbol the chooser picked, so the names anchor to
  // them — in pvp that is the toss winner, who may well not be Player 1.
  const nameFor = (s: Player): string => (s === chooserSymbol ? chooser : nonChooser);

  const setup: Setup = {
    mode,
    difficulty,
    nameX: nameFor('X'),
    nameO: nameFor('O'),
    chooserSymbol,
  };

  /* Locks in the symbol and who opens, then stops at the rules rather than the
     board. cpu: a coin toss decides who starts, independent of symbol.
     pvp: X starts. */
  const prepareGame = (symbol: Player) => {
    setChooserSymbol(symbol);
    setStartingPlayer(mode === 'cpu' ? (Math.random() < 0.5 ? 'X' : 'O') : 'X');
    setRound((r) => r + 1);
    setPhase('rules');
  };

  const handleGameEnd = (status: Status) => {
    setScores((s) => {
      if (status.state === 'draw') return { ...s, draws: s.draws + 1 };
      if (status.winner) return { ...s, [status.winner]: s[status.winner] + 1 };
      return s;
    });
  };

  function renderPhase() {
    switch (phase) {
      case 'intro':
        return <Intro onStart={() => setPhase('mode')} />;
      case 'mode':
        return (
          <ModeSelect
            initialMode={mode}
            initialDifficulty={difficulty}
            onSelect={(m, d) => {
              setMode(m);
              setDifficulty(d);
              setPhase('names');
            }}
            onBack={() => setPhase('intro')}
          />
        );
      case 'names':
        // One screen either way — the chosen mode decides how many fields it
        // carries, and nothing else rides along on it.
        return mode === 'pvp' ? (
          <NameEntry
            key="pvp"
            heading="Who's playing?"
            fields={[
              { label: 'Player 1', placeholder: 'Enter a name', defaultValue: p1Name },
              { label: 'Player 2', placeholder: 'Enter a name', defaultValue: p2Name },
            ]}
            onSubmit={([a, b]) => {
              setP1Name(a);
              setP2Name(b);
              setPhase('toss');
            }}
            onBack={() => setPhase('mode')}
          />
        ) : (
          <NameEntry
            key="cpu"
            heading="What's your name?"
            fields={[{ label: 'Your name', placeholder: 'Enter a name', defaultValue: p1Name }]}
            onSubmit={([n]) => {
              setP1Name(n);
              setPhase('side');
            }}
            onBack={() => setPhase('mode')}
          />
        );
      case 'toss':
        return (
          <CoinToss
            p1Name={p1}
            p2Name={p2}
            onDone={(w) => {
              setTossWinner(w);
              setPhase('side');
            }}
            onBack={() => setPhase('names')}
          />
        );
      case 'side':
        return (
          <SideSelect
            chooserName={mode === 'cpu' ? p1Name || 'You' : chooser}
            hint={mode === 'pvp' ? `${nonChooser} takes the other side.` : undefined}
            onSelect={prepareGame}
            onBack={() => setPhase(mode === 'pvp' ? 'toss' : 'names')}
          />
        );
      case 'rules':
        return (
          <Rules
            nameX={nameFor('X')}
            nameO={nameFor('O')}
            startingPlayer={startingPlayer}
            onStart={() => setPhase('game')}
            onBack={() => setPhase('side')}
          />
        );
      case 'game':
        return (
          <GameScreen
            setup={setup}
            startingPlayer={startingPlayer}
            onGameEnd={handleGameEnd}
            onPlayAgain={() => setPhase('side')}
            onMenu={() => setPhase('mode')}
          />
        );
    }
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 py-5">
      {/* flex-wrap so the scoreboard drops to its own full-width row on narrow
          screens rather than being squeezed against the wordmark. */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex shrink-0 items-center gap-2">
          {/* Real letters, not ✕ and ◯. The geometric symbols are absent from
              the script's glyph set, so they silently fell back to the sans
              and the logo sat in a different face from everything else. */}
          <span className="font-mark text-[1.65rem] text-x" aria-hidden>
            X
          </span>
          <span className="font-mark text-[1.65rem] text-o" aria-hidden>
            O
          </span>
          <span className="font-display ml-1.5 text-[1.65rem]">Tic-Tac-Toe</span>
        </div>
        {phase === 'game' && (
          <Scoreboard
            scores={scores}
            nameX={nameFor('X')}
            nameO={nameFor('O')}
            onReset={() => setScores(emptyScores)}
          />
        )}
      </header>

      <main className="flex flex-1 items-center justify-center pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${phase}:${round}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="flex w-full justify-center"
          >
            {renderPhase()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
