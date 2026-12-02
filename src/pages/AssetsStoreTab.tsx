import React, { useState } from 'react';
import { GameIcon } from '../components/ui/GameIcon';
import { ASSETS_CATALOG } from '../data/items/assetsCatalog';
import {
  AssetCategory,
  CareerSlot,
  CatalogAssetItem,
  IconName,
} from '../types/game';

interface AssetsStoreTabProps {
  slot: CareerSlot;
  onBuyAsset: (item: CatalogAssetItem) => void;
  onToggleRent: (assetId: string) => void;
  onSellAsset: (assetId: string) => void;
}

const CATEGORIES: Array<{
  id: AssetCategory;
  label: string;
  icon: IconName;
  behavior: string;
}> = [
  {
    id: 'carros',
    label: 'Carros',
    icon: 'icon-car',
    behavior: 'Deprecia com o tempo • Alto custo de manutenção',
  },
  {
    id: 'motos',
    label: 'Motos',
    icon: 'icon-moto',
    behavior: 'Deprecia • Custo médio',
  },
  {
    id: 'joias',
    label: 'Joias & Relógios',
    icon: 'icon-jewelry',
    behavior: 'Mantém valor • Aumenta Status e Mídia',
  },
  {
    id: 'casas',
    label: 'Casas & Mansões',
    icon: 'icon-house',
    behavior: 'Valoriza ao longo dos anos • Alto custo fixo',
  },
  {
    id: 'apartamentos',
    label: 'Apartamentos',
    icon: 'icon-apartment',
    behavior: 'Valoriza • Opção de alugar (renda passiva mensal)',
  },
  {
    id: 'terrenos',
    label: 'Terrenos & Fazendas',
    icon: 'icon-land',
    behavior: 'Valorização constante • Baixo custo de manutenção',
  },
];

