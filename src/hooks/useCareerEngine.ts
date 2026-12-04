import confetti from 'canvas-confetti';
import { computeSquadWithDynamicStarter } from '../components/squad/squadLogic';
import {
  CLUBS,
  COUNTRIES,
  getLeagueClubs,
  getRealPlayersForClub,
} from '../data/items/clubsData';
import { INVESTMENTS_CATALOG } from '../data/items/investmentsCatalog';
import {
  SponsorCatalogItem,
  SPONSORS_CATALOG,
} from '../data/items/sponsorsCatalog';
import {
  STAFF_CATALOG,
  StaffCatalogMember,
} from '../data/items/staffCatalog';
import { drawRandomEventsForTurn } from '../services/eventEngine';
import {
  ActiveInvestment,
  ActiveSponsor,
  Appearance3D,
  BallonDorRecord,
  CalendarFixture,
  CareerSlot,
  CatalogAssetItem,
  ClubCareerStatRow,
  CountryCode,
  DetailedMatchScoreboard,
  EventChoice,
  FanReplyOption,
  FeedItem,
  GameEventTemplate,
  LeagueStandingRow,
  OwnedAsset,
  PlayerAttributes,
  PlayerPosition,
  SocialComment,
  SocialPost,
  TransferOffer,
  TrophyNotification,
  TrophyRecord,
} from '../types/game';

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const CONMEBOL_CODES: CountryCode[] = ['br', 'ar', 'co', 'cl', 'uy'];
const UEFA_CODES: CountryCode[] = ['en', 'es', 'it', 'de', 'fr', 'pt', 'nl', 'tr'];
const CONCACAF_CODES: CountryCode[] = ['mx', 'us'];

export function buildInitialLeagueTable(
  country: CountryCode,
  leagueName?: string
): LeagueStandingRow[] {
  const clubs = getLeagueClubs(country, leagueName);
  return clubs.map((c) => ({
    club_id: c.id,
    club_name: c.name,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
  }));
}

export function resolveClubContinentalCompetition(
  club: (typeof CLUBS)[number],
  previousLeaguePos?: number
): string {
  const isConmebol = CONMEBOL_CODES.includes(club.country);
  const isUefa = UEFA_CODES.includes(club.country);
  const isConcacaf = CONCACAF_CODES.includes(club.country);

  if (club.division === 2) {
    return 'Copa Nacional';
  }

  if (typeof previousLeaguePos === 'number' && previousLeaguePos > 0) {
    if (isConmebol) {
      if (previousLeaguePos <= 6) return 'CONMEBOL Libertadores';
      if (previousLeaguePos <= 12) return 'CONMEBOL Sul-Americana';
      return 'Copa Nacional';
    }
    if (isUefa) {
      if (previousLeaguePos <= 4) return 'UEFA Champions League';
      if (previousLeaguePos <= 7) return 'UEFA Europa League';
      return 'Copa Nacional';
    }
    if (isConcacaf) {
      return previousLeaguePos <= 4 ? 'CONCACAF Champions Cup' : 'Leagues Cup';
    }
    return previousLeaguePos <= 3
      ? 'AFC Champions League Elite'
      : 'Copa Nacional';
  }

  if (isConmebol) {
    return club.strength >= 76
      ? 'CONMEBOL Libertadores'
      : 'CONMEBOL Sul-Americana';
  }
  if (isUefa) {
    return club.strength >= 79
      ? 'UEFA Champions League'
      : 'UEFA Europa League';
  }
  if (isConcacaf) {
    return 'CONCACAF Champions Cup';
  }
  return 'AFC Champions League Elite';
}

function getContinentalPhaseByRound(round: number): string {
  if (round <= 16) return 'Fase de Grupos';
  if (round <= 20) return 'Oitavas de Final';
  if (round <= 24) return 'Quartas de Final';
  if (round <= 28) return 'Semifinal';
  return 'FINAL';
}

export function buildSeasonCalendarFixtures(
  clubId: string,
  country: CountryCode,
  leagueName?: string,
  continentalCompOverride?: string
): CalendarFixture[] {
  const club = CLUBS.find((c) => c.id === clubId) || CLUBS[0];
  const isConmebol = CONMEBOL_CODES.includes(country);
  const isUefa = UEFA_CODES.includes(country);
  const isConcacaf = CONCACAF_CODES.includes(country);

  const primaryContinentalCup =
    continentalCompOverride || resolveClubContinentalCompetition(club);

  const leagueClubs = getLeagueClubs(country, leagueName).filter(
    (c) => c.id !== clubId
  );
  const pool =
    leagueClubs.length > 0
      ? leagueClubs
      : CLUBS.filter((c) => c.id !== clubId).slice(0, 15);

  const contPool = CLUBS.filter((c) => {
    if (c.id === clubId) return false;
    if (primaryContinentalCup === 'Copa Nacional') {
      return c.country === country;
    }
    if (primaryContinentalCup === 'CONMEBOL Sul-Americana') {
      return (
        CONMEBOL_CODES.includes(c.country) &&
        c.division === 1 &&
        c.strength < 79
      );
    }
    if (primaryContinentalCup === 'UEFA Europa League') {
      return (
        UEFA_CODES.includes(c.country) && c.division === 1 && c.strength < 83
      );
    }
    return (
      (isConmebol
        ? CONMEBOL_CODES.includes(c.country)
        : isUefa
        ? UEFA_CODES.includes(c.country)
        : isConcacaf
        ? CONCACAF_CODES.includes(c.country)
        : c.country === 'jp') && c.division === 1
    );
  });

  const fixtures: CalendarFixture[] = [];
  const days = [8, 18, 27];
  let round = 1;

  for (let m = 1; m <= 12; m++) {
    for (let dIdx = 0; dIdx < days.length; dIdx++) {
      // Datas FIFA / Copa América / Eurocopa (Junho/Julho) e Copa do Mundo (Novembro)
      const isCopaAmericaWindow = (m === 6 || m === 7) && dIdx === 1;
      const isWorldCupWindow = m === 11 && dIdx === 1;
      const isCupRound = [4, 8, 12, 16, 20, 24, 28, 32].includes(round);
      const isContinentalMatch =
        !isCopaAmericaWindow &&
        !isWorldCupWindow &&
        isCupRound &&
        contPool.length > 0;

      const opp =
        isContinentalMatch || isCopaAmericaWindow || isWorldCupWindow
          ? contPool[(round - 1) % Math.max(1, contPool.length)] ||
            pool[(round - 1) % pool.length]
          : pool[(round - 1) % pool.length];

      const phaseLabel = getContinentalPhaseByRound(round);
      const compLabel = isWorldCupWindow
        ? 'Copa do Mundo FIFA (Data Seleção)'
        : isCopaAmericaWindow
        ? isConmebol || isConcacaf
          ? 'Copa América (Data Seleção)'
          : 'Eurocopa / Copa das Nações'
        : isContinentalMatch
        ? `${primaryContinentalCup} • ${phaseLabel}`
        : leagueName || club.league;

      fixtures.push({
        id: `fix-m${m}-r${round}`,
        round,
        month: m,
        day: days[dIdx],
        competition: compLabel,
        opponent_id: opp.id,
        opponent_name: opp.name,
        is_home: round % 2 === 1,
        played: false,
      });
      round++;
    }
  }

  return fixtures;
}

export function calculateOverallFromAttributes(
  pos: PlayerPosition,
  attrs: PlayerAttributes
): number {
  const atk =
    (attrs.chute +
      (attrs.drible ?? attrs.chute) +
      (attrs.cabeceio ?? attrs.chute)) /
    3;
  const pas = (attrs.passe + (attrs.visao ?? attrs.passe)) / 2;
  const def = (attrs.defesa + (attrs.posicionamento ?? attrs.defesa)) / 2;
  const spd = attrs.velocidade;
  const mental = attrs.frieza ?? attrs.felicidade ?? 65;

  let weighted = 60;
  if (pos === 'Atacante') {
    weighted = atk * 0.44 + spd * 0.28 + pas * 0.16 + def * 0.06 + mental * 0.06;
  } else if (pos === 'Meio-Campista') {
    weighted = pas * 0.4 + spd * 0.22 + atk * 0.2 + def * 0.12 + mental * 0.06;
  } else if (pos === 'Lateral') {
    weighted = spd * 0.34 + pas * 0.25 + def * 0.27 + atk * 0.09 + mental * 0.05;
  } else if (pos === 'Zagueiro') {
    weighted = def * 0.52 + spd * 0.2 + pas * 0.14 + atk * 0.08 + mental * 0.06;
  } else {
    weighted = def * 0.62 + pas * 0.18 + spd * 0.13 + mental * 0.07;
  }
  return Math.max(50, Math.min(99, Math.round(weighted)));
}

export function getPositionPerformanceAverages(slot: CareerSlot): {
  avgRating: number;
  performanceLevelLabel: string;
  performanceTier: 'low' | 'medium' | 'high' | 'world_class';
} {
  const m = Math.max(1, slot.season_stats.matches);
  const avgRating =
    slot.season_stats.matches > 0
      ? Number((slot.season_stats.ratingSum / m).toFixed(2))
      : 6.2;

  const scoreIndex = slot.overall + (avgRating - 6.5) * 6;
  let performanceLevelLabel = 'Iniciante / Começando de Baixo';
  let performanceTier: 'low' | 'medium' | 'high' | 'world_class' = 'low';

  if (scoreIndex >= 82) {
    performanceLevelLabel = 'Candidato à Bola de Ouro';
    performanceTier = 'world_class';
  } else if (scoreIndex >= 73) {
    performanceLevelLabel = 'Destaque da Liga';
    performanceTier = 'high';
  } else if (scoreIndex >= 65) {
    performanceLevelLabel = 'Titular em Evolução';
    performanceTier = 'medium';
  }

  return {
    avgRating,
    performanceLevelLabel,
    performanceTier,
  };
}

/**
 * Calcula a chance (%) de um jogador RESERVA entrar no 2º tempo da partida.
 * Se o jogador estiver jogando mal (nota baixa, OVR muito abaixo do titular ou baixa confiança do técnico),
 * a chance cai bastante e ele pode ficar os 90 minutos no banco sem jogar.
 */
export function getReserveBenchChance(slot: CareerSlot): {
  enterChancePct: number;
  statusLabel: string;
  subInMinuteMin: number;
  subInMinuteMax: number;
} {
  if (slot.is_starter) {
    return {
      enterChancePct: 100,
      statusLabel: 'Titular — começa jogando',
      subInMinuteMin: 1,
      subInMinuteMax: 1,
    };
  }

  const squadState = computeSquadWithDynamicStarter(slot);
  const ovrGap = squadState.minStarterOverallInPosition - slot.overall;
  const coachTrust = slot.attributes.relacao_tecnico ?? 50;
  const hasPlayed = slot.season_stats.matches > 0;
  const avgRating = hasPlayed
    ? slot.season_stats.ratingSum / slot.season_stats.matches
    : 6.2;

  // Se estiver muito mal na temporada ou sem moral nenhuma com o treinador, praticamente não entra
  if (coachTrust < 22 || (slot.season_stats.matches >= 2 && avgRating < 5.5)) {
    return {
      enterChancePct: 8,
      statusLabel: 'Fora dos planos — quase sem chance de entrar',
      subInMinuteMin: 76,
      subInMinuteMax: 82,
    };
  }

  let rawChance = 54;
  // Confiança do técnico influencia fortemente entrar do banco
  rawChance += (coachTrust - 50) * 0.9;
  // Diferença de OVR em relação ao titular da posição
  if (ovrGap > 4) {
    rawChance -= (ovrGap - 4) * 2.6;
  } else {
    rawChance += (4 - ovrGap) * 2.2;
  }
  // Nota média recente (se estiver jogando mal, técnico não coloca; se estiver bem, chama mais cedo)
  if (hasPlayed) {
    rawChance += (avgRating - 6.3) * 18;
  }
  // Cansaço extremo reduz chance de ser acionado
  if (slot.attributes.fisico < 35) {
    rawChance -= 15;
  }

  const enterChancePct = Math.max(10, Math.min(88, Math.round(rawChance)));

  if (enterChancePct >= 70) {
    return {
      enterChancePct,
      statusLabel: '1ª opção no banco — entra com frequência no 2º tempo',
      subInMinuteMin: 56,
      subInMinuteMax: 62,
    };
  }
  if (enterChancePct >= 45) {
    return {
      enterChancePct,
      statusLabel: 'Opção no banco — pode entrar no 2º tempo',
      subInMinuteMin: 60,
      subInMinuteMax: 70,
    };
  }
  if (enterChancePct >= 25) {
    return {
      enterChancePct,
      statusLabel: 'Pouco utilizado — entra só às vezes nos minutos finais',
      subInMinuteMin: 68,
      subInMinuteMax: 78,
    };
  }
  return {
    enterChancePct,
    statusLabel: 'Em baixa no elenco — difícil sair do banco',
    subInMinuteMin: 74,
    subInMinuteMax: 82,
  };
}

