/// <reference types="vite/client" />

declare module 'lucide-react' {
  import type { ComponentType, SVGProps } from 'react';
  const Icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
  export const ChevronDown: typeof Icon;
  export const ChevronRight: typeof Icon;
  export const FastForward: typeof Icon;
  export const Flame: typeof Icon;
  export const Scale: typeof Icon;
  export const Search: typeof Icon;
  export const Shield: typeof Icon;
  export const Star: typeof Icon;
  export const Users: typeof Icon;
  export const X: typeof Icon;
  export const Zap: typeof Icon;
}
