import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let supabaseInstance;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    '❌ SUPABASE ERROR: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are missing from environment variables.'
  )
  // Robust mock to prevent chaining crashes (e.g., .select().not().not())
  const mockChain = {
    select: () => mockChain,
    not: () => mockChain,
    eq: () => mockChain,
    limit: () => mockChain,
    order: () => mockChain,
    on: () => mockChain,
    subscribe: () => mockChain,
    single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
    then: (resolve) => resolve({ data: [], error: { message: 'Supabase not configured' } }),
  };

  supabaseInstance = {
    from: () => mockChain,
    channel: () => mockChain,
    removeChannel: () => {},
  };
} else {
  supabaseInstance = createClient(supabaseUrl, supabaseKey)
}

export const supabase = supabaseInstance;
