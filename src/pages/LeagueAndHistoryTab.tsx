import React, { useEffect, useMemo, useState } from 'react';
import { PlayerAvatar3D } from '../components/avatar/PlayerAvatar3D';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS, COUNTRIES } from '../data/items/clubsData';
import { resolveClubContinentalCompetition } from '../hooks/useCareerEngine';
import {
  fetchOnlineMultiplayerCareers,
  OnlinePlayerRecord,
} from '../services/supabase';
import { CareerSlot, CountryCode, LeagueStandingRow } from '../types/game';

interface LeagueAndHistoryTabProps {
  slot: CareerSlot;
  onChallengeOnlineFriend?: (friend: OnlinePlayerRecord) => void;
}

const CONMEBOL_CODES: CountryCode[] = ['br', 'ar', 'co', 'cl', 'uy'];
const UEFA_CODES: CountryCode[] = ['en', 'es', 'it', 'de', 'fr', 'pt', 'nl', 'tr'];
const CONCACAF_CODES: CountryCode[] = ['mx', 'us'];
const GROUP_LABELS = ['GRUPO A', 'GRUPO B', 'GRUPO C', 'GRUPO D'];

type SpecialCompetition =
  | 'ONLINE_FRIENDS'
  | 'LIBERTADORES'
  | 'SUL_AMERICANA'
  | 'CHAMPIONS_LEAGUE'
  | 'COPA_AMERICA'
  | 'COPA_DO_MUNDO';

