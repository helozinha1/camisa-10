import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CareerSlot } from '../types/game';

const LOCAL_CLOUD_CONFIG_KEY = 'procareer26_supabase_cloud_config';
const LOCAL_USERS_KEY = 'procareer26_local_user';
const LOCAL_ACCOUNTS_DB_KEY = 'procareer26_registered_accounts_v1';
const LOCAL_SLOTS_PREFIX = 'procareer26_slots_';

export interface CloudConfig {
  url: string;
  anonKey: string;
}

const DEFAULT_SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://oohdcdwmijxlmterhdyq.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_lQi3jppAi_ZmOfowr6rpaw_a7BqtEN6';

export function getSavedCloudConfig(): CloudConfig {
  try {
    const raw = localStorage.getItem(LOCAL_CLOUD_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.url && parsed.anonKey) return parsed;
    }
  } catch {
    // ignore
  }
  return {
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_ANON_KEY,
  };
}

export function saveCloudConfig(url: string, anonKey: string): void {
  localStorage.setItem(
    LOCAL_CLOUD_CONFIG_KEY,
    JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSavedCloudConfig();
  const valid = Boolean(
    cfg.url &&
      cfg.anonKey &&
      cfg.url.startsWith('http') &&
      !cfg.url.includes('seu-projeto')
  );
  if (!valid) return null;
  try {
    return createClient(cfg.url, cfg.anonKey);
  } catch {
    return null;
  }
}

export const isSupabaseConfigured = Boolean(getSupabaseClient());
export const supabase: SupabaseClient | null = getSupabaseClient();

export interface AuthAccount {
  id: string;
  email: string;
  displayName: string;
  mode: 'supabase' | 'local';
}

export interface OnlinePlayerRecord {
  slot: CareerSlot;
  ownerName: string;
  isCurrentUser: boolean;
}

let cachedOnlinePlayers: OnlinePlayerRecord[] = [];

export function getCachedOnlinePlayers(): OnlinePlayerRecord[] {
  return cachedOnlinePlayers;
}

interface StoredLocalAccount {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  createdAt: string;
}

function getRegisteredLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_DB_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredLocalAccounts(list: StoredLocalAccount[]) {
  localStorage.setItem(LOCAL_ACCOUNTS_DB_KEY, JSON.stringify(list));
}

function isNetworkFailure(err: unknown): boolean {
  const msg = (
    (err as { message?: string } | null)?.message || String(err || '')
  ).toLowerCase();
  const name = ((err as { name?: string } | null)?.name || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    name.includes('retryablefetcherror')
  );
}

function simpleHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

export async function registerUserWithEmailPassword(params: {
  displayName: string;
  email: string;
  password: string;
}): Promise<AuthAccount> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName =
    params.displayName.trim() || cleanEmail.split('@')[0].toUpperCase();

  if (params.password.length < 6) {
    throw new Error('A senha deve ter pelo menos 6 caracteres.');
  }

  const client = getSupabaseClient();
  let cloudUserId: string | null = null;

  if (client) {
    try {
      const { data, error } = await client.auth.signUp({
        email: cleanEmail,
        password: params.password,
        options: {
          data: { display_name: cleanName },
        },
      });
      if (
        error &&
        !isNetworkFailure(error) &&
        !error.message.toLowerCase().includes('already registered')
      ) {
        throw new Error(error.message);
      }
      if (data?.user?.id) {
        cloudUserId = data.user.id;
      }
    } catch (err) {
      // Servidor offline/inacessível: segue com cadastro local para não travar o jogador
      if (!isNetworkFailure(err)) throw err;
    }
  }

  // Salva também no registro local sincronizado para garantir login imediato mesmo se confirmação de e-mail estiver ativa no Supabase
  const existing = getRegisteredLocalAccounts();
  if (!cloudUserId && existing.some((a) => a.email === cleanEmail)) {
    throw new Error('Este e-mail já está cadastrado. Use a aba Entrar.');
  }

  const finalId =
    cloudUserId ||
    existing.find((a) => a.email === cleanEmail)?.id ||
    `acc-${cleanEmail.replace(/[^a-z0-9]/g, '_')}`;

  const newAcc: StoredLocalAccount = {
    id: finalId,
    email: cleanEmail,
    displayName: cleanName,
    passwordHash: simpleHash(params.password),
    createdAt: new Date().toISOString(),
  };

  saveRegisteredLocalAccounts([
    ...existing.filter((a) => a.email !== cleanEmail),
    newAcc,
  ]);

  return {
    id: finalId,
    email: cleanEmail,
    displayName: cleanName,
    mode: client ? 'supabase' : 'local',
  };
}

