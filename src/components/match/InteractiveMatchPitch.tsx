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
  userOnBench?: boolean;
  matchSeed?: number;
  transitionMs?: number;
}

function seededRand(seed: number): number {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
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
  userOnBench = false,
  matchSeed = 1337,
  transitionMs = 760,
}) => {
  const homeColor = homeClub.primary_color || '#D92B2B';
  const rawAwayColor = awayClub.primary_color || '#2563EB';
  const awayColor = colorsTooClose(homeColor, rawAwayColor)
    ? '#2563EB'
    : rawAwayColor;

  const userIndex = getUserSlotIndex(userPosition);
  const dir = userIsHome ? 1 : -1; // Home ataca p/ direita (+1), Away p/ esquerda (-1)

  const animDuration = hasActivePlay ? 580 : Math.max(260, transitionMs);
  const ballDuration = hasActivePlay ? 480 : Math.max(220, Math.round(transitionMs * 0.88));

  const { homeDots, awayDots, ballPos, targetPos, spotlightPos } = useMemo(() => {
    const clamp = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));

    // Cada jogo recebe uma personalidade tática e ritmo de movimentação próprios via matchSeed
    const phase = Math.floor(minute / 2);
    const homeStyleShift = (seededRand(matchSeed * 13 + 1) - 0.5) * 32;
    const awayStyleShift = (seededRand(matchSeed * 17 + 2) - 0.5) * 32;

    // Decide qual time está com a posse nesta sequência de passes
    const homePossBias = 0.5 - (momentum / 100) * 0.28;
    const possRoll = seededRand(matchSeed * 31 + Math.floor(phase / 2) * 53);
    const homeHasBall = possRoll < homePossBias;
    const possDir = homeHasBall ? 1 : -1;

    // Deslocamento coletivo suave da equipe conforme o bloco e a posse
    const momShift = (-momentum / 100) * 52;
    const possShift = homeHasBall ? 34 : -34;
    const flowWaveX =
      (seededRand(matchSeed * 19 + phase * 29) - 0.5) * 76 +
      momShift +
      possShift * 0.45;
    const flowWaveY = (seededRand(matchSeed * 23 + phase * 41) - 0.5) * 90;

    // Monta posições base das duas equipes com deslocamento orgânico em bloco
    const buildTeamDots = (
      base: Array<{ num: number; x: number; y: number }>,
      isHomeTeam: boolean
    ): PlayerDot[] => {
      const styleShift = isHomeTeam ? homeStyleShift : awayStyleShift;
      const teamSeedOffset = isHomeTeam ? 101 : 503;

      return base.map((p, idx) => {
        const isGk = idx === 0;
        const isUser =
          !userOnBench &&
          ((isHomeTeam && userIsHome) || (!isHomeTeam && !userIsHome))
            ? idx === userIndex
            : false;

        if (isGk) {
          const gkY = clamp(220 + flowWaveY * 0.26, 178, 262);
          const gkX = isHomeTeam
            ? clamp(p.x + (homeHasBall ? 10 : -6), 44, 82)
            : clamp(p.x + (!homeHasBall ? -10 : 6), 718, 756);
          return {
            id: `${isHomeTeam ? 'h' : 'a'}-${idx}`,
            num: isUser ? userAppearance.shirtNumber || p.num : p.num,
            x: gkX,
            y: gkY,
            isUser,
          };
        }

        // Variação de formação específica desta partida (fixa por jogo, muda de um jogo p/ outro)
        const matchOffsetX =
          (seededRand(matchSeed * 7 + teamSeedOffset + idx * 11) - 0.5) * 34;
        const matchOffsetY =
          (seededRand(matchSeed * 11 + teamSeedOffset + idx * 17) - 0.5) * 30;

        // Corrida orgânica por fase (mais suave e sem tremedeira)
        const runX =
          (seededRand(matchSeed * 37 + teamSeedOffset + phase * 13 + idx * 23) -
            0.5) *
          42;
        const runY =
          (seededRand(matchSeed * 43 + teamSeedOffset + phase * 19 + idx * 29) -
            0.5) *
          36;

        // Compactação realista: defensores avançam menos que atacantes
        const lineFactor = idx <= 4 ? 0.55 : idx <= 7 ? 0.8 : 0.95;

        return {
          id: `${isHomeTeam ? 'h' : 'a'}-${idx}`,
          num: isUser ? userAppearance.shirtNumber || p.num : p.num,
          x: clamp(
            p.x + styleShift * 0.5 + matchOffsetX + flowWaveX * lineFactor + runX,
            78,
            722
          ),
          y: clamp(
            p.y + matchOffsetY + flowWaveY * 0.42 + runY,
            34,
            406
          ),
          isUser,
        };
      });
    };

    const hDots = buildTeamDots(HOME_BASE_FORMATION, true);
    const aDots = buildTeamDots(AWAY_BASE_FORMATION, false);

    // Escolhe o portador da bola no time com posse durante o jogo corrido
    let bx = 400;
    let by = 220;
    let tx = 400 + dir * 90;
    let ty = 220;

    if (!hasActivePlay) {
      if (playZone === 'kickoff' || minute <= 2) {
        bx = 400;
        by = 220;
      } else {
        const carrierPool = homeHasBall ? hDots : aDots;
        // Privilegia jogadores de linha (1..10), alternando passes conforme a fase
        const carrierIdx =
          1 +
          Math.floor(
            seededRand(matchSeed * 59 + phase * 47 + minute * 3) * 10
          );
        const carrier = carrierPool[carrierIdx] || carrierPool[7];
        const passOffsetY =
          (seededRand(matchSeed * 71 + phase * 17) - 0.5) * 10;
        bx = clamp(carrier.x + possDir * 13, 46, 754);
        by = clamp(carrier.y + passOffsetY, 32, 408);

        // Um marcador adversário acompanha a bola de forma suave sem colar em cima
        const defPool = homeHasBall ? aDots : hDots;
        let closestIdx = 1;
        let bestDist = Infinity;
        for (let i = 1; i < defPool.length; i++) {
          const d = Math.hypot(defPool[i].x - bx, defPool[i].y - by);
          if (d < bestDist) {
            bestDist = d;
            closestIdx = i;
          }
        }
        if (defPool[closestIdx]) {
          defPool[closestIdx] = {
            ...defPool[closestIdx],
            x: clamp(
              defPool[closestIdx].x * 0.65 + (bx + possDir * 28) * 0.35,
              54,
              746
            ),
            y: clamp(defPool[closestIdx].y * 0.65 + by * 0.35, 34, 406),
          };
        }
      }
    } else {
      // Lance interativo: varia levemente o flanco/altura por matchSeed + minuto para cada jogo parecer único
      const flankSign =
        seededRand(matchSeed * 83 + minute * 19) > 0.5 ? 1 : -1;
      const playJitterX = (seededRand(matchSeed * 89 + minute * 23) - 0.5) * 26;
      const playJitterY = (seededRand(matchSeed * 97 + minute * 29) - 0.5) * 36;

      if (playZone === 'wing_attack') {
        bx = (userIsHome ? 590 : 210) + playJitterX;
        by = flankSign > 0 ? 336 + playJitterY * 0.5 : 104 + playJitterY * 0.5;
        tx = userIsHome ? 730 : 70;
        ty = 220 + playJitterY * 0.6;
      } else if (playZone === 'wing_defend') {
        bx = (userIsHome ? 225 : 575) + playJitterX;
        by = flankSign > 0 ? 338 + playJitterY * 0.5 : 102 + playJitterY * 0.5;
        tx = userIsHome ? 78 : 722;
        ty = 220 + playJitterY * 0.5;
      } else if (playZone === 'box_attack') {
        bx = (userIsHome ? 648 : 152) + playJitterX * 0.7;
        by = 220 + playJitterY * 1.1;
        tx = userIsHome ? 776 : 24;
        ty = 220 + flankSign * 14;
      } else if (playZone === 'box_defend') {
        bx = (userIsHome ? 148 : 652) + playJitterX * 0.7;
        by = 220 + playJitterY * 1.1;
        tx = userIsHome ? 24 : 776;
        ty = 220 + flankSign * 14;
      } else if (playZone === 'counter_attack') {
        bx = (userIsHome ? 525 : 275) + playJitterX;
        by = 220 + flankSign * 55 + playJitterY * 0.6;
        tx = userIsHome ? 742 : 58;
        ty = 218 + playJitterY * 0.4;
      } else if (playZone === 'penalty_box') {
        bx = (userIsHome ? 686 : 114) + playJitterX * 0.4;
        by = 220 + playJitterY * 0.6;
        tx = userIsHome ? 780 : 20;
        ty = 220 + flankSign * 18;
      } else {
        // midfield_build
        bx = 400 + dir * 48 + playJitterX;
        by = 220 + playJitterY * 1.2;
        tx = 400 + dir * 185;
        ty = 220 + flankSign * 55;
      }

      bx = clamp(bx, 48, 752);
      by = clamp(by, 38, 402);

      // Posiciona o jogador do usuário no centro da ação do lance
      const myArr = userIsHome ? hDots : aDots;
      if (myArr[userIndex]) {
        myArr[userIndex] = {
          ...myArr[userIndex],
          x: clamp(bx - dir * 18, 38, 762),
          y: clamp(by + 8, 34, 406),
        };
      }

      // Coloca um marcador adversário próximo para dar sensação de duelo 1v1
      const oppArr = userIsHome ? aDots : hDots;
      const duelIdx = oppArr.length - 2;
      if (oppArr[duelIdx]) {
        oppArr[duelIdx] = {
          ...oppArr[duelIdx],
          x: clamp(bx + dir * 22, 42, 758),
          y: clamp(by - 8, 34, 406),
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
    userOnBench,
    userIsHome,
    userIndex,
    userAppearance.shirtNumber,
    dir,
    matchSeed,
  ]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-[#1B5E20] shadow-inner bg-[#23803A]">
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
        <g
          style={{
            transform: `translate(${spotlightPos.x}px, ${spotlightPos.y}px)`,
            transition: `transform ${animDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
          }}
        >
          <circle
            cx={0}
            cy={0}
            r={hasActivePlay ? 46 : 30}
            fill="url(#userSpotlight)"
          />
        </g>

        {/* Jogadores Mandante */}
        {homeDots.map((p) => (
          <g
            key={p.id}
            style={{
              transform: `translate(${p.x}px, ${p.y}px)`,
              transition: `transform ${animDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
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
              transition: `transform ${animDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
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
            transition: `transform ${ballDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`,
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
