import { getSupabase } from './supabaseClient.js';
import { ADMIN_EMAILS } from './adminEmails.js';

/**
 * Sign in with email and password.
 * Returns { user, role, error }
 */
export async function signInWithEmail(email, password) {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { user: null, role: null, error };
  const role = await getUserRole(data.user);
  return { user: data.user, role, error: null };
}

/**
 * Sign in with Google OAuth.
 * On web: opens popup. On mobile: opens browser.
 */
export async function signInWithGoogle(redirectTo) {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });
  return { data, error };
}

/**
 * Sign up with email, password, and full name.
 * New users are ALWAYS created as 'customer'.
 */
export async function signUpWithEmail(email, password, fullName) {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) return { user: null, error };

  // Insert into public.users with customer role
  if (data.user) {
    await supabase.from('users').insert({
      id: data.user.id,
      name: fullName,
      role: 'customer',
    });
  }

  return { user: data.user, error: null };
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const supabase = getSupabase();
  const { error } = await supabase.auth.signOut();
  return { error };
}

/**
 * Get the current authenticated user.
 */
export async function getCurrentUser() {
  const supabase = getSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Get the role for a given user.
 * Admin check is done first via hardcoded email list (no DB query needed).
 */
export async function getUserRole(user) {
  if (!user) return null;

  // Admin check — fastest, no DB round-trip needed
  if (ADMIN_EMAILS.includes(user.email?.toLowerCase())) {
    return 'admin';
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (error || !data) return 'customer'; // Safe default
  return data.role;
}

/**
 * Get the full profile of the currently logged-in user.
 */
export async function getUserProfile(userId) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  return { profile: data, error };
}

/**
 * Update the logged-in user's profile fields.
 */
export async function updateUserProfile(userId, updates) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  return { profile: data, error };
}

/**
 * Listen for auth state changes. Returns the unsubscribe function.
 * Callback receives: (user, role) or (null, null) on logout.
 */
export function onAuthStateChange(callback) {
  const supabase = getSupabase();
  const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      const role = await getUserRole(session.user);
      callback(session.user, role);
    } else {
      callback(null, null);
    }
  });
  return () => subscription.unsubscribe();
}
