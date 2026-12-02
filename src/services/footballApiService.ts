import {
  CLUBS,
  getCachedLiveSquad,
  getRealPlayersForClub,
  setCachedLiveSquad,
} from '../data/items/clubsData';
import { RealPlayer } from '../types/game';

const PHOTO_CACHE_KEY = 'procareer26_player_photos_v3';

// Pool de fotos reais oficiais recortadas (cutout PNG transparente) do CDN TheSportsDB para atletas sem foto na Wikipedia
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

/**
 * Busca todos os jogadores e cutouts oficiais de um clube no TheSportsDB em 1 chamada
 */
async function fetchSportsDbTeamCutouts(
  clubName: string
): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  try {
    const cleanName = clubName
      .replace(/\b(FC|EC|SC|CR|SE|AC|ACF|CF|SL|CD|CA)\b/gi, '')
      .trim();
    const tRes = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(
        cleanName
      )}`
    );
    if (!tRes.ok) return map;
    const tText = await tRes.text();
    if (!tText.startsWith('{')) return map;
    const tData = JSON.parse(tText);
    const teamId = tData?.teams?.[0]?.idTeam;
    if (!teamId) return map;

    const pRes = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=${teamId}`
    );
    if (!pRes.ok) return map;
    const pText = await pRes.text();
    if (!pText.startsWith('{')) return map;
    const pData = JSON.parse(pText);
    const players: Array<{
      strPlayer?: string;
      strCutout?: string;
      strThumb?: string;
    }> = pData?.player || [];

    for (const p of players) {
      const img = p.strCutout || p.strThumb;
      if (p.strPlayer && img) {
        map[p.strPlayer.toLowerCase()] = img;
        const firstWord = p.strPlayer.split(' ')[0].toLowerCase();
        if (firstWord.length >= 4) map[firstWord] = img;
        savePhotoToCache(p.strPlayer, img);
      }
    }
  } catch {
    // ignore
  }
  return map;
}

export async function fetchLiveClubSquadFromApi(
  clubId: string
): Promise<RealPlayer[]> {
  const cached = getCachedLiveSquad(clubId);
  if (cached && cached.length >= 11) return cached;

  const club = CLUBS.find((c) => c.id === clubId);
  if (!club) return [];

  // Começa com o elenco oficial real do clube (ordenado por jogos/gols reais da ESPN em officialSquads.json)
  const baseOfficialSquad = getRealPlayersForClub(clubId);

  try {
    const namesToQuery = baseOfficialSquad
      .slice(0, 18)
      .map((p) => p.name)
      .filter(Boolean);

    const [sportsDbCutouts, wikiBatch] = await Promise.all([
      fetchSportsDbTeamCutouts(club.name),
      fetchBatchedWikipediaPhotos(namesToQuery),
    ]);

    const photoCache = getPhotoCache();

    const enriched: RealPlayer[] = baseOfficialSquad.map((p, idx) => {
      const lower = p.name.toLowerCase();
      const firstToken = lower.split(' ')[0];

      const realPhoto =
        p.photo_url ||
        sportsDbCutouts[lower] ||
        sportsDbCutouts[firstToken] ||
        wikiBatch[lower] ||
        photoCache[lower] ||
        getGuaranteedRealPlayerPhoto(p.name, idx);

      return {
        ...p,
        photo_url: realPhoto,
      };
    });

    setCachedLiveSquad(clubId, enriched);
    return enriched;
  } catch {
    return baseOfficialSquad;
  }
}
