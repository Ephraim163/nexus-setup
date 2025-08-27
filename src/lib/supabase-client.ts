import { createBrowserClient } from '@supabase/ssr'

export function createSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  const isValidUrl = typeof supabaseUrl === 'string' 
    && supabaseUrl.startsWith('http') 
    && (supabaseUrl.includes('.supabase.co') || supabaseUrl.includes('127.0.0.1') || supabaseUrl.includes('localhost'))
  const isLikelyJwt = typeof supabaseKey === 'string' 
    && supabaseKey.split('.').length >= 2

  if (!isValidUrl || !isLikelyJwt) {
    throw new Error('Invalid Supabase configuration. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }
  
  return createBrowserClient(supabaseUrl, supabaseKey)
}