export const LeagueAndHistoryTab: React.FC<LeagueAndHistoryTabProps> = ({
  slot,
  onChallengeOnlineFriend,
}) => {
  const currentClub = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const userNationalTeamCode: CountryCode =
    slot.national_team_code || slot.nationality || 'br';

  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayerRecord[]>([]);
  const [inspectingFriend, setInspectingFriend] =
    useState<OnlinePlayerRecord | null>(null);
  const [loadingOnline, setLoadingOnline] = useState(false);

  const loadOnlinePlayers = () => {
    setLoadingOnline(true);
    fetchOnlineMultiplayerCareers(slot.id)
      .then((list) => {
        setOnlinePlayers(list);
        setLoadingOnline(false);
      })
      .catch(() => setLoadingOnline(false));
  };

  useEffect(() => {
    loadOnlinePlayers();
  }, [slot.id, slot.overall, slot.season_stats.matches]);

  const allLeagueNames = useMemo(() => {
    const set = new Set<string>();
    for (const c of CLUBS) set.add(c.league);
    return Array.from(set);
  }, []);

  const [selectedCompetition, setSelectedCompetition] = useState<string>(
    currentClub.league
  );

  const isSpecialTournament = (
    comp: string
  ): comp is SpecialCompetition => {
    return [
      'ONLINE_FRIENDS',
      'LIBERTADORES',
      'SUL_AMERICANA',
      'CHAMPIONS_LEAGUE',
      'COPA_AMERICA',
      'COPA_DO_MUNDO',
    ].includes(comp);
  };

  const getCompetitionTitle = (comp: string): string => {
    switch (comp) {
      case 'ONLINE_FRIENDS':
        return 'Amigos & Ranking Online (Multiplayer)';
      case 'LIBERTADORES':
        return 'CONMEBOL Libertadores';
      case 'SUL_AMERICANA':
        return 'CONMEBOL Sul-Americana';
      case 'CHAMPIONS_LEAGUE':
        return 'UEFA Champions League';
      case 'COPA_AMERICA':
        return 'Copa América & Eurocopa (Seleções)';
      case 'COPA_DO_MUNDO':
        return 'Copa do Mundo FIFA (Seleções)';
      default:
        return comp;
    }
  };

  const myAssignedContinental =
    slot.continental_competition || resolveClubContinentalCompetition(currentClub);

  // Grupos para Libertadores, Sul-Americana e Champions League
  const clubContinentalGroups = useMemo(() => {
    const playedRounds = Math.min(
      6,
      Math.max(1, Math.floor((slot.league_table[0]?.played || 2) / 2))
    );

    let candidatePool = CLUBS.filter((c) => c.division === 1);

    if (selectedCompetition === 'LIBERTADORES') {
      candidatePool = CLUBS.filter(
        (c) => CONMEBOL_CODES.includes(c.country) && c.division === 1
      ).sort((a, b) => b.strength - a.strength);
    } else if (selectedCompetition === 'SUL_AMERICANA') {
      // Sul-Americana pega os clubes de 7º a 26º de força da América do Sul
      candidatePool = CLUBS.filter(
        (c) => CONMEBOL_CODES.includes(c.country) && c.division === 1
      )
        .sort((a, b) => b.strength - a.strength)
        .slice(6, 26);
    } else if (selectedCompetition === 'CHAMPIONS_LEAGUE') {
      candidatePool = CLUBS.filter(
        (c) => UEFA_CODES.includes(c.country) && c.division === 1
      ).sort((a, b) => b.strength - a.strength);
    }

    const includeUserClub =
      (selectedCompetition === 'LIBERTADORES' &&
        myAssignedContinental === 'CONMEBOL Libertadores') ||
      (selectedCompetition === 'SUL_AMERICANA' &&
        myAssignedContinental === 'CONMEBOL Sul-Americana') ||
      (selectedCompetition === 'CHAMPIONS_LEAGUE' &&
        myAssignedContinental === 'UEFA Champions League');

    const filteredPool = candidatePool.filter((c) => c.id !== currentClub.id);
    const sixteenTeams = includeUserClub
      ? [currentClub, ...filteredPool].slice(0, 16)
      : filteredPool.slice(0, 16);

    return GROUP_LABELS.map((groupName, gIdx) => {
      const slice = sixteenTeams.slice(gIdx * 4, gIdx * 4 + 4);
      const rows: LeagueStandingRow[] = slice
        .map((c, idx) => {
          const w = Math.min(
            playedRounds,
            Math.max(
              0,
              Math.round(((c.strength - 68) / 22) * playedRounds) +
                (idx === 0 ? 1 : 0)
            )
          );
          const d = Math.min(playedRounds - w, idx % 2);
          const l = Math.max(0, playedRounds - w - d);
          const gf = w * 2 + d + (3 - idx);
          const ga = l * 2 + d;
          return {
            club_id: c.id,
            club_name: c.name,
            played: playedRounds,
            won: w,
            drawn: d,
            lost: l,
            goalsFor: gf,
            goalsAgainst: ga,
            points: w * 3 + d,
          };
        })
        .sort(
          (a, b) =>
            b.points - a.points ||
            b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
        );

      return { groupName, rows };
    });
  }, [currentClub, selectedCompetition, slot.league_table]);

  // Grupos de Seleções Nacionais (Copa do Mundo FIFA e Copa América / Eurocopa)
  const nationalTeamsGroups = useMemo(() => {
    const playedRounds = Math.min(
      3,
      Math.max(1, Math.floor((slot.league_table[0]?.played || 3) / 3))
    );

    const orderedCountries = [...COUNTRIES];
    if (selectedCompetition === 'COPA_AMERICA') {
      // Prioriza Américas nos Grupos A e B e Europa nos Grupos C e D
      orderedCountries.sort((a, b) => {
        const aAmer =
          CONMEBOL_CODES.includes(a.code) || CONCACAF_CODES.includes(a.code)
            ? 0
            : 1;
        const bAmer =
          CONMEBOL_CODES.includes(b.code) || CONCACAF_CODES.includes(b.code)
            ? 0
            : 1;
        return aAmer - bAmer;
      });
    }

    return GROUP_LABELS.map((groupName, gIdx) => {
      const slice = orderedCountries.slice(gIdx * 4, gIdx * 4 + 4);
      const rows = slice
        .map((country, idx) => {
          const isPowerhouse = ['br', 'ar', 'fr', 'en', 'es', 'de', 'pt'].includes(
            country.code
          );
          const w = Math.min(
            playedRounds,
            isPowerhouse ? Math.max(1, playedRounds - idx) : Math.max(0, 2 - idx)
          );
          const d = Math.min(playedRounds - w, idx % 2);
          const l = Math.max(0, playedRounds - w - d);
          const gf = w * 2 + d + (isPowerhouse ? 2 : 0);
          const ga = l * 2 + d;
          return {
            code: country.code,
            name: `Seleção ${country.name}`,
            flagUrl: country.flagUrl,
            played: playedRounds,
            won: w,
            drawn: d,
            lost: l,
            goalsFor: gf,
            goalsAgainst: ga,
            points: w * 3 + d,
          };
        })
        .sort(
          (a, b) =>
            b.points - a.points ||
            b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
        );

      return { groupName, rows };
    });
  }, [selectedCompetition, slot.league_table]);

  const displayedLeagueTable: LeagueStandingRow[] = useMemo(() => {
    if (selectedCompetition === currentClub.league) {
      return slot.league_table;
    }
    const playedRounds = slot.league_table[0]?.played || 1;
    const otherClubs = CLUBS.filter((c) => c.league === selectedCompetition);
    return otherClubs
      .map((c, idx) => {
        const w = Math.min(
          playedRounds,
          Math.max(
            0,
            Math.round(((c.strength - 64) / 25) * playedRounds) +
              (idx % 3 === 0 ? 1 : 0)
          )
        );
        const d = Math.min(playedRounds - w, idx % 3);
        const l = Math.max(0, playedRounds - w - d);
        const gf = w * 2 + d;
        const ga = l * 2 + d;
        return {
          club_id: c.id,
          club_name: c.name,
          played: playedRounds,
          won: w,
          drawn: d,
          lost: l,
          goalsFor: gf,
          goalsAgainst: ga,
          points: w * 3 + d,
        };
      })
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst)
      );
  }, [selectedCompetition, currentClub, slot.league_table]);

  // País e Divisão reais da liga exibida (para nunca exibir LIBERTADORES na J1 League do Japão, etc.)
  const displayedLeagueSampleClub = useMemo(() => {
    const firstId = displayedLeagueTable[0]?.club_id;
    return (
      CLUBS.find((c) => c.id === firstId) ||
      CLUBS.find((c) => c.league === selectedCompetition) ||
      currentClub
    );
  }, [displayedLeagueTable, selectedCompetition, currentClub]);

  const displayedCountry = displayedLeagueSampleClub.country;
  const isSecondDivisionSelected = displayedLeagueSampleClub.division === 2;

  const ballonDorList = slot.ballon_dor_history || [];
  const matchLogs = slot.match_history_log || [];

  const getQualificationZone = (rankIndex: number, totalTeams: number) => {
    const pos = rankIndex + 1;
    const isConmebol = CONMEBOL_CODES.includes(displayedCountry);
    const isUefa = UEFA_CODES.includes(displayedCountry);
    const isConcacaf = CONCACAF_CODES.includes(displayedCountry);
    const relegationCount = isConmebol ? 4 : 3;
    const relegationStart = Math.max(totalTeams - relegationCount + 1, 13);

    if (isSecondDivisionSelected) {
      if (pos <= 4) {
        return {
          label: 'ACESSO 1ª DIVISÃO',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos >= relegationStart) {
        return {
          label: 'REBAIXADO',
          badgeClass: 'bg-[#FFEA00]/20 text-[#FFEA00]',
          barColor: '#FFEA00',
        };
      }
      return null;
    }

    // América do Sul (Brasil, Argentina, Colômbia, Chile, Uruguai)
    if (isConmebol) {
      if (pos <= 6) {
        return {
          label: 'LIBERTADORES',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos >= 7 && pos <= 12) {
        return {
          label: 'SUL-AMERICANA',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
    } else if (isUefa) {
      // Europa (Inglaterra, Espanha, Itália, Alemanha, França, Portugal, Holanda, Turquia)
      if (pos <= 4) {
        return {
          label: 'CHAMPIONS LEAGUE',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos >= 5 && pos <= 6) {
        return {
          label: 'EUROPA LEAGUE',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos === 7) {
        return {
          label: 'CONFERENCE',
          badgeClass: 'bg-[#FFEA00]/20 text-[#FFEA00]',
          barColor: '#FFEA00',
        };
      }
    } else if (isConcacaf) {
      // México e EUA
      if (pos <= 4) {
        return {
          label: 'CONCACAF CHAMPIONS',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos >= 5 && pos <= 8) {
        return {
          label: 'LEAGUES CUP',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
    } else {
      // Japão (J1 League - AFC)
      if (pos <= 3) {
        return {
          label: 'AFC CHAMPIONS ELITE',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
      if (pos === 4) {
        return {
          label: 'AFC CHAMPIONS 2',
          badgeClass: 'bg-[#B7FF00]/20 text-[#B7FF00]',
          barColor: '#B7FF00',
        };
      }
    }

    if (pos >= relegationStart) {
      return {
        label: 'REBAIXADO',
        badgeClass: 'bg-[#FFEA00]/20 text-[#FFEA00]',
        barColor: '#FFEA00',
      };
    }
    return null;
  };

  return (
    <div className="space-y-10">
      {/* 1. CABEÇALHO & SELETOR DE COMPETIÇÃO (LIGAS, LIBERTADORES, SUL-AMERICANA, COPA AMÉRICA, COPA DO MUNDO) */}
      <div className="space-y-5 pb-8 border-b-2 border-[#1B5E20]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <GameIcon name="icon-trophy" size={36} />
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              {getCompetitionTitle(selectedCompetition)}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCompetition('ONLINE_FRIENDS');
                loadOnlinePlayers();
              }}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all flex items-center gap-1.5 ${
                selectedCompetition === 'ONLINE_FRIENDS'
                  ? 'bg-[#B7FF00] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] border-2 border-[#B7FF00] text-[#B7FF00]'
              }`}
            >
              <span>Amigos Online ({onlinePlayers.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition(currentClub.league)}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === currentClub.league
                  ? 'bg-[#1B5E20] text-white'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              {currentClub.league}
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition('LIBERTADORES')}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === 'LIBERTADORES'
                  ? 'bg-[#FFEA00] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              Libertadores
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition('SUL_AMERICANA')}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === 'SUL_AMERICANA'
                  ? 'bg-[#B7FF00] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              Sul-Americana
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition('CHAMPIONS_LEAGUE')}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === 'CHAMPIONS_LEAGUE'
                  ? 'bg-[#1B5E20] text-white'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              Champions League
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition('COPA_AMERICA')}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === 'COPA_AMERICA'
                  ? 'bg-[#B7FF00] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              Copa América / Euro
            </button>

            <button
              type="button"
              onClick={() => setSelectedCompetition('COPA_DO_MUNDO')}
              className={`px-3.5 py-2 rounded-xl font-heading font-extrabold text-xs transition-all ${
                selectedCompetition === 'COPA_DO_MUNDO'
                  ? 'bg-[#FFEA00] text-[#1A1A1A]'
                  : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
              }`}
            >
              Copa do Mundo FIFA
            </button>

            <select
              value={
                isSpecialTournament(selectedCompetition)
                  ? ''
                  : selectedCompetition
              }
              onChange={(e) => {
                if (e.target.value) setSelectedCompetition(e.target.value);
              }}
              className="px-3 py-2 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] font-heading font-bold text-xs text-[#FFFFFF]"
            >
              <option value="" disabled>
                Outras Ligas (16 Países)...
              </option>
              {allLeagueNames.map((lg) => (
                <option key={lg} value={lg}>
                  {lg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* LEGENDA DE CLASSIFICAÇÃO ADAPTADA AO PAÍS DA LIGA SELECIONADA */}
        {!isSpecialTournament(selectedCompetition) && (
          <div className="flex flex-wrap items-center gap-5 text-xs font-heading font-bold">
            {isSecondDivisionSelected ? (
              <span className="flex items-center gap-2 text-[#B7FF00]">
                <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                1º ao 4º: Acesso à 1ª Divisão
              </span>
            ) : CONMEBOL_CODES.includes(displayedCountry) ? (
              <>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  1º ao 6º: CONMEBOL Libertadores
                </span>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  7º ao 12º: CONMEBOL Sul-Americana
                </span>
              </>
            ) : UEFA_CODES.includes(displayedCountry) ? (
              <>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  1º ao 4º: UEFA Champions League
                </span>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  5º e 6º: UEFA Europa League
                </span>
              </>
            ) : CONCACAF_CODES.includes(displayedCountry) ? (
              <>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  1º ao 4º: CONCACAF Champions Cup
                </span>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  5º ao 8º: Leagues Cup
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  1º ao 3º: AFC Champions League Elite
                </span>
                <span className="flex items-center gap-2 text-[#B7FF00]">
                  <span className="w-3 h-3 rounded-full bg-[#B7FF00]" />
                  4º: AFC Champions League 2
                </span>
              </>
            )}
            <span className="flex items-center gap-2 text-[#FFEA00]">
              <span className="w-3 h-3 rounded-full bg-[#FFEA00]" />
              Zona de Rebaixamento
            </span>
          </div>
        )}

        {/* VISUALIZAÇÃO 0: AMIGOS & RANKING ONLINE MULTIPLAYER */}
        {selectedCompetition === 'ONLINE_FRIENDS' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#FFFFFF]">
                Todos os atletas criados por você e seus amigos no servidor online aparecem aqui e nos respectivos clubes da liga.
              </p>
              <button
                type="button"
                onClick={loadOnlinePlayers}
                className="px-3.5 py-1.5 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-xs font-heading font-bold text-[#B7FF00]"
              >
                {loadingOnline ? 'Sincronizando...' : 'Atualizar Lista Online'}
              </button>
            </div>

            {inspectingFriend && (
              <div className="p-5 rounded-2xl bg-[#1A1A1A] border-2 border-[#B7FF00] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5">
                  <PlayerAvatar3D
                    appearance={inspectingFriend.slot.appearance_3d}
                    club={
                      CLUBS.find((c) => c.id === inspectingFriend.slot.club_id) ||
                      currentClub
                    }
                    lastName={inspectingFriend.slot.last_name}
                    position={inspectingFriend.slot.position}
                    overall={inspectingFriend.slot.overall}
                    heightClass="h-80"
                  />
                </div>
                <div className="md:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-heading font-extrabold text-[#B7FF00] uppercase block">
                        CONTA: {inspectingFriend.ownerName}
                      </span>
                      <h3 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
                        #{inspectingFriend.slot.appearance_3d.shirtNumber}{' '}
                        {inspectingFriend.slot.first_name}{' '}
                        {inspectingFriend.slot.last_name.toUpperCase()} (
                        {inspectingFriend.slot.overall} OVR)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectingFriend(null)}
                      className="px-3 py-1.5 rounded-xl bg-[#1B5E20] text-xs font-heading font-bold text-[#FFFFFF]"
                    >
                      Fechar 3D
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20]">
                      <span className="text-[11px] text-[#FFFFFF] block">
                        Gols Carreira
                      </span>
                      <strong className="font-heading font-extrabold text-lg text-[#FFEA00]">
                        {inspectingFriend.slot.career_totals?.goals || 0}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20]">
                      <span className="text-[11px] text-[#FFFFFF] block">
                        Assistências
                      </span>
                      <strong className="font-heading font-extrabold text-lg text-[#B7FF00]">
                        {inspectingFriend.slot.career_totals?.assists || 0}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20]">
                      <span className="text-[11px] text-[#FFFFFF] block">
                        Títulos / Bola Ouro
                      </span>
                      <strong className="font-heading font-extrabold text-lg text-[#B7FF00]">
                        {inspectingFriend.slot.career_totals?.trophies || 0} /{' '}
                        {inspectingFriend.slot.career_totals?.ballonDorCount || 0}
                      </strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20]">
                      <span className="text-[11px] text-[#FFFFFF] block">
                        Saldo Bancário
                      </span>
                      <strong className="font-heading font-extrabold text-sm text-[#B7FF00]">
                        R${' '}
                        {(inspectingFriend.slot.balance || 0).toLocaleString(
                          'pt-BR'
                        )}
                      </strong>
                    </div>
                  </div>

                  {!inspectingFriend.isCurrentUser &&
                    onChallengeOnlineFriend && (
                      <button
                        type="button"
                        onClick={() =>
                          onChallengeOnlineFriend(inspectingFriend)
                        }
                        className="w-full py-3.5 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-white font-heading font-extrabold text-sm shadow-blue-glow"
                      >
                        Jogar Partida Ao Vivo Contra{' '}
                        {inspectingFriend.slot.last_name.toUpperCase()}
                      </button>
                    )}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] overflow-hidden">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#1B5E20] text-[#FFFFFF] font-heading uppercase text-xs">
                    <th className="py-3.5 px-4">#</th>
                    <th className="py-3.5 px-4">Atleta & Conta</th>
                    <th className="py-3.5 px-4">Clube & Liga</th>
                    <th className="py-3.5 px-4 text-center">OVR</th>
                    <th className="py-3.5 px-4 text-center">Gols</th>
                    <th className="py-3.5 px-4 text-center">Títulos</th>
                    <th className="py-3.5 px-4 text-right">Ações Online</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B5E20]">
                  {onlinePlayers.map((rec, idx) => {
                    const pClub =
                      CLUBS.find((c) => c.id === rec.slot.club_id) ||
                      currentClub;
                    return (
                      <tr
                        key={rec.slot.id}
                        className={
                          rec.isCurrentUser ? 'bg-[#FFEA00]/15' : ''
                        }
                      >
                        <td className="py-3.5 px-4 font-heading font-extrabold text-[#FFEA00]">
                          {idx + 1}º
                        </td>
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="font-heading font-extrabold text-[#FFFFFF] block">
                              #{rec.slot.appearance_3d?.shirtNumber || 19}{' '}
                              {rec.slot.first_name}{' '}
                              {rec.slot.last_name.toUpperCase()}
                            </span>
                            <span className="text-[11px] text-[#B7FF00] font-heading font-bold">
                              @{rec.ownerName} • {rec.slot.position}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <ClubCrest club={pClub} size={30} />
                            <div>
                              <span className="font-heading font-bold text-[#FFFFFF] block">
                                {pClub.name}
                              </span>
                              <span className="text-[10px] text-[#FFFFFF]">
                                {pClub.league}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-1 rounded-lg bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs">
                            {rec.slot.overall} OVR
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-heading font-extrabold text-[#B7FF00]">
                          {rec.slot.career_totals?.goals || 0}
                        </td>
                        <td className="py-3.5 px-4 text-center font-heading font-bold text-[#FFFFFF]">
                          {rec.slot.career_totals?.trophies || 0}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectingFriend(rec)}
                              className="px-3 py-1.5 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-[#B7FF00] font-heading font-extrabold text-xs"
                            >
                              Ver 3D
                            </button>
                            {!rec.isCurrentUser && onChallengeOnlineFriend && (
                              <button
                                type="button"
                                onClick={() => onChallengeOnlineFriend(rec)}
                                className="px-3 py-1.5 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-white font-heading font-extrabold text-xs"
                              >
                                Desafiar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : /* VISUALIZAÇÃO 1: COPA DO MUNDO FIFA OU COPA AMÉRICA / EUROCOPA (SELEÇÕES COM BANDEIRAS) */
        selectedCompetition === 'COPA_DO_MUNDO' ||
        selectedCompetition === 'COPA_AMERICA' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {nationalTeamsGroups.map((grp) => (
              <div
                key={grp.groupName}
                className="rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] overflow-hidden shadow-lg"
              >
                <div className="px-5 py-3 bg-gradient-to-r from-[#1B5E20] to-[#1A1A1A] border-b border-[#1B5E20] flex items-center justify-between">
                  <span className="font-heading font-extrabold text-sm text-[#B7FF00] tracking-wider">
                    {grp.groupName}
                  </span>
                  <div className="flex items-center gap-5 text-[11px] font-heading font-bold text-[#FFFFFF]">
                    <span className="w-6 text-center">J</span>
                    <span className="w-8 text-center">SG</span>
                    <span className="w-10 text-center text-[#FFEA00]">PTS</span>
                  </div>
                </div>

                <div className="divide-y divide-[#1B5E20]">
                  {grp.rows.map((row, idx) => {
                    const isUserSelecao = row.code === userNationalTeamCode;
                    const sg = row.goalsFor - row.goalsAgainst;
                    const isQualified = idx < 2;

                    return (
                      <div
                        key={row.code}
                        className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                          isUserSelecao
                            ? 'bg-[#FFEA00]/15'
                            : isQualified
                            ? 'bg-[#B7FF00]/5'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full font-heading font-extrabold text-xs flex items-center justify-center shrink-0 ${
                              isQualified
                                ? 'bg-[#B7FF00] text-[#1A1A1A]'
                                : 'bg-[#1B5E20] text-[#FFFFFF]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <img
                            src={row.flagUrl}
                            alt={row.name}
                            className="w-7 h-7 object-contain shrink-0"
                          />
                          <span className="font-heading font-bold text-sm text-[#FFFFFF] truncate">
                            {row.name}
                          </span>
                          {isUserSelecao && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px] shrink-0">
                              SUA SELEÇÃO
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-5 shrink-0 text-xs">
                          <span className="w-6 text-center text-[#FFFFFF] font-medium">
                            {row.played}
                          </span>
                          <span className="w-8 text-center text-[#FFFFFF] font-heading font-bold">
                            {sg > 0 ? `+${sg}` : sg}
                          </span>
                          <span className="w-10 text-center font-heading font-extrabold text-base text-[#FFEA00]">
                            {row.points}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : /* VISUALIZAÇÃO 2: LIBERTADORES, SUL-AMERICANA OU CHAMPIONS LEAGUE (GRUPOS DE CLUBES) */
        selectedCompetition === 'LIBERTADORES' ||
          selectedCompetition === 'SUL_AMERICANA' ||
          selectedCompetition === 'CHAMPIONS_LEAGUE' ? (
          <div className="space-y-5">
            {/* Evolução da Competição até a FINAL */}
            <div className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-heading font-extrabold text-[#B7FF00] uppercase">
                  Evolução até a Final ({slot.current_year})
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[11px]">
                  {(selectedCompetition === 'LIBERTADORES' &&
                    myAssignedContinental === 'CONMEBOL Libertadores') ||
                  (selectedCompetition === 'SUL_AMERICANA' &&
                    myAssignedContinental === 'CONMEBOL Sul-Americana') ||
                  (selectedCompetition === 'CHAMPIONS_LEAGUE' &&
                    myAssignedContinental === 'UEFA Champions League')
                    ? `Seu Clube Disputa: ${
                        slot.continental_stage || 'Fase de Grupos'
                      }`
                    : `Você disputa nesta temporada: ${myAssignedContinental}`}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2 text-center">
                {[
                  'Fase de Grupos',
                  'Oitavas de Final',
                  'Quartas de Final',
                  'Semifinal',
                  'Final',
                ].map((stageLabel, sIdx) => {
                  const stageOrder = [
                    'Fase de Grupos',
                    'Oitavas de Final',
                    'Quartas de Final',
                    'Semifinal',
                    'Final',
                    'Campeão',
                  ];
                  const curIdx = stageOrder.indexOf(
                    slot.continental_stage || 'Fase de Grupos'
                  );
                  const reached = curIdx >= sIdx && !slot.continental_eliminated;
                  const isCur = curIdx === sIdx && !slot.continental_eliminated;

                  return (
                    <div
                      key={stageLabel}
                      className={`py-2 px-1.5 rounded-xl border text-[10px] sm:text-xs font-heading font-extrabold ${
                        isCur
                          ? 'bg-[#B7FF00] border-[#B7FF00] text-[#1A1A1A]'
                          : reached
                          ? 'bg-[#1B5E20] border-[#B7FF00] text-[#FFFFFF]'
                          : 'bg-[#1A1A1A] border-[#1B5E20] text-[#FFFFFF]/60'
                      }`}
                    >
                      {stageLabel}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clubContinentalGroups.map((grp) => (
              <div
                key={grp.groupName}
                className="rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] overflow-hidden shadow-lg"
              >
                <div className="px-5 py-3 bg-gradient-to-r from-[#1B5E20] to-[#1A1A1A] border-b border-[#1B5E20] flex items-center justify-between">
                  <span className="font-heading font-extrabold text-sm text-[#FFEA00] tracking-wider">
                    {grp.groupName}
                  </span>
                  <div className="flex items-center gap-5 text-[11px] font-heading font-bold text-[#FFFFFF]">
                    <span className="w-6 text-center">J</span>
                    <span className="w-8 text-center">SG</span>
                    <span className="w-10 text-center text-[#FFEA00]">PTS</span>
                  </div>
                </div>

                <div className="divide-y divide-[#1B5E20]">
                  {grp.rows.map((row, idx) => {
                    const rowClub =
                      CLUBS.find((c) => c.id === row.club_id) || currentClub;
                    const isUserClub = row.club_id === slot.club_id;
                    const sg = row.goalsFor - row.goalsAgainst;
                    const isQualified = idx < 2;

                    return (
                      <div
                        key={row.club_id}
                        className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                          isUserClub
                            ? 'bg-[#FFEA00]/15'
                            : isQualified
                            ? 'bg-[#B7FF00]/5'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full font-heading font-extrabold text-xs flex items-center justify-center shrink-0 ${
                              isQualified
                                ? 'bg-[#B7FF00] text-[#1A1A1A]'
                                : 'bg-[#1B5E20] text-[#FFFFFF]'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <ClubCrest club={rowClub} size={32} />
                          <span className="font-heading font-bold text-sm text-[#FFFFFF] truncate">
                            {row.club_name}
                          </span>
                          {isUserClub && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px] shrink-0">
                              VOCÊ
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-5 shrink-0 text-xs">
                          <span className="w-6 text-center text-[#FFFFFF] font-medium">
                            {row.played}
                          </span>
                          <span className="w-8 text-center text-[#FFFFFF] font-heading font-bold">
                            {sg > 0 ? `+${sg}` : sg}
                          </span>
                          <span className="w-10 text-center font-heading font-extrabold text-base text-[#FFEA00]">
                            {row.points}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            </div>
          </div>
        ) : (
          /* VISUALIZAÇÃO 3: TABELA DE LIGA NACIONAL (PONTOS CORRIDOS) */
          <div className="rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] overflow-hidden">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#1B5E20] text-[#FFFFFF] font-heading uppercase text-xs">
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Clube</th>
                  <th className="py-3.5 px-4">Classificação</th>
                  <th className="py-3.5 px-4 text-center">J</th>
                  <th className="py-3.5 px-4 text-center">V</th>
                  <th className="py-3.5 px-4 text-center">SG</th>
                  <th className="py-3.5 px-4 text-center text-[#FFEA00]">
                    PTS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1B5E20]">
                {displayedLeagueTable.map((row, idx) => {
                  const rowClub =
                    CLUBS.find((c) => c.id === row.club_id) || currentClub;
                  const isUserClub = row.club_id === slot.club_id;
                  const sg = row.goalsFor - row.goalsAgainst;
                  const zone = getQualificationZone(
                    idx,
                    displayedLeagueTable.length
                  );

                  return (
                    <tr
                      key={row.club_id}
                      className={isUserClub ? 'bg-[#FFEA00]/15' : ''}
                    >
                      <td
                        className="py-3 px-4 font-heading font-extrabold text-[#FFFFFF]"
                        style={{
                          borderLeft: zone
                            ? `4px solid ${zone.barColor}`
                            : '4px solid transparent',
                        }}
                      >
                        {idx + 1}º
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <ClubCrest club={rowClub} size={30} />
                          <span className="font-heading font-bold text-[#FFFFFF]">
                            {row.club_name}
                          </span>
                          {isUserClub && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px]">
                              VOCÊ
                            </span>
                          )}
                          {onlinePlayers
                            .filter(
                              (op) =>
                                !op.isCurrentUser &&
                                op.slot.club_id === row.club_id
                            )
                            .map((friend) => (
                              <button
                                key={friend.slot.id}
                                type="button"
                                onClick={() => {
                                  setSelectedCompetition('ONLINE_FRIENDS');
                                  setInspectingFriend(friend);
                                }}
                                className="px-2.5 py-0.5 rounded-full bg-[#B7FF00] text-[#1A1A1A] font-heading font-extrabold text-[10px] hover:scale-105 transition-transform"
                              >
                                AMIGO: #{friend.slot.appearance_3d.shirtNumber}{' '}
                                {friend.slot.last_name.toUpperCase()} (
                                {friend.slot.overall} OVR)
                              </button>
                            ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {zone && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-heading font-extrabold text-[10px] ${zone.badgeClass}`}
                          >
                            {zone.label}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-[#FFFFFF]">
                        {row.played}
                      </td>
                      <td className="py-3 px-4 text-center text-[#B7FF00] font-bold">
                        {row.won}
                      </td>
                      <td className="py-3 px-4 text-center font-heading font-bold text-[#FFFFFF]">
                        {sg > 0 ? `+${sg}` : sg}
                      </td>
                      <td className="py-3 px-4 text-center font-heading font-extrabold text-base text-[#FFEA00]">
                        {row.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. BOLA DE OURO */}
      <div className="space-y-4 pb-8 border-b-2 border-[#1B5E20]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GameIcon name="icon-overall" size={34} />
            <h3 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
              Bola de Ouro
            </h3>
          </div>
          <span className="font-heading font-extrabold text-xs text-[#1A1A1A] bg-[#FFEA00] px-4 py-1.5 rounded-full">
            Vencidas: {slot.career_totals.ballonDorCount || 0}
          </span>
        </div>

        {ballonDorList.length === 0 ? (
          <p className="text-sm text-[#FFFFFF]">
            Resultado anual em Dezembro.
          </p>
        ) : (
          <div className="divide-y divide-[#1B5E20]">
            {ballonDorList.map((bd) => (
              <div
                key={bd.year}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <GameIcon name="icon-trophy" size={30} />
                  <div>
                    <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                      {bd.year}: {bd.winner_name} ({bd.winner_club})
                    </h4>
                    <p className="text-xs text-[#FFFFFF]">
                      2º: {bd.runner_up_name} • 3º: {bd.third_place_name}
                    </p>
                  </div>
                </div>
                <span className="font-heading font-extrabold text-xs text-[#FFEA00]">
                  {bd.user_won ? 'CAMPEÃO!' : `${bd.user_rank}º Lugar`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. PLACARES DAS PARTIDAS */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <GameIcon name="icon-ball" size={32} />
          <h3 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
            Placares & Gols
          </h3>
        </div>

        {matchLogs.length === 0 ? (
          <p className="text-sm text-[#FFFFFF]">Sem partidas jogadas.</p>
        ) : (
          <div className="divide-y divide-[#1B5E20]">
            {matchLogs.map((m) => {
              const hClub =
                CLUBS.find((c) => c.id === m.home_club_id) || currentClub;
              const aClub =
                CLUBS.find((c) => c.id === m.away_club_id) || currentClub;

              return (
                <div
                  key={m.id}
                  className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <span className="text-xs font-heading font-bold text-[#B7FF00] md:w-36">
                    Rod. {m.round} • {m.dateLabel}
                  </span>

                  <div className="flex-1 grid grid-cols-3 items-start gap-3 text-center">
                    <div className="flex flex-col items-end text-right">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                          {m.home_club_name}
                        </span>
                        <ClubCrest club={hClub} size={28} />
                      </div>
                      {m.home_scorers.map((s, i) => (
                        <div key={i} className="text-[11px] text-[#B7FF00]">
                          {s}
                        </div>
                      ))}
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
                      {m.away_scorers.map((s, i) => (
                        <div key={i} className="text-[11px] text-[#FFFFFF]">
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>

                  <span className="font-heading font-extrabold text-xs text-[#FFEA00] md:w-20 text-right">
                    {m.user_rating > 0 ? `Nota ${m.user_rating}` : 'Poupado'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
