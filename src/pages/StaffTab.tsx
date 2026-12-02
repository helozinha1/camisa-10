import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Check,
  Dumbbell,
  Shield,
  Snowflake,
  Users,
  Zap,
} from 'lucide-react';
import {
  STAFF_CATALOG,
  StaffCatalogMember,
  StaffRole,
} from '../data/items/staffCatalog';
import { CareerSlot } from '../types/game';

interface StaffTabProps {
  slot: CareerSlot;
  onHireStaff: (member: StaffCatalogMember) => void;
  onFireStaff: (staffId: string) => void;
}

interface RoleCardConfig {
  role: StaffRole;
  title: string;
  subtitle: string;
  accentColor: string;
  cardTint: string;
  icon: 'shield' | 'zap' | 'snowflake' | 'dumbbell' | 'briefcase';
}

const ROLE_SLOTS: RoleCardConfig[] = [
  {
    role: 'physio',
    title: 'Fisioterapeuta',
    subtitle: 'Cuida da sua recuperação',
    accentColor: '#B7FF00',
    cardTint: 'linear-gradient(135deg, rgba(27, 94, 32, 0.28) 0%, #161616 55%)',
    icon: 'shield',
  },
  {
    role: 'nutritionist',
    title: 'Nutricionista',
    subtitle: 'Cuida do seu cansaço',
    accentColor: '#FFEA00',
    cardTint: 'linear-gradient(135deg, rgba(255, 234, 0, 0.1) 0%, #161616 55%)',
    icon: 'zap',
  },
  {
    role: 'analyst',
    title: 'Psicólogo & Analista',
    subtitle: 'Cuida da sua cabeça nos lances',
    accentColor: '#B7FF00',
    cardTint: 'linear-gradient(135deg, rgba(183, 255, 0, 0.09) 0%, #161616 55%)',
    icon: 'snowflake',
  },
  {
    role: 'trainer',
    title: 'Preparador físico',
    subtitle: 'Acelera treinos e evita lesões',
    accentColor: '#FFEA00',
    cardTint: 'linear-gradient(135deg, rgba(255, 234, 0, 0.09) 0%, #161616 55%)',
    icon: 'dumbbell',
  },
  {
    role: 'agent',
    title: 'Empresário',
    subtitle: 'Negocia contratos e patrocínios',
    accentColor: '#B7FF00',
    cardTint: 'linear-gradient(135deg, rgba(27, 94, 32, 0.25) 0%, #161616 55%)',
    icon: 'briefcase',
  },
];

function getTierLevel(tier: StaffCatalogMember['tier']): 1 | 2 | 3 {
  if (tier === 'Lenda do Futebol') return 3;
  if (tier === 'Internacional') return 2;
  return 1;
}

function formatCompactMoney(val: number): string {
  if (val >= 1_000_000) {
    return `R$ ${(val / 1_000_000).toFixed(2).replace('.', ',')} mi`;
  }
  if (val >= 1_000) {
    return `R$ ${(val / 1_000).toFixed(1).replace('.', ',')} mil`;
  }
  return `R$ ${val.toLocaleString('pt-BR')}`;
}

const RoleIconBadge: React.FC<{
  icon: RoleCardConfig['icon'];
  accentColor: string;
  photoUrl?: string;
  name?: string;
}> = ({ icon, accentColor, photoUrl, name }) => {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name || 'Profissional'}
        className="w-12 h-12 rounded-full object-cover border-2 shrink-0"
        style={{ borderColor: accentColor }}
      />
    );
  }

  return (
    <div
      className="w-12 h-12 rounded-full border-2 flex items-center justify-center shrink-0"
      style={{
        backgroundColor: '#111111',
        borderColor: accentColor,
      }}
    >
      {icon === 'shield' ? (
        <Shield size={20} style={{ color: accentColor }} />
      ) : icon === 'zap' ? (
        <Zap size={20} style={{ color: accentColor }} fill={accentColor} />
      ) : icon === 'snowflake' ? (
        <Snowflake size={20} style={{ color: accentColor }} />
      ) : icon === 'dumbbell' ? (
        <Dumbbell size={20} style={{ color: accentColor }} />
      ) : (
        <Briefcase size={20} style={{ color: accentColor }} />
      )}
    </div>
  );
};