export async function loginUserWithEmailPassword(params: {
  email: string;
  password: string;
}): Promise<AuthAccount> {
  const cleanEmail = params.email.trim().toLowerCase();

  const client = getSupabaseClient();
  if (client) {
    let data: Awaited<ReturnType<typeof client.auth.signInWithPassword>>['data'] | null = null;
    let error: { message: string } | null = null;
    try {
      const res = await client.auth.signInWithPassword({
        email: cleanEmail,
        password: params.password,
      });
      data = res.data;
      error = res.error;
    } catch (err) {
      if (!isNetworkFailure(err)) throw err;
      error = { message: 'Failed to fetch' };
    }
    if (!error && data?.user) {
      const metaName =
        (data.user.user_metadata?.display_name as string) ||
        cleanEmail.split('@')[0].toUpperCase();
      return {
        id: data.user.id,
        email: data.user.email || cleanEmail,
        displayName: metaName,
        mode: 'supabase',
      };
    }
    // Se o erro for "Email not confirmed" ou falha de rede, valida no registro local para não travar o jogador
    if (
      error &&
      !isNetworkFailure(error) &&
      !error.message.toLowerCase().includes('email not confirmed')
    ) {
      const existingCheck = getRegisteredLocalAccounts().find(
        (a) => a.email === cleanEmail
      );
      if (!existingCheck) {
        throw new Error('E-mail ou senha incorretos.');
      }
    }
  }

  const existing = getRegisteredLocalAccounts();
  const found = existing.find((a) => a.email === cleanEmail);
  if (!found) {
    throw new Error(
      'Conta não encontrada com este e-mail. Clique em "Criar Conta" para se cadastrar.'
    );
  }
  if (found.passwordHash !== simpleHash(params.password)) {
    throw new Error('Senha incorreta. Tente novamente.');
  }

  return {
    id: found.id,
    email: found.email,
    displayName: found.displayName,
    mode: client ? 'supabase' : 'local',
  };
}

export function getSavedLocalUser(): AuthAccount | null {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalUser(user: AuthAccount | null): void {
  if (!user) {
    localStorage.removeItem(LOCAL_USERS_KEY);
    return;
  }
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(user));
}

export async function fetchUserSlots(
  userId: string
): Promise<Record<1 | 2 | 3, CareerSlot | null>> {
  const empty: Record<1 | 2 | 3, CareerSlot | null> = {
    1: null,
    2: null,
    3: null,
  };

  try {
    const localRaw = localStorage.getItem(`${LOCAL_SLOTS_PREFIX}${userId}`);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      empty[1] = parsed[1] || null;
      empty[2] = parsed[2] || null;
      empty[3] = parsed[3] || null;
    }
  } catch {
    // ignore
  }

  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('career_slots')
        .select('*')
        .eq('user_id', userId);
      if (!error && data) {
        for (const row of data) {
          const sNum = row.slot_number as 1 | 2 | 3;
          if (sNum === 1 || sNum === 2 || sNum === 3) {
            const fullSlot = (row.full_slot_json || {}) as Partial<CareerSlot>;
            empty[sNum] = {
              ...(empty[sNum] || {}),
              ...row,
              ...fullSlot,
              sponsors: fullSlot.sponsors || empty[sNum]?.sponsors || [],
              assets: fullSlot.assets || empty[sNum]?.assets || [],
              investments:
                fullSlot.investments || empty[sNum]?.investments || [],
              history: fullSlot.history || empty[sNum]?.history || [],
              pending_transfers:
                fullSlot.pending_transfers ||
                empty[sNum]?.pending_transfers ||
                [],
            } as CareerSlot;
          }
        }
      }
    } catch {
      // fallback local
    }
  }

  return empty;
}

