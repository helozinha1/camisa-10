import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { PlayerAvatar3D } from '../components/avatar/PlayerAvatar3D';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS, COUNTRIES } from '../data/items/clubsData';
import { AuthAccount } from '../services/supabase';
import { CareerSlot } from '../types/game';

interface SlotsPageProps {
  account: AuthAccount;
  slots: Record<1 | 2 | 3, CareerSlot | null>;
  onSelectContinue: (slot: CareerSlot) => void;
  onSelectNewCareer: (slotNumber: 1 | 2 | 3) => void;
  onDeleteSlot: (slotNumber: 1 | 2 | 3) => void;
  onLogout: () => void;
}

export const SlotsPage: React.FC<SlotsPageProps> = ({
  account,
  slots,
  onSelectContinue,
  onSelectNewCareer,
  onDeleteSlot,
  onLogout,
}) => {
  const [inspectingSlotNum, setInspectingSlotNum] = useState<1 | 2 | 3 | null>(
    null
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  const slotNumbers: Array<1 | 2 | 3> = [1, 2, 3];
  const inspectedSlot = inspectingSlotNum ? slots[inspectingSlotNum] : null;
  const inspectedClub = inspectedSlot
    ? CLUBS.find((c) => c.id === inspectedSlot.club_id) || CLUBS[0]
    : null;
  const inspectedCountry = inspectedSlot
    ? COUNTRIES.find(
        (c) =>
          c.code ===
          (inspectedSlot.national_team_code || inspectedSlot.nationality || 'br')
      ) || COUNTRIES[0]
    : COUNTRIES[0];

  const inspectedLevel = inspectedSlot
    ? Math.max(
        1,
        inspectedSlot.overall -
          48 +
          Math.floor((inspectedSlot.career_totals?.matches || 0) / 2)
      )
    : 1;
  const inspectedSeason = inspectedSlot
    ? Math.max(1, (inspectedSlot.history?.length || 0) + 1)
    : 1;

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#FFFFFF] flex flex-col">
      {/* Header Minimalista */}
      <header className="bg-[#1A1A1A] border-b border-[#1B5E20]">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo-camisa10.png"
              alt="Camisa 10"
              className="h-16 sm:h-20 w-auto object-contain select-none shrink-0"
              draggable={false}
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-heading font-bold text-[#FFFFFF]">
              {account.displayName}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-1.5 rounded-xl bg-[#1B5E20] hover:brightness-110 text-xs font-heading font-bold text-[#FFFFFF] transition-all"
            >
              Trocar Conta
            </button>
          </div>
        </div>
      </header>

      {/* 3 Slots */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col justify-center gap-6">
        <div className="text-center">
          <p className="text-xs sm:text-sm text-[#B3B3B3] font-medium">
            Escolha um slot para começar ou continuar uma carreira.
          </p>
        </div>

        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6">
          {slotNumbers.map((num) => {
            const slot = slots[num];
            const club = slot
              ? CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0]
              : null;

            return (
              <motion.div
                key={num}
                whileHover={{ y: -4 }}
                onClick={() => {
                  if (slot) {
                    setConfirmDelete(false);
                    setInspectingSlotNum(num);
                  } else {
                    onSelectNewCareer(num);
                  }
                }}
                className="cursor-pointer bg-[#161616] rounded-2xl border border-[#1B5E20] hover:border-[#B7FF00] p-6 flex flex-col justify-between min-h-[290px] shadow-xl transition-all"
              >
                {/* Topo Limpo */}
                <div className="flex items-center justify-between">
                  <span className="font-heading font-extrabold text-xs text-[#FFFFFF] uppercase">
                    Slot {num}
                  </span>
                  {slot && (
                    <span className="px-3 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs">
                      {slot.overall} OVR
                    </span>
                  )}
                </div>

                {slot && club ? (
                  <>
                    <div className="my-6 flex flex-col items-center text-center gap-3">
                      <ClubCrest club={club} size={72} />
                      <div>
                        <h3 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                          {slot.first_name} {slot.last_name}
                        </h3>
                        <p className="text-xs font-heading font-bold text-[#B7FF00] mt-0.5">
                          {club.name} • {slot.position} • {slot.current_year}
                        </p>
                        <p className="text-xs font-heading font-extrabold text-[#FFEA00] mt-1">
                          R$ {slot.balance.toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDelete(false);
                        setInspectingSlotNum(num);
                      }}
                      className="w-full py-3 rounded-xl bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all"
                    >
                      Abrir Carreira
                    </button>
                  </>
                ) : (
                  <>
                    <div className="my-8 flex flex-col items-center justify-center text-center gap-3">
                      <GameIcon name="icon-ball" size={48} />
                      <span className="font-heading font-bold text-sm text-[#B3B3B3]">
                        Slot Vazio
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectNewCareer(num);
                      }}
                      className="w-full py-3.5 rounded-xl bg-[#FFEA00] hover:bg-[#B7FF00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all"
                    >
                      + Nova Carreira
                    </button>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </main>

      {/* MODAL DETALHADO DO SLOT (Igual à imagem 1 na paleta oficial do jogo) */}
      {inspectingSlotNum && inspectedSlot && inspectedClub && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0D]/85 backdrop-blur-sm p-4"
          onClick={() => {
            setInspectingSlotNum(null);
            setConfirmDelete(false);
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5"
            style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
          >
            {/* Botão Fechar */}
            <button
              type="button"
              onClick={() => {
                setInspectingSlotNum(null);
                setConfirmDelete(false);
              }}
              aria-label="Fechar"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-xl border flex items-center justify-center text-[#FFFFFF] hover:border-[#B7FF00] transition-all"
              style={{ backgroundColor: '#222222', borderColor: '#333333' }}
            >
              <X size={18} />
            </button>

            {/* Conteúdo: Boneco 3D à esquerda + Informações à direita */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-center">
              <div className="md:col-span-5">
                <PlayerAvatar3D
                  appearance={inspectedSlot.appearance_3d}
                  club={inspectedClub}
                  lastName={inspectedSlot.last_name}
                  position={inspectedSlot.position}
                  overall={inspectedSlot.overall}
                  heightClass="h-[240px] sm:h-[330px]"
                  minimal
                  flagUrl={inspectedCountry.flagUrl}
                />
              </div>

              <div className="md:col-span-7 space-y-4 pr-2">
                {/* Badges: EM ANDAMENTO | POSIÇÃO | SLOT X */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full font-heading font-extrabold text-[11px] uppercase tracking-wide"
                    style={{ backgroundColor: '#B7FF00', color: '#1A1A1A' }}
                  >
                    EM ANDAMENTO
                  </span>
                  <span
                    className="px-3 py-1 rounded-full font-heading font-extrabold text-[11px] uppercase tracking-wide"
                    style={{ backgroundColor: '#FFEA00', color: '#1A1A1A' }}
                  >
                    {inspectedSlot.position.toUpperCase()}
                  </span>
                  <span className="text-xs font-heading font-bold uppercase text-[#A3A3A3] ml-1">
                    SLOT {inspectingSlotNum}
                  </span>
                </div>

                {/* Nome completo do jogador */}
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#FFFFFF] tracking-tight leading-tight">
                  {inspectedSlot.first_name} {inspectedSlot.last_name}
                </h2>

                {/* Card do Clube atual com Escudo Oficial */}
                <div
                  className="rounded-xl border px-4 py-3 flex items-center gap-3.5"
                  style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
                >
                  <ClubCrest club={inspectedClub} size={38} />
                  <div className="min-w-0">
                    <div className="font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF] truncate">
                      {inspectedClub.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#B3B3B3] mt-0.5">
                      <span>
                        {inspectedClub.division === 2
                          ? '2ª divisão'
                          : '1ª divisão'}
                      </span>
                      <span>·</span>
                      <img
                        src={inspectedCountry.flagUrl}
                        alt={inspectedCountry.name}
                        className="w-4 h-3 rounded-sm object-cover"
                      />
                      <span>{inspectedCountry.name}</span>
                    </div>
                  </div>
                </div>

                {/* 4 Cards: NÍVEL | GERAL | IDADE | TEMPORADA */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: '#122114',
                      borderColor: '#1B5E20',
                    }}
                  >
                    <div className="font-heading font-extrabold text-2xl text-[#FFFFFF] leading-none">
                      {inspectedLevel}
                    </div>
                    <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#B7FF00] mt-1.5">
                      NÍVEL
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: '#211E10',
                      borderColor: '#574C16',
                    }}
                  >
                    <div className="font-heading font-extrabold text-2xl text-[#FFFFFF] leading-none">
                      {inspectedSlot.overall}
                    </div>
                    <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#FFEA00] mt-1.5">
                      GERAL
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: '#122114',
                      borderColor: '#1B5E20',
                    }}
                  >
                    <div className="font-heading font-extrabold text-2xl text-[#FFFFFF] leading-none">
                      {inspectedSlot.age}
                    </div>
                    <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#B7FF00] mt-1.5">
                      IDADE
                    </div>
                  </div>

                  <div
                    className="rounded-xl border p-3"
                    style={{
                      backgroundColor: '#1B1B1B',
                      borderColor: '#333333',
                    }}
                  >
                    <div className="font-heading font-extrabold text-2xl text-[#FFFFFF] leading-none">
                      {inspectedSeason}
                    </div>
                    <div className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#D4D4D4] mt-1.5">
                      TEMPORADA
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rodapé: Apagar + Continuar */}
            <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-1">
              {confirmDelete ? (
                <div className="flex items-center gap-2 sm:w-56">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteSlot(inspectingSlotNum);
                      setInspectingSlotNum(null);
                      setConfirmDelete(false);
                    }}
                    className="flex-1 py-3.5 px-3 rounded-xl font-heading font-extrabold text-xs text-[#FFFFFF] transition-all"
                    style={{ backgroundColor: '#DC2626' }}
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="py-3.5 px-3 rounded-xl font-heading font-bold text-xs text-[#FFFFFF] border"
                    style={{
                      backgroundColor: '#222222',
                      borderColor: '#333333',
                    }}
                  >
                    Não
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="sm:w-48 py-3.5 px-5 rounded-xl font-heading font-extrabold text-sm text-[#FFFFFF] hover:brightness-110 transition-all"
                  style={{ backgroundColor: '#9F3A47' }}
                >
                  Apagar
                </button>
              )}

              <button
                type="button"
                onClick={() => onSelectContinue(inspectedSlot)}
                className="flex-1 py-3.5 px-6 rounded-xl font-heading font-extrabold text-base transition-all hover:brightness-105"
                style={{ backgroundColor: '#B7FF00', color: '#1A1A1A' }}
              >
                Continuar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
