/* ── Backdrop ─────────────────────────────────────────────────
   The room the game is played in. A single tic-tac-toe lattice, drawn once
   at architectural scale, with marks resting in the outer cells — never the
   middle third, which is where the card and board sit.

   Two rules keep it premium rather than busy:
   · Nothing here is above 8% opacity. It is felt, not read.
   · Marks are placed in X/O *pairs*. Every glyph has its counterpart nearby,
     so the ground itself carries the idea of an opponent waiting.

   Pure SVG + CSS keyframes: no raster asset to go soft on a retina display,
   no per-frame JavaScript, no layout cost. Server-rendered — no 'use client'.
   ───────────────────────────────────────────────────────────── */

type Mark = {
  kind: 'x' | 'o';
  /** Cell centre in viewBox units. */
  x: number;
  y: number;
  /** Half-extent of the glyph. */
  r: number;
  /** Resting tilt, degrees — hand-placed, not machined. */
  rot: number;
  /** Float travel in viewBox units, and its period. */
  dy: number;
  dur: number;
  delay: number;
};

// Left and right thirds only. The centre column stays clear for the UI.
const MARKS: Mark[] = [
  { kind: 'x', x: 152, y: 122, r: 30, rot: -8, dy: -14, dur: 19, delay: 0 },
  { kind: 'o', x: 268, y: 214, r: 21, rot: 0, dy: 10, dur: 23, delay: -6 },
  { kind: 'o', x: 118, y: 432, r: 18, rot: 0, dy: -9, dur: 26, delay: -11 },
  { kind: 'x', x: 222, y: 528, r: 25, rot: 7, dy: 12, dur: 21, delay: -3 },
  { kind: 'x', x: 166, y: 706, r: 20, rot: -14, dy: -11, dur: 24, delay: -15 },
  { kind: 'o', x: 306, y: 648, r: 15, rot: 0, dy: 8, dur: 28, delay: -8 },
  { kind: 'o', x: 1052, y: 132, r: 26, rot: 0, dy: 13, dur: 22, delay: -4 },
  { kind: 'x', x: 958, y: 226, r: 19, rot: 11, dy: -10, dur: 25, delay: -13 },
  { kind: 'x', x: 1082, y: 424, r: 24, rot: -6, dy: 11, dur: 20, delay: -9 },
  { kind: 'o', x: 972, y: 524, r: 17, rot: 0, dy: -8, dur: 27, delay: -2 },
  { kind: 'o', x: 1044, y: 692, r: 22, rot: 0, dy: 9, dur: 23, delay: -17 },
  { kind: 'x', x: 928, y: 636, r: 16, rot: 13, dy: -12, dur: 26, delay: -7 },
];

export function Backdrop() {
  return (
    <div className="ttt-backdrop" aria-hidden="true">
      <svg
        className="ttt-backdrop__svg"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        {/* The lattice. Inset from the edges so it reads as one enormous board
            lying under the interface, not as a table rule. Each stroke draws
            itself in on load, once, then holds. */}
        <g
          className="ttt-lattice"
          // On the dark ground an engraved line would vanish; the lattice is
          // lit instead, one step up from the ground rather than one down.
          stroke="var(--border)"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        >
          <line x1={400} y1={64} x2={400} y2={736} style={{ animationDelay: '0.1s' }} />
          <line x1={800} y1={64} x2={800} y2={736} style={{ animationDelay: '0.25s' }} />
          <line x1={64} y1={267} x2={1136} y2={267} style={{ animationDelay: '0.4s' }} />
          <line x1={64} y1={533} x2={1136} y2={533} style={{ animationDelay: '0.55s' }} />
        </g>

        {MARKS.map((m, i) => (
          <g key={i} transform={`translate(${m.x} ${m.y}) rotate(${m.rot})`}>
            <g
              className="ttt-float"
              style={
                {
                  '--dy': `${m.dy}px`,
                  '--dur': `${m.dur}s`,
                  animationDelay: `${m.delay}s`,
                } as React.CSSProperties
              }
            >
              {m.kind === 'x' ? (
                <g
                  className="ttt-mark ttt-mark--x"
                  strokeWidth={m.r * 0.3}
                  strokeLinecap="round"
                  fill="none"
                >
                  <line x1={-m.r} y1={-m.r} x2={m.r} y2={m.r} />
                  <line x1={m.r} y1={-m.r} x2={-m.r} y2={m.r} />
                </g>
              ) : (
                <circle
                  className="ttt-mark ttt-mark--o"
                  r={m.r}
                  strokeWidth={m.r * 0.28}
                  fill="none"
                />
              )}
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
