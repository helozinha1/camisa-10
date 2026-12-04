import React, { useMemo, useState } from 'react';
import {
  Dumbbell,
  Eye,
  Minus,
  Plus,
  Shield,
  Snowflake,
  Star,
  Target,
  Zap,
} from 'lucide-react';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
import { calculateOverallFromAttributes } from '../hooks/useCareerEngine';
import {
  CareerSlot,
  IconName,
  PlayerAttributes,
  PlayerPosition,
} from '../types/game';

interface SkillsAndShirtTabProps {
  slot: CareerSlot;
  onUpgradeSkill: (skillKey: keyof PlayerAttributes, cost: number) => void;
  onBatchUpgradeSkills?: (
    updatedAttributes: Partial<PlayerAttributes>,
    totalCost: number
  ) => void;
  onClaimShirtNumber: (shirtNum: number, fameBonus: number) => void;
}

type SkillKey =
  | 'chute'
  | 'drible'
  | 'cabeceio'
  | 'passe'
  | 'visao'
  | 'defesa'
  | 'posicionamento'
  | 'velocidade'
  | 'fisico'
  | 'frieza';

interface SkillDef {
  key: SkillKey;
  label: string;
  fallbackKey: keyof PlayerAttributes;
  icon: IconName | 'eye' | 'dumbbell' | 'snowflake' | 'target' | 'shield' | 'zap';
  keyPositions: PlayerPosition[];
}

interface SkillCategory {
  id: string;
  title: string;
  accentColor: string;
  headerTint: string;
  skills: SkillDef[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'ataque',
    title: 'ATAQUE',
    accentColor: '#FFEA00',
    headerTint: 'linear-gradient(180deg, rgba(255, 234, 0, 0.08) 0%, #161616 42%)',
    skills: [
      {
        key: 'chute',
        label: 'Finalização',
        fallbackKey: 'chute',
        icon: 'target',
        keyPositions: ['Atacante', 'Meio-Campista'],
      },
      {
        key: 'drible',
        label: 'Drible',
        fallbackKey: 'chute',
        icon: 'icon-boot',
        keyPositions: ['Atacante', 'Lateral', 'Meio-Campista'],
      },
      {
        key: 'cabeceio',
        label: 'Cabeceio',
        fallbackKey: 'chute',
        icon: 'icon-ball',
        keyPositions: ['Atacante', 'Zagueiro'],
      },
    ],
  },
  {
    id: 'passe',
    title: 'PASSE',
    accentColor: '#B7FF00',
    headerTint: 'linear-gradient(180deg, rgba(183, 255, 0, 0.08) 0%, #161616 42%)',
    skills: [
      {
        key: 'passe',
        label: 'Passe',
        fallbackKey: 'passe',
        icon: 'icon-pass',
        keyPositions: ['Meio-Campista', 'Lateral'],
      },
      {
        key: 'visao',
        label: 'Visão',
        fallbackKey: 'passe',
        icon: 'eye',
        keyPositions: ['Meio-Campista'],
      },
    ],
  },
  {
    id: 'defesa',
    title: 'DEFESA',
    accentColor: '#B7FF00',
    headerTint: 'linear-gradient(180deg, rgba(27, 94, 32, 0.25) 0%, #161616 42%)',
    skills: [
      {
        key: 'defesa',
        label: 'Desarme',
        fallbackKey: 'defesa',
        icon: 'shield',
        keyPositions: ['Zagueiro', 'Lateral', 'Goleiro'],
      },
      {
        key: 'posicionamento',
        label: 'Posicionamento',
        fallbackKey: 'defesa',
        icon: 'icon-shield',
        keyPositions: ['Zagueiro', 'Goleiro'],
      },
    ],
  },
  {
    id: 'fisico_mental',
    title: 'FÍSICO E MENTAL',
    accentColor: '#FFEA00',
    headerTint: 'linear-gradient(180deg, rgba(255, 234, 0, 0.08) 0%, #161616 42%)',
    skills: [
      {
        key: 'velocidade',
        label: 'Velocidade',
        fallbackKey: 'velocidade',
        icon: 'zap',
        keyPositions: ['Atacante', 'Lateral'],
      },
      {
        key: 'fisico',
        label: 'Físico',
        fallbackKey: 'fisico',
        icon: 'dumbbell',
        keyPositions: ['Zagueiro', 'Goleiro'],
      },
      {
        key: 'frieza',
        label: 'Frieza',
        fallbackKey: 'felicidade',
        icon: 'snowflake',
        keyPositions: ['Atacante', 'Meio-Campista', 'Goleiro'],
      },
    ],
  },
];

