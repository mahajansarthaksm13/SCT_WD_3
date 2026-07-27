// The installed lucide-react@1.26.0 ships its declaration file but omits the
// package.json `types`/`exports` field, so TypeScript can't locate it. Declare
// the icons we use here. Add more as needed (or reinstall a lucide-react build
// that exposes its own types).
declare module 'lucide-react' {
  import type { FC, SVGProps } from 'react';
  export type LucideIcon = FC<
    SVGProps<SVGSVGElement> & { size?: string | number; absoluteStrokeWidth?: boolean }
  >;
  export const Play: LucideIcon;
  export const Zap: LucideIcon;
}
