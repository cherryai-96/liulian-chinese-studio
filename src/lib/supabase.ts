import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConnectionConfig {
  url: string;
  anonKey: string;
}

const STORAGE_KEY = 'liulian_supabase_config';

export function getSupabaseConfig(): SupabaseConnectionConfig | null {
  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.url && parsed?.anonKey) {
          return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
        }
      }
    } catch {
      // ignore storage parse error
    }
  }

  if (envUrl && envKey) {
    return { url: envUrl.trim(), anonKey: envKey.trim() };
  }

  return null;
}

export function saveSupabaseConfig(url: string, anonKey: string) {
  if (typeof window === 'undefined') return;
  if (!url || !anonKey) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
  );
}

let cachedClient: SupabaseClient | null = null;
let cachedUrl = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.url.startsWith('http')) return null;

  if (cachedClient && cachedUrl === cfg.url) {
    return cachedClient;
  }

  try {
    cachedUrl = cfg.url;
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: true }
    });
    return cachedClient;
  } catch {
    return null;
  }
}