function buildPostMatchCommentsWithReplies(
  slot: CareerSlot,
  clubName: string,
  oppName: string,
  won: boolean,
  userGoals: number,
  userAssists: number,
  matchRating: number
): SocialComment[] {
  const playedGreat = userGoals > 0 || userAssists > 0 || matchRating >= 7.3;

  if (playedGreat) {
    return [
      {
        id: `c1-${Date.now()}`,
        author: `Torcedor Fanático`,
        handle: `@arquibancada_fiel`,
        likesCount: 28,
        text:
          userGoals > 0
            ? `Joga demais, ${slot.last_name.toUpperCase()}! Guardou gol contra o ${oppName}, merece ser titular sempre!`
            : `Grande jogo contra o ${oppName} (Nota ${matchRating})! Honrou a camisa do ${clubName}!`,
        replyOptions: [
          {
            label: 'Agradecer e exaltar o grupo (Humilde)',
            rewardText: '+4% Elenco • +3% Treinador • +3% Torcida',
            isPositive: true,
            squadDelta: 4,
            coachDelta: 3,
            fansDelta: 3,
            followersDelta: 450,
            playerReplyText:
              'Obrigado pelo apoio! O mérito é de todo o elenco e da comissão técnica!',
          },
          {
            label: 'Cravar que vai brigar pela Bola de Ouro (Confiante)',
            rewardText: '+1.200 Seguidores • +4% Fama • +1 Evolução',
            isPositive: true,
            fameDelta: 4,
            followersDelta: 1200,
            spDelta: 1,
            squadDelta: -1,
            playerReplyText:
              'Isso é só o começo! Podem anotar que vem muito mais gol por aí!',
          },
          {
            label: 'Cobrar valorização da diretoria (Ousado)',
            rewardText: '+900 Seguidores • -4% Treinador',
            isPositive: false,
            followersDelta: 900,
            coachDelta: -4,
            fameDelta: 2,
            playerReplyText:
              'Em campo eu resolvo, agora a diretoria e o professor já sabem meu valor!',
          },
        ],
      },
      {
        id: `c2-${Date.now() + 1}`,
        author: 'Comentarista TV',
        handle: '@analise_tatica_tv',
        isVerified: true,
        likesCount: 64,
        text: `${slot.last_name.toUpperCase()} mostra evolução no ${clubName}. Se subir o Overall, vai brigar por grandes títulos.`,
        replyOptions: [
          {
            label: 'Destacar foco nos treinos diários',
            rewardText: '+4% Treinador • +1 Evolução',
            isPositive: true,
            coachDelta: 4,
            spDelta: 1,
            followersDelta: 350,
            playerReplyText:
              'Trabalho duro todo dia no CT para evoluir meu futebol.',
          },
          {
            label: 'Fazer merchan na resposta',
            rewardText: '+R$ 1.500 (Publi) • +3% Fama',
            isPositive: true,
            balanceDelta: 1500,
            fameDelta: 3,
            followersDelta: 700,
            playerReplyText: 'Sempre focado na alta performance!',
          },
        ],
      },
    ];
  }

  return [
    {
      id: `c1-${Date.now()}`,
      author: 'Torcedor Corneta',
      handle: '@corneta_da_bancada',
      likesCount: 19,
      text: `Contra o ${oppName} você sumiu do jogo (${
        won ? 'sorte que o time ganhou' : 'e ainda tropeçamos'
      })! Precisa treinar mais, ${slot.last_name.toUpperCase()}!`,
      replyOptions: [
        {
          label: 'Assumir a responsabilidade e prometer trabalho',
          rewardText: '+4% Treinador • +3% Torcida',
          isPositive: true,
          coachDelta: 4,
          fansDelta: 3,
          playerReplyText:
            'A cobrança faz parte. Vou trabalhar dobrado no CT para dar a volta por cima na próxima rodada.',
        },
        {
          label: 'Pedir apoio ao elenco nas dificuldades',
          rewardText: '+5% Moral com Elenco • +2% Torcida',
          isPositive: true,
          squadDelta: 5,
          fansDelta: 2,
          playerReplyText:
            'Nosso grupo é unido e vamos evoluir juntos a cada jogo.',
        },
        {
          label: 'Bater boca e mandar o torcedor ir jogar',
          rewardText: '+1.400 Seguidores (Polêmica) • -6% Torcida • -4% Treinador',
          isPositive: false,
          followersDelta: 1400,
          fansDelta: -6,
          coachDelta: -4,
          fameDelta: 3,
          playerReplyText:
            'Falar do sofá é fácil! Quero ver correr 90 minutos lá dentro!',
        },
      ],
    },
  ];
}

export function createInitialCareerSlot(params: {
  userId: string;
  slotNumber: 1 | 2 | 3;
  firstName: string;
  lastName: string;
  gender?: 'male' | 'female';
  age: number;
  position: PlayerPosition;
  nationality: CountryCode;
  nationalTeamCode?: CountryCode;
  clubId: string;
  appearance3D: Appearance3D;
}): CareerSlot {
  const club = CLUBS.find((c) => c.id === params.clubId) || CLUBS[0];

  const baseAttributes: PlayerAttributes = {
    chute:
      params.position === 'Atacante'
        ? 61
        : params.position === 'Meio-Campista'
        ? 58
        : 52,
    velocidade:
      params.position === 'Lateral' || params.position === 'Atacante'
        ? 61
        : 58,
    passe: params.position === 'Meio-Campista' ? 61 : 57,
    defesa:
      params.position === 'Zagueiro' || params.position === 'Goleiro'
        ? 61
        : params.position === 'Lateral'
        ? 59
        : 48,
    fisico: 92,
    felicidade: 82,
    fama: 6,
    relacao_tecnico: 46,
    relacao_elenco: 48,
    aprovacao_torcida: 50,
  };

  const initialOverall = calculateOverallFromAttributes(
    params.position,
    baseAttributes
  );
  const initialSalary = Math.min(
    8500,
    Math.max(4000, Math.round((club.base_salary * 0.28) / 500) * 500)
  );
  const initialBalance = 3500;
  const releaseClause = initialSalary * 14;

  const initialFeed: FeedItem[] = [
    {
      id: `feed-init-${Date.now()}`,
      year: 2026,
      month: 1,
      day: 1,
      category: 'mercado',
      title: `Início de Carreira no ${club.name}`,
      description: `Promovido ao profissional (${initialOverall} OVR) como Reserva com salário de R$ ${initialSalary.toLocaleString('pt-BR')}/mês.`,
      icon: 'icon-contract',
      badgeText: 'COMEÇANDO DE BAIXO',
      impactText: `R$ ${initialSalary.toLocaleString('pt-BR')}/mês`,
      isPositive: true,
    },
  ];

  const initialPosts: SocialPost[] = [
    {
      id: `post-init-${Date.now()}`,
      dateLabel: '01 Jan 2026',
      caption: `Começando minha caminhada profissional no ${club.name}! Muito trabalho pela frente na ${club.league}!`,
      tag: 'Estreia no Profissional',
      likes: 210,
      commentsCount: 2,
      followersGained: 320,
      comments: buildPostMatchCommentsWithReplies(
        { last_name: params.lastName } as CareerSlot,
        club.name,
        'Jogo-Treino',
        true,
        0,
        0,
        6.8
      ),
    },
  ];

  const initialClubRow: ClubCareerStatRow = {
    club_id: club.id,
    club_name: club.name,
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goals: 0,
    assists: 0,
    crosses: 0,
    ratingSum: 0,
  };

  return {
    id: crypto.randomUUID
      ? crypto.randomUUID()
      : `slot-${Date.now()}-${params.slotNumber}`,
    user_id: params.userId,
    slot_number: params.slotNumber,
    first_name: params.firstName.trim(),
    last_name: params.lastName.trim(),
    gender: params.gender || params.appearance3D.gender || 'male',
    age: params.age,
    current_year: 2026,
    current_month: 1,
    current_day: 4,
    skill_points: 2,
    nationality: params.nationality,
    national_team_code: params.nationalTeamCode || params.nationality,
    club_id: club.id,
    position: params.position,
    overall: initialOverall,
    balance: initialBalance,
    monthly_salary: initialSalary,
    contract_years_left: 2,
    release_clause: releaseClause,
    is_starter: false,
    injured_months: 0,
    suspended_matches: 0,
    called_to_national_team: false,
    followers: 650,
    attributes: baseAttributes,
    appearance_3d: params.appearance3D,
    season_stats: {
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      crosses: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0,
      ratingSum: 0,
      tackles: 0,
      saves: 0,
      keyPasses: 0,
      shotsOnTarget: 0,
    },
    club_career_stats: [initialClubRow],
    match_history_log: [],
    ballon_dor_history: [],
    career_totals: {
      matches: 0,
      goals: 0,
      assists: 0,
      trophies: 0,
      ballonDorCount: 0,
      nationalCaps: 0,
      nationalGoals: 0,
    },
    recent_event_ids: [],
    event_feed: initialFeed,
    continental_competition: resolveClubContinentalCompetition(club),
    continental_stage: 'Fase de Grupos',
    continental_eliminated: false,
    trophy_cabinet: [],
    calendar_fixtures: buildSeasonCalendarFixtures(
      club.id,
      club.country,
      club.league
    ),
    social_posts: initialPosts,
    unlocked_shirt_numbers: [params.appearance3D.shirtNumber],
    league_table: buildInitialLeagueTable(club.country, club.league),
    net_worth_history: [
      {
        label: 'Jan/26',
        year: 2026,
        month: 1,
        balance: initialBalance,
        investments: 0,
        assets: 0,
        totalNetWorth: initialBalance,
        overall: initialOverall,
      },
    ],
    sponsors: [],
    assets: [],
    investments: [],
    history: [],
    pending_transfers: [],
    updated_at: new Date().toISOString(),
  };
}

export function getSlotTotalNetWorth(slot: CareerSlot): {
  balance: number;
  investmentsTotal: number;
  assetsTotal: number;
  totalNetWorth: number;
  monthlyIncome: number;
  monthlyExpenses: number;
} {
  const investmentsTotal = slot.investments.reduce(
    (acc, inv) => acc + inv.current_value,
    0
  );
  const assetsTotal = slot.assets.reduce((acc, a) => acc + a.current_value, 0);
  const sponsorsIncome = slot.sponsors.reduce(
    (acc, s) => acc + s.monthly_value,
    0
  );
  const rentIncome = slot.assets.reduce(
    (acc, a) => acc + (a.is_rented ? a.monthly_rent_income : 0),
    0
  );
  const passiveBizIncome = slot.investments.reduce(
    (acc, i) => acc + i.monthly_passive_income,
    0
  );
  const monthlyExpenses = slot.assets.reduce(
    (acc, a) => acc + a.monthly_maintenance,
    0
  );

  return {
    balance: slot.balance,
    investmentsTotal,
    assetsTotal,
    totalNetWorth: slot.balance + investmentsTotal + assetsTotal,
    monthlyIncome:
      slot.monthly_salary + sponsorsIncome + rentIncome + passiveBizIncome,
    monthlyExpenses,
  };
}

export function getNextCalendarFixture(
  slot: CareerSlot
): CalendarFixture | null {
  const list =
    slot.calendar_fixtures && slot.calendar_fixtures.length > 0
      ? slot.calendar_fixtures
      : [];
  return list.find((f) => !f.played) || null;
}

/**
 * Curtir (Coração) ou Republicar comentário na Rede Social estilo Instagram
 */
export function likeOrRepostSocialComment(
  slot: CareerSlot,
  postId: string,
  commentId: string,
  action: 'like' | 'repost'
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  if (!next.social_posts) return slot;

  let changed = false;
  next.social_posts = next.social_posts.map((post) => {
    if (post.id !== postId) return post;
    return {
      ...post,
      comments: post.comments.map((c, idx) => {
        const cid = c.id || `c-${idx}`;
        if (cid !== commentId) return c;
        if (action === 'like' && !c.likedByPlayer) {
          changed = true;
          return { ...c, likedByPlayer: true };
        }
        if (action === 'repost' && !c.repostedByPlayer) {
          changed = true;
          return { ...c, repostedByPlayer: true };
        }
        return c;
      }),
    };
  });

  if (changed) {
    if (action === 'like') {
      next.attributes.aprovacao_torcida = Math.min(
        100,
        next.attributes.aprovacao_torcida + 1
      );
      next.followers += 80;
    } else {
      next.attributes.fama = Math.min(100, next.attributes.fama + 1);
      next.followers += 350;
    }
  }

  return next;
}


export function replyToFollowerComment(
  slot: CareerSlot,
  postId: string,
  commentId: string,
  option: FanReplyOption
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  if (!next.social_posts) return slot;

  next.social_posts = next.social_posts.map((post) => {
    if (post.id !== postId) return post;
    return {
      ...post,
      comments: post.comments.map((c, idx) => {
        const cid = c.id || `c-${idx}`;
        if (cid !== commentId || c.repliedText) return c;
        return {
          ...c,
          repliedText: option.playerReplyText,
          replyRewardText: option.rewardText,
        };
      }),
    };
  });

  if (option.coachDelta) {
    next.attributes.relacao_tecnico = Math.max(
      10,
      Math.min(100, next.attributes.relacao_tecnico + option.coachDelta)
    );
  }
  if (option.squadDelta) {
    next.attributes.relacao_elenco = Math.max(
      10,
      Math.min(100, (next.attributes.relacao_elenco ?? 50) + option.squadDelta)
    );
  }
  if (option.fansDelta) {
    next.attributes.aprovacao_torcida = Math.max(
      10,
      Math.min(100, next.attributes.aprovacao_torcida + option.fansDelta)
    );
  }
  if (option.fameDelta) {
    next.attributes.fama = Math.max(
      1,
      Math.min(100, next.attributes.fama + option.fameDelta)
    );
  }
  if (option.followersDelta) {
    next.followers = Math.max(100, next.followers + option.followersDelta);
  }
  if (option.balanceDelta) {
    next.balance = Math.max(0, next.balance + option.balanceDelta);
  }
  if (option.spDelta) {
    next.skill_points = (next.skill_points || 0) + option.spDelta;
  }

  return next;
}


