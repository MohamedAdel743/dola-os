import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { DolaStoreState, SyncConfig } from '../types';

export const SUPABASE_SCHEMA_SQL = `-- Run this ONCE in your free Supabase project (SQL Editor)
-- 100% Free Forever for personal use (500MB DB, unlimited API calls + Realtime Sync)

create table if not exists public.dola_vault_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.dola_vault_state enable row level security;

drop policy if exists "Dola reads own state" on public.dola_vault_state;
create policy "Dola reads own state"
  on public.dola_vault_state for select
  using (auth.uid() = user_id);

drop policy if exists "Dola writes own state" on public.dola_vault_state;
create policy "Dola writes own state"
  on public.dola_vault_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "Dola updates own state" on public.dola_vault_state;
create policy "Dola updates own state"
  on public.dola_vault_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enable live cross-device Realtime sync
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dola_vault_state'
  ) then
    alter publication supabase_realtime add table public.dola_vault_state;
  end if;
end $$;`;

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function resolveSyncCredentials(config: SyncConfig): { url: string; key: string } {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';
  return {
    url: (config.supabaseUrl || envUrl).trim(),
    key: (config.supabaseAnonKey || envKey).trim(),
  };
}

export function getSupabaseClient(config: SyncConfig): SupabaseClient | null {
  const { url, key } = resolveSyncCredentials(config);
  if (!url || !key) return null;
  const sig = `${url}::${key}`;
  if (cachedClient && cachedKey === sig) return cachedClient;
  try {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cachedKey = sig;
    return cachedClient;
  } catch {
    return null;
  }
}

export async function getCloudSessionUser(config: SyncConfig) {
  const client = getSupabaseClient(config);
  if (!client) return null;
  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

export async function signOutCloud(config: SyncConfig): Promise<void> {
  const client = getSupabaseClient(config);
  if (!client) return;
  try {
    await client.auth.signOut();
  } catch {
    // ignore signout network failures
  }
}

export async function pushStateToCloud(
  config: SyncConfig,
  state: DolaStoreState
): Promise<{ ok: boolean; message: string; syncedAt?: string }> {
  const client = getSupabaseClient(config);
  if (!client) return { ok: false, message: 'يرجى إدخال Supabase URL و Anon Key أولاً.' };

  const { data: userData, error: userErr } = await client.auth.getUser();
  if (userErr || !userData.user) {
    return { ok: false, message: 'يجب تسجيل الدخول بحسابك السحابي أولاً.' };
  }

  const now = new Date().toISOString();
  const payload: DolaStoreState = {
    ...state,
    sync: {
      ...state.sync,
      lastSyncedAt: now,
    },
    updatedAt: state.updatedAt || now,
  };

  const { error } = await client.from('dola_vault_state').upsert({
    user_id: userData.user.id,
    payload,
    updated_at: now,
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'تمت المزامنة والرفع إلى السحابة بنجاح!', syncedAt: now };
}

export async function pullStateFromCloud(
  config: SyncConfig
): Promise<{ ok: boolean; message: string; state?: DolaStoreState; updatedAt?: string }> {
  const client = getSupabaseClient(config);
  if (!client) return { ok: false, message: 'يرجى إدخال Supabase URL و Anon Key أولاً.' };

  const { data: userData, error: userErr } = await client.auth.getUser();
  if (userErr || !userData.user) {
    return { ok: false, message: 'يجب تسجيل الدخول بحسابك السحابي أولاً.' };
  }

  const { data, error } = await client
    .from('dola_vault_state')
    .select('payload, updated_at')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (error) return { ok: false, message: error.message };
  if (!data?.payload) {
    return { ok: false, message: 'لا توجد نسخة محفوظة في السحابة بعد — اضغط رفع النسخة أولاً.' };
  }

  return {
    ok: true,
    message: 'تم استرجاع بياناتك من السحابة بنجاح!',
    state: data.payload as DolaStoreState,
    updatedAt: data.updated_at as string,
  };
}

export function subscribeToCloudState(
  config: SyncConfig,
  userId: string,
  onRemoteState: (remoteState: DolaStoreState, remoteUpdatedAt: string) => void
): (() => void) | null {
  const client = getSupabaseClient(config);
  if (!client) return null;

  const channel: RealtimeChannel = client
    .channel(`dola-vault-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'dola_vault_state',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        const record = payload.new as { payload?: DolaStoreState; updated_at?: string } | undefined;
        if (record?.payload && Array.isArray(record.payload.items)) {
          onRemoteState(
            record.payload,
            record.updated_at || record.payload.updatedAt || new Date().toISOString()
          );
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}