export const StaffTab: React.FC<StaffTabProps> = ({
  slot,
  onHireStaff,
  onFireStaff,
}) => {
  const [selectingRole, setSelectingRole] = useState<StaffRole | null>(null);

  const hiredIds = slot.hired_staff_ids || [];
  const hiredMembers = STAFF_CATALOG.filter((s) => hiredIds.includes(s.id));

  const hiredByRole = (role: StaffRole): StaffCatalogMember | undefined =>
    hiredMembers.find((m) => m.role === role);

  const hiredRoleCount = ROLE_SLOTS.filter((r) => Boolean(hiredByRole(r.role))).length;

  const totalMonthlyCost = hiredMembers.reduce(
    (acc, s) => acc + s.monthlySalary,
    0
  );
  const salaryPct =
    slot.monthly_salary > 0
      ? Math.min(100, Math.round((totalMonthlyCost / slot.monthly_salary) * 100))
      : 0;

  // TELA DE ESCOLHA DO PROFISSIONAL (abre ao clicar em "Escolher profissional" e volta ao selecionar!)
  if (selectingRole) {
    const roleCfg =
      ROLE_SLOTS.find((r) => r.role === selectingRole) || ROLE_SLOTS[0];
    const currentHired = hiredByRole(selectingRole);
    const candidates = STAFF_CATALOG.filter((s) => s.role === selectingRole).sort(
      (a, b) => getTierLevel(a.tier) - getTierLevel(b.tier) || a.hireCost - b.hireCost
    );

    return (
      <div className="space-y-6">
        <div
          className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4"
          style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
        >
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setSelectingRole(null)}
              className="px-3.5 py-2 rounded-xl border font-heading font-bold text-xs text-[#FFFFFF] hover:border-[#B7FF00] flex items-center gap-1.5 transition-all"
              style={{ backgroundColor: '#1A1A1A', borderColor: '#1B5E20' }}
            >
              <ArrowLeft size={14} className="text-[#B7FF00]" />
              <span>Voltar</span>
            </button>

            <div>
              <span className="text-[10px] font-heading font-extrabold uppercase tracking-wider text-[#B7FF00] block">
                SELECIONAR PROFISSIONAL
              </span>
              <h2 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                Escolher {roleCfg.title}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-heading font-bold uppercase text-[#B3B3B3] block">
              Seu Saldo Disponível
            </span>
            <strong className="font-heading font-extrabold text-lg text-[#B7FF00]">
              R$ {slot.balance.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.map((member) => {
            const level = getTierLevel(member.tier);
            const isCurrent = currentHired?.id === member.id;
            const canAfford = slot.balance >= member.hireCost;

            return (
              <div
                key={member.id}
                className="rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all"
                style={{
                  backgroundColor: '#161616',
                  borderColor: isCurrent ? '#B7FF00' : '#1B5E20',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        className="w-14 h-14 rounded-full object-cover border-2 shrink-0"
                        style={{
                          borderColor:
                            level === 3 ? '#FFEA00' : '#B7FF00',
                        }}
                      />
                      <div className="min-w-0">
                        <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#FFFFFF] truncate">
                          {member.name}
                        </h3>
                        <span className="text-[11px] text-[#B3B3B3] block truncate">
                          {member.roleTitle}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-heading font-extrabold uppercase text-[#FFEA00] block">
                        NÍVEL {level}/3
                      </span>
                      <div className="flex items-center gap-1 mt-1 justify-end">
                        {[1, 2, 3].map((seg) => (
                          <span
                            key={seg}
                            className="w-4 h-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                seg <= level ? '#B7FF00' : '#2C2C2C',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className="rounded-xl p-3 border text-xs space-y-1"
                    style={{
                      backgroundColor: '#111111',
                      borderColor: '#1B5E20',
                    }}
                  >
                    <p className="font-heading font-bold text-[#B7FF00]">
                      • {member.shortBonus}
                    </p>
                    <p className="text-[#B3B3B3]">
                      Categoria: <strong className="text-[#FFFFFF]">{member.tier}</strong>
                    </p>
                    <p className="text-[#B3B3B3]">
                      Salário mensal:{' '}
                      <strong className="text-[#FFEA00]">
                        R$ {member.monthlySalary.toLocaleString('pt-BR')}/mês
                      </strong>
                    </p>
                  </div>
                </div>

                {isCurrent ? (
                  <button
                    type="button"
                    onClick={() => setSelectingRole(null)}
                    className="w-full py-2.5 px-4 rounded-xl font-heading font-extrabold text-xs flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: '#1B5E20',
                      color: '#B7FF00',
                    }}
                  >
                    <Check size={14} />
                    <span>Profissional Atual (Voltar)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      onHireStaff(member);
                      setSelectingRole(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl font-heading font-extrabold text-xs transition-all disabled:opacity-45"
                    style={{
                      backgroundColor: canAfford ? '#B7FF00' : '#242424',
                      color: canAfford ? '#1A1A1A' : '#8E8E8E',
                    }}
                  >
                    {canAfford
                      ? `Contratar (R$ ${member.hireCost.toLocaleString('pt-BR')})`
                      : `Saldo insuficiente (R$ ${member.hireCost.toLocaleString('pt-BR')})`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TELA PRINCIPAL: MINHA EQUIPE (igual à imagem 3 na paleta oficial do jogo)
  return (
    <div className="space-y-5">
      {/* Card Resumo Superior */}
      <div
        className="rounded-2xl border p-5 space-y-4 shadow-lg"
        style={{ backgroundColor: '#161616', borderColor: '#1B5E20' }}
      >
        <div className="flex items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#1B5E20', borderColor: '#B7FF00' }}
          >
            <Users size={22} className="text-[#B7FF00]" />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-xl text-[#FFEA00] uppercase tracking-wide">
              MINHA EQUIPE
            </h2>
            <p className="text-xs text-[#B3B3B3]">
              Profissionais que você paga com o seu salário, todo mês. Escolha bem: não dá para ter todos no máximo.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs sm:text-sm font-heading font-bold text-[#FFFFFF]">
            Custo da equipe:{' '}
            <strong className="text-[#FFEA00]">
              {formatCompactMoney(totalMonthlyCost)} por mês
            </strong>{' '}
            <span className="text-[#B3B3B3]">({salaryPct}% do salário)</span>
          </div>

          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: '#262626' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${salaryPct}%`,
                background:
                  salaryPct >= 75
                    ? '#EF4444'
                    : salaryPct >= 45
                    ? '#FFEA00'
                    : '#B7FF00',
              }}
            />
          </div>

          <p className="text-xs text-[#B3B3B3]">
            {hiredRoleCount} de 5 profissionais contratados · salário:{' '}
            <strong className="text-[#FFFFFF]">
              {formatCompactMoney(slot.monthly_salary)}/mês
            </strong>
          </p>
        </div>
      </div>

      {/* Grade 3 + 2 dos 5 Profissionais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ROLE_SLOTS.map((roleCfg) => {
          const hired = hiredByRole(roleCfg.role);
          const level = hired ? getTierLevel(hired.tier) : 0;
          const allForRole = STAFF_CATALOG.filter(
            (s) => s.role === roleCfg.role
          ).sort((a, b) => getTierLevel(a.tier) - getTierLevel(b.tier));
          const nextTierPro = allForRole.find(
            (p) => getTierLevel(p.tier) > level
          );

          return (
            <div
              key={roleCfg.role}
              className="relative rounded-2xl border p-4 pl-5 flex flex-col justify-between gap-4 overflow-hidden shadow-md"
              style={{
                background: roleCfg.cardTint,
                borderColor: hired ? '#1B5E20' : '#262626',
              }}
            >
              {/* Barra vertical de destaque na esquerda */}
              <span
                className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full"
                style={{ backgroundColor: roleCfg.accentColor }}
              />

              <div className="space-y-3">
                {/* Topo: Ícone/Foto + Título + Nível X/3 */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <RoleIconBadge
                      icon={roleCfg.icon}
                      accentColor={roleCfg.accentColor}
                      photoUrl={hired?.photoUrl}
                      name={hired?.name}
                    />
                    <div className="min-w-0">
                      <h3 className="font-heading font-extrabold text-base text-[#FFFFFF] truncate">
                        {roleCfg.title}
                      </h3>
                      <span className="text-[11px] text-[#B3B3B3] block truncate">
                        {hired ? hired.name : roleCfg.subtitle}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-heading font-extrabold uppercase text-[#B3B3B3] block">
                      NÍVEL {level}/3
                    </span>
                    <div className="flex items-center gap-1 mt-1 justify-end">
                      {[1, 2, 3].map((seg) => (
                        <span
                          key={seg}
                          className="w-4 h-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              seg <= level ? roleCfg.accentColor : '#2C2C2C',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bônus Atual + Prévia do Próximo Nível */}
                <div className="space-y-1 text-xs">
                  <p
                    className="font-heading font-bold truncate"
                    style={{ color: hired ? roleCfg.accentColor : '#8E8E8E' }}
                  >
                    •{' '}
                    {hired
                      ? hired.shortBonus
                      : 'Nenhum profissional contratado'}
                  </p>
                  <p className="text-[11px] text-[#A3A3A3] truncate">
                    {nextTierPro
                      ? `Nível ${getTierLevel(nextTierPro.tier)}: ${
                          nextTierPro.name
                        } · ${formatCompactMoney(nextTierPro.monthlySalary)}/mês`
                      : hired
                      ? `Nível máximo atingido · ${formatCompactMoney(
                          hired.monthlySalary
                        )}/mês`
                      : `Escolha entre ${allForRole.length} profissionais disponíveis`}
                  </p>
                </div>
              </div>

              {/* Botões: Escolher profissional + Dispensar */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectingRole(roleCfg.role)}
                  className="py-2.5 px-3 rounded-xl font-heading font-extrabold text-xs transition-all hover:brightness-105"
                  style={{
                    backgroundColor: '#B7FF00',
                    color: '#1A1A1A',
                  }}
                >
                  {hired ? 'Escolher outro' : 'Escolher'}
                </button>

                <button
                  type="button"
                  disabled={!hired}
                  onClick={() => {
                    if (hired) onFireStaff(hired.id);
                  }}
                  className="py-2.5 px-3 rounded-xl border font-heading font-bold text-xs transition-all disabled:opacity-40"
                  style={{
                    backgroundColor: '#1E1E1E',
                    borderColor: '#333333',
                    color: '#FFFFFF',
                  }}
                >
                  Dispensar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