/**
 * Apenas 3 Ações Especiais — e quando escolhe 1, só pode usar novamente na PRÓXIMA TEMPORADA!
 */
export function executeSeasonSpecialAction(
  slot: CareerSlot,
  actionType: 'physio_recovery' | 'coach_intensive' | 'squad_bonding'
): { updatedSlot: CareerSlot; feedbackText: string; isPositive: boolean } {
  if (slot.season_action_used_year === slot.current_year) {
    return {
      updatedSlot: slot,
      feedbackText: `Você já utilizou sua Ação Especial de ${slot.current_year}. Disponível novamente na temporada ${
        slot.current_year + 1
      }!`,
      isPositive: false,
    };
  }

  const next = structuredClone(slot) as CareerSlot;
  next.season_action_used_year = next.current_year;

  if (actionType === 'physio_recovery') {
    next.attributes.fisico = Math.min(100, next.attributes.fisico + 45);
    next.injured_months = 0;
    next.injury_reason = undefined;
    return {
      updatedSlot: next,
      feedbackText:
        'RECOMPENSA DA TEMPORADA: +45% Energia Física e Lesão Curada! (Próximo uso somente na próxima temporada).',
      isPositive: true,
    };
  }

  if (actionType === 'coach_intensive') {
    next.attributes.fisico = Math.max(15, next.attributes.fisico - 15);
    next.skill_points = (next.skill_points || 0) + 2;
    next.attributes.relacao_tecnico = Math.min(
      100,
      next.attributes.relacao_tecnico + 10
    );
    const squadCheck = computeSquadWithDynamicStarter(next);
    next.is_starter = squadCheck.userIsStarter;
    return {
      updatedSlot: next,
      feedbackText:
        'RECOMPENSA DA TEMPORADA: +2 Pontos de Evolução e +10% Confiança do Treinador (-15% Energia).',
      isPositive: true,
    };
  }

  // squad_bonding
  next.attributes.relacao_elenco = Math.min(
    100,
    (next.attributes.relacao_elenco ?? 50) + 14
  );
  next.attributes.felicidade = Math.min(100, next.attributes.felicidade + 8);
  return {
    updatedSlot: next,
    feedbackText:
      'RECOMPENSA DA TEMPORADA: +14% Moral com o Elenco e +8% Felicidade!',
    isPositive: true,
  };
}

