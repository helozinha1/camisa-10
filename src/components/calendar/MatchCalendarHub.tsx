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
import { MONTH_NAMES } from '../../hooks/useCareerEngine';
import { CalendarFixture, CareerSlot, Club } from '../../types/game';
import { ClubCrest } from '../ui/ClubCrest';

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
      cardBg: '#26141B',
      cardBorder: '#572230',
      iconBg: '#3A1B26',
      iconColor: '#FB7185',
      trackBg: '#3D202A',
    };
  }
  if (energy >= 80) {
    return {
      label: 'Ótima forma',
      textColor: '#26D068',
      barColor: '#26D068',
      cardBg: '#0E2023',
      cardBorder: '#1D4942',
      iconBg: '#163538',
      iconColor: '#6EE7B7',
      trackBg: '#1B383B',
    };
  }
  if (energy >= 60) {
    return {
      label: 'Boa forma',
      textColor: '#4ADE80',
      barColor: '#4ADE80',
      cardBg: '#102122',
      cardBorder: '#234C3E',
      iconBg: '#18362D',
      iconColor: '#86EFAC',
      trackBg: '#1E3A32',
    };
  }
  if (energy >= 40) {
    return {
      label: 'Cansado',
      textColor: '#F5B429',
      barColor: '#F5B429',
      cardBg: '#231D14',
      cardBorder: '#523F1E',
      iconBg: '#362B1A',
      iconColor: '#FCD34D',
      trackBg: '#3B3020',
    };
  }
  return {
    label: 'Exausto',
    textColor: '#F43F5E',
    barColor: '#F43F5E',
    cardBg: '#26141B',
    cardBorder: '#572230',
    iconBg: '#3A1B26',
    iconColor: '#FB7185',
    trackBg: '#3D202A',
  };
}

function getSquadRelationMeta(value: number) {
  if (value >= 85) {
    return {
      label: 'Excelente',
      textColor: '#F5B429',
      barColor: '#F5B429',
      cardBg: '#221C16',
      cardBorder: '#4D3B22',
      iconBg: '#33291E',
      trackBg: '#3A2F22',
    };
  }
  if (value >= 65) {
    return {
      label: 'Muito boa',
      textColor: '#FBBF24',
      barColor: '#FBBF24',
      cardBg: '#211B16',
      cardBorder: '#4A3A24',
      iconBg: '#32281F',
      trackBg: '#382E24',
    };
  }
  if (value >= 45) {
    return {
      label: 'Boa',
      textColor: '#A3A8C8',
      barColor: '#6D70F8',
      cardBg: '#181A2E',
      cardBorder: '#2E3254',
      iconBg: '#242744',
      trackBg: '#282C4A',
    };
  }
  return {
    label: 'Tensa',
    textColor: '#FB7185',
    barColor: '#F43F5E',
    cardBg: '#26141B',
    cardBorder: '#572230',
    iconBg: '#3A1B26',
    trackBg: '#3D202A',
  };
}

