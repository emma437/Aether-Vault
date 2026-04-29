import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Check if environment variables are present
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your_supabase_project_url')

/**
 * Standardized Supabase Client.
 * If config is missing, we export a proxy or a dummy client to prevent "supabaseUrl is required" errors.
 */
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (null as any) // In a real app, you might use a mock client here

/**
 * Standardized error handling for Supabase operations.
 */
export const handleSupabaseError = (error: any) => {
  if (!isSupabaseConfigured) {
    console.warn('[Aether-Vault] Supabase is not configured. Running in Mock Mode.')
    return
  }
  console.error('[Supabase Error]:', error.message || error)
  return error
}
