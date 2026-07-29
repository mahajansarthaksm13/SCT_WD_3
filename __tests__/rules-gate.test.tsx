/**
 * @vitest-environment jsdom
 *
 * The rules screen is a gate: symbols are already chosen, but no square is
 * playable until it is dismissed. This drives the real flow rather than
 * asserting on the phase variable, so it fails if any future edit reintroduces
 * a path from the side pick straight to the board.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/* AnimatePresence mode="wait" holds the incoming screen until the outgoing
   one finishes exiting, and that exit is driven by requestAnimationFrame —
   which never runs in jsdom, so every transition would stall. Only the
   presence wrapper is replaced; motion components and useSpring stay real. */
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual<typeof import('framer-motion')>('framer-motion');
  return { ...actual, AnimatePresence: ({ children }: { children: React.ReactNode }) => children };
});

const { App } = await import('@/components/App');

afterEach(cleanup);

const board = () => screen.queryAllByRole('gridcell');

describe('rules gate', () => {
  it('shows the rules after the symbol pick and before any playable square', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /start/i }));

    // Default mode is vs Computer — the shortest path to a symbol pick.
    await user.click(screen.getByRole('button', { name: /continue/i }));

    await user.type(screen.getByRole('textbox'), 'Ada');
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // Symbol pick. Nothing is playable yet.
    expect(board()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Play as X' }));

    // The gate: rules are on screen, the board is not.
    expect(screen.getByRole('heading', { name: /how it plays/i })).toBeTruthy();
    expect(board()).toHaveLength(0);

    // The chosen symbols are acknowledged, and Ada is on X as picked.
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByText('Ada')).toBeTruthy();
    expect(screen.getByText('Computer')).toBeTruthy();

    // Only now does the board exist.
    await user.click(screen.getByRole('button', { name: /start game/i }));
    expect(board()).toHaveLength(9);
  });

  it('does not change the chosen symbol by passing through the rules', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /start/i }));
    await user.click(screen.getByRole('button', { name: /continue/i }));
    await user.type(screen.getByRole('textbox'), 'Ada');
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // Pick O this time — the opposite of the default — and confirm it survives.
    await user.click(screen.getByRole('button', { name: 'Play as O' }));
    await user.click(screen.getByRole('button', { name: /start game/i }));

    /* Each panel pairs one name with one symbol. closest('div') is that panel —
       going one level higher lands on the row holding both, which contains
       every symbol and so can never fail. */
    const panel = screen.getByText('Ada').closest('div');
    expect(panel?.textContent).toContain('O');
    expect(panel?.textContent).not.toContain('X');
  });
});
