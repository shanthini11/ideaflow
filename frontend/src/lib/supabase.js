import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dpisfvklukjwkijkeoqp.supabase.co'
const supabaseAnonKey = 'sb_publishable_4x0hIrRcZqSJqr5TzQoGXw_-JTNyxow'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)