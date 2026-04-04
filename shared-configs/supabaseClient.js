import { createClient } from '@supabase/supabase-js';

// These values are injected via platform-specific env vars.
// Web uses VITE_ prefix, Mobile uses EXPO_PUBLIC_ prefix.
// This file is shared logic — do NOT import platform env vars directly here.
// Instead, this file is called with the values passed in from each platform's lib/supabase.js

let _client = null;

/**
 * Initialize the Supabase client. Called once from each platform's lib/supabase.js
 */
export function initSupabase(url, anonKey, options = {}) {
  if (_client) return _client;
  _client = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      ...options.auth,
    },
    ...options,
  });
  return _client;
}

/**
 * Get the initialized Supabase client.
 */
export function getSupabase() {
  if (!_client) throw new Error('Supabase client not initialized. Call initSupabase() first.');
  return _client;
}
