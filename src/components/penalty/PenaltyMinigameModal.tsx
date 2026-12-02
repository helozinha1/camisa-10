import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { GameIcon } from '../ui/GameIcon';

export type GoalZoneId =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

interface GoalZoneConfig {
  id: GoalZoneId;
  label: string;
  ballTargetX: number; // % offset from center
  ballTargetY: number; // px offset upward
  riskMultiplier: number; // cantos superiores exigem mais finalização
}

const GOAL_ZONES: GoalZoneConfig[] = [
  {
    id: 'top-left',
    label: 'Canto Superior Esquerdo',
    ballTargetX: -145,
    ballTargetY: -225,
    riskMultiplier: 1.25,
  },
  {
    id: 'top-center',
    label: 'Meio Superior',
    ballTargetX: 0,
    ballTargetY: -225,
    riskMultiplier: 1.1,
  },
  {
    id: 'top-right',
    label: 'Canto Superior Direito',
    ballTargetX: 145,
    ballTargetY: -225,
    riskMultiplier: 1.25,
  },
  {
    id: 'bottom-left',
    label: 'Canto Inferior Esquerdo',
    ballTargetX: -145,
    ballTargetY: -135,
    riskMultiplier: 0.9,
  },
  {
    id: 'bottom-center',
    label: 'Meio Inferior',
    ballTargetX: 0,
    ballTargetY: -135,
    riskMultiplier: 0.75,
  },
  {
    id: 'bottom-right',
    label: 'Canto Inferior Direito',
    ballTargetX: 145,
    ballTargetY: -135,
    riskMultiplier: 0.9,
  },
];

interface PenaltyMinigameModalProps {
  isOpen: boolean;
  contextTitle: string;
  playerName: string;
  finishingAttr: number; // atributo chute
  composureAttr: number; // atributo felicidade / moral
  onPlaySound: (sound: 'click' | 'whistle' | 'goal' | 'kick') => void;
  onComplete: (result: {
    scored: boolean;
    outcomeType: 'goal' | 'saved' | 'post';
    zoneLabel: string;
  }) => void;
}

