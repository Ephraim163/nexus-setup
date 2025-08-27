import { NextResponse } from 'next/server';
import { createSupabaseServer } from '@/lib/supabase-server';

export async function GET() {
  try {
    console.log('🔍 Testing Supabase connection...');
    
    // Check environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      console.error('❌ Missing environment variables');
      return NextResponse.json({ 
        error: 'Missing Supabase environment variables',
        supabaseUrl: !!supabaseUrl,
        supabaseKey: !!supabaseKey
      }, { status: 500 });
    }
    
    console.log('✅ Environment variables loaded');
    
    // Test Supabase client creation
    let supabase;
    try {
      supabase = await createSupabaseServer();
      console.log('✅ Supabase client created');
    } catch (error) {
      console.error('❌ Failed to create Supabase client:', error);
      return NextResponse.json({ 
        error: 'Failed to create Supabase client',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, { status: 500 });
    }
    
    // Test basic connection
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('count')
        .limit(1);
      
      if (error) {
        console.error('❌ Database connection failed:', error);
        return NextResponse.json({ 
          error: 'Database connection failed',
          code: error.code,
          message: error.message,
          details: error.details
        }, { status: 500 });
      }
      
      console.log('✅ Database connection successful');
      return NextResponse.json({ 
        status: 'success',
        message: 'Supabase connection working',
        data: data
      });
      
    } catch (dbError) {
      console.error('❌ Database test error:', dbError);
      return NextResponse.json({ 
        error: 'Database test failed',
        details: dbError instanceof Error ? dbError.message : 'Unknown error'
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