export function processCompletedLiveMatch(
  slot: CareerSlot,
  fixture: CalendarFixture,
  matchResult: {
    myClubGoals: number;
    oppClubGoals: number;
    userGoals: number;
    userAssists: number;
    userCrosses: number;
    userTackles: number;
    userSaves: number;
    userKeyPasses: number;
    homeScorers: string[];
    awayScorers: string[];
    matchRating: number;
    earnedSkillPoints: number;
    winBonusCash: number;
    energyLost: number;
    sufferedInjury: boolean;
    injuryText?: string;
    receivedYellowCard?: boolean;
    receivedRedCard?: boolean;
    didNotPlay?: boolean;
    enteredFromBench?: boolean;
    coachDelta: number;
    squadDelta: number;
  }
): {
  updatedSlot: CareerSlot;
  triggeredEvents: GameEventTemplate[];
  surpriseSponsor: SponsorCatalogItem | null;
  surpriseTransfer: TransferOffer | null;
  trophyNotifications: TrophyNotification[];
} {
  const next = structuredClone(slot) as CareerSlot;
  const club = CLUBS.find((c) => c.id === next.club_id) || CLUBS[0];
  const oppClub =
    CLUBS.find((c) => c.id === fixture.opponent_id) || CLUBS[1];
  const leagueClubs = getLeagueClubs(club.country, club.league);

  if (!next.calendar_fixtures || next.calendar_fixtures.length === 0) {
    next.calendar_fixtures = buildSeasonCalendarFixtures(
      club.id,
      club.country,
      club.league
    );
  }
  if (!next.league_table || next.league_table.length === 0) {
    next.league_table = buildInitialLeagueTable(club.country, club.league);
  }

  const won = matchResult.myClubGoals > matchResult.oppClubGoals;
  const drawn = matchResult.myClubGoals === matchResult.oppClubGoals;
  const lost = matchResult.myClubGoals < matchResult.oppClubGoals;

  const didNotPlay = Boolean(matchResult.didNotPlay);
  const scoreText = `${club.short_name} ${matchResult.myClubGoals} x ${matchResult.oppClubGoals} ${oppClub.short_name}`;
  next.calendar_fixtures = next.calendar_fixtures.map((f) =>
    f.id === fixture.id
      ? {
          ...f,
          played: true,
          result_text: didNotPlay ? `${scoreText} (Não entrou)` : scoreText,
          user_goals: didNotPlay ? 0 : matchResult.userGoals,
          user_assists: didNotPlay ? 0 : matchResult.userAssists,
          won,
        }
      : f
  );

  // Salva a Súmula / Placar Bonitinho com quem marcou os gols!
  const scoreboardEntry: DetailedMatchScoreboard = {
    id: `sb-${Date.now()}`,
    round: fixture.round,
    dateLabel: `Dia ${fixture.day}/${fixture.month}/${next.current_year}`,
    competition: didNotPlay
      ? `${fixture.competition || club.league} (Não entrou)`
      : matchResult.enteredFromBench
      ? `${fixture.competition || club.league} (Entrou do banco)`
      : fixture.competition || club.league,
    home_club_id: fixture.is_home ? club.id : oppClub.id,
    home_club_name: fixture.is_home ? club.name : oppClub.name,
    away_club_id: fixture.is_home ? oppClub.id : club.id,
    away_club_name: fixture.is_home ? oppClub.name : club.name,
    home_goals: fixture.is_home
      ? matchResult.myClubGoals
      : matchResult.oppClubGoals,
    away_goals: fixture.is_home
      ? matchResult.oppClubGoals
      : matchResult.myClubGoals,
    home_scorers: matchResult.homeScorers,
    away_scorers: matchResult.awayScorers,
    user_goals: didNotPlay ? 0 : matchResult.userGoals,
    user_assists: didNotPlay ? 0 : matchResult.userAssists,
    user_rating: didNotPlay ? 0 : matchResult.matchRating,
  };
  next.match_history_log = [
    scoreboardEntry,
    ...(next.match_history_log || []).slice(0, 29),
  ];

  // Atualiza estatísticas por clube que jogou (somente se entrou em campo!)
  if (!next.club_career_stats) next.club_career_stats = [];
  if (!didNotPlay) {
    const existingClubStatIdx = next.club_career_stats.findIndex(
      (c) => c.club_id === club.id
    );
    if (existingClubStatIdx >= 0) {
      const cs = next.club_career_stats[existingClubStatIdx];
      cs.matches += 1;
      if (won) cs.wins += 1;
      else if (drawn) cs.draws += 1;
      else cs.losses += 1;
      cs.goals += matchResult.userGoals;
      cs.assists += matchResult.userAssists;
      cs.crosses += matchResult.userCrosses;
      cs.ratingSum += matchResult.matchRating;
    } else {
      next.club_career_stats.push({
        club_id: club.id,
        club_name: club.name,
        matches: 1,
        wins: won ? 1 : 0,
        draws: drawn ? 1 : 0,
        losses: lost ? 1 : 0,
        goals: matchResult.userGoals,
        assists: matchResult.userAssists,
        crosses: matchResult.userCrosses,
        ratingSum: matchResult.matchRating,
      });
    }
  }

  // Cansaço e Lesão (+ Recuperação automática do Fisioterapeuta/Nutricionista da sua Equipe Pessoal!)
  const hiredStaff = STAFF_CATALOG.filter((s) =>
    (next.hired_staff_ids || []).includes(s.id)
  );
  const staffEnergyRecovery = hiredStaff.reduce(
    (acc, s) => acc + (s.energyRecoveryBonus || 0),
    0
  );
  const staffExtraFollowers = hiredStaff.reduce(
    (acc, s) => acc + (s.extraFollowersPerMatch || 0),
    0
  );
  const staffCoachBoost = hiredStaff.reduce(
    (acc, s) => acc + (s.coachTrustPerMatch || 0),
    0
  );

  if (didNotPlay) {
    // Ficou no banco o jogo todo: recupera um pouco de forma física e não soma jogo/nota
    next.attributes.fisico = Math.min(
      100,
      next.attributes.fisico + 12 + staffEnergyRecovery
    );
    next.balance += Math.round(matchResult.winBonusCash * 0.5);
  } else {
    next.attributes.fisico = Math.min(
      100,
      Math.max(5, next.attributes.fisico - matchResult.energyLost + staffEnergyRecovery)
    );
    if (matchResult.sufferedInjury) {
      next.injured_months = Math.max(next.injured_months || 0, 1);
      next.injury_reason =
        matchResult.injuryText || 'Lesão muscular sofrida em partida';
    }
    if (matchResult.receivedRedCard) {
      next.season_stats.redCards = (next.season_stats.redCards || 0) + 1;
      if (matchResult.receivedYellowCard) {
        next.season_stats.yellowCards = (next.season_stats.yellowCards || 0) + 2;
      }
      next.suspended_matches = Math.max(next.suspended_matches || 0, 1);
      next.suspension_reason = 'Suspenso por expulsão (cartão vermelho)';
    } else if (matchResult.receivedYellowCard) {
      next.season_stats.yellowCards = (next.season_stats.yellowCards || 0) + 1;
      next.suspended_matches = Math.max(next.suspended_matches || 0, 1);
      next.suspension_reason = 'Suspenso por cartão amarelo';
    }

    next.attributes.relacao_tecnico = Math.max(
      10,
      Math.min(
        100,
        next.attributes.relacao_tecnico + matchResult.coachDelta + staffCoachBoost
      )
    );
    next.attributes.relacao_elenco = Math.max(
      10,
      Math.min(
        100,
        (next.attributes.relacao_elenco ?? 50) + matchResult.squadDelta
      )
    );

    // Pontos de Evolução agora são ganhos nos treinos; partidas evoluem moral, finanças e carreira
    if (matchResult.earnedSkillPoints > 0) {
      next.skill_points = (next.skill_points || 0) + matchResult.earnedSkillPoints;
    }
    next.followers += staffExtraFollowers;
    next.balance += matchResult.winBonusCash;
    next.season_stats.matches += 1;
    next.season_stats.wins = (next.season_stats.wins || 0) + (won ? 1 : 0);
    next.season_stats.draws = (next.season_stats.draws || 0) + (drawn ? 1 : 0);
    next.season_stats.losses = (next.season_stats.losses || 0) + (lost ? 1 : 0);
    next.season_stats.goals += matchResult.userGoals;
    next.season_stats.assists += matchResult.userAssists;
    next.season_stats.crosses =
      (next.season_stats.crosses || 0) + matchResult.userCrosses;
    next.season_stats.tackles =
      (next.season_stats.tackles || 0) + matchResult.userTackles;
    next.season_stats.saves =
      (next.season_stats.saves || 0) + matchResult.userSaves;
    next.season_stats.keyPasses =
      (next.season_stats.keyPasses || 0) + matchResult.userKeyPasses;
    if (matchResult.oppClubGoals === 0) {
      next.season_stats.cleanSheets += 1;
    }
    next.season_stats.ratingSum += matchResult.matchRating;

    next.career_totals.matches += 1;
    next.career_totals.goals += matchResult.userGoals;
    next.career_totals.assists += matchResult.userAssists;

    if (won) {
      next.attributes.aprovacao_torcida = Math.min(
        100,
        next.attributes.aprovacao_torcida + 3
      );
    }
    if (matchResult.userGoals > 0 || matchResult.userAssists > 0) {
      next.attributes.fama = Math.min(
        100,
        next.attributes.fama + matchResult.userGoals * 2 + matchResult.userAssists
      );
      next.followers +=
        matchResult.userGoals * 1800 + matchResult.userAssists * 950;
    }
  }

  // Gera Post na Rede Social apenas quando o jogador entrou em campo
  if (!didNotPlay) {
    const matchPost: SocialPost = {
      id: `post-match-${Date.now()}`,
      dateLabel: `Dia ${fixture.day}/${fixture.month}/${next.current_year} • Pós-Jogo`,
      caption: `Fim de jogo (${fixture.competition || club.league}): ${scoreText} • Minha Nota: ${matchResult.matchRating}`,
      tag: `Rodada ${fixture.round}`,
      likes: Math.round(next.followers * 0.22) + 80,
      commentsCount: 2,
      followersGained: matchResult.userGoals * 800 + 150,
      comments: buildPostMatchCommentsWithReplies(
        next,
        club.name,
        oppClub.name,
        won,
        matchResult.userGoals,
        matchResult.userAssists,
        matchResult.matchRating
      ),
    };
    next.social_posts = [matchPost, ...(next.social_posts || []).slice(0, 12)];
  }

  // Atualiza tabela da liga
  const myRow = next.league_table.find((r) => r.club_id === club.id);
  const oppRow = next.league_table.find((r) => r.club_id === oppClub.id);
  if (myRow && oppRow) {
    myRow.played += 1;
    oppRow.played += 1;
    myRow.goalsFor += matchResult.myClubGoals;
    myRow.goalsAgainst += matchResult.oppClubGoals;
    oppRow.goalsFor += matchResult.oppClubGoals;
    oppRow.goalsAgainst += matchResult.myClubGoals;

    if (won) {
      myRow.won += 1;
      myRow.points += 3;
      oppRow.lost += 1;
    } else if (lost) {
      oppRow.won += 1;
      oppRow.points += 3;
      myRow.lost += 1;
    } else {
      myRow.drawn += 1;
      oppRow.drawn += 1;
      myRow.points += 1;
      oppRow.points += 1;
    }
  }

  const others = leagueClubs.filter(
    (c) => c.id !== club.id && c.id !== oppClub.id
  );
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  for (let i = 0; i < shuffled.length - 1; i += 2) {
    const h = shuffled[i];
    const a = shuffled[i + 1];
    const hRow = next.league_table.find((r) => r.club_id === h.id);
    const aRow = next.league_table.find((r) => r.club_id === a.id);
    if (!hRow || !aRow) continue;

    const hg = Math.max(
      0,
      Math.round((h.strength - 68) / 8 + Math.random() * 2)
    );
    const ag = Math.max(
      0,
      Math.round((a.strength - 68) / 8 + Math.random() * 1.8)
    );
    hRow.played += 1;
    aRow.played += 1;
    hRow.goalsFor += hg;
    hRow.goalsAgainst += ag;
    aRow.goalsFor += ag;
    aRow.goalsAgainst += hg;
    if (hg > ag) {
      hRow.won += 1;
      hRow.points += 3;
      aRow.lost += 1;
    } else if (hg < ag) {
      aRow.won += 1;
      aRow.points += 3;
      hRow.lost += 1;
    } else {
      hRow.drawn += 1;
      aRow.drawn += 1;
      hRow.points += 1;
      aRow.points += 1;
    }
  }

  next.league_table.sort(
    (a, b) =>
      b.points - a.points ||
      b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
      b.goalsFor - a.goalsFor
  );

  const matchStatusBadges: string[] = [];
  if (matchResult.sufferedInjury) matchStatusBadges.push('Lesionado (DM)');
  if (matchResult.receivedRedCard) matchStatusBadges.push('Expulso (Suspenso)');
  else if (matchResult.receivedYellowCard)
    matchStatusBadges.push('Amarelo (Suspenso próx. jogo)');

  const baseImpact =
    matchResult.winBonusCash > 0
      ? `+R$ ${matchResult.winBonusCash.toLocaleString('pt-BR')} • -${matchResult.energyLost}% Físico`
      : `Nota ${matchResult.matchRating} • -${matchResult.energyLost}% Físico`;

  next.event_feed.unshift({
    id: `feed-match-${Date.now()}`,
    year: next.current_year,
    month: fixture.month,
    day: fixture.day,
    category: 'partida',
    title: didNotPlay
      ? `Dia ${fixture.day}/${fixture.month}: ${scoreText} (Não entrou · Banco)`
      : `Dia ${fixture.day}/${fixture.month}: ${scoreText} (Nota ${matchResult.matchRating})`,
    description: didNotPlay
      ? `Você permaneceu no banco de reservas durante toda a partida. Treine no CT para ganhar minutos!`
      : [...matchResult.homeScorers, ...matchResult.awayScorers].join(' • ') ||
        'Placar encerrado sem gols.',
    icon: didNotPlay
      ? 'icon-bench'
      : matchResult.sufferedInjury
      ? 'icon-injury'
      : matchResult.receivedRedCard
      ? 'icon-red-card'
      : matchResult.receivedYellowCard
      ? 'icon-yellow-card'
      : 'icon-ball',
    badgeText: `RODADA ${fixture.round}`,
    impactText: didNotPlay
      ? `Banco de reservas • +${12 + staffEnergyRecovery}% Forma`
      : matchStatusBadges.length > 0
      ? `${baseImpact} • ${matchStatusBadges.join(' • ')}`
      : baseImpact,
    isPositive: didNotPlay
      ? false
      : !matchResult.sufferedInjury &&
        !matchResult.receivedRedCard &&
        !matchResult.receivedYellowCard &&
        (won || drawn),
  });

  const nextFixture = getNextCalendarFixture(next);
  let triggeredEvents: GameEventTemplate[] = [];
  const trophyNotifications: TrophyNotification[] = [];

  // Evolução da competição continental/copa até a FINAL
  const fixtureComp = fixture.competition || '';
  const activeContName =
    next.continental_competition || resolveClubContinentalCompetition(club);
  const isCupMatch =
    fixtureComp.includes('Libertadores') ||
    fixtureComp.includes('Sul-Americana') ||
    fixtureComp.includes('Champions') ||
    fixtureComp.includes('Europa League') ||
    fixtureComp.includes('Copa Nacional') ||
    fixtureComp.includes('Leagues Cup');

  if (isCupMatch) {
    if (fixtureComp.includes('FINAL')) {
      if (won || drawn) {
        // CAMPEÃO CONTINENTAL / DA COPA!
        const cupPrize = next.monthly_salary * 5;
        next.balance += cupPrize;
        next.skill_points = (next.skill_points || 0) + 5;
        next.career_totals.trophies += 1;
        next.continental_stage = 'Campeão';
        if (!next.trophy_cabinet) next.trophy_cabinet = [];
        next.trophy_cabinet.unshift({
          id: `trophy-cup-${next.current_year}-${Date.now()}`,
          title: activeContName,
          competition_type:
            activeContName === 'Copa Nacional' ? 'cup' : 'continental',
          year: next.current_year,
          club_id: club.id,
          club_name: club.name,
          summary: `Final ${scoreText} • +${matchResult.userGoals}G/${matchResult.userAssists}A`,
        });
        try {
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        } catch {
          // ignore
        }
        next.event_feed.unshift({
          id: `feed-cup-champ-${next.current_year}-${Date.now()}`,
          year: next.current_year,
          month: fixture.month,
          day: fixture.day,
          category: 'titulo',
          title: `CAMPEÃO DA ${activeContName.toUpperCase()} ${next.current_year}!`,
          description: `Vitória épica na Grande Final (${scoreText}) pelo ${club.name}! +R$ ${cupPrize.toLocaleString('pt-BR')} e +5 Evolução!`,
          icon: 'icon-trophy',
          badgeText: 'TÍTULO INÉDITO',
          impactText: `+R$ ${cupPrize.toLocaleString('pt-BR')} • +5 Evolução`,
          isPositive: true,
        });
        trophyNotifications.push({
          id: `notif-cup-${next.current_year}-${Date.now()}`,
          kind: 'cup_title',
          year: next.current_year,
          title: activeContName,
          subtitle: `Você levantou a taça na Grande Final (${scoreText}) pelo ${club.name}!`,
          clubId: club.id,
          clubName: club.name,
          statsLine: `Final: ${scoreText} • Sua atuação: ${matchResult.userGoals}G / ${matchResult.userAssists}A`,
          rewardsLine: `+R$ ${cupPrize.toLocaleString('pt-BR')} • +5 Pontos de Evolução`,
        });
      } else {
        next.continental_stage = 'Eliminado';
        next.continental_eliminated = true;
      }
    } else if (
      (fixtureComp.includes('Oitavas') ||
        fixtureComp.includes('Quartas') ||
        fixtureComp.includes('Semifinal')) &&
      lost
    ) {
      next.continental_stage = 'Eliminado';
      next.continental_eliminated = true;
      next.calendar_fixtures = next.calendar_fixtures.map((f) => {
        if (!f.played && f.competition && f.competition.includes('•')) {
          return { ...f, competition: club.league };
        }
        return f;
      });
      next.event_feed.unshift({
        id: `feed-cup-elim-${next.current_year}-${Date.now()}`,
        year: next.current_year,
        month: fixture.month,
        day: fixture.day,
        category: 'partida',
        title: `${club.name} eliminado na ${fixtureComp}`,
        description: `Após derrota (${scoreText}), foco total na ${club.league}.`,
        icon: 'icon-whistle',
        badgeText: 'ELIMINAÇÃO',
        isPositive: false,
      });
    } else {
      if (fixture.round >= 28) next.continental_stage = 'Final';
      else if (fixture.round >= 24) next.continental_stage = 'Semifinal';
      else if (fixture.round >= 20) next.continental_stage = 'Quartas de Final';
      else if (fixture.round >= 16) next.continental_stage = 'Oitavas de Final';
      else next.continental_stage = 'Fase de Grupos';
    }
  }

  if (nextFixture) {
    const monthChanged = nextFixture.month !== next.current_month;
    next.current_month = nextFixture.month;
    next.current_day = Math.max(1, nextFixture.day - 4);

    if (monthChanged) {
      processMonthlyEconomy(next);
      triggeredEvents = drawRandomEventsForTurn(next, 1);
      for (const ev of triggeredEvents) {
        next.recent_event_ids = [...next.recent_event_ids.slice(-49), ev.id];
      }
    }
  } else {
    processMonthlyEconomy(next);
    const seasonNotifs = processEndOfSeason(next, club);
    trophyNotifications.push(...seasonNotifs);
  }

  // Propostas Surpresa que vêm DO NADA de acordo com o Nível de Jogo!
  let surpriseSponsor: SponsorCatalogItem | null = null;
  let surpriseTransfer: TransferOffer | null = null;

  const perf = getPositionPerformanceAverages(next);
  const hadGoodMatch =
    !didNotPlay &&
    (matchResult.matchRating >= 7.0 ||
      matchResult.userGoals > 0 ||
      matchResult.userAssists > 0);

  if (hadGoodMatch && Math.random() < 0.55) {
    const maxSponsorOvrAllowed =
      perf.performanceTier === 'low'
        ? 66
        : perf.performanceTier === 'medium'
        ? 73
        : perf.performanceTier === 'high'
        ? 81
        : 99;

    const eligibleSponsors = SPONSORS_CATALOG.filter(
      (sp) =>
        !next.sponsors.some((s) => s.sponsor_id === sp.id) &&
        sp.min_overall <= maxSponsorOvrAllowed &&
        next.overall >= sp.min_overall - 4
    );

    if (
      next.sponsors.length < 3 &&
      eligibleSponsors.length > 0 &&
      Math.random() < 0.65
    ) {
      surpriseSponsor =
        eligibleSponsors[Math.floor(Math.random() * eligibleSponsors.length)] ||
        eligibleSponsors[0];
    } else {
      const targetClubStrength = Math.round(
        next.overall + (perf.avgRating - 6.5) * 4 + 2
      );
      const alreadyOnTableIds = new Set(
        (next.pending_transfers || []).map((t) => t.club_id)
      );
      const baseCandidates = CLUBS.filter(
        (c) =>
          c.id !== club.id && Math.abs(c.strength - targetClubStrength) <= 3
      );
      const freshCandidates = baseCandidates.filter(
        (c) => !alreadyOnTableIds.has(c.id)
      );
      const candidateClubs =
        freshCandidates.length > 0 ? freshCandidates : baseCandidates;
      if (candidateClubs.length > 0) {
        const pickedClub =
          candidateClubs[Math.floor(Math.random() * candidateClubs.length)];
        surpriseTransfer = {
          id: `surp-offer-${pickedClub.id}-${Date.now()}`,
          club_id: pickedClub.id,
          club_name: pickedClub.name,
          country: pickedClub.country,
          league: pickedClub.league,
          monthly_salary:
            Math.round(
              Math.max(
                pickedClub.base_salary * 0.38,
                next.monthly_salary * 1.25
              ) / 500
            ) * 500,
          signing_bonus: Math.round(next.monthly_salary * 1.5),
          contract_years: 3,
          role_promise:
            next.overall >= pickedClub.strength - 2
              ? 'Titular Absoluto'
              : 'Disputa por Posição',
          is_surprise: true,
        };
      }
    }
  }

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  return {
    updatedSlot: next,
    triggeredEvents,
    surpriseSponsor,
    surpriseTransfer,
    trophyNotifications,
  };
}

