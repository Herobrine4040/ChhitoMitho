import { initSupabase } from '../../shared-configs/supabaseClient.js';

// Web uses VITE_ prefixed environment variables
const supabase = initSupabase(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export default supabase;
