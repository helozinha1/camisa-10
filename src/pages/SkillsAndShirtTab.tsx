import React from 'react';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
import { CareerSlot, IconName, PlayerAttributes } from '../types/game';

interface SkillsAndShirtTabProps {
  slot: CareerSlot;
  onUpgradeSkill: (skillKey: keyof PlayerAttributes, cost: number) => void;
  onClaimShirtNumber: (shirtNum: number, fameBonus: number) => void;
}

const SKILLS_LIST: Array<{
  key: keyof PlayerAttributes;
  label: string;
  desc: string;
  icon: IconName;
}> = [
  {
    key: 'chute',
    label: 'Finalização & Chute',
    desc: 'Aumenta precisão no gol, cobranças de falta e minigame de pênalti.',
    icon: 'icon-boot',
  },
  {
    key: 'velocidade',
    label: 'Velocidade & Explosão',
    desc: 'Arrancada nos contra-ataques e dribles em velocidade.',
    icon: 'icon-speed',
  },
  {
    key: 'passe',
    label: 'Passe & Cruzamento',
    desc: 'Aumenta assistências, cruzamentos e criação de jogadas.',
    icon: 'icon-pass',
  },
  {
    key: 'defesa',
    label: 'Defesa & Desarme',
    desc: 'Desarmes limpos, interceptações e segurança defensiva.',
    icon: 'icon-shield',
  },
  {
    key: 'fisico',
    label: 'Físico & Resistência',
    desc: 'Reduz cansaço e risco de lesão nos 90 minutos.',
    icon: 'icon-health',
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
    number: 11,
    title: 'Camisa #11 — Velocista Titular',
    minOverall: 68,
    minCoachTrust: 65,
    requiresStarter: true,
    fameBonus: 4,
    desc: 'Exige vaga no 11 inicial e confiança da comissão técnica.',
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

export const SkillsAndShirtTab: React.FC<SkillsAndShirtTabProps> = ({
  slot,
  onUpgradeSkill,
  onClaimShirtNumber,
}) => {
  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const availableSP = slot.skill_points || 0;

  const getUpgradeCost = (currentVal: number) => {
    if (currentVal >= 88) return 5;
    if (currentVal >= 80) return 4;
    if (currentVal >= 72) return 3;
    return 2;
  };

  return (
    <div className="space-y-10">
      {/* CABEÇALHO AMPLO SEM CAIXAS NOS ÍCONES */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-4">
          <GameIcon name="icon-overall" size={44} />
          <div>
            <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
              EVOLUÇÃO POR TREINOS NO CT
            </span>
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              Overall Atual: {slot.overall} OVR
            </h2>
            <p className="text-xs text-[#FFFFFF]">
              Treine no calendário (-8% de forma) para ganhar Pontos de Evolução e subir suas skills para brilhar nos lances da partida!
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-xs font-heading font-bold uppercase text-[#FFFFFF] block">
            Evolução Disponível
          </span>
          <span className="font-heading font-extrabold text-3xl text-[#B7FF00]">
            {availableSP} {availableSP === 1 ? 'Ponto' : 'Pontos'}
          </span>
        </div>
      </div>

      {/* LISTA AMPLA DE SKILLS (SEM FUNDO NOS ÍCONES) */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-2 border-b border-[#1B5E20]">
          <GameIcon name="icon-boot" size={32} />
          <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
            Melhorar Minhas Skills
          </h3>
        </div>

        <div className="divide-y divide-[#1B5E20]">
          {SKILLS_LIST.map((sk) => {
            const val = slot.attributes[sk.key] || 58;
            const cost = getUpgradeCost(val);
            const canUpgrade = availableSP >= cost && val < 99;

            return (
              <div
                key={sk.key}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <GameIcon name={sk.icon} size={36} />
                  <div>
                    <div className="flex items-center gap-3">
                      <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                        {sk.label}
                      </h4>
                      <span className="font-heading font-extrabold text-lg text-[#B7FF00]">
                        {val}/99
                      </span>
                    </div>
                    <p className="text-xs text-[#FFFFFF] mt-0.5">{sk.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:w-80">
                  <div className="flex-1 h-3 bg-[#1A1A1A] border border-[#1B5E20] rounded-full overflow-hidden p-0.5">
                    <div
                      className="h-full bg-[#B7FF00] rounded-full transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={!canUpgrade}
                    onClick={() => onUpgradeSkill(sk.key, cost)}
                    className={`px-4 py-2 rounded-xl font-heading font-extrabold text-xs shrink-0 transition-all ${
                      canUpgrade
                        ? 'bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                        : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                    }`}
                  >
                    {val >= 99 ? 'MÁX' : `Evoluir +1 (Custo: ${cost})`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PESO DO NÚMERO DA CAMISA */}
      <div className="space-y-4 pt-4 border-t-2 border-[#1B5E20]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <GameIcon name="icon-trophy" size={32} />
            <div>
              <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                Hierarquia de Camisas no {club.name}
              </h3>
              <p className="text-xs text-[#FFFFFF]">
                Sua camisa atual: <strong className="text-[#FFEA00]">#{slot.appearance_3d.shirtNumber}</strong>
              </p>
            </div>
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
                    ? 'bg-[#1A1A1A] border-2 border-[#FFEA00]'
                    : canClaim
                    ? 'bg-[#1A1A1A] border border-[#B7FF00]'
                    : 'bg-[#1A1A1A] border border-[#1B5E20]'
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
                  <p className="text-xs text-[#FFFFFF]">{item.desc}</p>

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
    </div>
  );
};
