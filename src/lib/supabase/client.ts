// src/lib/supabase/client.ts
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../../../llm/contracts/db.types'

const supabaseUrl = import.meta.env['VITE_SUPABASE_URL'] as string
const supabaseAnonKey = import.meta.env['VITE_SUPABASE_ANON_KEY'] as string

export const supabase = createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey)