function processMonthlyEconomy(next: CareerSlot) {
  let sponsorMonthlyTotal = 0;
  let sponsorBonusEarned = 0;

  next.sponsors = next.sponsors
    .map((sp) => {
      sponsorMonthlyTotal += sp.monthly_value;
      if (!sp.goal_claimed) {
        const goalMet =
          (sp.goal_type === 'goals' &&
            next.season_stats.goals >= sp.goal_target) ||
          (sp.goal_type === 'matches' &&
            next.season_stats.matches >= sp.goal_target) ||
          (sp.goal_type === 'assists' &&
            next.season_stats.assists >= sp.goal_target) ||
          (sp.goal_type === 'overall' && next.overall >= sp.goal_target);
        if (goalMet) {
          sponsorBonusEarned += sp.goal_bonus;
          sp.goal_claimed = true;
        }
      }
      return {
        ...sp,
        months_remaining: sp.months_remaining - 1,
      };
    })
    .filter((sp) => sp.months_remaining > 0);

  let passiveDividendsAndBiz = 0;
  next.investments = next.investments.map((inv) => {
    const cat = INVESTMENTS_CATALOG.find((c) => c.code === inv.asset_code);
    const minPct = cat ? cat.expected_monthly_min : 0.8;
    const maxPct = cat ? cat.expected_monthly_max : 1.2;
    const changePct = Number(
      (minPct + Math.random() * (maxPct - minPct)).toFixed(2)
    );
    const deltaVal = Math.round(inv.current_value * (changePct / 100));
    const newCurrent = Math.max(500, inv.current_value + deltaVal);
    const divPct = cat ? cat.dividend_yield_monthly : 0;
    const monthlyDiv =
      divPct > 0
        ? Math.round(inv.current_value * (divPct / 100))
        : inv.monthly_passive_income;
    passiveDividendsAndBiz += monthlyDiv;

    return {
      ...inv,
      current_value: newCurrent,
      accumulated_return: inv.accumulated_return + deltaVal + monthlyDiv,
      monthly_passive_income: monthlyDiv,
      last_month_change_pct: changePct,
    };
  });

  const rentIncome = next.assets.reduce(
    (acc, a) => acc + (a.is_rented ? a.monthly_rent_income : 0),
    0
  );
  const maintenanceCost = next.assets.reduce(
    (acc, a) => acc + a.monthly_maintenance,
    0
  );

  const netMonthlyCashflow =
    next.monthly_salary +
    sponsorMonthlyTotal +
    sponsorBonusEarned +
    rentIncome +
    passiveDividendsAndBiz -
    maintenanceCost;

  next.balance = Math.max(0, next.balance + netMonthlyCashflow);

  const totals = getSlotTotalNetWorth(next);
  const shortMonth = MONTH_NAMES[Math.max(0, next.current_month - 1)].slice(
    0,
    3
  );
  next.net_worth_history = [
    ...next.net_worth_history.slice(-17),
    {
      label: `${shortMonth}/${String(next.current_year).slice(-2)}`,
      year: next.current_year,
      month: next.current_month,
      balance: next.balance,
      investments: totals.investmentsTotal,
      assets: totals.assetsTotal,
      totalNetWorth: totals.totalNetWorth,
      overall: next.overall,
    },
  ];
}

function processEndOfSeason(
  next: CareerSlot,
  club: (typeof CLUBS)[number]
): TrophyNotification[] {
  const finishedYear = next.current_year;
  const finalPos =
    next.league_table.findIndex((r) => r.club_id === club.id) + 1 || 1;
  const trophiesWon: string[] = [];
  const notifications: TrophyNotification[] = [];

  if (finalPos === 1) {
    trophiesWon.push(club.league);
    next.career_totals.trophies += 1;
    const titlePrize = next.monthly_salary * 4;
    next.balance += titlePrize;
    next.skill_points = (next.skill_points || 0) + 5;
    if (!next.trophy_cabinet) next.trophy_cabinet = [];
    next.trophy_cabinet.unshift({
      id: `trophy-league-${finishedYear}-${Date.now()}`,
      title: club.league,
      competition_type: 'league',
      year: finishedYear,
      club_id: club.id,
      club_name: club.name,
      summary: `${finalPos}º lugar • ${next.season_stats.goals}G / ${next.season_stats.assists}A`,
    });
    try {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch {
      // ignore
    }
    next.event_feed.unshift({
      id: `feed-champion-${finishedYear}`,
      year: finishedYear,
      month: 12,
      category: 'titulo',
      title: `CAMPEÃO DA ${club.league.toUpperCase()} ${finishedYear}!`,
      description: `Título histórico pelo ${club.name}! +R$ ${titlePrize.toLocaleString('pt-BR')} e +5 Evolução!`,
      icon: 'icon-trophy',
      badgeText: 'CAMPEÃO',
      impactText: `+R$ ${titlePrize.toLocaleString('pt-BR')} • +5 Evolução`,
      isPositive: true,
    });
    notifications.push({
      id: `notif-league-${finishedYear}-${Date.now()}`,
      kind: 'league_title',
      year: finishedYear,
      title: club.league,
      subtitle: `Campeão nacional pelo ${club.name} em ${finishedYear}!`,
      clubId: club.id,
      clubName: club.name,
      statsLine: `${next.season_stats.matches} jogos • ${next.season_stats.goals} gols • ${next.season_stats.assists} assistências`,
      rewardsLine: `+R$ ${titlePrize.toLocaleString('pt-BR')} • +5 Pontos de Evolução`,
    });
  }

  // PRÊMIO BOLA DE OURO (MELHOR JOGADOR DA TEMPORADA) TODO FIM DE ANO!
  const worldCandidates = [
    { name: 'Vinícius Júnior', club: 'Real Madrid', baseScore: 91 },
    { name: 'Erling Haaland', club: 'Manchester City', baseScore: 91 },
    { name: 'Kylian Mbappé', club: 'Real Madrid', baseScore: 90 },
    { name: 'Lamine Yamal', club: 'Barcelona', baseScore: 89 },
    { name: 'Jude Bellingham', club: 'Real Madrid', baseScore: 89 },
    { name: 'Estêvão', club: 'Palmeiras / Chelsea', baseScore: 86 },
  ];

  const userAvg =
    next.season_stats.matches > 0
      ? next.season_stats.ratingSum / next.season_stats.matches
      : 6.5;
  const userBallonScore = Math.round(
    next.overall * 0.65 +
      next.season_stats.goals * 0.75 +
      next.season_stats.assists * 0.5 +
      (userAvg - 6.5) * 8 +
      (finalPos === 1 ? 6 : 0)
  );

  const ranked = [
    ...worldCandidates.map((c) => ({
      name: c.name,
      club: c.club,
      ovr: c.baseScore,
      score: c.baseScore + Math.floor(Math.random() * 6) - 2,
      isUser: false,
    })),
    {
      name: `${next.first_name} ${next.last_name.toUpperCase()}`,
      club: club.name,
      ovr: next.overall,
      score: userBallonScore,
      isUser: true,
    },
  ].sort((a, b) => b.score - a.score);

  const userRank = ranked.findIndex((r) => r.isUser) + 1;
  const winner = ranked[0];
  const userWonBallonDor = winner.isUser;

  if (userWonBallonDor) {
    next.career_totals.ballonDorCount =
      (next.career_totals.ballonDorCount || 0) + 1;
    next.career_totals.trophies += 1;
    next.balance += 250000;
    next.skill_points = (next.skill_points || 0) + 8;
    next.followers += 45000;
    trophiesWon.push('Bola de Ouro FIFA');
    if (!next.trophy_cabinet) next.trophy_cabinet = [];
    next.trophy_cabinet.unshift({
      id: `trophy-bd-${finishedYear}-${Date.now()}`,
      title: 'Bola de Ouro FIFA',
      competition_type: 'individual',
      year: finishedYear,
      club_id: club.id,
      club_name: club.name,
      summary: `${next.overall} OVR • ${next.season_stats.goals}G / ${next.season_stats.assists}A`,
    });
    notifications.unshift({
      id: `notif-bd-win-${finishedYear}-${Date.now()}`,
      kind: 'ballon_dor_win',
      year: finishedYear,
      title: 'Bola de Ouro FIFA',
      subtitle: `Você foi eleito o Melhor Jogador do Mundo em ${finishedYear}!`,
      clubId: club.id,
      clubName: club.name,
      statsLine: `${next.overall} OVR • ${next.season_stats.matches} jogos • ${next.season_stats.goals} gols • ${next.season_stats.assists} assistências`,
      rewardsLine: '+R$ 250.000 • +8 Pontos de Evolução • +45.000 Seguidores',
      podium: {
        first: `${winner.name} (${winner.club})`,
        second: `${ranked[1].name} (${ranked[1].club})`,
        third: `${ranked[2].name} (${ranked[2].club})`,
        userRank,
      },
    });
  } else {
    notifications.push({
      id: `notif-bd-res-${finishedYear}-${Date.now()}`,
      kind: 'ballon_dor_result',
      year: finishedYear,
      title: `Vencedor: ${winner.name}`,
      subtitle: `Fim da temporada ${finishedYear}! Confira o pódio oficial da Bola de Ouro.`,
      clubId: club.id,
      clubName: club.name,
      statsLine: `Sua temporada: ${next.overall} OVR • ${next.season_stats.matches} jogos • ${next.season_stats.goals}G / ${next.season_stats.assists}A`,
      podium: {
        first: `${winner.name} (${winner.club})`,
        second: `${ranked[1].name} (${ranked[1].club})`,
        third: `${ranked[2].name} (${ranked[2].club})`,
        userRank,
      },
    });
  }

  const ballonRecord: BallonDorRecord = {
    year: finishedYear,
    winner_name: winner.name,
    winner_club: winner.club,
    winner_overall: winner.ovr,
    runner_up_name: `${ranked[1].name} (${ranked[1].club})`,
    third_place_name: `${ranked[2].name} (${ranked[2].club})`,
    user_won: userWonBallonDor,
    user_rank: userRank,
  };

  next.ballon_dor_history = [
    ballonRecord,
    ...(next.ballon_dor_history || []),
  ];

  next.event_feed.unshift({
    id: `feed-ballondor-${finishedYear}`,
    year: finishedYear,
    month: 12,
    category: 'titulo',
    title: userWonBallonDor
      ? `VOCÊ VENCEU A BOLA DE OURO ${finishedYear}!`
      : `Bola de Ouro ${finishedYear}: ${winner.name} (${winner.club})`,
    description: userWonBallonDor
      ? `Eleito o Melhor Jogador do Mundo em ${finishedYear}! (+R$ 250.000 e +8 Evolução)`
      : `Você terminou em ${userRank}º lugar no ranking anual. 2º: ${ranked[1].name}.`,
    icon: 'icon-overall',
    badgeText: 'BOLA DE OURO',
    impactText: userWonBallonDor ? '+R$ 250.000 • +8 Evolução' : `${userRank}º no Mundo`,
    isPositive: true,
  });

  if (club.division === 2 && finalPos <= 4) {
    const div1Club = CLUBS.find(
      (c) => c.country === club.country && c.division === 1
    );
    if (div1Club) {
      club.division = 1;
      club.league = div1Club.league;
      next.monthly_salary = Math.round(next.monthly_salary * 1.35);
    }
  }

  next.history.unshift({
    id: `hist-${finishedYear}-${Date.now()}`,
    season_year: finishedYear,
    club_id: club.id,
    club_name: club.name,
    league_name: club.league,
    league_position: finalPos,
    matches: next.season_stats.matches,
    goals: next.season_stats.goals,
    assists: next.season_stats.assists,
    overall_end: next.overall,
    trophies: trophiesWon,
    ballon_dor_winner: winner.name,
  });

  next.assets = next.assets.map((asset) => ({
    ...asset,
    current_value: Math.max(
      5000,
      Math.round(asset.current_value * (1 + asset.annual_rate))
    ),
  }));

  const nextContComp = resolveClubContinentalCompetition(club, finalPos);
  next.continental_competition = nextContComp;
  next.continental_stage = 'Fase de Grupos';
  next.continental_eliminated = false;

  next.current_year += 1;
  next.current_month = 1;
  next.current_day = 4;
  next.age += 1;
  next.attributes.fisico = 96;
  next.injured_months = 0;
  next.injury_reason = undefined;
  next.suspended_matches = 0;
  next.suspension_reason = undefined;
  next.contract_years_left = Math.max(1, next.contract_years_left - 1);
  next.season_stats = {
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goals: 0,
    assists: 0,
    crosses: 0,
    yellowCards: 0,
    redCards: 0,
    cleanSheets: 0,
    ratingSum: 0,
    tackles: 0,
    saves: 0,
    keyPasses: 0,
    shotsOnTarget: 0,
  };
  next.league_table = buildInitialLeagueTable(club.country, club.league);
  next.calendar_fixtures = buildSeasonCalendarFixtures(
    club.id,
    club.country,
    club.league,
    nextContComp
  );

  return notifications;
}

export function upgradePlayerSkill(
  slot: CareerSlot,
  skillKey: keyof PlayerAttributes,
  cost: number
): CareerSlot {
  if ((slot.skill_points || 0) < cost) return slot;
  if ((slot.attributes[skillKey] || 60) >= 99) return slot;

  const next = structuredClone(slot) as CareerSlot;
  next.skill_points -= cost;
  next.attributes[skillKey] = Math.min(
    99,
    (next.attributes[skillKey] || 60) + 1
  );
  const oldOvr = next.overall;
  next.overall = calculateOverallFromAttributes(next.position, next.attributes);

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  if (next.overall > oldOvr) {
    next.event_feed.unshift({
      id: `feed-ovr-${Date.now()}`,
      year: next.current_year,
      month: next.current_month,
      day: next.current_day,
      category: 'campo',
      title: `OVERALL SUBIU PARA ${next.overall} OVR!`,
      description: `Suas skills aumentaram seu Overall e sua % de acerto nos jogos!`,
      icon: 'icon-overall',
      badgeText: 'EVOLUÇÃO',
      impactText: `OVR ${oldOvr} -> ${next.overall}`,
      isPositive: true,
    });
  }

  return next;
}

export function applyBatchSkillUpgrades(
  slot: CareerSlot,
  updatedAttributes: Partial<PlayerAttributes>,
  totalCost: number
): CareerSlot {
  if (totalCost <= 0 || (slot.skill_points || 0) < totalCost) return slot;

  const next = structuredClone(slot) as CareerSlot;
  next.skill_points = Math.max(0, (next.skill_points || 0) - totalCost);
  for (const [k, v] of Object.entries(updatedAttributes)) {
    const key = k as keyof PlayerAttributes;
    if (typeof v === 'number') {
      next.attributes[key] = Math.max(1, Math.min(99, Math.round(v)));
    }
  }

  const oldOvr = next.overall;
  next.overall = calculateOverallFromAttributes(next.position, next.attributes);

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  if (next.overall > oldOvr) {
    next.event_feed.unshift({
      id: `feed-ovr-${Date.now()}`,
      year: next.current_year,
      month: next.current_month,
      day: next.current_day,
      category: 'campo',
      title: `OVERALL SUBIU PARA ${next.overall} OVR!`,
      description: `Suas skills aumentaram seu Overall e sua % de acerto nos jogos!`,
      icon: 'icon-overall',
      badgeText: 'EVOLUÇÃO',
      impactText: `OVR ${oldOvr} -> ${next.overall}`,
      isPositive: true,
    });
  }

  return next;
}

export function claimClubShirtNumber(
  slot: CareerSlot,
  shirtNum: number,
  fameBonus: number
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  next.appearance_3d.shirtNumber = shirtNum;
  next.attributes.fama = Math.min(100, next.attributes.fama + fameBonus);
  next.attributes.felicidade = Math.min(100, next.attributes.felicidade + 6);
  next.followers += fameBonus * 1800;

  if (!next.unlocked_shirt_numbers) next.unlocked_shirt_numbers = [];
  if (!next.unlocked_shirt_numbers.includes(shirtNum)) {
    next.unlocked_shirt_numbers.push(shirtNum);
  }

  return next;
}


export function getCurrentRoundPostKey(slot: CareerSlot): string {
  const playedCount = (slot.calendar_fixtures || []).filter((f) => f.played).length;
  return `${slot.current_year}-${slot.current_month}-p${playedCount}`;
}

export function publishSocialMediaPost(
  slot: CareerSlot,
  type: 'training' | 'fans' | 'luxury' | 'derby'
): CareerSlot {
  const roundKey = getCurrentRoundPostKey(slot);
  if (slot.last_post_round_key === roundKey) {
    return slot;
  }

  const next = structuredClone(slot) as CareerSlot;
  next.last_post_round_key = roundKey;
  const club = CLUBS.find((c) => c.id === next.club_id) || CLUBS[0];
  if (!next.social_posts) next.social_posts = [];

  let caption = '';
  let tag = '';
  let followersGain = 900;

  if (type === 'training') {
    caption = `Treino intenso hoje no CT do ${club.name}. Evoluindo a cada dia!`;
    tag = 'Foco no CT (+3% Treinador, -5% Energia)';
    followersGain = Math.round(600 + next.attributes.fama * 35);
    next.attributes.relacao_tecnico = Math.min(
      100,
      next.attributes.relacao_tecnico + 3
    );
    next.attributes.fisico = Math.max(10, next.attributes.fisico - 5);
  } else if (type === 'fans') {
    caption = `Resenha com o elenco e gratidão à torcida do ${club.name}!`;
    tag = 'União do Grupo (+4% Elenco, +4% Torcida)';
    followersGain = Math.round(950 + next.attributes.fama * 45);
    next.attributes.relacao_elenco = Math.min(
      100,
      (next.attributes.relacao_elenco ?? 50) + 4
    );
    next.attributes.aprovacao_torcida = Math.min(
      100,
      next.attributes.aprovacao_torcida + 4
    );
  } else if (type === 'luxury') {
    const topAsset = next.assets[0]?.name || 'Visual Novo';
    caption = `Dia de folga curtindo meu ${topAsset}!`;
    tag = 'Ostentação (+4% Fama, -2% Treinador)';
    followersGain = Math.round(1800 + next.attributes.fama * 70);
    next.attributes.fama = Math.min(100, next.attributes.fama + 4);
    next.attributes.relacao_tecnico = Math.max(
      10,
      next.attributes.relacao_tecnico - 2
    );
  } else {
    caption = `Próxima rodada da ${club.league} é decisão pelo ${club.name}!`;
    tag = 'Clima de Jogo (+Seguidores, +3% Torcida)';
    followersGain = Math.round(1500 + next.attributes.fama * 60);
    next.attributes.aprovacao_torcida = Math.min(
      100,
      next.attributes.aprovacao_torcida + 3
    );
  }

  next.followers += followersGain;

  const newPost: SocialPost = {
    id: `post-${Date.now()}`,
    dateLabel: `Dia ${next.current_day || 10}/${next.current_month}/${next.current_year}`,
    caption,
    tag,
    likes: Math.round(next.followers * 0.25),
    commentsCount: 2,
    followersGained: followersGain,
    comments: buildPostMatchCommentsWithReplies(
      next,
      club.name,
      'Próximo Adversário',
      true,
      1,
      0,
      7.4
    ),
  };

  next.social_posts = [newPost, ...next.social_posts.slice(0, 12)];
  return next;
}


export function applyEventChoiceToSlot(
  slot: CareerSlot,
  event: GameEventTemplate,
  choice: EventChoice
): {
  updatedSlot: CareerSlot;
  outcomeText: string;
  wasSuccess: boolean;
  triggerPenalty: boolean;
} {
  const next = structuredClone(slot) as CareerSlot;

  let chance = choice.successChance ?? 100;
  if (choice.attributeCheck) {
    const attrVal = next.attributes[choice.attributeCheck] || 60;
    chance = Math.min(96, Math.max(20, chance + (attrVal - 64) * 0.6));
  }

  const wasSuccess = Math.random() * 100 <= chance || !choice.failOutcome;
  const outcome = wasSuccess ? choice.successOutcome : choice.failOutcome!;
  const rewardParts: string[] = [];

  if (outcome.balanceDelta) {
    next.balance = Math.max(0, next.balance + outcome.balanceDelta);
    rewardParts.push(
      `${outcome.balanceDelta > 0 ? '+' : ''}R$ ${outcome.balanceDelta.toLocaleString('pt-BR')}`
    );
  }
  if (outcome.salaryPctDelta) {
    next.monthly_salary = Math.round(
      next.monthly_salary * (1 + outcome.salaryPctDelta / 100)
    );
    rewardParts.push(`Salário +${outcome.salaryPctDelta}%`);
  }
  if (outcome.followersDelta) {
    next.followers = Math.max(200, next.followers + outcome.followersDelta);
    rewardParts.push(`+${outcome.followersDelta} Fãs`);
  }
  if (outcome.injuryMonths) {
    next.injured_months = Math.max(next.injured_months, outcome.injuryMonths);
    next.injury_reason = 'Lesão sofrida em evento da carreira';
    rewardParts.push(`LESÃO (${outcome.injuryMonths} mês)`);
  }
  if (outcome.redCard) {
    next.season_stats.redCards = (next.season_stats.redCards || 0) + 1;
    next.suspended_matches = Math.max(next.suspended_matches || 0, 1);
    next.suspension_reason = 'Suspenso por cartão vermelho';
    rewardParts.push('CARTÃO VERMELHO (Suspenso próx. jogo)');
  } else if (
    outcome.yellowCard ||
    outcome.text.toLowerCase().includes('cartão amarelo')
  ) {
    next.season_stats.yellowCards = (next.season_stats.yellowCards || 0) + 1;
    next.suspended_matches = Math.max(next.suspended_matches || 0, 1);
    next.suspension_reason = 'Suspenso por cartão amarelo';
    rewardParts.push('CARTÃO AMARELO (Suspenso próx. jogo)');
  }
  if (outcome.overallDelta && outcome.overallDelta > 0) {
    next.skill_points = (next.skill_points || 0) + outcome.overallDelta * 2;
    rewardParts.push(`+${outcome.overallDelta * 2} Evolução`);
  }

  if (outcome.attributesDelta) {
    for (const [k, delta] of Object.entries(outcome.attributesDelta)) {
      const key = k as keyof PlayerAttributes;
      if (typeof delta === 'number' && delta !== 0) {
        if (
          key === 'fama' ||
          key === 'felicidade' ||
          key === 'relacao_tecnico' ||
          key === 'relacao_elenco' ||
          key === 'aprovacao_torcida' ||
          key === 'fisico'
        ) {
          next.attributes[key] = Math.max(
            10,
            Math.min(100, (next.attributes[key] || 55) + delta)
          );
          rewardParts.push(
            `${key.replace('relacao_', '')} ${
              delta > 0 ? `+${delta}%` : `${delta}%`
            }`
          );
        } else if (delta > 0) {
          next.skill_points = (next.skill_points || 0) + 1;
          rewardParts.push('+1 Evolução');
        }
      }
    }
  }

  if (rewardParts.length === 0) {
    if (wasSuccess) {
      next.attributes.relacao_elenco = Math.min(
        100,
        (next.attributes.relacao_elenco ?? 50) + 3
      );
      rewardParts.push('+3% Moral Elenco');
    } else {
      next.attributes.relacao_tecnico = Math.max(
        10,
        next.attributes.relacao_tecnico - 3
      );
      rewardParts.push('-3% Moral Treinador');
    }
  }

  const squadState = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheckStarter(next, squadState.userIsStarter);

  return {
    updatedSlot: next,
    outcomeText: `${outcome.text} [${rewardParts.join(' • ')}]`,
    wasSuccess,
    triggerPenalty: Boolean(outcome.triggerPenalty),
  };
}

function squadCheckStarter(_slot: CareerSlot, isStarter: boolean) {
  return isStarter;
}

export function buyCatalogAsset(
  slot: CareerSlot,
  item: CatalogAssetItem
): CareerSlot {
  if (slot.balance < item.price) return slot;
  const next = structuredClone(slot) as CareerSlot;
  next.balance -= item.price;
  next.attributes.fama = Math.min(100, next.attributes.fama + item.fame_bonus);
  next.attributes.felicidade = Math.min(
    100,
    next.attributes.felicidade + item.happiness_bonus
  );
  next.followers += item.fame_bonus * 1200;

  const newAsset: OwnedAsset = {
    id: `asset-${Date.now()}-${Math.random()}`,
    category: item.category,
    item_id: item.id,
    name: item.name,
    tier: item.tier,
    purchase_value: item.price,
    current_value: item.price,
    monthly_maintenance: item.monthly_maintenance,
    annual_rate: item.annual_rate,
    is_rented: false,
    monthly_rent_income: item.monthly_rent_income,
    fame_bonus: item.fame_bonus,
    happiness_bonus: item.happiness_bonus,
    purchased_year: next.current_year,
  };

  next.assets.unshift(newAsset);
  return next;
}


export function toggleApartmentRent(
  slot: CareerSlot,
  assetId: string
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  next.assets = next.assets.map((a) =>
    a.id === assetId && a.category === 'apartamentos'
      ? { ...a, is_rented: !a.is_rented }
      : a
  );
  return next;
}


export function sellOwnedAsset(slot: CareerSlot, assetId: string): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  const target = next.assets.find((a) => a.id === assetId);
  if (!target) return slot;

  next.balance += target.current_value;
  next.assets = next.assets.filter((a) => a.id !== assetId);
  return next;
}


