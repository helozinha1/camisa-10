/// <reference types="vite/client" />

declare module 'lucide-react' {
  import type { ComponentType, SVGProps } from 'react';
  const Icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
  export const ArrowLeft: typeof Icon;
  export const Briefcase: typeof Icon;
  export const Check: typeof Icon;
  export const CheckCircle2: typeof Icon;
  export const ChevronDown: typeof Icon;
  export const ChevronRight: typeof Icon;
  export const Dumbbell: typeof Icon;
  export const Eye: typeof Icon;
  export const FastForward: typeof Icon;
  export const Flame: typeof Icon;
  export const Heart: typeof Icon;
  export const Megaphone: typeof Icon;
  export const MessageCircle: typeof Icon;
  export const Minus: typeof Icon;
  export const Newspaper: typeof Icon;
  export const Plus: typeof Icon;
  export const RefreshCw: typeof Icon;
  export const Repeat2: typeof Icon;
  export const Scale: typeof Icon;
  export const Search: typeof Icon;
  export const Shield: typeof Icon;
  export const SkipForward: typeof Icon;
  export const Snowflake: typeof Icon;
  export const Star: typeof Icon;
  export const Target: typeof Icon;
  export const TrendingUp: typeof Icon;
  export const Users: typeof Icon;
  export const X: typeof Icon;
  export const Zap: typeof Icon;
}
