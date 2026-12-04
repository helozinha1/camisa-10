import React from 'react';
import { ClubCrest } from '../components/ui/ClubCrest';
import { GameIcon } from '../components/ui/GameIcon';
import { CLUBS } from '../data/items/clubsData';
import { CareerSlot, TrophyRecord } from '../types/game';

interface TrophiesTabProps {
  slot: CareerSlot;
}

export const TrophiesTab: React.FC<TrophiesTabProps> = ({ slot }) => {
  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];

  // Constrói lista completa unindo trophy_cabinet + histórico de temporadas/Bola de Ouro (sem duplicar Bola de Ouro!)
  const cabinet: TrophyRecord[] = [...(slot.trophy_cabinet || [])];
  for (const h of slot.history || []) {
    for (const title of h.trophies || []) {
      const isBallonDor = title.toLowerCase().includes('bola de ouro');
      const exists = cabinet.some(
        (t) =>
          t.year === h.season_year &&
          (t.title === title ||
            (isBallonDor && t.title.toLowerCase().includes('bola de ouro')))
      );
      if (!exists) {
        cabinet.push({
          id: `hist-${h.season_year}-${title}`,
          title: isBallonDor ? 'Bola de Ouro FIFA' : title,
          competition_type: isBallonDor
            ? 'individual'
            : title.includes('Libertadores') ||
              title.includes('Sul-Americana') ||
              title.includes('Champions') ||
              title.includes('Europa')
            ? 'continental'
            : 'league',
          year: h.season_year,
          club_id: h.club_id,
          club_name: h.club_name,
          summary: `${h.matches} jogos • ${h.goals} gols • ${h.assists} assistências`,
        });
      }
    }
  }

  const leagueTitles = cabinet.filter((t) => t.competition_type === 'league');
  const continentalTitles = cabinet.filter(
    (t) => t.competition_type === 'continental'
  );
  const cupTitles = cabinet.filter(
    (t) =>
      t.competition_type === 'cup' || t.competition_type === 'national_team'
  );
  const individualTitles = cabinet.filter(
    (t) => t.competition_type === 'individual'
  );

  const activeContComp =
    slot.continental_competition ||
    (club.division === 1
      ? club.strength >= 76
        ? 'CONMEBOL Libertadores'
        : 'CONMEBOL Sul-Americana'
      : 'Copa Nacional');

  return (
    <div className="space-y-8">
      {/* Cabeçalho da Sala de Troféus */}
      <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b-2 border-[#1B5E20]">
        <div className="flex items-center gap-4">
          <GameIcon name="icon-medal" size={44} />
          <div>
            <span className="text-xs font-heading font-extrabold text-[#B7FF00] uppercase block">
              GALERIA OFICIAL DO ATLETA
            </span>
            <h2 className="font-heading font-extrabold text-2xl text-[#FFFFFF]">
              Sala de Troféus & Títulos ({cabinet.length})
            </h2>
            <p className="text-xs text-[#FFFFFF]/80">
              Competição Continental da Temporada ({slot.current_year}):{' '}
              <strong className="text-[#FFEA00]">{activeContComp}</strong> •
              Fase Atual:{' '}
              <strong className="text-[#B7FF00]">
                {slot.continental_stage || 'Fase de Grupos'}
              </strong>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20]">
            <span className="text-[10px] font-heading font-bold text-[#FFFFFF] uppercase block">
              Ligas Nacionais
            </span>
            <strong className="font-heading font-extrabold text-xl text-[#B7FF00]">
              {leagueTitles.length}
            </strong>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20]">
            <span className="text-[10px] font-heading font-bold text-[#FFFFFF] uppercase block">
              Continentais
            </span>
            <strong className="font-heading font-extrabold text-xl text-[#FFEA00]">
              {continentalTitles.length}
            </strong>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20]">
            <span className="text-[10px] font-heading font-bold text-[#FFFFFF] uppercase block">
              Copas & Seleção
            </span>
            <strong className="font-heading font-extrabold text-xl text-[#B7FF00]">
              {cupTitles.length}
            </strong>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20]">
            <span className="text-[10px] font-heading font-bold text-[#FFFFFF] uppercase block">
              Bolas de Ouro
            </span>
            <strong className="font-heading font-extrabold text-xl text-[#FFEA00]">
              {individualTitles.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Estante de Troféus Conquistados */}
      {cabinet.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] text-center space-y-3">
          <div className="flex justify-center">
            <GameIcon name="icon-trophy" size={52} />
          </div>
          <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
            Sua estante ainda está esperando o primeiro troféu!
          </h3>
          <p className="text-xs text-[#FFFFFF]/80 max-w-lg mx-auto">
            Dispute a Liga Nacional até Dezembro e avance nas fases eliminatórias (Grupos ➔ Oitavas ➔ Quartas ➔ Semifinal ➔ Final) da{' '}
            <strong className="text-[#FFEA00]">{activeContComp}</strong> para levantar a taça e gravar seu nome na história!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cabinet.map((trophy) => {
            const tClub =
              CLUBS.find((c) => c.id === trophy.club_id) || club;
            const isGold =
              trophy.competition_type === 'continental' ||
              trophy.competition_type === 'individual' ||
              trophy.competition_type === 'national_team';

            return (
              <div
                key={trophy.id}
                className={`p-5 rounded-2xl bg-[#1A1A1A] border-2 flex flex-col justify-between gap-4 ${
                  isGold ? 'border-[#FFEA00]' : 'border-[#B7FF00]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <GameIcon
                      name={
                        trophy.competition_type === 'individual'
                          ? 'icon-overall'
                          : 'icon-trophy'
                      }
                      size={38}
                    />
                    <div>
                      <span
                        className={`px-2 py-0.5 rounded-full font-heading font-extrabold text-[10px] uppercase inline-block mb-1 ${
                          isGold
                            ? 'bg-[#FFEA00] text-[#1A1A1A]'
                            : 'bg-[#B7FF00] text-[#1A1A1A]'
                        }`}
                      >
                        CAMPEÃO • {trophy.year}
                      </span>
                      <h4 className="font-heading font-extrabold text-base text-[#FFFFFF]">
                        {trophy.title}
                      </h4>
                    </div>
                  </div>
                  <ClubCrest club={tClub} size={32} />
                </div>

                <div className="pt-3 border-t border-[#1B5E20] flex items-center justify-between text-xs">
                  <span className="font-heading font-bold text-[#B7FF00]">
                    {trophy.club_name}
                  </span>
                  <span className="text-[#FFFFFF]/80">{trophy.summary}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Linha de Títulos Disponíveis na Carreira */}
      <div className="space-y-4 pt-4 border-t-2 border-[#1B5E20]">
        <h3 className="font-heading font-extrabold text-lg text-[#FFFFFF]">
          Taças & Objetivos da Temporada {slot.current_year}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: club.league,
              desc: 'Pontos corridos até Dezembro. 1º colocado leva a taça!',
              status: 'Em disputa',
              highlight: true,
            },
            {
              title: activeContComp,
              desc: 'Avança por Grupos, Oitavas, Quartas, Semi e Final.',
              status: slot.continental_eliminated
                ? 'Eliminado este ano'
                : slot.continental_stage || 'Fase de Grupos',
              highlight: !slot.continental_eliminated,
            },
            {
              title: 'Copa América / Copa do Mundo',
              desc: 'Datas FIFA com a Seleção nos meses de Jun/Jul e Nov.',
              status: slot.called_to_national_team
                ? 'Convocado'
                : 'Suba seu OVR p/ vaga',
              highlight: slot.called_to_national_team,
            },
            {
              title: 'Bola de Ouro FIFA',
              desc: 'Premiação anual em Dezembro para o melhor do mundo.',
              status: `Nota/Gols contam em ${slot.current_year}`,
              highlight: true,
            },
          ].map((obj, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#1B5E20] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <GameIcon name="icon-medal" size={24} />
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-heading font-extrabold ${
                    obj.highlight
                      ? 'bg-[#B7FF00] text-[#1A1A1A]'
                      : 'bg-[#1A1A1A] border border-[#1B5E20] text-[#FFFFFF]'
                  }`}
                >
                  {obj.status}
                </span>
              </div>
              <h4 className="font-heading font-extrabold text-sm text-[#FFFFFF]">
                {obj.title}
              </h4>
              <p className="text-xs text-[#FFFFFF]/80">{obj.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
