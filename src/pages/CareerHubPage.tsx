import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PlayerAvatar3D } from '../components/avatar/PlayerAvatar3D';
import { LiveMatchModal } from '../components/modals/LiveMatchModal';
import {
  PressInterviewContext,
  PressInterviewModal,
} from '../components/modals/PressInterviewModal';
import { RandomEventModal } from '../components/modals/RandomEventModal';
import { SurpriseOfferModal } from '../components/modals/SurpriseOfferModal';
import { TrophyNotificationModal } from '../components/modals/TrophyNotificationModal';
import { PenaltyMinigameModal } from '../components/penalty/PenaltyMinigameModal';
import { SquadView } from '../components/squad/SquadView';
import { MatchCalendarHub } from '../components/calendar/MatchCalendarHub';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { PillProgressBar } from '../components/ui/PillProgressBar';
import { CLUBS, COUNTRIES, getClubCoachProfile } from '../data/items/clubsData';
import { SponsorCatalogItem } from '../data/items/sponsorsCatalog';
import { StaffCatalogMember } from '../data/items/staffCatalog';
import {
  acceptTransferOffer,
  advanceSingleRouletteDay,
  applyBatchSkillUpgrades,
  applyEventChoiceToSlot,
  applyPressInterviewToSlot,
  buildSeasonCalendarFixtures,
  buyCatalogAsset,
  changePlayerNationalTeam,
  claimClubShirtNumber,
  executeSeasonSpecialAction,
  fireStaffMember,
  getNationalTeamCallUpInfo,
  getNextCalendarFixture,
  getPositionPerformanceAverages,
  hireStaffMember,
  likeOrRepostSocialComment,
  MAX_PENDING_TRANSFERS,
  MONTH_NAMES,
  processCompletedLiveMatch,
  publishSocialMediaPost,
  rejectTransferOfferOnTable,
  replyToFollowerComment,
  saveTransferOfferToTable,
  sellOwnedAsset,
  signSponsorContract,
  skipMatchToRestAndAvoidInjury,
  toggleApartmentRent,
  tradeInvestmentPosition,
  trainPlayerCalendarDay,
  tryCounterOfferOnReject,
  upgradePlayerSkill,
} from '../hooks/useCareerEngine';
import { drawRandomEventsForTurn } from '../services/eventEngine';
import { fetchLiveClubSquadFromApi } from '../services/footballApiService';
import { useSound } from '../hooks/useSound';
import {
  CalendarFixture,
  CareerSlot,
  CatalogAssetItem,
  CountryCode,
  EventChoice,
  FanReplyOption,
  GameEventTemplate,
  IconName,
  PlayerAttributes,
  TransferOffer,
  TrophyNotification,
} from '../types/game';
import { AssetsStoreTab } from './AssetsStoreTab';
import { ContractsAndSponsorsTab } from './ContractsAndSponsorsTab';
import { InvestmentsTab } from './InvestmentsTab';
import { LeagueAndHistoryTab } from './LeagueAndHistoryTab';
import { SkillsAndShirtTab } from './SkillsAndShirtTab';
import { SocialNetworkTab } from './SocialNetworkTab';
import { StaffTab } from './StaffTab';
import { TrophiesTab } from './TrophiesTab';

interface CareerHubPageProps {
  slot: CareerSlot;
  onUpdateSlot: (updated: CareerSlot) => void;
  onExitToSlots: () => void;
}

type HubTabId =
  | 'home'
  | 'skills'
  | 'staff'
  | 'social'
  | 'squad'
  | 'league'
  | 'trophies'
  | 'contracts'
  | 'investments'
  | 'store';

const TABS: Array<{ id: HubTabId; label: string; icon: IconName }> = [
  { id: 'home', label: 'Carreira & Calendário', icon: 'icon-home' },
  { id: 'skills', label: 'Skills & Camisa', icon: 'icon-overall' },
  { id: 'staff', label: 'Minha Equipe (Staff)', icon: 'icon-coach' },
  { id: 'social', label: 'Rede Social (InstaFut)', icon: 'icon-fame' },
  { id: 'squad', label: 'Elenco Real', icon: 'icon-squad' },
  { id: 'league', label: 'Ligas & Copas', icon: 'icon-trophy' },
  { id: 'trophies', label: 'Títulos & Sala de Troféus', icon: 'icon-medal' },
  { id: 'contracts', label: 'Contratos & Patrocínios', icon: 'icon-contract' },
  { id: 'investments', label: 'Investimentos', icon: 'icon-stocks' },
  { id: 'store', label: 'Loja de Patrimônio', icon: 'icon-car' },
];