const SHIRT_HIERARCHY = [
  {
    number: 19,
    title: 'Camisa #19 — Revelação do Elenco',
    minOverall: 55,
    minCoachTrust: 40,
    requiresStarter: false,
    fameBonus: 1,
    desc: 'Numeração tradicional de jovens promessas recém-chegadas ao profissional.',
  },
  {
    number: 8,
    title: 'Camisa #8 — Maestro do Meio-Campo',
    minOverall: 71,
    minCoachTrust: 68,
    requiresStarter: true,
    fameBonus: 5,
    desc: 'Símbolo de liderança técnica e regularidade nas partidas.',
  },
  {
    number: 11,
    title: 'Camisa #11 — Velocista Titular',
    minOverall: 73,
    minCoachTrust: 71,
    requiresStarter: true,
    fameBonus: 6,
    desc: 'Exige vaga no 11 inicial, alto nível técnico e confiança da comissão técnica.',
  },
  {
    number: 7,
    title: 'Camisa #7 — Estrela da Torcida',
    minOverall: 74,
    minCoachTrust: 74,
    requiresStarter: true,
    fameBonus: 8,
    desc: 'Camisa pesada! Exige destaque em campo e alta moral no vestiário.',
  },
  {
    number: 9,
    title: 'Camisa #9 — Artilheiro Absoluto',
    minOverall: 76,
    minCoachTrust: 75,
    requiresStarter: true,
    fameBonus: 9,
    desc: 'A camisa do homem-gol do clube. Grande impacto em vendas de camisa.',
  },
  {
    number: 10,
    title: 'Camisa #10 — Craque & Ídolo Máximo',
    minOverall: 79,
    minCoachTrust: 82,
    requiresStarter: true,
    fameBonus: 15,
    desc: 'A camisa mais pesada do futebol. Só entregue ao dono absoluto do time!',
  },
];

function getStepCost(currentVal: number): number {
  if (currentVal >= 90) return 6;
  if (currentVal >= 84) return 5;
  if (currentVal >= 78) return 4;
  if (currentVal >= 70) return 3;
  return 2;
}

const SkillIconBox: React.FC<{
  icon: SkillDef['icon'];
  isKeySkill: boolean;
  accentColor: string;
}> = ({ icon, isKeySkill, accentColor }) => {
  return (
    <div
      className="relative w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
      style={{ backgroundColor: '#111111', borderColor: '#1B5E20' }}
    >
      {icon === 'eye' ? (
        <Eye size={20} style={{ color: accentColor }} />
      ) : icon === 'dumbbell' ? (
        <Dumbbell size={20} style={{ color: accentColor }} />
      ) : icon === 'snowflake' ? (
        <Snowflake size={20} style={{ color: accentColor }} />
      ) : icon === 'target' ? (
        <Target size={20} style={{ color: accentColor }} />
      ) : icon === 'shield' ? (
        <Shield size={20} style={{ color: accentColor }} />
      ) : icon === 'zap' ? (
        <Zap size={20} style={{ color: accentColor }} fill={accentColor} />
      ) : (
        <GameIcon name={icon} size={24} />
      )}

      {isKeySkill && (
        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1A1A1A] flex items-center justify-center">
          <Star size={11} style={{ color: '#FFEA00' }} fill="#FFEA00" />
        </span>
      )}
    </div>
  );
};

