import { getRealPlayersForClub } from '../../data/items/clubsData';
import { CareerSlot, PlayerPosition, RealPlayer } from '../../types/game';

export interface SquadDisplayPlayer {
  id: string;
  name: string;
  position: PlayerPosition;
  overall: number;
  age: number;
  shirt_number: number;
  is_starter: boolean;
  isUserPlayer: boolean;
  displacedToBenchByUser?: boolean;
  replacedPlayerName?: string;
  photo_url?: string;
  nationality_flag?: string;
}

export interface ComputedSquadState {
  starters: SquadDisplayPlayer[];
  reserves: SquadDisplayPlayer[];
  userIsStarter: boolean;
  displacedRealPlayer: RealPlayer | null;
  minStarterOverallInPosition: number;
}

export function computeSquadWithDynamicStarter(
  slot: CareerSlot,
  overrideRealPlayers?: RealPlayer[]
): ComputedSquadState {
  const realSquad = (overrideRealPlayers && overrideRealPlayers.length >= 11
    ? overrideRealPlayers
    : getRealPlayersForClub(slot.club_id)
  ).map((p) => ({ ...p }));

  const samePosStarters = realSquad
    .filter((p) => p.is_starter && p.position === slot.position)
    .sort((a, b) => a.overall - b.overall);

  const weakestStarterInPos = samePosStarters[0] || null;
  const minStarterOverallInPosition = weakestStarterInPos
    ? weakestStarterInPos.overall
    : 68;

  const coachTrustBonus =
    slot.attributes.relacao_tecnico >= 70
      ? 2
      : slot.attributes.relacao_tecnico >= 55
      ? 1
      : -1;
  const userEffectiveRating = slot.overall + coachTrustBonus;
  const userIsStarter =
    slot.injured_months === 0 &&
    (slot.is_starter || userEffectiveRating >= minStarterOverallInPosition);

  const userDisplay: SquadDisplayPlayer = {
    id: `user-${slot.id}`,
    name: `${slot.first_name} ${slot.last_name.toUpperCase()}`,
    position: slot.position,
    overall: slot.overall,
    age: slot.age,
    shirt_number: slot.appearance_3d.shirtNumber,
    is_starter: userIsStarter,
    isUserPlayer: true,
    replacedPlayerName:
      userIsStarter && weakestStarterInPos ? weakestStarterInPos.name : undefined,
  };

  let displacedRealPlayer: RealPlayer | null = null;
  if (userIsStarter && weakestStarterInPos) {
    displacedRealPlayer = { ...weakestStarterInPos };
  }

  const starters: SquadDisplayPlayer[] = [];
  const reserves: SquadDisplayPlayer[] = [];

  for (const real of realSquad) {
    if (
      userIsStarter &&
      displacedRealPlayer &&
      real.id === displacedRealPlayer.id
    ) {
      reserves.push({
        ...real,
        is_starter: false,
        isUserPlayer: false,
        displacedToBenchByUser: true,
      });
    } else if (real.is_starter) {
      starters.push({
        ...real,
        isUserPlayer: false,
      });
    } else {
      reserves.push({
        ...real,
        isUserPlayer: false,
      });
    }
  }

  if (userIsStarter) {
    starters.push(userDisplay);
  } else {
    reserves.unshift(userDisplay);
  }

  const posOrder: Record<PlayerPosition, number> = {
    Goleiro: 1,
    Zagueiro: 2,
    Lateral: 3,
    'Meio-Campista': 4,
    Atacante: 5,
  };

  starters.sort(
    (a, b) => posOrder[a.position] - posOrder[b.position] || b.overall - a.overall
  );
  reserves.sort((a, b) =>
    a.isUserPlayer ? -1 : b.isUserPlayer ? 1 : b.overall - a.overall
  );

  return {
    starters,
    reserves,
    userIsStarter,
    displacedRealPlayer,
    minStarterOverallInPosition,
  };
}
