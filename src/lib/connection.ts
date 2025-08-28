import { createSupabaseClient } from './supabase-client'

export interface Connection {
  client: ReturnType<typeof createSupabaseClient>
  status: 'connected' | 'disconnected' | 'error'
}

export async function getConnection(): Promise<Connection | null> {
  try {
    const client = createSupabaseClient()
    
    // Test the connection
    const { data, error } = await client.from('aircraft').select('count').limit(1)
    
    if (error) {
      console.warn('Connection test failed:', error.message)
      return {
        client,
        status: 'error'
      }
    }
    
    return {
      client,
      status: 'connected'
    }
  } catch (error) {
    console.error('Failed to establish connection:', error)
    return null
  }
}