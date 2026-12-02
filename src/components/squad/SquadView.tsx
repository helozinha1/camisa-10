import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  CLUBS,
  getClubCoachProfile,
  getRealPlayersForClub,
} from '../../data/items/clubsData';
import {
  fetchLiveClubSquadFromApi,
  getClubRosterSource,
  getGuaranteedRealPlayerPhoto,
  RosterSource,
} from '../../services/footballApiService';
import { CareerSlot, RealPlayer } from '../../types/game';
import { ClubCrest } from '../ui/ClubCrest';
import { GameIcon } from '../ui/GameIcon';
import {
  computeSquadWithDynamicStarter,
  SquadDisplayPlayer,
} from './squadLogic';

interface SquadViewProps {
  slot: CareerSlot;
}

export const SquadView: React.FC<SquadViewProps> = ({ slot }) => {
  const userClub = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const [selectedLeague, setSelectedLeague] = useState<string>(userClub.league);
  const [selectedClubId, setSelectedClubId] = useState<string>(userClub.id);
  const [livePlayers, setLivePlayers] = useState<RealPlayer[]>([]);
  const [loadingApi, setLoadingApi] = useState<boolean>(false);
  const [rosterSource, setRosterSource] = useState<RosterSource>(
    getClubRosterSource(userClub.id)
  );

  // Sincroniza clube selecionado caso o jogador troque de clube por transferência
  useEffect(() => {
    setSelectedLeague(userClub.league);
    setSelectedClubId(userClub.id);
  }, [userClub.id, userClub.league]);

  const allLeagues = useMemo(() => {
    const set = new Set<string>();
    for (const c of CLUBS) set.add(c.league);
    return Array.from(set);
  }, []);

  const clubsInSelectedLeague = useMemo(
    () =>
      CLUBS.filter((c) => c.league === selectedLeague).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    [selectedLeague]
  );

  const inspectedClub =
    CLUBS.find((c) => c.id === selectedClubId) || userClub;
  const isViewingOwnClub = inspectedClub.id === userClub.id;
  const coachProfile = getClubCoachProfile(inspectedClub);

  const loadClubRoster = (clubId: string, force = false) => {
    let active = true;
    setLoadingApi(true);
    fetchLiveClubSquadFromApi(clubId, force)
      .then((roster) => {
        if (!active) return;
        setLivePlayers(roster);
        setRosterSource(getClubRosterSource(clubId));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingApi(false);
      });
    return () => {
      active = false;
    };
  };

  useEffect(() => {
    setLivePlayers([]);
    return loadClubRoster(inspectedClub.id, false);
  }, [inspectedClub.id]);

  // Para o próprio clube, integra o jogador do usuário na disputa por titularidade;
  // Para qualquer outro clube, mostra o elenco oficial real daquele time vindo da API!
  const ownClubSquad = isViewingOwnClub
    ? computeSquadWithDynamicStarter(
        slot,
        livePlayers.length >= 11 ? livePlayers : undefined
      )
    : null;

  const otherClubRoster: SquadDisplayPlayer[] = useMemo(() => {
    if (isViewingOwnClub) return [];
    const base =
      livePlayers.length >= 11
        ? livePlayers
        : getRealPlayersForClub(inspectedClub.id);
    return base.map((p) => ({ ...p, isUserPlayer: false }));
  }, [isViewingOwnClub, livePlayers, inspectedClub.id]);

  const startersList: SquadDisplayPlayer[] = isViewingOwnClub
    ? ownClubSquad!.starters
    : otherClubRoster.filter((p) => p.is_starter).slice(0, 11);

  const reservesList: SquadDisplayPlayer[] = isViewingOwnClub
    ? ownClubSquad!.reserves
    : otherClubRoster.filter((p) => !p.is_starter);

  const sourceBadgeLabel = loadingApi
    ? 'Sincronizando elenco oficial na API...'
    : rosterSource === 'espn_live'
    ? 'API Oficial ESPN • Ao Vivo'
    : rosterSource === 'thesportsdb_live'
    ? 'API TheSportsDB • Ao Vivo'
    : 'Elenco Oficial';

  const renderPlayerRow = (player: SquadDisplayPlayer, idx: number) => {
    const photoUrl =
      player.photo_url || getGuaranteedRealPlayerPhoto(player.name, idx);

    return (
      <div
        key={player.id}
        className={`flex items-center justify-between gap-3 py-3 px-3 sm:px-4 border-b border-[#1B5E20] transition-all ${
          player.isUserPlayer
            ? 'bg-[#FFEA00]/15 rounded-xl'
            : player.displacedToBenchByUser
            ? 'bg-[#1B5E20]/20 rounded-xl'
            : 'hover:bg-[#161616]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
            <img
              src={photoUrl}
              alt={player.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  getGuaranteedRealPlayerPhoto(player.name, idx + 1);
              }}
              className="w-11 h-11 object-contain drop-shadow-sm rounded-full"
            />
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-[#1B5E20] text-white font-heading font-extrabold text-[10px] rounded-md">
              #{player.shirt_number}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {player.nationality_flag && (
                <img
                  src={player.nationality_flag}
                  alt="País"
                  className="w-4 h-4 object-contain shrink-0"
                />
              )}
              <span className="font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF] truncate">
                {player.name}
              </span>
              {player.isUserPlayer && (
                <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px]">
                  VOCÊ
                </span>
              )}
            </div>
            <div className="text-xs text-[#B3B3B3]">
              {player.position} • {player.age} anos
            </div>
          </div>
        </div>

        <span
          className={`font-heading font-extrabold text-xs sm:text-sm shrink-0 px-2.5 py-1 rounded-lg ${
            player.overall >= 78
              ? 'text-[#1A1A1A] bg-[#FFEA00]'
              : 'text-[#B7FF00] bg-[#161616] border border-[#1B5E20]'
          }`}
        >
          {player.overall} OVR
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Barra de Exploração de Elencos Oficiais por Liga e Clube + Status da API */}
      <div
        className="rounded-2xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedLeague}
            onChange={(e) => {
              const nextLeague = e.target.value;
              setSelectedLeague(nextLeague);
              const firstClub = CLUBS.find((c) => c.league === nextLeague);
              if (firstClub) setSelectedClubId(firstClub.id);
            }}
            aria-label="Selecionar liga"
            className="px-3 py-2 rounded-xl bg-[#111111] border border-[#1B5E20] text-xs font-heading font-bold text-[#FFFFFF] max-w-full"
          >
            {allLeagues.map((lg) => (
              <option key={lg} value={lg}>
                {lg}
              </option>
            ))}
          </select>

          <select
            value={inspectedClub.id}
            onChange={(e) => setSelectedClubId(e.target.value)}
            aria-label="Selecionar clube"
            className="px-3 py-2 rounded-xl bg-[#111111] border border-[#1B5E20] text-xs font-heading font-bold text-[#B7FF00] max-w-full"
          >
            {clubsInSelectedLeague.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.id === userClub.id ? '(Seu Clube)' : ''}
              </option>
            ))}
          </select>

          {!isViewingOwnClub && (
            <button
              type="button"
              onClick={() => {
                setSelectedLeague(userClub.league);
                setSelectedClubId(userClub.id);
              }}
              className="px-3 py-2 rounded-xl bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs"
            >
              Voltar ao Meu Clube
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="px-3 py-1.5 rounded-full text-[11px] font-heading font-extrabold border"
            style={{
              backgroundColor:
                rosterSource === 'espn_live' && !loadingApi
                  ? '#122615'
                  : '#1A1A1A',
              borderColor:
                rosterSource === 'espn_live' && !loadingApi
                  ? '#B7FF00'
                  : '#1B5E20',
              color:
                rosterSource === 'espn_live' && !loadingApi
                  ? '#B7FF00'
                  : '#FFEA00',
            }}
          >
            {sourceBadgeLabel}
          </span>

          <button
            type="button"
            disabled={loadingApi}
            onClick={() => loadClubRoster(inspectedClub.id, true)}
            className="px-3 py-1.5 rounded-xl bg-[#1B5E20] hover:brightness-110 text-[#FFFFFF] font-heading font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 transition-all"
            title="Forçar sincronização do elenco oficial na API ESPN"
          >
            <RefreshCw
              size={13}
              className={loadingApi ? 'animate-spin' : ''}
            />
            <span>Atualizar API</span>
          </button>
        </div>
      </div>

      {/* Cabeçalho do Clube + Técnico Oficial + Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1B5E20]">
        <div className="flex items-center gap-4">
          <ClubCrest club={inspectedClub} size={56} />
          <div>
            <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
              {inspectedClub.league}
            </span>
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#FFFFFF]">
              {inspectedClub.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-3">
            <img
              src={coachProfile.photoUrl}
              alt={coachProfile.name}
              className="w-12 h-12 rounded-2xl object-cover border-2 border-[#B7FF00] shrink-0"
            />
            <div>
              <span className="text-[10px] font-heading font-bold text-[#B3B3B3] uppercase block">
                Técnico Oficial
              </span>
              <span className="font-heading font-extrabold text-sm text-[#FFFFFF] block">
                {coachProfile.name}
              </span>
            </div>
          </div>

          {isViewingOwnClub && ownClubSquad && (
            <span
              className={`px-3.5 py-1.5 rounded-xl font-heading font-extrabold text-xs ${
                ownClubSquad.userIsStarter
                  ? 'bg-[#B7FF00]/20 text-[#B7FF00] border border-[#B7FF00]'
                  : 'bg-[#FFEA00]/20 text-[#FFEA00] border border-[#FFEA00]'
              }`}
            >
              {ownClubSquad.userIsStarter
                ? 'TITULAR'
                : `RESERVA (Meta: ${ownClubSquad.minStarterOverallInPosition} OVR)`}
            </span>
          )}
        </div>
      </div>

      {/* 11 Titulares & Reservas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
        <div>
          <div className="flex items-center justify-between pb-3 border-b-2 border-[#B7FF00]">
            <div className="flex items-center gap-2.5">
              <GameIcon name="icon-squad" size={28} />
              <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                11 Titulares ({startersList.length})
              </h3>
            </div>
          </div>
          <div className="divide-y divide-[#1B5E20]">
            {startersList.map((p, i) => renderPlayerRow(p, i))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between pb-3 border-b-2 border-[#FFEA00]">
            <div className="flex items-center gap-2.5">
              <GameIcon name="icon-bench" size={28} />
              <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                Reservas ({reservesList.length})
              </h3>
            </div>
          </div>
          <div className="divide-y divide-[#1B5E20]">
            {reservesList.map((p, i) => renderPlayerRow(p, i + 11))}
          </div>
        </div>
      </div>
    </div>
  );
};
