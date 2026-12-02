import {
  CLUBS,
  getCachedLiveSquad,
  getRealPlayersForClub,
  setCachedLiveSquad,
} from '../data/items/clubsData';
import { Club, PlayerPosition, RealPlayer } from '../types/game';

const PHOTO_CACHE_KEY = 'procareer26_player_photos_v3';
const LIVE_ROSTER_STORAGE_KEY = 'procareer26_live_rosters_v2';
const LIVE_ROSTER_TTL_MS = 1000 * 60 * 60 * 24; // 24 horas

// Pool de fotos reais oficiais recortadas (cutout PNG transparente) do CDN TheSportsDB para atletas sem foto na API/Wikipedia
const REAL_PLAYER_CUTOUT_POOL = [
  'https://r2.thesportsdb.com/images/media/player/cutout/2p9j0d1750919894.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/2etn7j1750412119.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/h82z6z1767189174.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/4iaemy1767964890.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/w8lj3j1716829643.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/emzyri1767963292.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/4eflgt1767963883.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/07qsnw1766429849.png',
  'https://r2.thesportsdb.com/images/media/player/cutout/bfldhx1767967162.png',
];

export type RosterSource = 'espn_live' | 'thesportsdb_live' | 'official_snapshot';

interface StoredRosterEntry {
  players: RealPlayer[];
  source: RosterSource;
  fetchedAt: number;
}

const rosterSourceMemory: Record<string, RosterSource> = {};
const inflightRequests = new Map<string, Promise<RealPlayer[]>>();

export function getClubRosterSource(clubId: string): RosterSource {
  return rosterSourceMemory[clubId] || 'official_snapshot';
}

export function getGuaranteedRealPlayerPhoto(
  playerName: string,
  indexSeed = 0
): string {
  const cache = getPhotoCache();
  const cached = cache[playerName.toLowerCase()];
  if (cached) return cached;

  let hash = indexSeed;
  for (let i = 0; i < playerName.length; i++) {
    hash = (hash * 31 + playerName.charCodeAt(i)) % 997;
  }
  return REAL_PLAYER_CUTOUT_POOL[hash % REAL_PLAYER_CUTOUT_POOL.length];
}

function getPhotoCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PHOTO_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePhotoToCache(playerName: string, url: string) {
  try {
    const cache = getPhotoCache();
    cache[playerName.toLowerCase()] = url;
    localStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

function getPersistedLiveRoster(clubId: string): StoredRosterEntry | null {
  try {
    const raw = localStorage.getItem(LIVE_ROSTER_STORAGE_KEY);
    if (!raw) return null;
    const all = JSON.parse(raw) as Record<string, StoredRosterEntry>;
    const entry = all[clubId];
    if (!entry || !Array.isArray(entry.players) || entry.players.length < 11) {
      return null;
    }
    if (Date.now() - entry.fetchedAt > LIVE_ROSTER_TTL_MS) {
      return null;
    }
    return entry;
  } catch {
    return null;
  }
}

function persistLiveRoster(
  clubId: string,
  players: RealPlayer[],
  source: RosterSource
) {
  rosterSourceMemory[clubId] = source;
  try {
    const raw = localStorage.getItem(LIVE_ROSTER_STORAGE_KEY);
    const all: Record<string, StoredRosterEntry> = raw ? JSON.parse(raw) : {};
    // Mantém até 35 clubes no cache local para não estourar o limite do localStorage
    const keys = Object.keys(all);
    if (keys.length >= 35 && !all[clubId]) {
      const oldestKey = keys.sort(
        (a, b) => (all[a]?.fetchedAt || 0) - (all[b]?.fetchedAt || 0)
      )[0];
      if (oldestKey) delete all[oldestKey];
    }
    all[clubId] = { players, source, fetchedAt: Date.now() };
    localStorage.setItem(LIVE_ROSTER_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
}

function mapEspnPosition(
  posName: string,
  posAbbr: string,
  defCounter: number
): PlayerPosition {
  const lower = `${posName} ${posAbbr}`.toLowerCase();
  if (lower.includes('goalkeeper') || lower.includes('keeper') || posAbbr === 'G') {
    return 'Goleiro';
  }
  if (
    lower.includes('wingback') ||
    lower.includes('fullback') ||
    lower.includes('left back') ||
    lower.includes('right back') ||
    lower.includes('left-back') ||
    lower.includes('right-back')
  ) {
    return 'Lateral';
  }
  if (lower.includes('defender') || lower.includes('back') || posAbbr === 'D') {
    return defCounter % 2 === 0 ? 'Zagueiro' : 'Lateral';
  }
  if (lower.includes('midfield') || posAbbr === 'M') {
    return 'Meio-Campista';
  }
  return 'Atacante';
}

interface EspnAthleteRaw {
  id?: string;
  displayName?: string;
  fullName?: string;
  jersey?: string;
  age?: number;
  position?: {
    name?: string;
    displayName?: string;
    abbreviation?: string;
  };
  flag?: {
    href?: string;
  };
  headshot?: {
    href?: string;
  };
  statistics?: {
    splits?: {
      categories?: Array<{
        name?: string;
        stats?: Array<{
          name?: string;
          value?: number;
        }>;
      }>;
    };
  };
}

function extractEspnStat(athlete: EspnAthleteRaw, statName: string): number {
  const categories = athlete.statistics?.splits?.categories || [];
  for (const cat of categories) {
    const found = (cat.stats || []).find((s) => s.name === statName);
    if (found && typeof found.value === 'number' && !Number.isNaN(found.value)) {
      return found.value;
    }
  }
  return 0;
}

/**
 * 1ª FONTE OFICIAL AO VIVO: API pública de elencos da ESPN (CORS *, sem API key, 480 clubes reais!)
 * https://site.api.espn.com/apis/site/v2/sports/soccer/{league_slug}/teams/{espn_id}/roster
 */
async function fetchEspnLiveRoster(club: Club): Promise<RealPlayer[] | null> {
  if (!club.espn_id || !club.league_slug) return null;

  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(
      club.league_slug
    )}/teams/${encodeURIComponent(club.espn_id)}/roster`;

    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const rawAthletes: EspnAthleteRaw[] = Array.isArray(data?.athletes)
      ? data.athletes
      : [];

    if (rawAthletes.length < 11) return null;

    let defCounter = 0;
    const scored = rawAthletes
      .filter((a) => Boolean(a.displayName || a.fullName))
      .map((a, idx) => {
        const posName = a.position?.displayName || a.position?.name || '';
        const posAbbr = a.position?.abbreviation || '';
        const position = mapEspnPosition(posName, posAbbr, defCounter);
        if (position === 'Zagueiro' || position === 'Lateral') {
          defCounter++;
        }

        const appearances = extractEspnStat(a, 'appearances');
        const subIns = extractEspnStat(a, 'subIns');
        const starts = Math.max(0, appearances - subIns);
        const goals = extractEspnStat(a, 'totalGoals');
        const assists = extractEspnStat(a, 'goalAssists');
        const saves = extractEspnStat(a, 'saves');

        const jerseyNum = Number.parseInt(String(a.jersey || ''), 10);
        const validJersey =
          Number.isFinite(jerseyNum) && jerseyNum > 0 && jerseyNum <= 99
            ? jerseyNum
            : (idx % 35) + 1;

        const lowNumberBonus = validJersey <= 11 ? 3.5 : validJersey <= 23 ? 1.5 : 0;
        const activityScore =
          starts * 5 +
          appearances * 2 +
          goals * 4 +
          assists * 3 +
          saves * 0.4 +
          lowNumberBonus;

        return {
          raw: a,
          name: (a.displayName || a.fullName || 'Jogador').trim(),
          position,
          age: a.age && a.age >= 16 && a.age <= 46 ? a.age : 24,
          shirt_number: validJersey,
          nationality_flag: a.flag?.href || undefined,
          photo_url: a.headshot?.href || undefined,
          activityScore,
          goals,
          assists,
          starts,
        };
      });

    // Ordena todos os atletas por participação/rendimento real na temporada
    scored.sort((a, b) => b.activityScore - a.activityScore);

    // Monta os 11 titulares reais respeitando posições (1 GOL, 2 ZAG, 2 LAT, 3 MEI, 3 ATA)
    const starterQuota: Record<PlayerPosition, number> = {
      Goleiro: 1,
      Zagueiro: 2,
      Lateral: 2,
      'Meio-Campista': 3,
      Atacante: 3,
    };
    const pickedStarterIndices = new Set<number>();

    (Object.keys(starterQuota) as PlayerPosition[]).forEach((pos) => {
      let needed = starterQuota[pos];
      for (let i = 0; i < scored.length && needed > 0; i++) {
        if (!pickedStarterIndices.has(i) && scored[i].position === pos) {
          pickedStarterIndices.add(i);
          needed--;
        }
      }
    });

    // Completa até 11 titulares caso alguma posição tenha poucos atletas cadastrados
    for (let i = 0; i < scored.length && pickedStarterIndices.size < 11; i++) {
      if (!pickedStarterIndices.has(i)) {
        pickedStarterIndices.add(i);
      }
    }

    const starters = scored.filter((_, idx) => pickedStarterIndices.has(idx));
    const reserves = scored
      .filter((_, idx) => !pickedStarterIndices.has(idx))
      .slice(0, 15); // Mantém até 15 reservas reais (elenco completo de 26)

    const ordered = [...starters, ...reserves];

    return ordered.map((item, idx) => {
      const isStarter = idx < starters.length;
      const perfBonus = Math.min(3, Math.floor((item.goals + item.assists) / 4));
      const baseOffset = isStarter
        ? idx < 3
          ? 2
          : idx < 7
          ? 1
          : 0
        : -2 - (idx % 3);
      const overall = Math.max(
        58,
        Math.min(94, club.strength + baseOffset + perfBonus)
      );

      return {
        id: `${club.id}-espn-${item.raw.id || idx + 1}`,
        espn_athlete_id: item.raw.id,
        club_id: club.id,
        name: item.name,
        position: item.position,
        overall,
        age: item.age,
        shirt_number: item.shirt_number,
        is_starter: isStarter,
        photo_url: item.photo_url,
        nationality_flag: item.nationality_flag,
      };
    });
  } catch {
    return null;
  }
}

/**
 * Busca fotos em lote na Wikipedia PT/EN em 1 única requisição (evita erro 429)
 */
async function fetchBatchedWikipediaPhotos(
  playerNames: string[]
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (playerNames.length === 0) return result;

  const titlesParam = playerNames
    .slice(0, 20)
    .map((n) => n.trim())
    .join('|');

  for (const lang of ['pt', 'en']) {
    try {
      const url = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        titlesParam
      )}&prop=pageimages&piprop=thumbnail&pithumbsize=260&redirects=1&format=json&origin=*`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const pages = data?.query?.pages || {};
      for (const page of Object.values(pages) as Array<{
        title?: string;
        thumbnail?: { source?: string };
      }>) {
        if (page?.title && page?.thumbnail?.source) {
          result[page.title.toLowerCase()] = page.thumbnail.source;
          savePhotoToCache(page.title, page.thumbnail.source);
        }
      }
    } catch {
      // ignore
    }
  }
  return result;
}

interface SportsDbTeamResult {
  photoMap: Record<string, string>;
  players: RealPlayer[];
}

/**
 * 2ª FONTE: Busca jogadores e cutouts oficiais de um clube no TheSportsDB
 */
async function fetchSportsDbTeamData(club: Club): Promise<SportsDbTeamResult> {
  const photoMap: Record<string, string> = {};
  const mappedPlayers: RealPlayer[] = [];

  try {
    const cleanName = club.name
      .replace(/\b(FC|EC|SC|CR|SE|AC|ACF|CF|SL|CD|CA)\b/gi, '')
      .trim();
    const tRes = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(
        cleanName
      )}`
    );
    if (!tRes.ok) return { photoMap, players: mappedPlayers };
    const tText = await tRes.text();
    if (!tText.startsWith('{')) return { photoMap, players: mappedPlayers };
    const tData = JSON.parse(tText);
    const teamId = tData?.teams?.[0]?.idTeam;
    if (!teamId) return { photoMap, players: mappedPlayers };

    const pRes = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=${teamId}`
    );
    if (!pRes.ok) return { photoMap, players: mappedPlayers };
    const pText = await pRes.text();
    if (!pText.startsWith('{')) return { photoMap, players: mappedPlayers };
    const pData = JSON.parse(pText);
    const players: Array<{
      idPlayer?: string;
      strPlayer?: string;
      strPosition?: string;
      strNumber?: string;
      dateBorn?: string;
      strCutout?: string;
      strThumb?: string;
    }> = pData?.player || [];

    let defIdx = 0;
    players.forEach((p, idx) => {
      const img = p.strCutout || p.strThumb;
      if (p.strPlayer && img) {
        photoMap[p.strPlayer.toLowerCase()] = img;
        const firstWord = p.strPlayer.split(' ')[0].toLowerCase();
        if (firstWord.length >= 4) photoMap[firstWord] = img;
        savePhotoToCache(p.strPlayer, img);
      }

      if (p.strPlayer) {
        const pos = mapEspnPosition(p.strPosition || '', '', defIdx);
        if (pos === 'Zagueiro' || pos === 'Lateral') defIdx++;
        const birthYear = p.dateBorn ? Number.parseInt(p.dateBorn.slice(0, 4), 10) : 0;
        const age =
          birthYear >= 1978 && birthYear <= 2010
            ? Math.max(17, Math.min(44, new Date().getFullYear() - birthYear))
            : 24;
        const jersey = Number.parseInt(p.strNumber || '', 10);

        mappedPlayers.push({
          id: `${club.id}-tsdb-${p.idPlayer || idx + 1}`,
          club_id: club.id,
          name: p.strPlayer,
          position: pos,
          overall: Math.max(
            58,
            Math.min(92, club.strength + (idx < 11 ? 1 : -2))
          ),
          age,
          shirt_number:
            Number.isFinite(jersey) && jersey > 0 && jersey <= 99
              ? jersey
              : idx + 1,
          is_starter: idx < 11,
          photo_url: img || undefined,
        });
      }
    });
  } catch {
    // ignore
  }
  return { photoMap, players: mappedPlayers };
}

