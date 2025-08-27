import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Just check if environment variables are loaded
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    return NextResponse.json({ 
      status: 'success',
      message: 'Environment variables loaded',
      hasUrl: !!supabaseUrl,
      hasKey: !!supabaseKey,
      urlPreview: supabaseUrl ? supabaseUrl.substring(0, 30) + '...' : 'missing',
      keyPreview: supabaseKey ? supabaseKey.substring(0, 20) + '...' : 'missing'
    });
    
  } catch (error) {
    return NextResponse.json({ 
      error: 'Simple test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
