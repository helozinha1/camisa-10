import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Star,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { CLUBS } from '../../data/items/clubsData';
import {
  getReserveBenchChance,
  MONTH_NAMES,
} from '../../hooks/useCareerEngine';
import { CalendarFixture, CareerSlot, Club } from '../../types/game';
import { ClubCrest } from '../ui/ClubCrest';
import { GameIcon } from '../ui/GameIcon';

const WEEKDAYS_UPPER = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const WEEKDAYS_CAP = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface MatchCalendarHubProps {
  slot: CareerSlot;
  club: Club;
  nextFixture: CalendarFixture | undefined;
  nextOppClub: Club;
  currentMonthFixtures: CalendarFixture[];
  displayCurrentDay: number;
  displayEnergy: number;
  rouletteEventDay: number | null;
  isRollingDays: boolean;
  onAdvanceToMatchDay: () => void;
  onAdvanceToDay: (targetDay: number) => void;
  onTrainDay: () => void;
  onSkipMatchToRest: () => void;
}

function getClubStarCount(strength: number): number {
  return Math.max(1, Math.min(5, Math.round((strength - 60) / 5.5)));
}

function getFitnessMeta(energy: number, isInjured: boolean) {
  if (isInjured) {
    return {
      label: 'Lesionado (DM)',
      textColor: '#F43F5E',
      barColor: '#F43F5E',
      cardBg: '#231416',
      cardBorder: '#5C232A',
      iconBg: '#361A1E',
      iconColor: '#FB7185',
      trackBg: '#3A1E22',
    };
  }
  if (energy >= 80) {
    return {
      label: 'Ótima forma',
      textColor: '#B7FF00',
      barColor: '#B7FF00',
      cardBg: '#122114',
      cardBorder: '#1B5E20',
      iconBg: '#1B5E20',
      iconColor: '#B7FF00',
      trackBg: '#1F3A22',
    };
  }
  if (energy >= 60) {
    return {
      label: 'Boa forma',
      textColor: '#B7FF00',
      barColor: '#B7FF00',
      cardBg: '#132115',
      cardBorder: '#1B5E20',
      iconBg: '#1B5E20',
      iconColor: '#B7FF00',
      trackBg: '#213B24',
    };
  }
  if (energy >= 40) {
    return {
      label: 'Cansado',
      textColor: '#FFEA00',
      barColor: '#FFEA00',
      cardBg: '#221E10',
      cardBorder: '#574B15',
      iconBg: '#383012',
      iconColor: '#FFEA00',
      trackBg: '#3B3418',
    };
  }
  return {
    label: 'Exausto',
    textColor: '#F43F5E',
    barColor: '#F43F5E',
    cardBg: '#231416',
    cardBorder: '#5C232A',
    iconBg: '#361A1E',
    iconColor: '#FB7185',
    trackBg: '#3A1E22',
  };
}

function getSquadRelationMeta(value: number) {
  if (value >= 85) {
    return {
      label: 'Excelente',
      textColor: '#FFEA00',
      barColor: '#FFEA00',
      cardBg: '#211E10',
      cardBorder: '#574C16',
      iconBg: '#353013',
      iconColor: '#FFEA00',
      trackBg: '#383217',
    };
  }
  if (value >= 65) {
    return {
      label: 'Muito boa',
      textColor: '#FFEA00',
      barColor: '#FFEA00',
      cardBg: '#201D11',
      cardBorder: '#524717',
      iconBg: '#332E14',
      iconColor: '#FFEA00',
      trackBg: '#363118',
    };
  }
  if (value >= 45) {
    return {
      label: 'Boa',
      textColor: '#B7FF00',
      barColor: '#B7FF00',
      cardBg: '#142116',
      cardBorder: '#1B5E20',
      iconBg: '#1B5E20',
      iconColor: '#B7FF00',
      trackBg: '#213A24',
    };
  }
  return {
    label: 'Tensa',
    textColor: '#FB7185',
    barColor: '#F43F5E',
    cardBg: '#231416',
    cardBorder: '#5C232A',
    iconBg: '#361A1E',
    iconColor: '#FB7185',
    trackBg: '#3A1E22',
  };
}