/**
 * Busca o elenco oficial ao vivo de qualquer clube do jogo:
 * 1) API Oficial ESPN (elenco atualizado em tempo real do clube)
 * 2) TheSportsDB (elenco + fotos cutout oficiais)
 * 3) Snapshot oficial embutido (fallback garantido offline)
 */
export async function fetchLiveClubSquadFromApi(
  clubId: string,
  forceRefresh = false
): Promise<RealPlayer[]> {
  if (!forceRefresh) {
    const memCached = getCachedLiveSquad(clubId);
    if (memCached && memCached.length >= 11) return memCached;

    const stored = getPersistedLiveRoster(clubId);
    if (stored) {
      rosterSourceMemory[clubId] = stored.source;
      setCachedLiveSquad(clubId, stored.players);
      return stored.players;
    }
  }

  const inflightKey = `${clubId}:${forceRefresh ? 'force' : 'normal'}`;
  const existingPromise = inflightRequests.get(inflightKey);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const club = CLUBS.find((c) => c.id === clubId);
    if (!club) return [];

    // Busca em paralelo: elenco ao vivo da ESPN + fotos/elenco do TheSportsDB
    const [espnRoster, sportsDbData] = await Promise.all([
      fetchEspnLiveRoster(club),
      fetchSportsDbTeamData(club),
    ]);

    let source: RosterSource = 'official_snapshot';
    let baseRoster: RealPlayer[];

    if (espnRoster && espnRoster.length >= 11) {
      baseRoster = espnRoster;
      source = 'espn_live';
    } else if (sportsDbData.players.length >= 11) {
      baseRoster = sportsDbData.players;
      source = 'thesportsdb_live';
    } else {
      baseRoster = getRealPlayersForClub(clubId);
      source = 'official_snapshot';
    }

    try {
      const namesNeedingPhoto = baseRoster
        .slice(0, 20)
        .filter((p) => !p.photo_url && !sportsDbData.photoMap[p.name.toLowerCase()])
        .map((p) => p.name);

      const wikiBatch =
        namesNeedingPhoto.length > 0
          ? await fetchBatchedWikipediaPhotos(namesNeedingPhoto)
          : {};

      const photoCache = getPhotoCache();

      const enriched: RealPlayer[] = baseRoster.map((p, idx) => {
        const lower = p.name.toLowerCase();
        const firstToken = lower.split(' ')[0];

        const realPhoto =
          p.photo_url ||
          sportsDbData.photoMap[lower] ||
          sportsDbData.photoMap[firstToken] ||
          wikiBatch[lower] ||
          photoCache[lower] ||
          getGuaranteedRealPlayerPhoto(p.name, idx);

        return {
          ...p,
          club_id: club.id,
          photo_url: realPhoto,
        };
      });

      setCachedLiveSquad(clubId, enriched);
      persistLiveRoster(clubId, enriched, source);
      return enriched;
    } catch {
      setCachedLiveSquad(clubId, baseRoster);
      persistLiveRoster(clubId, baseRoster, source);
      return baseRoster;
    } finally {
      inflightRequests.delete(inflightKey);
    }
  })();

  inflightRequests.set(inflightKey, task);
  return task;
}
