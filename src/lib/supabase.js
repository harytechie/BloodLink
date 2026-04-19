import { createClient } from '@supabase/supabase-js'

// const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
// const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabaseUrl = 'https://rkfzsivpzjuyygivbtjb.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrZnpzaXZwemp1eXlnaXZidGpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1ODQxNDAsImV4cCI6MjA5MjE2MDE0MH0.f_EwXI_RBdyEXgPbGKmZOFx4I2QnhI8VG3RLeIETEsw'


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