export async function saveCareerSlot(
  userId: string,
  slot: CareerSlot
): Promise<void> {
  const current = await fetchUserSlots(userId);
  current[slot.slot_number] = {
    ...slot,
    updated_at: new Date().toISOString(),
  };
  localStorage.setItem(
    `${LOCAL_SLOTS_PREFIX}${userId}`,
    JSON.stringify(current)
  );

  const client = getSupabaseClient();
  const savedUser = getSavedLocalUser();
  const ownerName = savedUser?.displayName || 'Jogador Online';

  if (client) {
    try {
      await client.from('career_slots').upsert(
        {
          id: slot.id,
          user_id: userId,
          owner_name: ownerName,
          slot_number: slot.slot_number,
          first_name: slot.first_name,
          last_name: slot.last_name,
          age: slot.age,
          current_year: slot.current_year,
          current_month: slot.current_month,
          nationality: slot.nationality,
          club_id: slot.club_id,
          position: slot.position,
          overall: slot.overall,
          balance: slot.balance,
          monthly_salary: slot.monthly_salary,
          contract_years_left: slot.contract_years_left,
          is_starter: slot.is_starter,
          called_to_national_team: slot.called_to_national_team,
          followers: slot.followers,
          attributes: slot.attributes,
          appearance_3d: slot.appearance_3d,
          season_stats: slot.season_stats,
          career_totals: slot.career_totals,
          recent_event_ids: slot.recent_event_ids,
          event_feed: slot.event_feed,
          league_table: slot.league_table,
          net_worth_history: slot.net_worth_history,
          full_slot_json: slot,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,slot_number' }
      );
    } catch {
      // mantido localmente caso offline
    }
  }
}

/**
 * Busca todos os jogadores online (você e seus amigos) no banco Supabase + contas locais
 */
export async function fetchOnlineMultiplayerCareers(
  currentSlotId?: string
): Promise<OnlinePlayerRecord[]> {
  const mapById = new Map<string, OnlinePlayerRecord>();
  const currentUser = getSavedLocalUser();

  // 1. Busca do Supabase Online (todos os amigos jogando no servidor)
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client
        .from('career_slots')
        .select('*')
        .order('overall', { ascending: false })
        .limit(50);

      if (!error && data) {
        for (const row of data) {
          const full = (row.full_slot_json || {}) as Partial<CareerSlot>;
          const mergedSlot: CareerSlot = {
            ...row,
            ...full,
            id: row.id,
            user_id: row.user_id,
            slot_number: row.slot_number,
            first_name: row.first_name,
            last_name: row.last_name,
            age: row.age,
            current_year: row.current_year,
            current_month: row.current_month,
            nationality: row.nationality,
            club_id: row.club_id,
            position: row.position,
            overall: row.overall,
            balance: Number(row.balance) || 0,
            monthly_salary: Number(row.monthly_salary) || 0,
            contract_years_left: row.contract_years_left || 2,
            is_starter: Boolean(row.is_starter),
            injured_months: full.injured_months || 0,
            called_to_national_team: Boolean(row.called_to_national_team),
            followers: Number(row.followers) || 650,
            attributes: full.attributes || row.attributes,
            appearance_3d: full.appearance_3d || row.appearance_3d,
            season_stats: full.season_stats || row.season_stats,
            career_totals: full.career_totals || row.career_totals,
            recent_event_ids: full.recent_event_ids || [],
            event_feed: full.event_feed || [],
            league_table: full.league_table || [],
            net_worth_history: full.net_worth_history || [],
            sponsors: full.sponsors || [],
            assets: full.assets || [],
            investments: full.investments || [],
            history: full.history || [],
            pending_transfers: full.pending_transfers || [],
            updated_at: row.updated_at,
          };

          mapById.set(mergedSlot.id, {
            slot: mergedSlot,
            ownerName:
              (row.owner_name as string) ||
              (mergedSlot.user_id === currentUser?.id
                ? currentUser?.displayName || 'Você'
                : 'Amigo Online'),
            isCurrentUser: mergedSlot.id === currentSlotId,
          });
        }
      }
    } catch {
      // fallback local
    }
  }

  // 2. Inclui também os slots salvos localmente no navegador
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LOCAL_SLOTS_PREFIX)) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as Record<string, CareerSlot | null>;
        for (const s of Object.values(parsed)) {
          if (s && s.id && !mapById.has(s.id)) {
            mapById.set(s.id, {
              slot: s,
              ownerName:
                s.user_id === currentUser?.id
                  ? currentUser?.displayName || 'Você'
                  : s.user_id.replace('acc-', '').toUpperCase(),
              isCurrentUser: s.id === currentSlotId,
            });
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const list = Array.from(mapById.values()).sort(
    (a, b) =>
      b.slot.overall - a.slot.overall ||
      (b.slot.career_totals?.goals || 0) - (a.slot.career_totals?.goals || 0)
  );
  cachedOnlinePlayers = list;
  return list;
}

export async function deleteCareerSlot(
  userId: string,
  slotNumber: 1 | 2 | 3
): Promise<void> {
  const current = await fetchUserSlots(userId);
  const existing = current[slotNumber];
  current[slotNumber] = null;
  localStorage.setItem(
    `${LOCAL_SLOTS_PREFIX}${userId}`,
    JSON.stringify(current)
  );

  const client = getSupabaseClient();
  if (client && existing) {
    try {
      await client
        .from('career_slots')
        .delete()
        .eq('user_id', userId)
        .eq('slot_number', slotNumber);
    } catch {
      // ignore
    }
  }
}