export const CareerHubPage: React.FC<CareerHubPageProps> = ({
  slot,
  onUpdateSlot,
  onExitToSlots,
}) => {
  const [activeTab, setActiveTab] = useState<HubTabId>('home');
  const [eventQueue, setEventQueue] = useState<GameEventTemplate[]>([]);
  const [eventQueueIndex, setEventQueueIndex] = useState(0);
  const [isPenaltyOpen, setIsPenaltyOpen] = useState(false);
  const [penaltyTitle, setPenaltyTitle] = useState('');
  const [activeLiveFixture, setActiveLiveFixture] =
    useState<CalendarFixture | null>(null);
  const [surpriseSponsor, setSurpriseSponsor] =
    useState<SponsorCatalogItem | null>(null);
  const [surpriseTransfer, setSurpriseTransfer] =
    useState<TransferOffer | null>(null);
  const [trophyNotifQueue, setTrophyNotifQueue] = useState<
    TrophyNotification[]
  >([]);
  const [trophyNotifIndex, setTrophyNotifIndex] = useState(0);
  const [actionBanner, setActionBanner] = useState<{
    text: string;
    isPositive: boolean;
  } | null>(null);
  const [rollingDay, setRollingDay] = useState<number | null>(null);
  const [rollingEnergy, setRollingEnergy] = useState<number | null>(null);
  const [rouletteEventDay, setRouletteEventDay] = useState<number | null>(null);
  const [isRollingDays, setIsRollingDays] = useState(false);
  const [pressContext, setPressContext] =
    useState<PressInterviewContext | null>(null);
  const pendingMatchFixtureRef = useRef<CalendarFixture | null>(null);
  const pendingStopDayRef = useRef<number | null>(null);
  const rollingSlotRef = useRef<CareerSlot>(slot);
  const rouletteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { soundEnabled, toggleSound, playSound } = useSound();
  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const coachProfile = getClubCoachProfile(club);
  const nationalTeamInfo = getNationalTeamCallUpInfo(slot);

  const fixtures =
    slot.calendar_fixtures && slot.calendar_fixtures.length > 0
      ? slot.calendar_fixtures
      : buildSeasonCalendarFixtures(club.id, club.country, club.league);

  const nextFixture =
    getNextCalendarFixture({ ...slot, calendar_fixtures: fixtures }) ||
    fixtures[0];
  const nextOppClub =
    CLUBS.find((c) => c.id === nextFixture?.opponent_id) || CLUBS[1];

  // Pré-carrega os elencos oficiais ao vivo da API ESPN para seu clube e o próximo adversário
  useEffect(() => {
    fetchLiveClubSquadFromApi(club.id).catch(() => {});
    if (nextOppClub?.id && nextOppClub.id !== club.id) {
      fetchLiveClubSquadFromApi(nextOppClub.id).catch(() => {});
    }
  }, [club.id, nextOppClub?.id]);

  const upcomingCalendarGames = fixtures
    .filter((f) => !f.played)
    .slice(0, 6);

  const currentQueuedEvent = eventQueue[eventQueueIndex] || null;
  const clubRank =
    slot.league_table.findIndex((r) => r.club_id === club.id) + 1 || 1;
  const availableSP = slot.skill_points || 0;
  const isTransferWindowOpen =
    slot.current_month === 1 || slot.current_month === 12;
  const releaseClause =
    slot.release_clause ||
    slot.monthly_salary * 6 * Math.max(1, slot.contract_years_left);

  const posMetrics = getPositionPerformanceAverages(slot);
  const isTired = slot.attributes.fisico < 50;
  const isInjured = slot.injured_months > 0;
  const isSuspended = (slot.suspended_matches || 0) > 0;
  const seasonActionAlreadyUsed =
    slot.season_action_used_year === slot.current_year;

  const clubCareerStats =
    slot.club_career_stats && slot.club_career_stats.length > 0
      ? slot.club_career_stats
      : [
          {
            club_id: club.id,
            club_name: club.name,
            matches: slot.season_stats.matches,
            wins: slot.season_stats.wins || 0,
            draws: slot.season_stats.draws || 0,
            losses: slot.season_stats.losses || 0,
            goals: slot.season_stats.goals,
            assists: slot.season_stats.assists,
            crosses: slot.season_stats.crosses || 0,
            ratingSum: slot.season_stats.ratingSum,
          },
        ];

  const matchLogs = slot.match_history_log || [];

  const matchDayNum = nextFixture?.day || 8;
  const baseCurrentDay =
    slot.current_day && slot.current_day <= matchDayNum
      ? slot.current_day
      : Math.max(1, matchDayNum - 4);
  const displayCurrentDay = rollingDay !== null ? rollingDay : baseCurrentDay;
  const displayEnergy =
    rollingEnergy !== null ? rollingEnergy : slot.attributes.fisico;

  const currentMonthFixtures = fixtures.filter(
    (f) => f.month === (nextFixture?.month || slot.current_month)
  );

  const simulateBlockedOrRestedMatch = (
    baseSlot: CareerSlot,
    targetFixture: CalendarFixture,
    reasonOverride?: 'rest' | 'injured' | 'suspended'
  ) => {
    const res = skipMatchToRestAndAvoidInjury(
      { ...baseSlot, calendar_fixtures: fixtures },
      targetFixture,
      reasonOverride
    );
    onUpdateSlot(res.updatedSlot);
    if (res.trophyNotifications && res.trophyNotifications.length > 0) {
      playSound('goal');
      setTrophyNotifQueue(res.trophyNotifications);
      setTrophyNotifIndex(0);
    }
    if (res.reason === 'injured') {
      setActionBanner({
        text: `DEPARTAMENTO MÉDICO na Rodada ${targetFixture.round}! Você não jogou devido à lesão. Placar: ${res.scoreText} • ${
          res.stillInjured
            ? 'Você segue em recuperação no DM.'
            : 'Alta médica! Você está liberado para a próxima partida.'
        } (Forma física: ${res.updatedSlot.attributes.fisico}%)`,
        isPositive: !res.stillInjured,
      });
    } else if (res.reason === 'suspended') {
      setActionBanner({
        text: `SUSPENSÃO CUMPRIDA na Rodada ${targetFixture.round}! Você não jogou por cartão e acompanhou da arquibancada. Placar: ${res.scoreText} • Liberado para voltar no próximo jogo! (Forma física: ${res.updatedSlot.attributes.fisico}%)`,
        isPositive: true,
      });
    } else {
      setActionBanner({
        text: `VOCÊ OPTOU POR NÃO JOGAR (Poupado) na Rodada ${targetFixture.round}! Placar: ${res.scoreText} • Sua forma física subiu para ${res.updatedSlot.attributes.fisico}%.`,
        isPositive: true,
      });
    }
  };

  const runCasinoRoulette = (
    startingSlot: CareerSlot,
    targetFixture: CalendarFixture | null,
    targetDayOverride: number | null,
    eventTriggerDay: number | null
  ) => {
    if (rouletteTimerRef.current) clearTimeout(rouletteTimerRef.current);
    const targetDay = targetDayOverride ?? targetFixture?.day ?? 8;
    const autoOpenMatch = Boolean(targetFixture);
    rollingSlotRef.current = startingSlot;
    setIsRollingDays(true);
    setRollingDay(startingSlot.current_day || Math.max(1, targetDay - 4));
    setRollingEnergy(startingSlot.attributes.fisico);

    const stepNextDay = () => {
      const currDay = rollingSlotRef.current.current_day || 1;
      if (currDay >= targetDay) {
        setIsRollingDays(false);
        setRollingDay(null);
        setRollingEnergy(null);
        setRouletteEventDay(null);
        pendingMatchFixtureRef.current = null;
        pendingStopDayRef.current = null;
        const finalSlot = rollingSlotRef.current;
        if (autoOpenMatch && targetFixture) {
          const blockedByInjury = finalSlot.injured_months > 0;
          const blockedBySuspension = (finalSlot.suspended_matches || 0) > 0;
          if (blockedByInjury || blockedBySuspension) {
            playSound('click');
            simulateBlockedOrRestedMatch(
              finalSlot,
              targetFixture,
              blockedByInjury ? 'injured' : 'suspended'
            );
          } else {
            onUpdateSlot(finalSlot);
            playSound('whistle');
            setActiveLiveFixture(targetFixture);
          }
        } else {
          onUpdateSlot(finalSlot);
          playSound('click');
        }
        return;
      }

      const tick = advanceSingleRouletteDay(rollingSlotRef.current, targetDay);
      rollingSlotRef.current = tick.updatedSlot;
      setRollingDay(tick.newDay);
      setRollingEnergy(tick.newEnergy);
      playSound('click');

      // Caiu no dia aleatório sorteado para evento durante a roleta!
      if (eventTriggerDay !== null && tick.newDay === eventTriggerDay) {
        const drawn = drawRandomEventsForTurn(rollingSlotRef.current, 1);
        if (drawn.length > 0) {
          rollingSlotRef.current.recent_event_ids = [
            ...rollingSlotRef.current.recent_event_ids.slice(-49),
            drawn[0].id,
          ];
          onUpdateSlot(rollingSlotRef.current);
          pendingMatchFixtureRef.current = targetFixture;
          pendingStopDayRef.current = targetDay;
          setIsRollingDays(false);
          setEventQueue(drawn);
          setEventQueueIndex(0);
          return;
        }
      }

      // Efeito cassino: desacelera gradualmente perto do dia alvo
      const remaining = targetDay - tick.newDay;
      const delayMs = remaining <= 1 ? 240 : remaining === 2 ? 180 : 120;
      rouletteTimerRef.current = setTimeout(stepNextDay, delayMs);
    };

    rouletteTimerRef.current = setTimeout(stepNextDay, 90);
  };

  const handleStartMatchDay = () => {
    if (!nextFixture || isRollingDays) return;
    playSound('click');

    const targetDay = nextFixture.day || 8;
    const fromDay =
      slot.current_day && slot.current_day <= targetDay
        ? slot.current_day
        : Math.max(1, targetDay - 4);

    if (fromDay >= targetDay) {
      if (isInjured || isSuspended) {
        simulateBlockedOrRestedMatch(
          slot,
          nextFixture,
          isInjured ? 'injured' : 'suspended'
        );
        return;
      }
      playSound('whistle');
      setActiveLiveFixture(nextFixture);
      return;
    }

    // Sorteia dia aleatório intermediário (~45% de chance) para surgir evento surpresa na roleta
    let eventDay: number | null = null;
    if (targetDay - fromDay >= 2 && Math.random() < 0.45) {
      const span = targetDay - fromDay - 1;
      eventDay = fromDay + 1 + Math.floor(Math.random() * span);
      setRouletteEventDay(eventDay);
    } else {
      setRouletteEventDay(null);
    }

    const startSlot = { ...slot, current_day: fromDay };
    runCasinoRoulette(startSlot, nextFixture, targetDay, eventDay);
  };

  const handleAdvanceToDay = (targetDay: number) => {
    if (!nextFixture || isRollingDays) return;
    playSound('click');
    const fromDay =
      slot.current_day && slot.current_day <= matchDayNum
        ? slot.current_day
        : Math.max(1, matchDayNum - 4);
    if (targetDay <= fromDay) return;

    let eventDay: number | null = null;
    if (targetDay - fromDay >= 2 && Math.random() < 0.3) {
      const span = targetDay - fromDay - 1;
      eventDay = fromDay + 1 + Math.floor(Math.random() * span);
      setRouletteEventDay(eventDay);
    } else {
      setRouletteEventDay(null);
    }

    const startSlot = { ...slot, current_day: fromDay };
    runCasinoRoulette(startSlot, null, targetDay, eventDay);
  };

  const handleTrainDay = () => {
    if (!nextFixture || isRollingDays) return;
    playSound('click');
    const res = trainPlayerCalendarDay(slot, matchDayNum);
    onUpdateSlot(res.updatedSlot);
    setActionBanner({
      text: res.feedbackText,
      isPositive: res.isPositive,
    });
  };

  const handleSkipMatchToRest = () => {
    playSound('click');
    if (!nextFixture || isRollingDays) return;
    simulateBlockedOrRestedMatch(
      slot,
      nextFixture,
      isInjured ? 'injured' : isSuspended ? 'suspended' : 'rest'
    );
  };

  const handleSeasonAction = (
    type: 'physio_recovery' | 'coach_intensive' | 'squad_bonding'
  ) => {
    playSound('click');
    const res = executeSeasonSpecialAction(slot, type);
    onUpdateSlot(res.updatedSlot);
    setActionBanner({ text: res.feedbackText, isPositive: res.isPositive });
  };

  const handleChangeNationalTeam = (newCode: CountryCode) => {
    playSound('click');
    const updated = changePlayerNationalTeam(slot, newCode);
    onUpdateSlot(updated);
  };

  const handleLiveMatchFinished = (summary: {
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
  }) => {
    if (!activeLiveFixture) return;
    const targetFixture = activeLiveFixture;
    setActiveLiveFixture(null);

    const res = processCompletedLiveMatch(
      { ...slot, calendar_fixtures: fixtures },
      targetFixture,
      summary
    );
    onUpdateSlot(res.updatedSlot);

    if (res.trophyNotifications && res.trophyNotifications.length > 0) {
      playSound('goal');
      setTrophyNotifQueue(res.trophyNotifications);
      setTrophyNotifIndex(0);
    }

    if (summary.didNotPlay) {
      setActionBanner({
        text: `BANCO DE RESERVAS na Rodada ${targetFixture.round}! Você não entrou em campo nesta partida. Treine no CT para aumentar seu OVR e ganhar minutos!`,
        isPositive: false,
      });
    } else if (summary.sufferedInjury) {
      setActionBanner({
        text: `LESÃO EM CAMPO! ${
          summary.injuryText || 'Você foi para o Departamento Médico'
        }. Você não poderá jogar a próxima partida até se recuperar.`,
        isPositive: false,
      });
    } else if (summary.receivedRedCard) {
      setActionBanner({
        text: `CARTÃO VERMELHO! Você foi expulso e está SUSPENSO da próxima partida.`,
        isPositive: false,
      });
    } else if (summary.receivedYellowCard) {
      setActionBanner({
        text: `CARTÃO AMARELO! Você recebeu cartão amarelo e está SUSPENSO da próxima partida.`,
        isPositive: false,
      });
    }

    if (res.surpriseSponsor || res.surpriseTransfer) {
      setSurpriseSponsor(res.surpriseSponsor);
      setSurpriseTransfer(res.surpriseTransfer);
    } else if (res.triggeredEvents.length > 0) {
      setEventQueue(res.triggeredEvents);
      setEventQueueIndex(0);
    } else if (!summary.didNotPlay) {
      // Dispara Entrevista Coletiva em jogos importantes ou quando a imprensa quiser!
      const comp = targetFixture.competition || club.league;
      const oppTarget =
        CLUBS.find((c) => c.id === targetFixture.opponent_id) || nextOppClub;
      const isImportantComp =
        comp.includes('Libertadores') ||
        comp.includes('Sul-Americana') ||
        comp.includes('Champions') ||
        comp.includes('Europa League') ||
        comp.includes('FINAL') ||
        comp.includes('Semi') ||
        comp.includes('Quartas') ||
        comp.includes('Copa');
      const isBigGame =
        isImportantComp ||
        oppTarget.id === club.rival_id ||
        oppTarget.strength >= 79 ||
        summary.userGoals >= 2 ||
        summary.matchRating >= 8.0 ||
        Math.random() < 0.25;

      if (isBigGame) {
        const scoreStr = `${club.short_name} ${summary.myClubGoals} x ${summary.oppClubGoals} ${oppTarget.short_name}`;
        setPressContext({
          clubName: club.name,
          oppName: oppTarget.name,
          competition: comp,
          scoreText: scoreStr,
          won: summary.myClubGoals > summary.oppClubGoals,
          userGoals: summary.userGoals,
          userAssists: summary.userAssists,
          matchRating: summary.matchRating,
          playerName: `${slot.first_name} ${slot.last_name.toUpperCase()}`,
        });
      }
    }
  };

  const handleEventChoice = (
    event: GameEventTemplate,
    choice: EventChoice
  ): { outcomeText: string; wasSuccess: boolean } => {
    playSound('click');
    const baseSlot = pendingMatchFixtureRef.current
      ? rollingSlotRef.current
      : slot;
    const res = applyEventChoiceToSlot(baseSlot, event, choice);
    rollingSlotRef.current = res.updatedSlot;
    onUpdateSlot(res.updatedSlot);

    if (res.triggerPenalty) {
      setPenaltyTitle(`Pênalti Decisivo: ${club.name}`);
      setTimeout(() => {
        setIsPenaltyOpen(true);
      }, 250);
    }

    return {
      outcomeText: res.outcomeText,
      wasSuccess: res.wasSuccess,
    };
  };

  const handleNextEventInQueue = () => {
    playSound('click');
    if (eventQueueIndex + 1 < eventQueue.length) {
      setEventQueueIndex((i) => i + 1);
    } else {
      setEventQueue([]);
      setEventQueueIndex(0);
      // Se o evento aconteceu no meio da roleta, retoma o giro até o dia alvo!
      if (pendingMatchFixtureRef.current || pendingStopDayRef.current !== null) {
        const pendingFix = pendingMatchFixtureRef.current;
        const pendingStopDay = pendingStopDayRef.current;
        setRouletteEventDay(null);
        runCasinoRoulette(rollingSlotRef.current, pendingFix, pendingStopDay, null);
      }
    }
  };

  const handlePenaltyComplete = (result: {
    scored: boolean;
    outcomeType: 'goal' | 'saved' | 'post';
    zoneLabel: string;
  }) => {
    setIsPenaltyOpen(false);
    const next = structuredClone(slot) as CareerSlot;

    if (result.scored) {
      next.season_stats.goals += 1;
      next.career_totals.goals += 1;
      next.skill_points = (next.skill_points || 0) + 2;
      next.attributes.felicidade = Math.min(100, next.attributes.felicidade + 5);
      next.attributes.aprovacao_torcida = Math.min(
        100,
        next.attributes.aprovacao_torcida + 5
      );
      next.attributes.relacao_tecnico = Math.min(
        100,
        next.attributes.relacao_tecnico + 3
      );
    } else {
      next.attributes.felicidade = Math.max(20, next.attributes.felicidade - 3);
      next.attributes.relacao_tecnico = Math.max(
        10,
        next.attributes.relacao_tecnico - 3
      );
    }

    onUpdateSlot(next);
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-16">
      {/* HEADER COM ÍCONES 100% VIVOS E BRILHANTES */}
      <header className="bg-[#1A1A1A]/95 backdrop-blur-md border-b-2 border-[#1B5E20] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 pb-1 flex flex-col gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <ClubCrest club={club} size={46} className="sm:w-[54px] sm:h-[54px]" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                  <span className="font-heading font-extrabold text-lg sm:text-2xl text-[#FFFFFF] tracking-tight truncate">
                    #{slot.appearance_3d.shirtNumber}{' '}
                    {slot.last_name.toUpperCase()}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs sm:text-sm">
                    {slot.overall} OVR
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-heading font-bold text-[10px] sm:text-xs ${
                      slot.is_starter
                        ? 'bg-[#B7FF00]/20 text-[#B7FF00]'
                        : 'bg-[#FFEA00]/20 text-[#FFEA00]'
                    }`}
                  >
                    {slot.is_starter ? 'TITULAR' : 'RESERVA'}
                  </span>
                  {isInjured && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E11D48] text-[#FFFFFF] font-heading font-extrabold text-[10px] sm:text-xs">
                      LESIONADO (DM)
                    </span>
                  )}
                  {isSuspended && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px] sm:text-xs">
                      SUSPENSO (CARTÃO)
                    </span>
                  )}
                  {!isInjured && !isSuspended && isTired && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px] sm:text-xs">
                      CANSADO ({slot.attributes.fisico}%)
                    </span>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-[#FFFFFF] font-medium truncate">
                  {club.name} • {club.league} ({clubRank}º) • {slot.position} •{' '}
                  {slot.age} anos • Dia {slot.current_day || 8} de{' '}
                  {MONTH_NAMES[Math.max(0, slot.current_month - 1)]}{' '}
                  {slot.current_year}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <GameIcon name="icon-overall" size={24} />
                <div>
                  <span className="text-[9px] sm:text-[10px] text-[#FFFFFF] uppercase font-bold block leading-tight">
                    Evolução
                  </span>
                  <span className="font-heading font-extrabold text-xs sm:text-base text-[#B7FF00]">
                    {availableSP} {availableSP === 1 ? 'Ponto' : 'Pontos'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <GameIcon name="icon-money" size={24} />
                <div>
                  <span className="text-[9px] sm:text-[10px] text-[#FFFFFF] uppercase font-bold block leading-tight">
                    Saldo
                  </span>
                  <span className="font-heading font-extrabold text-xs sm:text-base text-[#B7FF00]">
                    R$ {slot.balance.toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 ml-auto sm:ml-0">
                <button
                  type="button"
                  onClick={toggleSound}
                  title={soundEnabled ? 'Som Ativo' : 'Som Mudo'}
                  className="hover:scale-110 transition-transform"
                >
                  <GameIcon name="icon-settings" size={26} />
                </button>

                <button
                  type="button"
                  onClick={onExitToSlots}
                  className="flex items-center gap-1 font-heading font-bold text-xs text-[#B7FF00] hover:underline"
                >
                  <GameIcon name="icon-save-slot" size={24} />
                  <span>Slots</span>
                </button>
              </div>
            </div>
          </div>

          {/* Menu Horizontal responsivo com scroll suave no celular */}
          <nav className="flex items-center justify-start lg:justify-center w-full gap-4 sm:gap-7 overflow-x-auto no-scrollbar pt-1.5 pb-1">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  title={t.label}
                  aria-label={t.label}
                  onClick={() => {
                    playSound('click');
                    setActiveTab(t.id);
                  }}
                  className={`relative pb-2 px-2.5 sm:px-3 flex items-center justify-center shrink-0 border-b-4 transition-all ${
                    active
                      ? 'border-[#FFEA00] scale-105 sm:scale-110 drop-shadow-[0_0_10px_rgba(255,234,0,0.65)]'
                      : 'border-transparent hover:scale-105 hover:drop-shadow-[0_0_8px_rgba(183,255,0,0.55)]'
                  }`}
                >
                  <GameIcon name={t.icon} size={30} />
                  {t.id === 'skills' && availableSP > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-[#FFEA00] text-[#1A1A1A] text-[10px] font-heading font-extrabold">
                      +{availableSP}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 mt-4 sm:mt-6">
        {actionBanner && (
          <div
            className={`mb-5 py-3 px-4 rounded-xl border-l-4 flex items-center justify-between text-xs font-heading font-bold ${
              actionBanner.isPositive
                ? 'bg-[#B7FF00]/15 border-[#B7FF00] text-[#FFFFFF]'
                : 'bg-[#FFEA00]/15 border-[#FFEA00] text-[#FFFFFF]'
            }`}
          >
            <span>{actionBanner.text}</span>
            <button
              type="button"
              onClick={() => setActionBanner(null)}
              className="underline ml-4 shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        {activeTab === 'home' && (
          <div className="space-y-8">

            {/* 1. CALENDÁRIO DE PASSAR & PRÓXIMA PARTIDA / FORMA / ELENCO / TREINO */}
            <MatchCalendarHub
              slot={slot}
              club={club}
              nextFixture={nextFixture}
              nextOppClub={nextOppClub}
              currentMonthFixtures={currentMonthFixtures}
              displayCurrentDay={displayCurrentDay}
              displayEnergy={displayEnergy}
              rouletteEventDay={rouletteEventDay}
              isRollingDays={isRollingDays}
              onAdvanceToMatchDay={handleStartMatchDay}
              onAdvanceToDay={handleAdvanceToDay}
              onTrainDay={handleTrainDay}
              onSkipMatchToRest={handleSkipMatchToRest}
            />

            {/* 2. FAIXA PRINCIPAL: AVATAR 3D ALTO + ESTATÍSTICAS POR CLUBE + 3 AÇÕES DE TEMPORADA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b-2 border-[#1B5E20]">
              <div className="lg:col-span-4">
                <PlayerAvatar3D
                  appearance={slot.appearance_3d}
                  club={club}
                  lastName={slot.last_name}
                  position={slot.position}
                  overall={slot.overall}
                  heightClass="h-[440px] sm:h-[465px]"
                />
              </div>

              <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3 pb-4 border-b border-[#1B5E20]">
                  <div>
                    <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
                      ESTATÍSTICAS POR CLUBE QUE JOGOU
                    </span>
                    <h2 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                      {posMetrics.performanceLevelLabel}
                    </h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#1B5E20] text-[#FFFFFF] font-heading uppercase text-xs">
                          <th className="py-2 pr-3">Clube</th>
                          <th className="py-2 px-2 text-center">Jogos</th>
                          <th className="py-2 px-2 text-center">Vitórias</th>
                          <th className="py-2 px-2 text-center">Empates</th>
                          <th className="py-2 px-2 text-center">Derrotas</th>
                          <th className="py-2 px-2 text-center">Gols</th>
                          <th className="py-2 px-2 text-center">Assist.</th>
                          <th className="py-2 px-2 text-center">Cruzamentos</th>
                          <th className="py-2 pl-2 text-center">Média</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1B5E20]">
                        {clubCareerStats.map((row) => {
                          const cObj =
                            CLUBS.find((c) => c.id === row.club_id) || club;
                          const avg =
                            row.matches > 0
                              ? (row.ratingSum / row.matches).toFixed(2)
                              : '6.20';
                          return (
                            <tr key={row.club_id}>
                              <td className="py-2.5 pr-3">
                                <div className="flex items-center gap-2">
                                  <ClubCrest club={cObj} size={26} />
                                  <span className="font-heading font-bold text-[#FFFFFF]">
                                    {row.club_name}
                                  </span>
                                </div>
                              </td>
                              <td className="py-2.5 px-2 text-center font-heading font-bold">
                                {row.matches}
                              </td>
                              <td className="py-2.5 px-2 text-center font-bold text-[#B7FF00]">
                                {row.wins}
                              </td>
                              <td className="py-2.5 px-2 text-center">
                                {row.draws}
                              </td>
                              <td className="py-2.5 px-2 text-center font-bold text-[#FFEA00]">
                                {row.losses}
                              </td>
                              <td className="py-2.5 px-2 text-center font-heading font-extrabold text-[#FFEA00]">
                                {row.goals}
                              </td>
                              <td className="py-2.5 px-2 text-center font-heading font-bold">
                                {row.assists}
                              </td>
                              <td className="py-2.5 px-2 text-center font-heading font-bold">
                                {row.crosses}
                              </td>
                              <td className="py-2.5 pl-2 text-center font-heading font-extrabold text-[#B7FF00]">
                                {avg}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Foto Real do Treinador + Seleção Nacional e Chance de Convocação */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 px-4 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20]">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={coachProfile.photoUrl}
                      alt={coachProfile.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[#B7FF00] shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-heading font-extrabold text-[#B7FF00] uppercase block">
                        Treinador do {club.short_name}
                      </span>
                      <span className="font-heading font-extrabold text-base text-[#FFFFFF] block truncate">
                        {coachProfile.name}
                      </span>
                      <span className="text-xs text-[#B7FF00] font-heading font-bold">
                        Confiança: {slot.attributes.relacao_tecnico}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:border-l sm:border-[#1B5E20] sm:pl-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={nationalTeamInfo.flagUrl}
                        alt={nationalTeamInfo.countryName}
                        className="w-11 h-11 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-heading font-extrabold text-[#FFEA00] uppercase block">
                          Seleção {nationalTeamInfo.countryName}
                        </span>
                        <span className="font-heading font-extrabold text-sm text-[#FFFFFF] block">
                          Chance de Convocação:{' '}
                          <strong className="text-[#B7FF00]">
                            {nationalTeamInfo.callUpChancePct}%
                          </strong>
                        </span>
                        <span className="text-[11px] text-[#FFFFFF] block truncate">
                          {nationalTeamInfo.isCalledUp
                            ? 'CONVOCADO (Copa América / Copa do Mundo)'
                            : nationalTeamInfo.continentalTournament}
                        </span>
                      </div>
                    </div>

                    <select
                      value={nationalTeamInfo.code}
                      onChange={(e) =>
                        handleChangeNationalTeam(e.target.value as CountryCode)
                      }
                      title="Trocar Seleção Nacional"
                      className="px-2 py-1.5 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] text-[11px] font-heading font-bold text-[#FFFFFF]"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Barras de Energia, Treinador, Elenco e Torcida */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <PillProgressBar
                    label={
                      isInjured
                        ? `LESIONADO (${slot.injury_reason || 'DM'})`
                        : `Energia Física / Cansaço`
                    }
                    value={slot.attributes.fisico}
                    icon={isInjured ? 'icon-injury' : 'icon-health'}
                    variant={
                      slot.attributes.fisico >= 60 ? 'green' : 'yellow'
                    }
                  />
                  <PillProgressBar
                    label={`Confiança (${coachProfile.name})`}
                    value={slot.attributes.relacao_tecnico}
                    icon="icon-coach"
                  />
                  <PillProgressBar
                    label="Moral com o Elenco"
                    value={slot.attributes.relacao_elenco ?? 50}
                    icon="icon-squad"
                    variant="blue"
                  />
                  <PillProgressBar
                    label="Aprovação da Torcida"
                    value={slot.attributes.aprovacao_torcida}
                    icon="icon-fans"
                    variant="yellow"
                  />
                </div>

                {/* 3 Bônus de Temporada Curtos (1 por ano) */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-heading font-bold uppercase text-[#FFFFFF]">
                      Bônus da Temporada (1x por ano):
                    </span>
                    {seasonActionAlreadyUsed && (
                      <span className="text-xs font-heading font-extrabold text-[#FFEA00]">
                        Libera em {slot.current_year + 1}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      disabled={seasonActionAlreadyUsed}
                      onClick={() => handleSeasonAction('physio_recovery')}
                      className={`p-3 rounded-xl border text-center text-xs font-heading font-extrabold transition-all ${
                        seasonActionAlreadyUsed
                          ? 'bg-[#1A1A1A] text-[#FFFFFF]/40 border-[#1B5E20] cursor-not-allowed'
                          : 'bg-[#1A1A1A] hover:border-[#B7FF00] border-[#1B5E20] text-[#B7FF00]'
                      }`}
                    >
                      +45% Energia & Cura
                    </button>

                    <button
                      type="button"
                      disabled={seasonActionAlreadyUsed}
                      onClick={() => handleSeasonAction('coach_intensive')}
                      className={`p-3 rounded-xl border text-center text-xs font-heading font-extrabold transition-all ${
                        seasonActionAlreadyUsed
                          ? 'bg-[#1A1A1A] text-[#FFFFFF]/40 border-[#1B5E20] cursor-not-allowed'
                          : 'bg-[#1A1A1A] hover:border-[#B7FF00] border-[#1B5E20] text-[#B7FF00]'
                      }`}
                    >
                      +2 Evolução & +10% Técnico
                    </button>

                    <button
                      type="button"
                      disabled={seasonActionAlreadyUsed}
                      onClick={() => handleSeasonAction('squad_bonding')}
                      className={`p-3 rounded-xl border text-center text-xs font-heading font-extrabold transition-all ${
                        seasonActionAlreadyUsed
                          ? 'bg-[#1A1A1A] text-[#FFFFFF]/40 border-[#1B5E20] cursor-not-allowed'
                          : 'bg-[#1A1A1A] hover:border-[#FFEA00] border-[#1B5E20] text-[#FFEA00]'
                      }`}
                    >
                      +14% Moral Elenco
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. DUAS COLUNAS AMPLAS: PLACARES BONITINHOS (QUEM MARCOU) & DIÁRIO DA CARREIRA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b-2 border-[#B7FF00]">
                  <div className="flex items-center gap-2.5">
                    <GameIcon name="icon-ball" size={28} />
                    <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                      Últimos Placares & Autores dos Gols
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('league')}
                    className="text-[11px] font-heading font-bold text-[#B7FF00] hover:underline"
                  >
                    Ver Tabelas
                  </button>
                </div>

                {matchLogs.length === 0 ? (
                  <p className="text-sm text-[#FFFFFF] py-3">
                    Jogue a partida do dia acima para ver o placar detalhado com quem marcou cada gol e os minutos!
                  </p>
                ) : (
                  <div className="divide-y divide-[#1B5E20]">
                    {matchLogs.slice(0, 5).map((m) => {
                      const hClub =
                        CLUBS.find((c) => c.id === m.home_club_id) || club;
                      const aClub =
                        CLUBS.find((c) => c.id === m.away_club_id) || club;

                      return (
                        <div key={m.id} className="py-3.5 space-y-2">
                          <div className="flex items-center justify-between text-xs text-[#FFFFFF]">
                            <span className="font-heading font-bold text-[#B7FF00]">
                              {m.competition} • Rodada {m.round} ({m.dateLabel})
                            </span>
                            <span className="font-heading font-bold text-[#FFEA00]">
                              {m.user_rating > 0
                                ? `Sua Nota: ${m.user_rating}`
                                : m.competition.includes('Lesionado')
                                ? 'Lesionado (DM)'
                                : m.competition.includes('Suspenso')
                                ? 'Suspenso'
                                : m.competition.includes('Não entrou')
                                ? 'Não entrou (Banco)'
                                : 'Poupado'}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 items-start gap-2 text-center">
                            <div className="flex flex-col items-end text-right">
                              <div className="flex items-center gap-2">
                                <span className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                                  {m.home_club_name}
                                </span>
                                <ClubCrest club={hClub} size={28} />
                              </div>
                              {m.home_scorers.length > 0 && (
                                <div className="text-[11px] text-[#B7FF00] font-semibold mt-1 space-y-0.5">
                                  {m.home_scorers.map((s, idx) => (
                                    <div key={idx}>{s}</div>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="font-heading font-extrabold text-xl text-[#FFEA00]">
                              {m.home_goals} x {m.away_goals}
                            </div>

                            <div className="flex flex-col items-start text-left">
                              <div className="flex items-center gap-2">
                                <ClubCrest club={aClub} size={28} />
                                <span className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                                  {m.away_club_name}
                                </span>
                              </div>
                              {m.away_scorers.length > 0 && (
                                <div className="text-[11px] text-[#FFFFFF] font-semibold mt-1 space-y-0.5">
                                  {m.away_scorers.map((s, idx) => (
                                    <div key={idx}>{s}</div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b-2 border-[#FFEA00]">
                  <div className="flex items-center gap-2.5">
                    <GameIcon name="icon-news" size={28} />
                    <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                      Diário da Carreira
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('social')}
                    className="text-xs font-heading font-bold text-[#B7FF00] hover:underline"
                  >
                    Ver InstaFut
                  </button>
                </div>

                <div className="divide-y divide-[#1B5E20] max-h-80 overflow-y-auto pr-1">
                  {slot.event_feed.slice(0, 10).map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-start gap-3.5"
                    >
                      <GameIcon name={item.icon} size={30} className="mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                            {item.title}
                          </h4>
                          {item.impactText && (
                            <span
                              className={`text-xs font-heading font-bold shrink-0 ${
                                item.isPositive !== false
                                  ? 'text-[#B7FF00]'
                                  : 'text-[#FFEA00]'
                              }`}
                            >
                              {item.impactText}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#FFFFFF] mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <SkillsAndShirtTab
            slot={slot}
            onUpgradeSkill={(skillKey: keyof PlayerAttributes, cost: number) => {
              playSound('cash');
              onUpdateSlot(upgradePlayerSkill(slot, skillKey, cost));
            }}
            onBatchUpgradeSkills={(
              updatedAttrs: Partial<PlayerAttributes>,
              totalCost: number
            ) => {
              playSound('cash');
              onUpdateSlot(applyBatchSkillUpgrades(slot, updatedAttrs, totalCost));
            }}
            onClaimShirtNumber={(num: number, fameBonus: number) => {
              playSound('goal');
              onUpdateSlot(claimClubShirtNumber(slot, num, fameBonus));
            }}
          />
        )}

        {activeTab === 'staff' && (
          <StaffTab
            slot={slot}
            onHireStaff={(member: StaffCatalogMember) => {
              playSound('cash');
              onUpdateSlot(hireStaffMember(slot, member));
            }}
            onFireStaff={(staffId: string) => {
              playSound('click');
              onUpdateSlot(fireStaffMember(slot, staffId));
            }}
          />
        )}

        {activeTab === 'social' && (
          <SocialNetworkTab
            slot={slot}
            onPublishPost={(type) => {
              playSound('click');
              onUpdateSlot(publishSocialMediaPost(slot, type));
            }}
            onReplyComment={(
              postId: string,
              commentId: string,
              option: FanReplyOption
            ) => {
              playSound('click');
              onUpdateSlot(
                replyToFollowerComment(slot, postId, commentId, option)
              );
            }}
            onLikeOrRepostComment={(postId, commentId, action) => {
              playSound('click');
              onUpdateSlot(
                likeOrRepostSocialComment(slot, postId, commentId, action)
              );
            }}
          />
        )}

        {activeTab === 'squad' && <SquadView slot={slot} />}

        {activeTab === 'league' && (
          <LeagueAndHistoryTab
            slot={slot}
            onChallengeOnlineFriend={(friend) => {
              if (isInjured || isSuspended) {
                playSound('click');
                setActiveTab('home');
                setActionBanner({
                  text: isInjured
                    ? 'Você está lesionado no Departamento Médico e não pode entrar em campo agora!'
                    : 'Você está suspenso por cartão e precisa cumprir a suspensão na próxima rodada antes de jogar!',
                  isPositive: false,
                });
                return;
              }
              playSound('whistle');
              const friendClub =
                CLUBS.find((c) => c.id === friend.slot.club_id) || nextOppClub;
              setActiveLiveFixture({
                id: `online-duel-${friend.slot.id}-${Date.now()}`,
                round: nextFixture?.round || 1,
                month: slot.current_month,
                day: slot.current_day || 8,
                competition: `Desafio Online vs @${friend.ownerName}`,
                opponent_id: friendClub.id,
                opponent_name: friendClub.name,
                is_home: true,
                played: false,
              });
            }}
          />
        )}

        {activeTab === 'trophies' && <TrophiesTab slot={slot} />}

        {activeTab === 'contracts' && (
          <ContractsAndSponsorsTab
            slot={slot}
            onAcceptTransfer={(
              offer: TransferOffer,
              payReleaseClause: boolean
            ) => {
              playSound('cash');
              onUpdateSlot(
                acceptTransferOffer(slot, offer, payReleaseClause)
              );
            }}
            onRejectTransfer={(offerId: string) => {
              const res = rejectTransferOfferOnTable(slot, offerId);
              onUpdateSlot(res.updatedSlot);
              if (res.countered && res.upgradedOffer) {
                playSound('cash');
                setActionBanner({
                  text: `CONTRA-PROPOSTA! O ${res.clubName} insistiu após sua recusa e AUMENTOU a proposta para R$ ${res.upgradedOffer.monthly_salary.toLocaleString(
                    'pt-BR'
                  )}/mês + Luvas de R$ ${res.upgradedOffer.signing_bonus.toLocaleString(
                    'pt-BR'
                  )}!`,
                  isPositive: true,
                });
              } else {
                playSound('click');
                setActionBanner({
                  text: `Proposta do ${res.clubName} recusada e removida da mesa.`,
                  isPositive: false,
                });
              }
            }}
          />
        )}

        {activeTab === 'investments' && (
          <InvestmentsTab
            slot={slot}
            onTradeInvestment={(code, action, amount) => {
              playSound('cash');
              onUpdateSlot(
                tradeInvestmentPosition(slot, code, action, amount)
              );
            }}
          />
        )}

        {activeTab === 'store' && (
          <AssetsStoreTab
            slot={slot}
            onBuyAsset={(item: CatalogAssetItem) => {
              playSound('cash');
              onUpdateSlot(buyCatalogAsset(slot, item));
            }}
            onToggleRent={(assetId) => {
              playSound('click');
              onUpdateSlot(toggleApartmentRent(slot, assetId));
            }}
            onSellAsset={(assetId) => {
              playSound('cash');
              onUpdateSlot(sellOwnedAsset(slot, assetId));
            }}
          />
        )}
      </main>

      <LiveMatchModal
        isOpen={Boolean(activeLiveFixture)}
        slot={slot}
        fixture={activeLiveFixture}
        onPlaySound={playSound}
        onTriggerPenaltyDuringMatch={() => {
          setPenaltyTitle(`Pênalti em Jogo: ${club.name}`);
          setIsPenaltyOpen(true);
        }}
        onPurchaseRevealChances={(cost: number) => {
          if (slot.balance < cost) return false;
          onUpdateSlot({ ...slot, balance: slot.balance - cost });
          return true;
        }}
        onMatchFinished={handleLiveMatchFinished}
      />

      <SurpriseOfferModal
        sponsorOffer={surpriseSponsor}
        transferOffer={surpriseTransfer}
        isTransferWindowOpen={isTransferWindowOpen}
        releaseClause={releaseClause}
        playerBalance={slot.balance}
        pendingTransfersCount={slot.pending_transfers.length}
        maxPendingTransfers={MAX_PENDING_TRANSFERS}
        onAcceptSponsor={(sp) => {
          playSound('cash');
          onUpdateSlot(signSponsorContract(slot, sp));
          setSurpriseSponsor(null);
          setSurpriseTransfer(null);
        }}
        onAcceptTransfer={(offer, payClause) => {
          playSound('cash');
          onUpdateSlot(acceptTransferOffer(slot, offer, payClause));
          setSurpriseSponsor(null);
          setSurpriseTransfer(null);
        }}
        onSaveTransferToTable={(offer) => {
          playSound('click');
          const updated = saveTransferOfferToTable(slot, offer);
          onUpdateSlot(updated);
          setSurpriseSponsor(null);
          setSurpriseTransfer(null);
          setActionBanner({
            text: `Proposta do ${offer.club_name} guardada na mesa (${updated.pending_transfers.length}/${MAX_PENDING_TRANSFERS}).`,
            isPositive: true,
          });
        }}
        onRejectTransfer={(offer) => {
          const check = tryCounterOfferOnReject(offer);
          if (check.countered && check.upgradedOffer) {
            playSound('cash');
            setSurpriseTransfer(check.upgradedOffer);
          } else {
            playSound('click');
            setSurpriseSponsor(null);
            setSurpriseTransfer(null);
            setActionBanner({
              text: `Proposta do ${offer.club_name} recusada e descartada (não foi para a mesa).`,
              isPositive: false,
            });
          }
        }}
        onClose={() => {
          setSurpriseSponsor(null);
          setSurpriseTransfer(null);
        }}
      />

      <RandomEventModal
        event={currentQueuedEvent}
        playerBalance={slot.balance}
        queueIndex={eventQueueIndex}
        queueTotal={eventQueue.length}
        onSelectChoice={handleEventChoice}
        onNextEvent={handleNextEventInQueue}
      />

      <PenaltyMinigameModal
        isOpen={isPenaltyOpen}
        contextTitle={penaltyTitle || `Pênalti Decisivo: ${club.name}`}
        playerName={`${slot.first_name} ${slot.last_name.toUpperCase()}`}
        finishingAttr={slot.attributes.chute}
        composureAttr={slot.attributes.felicidade}
        onPlaySound={playSound}
        onComplete={handlePenaltyComplete}
      />

      <TrophyNotificationModal
        notification={trophyNotifQueue[trophyNotifIndex] || null}
        queueIndex={trophyNotifIndex}
        queueTotal={trophyNotifQueue.length}
        onNext={() => {
          playSound('click');
          if (trophyNotifIndex + 1 < trophyNotifQueue.length) {
            setTrophyNotifIndex((i) => i + 1);
          } else {
            setTrophyNotifQueue([]);
            setTrophyNotifIndex(0);
          }
        }}
        onOpenTrophiesTab={() => {
          playSound('click');
          setTrophyNotifQueue([]);
          setTrophyNotifIndex(0);
          setActiveTab('trophies');
        }}
      />

      <PressInterviewModal
        context={pressContext}
        onComplete={(interviewRes) => {
          playSound('click');
          onUpdateSlot(applyPressInterviewToSlot(slot, interviewRes));
          setPressContext(null);
          setActionBanner({
            text: `Entrevista Coletiva publicada! ${interviewRes.headline} (+${interviewRes.followersDelta.toLocaleString('pt-BR')} seguidores)`,
            isPositive: interviewRes.coachDelta >= 0,
          });
        }}
      />
    </div>
  );
};
