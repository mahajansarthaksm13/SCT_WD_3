'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export const Button: React.FC<
  {
    icon?: React.ReactNode;
    children?: React.ReactNode;
    /** Play the hover sweep once automatically when mounted. */
    animateOnLoad?: boolean;
  } & React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ icon, children, animateOnLoad, className, ...props }) => {
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    if (!animateOnLoad) return;
    const inn = setTimeout(() => setPlayed(true), 250); // sweep in
    const out = setTimeout(() => setPlayed(false), 1500); // sweep back out
    return () => {
      clearTimeout(inn);
      clearTimeout(out);
    };
  }, [animateOnLoad]);

  return (
    <button
      className={cn(
        `relative cursor-pointer z-0 flex items-center justify-center gap-2 overflow-hidden rounded-md
    border border-border bg-panel
    px-4 py-2 font-semibold text-text transition-all duration-500
    before:absolute before:inset-0 before:-z-10 before:translate-x-[150%] before:translate-y-[150%] before:scale-[2.5]
    before:rounded-[100%] before:bg-accent before:transition-transform before:duration-1000 before:content-[""]
    hover:scale-105 hover:text-on-accent hover:before:translate-x-[0%] hover:before:translate-y-[0%] active:scale-95`,
        className,
        // Load animation mirrors the hover state (sweep in + label flips).
        played &&
          'scale-105 text-sun before:translate-x-[0%] before:translate-y-[0%]',
      )}
      {...props}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
};
