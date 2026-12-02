import React, { useMemo } from 'react';
import { Appearance3D, Club, PlayerPosition } from '../../types/game';

export type PitchPlayZone =
  | 'kickoff'
  | 'wing_attack'
  | 'wing_defend'
  | 'box_attack'
  | 'box_defend'
  | 'midfield_build'
  | 'counter_attack'
  | 'penalty_box';

interface InteractiveMatchPitchProps {
  homeClub: Club;
  awayClub: Club;
  userIsHome: boolean;
  userPosition: PlayerPosition;
  userAppearance: Appearance3D;
  minute: number;
  momentum: number; // -100 (home dominating) .. +100 (away dominating)
  playZone: PitchPlayZone;
  hasActivePlay: boolean;
}

interface PlayerDot {
  id: string;
  num: number;
  x: number;
  y: number;
  isUser?: boolean;
}

const HOME_BASE_FORMATION: Array<{ num: number; x: number; y: number }> = [
  { num: 1, x: 58, y: 220 },
  { num: 2, x: 185, y: 82 },
  { num: 4, x: 175, y: 172 },
  { num: 3, x: 175, y: 268 },
  { num: 6, x: 190, y: 358 },
  { num: 5, x: 325, y: 145 },
  { num: 8, x: 320, y: 235 },
  { num: 10, x: 395, y: 295 },
  { num: 7, x: 475, y: 92 },
  { num: 9, x: 525, y: 220 },
  { num: 11, x: 480, y: 345 },
];

const AWAY_BASE_FORMATION: Array<{ num: number; x: number; y: number }> = [
  { num: 1, x: 742, y: 220 },
  { num: 2, x: 615, y: 82 },
  { num: 15, x: 625, y: 168 },
  { num: 3, x: 625, y: 268 },
  { num: 4, x: 610, y: 358 },
  { num: 5, x: 480, y: 145 },
  { num: 19, x: 485, y: 235 },
  { num: 8, x: 410, y: 120 },
  { num: 9, x: 305, y: 220 },
  { num: 10, x: 350, y: 315 },
  { num: 7, x: 340, y: 92 },
];

function getUserSlotIndex(pos: PlayerPosition): number {
  switch (pos) {
    case 'Goleiro':
      return 0;
    case 'Zagueiro':
      return 2;
    case 'Lateral':
      return 4;
    case 'Meio-Campista':
      return 7;
    case 'Atacante':
    default:
      return 9;
  }
}