export const SkillsAndShirtTab: React.FC<SkillsAndShirtTabProps> = ({
  slot,
  onUpgradeSkill,
  onBatchUpgradeSkills,
  onClaimShirtNumber,
}) => {
  const [subView, setSubView] = useState<'skills' | 'shirts'>('skills');
  const [stagedAdds, setStagedAdds] = useState<Partial<Record<SkillKey, number>>>(
    {}
  );

  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const baseSP = slot.skill_points || 0;

  const getBaseVal = (sk: SkillDef): number => {
    const raw = slot.attributes[sk.key];
    if (typeof raw === 'number') return raw;
    const fb = slot.attributes[sk.fallbackKey];
    return typeof fb === 'number' ? fb : 60;
  };

  const { totalStagedCost, projectedAttrs, projectedOverall, hasChanges } =
    useMemo(() => {
      let cost = 0;
      const merged: PlayerAttributes = { ...slot.attributes };
      let changed = false;

      for (const cat of SKILL_CATEGORIES) {
        for (const sk of cat.skills) {
          const base = getBaseVal(sk);
          const add = stagedAdds[sk.key] || 0;
          if (add > 0) {
            changed = true;
            for (let i = 0; i < add; i++) {
              cost += getStepCost(base + i);
            }
          }
          merged[sk.key] = Math.min(99, base + add);
        }
      }

      return {
        totalStagedCost: cost,
        projectedAttrs: merged,
        projectedOverall: calculateOverallFromAttributes(slot.position, merged),
        hasChanges: changed,
      };
    }, [slot.attributes, slot.position, stagedAdds]);

  const remainingPoints = Math.max(0, baseSP - totalStagedCost);

  const handleIncrement = (sk: SkillDef) => {
    const base = getBaseVal(sk);
    const currentAdd = stagedAdds[sk.key] || 0;
    const currentVal = base + currentAdd;
    if (currentVal >= 99) return;
    const stepCost = getStepCost(currentVal);
    if (remainingPoints < stepCost) return;

    setStagedAdds((prev) => ({
      ...prev,
      [sk.key]: currentAdd + 1,
    }));
  };

  const handleDecrement = (sk: SkillDef) => {
    const currentAdd = stagedAdds[sk.key] || 0;
    if (currentAdd <= 0) return;
    setStagedAdds((prev) => ({
      ...prev,
      [sk.key]: currentAdd - 1,
    }));
  };

  const handleConfirm = () => {
    if (!hasChanges || totalStagedCost <= 0 || totalStagedCost > baseSP) return;
    const updatedOnly: Partial<PlayerAttributes> = {};
    for (const cat of SKILL_CATEGORIES) {
      for (const sk of cat.skills) {
        const add = stagedAdds[sk.key] || 0;
        if (add > 0) {
          updatedOnly[sk.key] = Math.min(99, getBaseVal(sk) + add);
        }
      }
    }

    if (onBatchUpgradeSkills) {
      onBatchUpgradeSkills(updatedOnly, totalStagedCost);
    } else {
      const firstKey = Object.keys(updatedOnly)[0] as keyof PlayerAttributes;
      if (firstKey) onUpgradeSkill(firstKey, totalStagedCost);
    }
    setStagedAdds({});
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Seletor discreto entre Skills e Camisas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-heading font-bold uppercase tracking-wider text-[#B7FF00] block">
            EVOLUÇÃO POR TREINOS NO CT
          </span>
          <p className="text-xs text-[#B3B3B3]">
            Distribua os pontos ganhos nos treinos entre os 4 pilares e clique em Confirmar.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border p-1 gap-1"
          style={{ backgroundColor: '#141414', borderColor: '#1B5E20' }}
        >
          <button
            type="button"
            onClick={() => setSubView('skills')}
            className="px-4 py-1.5 rounded-lg font-heading font-extrabold text-xs transition-all"
            style={{
              backgroundColor: subView === 'skills' ? '#B7FF00' : 'transparent',
              color: subView === 'skills' ? '#1A1A1A' : '#FFFFFF',
            }}
          >
            Skills & Atributos
          </button>
          <button
            type="button"
            onClick={() => setSubView('shirts')}
            className="px-4 py-1.5 rounded-lg font-heading font-extrabold text-xs transition-all"
            style={{
              backgroundColor: subView === 'shirts' ? '#FFEA00' : 'transparent',
              color: subView === 'shirts' ? '#1A1A1A' : '#FFFFFF',
            }}
          >
            Camisas (#{slot.appearance_3d.shirtNumber})
          </button>
        </div>
      </div>

      {subView === 'skills' ? (
        <>
          {/* 4 CARDS LADO A LADO (ATAQUE | PASSE | DEFESA | FÍSICO E MENTAL) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {SKILL_CATEGORIES.map((cat) => {
              const catAvg = Math.round(
                cat.skills.reduce(
                  (sum, sk) => sum + (projectedAttrs[sk.key] ?? getBaseVal(sk)),
                  0
                ) / cat.skills.length
              );

              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border p-4 space-y-5 shadow-lg flex flex-col justify-between"
                  style={{
                    background: cat.headerTint,
                    borderColor: '#1B5E20',
                  }}
                >
                  <div className="space-y-4">
                    {/* Cabeçalho da categoria */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-1 h-4 rounded-full"
                          style={{ backgroundColor: cat.accentColor }}
                        />
                        <h3 className="font-heading font-extrabold text-xs tracking-wider uppercase text-[#FFFFFF]">
                          {cat.title}
                        </h3>
                      </div>

                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-heading font-extrabold uppercase"
                        style={{
                          backgroundColor: '#1B5E20',
                          color: cat.accentColor,
                        }}
                      >
                        MÉDIA {catAvg}
                      </span>
                    </div>

                    {/* Lista de skills da categoria */}
                    <div className="space-y-4">
                      {cat.skills.map((sk) => {
                        const baseVal = getBaseVal(sk);
                        const add = stagedAdds[sk.key] || 0;
                        const val = Math.min(99, baseVal + add);
                        const nextCost = getStepCost(val);
                        const canAdd = val < 99 && remainingPoints >= nextCost;
                        const canSub = add > 0;
                        const isKey = sk.keyPositions.includes(slot.position);

                        return (
                          <div key={sk.key} className="space-y-1.5">
                            <div className="flex items-center gap-3">
                              <SkillIconBox
                                icon={sk.icon}
                                isKeySkill={isKey}
                                accentColor={cat.accentColor}
                              />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-heading font-bold text-xs sm:text-sm text-[#FFFFFF] truncate">
                                    {sk.label}
                                  </span>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {add > 0 && (
                                      <span className="text-[10px] font-heading font-extrabold text-[#B7FF00]">
                                        +{add}
                                      </span>
                                    )}
                                    <span className="font-heading font-extrabold text-base text-[#FFFFFF]">
                                      {val}
                                    </span>
                                  </div>
                                </div>

                                {/* Barra + Botões - e + */}
                                <div className="flex items-center gap-2 mt-1.5">
                                  <div
                                    className="flex-1 h-1.5 rounded-full overflow-hidden"
                                    style={{ backgroundColor: '#262626' }}
                                  >
                                    <div
                                      className="h-full rounded-full transition-all duration-200"
                                      style={{
                                        width: `${val}%`,
                                        backgroundColor: cat.accentColor,
                                      }}
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    disabled={!canSub}
                                    onClick={() => handleDecrement(sk)}
                                    aria-label={`Diminuir ${sk.label}`}
                                    className="w-6 h-6 rounded-md border flex items-center justify-center transition-all disabled:opacity-35"
                                    style={{
                                      backgroundColor: '#242424',
                                      borderColor: '#363636',
                                      color: '#FFFFFF',
                                    }}
                                  >
                                    <Minus size={12} />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={!canAdd}
                                    onClick={() => handleIncrement(sk)}
                                    aria-label={`Aumentar ${sk.label}`}
                                    className="w-6 h-6 rounded-md flex items-center justify-center transition-all disabled:opacity-35"
                                    style={{
                                      backgroundColor: canAdd
                                        ? '#B7FF00'
                                        : '#242424',
                                      color: canAdd ? '#1A1A1A' : '#737373',
                                    }}
                                  >
                                    <Plus size={12} />
                                  </button>
                                </div>

                                <span className="block text-[10px] text-[#8E8E8E] mt-1">
                                  {val >= 99
                                    ? 'nível máximo'
                                    : `próximo ponto: ${nextCost}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* BARRA INFERIOR FIXA DE PONTOS DISPONÍVEIS, GERAL, DESFAZER E CONFIRMAR */}
          <div
            className="sticky bottom-3 z-20 rounded-2xl border px-4 sm:px-5 py-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-4"
            style={{ backgroundColor: '#141414', borderColor: '#1B5E20' }}
          >
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2.5">
                <span
                  className="min-w-[36px] h-9 px-2.5 rounded-lg flex items-center justify-center font-heading font-extrabold text-sm"
                  style={{ backgroundColor: '#B7FF00', color: '#1A1A1A' }}
                >
                  {remainingPoints}
                </span>
                <span className="text-[10px] font-heading font-bold uppercase leading-tight text-[#B3B3B3]">
                  PONTOS
                  <br />
                  DISPONÍVEIS
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className="w-9 h-9 rounded-full border flex items-center justify-center font-heading font-extrabold text-sm text-[#FFFFFF]"
                  style={{ backgroundColor: '#1F1F1F', borderColor: '#1B5E20' }}
                >
                  {projectedOverall}
                </span>
                <div>
                  <span className="text-[11px] font-heading font-bold uppercase text-[#B3B3B3] block">
                    GERAL
                  </span>
                  {projectedOverall > slot.overall && (
                    <span className="text-[10px] font-heading font-extrabold text-[#B7FF00] block">
                      +{projectedOverall - slot.overall} OVR
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={!hasChanges}
                onClick={() => setStagedAdds({})}
                className="px-4 py-2.5 rounded-xl border font-heading font-bold text-xs transition-all disabled:opacity-40"
                style={{
                  backgroundColor: '#1F1F1F',
                  borderColor: '#333333',
                  color: '#FFFFFF',
                }}
              >
                Desfazer
              </button>

              <button
                type="button"
                disabled={!hasChanges}
                onClick={handleConfirm}
                className="px-5 py-2.5 rounded-xl font-heading font-extrabold text-xs transition-all disabled:opacity-40"
                style={{
                  backgroundColor: hasChanges ? '#B7FF00' : '#262626',
                  color: hasChanges ? '#1A1A1A' : '#8E8E8E',
                }}
              >
                Confirmar{hasChanges ? ` (-${totalStagedCost} pts)` : ''}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* HIERARQUIA DE CAMISAS */
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <GameIcon name="icon-trophy" size={32} />
            <div>
              <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                Hierarquia de Camisas no {club.name}
              </h3>
              <p className="text-xs text-[#B3B3B3]">
                Sua camisa atual:{' '}
                <strong className="text-[#FFEA00]">
                  #{slot.appearance_3d.shirtNumber}
                </strong>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHIRT_HIERARCHY.map((item) => {
              const isWearing = slot.appearance_3d.shirtNumber === item.number;
              const meetsOvr = slot.overall >= item.minOverall;
              const meetsCoach =
                slot.attributes.relacao_tecnico >= item.minCoachTrust;
              const meetsStarter = !item.requiresStarter || slot.is_starter;
              const canClaim = meetsOvr && meetsCoach && meetsStarter;

              return (
                <div
                  key={item.number}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                    isWearing
                      ? 'bg-[#161616] border-2 border-[#FFEA00]'
                      : canClaim
                      ? 'bg-[#161616] border border-[#B7FF00]'
                      : 'bg-[#161616] border border-[#1B5E20]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-extrabold text-2xl text-[#FFEA00]">
                        #{item.number}
                      </span>
                      <span className="text-xs font-heading font-bold text-[#B7FF00]">
                        +{item.fameBonus}% Fama
                      </span>
                    </div>

                    <h4 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#B3B3B3]">{item.desc}</p>

                    <div className="text-xs space-y-1 pt-2 border-t border-[#1B5E20] text-[#FFFFFF]">
                      <div className="flex justify-between">
                        <span>Overall:</span>
                        <strong
                          className={
                            meetsOvr ? 'text-[#B7FF00]' : 'text-[#FFEA00]'
                          }
                        >
                          {item.minOverall} OVR
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Moral Técnico:</span>
                        <strong
                          className={
                            meetsCoach ? 'text-[#B7FF00]' : 'text-[#FFEA00]'
                          }
                        >
                          {item.minCoachTrust}%
                        </strong>
                      </div>
                    </div>
                  </div>

                  {isWearing ? (
                    <span className="block w-full py-2 rounded-xl bg-[#FFEA00] text-center font-heading font-extrabold text-xs text-[#1A1A1A]">
                      SUA CAMISA ATUAL
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={() =>
                        onClaimShirtNumber(item.number, item.fameBonus)
                      }
                      className={`w-full py-2.5 rounded-xl font-heading font-extrabold text-xs transition-all ${
                        canClaim
                          ? 'bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                          : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                      }`}
                    >
                      {canClaim
                        ? `Assumir Camisa #${item.number}`
                        : 'Bloqueada (Suba OVR/Moral)'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
