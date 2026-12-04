import React from 'react';
import { motion } from 'framer-motion';
import { CLUBS } from '../../data/items/clubsData';
import { SponsorCatalogItem } from '../../data/items/sponsorsCatalog';
import { TransferOffer } from '../../types/game';
import { ClubCrest } from '../ui/ClubCrest';
import { GameIcon } from '../ui/GameIcon';

interface SurpriseOfferModalProps {
  sponsorOffer: SponsorCatalogItem | null;
  transferOffer: TransferOffer | null;
  isTransferWindowOpen: boolean;
  releaseClause: number;
  playerBalance: number;
  pendingTransfersCount: number;
  maxPendingTransfers: number;
  onAcceptSponsor: (sp: SponsorCatalogItem) => void;
  onAcceptTransfer: (offer: TransferOffer, payReleaseClause: boolean) => void;
  onSaveTransferToTable: (offer: TransferOffer) => void;
  onRejectTransfer: (offer: TransferOffer) => void;
  onClose: () => void;
}

export const SurpriseOfferModal: React.FC<SurpriseOfferModalProps> = ({
  sponsorOffer,
  transferOffer,
  isTransferWindowOpen,
  releaseClause,
  playerBalance,
  pendingTransfersCount,
  maxPendingTransfers,
  onAcceptSponsor,
  onAcceptTransfer,
  onSaveTransferToTable,
  onRejectTransfer,
  onClose,
}) => {
  if (!sponsorOffer && !transferOffer) return null;

  const targetClub = transferOffer
    ? CLUBS.find((c) => c.id === transferOffer.club_id) || CLUBS[0]
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/85 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-[#1A1A1A] rounded-[24px] border-2 border-[#FFEA00] overflow-hidden"
      >
        <div className="bg-[#1B5E20] px-6 py-4 flex items-center justify-between text-[#FFFFFF]">
          <div className="flex items-center gap-3">
            <GameIcon
              name={sponsorOffer ? 'icon-sponsor' : 'icon-contract'}
              size={34}
            />
            <div>
              <span className="text-xs font-heading font-extrabold text-[#FFEA00] uppercase">
                LIGAÇÃO SURPRESA DO SEU EMPRESÁRIO!
              </span>
              <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                {sponsorOffer
                  ? `Proposta de Patrocínio: ${sponsorOffer.name}`
                  : `Proposta Oficial do ${transferOffer?.club_name}`}
              </h3>
            </div>
          </div>
        </div>

        {sponsorOffer ? (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-[20px] bg-[#1A1A1A] border border-[#1B5E20] flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center p-2.5 shrink-0"
                style={{ backgroundColor: sponsorOffer.color }}
              >
                <img
                  src={sponsorOffer.logo_url}
                  alt={sponsorOffer.name}
                  className="w-10 h-10 object-contain"
                />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-bold text-xs">
                  {sponsorOffer.tier_label} • {sponsorOffer.category}
                </span>
                <h4 className="font-heading font-extrabold text-lg text-[#FFFFFF] mt-1">
                  {sponsorOffer.name}
                </h4>
                <p className="text-xs text-[#FFFFFF]">
                  Viu seu desempenho recente e quer estampar a marca no seu perfil!
                </p>
              </div>
            </div>

            <div className="p-4 rounded-[18px] bg-[#1A1A1A] border border-[#1B5E20] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#FFFFFF]">Valor Fixo Mensal:</span>
                <strong className="font-heading text-[#B7FF00]">
                  +R$ {sponsorOffer.monthly_value.toLocaleString('pt-BR')}/mês
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FFFFFF]">Meta da Temporada:</span>
                <strong className="font-heading text-[#FFFFFF]">
                  {sponsorOffer.goal_description}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FFFFFF]">Bônus se bater a meta:</span>
                <strong className="font-heading text-[#FFEA00]">
                  +R$ {sponsorOffer.goal_bonus.toLocaleString('pt-BR')}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onAcceptSponsor(sponsorOffer)}
                className="py-3.5 rounded-[16px] bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm"
              >
                Assinar Patrocínio
              </button>
              <button
                type="button"
                onClick={onClose}
                className="py-3.5 rounded-[16px] bg-[#1A1A1A] hover:bg-[#1B5E20] border border-[#1B5E20] text-[#FFFFFF] font-heading font-bold text-sm"
              >
                Recusar Proposta
              </button>
            </div>
          </div>
        ) : (
          transferOffer &&
          targetClub && (
            <div className="p-6 space-y-5">
              {transferOffer.counter_offered && (
                <div className="px-4 py-2.5 rounded-xl bg-[#B7FF00]/15 border border-[#B7FF00] text-center">
                  <span className="font-heading font-extrabold text-xs text-[#B7FF00] uppercase block">
                    CONTRA-PROPOSTA AUMENTADA!
                  </span>
                  <span className="text-xs text-[#FFFFFF]">
                    O {transferOffer.club_name} insistiu na sua contratação e subiu o salário e as luvas!
                  </span>
                </div>
              )}

              <div className="p-4 rounded-[20px] bg-[#1A1A1A] border border-[#1B5E20] flex items-center gap-4">
                <ClubCrest club={targetClub} size={64} />
                <div>
                  <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
                    {transferOffer.league}
                  </span>
                  <h4 className="font-heading font-extrabold text-xl text-[#FFFFFF]">
                    {transferOffer.club_name}
                  </h4>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FFEA00] text-[#1A1A1A] font-heading font-bold text-xs">
                    {transferOffer.role_promise}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-[18px] bg-[#1A1A1A] border border-[#1B5E20] space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#FFFFFF]">Salário Oferecido:</span>
                  <strong className="font-heading text-[#B7FF00]">
                    R$ {transferOffer.monthly_salary.toLocaleString('pt-BR')}/mês
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FFFFFF]">Luvas de Assinatura:</span>
                  <strong className="font-heading text-[#FFEA00]">
                    +R$ {transferOffer.signing_bonus.toLocaleString('pt-BR')}
                  </strong>
                </div>
                {!isTransferWindowOpen && (
                  <div className="pt-2 border-t border-[#1B5E20] flex justify-between text-[#FFEA00]">
                    <span>Fora da Janela (Multa Rescisória):</span>
                    <strong className="font-heading">
                      -R$ {releaseClause.toLocaleString('pt-BR')}
                    </strong>
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                {isTransferWindowOpen ? (
                  <button
                    type="button"
                    onClick={() => onAcceptTransfer(transferOffer, false)}
                    className="w-full py-3.5 rounded-[16px] bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-sm"
                  >
                    Aceitar Transferência na Janela (Sem Multa)
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={playerBalance < releaseClause}
                    onClick={() => onAcceptTransfer(transferOffer, true)}
                    className={`w-full py-3.5 rounded-[16px] font-heading font-extrabold text-sm ${
                      playerBalance >= releaseClause
                        ? 'bg-[#FFEA00] hover:bg-[#B7FF00] text-[#1A1A1A]'
                        : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                    }`}
                  >
                    {playerBalance >= releaseClause
                      ? `Pagar Multa (R$ ${releaseClause.toLocaleString('pt-BR')}) e Sair Agora`
                      : `Saldo Insuficiente p/ Multa (Aguarde Fim da Temporada)`}
                  </button>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSaveTransferToTable(transferOffer)}
                    className="w-full py-3 px-3 rounded-[16px] bg-[#1A1A1A] hover:bg-[#1B5E20] border border-[#1B5E20] text-[#FFFFFF] font-heading font-bold text-xs transition-all"
                  >
                    Guardar na Mesa ({pendingTransfersCount}/{maxPendingTransfers})
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectTransfer(transferOffer)}
                    className="w-full py-3 px-3 rounded-[16px] bg-[#261416] hover:bg-[#7F1D1D] border border-[#5C232A] text-[#FDA4AF] hover:text-[#FFFFFF] font-heading font-extrabold text-xs transition-all"
                  >
                    {transferOffer.counter_offered
                      ? 'Recusar de Vez (Não vai pra mesa)'
                      : 'Recusar (Não vai pra mesa)'}
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </motion.div>
    </div>
  );
};
