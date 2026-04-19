import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabaseInstance;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    '❌ SUPABASE ERROR: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from environment variables.'
  )
  // Fallback to null to prevent initialization crash
  supabaseInstance = {
    from: () => ({
      select: () => ({ not: () => [] }),
      insert: () => ({ error: { message: 'Supabase not configured' } }),
      on: () => ({ subscribe: () => ({}) })
    }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: () => {}
  };
} else {
  supabaseInstance = createClient(supabaseUrl, supabaseKey)
}

export const supabase = supabaseInstance;
