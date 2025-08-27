// ⚠️ Context Warning (Cursor File)
import { NextResponse } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase-server'

export async function GET() {
  try {
    const supabase = await createSupabaseServer()
    
    // Test basic connection
    const { data, error } = await supabase
      .from('organizations')
      .select('count')
      .limit(1)
    
    if (error) {
      return NextResponse.json({ 
        success: false, 
        error: error.message,
        details: error 
      }, { status: 500 })
    }
    
    // Test if we can access the database
    const { data: tableList, error: tableError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(10)
    
    if (tableError) {
      return NextResponse.json({ 
        success: false, 
        error: 'Could not query table list',
        details: tableError 
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful!',
      organizationsCount: data?.length || 0,
      availableTables: tableList?.map(t => t.table_name) || [],
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('Database connection test failed:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to connect to database',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
