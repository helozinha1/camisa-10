import React from 'react';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
import { SPONSORS_CATALOG } from '../data/items/sponsorsCatalog';
import { MAX_PENDING_TRANSFERS } from '../hooks/useCareerEngine';
import { CareerSlot, TransferOffer } from '../types/game';

interface ContractsAndSponsorsTabProps {
  slot: CareerSlot;
  onAcceptTransfer: (offer: TransferOffer, payReleaseClause: boolean) => void;
  onRejectTransfer: (offerId: string) => void;
}

export const ContractsAndSponsorsTab: React.FC<ContractsAndSponsorsTabProps> = ({
  slot,
  onAcceptTransfer,
  onRejectTransfer,
}) => {
  const currentClub = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const isTransferWindowOpen =
    slot.current_month === 1 || slot.current_month === 12;
  const releaseClause =
    slot.release_clause ||
    slot.monthly_salary * 6 * Math.max(1, slot.contract_years_left);

  return (
    <div className="space-y-10">
      {/* Vínculo Atual (Layout Amplo sem fundo no status da janela e sem botão de spam) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-5">
          <ClubCrest club={currentClub} size={72} />
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
                {currentClub.league}
              </span>
              <span className="text-xs font-heading font-extrabold text-[#FFEA00]">
                • {isTransferWindowOpen ? 'JANELA ABERTA' : 'EM TEMPORADA'}
              </span>
            </div>
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              {currentClub.name}
            </h2>
            <p className="text-xs text-[#FFFFFF] mt-0.5">
              Camisa #{slot.appearance_3d.shirtNumber} •{' '}
              {slot.contract_years_left} temporada(s) restante(s)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-8">
          <div>
            <span className="text-xs text-[#FFFFFF] block">Salário Mensal</span>
            <strong className="font-heading font-extrabold text-xl text-[#B7FF00]">
              R$ {slot.monthly_salary.toLocaleString('pt-BR')}/mês
            </strong>
          </div>
          <div>
            <span className="text-xs text-[#FFFFFF] block">
              Multa Rescisória
            </span>
            <strong className="font-heading font-extrabold text-xl text-[#FFEA00]">
              R$ {releaseClause.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>
      </div>

      {/* Propostas Reais Recebidas pelo Desempenho em Campo (Sem botão de pedir propostas infinitas!) */}
      <div className="space-y-4 pb-8 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-3">
          <GameIcon name="icon-contract" size={32} />
          <div>
            <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
              Propostas Oficiais de Clubes ({slot.pending_transfers.length}/{MAX_PENDING_TRANSFERS})
            </h3>
            <p className="text-xs text-[#FFFFFF]">
              Clubes só enviam propostas de acordo com suas atuações, gols e nota média nas partidas! Guarde até {MAX_PENDING_TRANSFERS} times na mesa ou recuse (há chance rara do clube aumentar a oferta!).
            </p>
          </div>
        </div>

        {slot.pending_transfers.length === 0 ? (
          <p className="text-sm text-[#FFFFFF] py-4">
            Nenhum clube enviou proposta ainda. Destaque-se nas partidas do calendário para receber ofertas oficiais de surpresa ou na janela de fim de ano.
          </p>
        ) : (
          <div className="divide-y divide-[#1B5E20]">
            {slot.pending_transfers.map((offer) => {
              const targetClub =
                CLUBS.find((c) => c.id === offer.club_id) || CLUBS[0];
              const canAffordClause = slot.balance >= releaseClause;

              return (
                <div
                  key={offer.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <ClubCrest club={targetClub} size={54} />
                    <div>
                      <span className="text-xs font-heading font-bold text-[#B7FF00] uppercase">
                        {offer.league} • {offer.role_promise}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                          {offer.club_name}
                        </h4>
                        {offer.counter_offered && (
                          <span className="px-2 py-0.5 rounded-full bg-[#B7FF00] text-[#1A1A1A] font-heading font-extrabold text-[10px] uppercase">
                            Proposta Aumentada
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#FFFFFF]">
                        Salário:{' '}
                        <strong className="text-[#B7FF00]">
                          R$ {offer.monthly_salary.toLocaleString('pt-BR')}/mês
                        </strong>{' '}
                        • Luvas: +R${' '}
                        {offer.signing_bonus.toLocaleString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isTransferWindowOpen ? (
                      <button
                        type="button"
                        onClick={() => onAcceptTransfer(offer, false)}
                        className="px-5 py-3 rounded-xl bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A] font-heading font-extrabold text-xs"
                      >
                        Assinar na Janela (Sem Multa)
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAffordClause}
                        onClick={() => onAcceptTransfer(offer, true)}
                        className={`px-5 py-3 rounded-xl font-heading font-extrabold text-xs ${
                          canAffordClause
                            ? 'bg-[#FFEA00] hover:bg-[#B7FF00] text-[#1A1A1A]'
                            : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                        }`}
                      >
                        {canAffordClause
                          ? `Pagar Multa (R$ ${releaseClause.toLocaleString('pt-BR')}) e Sair`
                          : 'Aguarde Fim da Temporada (Dez/Jan)'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRejectTransfer(offer.id)}
                      className="px-4 py-3 rounded-xl bg-[#261416] hover:bg-[#7F1D1D] border border-[#5C232A] text-[#FDA4AF] hover:text-[#FFFFFF] font-heading font-extrabold text-xs transition-all"
                    >
                      {offer.counter_offered ? 'Recusar de Vez' : 'Recusar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Patrocinadores Ativos (Patrocínios agora só vêm do nada após bons jogos!) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GameIcon name="icon-sponsor" size={32} />
            <div>
              <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
                Contratos de Patrocínio Ativos ({slot.sponsors.length}/3)
              </h3>
              <p className="text-xs text-[#FFFFFF]">
                As marcas enviam propostas surpresa após grandes atuações, de acordo com seu nível de jogo e fama!
              </p>
            </div>
          </div>
          <span className="font-heading font-extrabold text-sm text-[#B7FF00]">
            +R${' '}
            {slot.sponsors
              .reduce((acc, s) => acc + s.monthly_value, 0)
              .toLocaleString('pt-BR')}
            /mês
          </span>
        </div>

        {slot.sponsors.length === 0 ? (
          <p className="text-sm text-[#FFFFFF] py-4">
            Você ainda não possui patrocinador ativo. Jogue bem nas rodadas para chamar a atenção de patrocinadores locais, nacionais e globais!
          </p>
        ) : (
          <div className="divide-y divide-[#1B5E20]">
            {slot.sponsors.map((sp) => {
              const catInfo = SPONSORS_CATALOG.find(
                (c) => c.id === sp.sponsor_id
              );
              const currentMetric =
                sp.goal_type === 'goals'
                  ? slot.season_stats.goals
                  : sp.goal_type === 'matches'
                  ? slot.season_stats.matches
                  : sp.goal_type === 'assists'
                  ? slot.season_stats.assists
                  : slot.overall;
              const pct = Math.min(
                100,
                Math.round((currentMetric / sp.goal_target) * 100)
              );

              return (
                <div
                  key={sp.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="h-11 px-3.5 rounded-xl flex items-center gap-2 text-white font-heading font-extrabold text-xs"
                      style={{ backgroundColor: catInfo?.color || '#1B5E20' }}
                    >
                      <img
                        src={catInfo?.logo_url || sp.logo_url}
                        alt={sp.sponsor_name}
                        className="w-6 h-6 object-contain"
                      />
                      <span>{catInfo?.tag || sp.sponsor_name}</span>
                    </div>
                    <div>
                      <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                        {sp.sponsor_name}
                      </h4>
                      <p className="text-xs text-[#FFFFFF]">
                        +R$ {sp.monthly_value.toLocaleString('pt-BR')}/mês •{' '}
                        {sp.months_remaining} meses restantes
                      </p>
                    </div>
                  </div>

                  <div className="sm:w-72 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#FFFFFF]">
                        {sp.goal_description}
                      </span>
                      <strong className="font-heading text-[#FFFFFF]">
                        {currentMetric}/{sp.goal_target}
                      </strong>
                    </div>
                    <div className="w-full h-2.5 bg-[#1B5E20] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#FFEA00] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-heading font-bold text-[#B7FF00] block">
                      {sp.goal_claimed
                        ? 'Bônus de Meta Recebido!'
                        : `Prêmio da Meta: +R$ ${sp.goal_bonus.toLocaleString('pt-BR')}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
