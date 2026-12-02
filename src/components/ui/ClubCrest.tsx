import React, { useState } from 'react';
import { Club } from '../../types/game';

interface ClubCrestProps {
  club: Club;
  size?: number;
  className?: string;
}

export const ClubCrest: React.FC<ClubCrestProps> = ({
  club,
  size = 56,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const hasOfficialUrl =
    club.crest_url &&
    (club.crest_url.startsWith('http://') || club.crest_url.startsWith('https://'));

  if (hasOfficialUrl && !imgError) {
    return (
      <img
        src={club.crest_url}
        alt={`Escudo oficial ${club.name}`}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onError={() => setImgError(true)}
        className={`inline-block shrink-0 select-none object-contain drop-shadow-md ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`inline-block shrink-0 select-none drop-shadow-sm ${className}`}
      aria-label={`Escudo ${club.name}`}
    >
      <path
        d="M32 5L55 13V31C55 46 44.5 55.5 32 60C19.5 55.5 9 46 9 31V13L32 5Z"
        fill={club.primary_color}
        stroke={club.accent_color}
        strokeWidth="3.5"
      />
      <rect
        x="13"
        y="24"
        width="38"
        height="15"
        rx="4"
        fill="#FFFFFF"
        fillOpacity="0.82"
      />
      <text
        x="32"
        y="35"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Montserrat, sans-serif"
        fontWeight="800"
        fontSize="11.5"
      >
        {club.short_name}
      </text>
    </svg>
  );
};
