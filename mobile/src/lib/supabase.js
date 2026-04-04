import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initSupabase } from '../../shared-configs/supabaseClient.js';
import Constants from 'expo-constants';

// Mobile uses EXPO_PUBLIC_ prefixed environment variables
// Note: In Expo, process.env.EXPO_PUBLIC_... is the standard way to access them.
const supabase = initSupabase(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export default supabase;
