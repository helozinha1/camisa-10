import React, { useEffect, useState } from 'react';
import { CLUBS, getClubCoachProfile } from '../../data/items/clubsData';
import {
  fetchLiveClubSquadFromApi,
  getGuaranteedRealPlayerPhoto,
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
  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const coachProfile = getClubCoachProfile(club);
  const [livePlayers, setLivePlayers] = useState<RealPlayer[]>([]);

  useEffect(() => {
    let active = true;
    fetchLiveClubSquadFromApi(club.id)
      .then((roster) => {
        if (!active) return;
        setLivePlayers(roster);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [club.id]);

  const squad = computeSquadWithDynamicStarter(
    slot,
    livePlayers.length >= 11 ? livePlayers : undefined
  );

  const renderPlayerRow = (player: SquadDisplayPlayer, idx: number) => {
    const photoUrl =
      player.photo_url || getGuaranteedRealPlayerPhoto(player.name, idx);

    return (
      <div
        key={player.id}
        className={`flex items-center justify-between py-3 px-4 border-b border-[#1B5E20] transition-all ${
          player.isUserPlayer
            ? 'bg-[#FFEA00]/15 rounded-xl'
            : player.displacedToBenchByUser
            ? 'bg-[#1B5E20]/20 rounded-xl'
            : 'hover:bg-[#1A1A1A]'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="relative w-13 h-13 shrink-0 flex items-center justify-center">
            <img
              src={photoUrl}
              alt={player.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  getGuaranteedRealPlayerPhoto(player.name, idx + 1);
              }}
              className="w-12 h-12 object-contain drop-shadow-sm"
            />
            <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-[#1B5E20] text-white font-heading font-extrabold text-[10px] rounded-md">
              #{player.shirt_number}
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {player.nationality_flag && (
                <img
                  src={player.nationality_flag}
                  alt="País"
                  className="w-4 h-4 object-contain"
                />
              )}
              <span className="font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF]">
                {player.name}
              </span>
              {player.isUserPlayer && (
                <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px]">
                  VOCÊ
                </span>
              )}
            </div>
            <div className="text-xs text-[#FFFFFF]">
              {player.position} • {player.age} anos
            </div>
          </div>
        </div>

        <span
          className={`font-heading font-extrabold text-sm shrink-0 px-2.5 py-1 rounded-lg ${
            player.overall >= 78
              ? 'text-[#1A1A1A] bg-[#FFEA00]'
              : 'text-[#B7FF00] bg-[#1A1A1A]'
          }`}
        >
          {player.overall} OVR
        </span>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Cabeçalho Limpo e Direto: Clube + Técnico Oficial + Status */}
      <div className="flex flex-wrap items-center justify-between gap-6 pb-5 border-b border-[#1B5E20]">
        <div className="flex items-center gap-4">
          <ClubCrest club={club} size={56} />
          <div>
            <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
              {club.league}
            </span>
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              {club.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <img
              src={coachProfile.photoUrl}
              alt={coachProfile.name}
              className="w-12 h-12 rounded-2xl object-cover border-2 border-[#B7FF00] shrink-0"
            />
            <div>
              <span className="text-[10px] font-heading font-bold text-[#FFFFFF] uppercase block">
                Técnico Oficial
              </span>
              <span className="font-heading font-extrabold text-sm text-[#FFFFFF] block">
                {coachProfile.name}
              </span>
            </div>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-xl font-heading font-extrabold text-xs ${
              squad.userIsStarter
                ? 'bg-[#B7FF00]/20 text-[#B7FF00] border border-[#B7FF00]'
                : 'bg-[#FFEA00]/20 text-[#FFEA00] border border-[#FFEA00]'
            }`}
          >
            {squad.userIsStarter
              ? 'TITULAR'
              : `RESERVA (Meta: ${squad.minStarterOverallInPosition} OVR)`}
          </span>
        </div>
      </div>

      {/* 11 Titulares & Reservas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div>
          <div className="flex items-center gap-2.5 pb-3 border-b-2 border-[#B7FF00]">
            <GameIcon name="icon-squad" size={28} />
            <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
              11 Titulares
            </h3>
          </div>
          <div className="divide-y divide-[#1B5E20]">
            {squad.starters.map((p, i) => renderPlayerRow(p, i))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 pb-3 border-b-2 border-[#FFEA00]">
            <GameIcon name="icon-bench" size={28} />
            <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
              Reservas
            </h3>
          </div>
          <div className="divide-y divide-[#1B5E20]">
            {squad.reserves.map((p, i) => renderPlayerRow(p, i + 11))}
          </div>
        </div>
      </div>
    </div>
  );
};
