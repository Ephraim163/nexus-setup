'use client';

import { useState } from 'react';
import { createSupabaseClient } from '@/lib/supabase-client';

export default function TestSupabasePage() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runTests = async () => {
    setIsTesting(true);
    setTestResults([]);
    
    try {
      addResult('🔍 Starting Supabase connection tests...');
      
      // Test 1: Environment Variables
      addResult('📋 Testing environment variables...');
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        addResult('❌ FAILED: Missing environment variables');
        addResult(`   - URL: ${supabaseUrl ? '✅ Present' : '❌ Missing'}`);
        addResult(`   - API Key: ${supabaseKey ? '✅ Present' : '❌ Missing'}`);
        addResult('💡 Solution: Create .env.local file with your Supabase credentials');
        return;
      }
      
      addResult('✅ Environment variables are configured');
      addResult(`   - URL: ${supabaseUrl}`);
      addResult(`   - API Key: ${supabaseKey.substring(0, 20)}...`);
      
      // Test 2: Supabase Client Creation
      addResult('🔧 Testing Supabase client creation...');
      let supabase;
      try {
        supabase = createSupabaseClient();
        addResult('✅ Supabase client created successfully');
      } catch (error) {
        addResult(`❌ FAILED: Could not create Supabase client: ${error}`);
        return;
      }
      
      // Test 3: Basic Connection Test
      addResult('🌐 Testing basic connection...');
      try {
        const { error: testError } = await supabase
          .from('leads')
          .select('count')
          .limit(1);
        
        if (testError) {
          if (testError.code === '42P01') {
            addResult('❌ FAILED: Table "leads" does not exist');
            addResult('💡 Solution: Run the SQL script from SETUP_GUIDE.md to create the table');
          } else if (testError.code === '42501') {
            addResult('❌ FAILED: Permission denied - RLS policies may be blocking access');
            addResult('💡 Solution: Check RLS policies in your Supabase dashboard');
          } else {
            addResult(`❌ FAILED: Database error: ${testError.message} (Code: ${testError.code})`);
          }
        } else {
          addResult('✅ Database connection successful');
          addResult('✅ Table "leads" exists and is accessible');
        }
      } catch (error) {
        addResult(`❌ FAILED: Connection test error: ${error}`);
      }
      
      // Test 4: Test Insert (if table exists)
      addResult('📝 Testing data insertion...');
      try {
        const testData = {
          investor_name: 'Test User',
          company: 'Test Company',
          email: 'test@example.com',
          phone: '+1234567890',
          investment_interest: 'general',
          message: 'This is a test entry',
          lead_type: 'investor',
          source: 'test',
          status: 'new',
          created_at: new Date().toISOString()
        };
        
        const { error: insertError } = await supabase
          .from('leads')
          .insert([testData]);
        
        if (insertError) {
          addResult(`❌ FAILED: Insert test failed: ${insertError.message}`);
        } else {
          addResult('✅ Insert test successful');
          
          // Clean up test data
          try {
            await supabase
              .from('leads')
              .delete()
              .eq('email', 'test@example.com');
            addResult('✅ Test data cleaned up');
          } catch (cleanupError) {
            addResult(`⚠️ Warning: Could not clean up test data: ${cleanupError}`);
          }
        }
      } catch (error) {
        addResult(`❌ FAILED: Insert test error: ${error}`);
      }
      
      addResult('🎉 All tests completed!');
      
    } catch (error) {
      addResult(`❌ Unexpected error during testing: ${error}`);
    } finally {
      setIsTesting(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Supabase Connection Test</h1>
          
          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              This page will test your Supabase setup step by step to identify any configuration issues.
            </p>
            
            <div className="flex gap-4">
              <button
                onClick={runTests}
                disabled={isTesting}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isTesting ? 'Running Tests...' : 'Run Tests'}
              </button>
              
              <button
                onClick={clearResults}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
              >
                Clear Results
              </button>
            </div>
          </div>
          
          {testResults.length > 0 && (
            <div className="bg-gray-100 rounded-lg p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Test Results:</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {testResults.map((result, index) => (
                  <div key={index} className="text-sm font-mono bg-white p-2 rounded border text-gray-900">
                    {result}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Next Steps:</h3>
            <ul className="text-blue-800 space-y-1">
              <li>• If tests fail, follow the SETUP_GUIDE.md instructions</li>
              <li>• Create a .env.local file with your Supabase credentials</li>
              <li>• Run the SQL script to create the leads table</li>
              <li>• Check your Supabase dashboard for any errors</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
