import React from 'react';
import { IconName } from '../../types/game';

interface GameIconProps {
  name: IconName;
  size?: number;
  className?: string;
  alt?: string;
}

export const GameIcon: React.FC<GameIconProps> = ({
  name,
  size = 24,
  className = '',
  alt = name,
}) => {
  const src = new URL(`../../assets/icons/${name}.svg?v=3`, import.meta.url).href;
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`inline-block select-none shrink-0 object-contain ${className}`}
      draggable={false}
    />
  );
};