export const AssetsStoreTab: React.FC<AssetsStoreTabProps> = ({
  slot,
  onBuyAsset,
  onToggleRent,
  onSellAsset,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<AssetCategory>('carros');

  const activeCategoryMeta =
    CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];
  const filteredCatalog = ASSETS_CATALOG.filter(
    (item) => item.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      {/* Meus Bens Adquiridos */}
      <div className="bg-[#1A1A1A] rounded-[22px] p-6 border border-[#1B5E20] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1B5E20]">
          <div className="flex items-center gap-2">
            <GameIcon name="icon-house" size={22} />
            <h3 className="font-heading font-extrabold text-base text-[#FFFFFF]">
              Meu Patrimônio Adquirido ({slot.assets.length})
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-[#FFFFFF]">
              Aluguéis Recebidos:{' '}
              <strong className="font-heading text-[#B7FF00]">
                +R${' '}
                {slot.assets
                  .reduce((acc, a) => acc + (a.is_rented ? a.monthly_rent_income : 0), 0)
                  .toLocaleString('pt-BR')}
                /mês
              </strong>
            </span>
            <span className="text-[#FFFFFF]">
              Manutenção Total:{' '}
              <strong className="font-heading text-[#FFEA00]">
                -R${' '}
                {slot.assets
                  .reduce((acc, a) => acc + a.monthly_maintenance, 0)
                  .toLocaleString('pt-BR')}
                /mês
              </strong>
            </span>
          </div>
        </div>

        {slot.assets.length === 0 ? (
          <p className="text-xs text-[#FFFFFF] py-2">
            Você ainda não adquiriu carros, imóveis ou joias. Use a loja abaixo para construir seu patrimônio!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {slot.assets.map((asset) => {
              const catMeta =
                CATEGORIES.find((c) => c.id === asset.category) || CATEGORIES[0];
              return (
                <div
                  key={asset.id}
                  className="p-4 rounded-[18px] bg-[#1A1A1A] border border-[#1B5E20] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <GameIcon name={catMeta.icon} size={22} />
                        <span className="text-[11px] font-heading font-bold uppercase text-[#B7FF00]">
                          {asset.tier}
                        </span>
                      </div>
                      {asset.is_rented && (
                        <span className="px-2 py-0.5 rounded-full bg-[#B7FF00] text-[#1A1A1A] font-heading font-bold text-[10px]">
                          ALUGADO
                        </span>
                      )}
                    </div>

                    <h4 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                      {asset.name}
                    </h4>

                    <div className="text-xs space-y-1 pt-1">
                      <div className="flex justify-between">
                        <span className="text-[#FFFFFF]">Valor de Mercado:</span>
                        <span className="font-heading font-extrabold text-[#B7FF00]">
                          R$ {asset.current_value.toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#FFFFFF]">Custo Mensal:</span>
                        <span className="font-heading font-bold text-[#FFEA00]">
                          -R$ {asset.monthly_maintenance.toLocaleString('pt-BR')}/mês
                        </span>
                      </div>
                      {asset.category === 'apartamentos' && (
                        <div className="flex justify-between">
                          <span className="text-[#FFFFFF]">Potencial de Aluguel:</span>
                          <span className="font-heading font-bold text-[#B7FF00]">
                            +R$ {asset.monthly_rent_income.toLocaleString('pt-BR')}/mês
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1B5E20]">
                    {asset.category === 'apartamentos' ? (
                      <button
                        type="button"
                        onClick={() => onToggleRent(asset.id)}
                        className={`py-2 rounded-[12px] font-heading font-bold text-xs transition-all ${
                          asset.is_rented
                            ? 'bg-[#FFEA00] text-[#1A1A1A] border border-[#FFEA00]'
                            : 'bg-[#B7FF00] text-[#1A1A1A]'
                        }`}
                      >
                        {asset.is_rented ? 'Pausar Aluguel' : 'Colocar p/ Alugar'}
                      </button>
                    ) : (
                      <div />
                    )}
                    <button
                      type="button"
                      onClick={() => onSellAsset(asset.id)}
                      className="py-2 rounded-[12px] bg-[#1A1A1A] hover:bg-[#FFEA00] text-[#FFFFFF] hover:text-[#1A1A1A] border border-[#1B5E20] font-heading font-bold text-xs transition-all"
                    >
                      Vender Bem
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Seletor das 6 Categorias da Loja de Patrimônio */}
      <div className="bg-[#1A1A1A] rounded-[22px] p-6 border border-[#1B5E20] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
              Loja Oficial de Patrimônio & Luxo
            </h3>
            <p className="text-xs text-[#B7FF00]">{activeCategoryMeta.behavior}</p>
          </div>
          <div className="px-4 py-2 rounded-full bg-[#1B5E20] border border-[#B7FF00] text-[#B7FF00] font-heading font-extrabold text-xs">
            Saldo: R$ {slot.balance.toLocaleString('pt-BR')}
          </div>
        </div>

        {/* Abas de Categorias */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-3 rounded-[16px] border transition-all flex flex-col items-center gap-1.5 text-center ${
                  isActive
                    ? 'bg-[#1B5E20] text-[#B7FF00] border-[#B7FF00]'
                    : 'bg-[#1A1A1A] text-[#FFFFFF] border-[#1B5E20] hover:border-[#B7FF00]'
                }`}
              >
                <GameIcon name={cat.icon} size={24} />
                <span className="font-heading font-bold text-xs">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Cards dos 4 Tiers da Categoria Selecionada */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCatalog.map((item) => {
            const canAfford = slot.balance >= item.price;

            return (
              <div
                key={item.id}
                className="p-5 rounded-[20px] bg-[#1A1A1A] border border-[#1B5E20] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-full font-heading font-extrabold text-[11px] ${
                        item.tier === 'Raridade'
                          ? 'bg-[#FFEA00] text-[#1A1A1A]'
                          : item.tier === 'Luxo'
                          ? 'bg-[#1B5E20] text-[#B7FF00] border border-[#B7FF00]'
                          : 'bg-[#1A1A1A] text-[#FFFFFF] border border-[#1B5E20]'
                      }`}
                    >
                      Faixa: {item.tier}
                    </span>
                    <span
                      className={`text-xs font-heading font-bold ${
                        item.annual_rate >= 0 ? 'text-[#B7FF00]' : 'text-[#FFEA00]'
                      }`}
                    >
                      {item.annual_rate >= 0
                        ? `Valoriza +${Math.round(item.annual_rate * 100)}%/ano`
                        : `Deprecia ${Math.round(item.annual_rate * 100)}%/ano`}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                      {item.name}
                    </h4>
                    <p className="text-xs text-[#FFFFFF] mt-1">{item.description}</p>
                  </div>

                  <div className="p-3.5 rounded-[14px] bg-[#1A1A1A] border border-[#1B5E20] space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#FFFFFF]">Preço de Aquisição:</span>
                      <span className="font-heading font-extrabold text-sm text-[#B7FF00]">
                        R$ {item.price.toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#FFFFFF]">Manutenção Mensal:</span>
                      <span className="font-heading font-bold text-[#FFEA00]">
                        -R$ {item.monthly_maintenance.toLocaleString('pt-BR')}/mês
                      </span>
                    </div>
                    {item.can_rent && (
                      <div className="flex justify-between">
                        <span className="text-[#FFFFFF]">Aluguel Passivo (se alugado):</span>
                        <span className="font-heading font-bold text-[#B7FF00]">
                          +R$ {item.monthly_rent_income.toLocaleString('pt-BR')}/mês
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#FFFFFF]">Impacto Imediato:</span>
                      <span className="font-heading font-bold text-[#B7FF00]">
                        +{item.fame_bonus} Status/Fama • +{item.happiness_bonus} Felicidade
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyAsset(item)}
                  className={`w-full py-3 rounded-[16px] font-heading font-extrabold text-xs transition-all ${
                    canAfford
                      ? 'bg-[#B7FF00] hover:bg-[#FFEA00] text-[#1A1A1A]'
                      : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]/40 cursor-not-allowed'
                  }`}
                >
                  {canAfford
                    ? `Comprar por R$ ${item.price.toLocaleString('pt-BR')}`
                    : 'Saldo Insuficiente'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
