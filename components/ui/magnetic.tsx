'use client';

import { useEffect, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MagneticProps {
  children: React.ReactNode;
  /** How far outside the element the pull starts, in px. */
  radius?: number;
  /** Fraction of the cursor offset the element follows (0-1). */
  strength?: number;
  /** Hard cap on displacement so it never drifts far from its slot. */
  max?: number;
  className?: string;
}

/**
 * Wraps a control so it leans toward the cursor as the pointer approaches,
 * then springs back on exit. Purely visual — the child keeps its own
 * click/focus behaviour, and the pull is skipped for reduced-motion users.
 */
export function Magnetic({
  children,
  radius = 80,
  strength = 0.35,
  max = 14,
  className,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const spring = { stiffness: 220, damping: 18, mass: 0.35 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const clamp = (v: number) => Math.max(-max, Math.min(max, v));

    const handleMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      // Activation area is the element's own box grown by `radius`.
      const inRange =
        Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;

      if (inRange) {
        x.set(clamp(dx * strength));
        y.set(clamp(dy * strength));
      } else {
        x.set(0);
        y.set(0);
      }
    };

    const reset = () => {
      x.set(0);
      y.set(0);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, [radius, strength, max, x, y]);

  return (
    <motion.div ref={ref} style={{ x, y }} className={cn('inline-flex', className)}>
      {children}
    </motion.div>
  );
}
