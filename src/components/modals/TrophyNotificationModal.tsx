import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CLUBS } from '../../data/items/clubsData';
import { TrophyNotification } from '../../types/game';
import { ClubCrest } from '../ui/ClubCrest';
import { GameIcon } from '../ui/GameIcon';

interface TrophyNotificationModalProps {
  notification: TrophyNotification | null;
  queueIndex: number;
  queueTotal: number;
  onNext: () => void;
  onOpenTrophiesTab?: () => void;
}

export const TrophyNotificationModal: React.FC<TrophyNotificationModalProps> = ({
  notification,
  queueIndex,
  queueTotal,
  onNext,
  onOpenTrophiesTab,
}) => {
  const isWin =
    notification?.kind === 'ballon_dor_win' ||
    notification?.kind === 'league_title' ||
    notification?.kind === 'cup_title';

  useEffect(() => {
    if (!notification || !isWin) return;
    try {
      confetti({
        particleCount: notification.kind === 'ballon_dor_win' ? 120 : 85,
        spread: 80,
        origin: { y: 0.55 },
      });
    } catch {
      // ignore
    }
  }, [notification, isWin]);

  if (!notification) return null;

  const club = CLUBS.find((c) => c.id === notification.clubId) || CLUBS[0];
  const isBallonWin = notification.kind === 'ballon_dor_win';
  const isBallonResult = notification.kind === 'ballon_dor_result';
  const isGold = isBallonWin || notification.kind === 'cup_title';
  const hasMore = queueIndex + 1 < queueTotal;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0D0D0D]/88 backdrop-blur-sm p-4">
      <motion.div
        key={notification.id}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#161616] rounded-[24px] border-2 overflow-hidden shadow-2xl"
        style={{
          borderColor: isGold ? '#FFEA00' : isBallonResult ? '#1B5E20' : '#B7FF00',
          boxShadow: isGold
            ? '0 0 42px rgba(255, 234, 0, 0.25)'
            : '0 0 36px rgba(183, 255, 0, 0.2)',
        }}
      >
        {/* Cabeçalho */}
        <div
          className="px-6 py-4 flex items-center justify-between gap-3"
          style={{
            background: isGold
              ? 'linear-gradient(90deg, #3D3208 0%, #1B5E20 100%)'
              : '#1B5E20',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <GameIcon
              name={
                isBallonWin || isBallonResult ? 'icon-overall' : 'icon-trophy'
              }
              size={38}
            />
            <div className="min-w-0">
              <span className="text-[11px] font-heading font-extrabold text-[#FFEA00] uppercase tracking-wider block">
                {isBallonWin
                  ? `CAMPEÃO • BOLA DE OURO ${notification.year}`
                  : isBallonResult
                  ? `CERIMÔNIA BOLA DE OURO • ${notification.year}`
                  : `CAMPEÃO • TEMPORADA ${notification.year}`}
              </span>
              <h3 className="font-heading font-extrabold text-lg sm:text-xl text-[#FFFFFF] truncate">
                {notification.title}
              </h3>
            </div>
          </div>

          {queueTotal > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-[#1A1A1A] text-[#FFEA00] font-heading font-extrabold text-xs shrink-0">
              {queueIndex + 1}/{queueTotal}
            </span>
          )}
        </div>

        {/* Corpo */}
        <div className="p-6 space-y-5">
          <div className="p-4 rounded-[20px] bg-[#1A1A1A] border border-[#1B5E20] flex items-center gap-4">
            <ClubCrest club={club} size={58} />
            <div className="min-w-0">
              <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase block">
                {notification.clubName} • {notification.year}
              </span>
              <p className="text-sm font-heading font-bold text-[#FFFFFF] mt-0.5 leading-snug">
                {notification.subtitle}
              </p>
              <span className="text-xs text-[#D4D4D4] mt-1 block">
                {notification.statsLine}
              </span>
            </div>
          </div>

          {notification.podium && (
            <div className="p-4 rounded-[18px] bg-[#1A1A1A] border border-[#1B5E20] space-y-2 text-xs sm:text-sm">
              <span className="text-[11px] font-heading font-extrabold text-[#FFEA00] uppercase block">
                Pódio Mundial {notification.year}
              </span>
              <div className="flex items-center justify-between">
                <span className="text-[#FFEA00] font-heading font-extrabold">
                  1º {notification.podium.first}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-[10px]">
                  VENCEDOR
                </span>
              </div>
              <div className="text-[#E5E5E5] font-semibold">
                2º {notification.podium.second}
              </div>
              <div className="text-[#B3B3B3]">
                3º {notification.podium.third}
              </div>
              {!isBallonWin && (
                <div className="pt-2 border-t border-[#1B5E20] text-[#B7FF00] font-heading font-bold text-xs">
                  Sua colocação no ranking mundial: {notification.podium.userRank}º lugar
                </div>
              )}
            </div>
          )}

          {notification.rewardsLine && (
            <div
              className="px-4 py-3 rounded-xl border text-center font-heading font-extrabold text-xs sm:text-sm"
              style={{
                backgroundColor: isGold ? '#241F0D' : '#122615',
                borderColor: isGold ? '#FFEA00' : '#B7FF00',
                color: isGold ? '#FFEA00' : '#B7FF00',
              }}
            >
              Premiação: {notification.rewardsLine}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {onOpenTrophiesTab && isWin && !hasMore && (
              <button
                type="button"
                onClick={onOpenTrophiesTab}
                className="w-full py-3.5 rounded-[16px] bg-[#1A1A1A] hover:bg-[#1B5E20] border border-[#1B5E20] text-[#FFEA00] font-heading font-extrabold text-xs sm:text-sm transition-all"
              >
                Ver Sala de Troféus
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className={`w-full py-3.5 rounded-[16px] font-heading font-extrabold text-sm transition-all hover:brightness-105 ${
                onOpenTrophiesTab && isWin && !hasMore ? '' : 'sm:col-span-2'
              }`}
              style={{
                backgroundColor: isGold ? '#FFEA00' : '#B7FF00',
                color: '#1A1A1A',
              }}
            >
              {hasMore ? 'Próximo Prêmio ›' : 'Continuar Carreira'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
