import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { ChatMessage, ThemeMode } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    supabaseAnonKey.length > 10
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

/**
 * Sets `app.current_user_id` in Postgres for RLS-protected queries
 * matching the schema in `supabase_schema.sql`.
 */
export async function setUserIdContext(userId: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.rpc('set_config', {
      config_key: 'app.current_user_id',
      new_value: userId,
      is_local: true,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchSupabaseTheme(userId: string): Promise<ThemeMode | null> {
  if (!supabase) return null;
  try {
    await setUserIdContext(userId);
    const { data, error } = await supabase
      .from('user_preferences')
      .select('theme')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    if (data.theme === 'light' || data.theme === 'dark' || data.theme === 'sunset') {
      return data.theme;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveSupabaseTheme(userId: string, theme: ThemeMode): Promise<void> {
  if (!supabase) return;
  try {
    await setUserIdContext(userId);
    await supabase.from('user_preferences').upsert(
      {
        user_id: userId,
        theme,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
  } catch {
    // Non-blocking cloud mirror
  }
}

export async function fetchSupabaseChatHistory(userId: string): Promise<ChatMessage[] | null> {
  if (!supabase) return null;
  try {
    await setUserIdContext(userId);
    const { data, error } = await supabase
      .from('chat_messages')
      .select('id, user_id, role, content, direction, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(100);
    if (error || !data) return null;
    return data.map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      role: row.role === 'assistant' ? 'assistant' : 'user',
      content: String(row.content),
      direction: row.direction === 'rtl' ? 'rtl' : 'ltr',
      createdAt: String(row.created_at),
    }));
  } catch {
    return null;
  }
}

export async function saveSupabaseChatMessage(
  userId: string,
  role: 'user' | 'assistant',
  content: string,
  direction: 'ltr' | 'rtl'
): Promise<void> {
  if (!supabase) return;
  try {
    await setUserIdContext(userId);
    await supabase.from('chat_messages').insert({
      user_id: userId,
      role,
      content,
      direction,
    });
  } catch {
    // Non-blocking cloud mirror
  }
}

export async function clearSupabaseChatHistory(userId: string): Promise<void> {
  if (!supabase) return;
  try {
    await setUserIdContext(userId);
    await supabase.from('chat_messages').delete().eq('user_id', userId);
  } catch {
    // Non-blocking cloud mirror
  }
}