const ClubMiniTag: React.FC<{ club: Club }> = ({ club }) => {
  const topColor = club.primary_color || '#3B82F6';
  const bottomColor =
    club.secondary_color && club.secondary_color !== topColor
      ? club.secondary_color
      : club.accent_color || '#1D4ED8';

  return (
    <span
      className="inline-flex items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-heading font-extrabold tracking-wide text-[#FFFFFF] shadow-sm border border-[#FFFFFF]/20 shrink-0"
      style={{
        background: `linear-gradient(180deg, ${topColor} 52%, ${bottomColor} 52%)`,
        textShadow: '0 1px 2px rgba(0,0,0,0.85)',
      }}
    >
      {club.short_name}
    </span>
  );
};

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
            className={filled ? 'text-[#6D70F8]' : 'text-[#2B2E4B]'}
            fill={filled ? '#6D70F8' : '#2B2E4B'}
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
  const fitnessMeta = getFitnessMeta(displayEnergy, isInjured);
  const squadRel = Math.max(0, Math.min(100, slot.attributes.relacao_elenco ?? 50));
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
        style={{ backgroundColor: '#141528', borderColor: '#252745' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3.5">
          <button
            type="button"
            onClick={() => setShowFullMonth((v) => !v)}
            className="flex items-center gap-1.5 text-sm sm:text-base font-heading font-extrabold uppercase tracking-wide text-[#FFFFFF] hover:text-[#818CF8] transition-colors"
            title="Ver mês completo"
          >
            <span>CALENDÁRIO</span>
            {showFullMonth ? (
              <ChevronDown size={16} className="text-[#8E93B5]" />
            ) : (
              <ChevronRight size={16} className="text-[#8E93B5]" />
            )}
          </button>

          <div className="text-right">
            <div className="text-xs sm:text-sm font-heading font-extrabold uppercase tracking-wider text-[#FFFFFF]">
              {monthNameUpper} {activeYear}
            </div>
            <div className="text-[11px] sm:text-xs font-medium text-[#8E93B5] mt-0.5">
              Hoje: {todayWeekdayCap}, {displayCurrentDay} de {monthNameLower}{' '}
              <span className="mx-1">·</span> {countdownLabel}
            </div>
          </div>
        </div>

        {/* Faixa de 10 dias */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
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

            // Estilo dinâmico por estado do dia
            let bgStyle = '#0D0E1C';
            let borderStyle = '#1E2038';
            let weekdayColor = '#8E93B5';
            let dayNumColor = '#FFFFFF';

            if (isUnplayedMatch) {
              bgStyle = isNextMatch ? '#E52B25' : '#B91C1C';
              borderStyle = isCurrent ? '#FFFFFF' : '#EF4444';
              weekdayColor = '#FFE4E6';
              dayNumColor = '#FFFFFF';
            } else if (isCurrent) {
              bgStyle = 'linear-gradient(180deg, #6B6EFB 0%, #585CE5 100%)';
              borderStyle = '#818CF8';
              weekdayColor = '#E0E7FF';
              dayNumColor = '#FFFFFF';
            } else if (isPast) {
              bgStyle = '#22243B';
              borderStyle = '#2D304D';
              weekdayColor = '#747999';
              dayNumColor = '#8E93B5';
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
                    ? 'cursor-pointer hover:-translate-y-0.5 hover:brightness-110'
                    : 'cursor-default'
                } ${isEventHit ? 'ring-2 ring-[#F5B429] animate-pulse' : ''}`}
                style={{
                  background: bgStyle,
                  borderColor: borderStyle,
                  boxShadow: isCurrent
                    ? '0 8px 20px rgba(93, 97, 236, 0.35)'
                    : isNextMatch
                    ? '0 8px 20px rgba(229, 43, 37, 0.28)'
                    : undefined,
                }}
              >
                {/* Barra branca no topo do dia atual */}
                {isCurrent && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full"
                    style={{ backgroundColor: '#FFFFFF' }}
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
                    <span
                      className="px-1.5 py-[1px] rounded text-[8px] font-heading font-extrabold uppercase text-[#FFFFFF] leading-tight border border-[#FFFFFF]/25"
                      style={{
                        background: `linear-gradient(180deg, ${
                          fixOpp.primary_color || '#1D4ED8'
                        } 50%, ${
                          fixOpp.secondary_color ||
                          fixOpp.accent_color ||
                          '#DC2626'
                        } 50%)`,
                        textShadow: '0 1px 2px rgba(0,0,0,0.85)',
                      }}
                    >
                      {fixOpp.short_name}
                    </span>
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
                        color: fixOnDay.won ? '#4ADE80' : '#FBBF24',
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
            style={{ borderColor: '#252745' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#8E93B5]">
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
                    className={`rounded-lg px-2 py-1.5 border text-center transition-all ${
                      canClick ? 'hover:brightness-125 cursor-pointer' : 'cursor-default'
                    }`}
                    style={{
                      backgroundColor: isMatch
                        ? '#E52B25'
                        : isCur
                        ? '#5D61EC'
                        : d < displayCurrentDay
                        ? '#22243B'
                        : '#0D0E1C',
                      borderColor: isCur ? '#FFFFFF' : '#262847',
                    }}
                  >
                    <div className="text-[11px] font-heading font-extrabold text-[#FFFFFF]">
                      {d}
                    </div>
                    <div className="text-[8px] font-heading font-bold text-[#E2E8F0] truncate">
                      {fixOpp ? fixOpp.short_name : isCur ? 'HOJE' : '·'}
                    </div>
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
        style={{ backgroundColor: '#141528', borderColor: '#252745' }}
      >
        {/* Pílula da competição + Rodada + Data */}
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="px-3 py-1 rounded-full text-[11px] font-heading font-extrabold uppercase tracking-wider text-[#FFFFFF] shadow-sm"
              style={{
                background: 'linear-gradient(90deg, #EA580C 0%, #EF4444 100%)',
              }}
            >
              {(nextFixture?.competition || club.league).toUpperCase()}
            </span>
            <span className="text-xs font-heading font-bold uppercase tracking-wider text-[#8E93B5]">
              RODADA {nextFixture?.round || 1}
            </span>
          </div>

          <div className="text-xs font-heading font-semibold uppercase tracking-wide text-[#8E93B5] mt-2">
            {matchWeekdayUpper}, {matchDayNum} DE {monthNameUpper}
          </div>
        </div>

        {/* Confronto Casa vs Fora com estrelas */}
        <div className="grid grid-cols-11 items-center gap-2 py-1">
          {/* Mandante */}
          <div className="col-span-5 flex flex-col items-start gap-1.5 min-w-0">
            <div className="flex items-center gap-2">
              <ClubCrest club={homeClub} size={30} />
              <ClubMiniTag club={homeClub} />
            </div>
            <div className="font-heading font-bold text-sm sm:text-base text-[#FFFFFF] truncate w-full">
              {homeClub.name}
            </div>
            <ClubStars strength={homeClub.strength} />
          </div>

          {/* X central */}
          <div className="col-span-1 flex items-center justify-center">
            <X size={18} className="text-[#6F7496]" strokeWidth={2.5} />
          </div>

          {/* Visitante */}
          <div className="col-span-5 flex flex-col items-end gap-1.5 min-w-0 text-right">
            <div className="flex items-center gap-2 justify-end">
              <ClubMiniTag club={awayClub} />
              <ClubCrest club={awayClub} size={30} />
            </div>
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
                  <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#8E93B5]">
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

              <span className="text-xs sm:text-sm font-heading font-bold text-[#9CA3C4] shrink-0">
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
                  <Users size={18} className="text-[#A78BFA]" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-heading font-bold uppercase tracking-wider text-[#8E93B5]">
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

              <span className="text-xs sm:text-sm font-heading font-bold text-[#9CA3C4] shrink-0">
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
        <p className="text-xs sm:text-[13px] text-[#B4B9D4]">
          {squadRel >= 80 ? (
            <>
              <strong className="font-heading font-bold text-[#F5B429]">
                Vestiário com você:
              </strong>{' '}
              chance de receber um lance a mais na partida.
            </>
          ) : squadRel >= 55 ? (
            <>
              <strong className="font-heading font-bold text-[#A78BFA]">
                Clima positivo no elenco:
              </strong>{' '}
              alcance 80/100 de relação para liberar chance de lance extra na partida.
            </>
          ) : (
            <>
              <strong className="font-heading font-bold text-[#8E93B5]">
                Vestiário distante:
              </strong>{' '}
              treine ou interaja no InstaFut para melhorar sua moral com o elenco.
            </>
          )}
        </p>

        {/* Botões Principais */}
        <div className="space-y-2.5 pt-0.5">
          <motion.button
            whileTap={{ scale: 0.99 }}
            type="button"
            disabled={isRollingDays}
            onClick={onAdvanceToMatchDay}
            className="w-full py-3.5 px-5 rounded-xl font-heading font-bold text-sm sm:text-base text-[#FFFFFF] flex items-center justify-center gap-2 transition-all disabled:opacity-70"
            style={{
              background: 'linear-gradient(90deg, #5D61EC 0%, #5256DF 100%)',
              boxShadow: '0 6px 24px rgba(93, 97, 236, 0.35)',
            }}
          >
            {isRollingDays ? (
              <span>
                Avançando calendário · Dia {displayCurrentDay}/{monthShortUpper}...
              </span>
            ) : daysUntilMatch > 0 ? (
              <span>
                Avançar para o dia do jogo <span className="mx-1 opacity-80">›</span>{' '}
                em {daysUntilMatch} {daysUntilMatch === 1 ? 'dia' : 'dias'}
              </span>
            ) : (
              <span>
                Jogar partida hoje <span className="mx-1 opacity-80">›</span>{' '}
                {club.short_name} x {nextOppClub.short_name}
              </span>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.99 }}
            type="button"
            disabled={isRollingDays}
            onClick={onTrainDay}
            className="w-full py-3 px-5 rounded-xl border font-heading font-bold text-sm text-[#FFFFFF] flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-50"
            style={{
              backgroundColor: '#1E2038',
              borderColor: '#2F3356',
            }}
          >
            <span>Treinar (-8% de forma)</span>
          </motion.button>

          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              disabled={isRollingDays}
              onClick={onSkipMatchToRest}
              className="text-[11px] font-heading font-semibold text-[#8E93B5] hover:text-[#FFFFFF] hover:underline underline-offset-4 transition-colors disabled:opacity-50"
            >
              Poupar nesta partida (+35% de forma e evita lesão)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
