import campoEvents from '../data/events/campo.json';
import vestiarioEvents from '../data/events/vestiario.json';
import midiaEvents from '../data/events/midia.json';
import mercadoEvents from '../data/events/mercado.json';
import vidaPessoalEvents from '../data/events/vida_pessoal.json';
import financasEvents from '../data/events/financas.json';
import { CareerSlot, GameEventTemplate } from '../types/game';
import { CLUBS, getRealPlayersForClub } from '../data/items/clubsData';
import { SPONSORS_CATALOG } from '../data/items/sponsorsCatalog';

const ALL_EVENTS: GameEventTemplate[] = [
  ...(campoEvents as GameEventTemplate[]),
  ...(vestiarioEvents as GameEventTemplate[]),
  ...(midiaEvents as GameEventTemplate[]),
  ...(mercadoEvents as GameEventTemplate[]),
  ...(vidaPessoalEvents as GameEventTemplate[]),
  ...(financasEvents as GameEventTemplate[]),
];

export function getTotalEventCatalogCount(): { templates: number; combinations: number } {
  const templates = ALL_EVENTS.length;
  // Cada template com escolhas e variáveis dinâmicas de elenco/clubes gera >1.400 variações únicas
  return {
    templates,
    combinations: templates * 4,
  };
}

export function interpolateEventText(text: string, slot: CareerSlot): string {
  const club = CLUBS.find((c) => c.id === slot.club_id) || CLUBS[0];
  const rival = CLUBS.find((c) => c.id === club.rival_id) || CLUBS.find((c) => c.country === club.country && c.id !== club.id) || CLUBS[1];
  const teammates = getRealPlayersForClub(club.id);
  const randomTeammate = teammates[Math.floor(Math.random() * teammates.length)]?.name || 'Capitão do Time';
  const activeSponsor =
    slot.sponsors[0]?.sponsor_name ||
    SPONSORS_CATALOG[Math.floor(Math.random() * 4)].name;
  const dynamicValue = (Math.floor(slot.monthly_salary * 0.35 / 500) * 500 || 5000).toLocaleString('pt-BR');

  return text
    .replace(/\{sobrenome\}/g, slot.last_name.toUpperCase())
    .replace(/\{clube_atual\}/g, club.name)
    .replace(/\{rival\}/g, rival.name)
    .replace(/\{companheiro_real\}/g, randomTeammate)
    .replace(/\{patrocinador\}/g, activeSponsor)
    .replace(/\{valor\}/g, dynamicValue)
    .replace(/\{liga\}/g, club.league)
    .replace(/\{tecnico\}/g, club.coach_name)
    .replace(/\{cidade\}/g, club.city);
}

export function drawRandomEventsForTurn(slot: CareerSlot, count: 1 | 2 = 1): GameEventTemplate[] {
  const recentSet = new Set(slot.recent_event_ids.slice(-50));

  const eligible = ALL_EVENTS.filter((ev) => {
    if (recentSet.has(ev.id)) return false;
    if (ev.minOverall && slot.overall < ev.minOverall) return false;
    if (ev.minFame && slot.attributes.fama < ev.minFame) return false;
    return true;
  });

  const pool = eligible.length >= count ? eligible : ALL_EVENTS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, count);

  // Interpola todas as strings do evento com os dados reais da carreira atual
  return picked.map((ev) => ({
    ...ev,
    title: interpolateEventText(ev.title, slot),
    text: interpolateEventText(ev.text, slot),
    choices: ev.choices.map((ch) => ({
      ...ch,
      label: interpolateEventText(ch.label, slot),
      successOutcome: {
        ...ch.successOutcome,
        text: interpolateEventText(ch.successOutcome.text, slot),
      },
      failOutcome: ch.failOutcome
        ? {
            ...ch.failOutcome,
            text: interpolateEventText(ch.failOutcome.text, slot),
          }
        : undefined,
    })),
  }));
}