export const PenaltyMinigameModal: React.FC<PenaltyMinigameModalProps> = ({
  isOpen,
  contextTitle,
  playerName,
  finishingAttr,
  composureAttr,
  onPlaySound,
  onComplete,
}) => {
  const [selectedZone, setSelectedZone] = useState<GoalZoneConfig | null>(null);
  const [keeperZone, setKeeperZone] = useState<GoalZoneConfig | null>(null);
  const [outcome, setOutcome] = useState<'goal' | 'saved' | 'post' | null>(null);
  const [isShooting, setIsShooting] = useState(false);

  if (!isOpen) return null;

  const goalBgUrl = new URL('../../assets/minigames/goal-view.svg', import.meta.url).href;

  // Margem de precisão calculada a partir de Finalização (chute) e Frieza (moral)
  const precisionScore = Math.min(98, Math.round(finishingAttr * 0.65 + composureAttr * 0.35));

  const handleSelectZone = (zone: GoalZoneConfig) => {
    if (isShooting || outcome) return;
    setIsShooting(true);
    setSelectedZone(zone);
    onPlaySound('kick');

    // IA sorteia o canto de pulo do goleiro adversário
    const aiPicked = GOAL_ZONES[Math.floor(Math.random() * GOAL_ZONES.length)];
    setKeeperZone(aiPicked);

    // Chance de isolar ou acertar a trave baseada na Finalização + Frieza e dificuldade do canto
    const baseMissChance = Math.max(4, (94 - precisionScore) * 0.45 * zone.riskMultiplier);
    const roll = Math.random() * 100;

    let resultType: 'goal' | 'saved' | 'post' = 'goal';
    if (roll < baseMissChance) {
      resultType = 'post';
    } else if (aiPicked.id === zone.id) {
      // Mesmo se o goleiro acertar o canto, chutes fortes no ângulo superior ainda têm 35% de entrar
      const beatKeeper = zone.id.startsWith('top-') && Math.random() < 0.35;
      resultType = beatKeeper ? 'goal' : 'saved';
    } else {
      resultType = 'goal';
    }

    setTimeout(() => {
      setOutcome(resultType);
      setIsShooting(false);
      if (resultType === 'goal') {
        onPlaySound('goal');
        try {
          confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
        } catch {
          // ignore
        }
      } else {
        onPlaySound('whistle');
      }
    }, 520);
  };

  const handleFinish = () => {
    if (!outcome || !selectedZone) return;
    const res = {
      scored: outcome === 'goal',
      outcomeType: outcome,
      zoneLabel: selectedZone.label,
    };
    setSelectedZone(null);
    setKeeperZone(null);
    setOutcome(null);
    onComplete(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/85 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-2xl bg-[#1A1A1A] rounded-[24px] border-2 border-[#B7FF00] overflow-hidden"
      >
        {/* Cabeçalho Principal */}
        <div className="bg-[#1B5E20] px-6 py-4 flex items-center justify-between text-[#FFFFFF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1A1A1A] border border-[#B7FF00] flex items-center justify-center">
              <GameIcon name="icon-penalty" size={26} />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#FFEA00]">
                MOMENTO DECISIVO — MARCA DA CAL
              </span>
              <h3 className="font-heading font-extrabold text-base sm:text-lg text-[#FFFFFF]">
                {contextTitle}
              </h3>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <span className="text-xs text-[#B7FF00] block">Cobrador Oficial</span>
            <span className="font-heading font-bold text-sm text-[#FFEA00]">
              {playerName}
            </span>
          </div>
        </div>

        {/* Barra de Atributos de Cobrança */}
        <div className="px-6 py-3 bg-[#1A1A1A] border-b border-[#1B5E20] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-[#FFFFFF]">
              <GameIcon name="icon-boot" size={16} />
              Finalização: <strong className="font-heading text-[#B7FF00]">{finishingAttr}</strong>
            </span>
            <span className="flex items-center gap-1.5 font-medium text-[#FFFFFF]">
              <GameIcon name="icon-happiness" size={16} />
              Frieza: <strong className="font-heading text-[#B7FF00]">{composureAttr}</strong>
            </span>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#1B5E20] border border-[#B7FF00] text-[#B7FF00] font-heading font-bold">
            Precisão Estimada: {precisionScore}%
          </span>
        </div>

        {/* Tela do Gol com CSS Grid 3x2 Mapeado sobre o Vão da Trave */}
        <div className="p-5">
          <div className="relative w-full aspect-[800/460] rounded-[20px] overflow-hidden border-2 border-[#1B5E20] select-none bg-[#1B5E20]">
            <img
              src={goalBgUrl}
              alt="Visão do Gol"
              className="w-full h-full object-cover"
              draggable={false}
            />

            {/* CSS Grid 3 colunas x 2 linhas posicionado exatamente sobre o vão do gol */}
            <div
              className="absolute grid grid-cols-3 grid-rows-2 gap-1.5 p-1.5"
              style={{
                left: '16.5%',
                top: '16.5%',
                width: '67%',
                height: '56%',
              }}
            >
              {GOAL_ZONES.map((zone) => {
                const isPicked = selectedZone?.id === zone.id;
                const isKeeperHere = keeperZone?.id === zone.id && (isShooting || outcome);

                return (
                  <button
                    key={zone.id}
                    type="button"
                    disabled={isShooting || Boolean(outcome)}
                    onClick={() => handleSelectZone(zone)}
                    className={`group relative rounded-[12px] border-2 transition-all flex flex-col items-center justify-center p-2 text-center ${
                      isPicked
                        ? 'border-[#FFEA00] bg-[#FFEA00]/30'
                        : 'border-[#FFFFFF]/35 bg-[#1B5E20]/20 hover:bg-[#B7FF00]/25 hover:border-[#B7FF00]'
                    }`}
                  >
                    <span className="text-[10px] sm:text-xs font-heading font-bold text-[#FFFFFF] px-1.5 py-0.5 rounded bg-[#1A1A1A]/80 group-hover:bg-[#1B5E20]">
                      {zone.label}
                    </span>

                    {/* Luvas do Goleiro Adversário quando pula neste canto */}
                    {isKeeperHere && (
                      <motion.div
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      >
                        <div className="px-2.5 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[11px] border-2 border-[#1A1A1A]">
                          GOLEIRO
                        </div>
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bola animada na Marca da Cal -> Zona escolhida */}
            <motion.div
              animate={
                selectedZone
                  ? {
                      x:
                        outcome === 'post'
                          ? selectedZone.ballTargetX * 1.18
                          : selectedZone.ballTargetX,
                      y:
                        outcome === 'post'
                          ? selectedZone.ballTargetY * 1.12
                          : selectedZone.ballTargetY,
                      scale: 0.58,
                      rotate: 540,
                    }
                  : { x: 0, y: 0, scale: 1, rotate: 0 }
              }
              transition={{ duration: 0.48, ease: 'easeOut' }}
              className="absolute left-1/2 bottom-[6%] -translate-x-1/2 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center pointer-events-none drop-shadow-xl"
            >
              <GameIcon name="icon-ball" size={52} />
            </motion.div>
          </div>

          {/* Resultado ou Instrução */}
          <div className="mt-4">
            {!outcome ? (
              <div className="text-center py-2">
                <p className="text-sm font-medium text-[#FFFFFF]">
                  Clique em uma das <strong className="text-[#B7FF00]">6 zonas do gol</strong> acima para definir o canto da batida.
                </p>
                <p className="text-xs text-[#FFFFFF] mt-0.5">
                  Cantos superiores dificultam a defesa do goleiro, mas exigem maior precisão de finalização.
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-[18px] border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  outcome === 'goal'
                    ? 'bg-[#1B5E20] border-[#B7FF00]'
                    : 'bg-[#1A1A1A] border-[#FFEA00]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <GameIcon
                    name={outcome === 'goal' ? 'icon-ball' : 'icon-whistle'}
                    size={36}
                  />
                  <div>
                    <h4
                      className={`font-heading font-extrabold text-base ${
                        outcome === 'goal' ? 'text-[#B7FF00]' : 'text-[#FFEA00]'
                      }`}
                    >
                      {outcome === 'goal'
                        ? 'GOOOOL! COBRANÇA PERFEITA!'
                        : outcome === 'saved'
                        ? 'DEFENDEU O GOLEIRO!'
                        : 'NA TRAVE / PARA FORA!'}
                    </h4>
                    <p className="text-xs text-[#FFFFFF]">
                      {outcome === 'goal'
                        ? `${playerName} deslocou o goleiro no ${selectedZone?.label} (+1 Gol na temporada, +Moral e +Torcida).`
                        : outcome === 'saved'
                        ? `O goleiro adivinhou o ${selectedZone?.label} e fez a defesa.`
                        : `Você buscou o ${selectedZone?.label} com força excessiva e a bola explodiu no travessão.`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full sm:w-auto px-6 py-3 rounded-[16px] bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all shrink-0"
                >
                  Continuar Partida
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
