import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { EventChoice, GameEventTemplate } from '../../types/game';
import { GameIcon } from '../ui/GameIcon';

interface RandomEventModalProps {
  event: GameEventTemplate | null;
  playerBalance: number;
  queueIndex: number;
  queueTotal: number;
  onSelectChoice: (event: GameEventTemplate, choice: EventChoice) => {
    outcomeText: string;
    wasSuccess: boolean;
  };
  onNextEvent: () => void;
}

const CATEGORY_LABELS: Record<GameEventTemplate['category'], string> = {
  campo: 'DECISÃO EM CAMPO',
  vestiario: 'BASTIDORES & VESTIÁRIO',
  midia: 'IMPRENSA & MÍDIA',
  mercado: 'MERCADO & EMPRESÁRIO',
  vida_pessoal: 'VIDA PESSOAL & FAMA',
  financas: 'FINANÇAS & NEGÓCIOS',
};

export const RandomEventModal: React.FC<RandomEventModalProps> = ({
  event,
  playerBalance,
  queueIndex,
  queueTotal,
  onSelectChoice,
  onNextEvent,
}) => {
  const [resolvedOutcome, setResolvedOutcome] = useState<{
    outcomeText: string;
    wasSuccess: boolean;
  } | null>(null);

  if (!event) return null;

  const handleChoose = (choice: EventChoice) => {
    if (resolvedOutcome) return;
    const res = onSelectChoice(event, choice);
    setResolvedOutcome(res);
  };

  const handleContinue = () => {
    setResolvedOutcome(null);
    onNextEvent();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/85 backdrop-blur-sm p-4">
      <motion.div
        key={event.id}
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#1A1A1A] rounded-[24px] border-2 border-[#B7FF00] overflow-hidden"
      >
        {/* Header estilo BitLife Clean */}
        <div className="bg-[#1B5E20] px-6 py-4 flex items-center justify-between text-[#FFFFFF]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#1A1A1A] border border-[#B7FF00] flex items-center justify-center shrink-0">
              <GameIcon name={event.icon} size={28} />
            </div>
            <div>
              <span className="text-[11px] font-heading font-bold tracking-wider text-[#FFEA00] uppercase block">
                {CATEGORY_LABELS[event.category]}
              </span>
              <h3 className="font-heading font-extrabold text-base sm:text-lg leading-snug text-[#FFFFFF]">
                {event.title}
              </h3>
            </div>
          </div>
          {queueTotal > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-[#1A1A1A] text-[#B7FF00] text-xs font-heading font-bold">
              {queueIndex + 1}/{queueTotal}
            </span>
          )}
        </div>

        {/* Corpo curto (2 a 3 linhas) */}
        <div className="p-6 space-y-5">
          <div className="p-4 rounded-[18px] bg-[#1A1A1A] border border-[#1B5E20]">
            <p className="text-sm sm:text-[15px] text-[#FFFFFF] leading-relaxed font-normal">
              {event.text}
            </p>
          </div>

          {!resolvedOutcome ? (
            <div className="space-y-2.5">
              <p className="text-xs font-heading font-bold uppercase tracking-wider text-[#B7FF00]">
                Escolha sua atitude:
              </p>
              {event.choices.map((choice, idx) => {
                const canAfford =
                  !choice.requiresMinBalance || playerBalance >= choice.requiresMinBalance;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => handleChoose(choice)}
                    className={`w-full text-left px-4 py-3.5 rounded-[16px] border transition-all flex items-center justify-between gap-3 ${
                      canAfford
                        ? 'bg-[#1A1A1A] hover:bg-[#1B5E20] border-[#1B5E20] hover:border-[#B7FF00] text-[#FFFFFF]'
                        : 'bg-[#1A1A1A] border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-sm font-medium">{choice.label}</span>
                    {choice.requiresMinBalance && (
                      <span className="text-xs font-heading font-bold px-2.5 py-1 rounded-full bg-[#FFEA00] text-[#1A1A1A] shrink-0">
                        R$ {choice.requiresMinBalance.toLocaleString('pt-BR')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div
                className={`p-4 rounded-[18px] border ${
                  resolvedOutcome.wasSuccess
                    ? 'bg-[#1B5E20] border-[#B7FF00]'
                    : 'bg-[#1A1A1A] border-[#FFEA00]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <GameIcon
                    name={resolvedOutcome.wasSuccess ? 'icon-overall' : 'icon-whistle'}
                    size={24}
                  />
                  <div>
                    <span className="text-xs font-heading font-bold uppercase tracking-wider text-[#B7FF00] block mb-1">
                      DESFECHO DA DECISÃO
                    </span>
                    <p className="text-sm text-[#FFFFFF] font-medium">
                      {resolvedOutcome.outcomeText}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className="w-full py-3.5 rounded-[16px] bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm transition-all"
              >
                Confirmar e Continuar
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
