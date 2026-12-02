import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GameIcon } from '../components/ui/GameIcon';
import { INVESTMENTS_CATALOG } from '../data/items/investmentsCatalog';
import { getSlotTotalNetWorth } from '../hooks/useCareerEngine';
import { CareerSlot } from '../types/game';

interface InvestmentsTabProps {
  slot: CareerSlot;
  onTradeInvestment: (
    code: string,
    action: 'apply' | 'redeem',
    amount: number
  ) => void;
}

export const InvestmentsTab: React.FC<InvestmentsTabProps> = ({
  slot,
  onTradeInvestment,
}) => {
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>(
    {}
  );
  const summary = getSlotTotalNetWorth(slot);

  const getAmountForCode = (code: string, minEntry: number) =>
    customAmounts[code] ?? minEntry;

  return (
    <div className="space-y-8">
      {/* Faixa de Resumo Financeiro Ampla (Sem excesso de cards) */}
      <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-3">
          <GameIcon name="icon-money" size={38} />
          <div>
            <span className="text-xs text-[#FFFFFF] block">
              Saldo Disponível
            </span>
            <strong className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              R$ {slot.balance.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <GameIcon name="icon-stocks" size={38} />
          <div>
            <span className="text-xs text-[#FFFFFF] block">
              Carteira Aplicada
            </span>
            <strong className="font-heading font-extrabold text-2xl text-[#B7FF00]">
              R$ {summary.investmentsTotal.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <GameIcon name="icon-house" size={38} />
          <div>
            <span className="text-xs text-[#FFFFFF] block">Valor em Bens</span>
            <strong className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              R$ {summary.assetsTotal.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <GameIcon name="icon-trophy" size={38} />
          <div>
            <span className="text-xs text-[#FFFFFF] block">
              Patrimônio Total
            </span>
            <strong className="font-heading font-extrabold text-2xl text-[#B7FF00]">
              R$ {summary.totalNetWorth.toLocaleString('pt-BR')}
            </strong>
          </div>
        </div>
      </div>

      {/* Gráficos Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b-2 border-[#1B5E20]">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2.5 mb-4">
            <GameIcon name="icon-invest-up" size={28} />
            <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
              Evolução do Patrimônio & Investimentos
            </h3>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={slot.net_worth_history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1B5E20" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#FFFFFF' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#FFFFFF' }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `R$ ${Number(value).toLocaleString('pt-BR')}`,
                    '',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="totalNetWorth"
                  name="Patrimônio Total"
                  stroke="#B7FF00"
                  strokeWidth={3}
                  fill="#1B5E20"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex items-center gap-2.5 mb-4">
            <GameIcon name="icon-overall" size={28} />
            <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
              Evolução de Overall ({slot.overall} OVR)
            </h3>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={slot.net_worth_history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1B5E20" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#FFFFFF' }} />
                <YAxis domain={[50, 99]} tick={{ fontSize: 11, fill: '#FFFFFF' }} />
                <Tooltip />
                <Bar
                  dataKey="overall"
                  name="Overall"
                  fill="#FFEA00"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lista Ampla de Investimentos (Ícones SEM fundo) */}
      <div className="space-y-4">
        <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
          Aplicar ou Resgatar Investimentos
        </h3>

        <div className="divide-y divide-[#1B5E20]">
          {INVESTMENTS_CATALOG.map((item) => {
            const activePos = slot.investments.find(
              (i) => i.asset_code === item.code
            );
            const selectedAmount = getAmountForCode(item.code, item.min_entry);
            const canApply = slot.balance >= selectedAmount;

            return (
              <div
                key={item.code}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  {/* ÍCONE 100% SEM FUNDO */}
                  <GameIcon name={item.icon} size={38} className="mt-1" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                        {item.name}
                      </h4>
                      <span className="text-xs font-heading font-bold text-[#FFEA00]">
                        Risco {item.risk_label} ({item.expected_monthly_min}% a +
                        {item.expected_monthly_max}%/mês)
                      </span>
                    </div>
                    <p className="text-xs text-[#FFFFFF] mt-0.5">
                      {item.description}
                    </p>
                    {activePos && (
                      <p className="text-xs font-heading font-extrabold text-[#B7FF00] mt-1">
                        Aplicado Atual: R${' '}
                        {activePos.current_value.toLocaleString('pt-BR')} (Último
                        mês: {activePos.last_month_change_pct >= 0 ? '+' : ''}
                        {activePos.last_month_change_pct}%)
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={selectedAmount}
                    onChange={(e) =>
                      setCustomAmounts((p) => ({
                        ...p,
                        [item.code]: Math.max(
                          1000,
                          Number(e.target.value) || item.min_entry
                        ),
                      }))
                    }
                    className="w-32 px-3 py-2 rounded-xl bg-[#1A1A1A] border border-[#1B5E20] font-heading font-bold text-xs text-[#FFFFFF]"
                  />
                  <button
                    type="button"
                    disabled={!canApply}
                    onClick={() =>
                      onTradeInvestment(item.code, 'apply', selectedAmount)
                    }
                    className={`px-4 py-2 rounded-xl font-heading font-bold text-xs ${
                      canApply
                        ? 'bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                        : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                    }`}
                  >
                    Aplicar
                  </button>
                  <button
                    type="button"
                    disabled={!activePos || activePos.current_value <= 0}
                    onClick={() =>
                      activePos &&
                      onTradeInvestment(
                        item.code,
                        'redeem',
                        Math.min(activePos.current_value, selectedAmount)
                      )
                    }
                    className={`px-4 py-2 rounded-xl font-heading font-bold text-xs ${
                      activePos && activePos.current_value > 0
                        ? 'bg-[#FFEA00] hover:bg-[#B7FF00] text-[#1A1A1A]'
                        : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                    }`}
                  >
                    Resgatar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