export function signSponsorContract(
  slot: CareerSlot,
  sponsor: SponsorCatalogItem
): CareerSlot {
  if (slot.sponsors.some((s) => s.sponsor_id === sponsor.id)) return slot;
  if (slot.sponsors.length >= 3) return slot;

  const next = structuredClone(slot) as CareerSlot;
  const active: ActiveSponsor = {
    id: `sp-${Date.now()}-${sponsor.id}`,
    sponsor_id: sponsor.id,
    sponsor_name: sponsor.name,
    category: sponsor.category,
    tier_label: sponsor.tier_label,
    logo_url: sponsor.logo_url,
    monthly_value: sponsor.monthly_value,
    goal_description: sponsor.goal_description,
    goal_type: sponsor.goal_type,
    goal_target: sponsor.goal_target,
    goal_bonus: sponsor.goal_bonus,
    months_remaining: sponsor.duration_months,
    goal_claimed: false,
  };

  next.sponsors.push(active);
  next.attributes.fama = Math.min(100, next.attributes.fama + 3);
  next.followers += 2500;

  return next;
}


export function tradeInvestmentPosition(
  slot: CareerSlot,
  code: string,
  action: 'apply' | 'redeem',
  amount: number
): CareerSlot {
  if (amount <= 0) return slot;
  const cat = INVESTMENTS_CATALOG.find((c) => c.code === code);
  if (!cat) return slot;

  const next = structuredClone(slot) as CareerSlot;
  const existingIdx = next.investments.findIndex((i) => i.asset_code === code);

  if (action === 'apply') {
    if (next.balance < amount) return slot;
    next.balance -= amount;
    const monthlyPassive =
      cat.dividend_yield_monthly > 0
        ? Math.round(amount * (cat.dividend_yield_monthly / 100))
        : 0;

    if (existingIdx >= 0) {
      const ex = next.investments[existingIdx];
      ex.invested_amount += amount;
      ex.current_value += amount;
      ex.monthly_passive_income += monthlyPassive;
    } else {
      const created: ActiveInvestment = {
        id: `inv-${Date.now()}-${code}`,
        type: cat.type,
        asset_code: cat.code,
        asset_name: cat.name,
        invested_amount: amount,
        current_value: amount,
        accumulated_return: 0,
        monthly_passive_income: monthlyPassive,
        last_month_change_pct: 0,
      };
      next.investments.push(created);
    }
  } else {
    if (existingIdx < 0) return slot;
    const ex = next.investments[existingIdx];
    const redeemValue = Math.min(ex.current_value, amount);
    next.balance += redeemValue;
    ex.current_value -= redeemValue;
    ex.invested_amount = Math.max(0, ex.invested_amount - redeemValue);
    if (ex.current_value <= 0) {
      next.investments.splice(existingIdx, 1);
    }
  }

  return next;
}


