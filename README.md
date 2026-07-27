# Tic-Tac-Toe

A polished two-player and vs-computer tic-tac-toe game. Animated onboarding,
an unbeatable minimax AI with difficulty levels, anti-cheat game state, score
persistence, dark/light theming, and full keyboard accessibility.

Built with **Next.js (App Router) · React · TypeScript · Tailwind CSS**.

## Features

- **Two ways to play** — pass-and-play multiplayer, or vs the computer.
- **Unbeatable AI** — minimax with alpha-beta pruning. Three levels:
  - *Easy* — random moves
  - *Medium* — half optimal, half random
  - *Hard* — plays perfectly, never loses
- **Guided flow** — entry animation → name → mode → **side (chosen fresh each round)**.
  In multiplayer, Player 1 names themselves and picks X or O, then Player 2 is
  named and gets the other symbol. Against the computer, a coin toss decides who
  moves first.
- **Anti-cheat by construction** — a single validated reducer is the only way the
  board changes, so occupied-cell clicks, out-of-turn clicks, moves after the game
  is decided, and DOM/console tampering can't inject an illegal state. The board is
  locked while the computer is thinking, and turns strictly alternate.
- **Distinct win / loss / draw** — winning line highlights and pulses, a confetti
  burst on a win, a shake on a loss.
- **Score tracking** — X / O / draw tallies persisted in `localStorage`.
- **Theme** — dark / light toggle, remembered across sessions (no flash).
- **Undo** — take back the last move (a full turn against the computer).
- **Accessible** — the board is an ARIA grid you can play entirely by keyboard
  (arrow keys to move, Enter/Space to place), with labelled cells and live
  announcements of turns and results.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build
npm start       # serve the production build
npm test        # run the unit tests (Vitest)
npm run lint    # lint
```

## How it works

- **`lib/game.ts`** — pure, framework-free rules: winner detection, draw, status,
  and `isLegalMove` — the one gate every move passes through.
- **`lib/ai.ts`** — minimax with alpha-beta pruning; the depth-adjusted score makes
  the AI win as fast and lose as slowly as possible.
- **`hooks/useGame.ts`** — a `useReducer` that owns the board, turn, history (for
  undo), and status. Illegal actions are no-ops, which is what makes cheating
  impossible.
- **`hooks/usePersistedState.ts`** — `useState` mirrored to `localStorage`.
- **`components/App.tsx`** — the screen state machine wiring the flow together;
  `components/game/*` and `components/screens/*` are the views.

## Tests

Unit tests cover the game rules and the AI:

- every winning line, draw detection, and the `isLegalMove` anti-cheat gate;
- the AI takes an immediate win, blocks an immediate loss, and — across 200 random
  games as both X and O — the Hard AI never loses.

```bash
npm test
```