const ClubStars: React.FC<{ strength: number; alignRight?: boolean }> = ({
  strength,
  alignRight = false,
}) => {
  const filledCount = getClubStarCount(strength);
  return (
    <div
      className={`flex items-center gap-0.5 ${
        alignRight ? 'justify-end' : 'justify-start'
      }`}
    >
      {Array.from({ length: 5 }, (_, idx) => {
        const filled = idx < filledCount;
        return (
          <Star
            key={idx}
            size={12}
            style={{ color: filled ? '#FFEA00' : '#333333' }}
            fill={filled ? '#FFEA00' : '#333333'}
          />
        );
      })}
    </div>
  );
};

export const MatchCalendarHub: React.FC<MatchCalendarHubProps> = ({
  slot,
  club,
  nextFixture,
  nextOppClub,
  currentMonthFixtures,
  displayCurrentDay,
  displayEnergy,
  rouletteEventDay,
  isRollingDays,
  onAdvanceToMatchDay,
  onAdvanceToDay,
  onTrainDay,
  onSkipMatchToRest,
}) => {
  const [showFullMonth, setShowFullMonth] = useState(false);

  const activeMonth = nextFixture?.month || slot.current_month || 1;
  const activeYear = slot.current_year || 2026;
  const daysInMonth = Math.max(
    28,
    new Date(activeYear, activeMonth, 0).getDate()
  );
  const matchDayNum = nextFixture?.day || 8;
  const daysUntilMatch = Math.max(0, matchDayNum - displayCurrentDay);

  const monthNameFull = MONTH_NAMES[Math.max(0, activeMonth - 1)] || 'Janeiro';
  const monthNameLower = monthNameFull.toLowerCase();
  const monthNameUpper = monthNameFull.toUpperCase();
  const monthShortUpper = monthNameFull.slice(0, 3).toUpperCase();

  const currentWeekdayIdx = new Date(
    activeYear,
    activeMonth - 1,
    displayCurrentDay
  ).getDay();
  const matchWeekdayIdx = new Date(
    activeYear,
    activeMonth - 1,
    matchDayNum
  ).getDay();

  const todayWeekdayCap = WEEKDAYS_CAP[currentWeekdayIdx] || 'Seg';
  const matchWeekdayUpper = WEEKDAYS_UPPER[matchWeekdayIdx] || 'SÁB';

  const windowStart = Math.max(
    1,
    Math.min(daysInMonth - 9, displayCurrentDay - 2)
  );
  const visibleDays = Array.from({ length: 10 }, (_, idx) => windowStart + idx);

  const isHome = nextFixture ? nextFixture.is_home : true;
  const homeClub = isHome ? club : nextOppClub;
  const awayClub = isHome ? nextOppClub : club;

  const isInjured = slot.injured_months > 0;
  const isSuspended = (slot.suspended_matches || 0) > 0;
  const isBlockedFromPlaying = isInjured || isSuspended;
  const isTired = !isInjured && displayEnergy < 55;
  const isRedSuspension = (slot.suspension_reason || '')
    .toLowerCase()
    .includes('vermelho');
  const benchInfo = getReserveBenchChance(slot);
  const fitnessMeta = getFitnessMeta(displayEnergy, isInjured);
  const squadRel = Math.max(
    0,
    Math.min(100, slot.attributes.relacao_elenco ?? 50)
  );
  const squadMeta = getSquadRelationMeta(squadRel);

  const countdownLabel =
    daysUntilMatch === 0
      ? 'jogo hoje!'
      : daysUntilMatch === 1
      ? 'jogo em 1 dia'
      : `jogo em ${daysUntilMatch} dias`;

  return (
    <div className="space-y-3">
      {/* CARD 1: CALENDÁRIO DE PASSAR */}
      <div
        className="rounded-2xl border p-4 sm:p-5 shadow-lg"
        style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3.5">
          <button
            type="button"
            onClick={() => setShowFullMonth((v) => !v)}
            className="flex items-center gap-1.5 text-sm sm:text-base font-heading font-extrabold uppercase tracking-wide text-[#FFFFFF] hover:text-[#B7FF00] transition-colors"
            title="Ver mês completo"
          >
            <span>CALENDÁRIO</span>
            {showFullMonth ? (
              <ChevronDown size={16} className="text-[#B7FF00]" />
            ) : (
              <ChevronRight size={16} className="text-[#B7FF00]" />
            )}
          </button>

          <div className="text-right">
            <div className="text-xs sm:text-sm font-heading font-extrabold uppercase tracking-wider text-[#FFFFFF]">
              {monthNameUpper} {activeYear}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-[#B3B3B3] mt-0.5">
              Hoje: {todayWeekdayCap}, {displayCurrentDay} de {monthNameLower}{' '}
              <span className="mx-1">·</span>{' '}
              <span className="text-[#B7FF00] font-semibold">
                {countdownLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Faixa de 10 dias */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
          {visibleDays.map((d) => {
            const wd =
              WEEKDAYS_UPPER[new Date(activeYear, activeMonth - 1, d).getDay()];
            const fixOnDay = currentMonthFixtures.find((f) => f.day === d);
            const fixOpp = fixOnDay
              ? CLUBS.find((c) => c.id === fixOnDay.opponent_id) || nextOppClub
              : null;
            const isCurrent = d === displayCurrentDay;
            const isNextMatch = Boolean(
              fixOnDay && nextFixture && fixOnDay.id === nextFixture.id
            );
            const isUnplayedMatch = Boolean(fixOnDay && !fixOnDay.played);
            const isPlayedMatch = Boolean(fixOnDay && fixOnDay.played);
            const isPast = d < displayCurrentDay;
            const isEventHit = rouletteEventDay === d;
            const canClickAdvance =
              !isRollingDays && d > displayCurrentDay && d <= matchDayNum;

            let bgStyle = '#111111';
            let borderStyle = '#1B5E20';
            let weekdayColor = '#A3A3A3';
            let dayNumColor = '#FFFFFF';
            let topBarColor = '#FFFFFF';

            if (isUnplayedMatch) {
              bgStyle = isNextMatch ? '#DC2626' : '#991B1B';
              borderStyle = isCurrent ? '#FFEA00' : '#EF4444';
              weekdayColor = '#FFE4E6';
              dayNumColor = '#FFFFFF';
              topBarColor = '#FFEA00';
            } else if (isCurrent) {
              bgStyle = 'linear-gradient(180deg, #B7FF00 0%, #98E000 100%)';
              borderStyle = '#B7FF00';
              weekdayColor = '#1A1A1A';
              dayNumColor = '#1A1A1A';
              topBarColor = '#1A1A1A';
            } else if (isPast) {
              bgStyle = '#212121';
              borderStyle = '#2E2E2E';
              weekdayColor = '#737373';
              dayNumColor = '#8C8C8C';
            }

            return (
              <button
                key={d}
                type="button"
                disabled={!canClickAdvance}
                onClick={() => {
                  if (canClickAdvance) {
                    if (d === matchDayNum) {
                      onAdvanceToMatchDay();
                    } else {
                      onAdvanceToDay(d);
                    }
                  }
                }}
                title={
                  isUnplayedMatch && fixOpp
                    ? `Dia ${d}: Jogo ${
                        fixOnDay?.is_home ? 'em casa' : 'fora'
                      } vs ${fixOpp.name}`
                    : canClickAdvance
                    ? `Avançar até dia ${d}`
                    : `Dia ${d}`
                }
                className={`relative h-[78px] sm:h-[84px] rounded-xl border p-2 flex flex-col justify-between text-left transition-all select-none ${
                  canClickAdvance
                    ? 'cursor-pointer hover:-translate-y-0.5 hover:border-[#B7FF00]'
                    : 'cursor-default'
                } ${isEventHit ? 'ring-2 ring-[#FFEA00] animate-pulse' : ''}`}
                style={{
                  background: bgStyle,
                  borderColor: borderStyle,
                  boxShadow: isCurrent
                    ? '0 6px 18px rgba(183, 255, 0, 0.3)'
                    : isNextMatch
                    ? '0 6px 18px rgba(220, 38, 38, 0.3)'
                    : undefined,
                }}
              >
                {/* Barra indicadora no topo do dia atual */}
                {isCurrent && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full"
                    style={{ backgroundColor: topBarColor }}
                  />
                )}

                <div className="flex items-center justify-between gap-1 w-full">
                  <span
                    className="text-[10px] font-heading font-bold uppercase tracking-wide"
                    style={{ color: weekdayColor }}
                  >
                    {wd}
                  </span>

                  {isUnplayedMatch && fixOpp && (
                    <ClubCrest club={fixOpp} size={22} />
                  )}
                </div>

                <div
                  className="text-lg sm:text-xl font-heading font-extrabold leading-none"
                  style={{ color: dayNumColor }}
                >
                  {d}
                </div>

                <div className="min-h-[12px] flex items-end">
                  {isUnplayedMatch && fixOnDay && fixOpp ? (
                    <span className="text-[9px] font-heading font-bold uppercase tracking-wide text-[#FFE4E6] truncate w-full">
                      {fixOnDay.is_home
                        ? 'CASA'
                        : `FORA · ${fixOpp.short_name}`}
                    </span>
                  ) : isPlayedMatch && fixOnDay ? (
                    <span
                      className="text-[8px] font-heading font-bold uppercase truncate w-full"
                      style={{
                        color: fixOnDay.won ? '#B7FF00' : '#FFEA00',
                      }}
                    >
                      {fixOnDay.won ? 'VITÓRIA' : 'JOGADO'}
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>

        {/* Visão expandida do mês inteiro ao clicar em CALENDÁRIO > */}
        {showFullMonth && (
          <div
            className="mt-3 pt-3 border-t"
            style={{ borderColor: '#1B5E20' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#B3B3B3]">
                Visão completa de {monthNameFull} ({daysInMonth} dias) — clique em um dia futuro para avançar
              </span>
            </div>
            <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: daysInMonth }, (_, idx) => {
                const d = idx + 1;
                const fixOnDay = currentMonthFixtures.find((f) => f.day === d);
                const fixOpp = fixOnDay
                  ? CLUBS.find((c) => c.id === fixOnDay.opponent_id)
                  : null;
                const isCur = d === displayCurrentDay;
                const isMatch = Boolean(fixOnDay && !fixOnDay.played);
                const canClick =
                  !isRollingDays && d > displayCurrentDay && d <= matchDayNum;

                return (
                  <button
                    key={d}
                    type="button"
                    disabled={!canClick}
                    onClick={() => {
                      if (!canClick) return;
                      if (d === matchDayNum) onAdvanceToMatchDay();
                      else onAdvanceToDay(d);
                    }}
                    className={`rounded-lg px-2 py-1.5 border text-center transition-all flex flex-col items-center justify-center gap-0.5 ${
                      canClick
                        ? 'hover:border-[#B7FF00] cursor-pointer'
                        : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: isMatch
                        ? '#DC2626'
                        : isCur
                        ? '#B7FF00'
                        : d < displayCurrentDay
                        ? '#212121'
                        : '#111111',
                      borderColor: isCur ? '#FFFFFF' : '#1B5E20',
                    }}
                  >
                    <div
                      className="text-[11px] font-heading font-extrabold"
                      style={{ color: isCur && !isMatch ? '#1A1A1A' : '#FFFFFF' }}
                    >
                      {d}
                    </div>
                    {fixOpp ? (
                      <ClubCrest club={fixOpp} size={16} />
                    ) : (
                      <div
                        className="text-[8px] font-heading font-bold truncate"
                        style={{
                          color: isCur ? '#1A1A1A' : '#A3A3A3',
                        }}
                      >
                        {isCur ? 'HOJE' : '·'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* CARD 2: PRÓXIMO JOGO, FORMA FÍSICA, RELAÇÃO COM ELENCO & BOTÕES */}
      <div
        className="rounded-2xl border p-4 sm:p-5 space-y-4 shadow-lg"
        style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
      >
        {/* Pílula da competição + Rodada + Data */}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="px-3 py-1 rounded-full text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#1A1A1A] shadow-sm"
              style={{ backgroundColor: '#FFEA00' }}
            >
              {(nextFixture?.competition || club.league).toUpperCase()}
            </span>
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-[#B3B3B3]">
              RODADA {nextFixture?.round || 1}
            </span>
          </div>

          <div className="text-xs font-heading font-semibold uppercase tracking-wide text-[#B3B3B3] mt-2">
            {matchWeekdayUpper}, {matchDayNum} DE {monthNameUpper}
          </div>
        </div>

        {/* Confronto Casa vs Fora com escudos oficiais e estrelas */}
        <div className="grid grid-cols-11 items-center gap-2 py-1">
          {/* Mandante */}
          <div className="col-span-5 flex flex-col items-start gap-1.5 min-w-0">
            <ClubCrest club={homeClub} size={42} />
            <div className="font-heading font-bold text-sm sm:text-base text-[#FFFFFF] truncate w-full">
              {homeClub.name}
            </div>
            <ClubStars strength={homeClub.strength} />
          </div>

          {/* X central */}
          <div className="col-span-1 flex items-center justify-center">
            <X size={18} className="text-[#FFEA00]" strokeWidth={2.5} />
          </div>

          {/* Visitante */}
          <div className="col-span-5 flex flex-col items-end gap-1.5 min-w-0 text-right">
            <ClubCrest club={awayClub} size={42} />
            <div className="font-heading font-bold text-sm sm:text-base text-[#FFFFFF] truncate w-full">
              {awayClub.name}
            </div>
            <ClubStars strength={awayClub.strength} alignRight />
          </div>
        </div>

        {/* 2 Cards de Status: FORMA FÍSICA & RELAÇÃO COM O ELENCO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Forma Física */}
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: fitnessMeta.cardBg,
              borderColor: fitnessMeta.cardBorder,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: fitnessMeta.iconBg }}
                >
                  <Zap
                    size={18}
                    style={{ color: fitnessMeta.iconColor }}
                    fill={fitnessMeta.iconColor}
                  />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#B3B3B3]">
                    FORMA FÍSICA
                  </span>
                  <span
                    className="block text-sm sm:text-base font-heading font-extrabold truncate"
                    style={{ color: fitnessMeta.textColor }}
                  >
                    {fitnessMeta.label}
                  </span>
                </div>
              </div>

              <span className="text-xs sm:text-sm font-heading font-bold text-[#FFFFFF] shrink-0">
                {displayEnergy}%
              </span>
            </div>

            {/* 4 segmentos */}
            <div className="grid grid-cols-4 gap-1.5 mt-3">
              {[0, 1, 2, 3].map((segIdx) => {
                const segFill = Math.max(
                  0,
                  Math.min(100, ((displayEnergy - segIdx * 25) / 25) * 100)
                );
                return (
                  <div
                    key={segIdx}
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: fitnessMeta.trackBg }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${segFill}%`,
                        backgroundColor: fitnessMeta.barColor,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Relação com o Elenco */}
          <div
            className="rounded-xl border p-3.5"
            style={{
              backgroundColor: squadMeta.cardBg,
              borderColor: squadMeta.cardBorder,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: squadMeta.iconBg }}
                >
                  <Users size={18} style={{ color: squadMeta.iconColor }} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#B3B3B3]">
                    RELAÇÃO COM O ELENCO
                  </span>
                  <span
                    className="block text-sm sm:text-base font-heading font-extrabold truncate"
                    style={{ color: squadMeta.textColor }}
                  >
                    {squadMeta.label}
                  </span>
                </div>
              </div>

              <span className="text-xs sm:text-sm font-heading font-bold text-[#FFFFFF] shrink-0">
                {squadRel}/100
              </span>
            </div>

            <div
              className="h-1.5 rounded-full overflow-hidden mt-3"
              style={{ backgroundColor: squadMeta.trackBg }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${squadRel}%`,
                  backgroundColor: squadMeta.barColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* Bônus de Vestiário */}
        <p className="text-xs sm:text-[13px] text-[#D4D4D4]">
          {squadRel >= 80 ? (
            <>
              <strong className="font-heading font-bold text-[#FFEA00]">
                Vestiário com você:
              </strong>{' '}
              chance de receber um lance a mais na partida.
            </>
          ) : squadRel >= 55 ? (
            <>
              <strong className="font-heading font-bold text-[#B7FF00]">
                Clima positivo no elenco:
              </strong>{' '}
              alcance 80/100 de relação para liberar chance de lance extra na partida.
            </>
          ) : (
            <>
              <strong className="font-heading font-bold text-[#B3B3B3]">
                Vestiário distante:
              </strong>{' '}
              treine ou interaja no InstaFut para melhorar sua moral com o elenco.
            </>
          )}
        </p>

        {/* Status de Banco de Reservas (quando ainda não é titular) */}
        {!isBlockedFromPlaying && !slot.is_starter && (
          <div
            className="rounded-xl border p-3 flex items-start justify-between gap-3"
            style={{
              backgroundColor: '#1E1B10',
              borderColor: '#574B15',
            }}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <GameIcon name="icon-bench" size={24} className="mt-0.5" />
              <div className="min-w-0">
                <div className="font-heading font-extrabold text-xs text-[#FFEA00] uppercase">
                  Você começa no Banco de Reservas
                </div>
                <p className="text-[11px] sm:text-xs text-[#D4D4D4] mt-0.5">
                  {benchInfo.statusLabel}. Se estiver mal ou com OVR baixo, pode ficar o jogo todo no banco.
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[11px] shrink-0">
              {benchInfo.enterChancePct}% entrar
            </span>
          </div>
        )}

        {/* Alertas de Bloqueio (Lesão no DM ou Suspensão por Cartão) */}
        {isBlockedFromPlaying && (
          <div className="space-y-2">
            {isInjured && (
              <div
                className="rounded-xl border p-3.5 flex items-start gap-3"
                style={{
                  backgroundColor: '#261416',
                  borderColor: '#F43F5E',
                }}
              >
                <GameIcon name="icon-injury" size={26} className="mt-0.5" />
                <div className="min-w-0">
                  <div className="font-heading font-extrabold text-xs sm:text-sm text-[#FDA4AF] uppercase">
                    Departamento Médico — Você não pode jogar esta partida
                  </div>
                  <p className="text-xs text-[#F5D0D6] mt-0.5">
                    {slot.injury_reason || 'Lesão ativa em tratamento'}. Você ficará de fora desta rodada para se recuperar da lesão.
                  </p>
                </div>
              </div>
            )}

            {isSuspended && (
              <div
                className="rounded-xl border p-3.5 flex items-start gap-3"
                style={{
                  backgroundColor: isRedSuspension ? '#261416' : '#241F0D',
                  borderColor: isRedSuspension ? '#EF4444' : '#FFEA00',
                }}
              >
                <GameIcon
                  name={isRedSuspension ? 'icon-red-card' : 'icon-yellow-card'}
                  size={26}
                  className="mt-0.5"
                />
                <div className="min-w-0">
                  <div
                    className="font-heading font-extrabold text-xs sm:text-sm uppercase"
                    style={{
                      color: isRedSuspension ? '#FCA5A5' : '#FFEA00',
                    }}
                  >
                    Suspenso — Você não pode jogar esta partida
                  </div>
                  <p className="text-xs text-[#F3EAD0] mt-0.5">
                    {slot.suspension_reason || 'Suspenso por cartão amarelo'}. Você cumprirá suspensão automática na arquibancada nesta rodada.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Botões Principais na paleta oficial */}
        <div className="space-y-2.5 pt-0.5">
          <motion.button
            whileTap={{ scale: 0.99 }}
            type="button"
            disabled={isRollingDays}
            onClick={onAdvanceToMatchDay}
            className="w-full py-3.5 px-5 rounded-xl font-heading font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all hover:brightness-105 disabled:opacity-70"
            style={
              isInjured
                ? {
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    boxShadow: '0 6px 20px rgba(225, 29, 72, 0.28)',
                  }
                : isSuspended
                ? {
                    backgroundColor: '#FFEA00',
                    color: '#1A1A1A',
                    boxShadow: '0 6px 20px rgba(255, 234, 0, 0.24)',
                  }
                : {
                    backgroundColor: '#B7FF00',
                    color: '#1A1A1A',
                    boxShadow: '0 6px 20px rgba(183, 255, 0, 0.25)',
                  }
            }
          >
            {isRollingDays ? (
              <span>
                Avançando calendário · Dia {displayCurrentDay}/{monthShortUpper}...
              </span>
            ) : isInjured ? (
              daysUntilMatch > 0 ? (
                <span>
                  Avançar no DM (Sem jogar · Recuperar lesão){' '}
                  <span className="mx-1 opacity-70">›</span> em {daysUntilMatch}{' '}
                  {daysUntilMatch === 1 ? 'dia' : 'dias'}
                </span>
              ) : (
                <span>
                  Simular rodada no DM (Sem jogar · Recuperar lesão)
                </span>
              )
            ) : isSuspended ? (
              daysUntilMatch > 0 ? (
                <span>
                  Avançar e cumprir suspensão (Sem jogar){' '}
                  <span className="mx-1 opacity-70">›</span> em {daysUntilMatch}{' '}
                  {daysUntilMatch === 1 ? 'dia' : 'dias'}
                </span>
              ) : (
                <span>
                  Cumprir suspensão e simular rodada (Sem jogar)
                </span>
              )
            ) : daysUntilMatch > 0 ? (
              <span>
                Avançar para o dia do jogo <span className="mx-1 opacity-70">›</span>{' '}
                em {daysUntilMatch} {daysUntilMatch === 1 ? 'dia' : 'dias'}
              </span>
            ) : (
              <span>
                Jogar partida hoje <span className="mx-1 opacity-70">›</span>{' '}
                {club.short_name} x {nextOppClub.short_name}
                {displayEnergy < 45 ? ' (Risco de lesão)' : ''}
              </span>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.99 }}
            type="button"
            disabled={isRollingDays || isInjured}
            onClick={onTrainDay}
            className="w-full py-3 px-5 rounded-xl border font-heading font-extrabold text-sm text-[#FFFFFF] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed"
            style={{
              backgroundColor: isInjured ? '#231416' : '#1B5E20',
              borderColor: isInjured ? '#5C232A' : '#2E7D32',
            }}
          >
            <span>
              {isInjured
                ? 'Treinar bloqueado (Lesionado no DM)'
                : 'Treinar (-8% de forma)'}
            </span>
          </motion.button>

          {!isBlockedFromPlaying ? (
            <motion.button
              whileTap={{ scale: 0.99 }}
              type="button"
              disabled={isRollingDays}
              onClick={onSkipMatchToRest}
              className="w-full py-2.5 px-4 rounded-xl border font-heading font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-50"
              style={
                isTired
                  ? {
                      backgroundColor: '#241F0D',
                      borderColor: '#FFEA00',
                      color: '#FFEA00',
                    }
                  : {
                      backgroundColor: '#111111',
                      borderColor: '#2E7D32',
                      color: '#E5E5E5',
                    }
              }
            >
              <span>
                {isTired
                  ? 'Optar por não jogar / Poupar (+35% de forma e evita lesão · Recomendado)'
                  : 'Optar por não jogar esta partida (Poupar · +35% de forma)'}
              </span>
            </motion.button>
          ) : daysUntilMatch > 0 ? (
            <div className="flex items-center justify-center pt-0.5">
              <button
                type="button"
                disabled={isRollingDays}
                onClick={onSkipMatchToRest}
                className="text-[11px] font-heading font-semibold text-[#B3B3B3] hover:text-[#FFEA00] hover:underline underline-offset-4 transition-colors disabled:opacity-50"
              >
                {isInjured
                  ? 'Pular direto e simular partida do DM agora'
                  : 'Pular direto e cumprir suspensão agora'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