export const MAX_PENDING_TRANSFERS = 10;

/**
 * Guarda uma proposta de transferência na mesa do jogador (até 10 clubes).
 * Substitui proposta antiga do mesmo clube se já existir na mesa.
 */
export function saveTransferOfferToTable(
  slot: CareerSlot,
  offer: TransferOffer
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  const filtered = (next.pending_transfers || []).filter(
    (t) => t.club_id !== offer.club_id && t.id !== offer.id
  );
  next.pending_transfers = [offer, ...filtered].slice(0, MAX_PENDING_TRANSFERS);
  return next;
}

/**
 * Ao recusar uma proposta, existe uma probabilidade baixa (~20%) de o clube
 * insistir e aumentar salário e luvas (no máximo 1 contra-proposta por oferta).
 */
export function tryCounterOfferOnReject(offer: TransferOffer): {
  countered: boolean;
  upgradedOffer?: TransferOffer;
} {
  if (offer.counter_offered) {
    return { countered: false };
  }

  // Probabilidade baixa (20%) de o clube subir os valores na insistência
  if (Math.random() < 0.2) {
    const salaryMultiplier = 1.18 + Math.random() * 0.08; // +18% a +26%
    const bonusMultiplier = 1.22 + Math.random() * 0.1; // +22% a +32%
    const newSalary = Math.max(
      offer.monthly_salary + 1000,
      Math.round((offer.monthly_salary * salaryMultiplier) / 500) * 500
    );
    const newBonus = Math.max(
      offer.signing_bonus + 1500,
      Math.round((offer.signing_bonus * bonusMultiplier) / 250) * 250
    );

    return {
      countered: true,
      upgradedOffer: {
        ...offer,
        monthly_salary: newSalary,
        signing_bonus: newBonus,
        counter_offered: true,
      },
    };
  }

  return { countered: false };
}

/**
 * Recusa uma proposta que já está na mesa:
 * - 80% (ou se já houve contra-proposta): remove definitivamente da mesa.
 * - 20% (baixa chance): o clube insiste e aumenta a proposta na mesa!
 */
export function rejectTransferOfferOnTable(
  slot: CareerSlot,
  offerId: string
): {
  updatedSlot: CareerSlot;
  countered: boolean;
  upgradedOffer?: TransferOffer;
  clubName: string;
} {
  const target = (slot.pending_transfers || []).find((t) => t.id === offerId);
  if (!target) {
    return { updatedSlot: slot, countered: false, clubName: '' };
  }

  const next = structuredClone(slot) as CareerSlot;
  const check = tryCounterOfferOnReject(target);

  if (check.countered && check.upgradedOffer) {
    next.pending_transfers = (next.pending_transfers || []).map((t) =>
      t.id === offerId ? check.upgradedOffer! : t
    );
    next.event_feed.unshift({
      id: `feed-counter-${Date.now()}`,
      year: next.current_year,
      month: next.current_month,
      day: next.current_day,
      category: 'mercado',
      title: `${target.club_name} insistiu e AUMENTOU a proposta!`,
      description: `Após sua recusa, o clube subiu o salário para R$ ${check.upgradedOffer.monthly_salary.toLocaleString(
        'pt-BR'
      )}/mês e luvas para R$ ${check.upgradedOffer.signing_bonus.toLocaleString(
        'pt-BR'
      )}!`,
      icon: 'icon-contract',
      badgeText: 'CONTRA-PROPOSTA',
      impactText: `R$ ${check.upgradedOffer.monthly_salary.toLocaleString('pt-BR')}/mês`,
      isPositive: true,
    });
    return {
      updatedSlot: next,
      countered: true,
      upgradedOffer: check.upgradedOffer,
      clubName: target.club_name,
    };
  }

  next.pending_transfers = (next.pending_transfers || []).filter(
    (t) => t.id !== offerId
  );
  return {
    updatedSlot: next,
    countered: false,
    clubName: target.club_name,
  };
}

export function acceptTransferOffer(
  slot: CareerSlot,
  offer: TransferOffer,
  payReleaseClause = false
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  const targetClub = CLUBS.find((c) => c.id === offer.club_id) || CLUBS[0];
  const clause =
    next.release_clause ||
    next.monthly_salary * 6 * Math.max(1, next.contract_years_left);

  if (payReleaseClause) {
    if (next.balance < clause) return slot;
    next.balance -= clause;
  }

  next.club_id = targetClub.id;
  next.monthly_salary = offer.monthly_salary;
  next.balance += offer.signing_bonus;
  next.contract_years_left = offer.contract_years;
  next.release_clause = offer.monthly_salary * 12;
  next.pending_transfers = [];
  const newContComp = resolveClubContinentalCompetition(targetClub);
  next.continental_competition = newContComp;
  next.continental_stage = 'Fase de Grupos';
  next.continental_eliminated = false;

  next.league_table = buildInitialLeagueTable(
    targetClub.country,
    targetClub.league
  );
  next.calendar_fixtures = buildSeasonCalendarFixtures(
    targetClub.id,
    targetClub.country,
    targetClub.league,
    newContComp
  );

  if (!next.club_career_stats) next.club_career_stats = [];
  if (!next.club_career_stats.some((c) => c.club_id === targetClub.id)) {
    next.club_career_stats.push({
      club_id: targetClub.id,
      club_name: targetClub.name,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goals: 0,
      assists: 0,
      crosses: 0,
      ratingSum: 0,
    });
  }

  next.attributes.fama = Math.min(100, next.attributes.fama + 6);
  next.attributes.felicidade = Math.min(100, next.attributes.felicidade + 8);
  next.attributes.relacao_tecnico = 55;
  next.attributes.relacao_elenco = 52;
  next.followers += 12000;

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  return next;
}


/**
 * Simula a partida sem o jogador entrar em campo:
 * - Lesionado (obrigatório ficar no DM e se recuperar)
 * - Suspenso por cartão amarelo/vermelho (obrigatório cumprir suspensão)
 * - Poupado por opção (cansado ou normal, recupera +35% de forma física e evita lesão)
 */
export function skipMatchToRestAndAvoidInjury(
  slot: CareerSlot,
  fixture: CalendarFixture,
  reasonOverride?: 'rest' | 'injured' | 'suspended'
): {
  updatedSlot: CareerSlot;
  scoreText: string;
  reason: 'rest' | 'injured' | 'suspended';
  stillInjured: boolean;
  stillSuspended: boolean;
  trophyNotifications: TrophyNotification[];
} {
  const next = structuredClone(slot) as CareerSlot;
  const club = CLUBS.find((c) => c.id === next.club_id) || CLUBS[0];
  const oppClub =
    CLUBS.find((c) => c.id === fixture.opponent_id) || CLUBS[1];
  const leagueClubs = getLeagueClubs(club.country, club.league);

  const reason: 'rest' | 'injured' | 'suspended' =
    reasonOverride ||
    (next.injured_months > 0
      ? 'injured'
      : (next.suspended_matches || 0) > 0
      ? 'suspended'
      : 'rest');

  const statusTag =
    reason === 'injured'
      ? 'Lesionado (DM)'
      : reason === 'suspended'
      ? 'Suspenso'
      : 'Poupado';

  if (!next.calendar_fixtures || next.calendar_fixtures.length === 0) {
    next.calendar_fixtures = buildSeasonCalendarFixtures(
      club.id,
      club.country,
      club.league
    );
  }
  if (!next.league_table || next.league_table.length === 0) {
    next.league_table = buildInitialLeagueTable(club.country, club.league);
  }

  const myClubGoals = Math.max(
    0,
    Math.min(4, Math.round((club.strength - 68) / 8 + Math.random() * 2))
  );
  const oppClubGoals = Math.max(
    0,
    Math.min(4, Math.round((oppClub.strength - 68) / 8 + Math.random() * 1.9))
  );
  const scoreText = `${club.short_name} ${myClubGoals} x ${oppClubGoals} ${oppClub.short_name}`;

  const myPlayers = getRealPlayersForClub(club.id);
  const oppPlayers = getRealPlayersForClub(oppClub.id);
  const myAttackers = myPlayers.filter(
    (p) => p.position === 'Atacante' || p.position === 'Meio-Campista'
  );
  const oppAttackers = oppPlayers.filter(
    (p) => p.position === 'Atacante' || p.position === 'Meio-Campista'
  );
  const myPool = myAttackers.length > 0 ? myAttackers : myPlayers;
  const oppPool = oppAttackers.length > 0 ? oppAttackers : oppPlayers;

  const myScorers = Array.from({ length: myClubGoals }, (_, i) => {
    const p = myPool[Math.floor(Math.random() * Math.max(1, myPool.length))];
    const min = Math.min(89, 14 + i * 21 + Math.floor(Math.random() * 12));
    return `${p?.name || 'Camisa 9'} (${min}’)`;
  });
  const oppScorers = Array.from({ length: oppClubGoals }, (_, i) => {
    const p = oppPool[Math.floor(Math.random() * Math.max(1, oppPool.length))];
    const min = Math.min(89, 19 + i * 22 + Math.floor(Math.random() * 11));
    return `${p?.name || 'Camisa 10'} (${min}’)`;
  });

  next.calendar_fixtures = next.calendar_fixtures.map((f) =>
    f.id === fixture.id
      ? {
          ...f,
          played: true,
          result_text: `${scoreText} (${statusTag})`,
          user_goals: 0,
          user_assists: 0,
          won: myClubGoals > oppClubGoals,
        }
      : f
  );

  // Salva o placar completo no histórico mesmo estando fora da partida
  const scoreboardEntry: DetailedMatchScoreboard = {
    id: `sb-${reason}-${Date.now()}`,
    round: fixture.round,
    dateLabel: `Dia ${fixture.day}/${fixture.month}/${next.current_year}`,
    competition: `${fixture.competition || club.league} (${statusTag})`,
    home_club_id: fixture.is_home ? club.id : oppClub.id,
    home_club_name: fixture.is_home ? club.name : oppClub.name,
    away_club_id: fixture.is_home ? oppClub.id : club.id,
    away_club_name: fixture.is_home ? oppClub.name : club.name,
    home_goals: fixture.is_home ? myClubGoals : oppClubGoals,
    away_goals: fixture.is_home ? oppClubGoals : myClubGoals,
    home_scorers: fixture.is_home ? myScorers : oppScorers,
    away_scorers: fixture.is_home ? oppScorers : myScorers,
    user_goals: 0,
    user_assists: 0,
    user_rating: 0,
  };
  next.match_history_log = [
    scoreboardEntry,
    ...(next.match_history_log || []).slice(0, 29),
  ];

  const hiredStaff = STAFF_CATALOG.filter((s) =>
    (next.hired_staff_ids || []).includes(s.id)
  );
  const physioExtra = hiredStaff.reduce(
    (acc, s) => acc + (s.energyRecoveryBonus || 0),
    0
  );

  const wasTired = next.attributes.fisico < 55;
  const baseRecovery = reason === 'suspended' ? 25 : 35;
  next.attributes.fisico = Math.min(
    100,
    next.attributes.fisico + baseRecovery + physioExtra
  );

  if (next.injured_months > 0) {
    next.injured_months = Math.max(0, next.injured_months - 1);
    if (next.injured_months === 0) {
      next.injury_reason = undefined;
    }
  }
  if ((next.suspended_matches || 0) > 0) {
    next.suspended_matches = Math.max(0, (next.suspended_matches || 0) - 1);
    if (next.suspended_matches === 0) {
      next.suspension_reason = undefined;
    }
  }

  // Só reduz levemente confiança do técnico se o jogador optou por não jogar estando saudável/normal
  if (reason === 'rest' && !wasTired) {
    next.attributes.relacao_tecnico = Math.max(
      10,
      next.attributes.relacao_tecnico - 2
    );
  }

  const myRow = next.league_table.find((r) => r.club_id === club.id);
  const oppRow = next.league_table.find((r) => r.club_id === oppClub.id);
  if (myRow && oppRow) {
    myRow.played += 1;
    oppRow.played += 1;
    myRow.goalsFor += myClubGoals;
    myRow.goalsAgainst += oppClubGoals;
    oppRow.goalsFor += oppClubGoals;
    oppRow.goalsAgainst += myClubGoals;
    if (myClubGoals > oppClubGoals) {
      myRow.won += 1;
      myRow.points += 3;
      oppRow.lost += 1;
    } else if (myClubGoals < oppClubGoals) {
      oppRow.won += 1;
      oppRow.points += 3;
      myRow.lost += 1;
    } else {
      myRow.drawn += 1;
      oppRow.drawn += 1;
      myRow.points += 1;
      oppRow.points += 1;
    }
  }

  const others = leagueClubs.filter(
    (c) => c.id !== club.id && c.id !== oppClub.id
  );
  const shuffled = [...others].sort(() => Math.random() - 0.5);
  for (let i = 0; i < shuffled.length - 1; i += 2) {
    const h = shuffled[i];
    const a = shuffled[i + 1];
    const hRow = next.league_table.find((r) => r.club_id === h.id);
    const aRow = next.league_table.find((r) => r.club_id === a.id);
    if (!hRow || !aRow) continue;
    const hg = Math.max(0, Math.round((h.strength - 68) / 8 + Math.random() * 2));
    const ag = Math.max(0, Math.round((a.strength - 68) / 8 + Math.random() * 1.8));
    hRow.played += 1;
    aRow.played += 1;
    hRow.goalsFor += hg;
    hRow.goalsAgainst += ag;
    aRow.goalsFor += ag;
    aRow.goalsAgainst += hg;
    if (hg > ag) {
      hRow.won += 1;
      hRow.points += 3;
      aRow.lost += 1;
    } else if (hg < ag) {
      aRow.won += 1;
      aRow.points += 3;
      hRow.lost += 1;
    } else {
      hRow.drawn += 1;
      aRow.drawn += 1;
      hRow.points += 1;
      aRow.points += 1;
    }
  }

  next.league_table.sort(
    (a, b) =>
      b.points - a.points ||
      b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst) ||
      b.goalsFor - a.goalsFor
  );

  const feedTitle =
    reason === 'injured'
      ? `Dia ${fixture.day}/${fixture.month}: Fora por Lesão (${scoreText})`
      : reason === 'suspended'
      ? `Dia ${fixture.day}/${fixture.month}: Suspenso (${scoreText})`
      : `Dia ${fixture.day}/${fixture.month}: Poupado (${scoreText})`;

  const feedDescription =
    reason === 'injured'
      ? next.injured_months > 0
        ? `Você ficou no Departamento Médico tratando a lesão. Ainda falta ${next.injured_months} rodada(s) para voltar.`
        : `Você ficou no Departamento Médico e recebeu alta! Liberado para a próxima partida com ${next.attributes.fisico}% de forma física.`
      : reason === 'suspended'
      ? `Você cumpriu suspensão por cartão e assistiu da arquibancada. Liberado para voltar na próxima rodada!`
      : `Você optou por não jogar para descansar e preservar o físico. Forma física subiu para ${next.attributes.fisico}%!`;

  next.event_feed.unshift({
    id: `feed-${reason}-${Date.now()}`,
    year: next.current_year,
    month: fixture.month,
    day: fixture.day,
    category: 'vestiario',
    title: feedTitle,
    description: feedDescription,
    icon:
      reason === 'injured'
        ? 'icon-injury'
        : reason === 'suspended'
        ? 'icon-yellow-card'
        : 'icon-health',
    badgeText: `RODADA ${fixture.round}`,
    impactText:
      reason === 'injured' && next.injured_months === 0
        ? `Alta médica • +${baseRecovery + physioExtra}% Forma`
        : reason === 'suspended'
        ? `Suspensão cumprida • +${baseRecovery + physioExtra}% Forma`
        : `+${baseRecovery + physioExtra}% Forma`,
    isPositive: reason === 'rest' || next.injured_months === 0,
  });

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  const nextFixture = getNextCalendarFixture(next);
  const trophyNotifications: TrophyNotification[] = [];
  if (nextFixture) {
    const monthChanged = nextFixture.month !== next.current_month;
    next.current_month = nextFixture.month;
    next.current_day = Math.max(1, nextFixture.day - 4);
    if (monthChanged) {
      processMonthlyEconomy(next);
    }
  } else {
    processMonthlyEconomy(next);
    const seasonNotifs = processEndOfSeason(next, club);
    trophyNotifications.push(...seasonNotifs);
  }

  return {
    updatedSlot: next,
    scoreText,
    reason,
    stillInjured: next.injured_months > 0,
    stillSuspended: (next.suspended_matches || 0) > 0,
    trophyNotifications,
  };
}