function colorsTooClose(hexA: string, hexB: string): boolean {
  const parse = (h: string) => {
    const clean = h.replace('#', '');
    if (clean.length !== 6) return [120, 120, 120];
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const dist = Math.hypot(r1 - r2, g1 - g2, b1 - b2);
  return dist < 95;
}

export const InteractiveMatchPitch: React.FC<InteractiveMatchPitchProps> = ({
  homeClub,
  awayClub,
  userIsHome,
  userPosition,
  userAppearance,
  minute,
  momentum,
  playZone,
  hasActivePlay,
}) => {
  const homeColor = homeClub.primary_color || '#D92B2B';
  const rawAwayColor = awayClub.primary_color || '#2563EB';
  const awayColor = colorsTooClose(homeColor, rawAwayColor)
    ? '#2563EB'
    : rawAwayColor;

  const userIndex = getUserSlotIndex(userPosition);
  const dir = userIsHome ? 1 : -1; // Home ataca p/ direita (+1), Away p/ esquerda (-1)

  const { homeDots, awayDots, ballPos, targetPos, spotlightPos } = useMemo(() => {
    // Shift tático sutil baseado no momentum (-100..+100) + oscilação pelo minuto
    const momShift = (momentum / 100) * 65;
    const wave = Math.sin(minute * 0.45) * 16;

    // Determina posição da bola e foco do lance
    let bx = 400 + momShift + wave;
    let by = 220 + Math.cos(minute * 0.6) * 70;
    let tx = bx + dir * 95;
    let ty = 220;

    if (playZone === 'kickoff') {
      bx = 400;
      by = 220;
      tx = 400 + dir * 70;
      ty = 220;
    } else if (playZone === 'wing_attack') {
      bx = userIsHome ? 595 : 205;
      by = 340;
      tx = userIsHome ? 730 : 70;
      ty = 225;
    } else if (playZone === 'wing_defend') {
      bx = userIsHome ? 225 : 575;
      by = 342;
      tx = userIsHome ? 75 : 725;
      ty = 220;
    } else if (playZone === 'box_attack') {
      bx = userIsHome ? 655 : 145;
      by = 205;
      tx = userIsHome ? 775 : 25;
      ty = 220;
    } else if (playZone === 'box_defend') {
      bx = userIsHome ? 140 : 660;
      by = 215;
      tx = userIsHome ? 25 : 775;
      ty = 220;
    } else if (playZone === 'counter_attack') {
      bx = userIsHome ? 530 : 270;
      by = 175;
      tx = userIsHome ? 745 : 55;
      ty = 215;
    } else if (playZone === 'penalty_box') {
      bx = userIsHome ? 690 : 110;
      by = 220;
      tx = userIsHome ? 780 : 20;
      ty = 220;
    } else if (playZone === 'midfield_build') {
      bx = 400 + dir * 45;
      by = 205;
      tx = 400 + dir * 185;
      ty = 155;
    }

    const clamp = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));

    const hDots: PlayerDot[] = HOME_BASE_FORMATION.map((p, idx) => {
      const isGk = idx === 0;
      const isUser = userIsHome && idx === userIndex;
      if (isUser && hasActivePlay) {
        return {
          id: `h-${idx}`,
          num: userAppearance.shirtNumber || p.num,
          x: clamp(bx - dir * 18, 36, 764),
          y: clamp(by + 10, 32, 408),
          isUser: true,
        };
      }
      const jitterX = isGk ? 0 : Math.sin(minute * 0.5 + idx * 1.7) * 18;
      const jitterY = isGk ? 0 : Math.cos(minute * 0.4 + idx * 2.1) * 18;
      return {
        id: `h-${idx}`,
        num: isUser ? userAppearance.shirtNumber || p.num : p.num,
        x: clamp(p.x + (isGk ? 0 : momShift * 0.75 + jitterX), 42, 748),
        y: clamp(p.y + jitterY, 32, 408),
        isUser,
      };
    });

    const aDots: PlayerDot[] = AWAY_BASE_FORMATION.map((p, idx) => {
      const isGk = idx === 0;
      const isUser = !userIsHome && idx === userIndex;
      if (isUser && hasActivePlay) {
        return {
          id: `a-${idx}`,
          num: userAppearance.shirtNumber || p.num,
          x: clamp(bx - dir * 18, 36, 764),
          y: clamp(by + 10, 32, 408),
          isUser: true,
        };
      }
      const jitterX = isGk ? 0 : Math.cos(minute * 0.55 + idx * 1.4) * 18;
      const jitterY = isGk ? 0 : Math.sin(minute * 0.45 + idx * 1.9) * 18;
      return {
        id: `a-${idx}`,
        num: isUser ? userAppearance.shirtNumber || p.num : p.num,
        x: clamp(p.x + (isGk ? 0 : momShift * 0.75 + jitterX), 52, 758),
        y: clamp(p.y + jitterY, 32, 408),
        isUser,
      };
    });

    // Durante um lance ativo, coloca um marcador adversário perto da bola para dar sensação de duelo 1v1!
    if (hasActivePlay) {
      const oppArr = userIsHome ? aDots : hDots;
      const duelIdx = oppArr.length - 2;
      if (oppArr[duelIdx]) {
        oppArr[duelIdx] = {
          ...oppArr[duelIdx],
          x: clamp(bx + dir * 20, 42, 758),
          y: clamp(by - 6, 32, 408),
        };
      }
    }

    const activeUser = (userIsHome ? hDots : aDots).find((d) => d.isUser);

    return {
      homeDots: hDots,
      awayDots: aDots,
      ballPos: { x: bx, y: by },
      targetPos: { x: tx, y: ty },
      spotlightPos: activeUser
        ? { x: activeUser.x, y: activeUser.y }
        : { x: bx, y: by },
    };
  }, [
    minute,
    momentum,
    playZone,
    hasActivePlay,
    userIsHome,
    userIndex,
    userAppearance.shirtNumber,
    dir,
  ]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-[#2B3054] shadow-inner bg-[#23803A]">
      <svg
        viewBox="0 0 800 440"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Campo tático interativo da partida"
      >
        <defs>
          <radialGradient id="userSpotlight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Faixas verticais do gramado */}
        {Array.from({ length: 12 }, (_, idx) => (
          <rect
            key={idx}
            x={(800 / 12) * idx}
            y={0}
            width={800 / 12 + 1}
            height={440}
            fill={idx % 2 === 0 ? '#27883E' : '#2C9645'}
          />
        ))}

        {/* Linhas brancas do campo */}
        <g
          fill="none"
          stroke="rgba(255,255,255,0.72)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        >
          {/* Contorno do campo */}
          <rect x="20" y="16" width="760" height="408" />
          {/* Linha do meio-campo */}
          <line x1="400" y1="16" x2="400" y2="424" />
          {/* Círculo central */}
          <circle cx="400" cy="220" r="56" />
          <circle cx="400" cy="220" r="3" fill="rgba(255,255,255,0.85)" />

          {/* Grande e pequena área esquerda (Mandante) */}
          <rect x="20" y="106" width="118" height="228" />
          <rect x="20" y="166" width="40" height="108" />
          <path d="M 138 176 A 48 48 0 0 1 138 264" />
          <circle cx="98" cy="220" r="2.5" fill="rgba(255,255,255,0.8)" />
          <rect
            x="8"
            y="186"
            width="12"
            height="68"
            fill="rgba(255,255,255,0.14)"
          />

          {/* Grande e pequena área direita (Visitante) */}
          <rect x="662" y="106" width="118" height="228" />
          <rect x="740" y="166" width="40" height="108" />
          <path d="M 662 176 A 48 48 0 0 0 662 264" />
          <circle cx="702" cy="220" r="2.5" fill="rgba(255,255,255,0.8)" />
          <rect
            x="780"
            y="186"
            width="12"
            height="68"
            fill="rgba(255,255,255,0.14)"
          />

          {/* Arcos de escanteio */}
          <path d="M 20 28 A 12 12 0 0 0 32 16" />
          <path d="M 768 16 A 12 12 0 0 0 780 28" />
          <path d="M 20 412 A 12 12 0 0 1 32 424" />
          <path d="M 768 424 A 12 12 0 0 1 780 412" />
        </g>

        {/* Linha pontilhada da jogada em lance ativo */}
        {hasActivePlay && (
          <line
            x1={ballPos.x}
            y1={ballPos.y}
            x2={targetPos.x}
            y2={targetPos.y}
            stroke="rgba(255, 255, 255, 0.7)"
            strokeWidth="2.5"
            strokeDasharray="4 7"
            strokeLinecap="round"
          />
        )}

        {/* Spotlight no usuário */}
        <circle
          cx={spotlightPos.x}
          cy={spotlightPos.y}
          r={hasActivePlay ? 46 : 30}
          fill="url(#userSpotlight)"
          style={{ transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />

        {/* Jogadores Mandante */}
        {homeDots.map((p) => (
          <g
            key={p.id}
            style={{
              transform: `translate(${p.x}px, ${p.y}px)`,
              transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {p.isUser ? (
              <>
                <circle
                  r="20"
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth="2.5"
                  strokeOpacity="0.9"
                />
                <circle
                  r="15"
                  fill={homeColor}
                  stroke="#FDE047"
                  strokeWidth="2.5"
                />
                {/* Mini busto estilizado do jogador */}
                <circle
                  cx="0"
                  cy="-3"
                  r="4.5"
                  fill={userAppearance.skinColor || '#D99B66'}
                />
                <path
                  d="M -6.5 9 C -6.5 3.5, 6.5 3.5, 6.5 9 Z"
                  fill={homeColor}
                />
                <path
                  d="M -4.5 -4.5 Q 0 -9.5 4.5 -4.5"
                  fill="none"
                  stroke={userAppearance.hairColor || '#1F2937'}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle
                  r="13.5"
                  fill={homeColor}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Montserrat, sans-serif"
                  fontWeight="800"
                  fontSize="11"
                >
                  {p.num}
                </text>
              </>
            )}
          </g>
        ))}

        {/* Jogadores Visitante */}
        {awayDots.map((p) => (
          <g
            key={p.id}
            style={{
              transform: `translate(${p.x}px, ${p.y}px)`,
              transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {p.isUser ? (
              <>
                <circle
                  r="20"
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth="2.5"
                  strokeOpacity="0.9"
                />
                <circle
                  r="15"
                  fill={awayColor}
                  stroke="#FDE047"
                  strokeWidth="2.5"
                />
                <circle
                  cx="0"
                  cy="-3"
                  r="4.5"
                  fill={userAppearance.skinColor || '#D99B66'}
                />
                <path
                  d="M -6.5 9 C -6.5 3.5, 6.5 3.5, 6.5 9 Z"
                  fill={awayColor}
                />
                <path
                  d="M -4.5 -4.5 Q 0 -9.5 4.5 -4.5"
                  fill="none"
                  stroke={userAppearance.hairColor || '#1F2937'}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <circle
                  r="13.5"
                  fill={awayColor}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Montserrat, sans-serif"
                  fontWeight="800"
                  fontSize="11"
                >
                  {p.num}
                </text>
              </>
            )}
          </g>
        ))}

        {/* Bola */}
        <g
          style={{
            transform: `translate(${ballPos.x}px, ${ballPos.y}px)`,
            transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle
            r="6.5"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="1.8"
          />
          <circle cx="0" cy="0" r="2" fill="#111827" />
        </g>
      </svg>
    </div>
  );
};
