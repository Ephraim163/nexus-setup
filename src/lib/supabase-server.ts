import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createSupabaseServer() {
  try {
    const cookieStore = await cookies()
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    const isValidUrl = typeof supabaseUrl === 'string' 
      && supabaseUrl.startsWith('http') 
      && supabaseUrl.includes('.supabase.co')
    const isLikelyJwt = typeof supabaseKey === 'string' 
      && supabaseKey.split('.').length >= 2

    if (!isValidUrl || !isLikelyJwt) {
      // In dev, allow layout to render without Supabase
      return null as unknown as ReturnType<typeof createServerClient>
    }

    return createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    })
  } catch (error) {
    console.error('Failed to create Supabase server client:', error)
    throw error
  }
}