/**
 * Avança +1 dia na roleta do calendário antes do jogo e recupera Energia real por dia!
 */
export function advanceSingleRouletteDay(
  slot: CareerSlot,
  targetDay: number
): { updatedSlot: CareerSlot; newDay: number; newEnergy: number } {
  const next = structuredClone(slot) as CareerSlot;
  const hiredStaff = STAFF_CATALOG.filter((s) =>
    (next.hired_staff_ids || []).includes(s.id)
  );
  const physioTick = Math.round(
    hiredStaff.reduce((acc, s) => acc + (s.energyRecoveryBonus || 0), 0) * 0.25
  );
  const energyGain = 3 + physioTick;
  next.attributes.fisico = Math.min(100, next.attributes.fisico + energyGain);

  const cur = next.current_day || 1;
  next.current_day = cur < targetDay ? cur + 1 : targetDay;

  return {
    updatedSlot: next,
    newDay: next.current_day,
    newEnergy: next.attributes.fisico,
  };
}

/**
 * Aplica resultados da Entrevista Coletiva com a Imprensa (Jogos Importantes)
 */
export function applyPressInterviewToSlot(
  slot: CareerSlot,
  result: {
    coachDelta: number;
    squadDelta: number;
    fansDelta: number;
    fameDelta: number;
    followersDelta: number;
    headline: string;
    quote: string;
  }
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  next.attributes.relacao_tecnico = Math.max(
    10,
    Math.min(100, next.attributes.relacao_tecnico + result.coachDelta)
  );
  next.attributes.relacao_elenco = Math.max(
    10,
    Math.min(100, (next.attributes.relacao_elenco ?? 50) + result.squadDelta)
  );
  next.attributes.aprovacao_torcida = Math.max(
    10,
    Math.min(100, next.attributes.aprovacao_torcida + result.fansDelta)
  );
  next.attributes.fama = Math.max(
    1,
    Math.min(100, next.attributes.fama + result.fameDelta)
  );
  next.followers = Math.max(200, next.followers + result.followersDelta);

  next.event_feed.unshift({
    id: `feed-press-${Date.now()}`,
    year: next.current_year,
    month: next.current_month,
    day: next.current_day,
    category: 'midia',
    title: result.headline,
    description: `“${result.quote}”`,
    icon: 'icon-microphone',
    badgeText: 'ENTREVISTA',
    impactText: `+${result.followersDelta.toLocaleString('pt-BR')} Seguidores`,
    isPositive: result.coachDelta >= 0 && result.fansDelta >= 0,
  });

  return next;
}

/**
 * Avança +1 Dia de Recuperação no Calendário antes do Dia do Jogo (+14% Energia + Bônus Fisio)
 */
export function advanceRecoveryCalendarDay(slot: CareerSlot): {
  updatedSlot: CareerSlot;
  recoveredPct: number;
  currentDay: number;
  matchDay: number;
} {
  const next = structuredClone(slot) as CareerSlot;
  const club = CLUBS.find((c) => c.id === next.club_id) || CLUBS[0];
  const fixtures =
    next.calendar_fixtures && next.calendar_fixtures.length > 0
      ? next.calendar_fixtures
      : buildSeasonCalendarFixtures(club.id, club.country, club.league);

  const nextFix =
    fixtures.find((f) => !f.played) || fixtures[0];
  const matchDay = nextFix ? nextFix.day : 8;
  const currDay = next.current_day || Math.max(1, matchDay - 4);

  const hiredStaff = STAFF_CATALOG.filter((s) =>
    (next.hired_staff_ids || []).includes(s.id)
  );
  const physioBonus = Math.round(
    hiredStaff.reduce((acc, s) => acc + (s.energyRecoveryBonus || 0), 0) * 0.5
  );
  const recoveredPct = 15 + physioBonus;

  next.attributes.fisico = Math.min(100, next.attributes.fisico + recoveredPct);
  if (next.attributes.fisico >= 80 && next.injured_months > 0) {
    next.injured_months = 0;
    next.injury_reason = undefined;
  }

  next.current_day = currDay < matchDay ? currDay + 1 : matchDay;

  return {
    updatedSlot: next,
    recoveredPct,
    currentDay: next.current_day,
    matchDay,
  };
}

/**
 * Realiza um treino diário no calendário (-8% de forma física),
 * ganha +1 Ponto de Evolução, +2% Confiança do Treinador e +1% Relação com o Elenco,
 * e avança 1 dia no calendário se ainda não estiver no dia do jogo.
 */
export function trainPlayerCalendarDay(
  slot: CareerSlot,
  matchDay: number
): {
  updatedSlot: CareerSlot;
  feedbackText: string;
  isPositive: boolean;
} {
  if (slot.injured_months > 0) {
    return {
      updatedSlot: slot,
      feedbackText:
        'Você está no Departamento Médico e não pode treinar hoje. Avance dias ou poupe para se recuperar!',
      isPositive: false,
    };
  }

  if (slot.attributes.fisico < 15) {
    return {
      updatedSlot: slot,
      feedbackText:
        'Forma física muito baixa (<15%) para treinar! Avance dias descansando ou poupe na próxima partida.',
      isPositive: false,
    };
  }

  const next = structuredClone(slot) as CareerSlot;
  const hiredStaff = STAFF_CATALOG.filter((s) =>
    (next.hired_staff_ids || []).includes(s.id)
  );
  const staffTrainingSpBonus = hiredStaff.reduce(
    (acc, s) => acc + (s.extraSpOnWin ? 1 : 0),
    0
  );
  const earnedSp = 2 + staffTrainingSpBonus;

  next.attributes.fisico = Math.max(5, next.attributes.fisico - 8);
  next.skill_points = (next.skill_points || 0) + earnedSp;
  next.attributes.relacao_tecnico = Math.min(
    100,
    next.attributes.relacao_tecnico + 2
  );
  next.attributes.relacao_elenco = Math.min(
    100,
    (next.attributes.relacao_elenco ?? 50) + 1
  );

  const currDay = next.current_day || Math.max(1, matchDay - 4);
  if (currDay < matchDay) {
    next.current_day = currDay + 1;
  }

  const squadCheck = computeSquadWithDynamicStarter(next);
  next.is_starter = squadCheck.userIsStarter;

  return {
    updatedSlot: next,
    feedbackText: `Treino no CT concluído! +${earnedSp} Pontos de Evolução • +2% Treinador • +1% Elenco (-8% forma física, atual: ${next.attributes.fisico}%).`,
    isPositive: true,
  };
}

/**
 * Calcula a Chance de Convocação para a Seleção Nacional (%) e retorna dados da Seleção escolhida
 */
export function getNationalTeamCallUpInfo(slot: CareerSlot) {
  let code: CountryCode = slot.national_team_code || slot.nationality || 'br';
  const brSurnames = [
    'silva',
    'santos',
    'costa',
    'oliveira',
    'souza',
    'pereira',
    'rodrigues',
    'almeida',
    'ribeiro',
    'teixeira',
    'moura',
    'cunha',
  ];
  if (
    code === 'ar' &&
    slot.club_id.startsWith('br-') &&
    brSurnames.includes((slot.last_name || '').toLowerCase())
  ) {
    code = 'br';
  }
  const country =
    COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
  const avgRating =
    slot.season_stats.matches > 0
      ? slot.season_stats.ratingSum / slot.season_stats.matches
      : 6.4;

  const callUpChancePct = Math.min(
    99,
    Math.max(
      12,
      Math.round(
        (slot.overall - 54) * 3.1 +
          (avgRating - 6.0) * 14 +
          (slot.is_starter ? 14 : 0) +
          slot.season_stats.goals * 1.5
      )
    )
  );

  const isCalledUp =
    callUpChancePct >= 65 || slot.overall >= 72 || slot.called_to_national_team;

  return {
    code,
    countryName: country.name,
    flagUrl: country.flagUrl,
    callUpChancePct,
    isCalledUp,
    continentalTournament: ['br', 'ar', 'co', 'cl', 'uy', 'mx', 'us'].includes(
      code
    )
      ? 'Copa América & Copa do Mundo'
      : 'Eurocopa & Copa do Mundo',
  };
}

export function changePlayerNationalTeam(
  slot: CareerSlot,
  countryCode: CountryCode
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  next.national_team_code = countryCode;
  next.nationality = countryCode;
  return next;
}

export function hireStaffMember(
  slot: CareerSlot,
  member: StaffCatalogMember
): CareerSlot {
  if (slot.balance < member.hireCost) return slot;
  const next = structuredClone(slot) as CareerSlot;
  if (!next.hired_staff_ids) next.hired_staff_ids = [];
  if (next.hired_staff_ids.includes(member.id)) return slot;

  const sameRoleIds = STAFF_CATALOG.filter((s) => s.role === member.role).map(
    (s) => s.id
  );
  next.hired_staff_ids = next.hired_staff_ids.filter(
    (id) => !sameRoleIds.includes(id)
  );
  next.hired_staff_ids.push(member.id);
  next.balance -= member.hireCost;

  if (member.offerFrequencyAndSalaryBoostPct) {
    next.attributes.fama = Math.min(100, next.attributes.fama + 3);
  }
  if (member.energyRecoveryBonus) {
    next.attributes.fisico = Math.min(
      100,
      next.attributes.fisico + member.energyRecoveryBonus
    );
  }

  next.event_feed.unshift({
    id: `feed-staff-${Date.now()}`,
    year: next.current_year,
    month: next.current_month,
    day: next.current_day,
    category: 'financas',
    title: `Contratou ${member.roleTitle}: ${member.name}`,
    description: member.bonusSummary,
    icon: member.icon,
    badgeText: 'EQUIPE PESSOAL',
    impactText: `-R$ ${member.hireCost.toLocaleString('pt-BR')}`,
    isPositive: true,
  });

  return next;
}

export function fireStaffMember(
  slot: CareerSlot,
  staffId: string
): CareerSlot {
  const next = structuredClone(slot) as CareerSlot;
  next.hired_staff_ids = (next.hired_staff_ids || []).filter(
    (id) => id !== staffId
  );
  return next;
}
