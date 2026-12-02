import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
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
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<1 | 2 | 3 | null>(
    null
  );

  const slotNumbers: Array<1 | 2 | 3> = [1, 2, 3];

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#FFFFFF] flex flex-col">
      {/* Header Minimalista */}
      <header className="bg-[#1A1A1A] border-b border-[#1B5E20]">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center p-0.5 overflow-hidden border border-[#1B5E20]/50 shadow-sm shrink-0"
              style={{ backgroundColor: '#FAFAFA' }}
            >
              <img
                src="/logo-camisa10.png"
                alt="Camisa 10"
                className="w-full h-full object-contain scale-125 select-none"
                draggable={false}
              />
            </div>
            <span className="font-heading font-extrabold text-lg tracking-tight text-[#FFFFFF]">
              CAMISA <span className="text-[#FFEA00]">10</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-heading font-bold text-[#FFFFFF]">
              {account.displayName}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-1.5 rounded-xl bg-[#1B5E20] hover:bg-[#1B5E20] text-xs font-heading font-bold text-[#FFFFFF] transition-all"
            >
              Trocar Conta
            </button>
          </div>
        </div>
      </header>

      {/* 3 Slots Diretos e Limpos (Sem textos longos) */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex items-center">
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
                className="bg-[#1A1A1A] rounded-2xl border border-[#1B5E20] hover:border-[#B7FF00]/60 p-6 flex flex-col justify-between min-h-[290px] shadow-xl transition-all"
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
                  /* SLOT COM CARREIRA SALVA */
                  <>
                    <div className="my-6 flex flex-col items-center text-center gap-3">
                      <ClubCrest club={club} size={72} />
                      <div>
                        <h3 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                          #{slot.appearance_3d.shirtNumber}{' '}
                          {slot.last_name.toUpperCase()}
                        </h3>
                        <p className="text-xs font-heading font-bold text-[#B7FF00] mt-0.5">
                          {club.name} • {slot.current_year}
                        </p>
                        <p className="text-xs font-heading font-extrabold text-[#B7FF00] mt-1">
                          R$ {slot.balance.toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>

                    {confirmDeleteSlot === num ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSlot(num);
                            setConfirmDeleteSlot(null);
                          }}
                          className="py-2.5 rounded-xl bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(null)}
                          className="py-2.5 rounded-xl bg-[#1B5E20] text-[#FFFFFF] font-heading font-bold text-xs"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectContinue(slot)}
                          className="flex-1 py-3 rounded-xl bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all"
                        >
                          Jogar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlot(num)}
                          className="px-3.5 py-3 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] hover:bg-[#FFEA00] text-[#FFFFFF] hover:text-[#1A1A1A] font-heading font-bold text-xs transition-all"
                        >
                          Apagar
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  /* SLOT VAZIO (LIMPO E DIRETO) */
                  <>
                    <div className="my-8 flex flex-col items-center justify-center text-center gap-3">
                      <GameIcon name="icon-ball" size={48} />
                      <span className="font-heading font-bold text-sm text-[#FFFFFF]">
                        Vazio
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectNewCareer(num)}
                      className="w-full py-3.5 rounded-xl bg-[#FFEA00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all"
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
    </div>
  );
};
