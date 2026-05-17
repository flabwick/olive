import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../../llm/contracts/db.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl) throw new Error('Missing VITE_SUPABASE_URL')
if (!supabasePublishableKey) throw new Error('Missing VITE_SUPABASE_PUBLISHABLE_KEY')

export const supabase = createSupabaseClient<Database>(
  supabaseUrl,
  supabasePublishableKey
)