import React from 'react';
import { IconName } from '../../types/game';
import { GameIcon } from './GameIcon';

interface PillProgressBarProps {
  label: string;
  value: number;
  max?: number;
  icon: IconName;
  variant?: 'blue' | 'yellow' | 'green';
  compact?: boolean;
}

export const PillProgressBar: React.FC<PillProgressBarProps> = ({
  label,
  value,
  max = 100,
  icon,
  variant = 'blue',
  compact = false,
}) => {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));

  const barColor =
    variant === 'yellow'
      ? 'bg-[#FFEA00]'
      : variant === 'green'
      ? 'bg-[#B7FF00]'
      : 'bg-[#B7FF00]';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2.5 text-[#FFFFFF] font-medium">
          <GameIcon name={icon} size={compact ? 22 : 26} />
          <span>{label}</span>
        </div>
        <span className="font-heading font-extrabold text-sm text-[#B7FF00]">
          {value}%
        </span>
      </div>
      <div className="w-full h-3.5 bg-[#1A1A1A] border border-[#1B5E20] rounded-full overflow-hidden p-0.5">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
