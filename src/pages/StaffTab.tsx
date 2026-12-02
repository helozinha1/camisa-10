import React, { useState } from 'react';
import { GameIcon } from '../components/ui/GameIcon';
import {
  getDailyRotatedStaffCatalog,
  STAFF_CATALOG,
  StaffArea,
  StaffCatalogMember,
} from '../data/items/staffCatalog';
import { CareerSlot } from '../types/game';

interface StaffTabProps {
  slot: CareerSlot;
  onHireStaff: (member: StaffCatalogMember) => void;
  onFireStaff: (staffId: string) => void;
}

const AREA_TABS: Array<{ id: 'todas' | StaffArea; label: string }> = [
  { id: 'todas', label: 'Todas as Áreas' },
  { id: 'saude', label: 'Saúde & Performance' },
  { id: 'midia', label: 'Mídia & Imagem' },
  { id: 'financeiro', label: 'Financeiro & Empresários' },
];

export const StaffTab: React.FC<StaffTabProps> = ({
  slot,
  onHireStaff,
  onFireStaff,
}) => {
  const [selectedArea, setSelectedArea] = useState<'todas' | StaffArea>('todas');

  const hiredIds = slot.hired_staff_ids || [];
  const hiredMembers = STAFF_CATALOG.filter((s) => hiredIds.includes(s.id));

  const daySeed =
    slot.current_year * 400 +
    slot.current_month * 31 +
    (slot.current_day || 8) +
    slot.season_stats.matches * 7;

  const displayedStaff = getDailyRotatedStaffCatalog(
    daySeed,
    hiredIds,
    selectedArea
  );

  const totalMonthlyCost = hiredMembers.reduce(
    (acc, s) => acc + s.monthlySalary,
    0
  );
  const totalEnergyBonus = hiredMembers.reduce(
    (acc, s) => acc + (s.energyRecoveryBonus || 0),
    0
  );
  const totalDecisionBonus = hiredMembers.reduce(
    (acc, s) => acc + (s.matchDecisionChanceBonus || 0),
    0
  );
  const totalSpBonus = hiredMembers.reduce(
    (acc, s) => acc + (s.extraSpOnWin || 0),
    0
  );

  return (
    <div className="space-y-7">
      {/* Cabeçalho + Resumo */}
      <div className="flex flex-wrap items-center justify-between gap-6 pb-5 border-b border-[#1B5E20]">
        <div className="flex items-center gap-3">
          <GameIcon name="icon-coach" size={36} />
          <div>
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              Minha Equipe Oficial ({hiredMembers.length})
            </h2>
            <p className="text-xs text-[#FFFFFF]">
              Profissionais reais do futebol • O mercado rotaciona a cada rodada (Dia {slot.current_day || 8}/{slot.current_month})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <div>
            <span className="text-[#FFFFFF] block">Energia/Jogo</span>
            <strong className="font-heading font-extrabold text-base text-[#B7FF00]">
              +{totalEnergyBonus}%
            </strong>
          </div>
          <div>
            <span className="text-[#FFFFFF] block">Chance Jogo</span>
            <strong className="font-heading font-extrabold text-base text-[#B7FF00]">
              +{totalDecisionBonus}%
            </strong>
          </div>
          <div>
            <span className="text-[#FFFFFF] block">Evolução Extra</span>
            <strong className="font-heading font-extrabold text-base text-[#FFEA00]">
              +{totalSpBonus}
            </strong>
          </div>
          <div>
            <span className="text-[#FFFFFF] block">Custo/Mês</span>
            <strong className="font-heading font-extrabold text-base text-[#FFEA00]">
              -R$ {totalMonthlyCost.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>
      </div>

      {/* Filtro por Área: Saúde, Mídia, Financeiro */}
      <div className="flex flex-wrap items-center gap-2.5">
        {AREA_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedArea(tab.id)}
            className={`px-4 py-2.5 rounded-xl font-heading font-extrabold text-xs transition-all ${
              selectedArea === tab.id
                ? 'bg-[#1B5E20] text-white border border-[#B7FF00]'
                : 'bg-[#1A1A1A] text-[#FFFFFF] border border-[#1B5E20] hover:text-[#FFFFFF]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grade de Profissionais Oficiais do Dia */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayedStaff.map((member) => {
          const isHired = hiredIds.includes(member.id);
          const canAfford = slot.balance >= member.hireCost;
          const areaBadgeColor =
            member.area === 'saude'
              ? 'text-[#B7FF00] bg-[#B7FF00]/15'
              : member.area === 'midia'
              ? 'text-[#B7FF00] bg-[#B7FF00]/15'
              : 'text-[#FFEA00] bg-[#FFEA00]/15';

          return (
            <div
              key={member.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                isHired
                  ? 'bg-[#1A1A1A] border-2 border-[#B7FF00]'
                  : 'bg-[#1A1A1A] border-[#1B5E20] hover:border-[#B7FF00]'
              }`}
            >
              <div className="flex items-center gap-4">
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#B7FF00] shrink-0"
                />
                <div className="min-w-0">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-heading font-extrabold uppercase mb-1 ${areaBadgeColor}`}
                  >
                    {member.areaLabel}
                  </span>
                  <h4 className="font-heading font-extrabold text-base text-[#FFFFFF] truncate">
                    {member.name}
                  </h4>
                  <span className="text-[11px] font-heading font-bold text-[#FFFFFF] block truncate">
                    {member.roleTitle}
                  </span>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#B7FF00]/15 text-[#B7FF00] font-heading font-bold text-xs">
                    {member.shortBonus}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1B5E20]">
                <div className="text-xs">
                  <span className="text-[#FFFFFF] block">
                    Mensal: R$ {member.monthlySalary.toLocaleString('pt-BR')}
                  </span>
                </div>

                {isHired ? (
                  <button
                    type="button"
                    onClick={() => onFireStaff(member.id)}
                    className="px-4 py-2 rounded-xl bg-[#FFEA00] hover:bg-[#B7FF00] text-[#1A1A1A] font-heading font-extrabold text-xs transition-all"
                  >
                    Demitir
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onHireStaff(member)}
                    className={`px-4 py-2 rounded-xl font-heading font-extrabold text-xs ${
                      canAfford
                        ? 'bg-[#FFEA00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                        : 'bg-[#1B5E20] text-[#FFFFFF] cursor-not-allowed'
                    }`}
                  >
                    Contratar (R$ {member.hireCost.toLocaleString('pt-BR')})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
