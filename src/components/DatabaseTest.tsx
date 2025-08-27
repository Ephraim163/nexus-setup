// ⚠️ Context Warning (Cursor File)
'use client'

import { useState } from 'react'

interface TestResult {
  success: boolean;
  message: string;
  organizationsCount: number;
  availableTables: string[];
  timestamp: string;
}

export default function DatabaseTest() {
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const testConnection = async () => {
    setLoading(true)
    setError(null)
    setTestResult(null)
    
    try {
      const response = await fetch('/api/test-db')
      const result = await response.json()
      
      if (result.success) {
        setTestResult(result)
      } else {
        setError(result.error || 'Test failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        🗄️ Database Connection Test
      </h2>
      
      <button
        onClick={testConnection}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 mb-4"
      >
        {loading ? 'Testing...' : 'Test Database Connection'}
      </button>

      {error && (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {testResult && (
        <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          <h3 className="font-bold mb-2">✅ Connection Successful!</h3>
          <div className="space-y-2 text-sm">
            <p><strong>Message:</strong> {testResult.message}</p>
            <p><strong>Organizations Count:</strong> {testResult.organizationsCount}</p>
            <p><strong>Available Tables:</strong></p>
            <ul className="list-disc list-inside ml-4">
              {testResult.availableTables.map((table: string, index: number) => (
                <li key={index} className="font-mono text-xs">{table}</li>
              ))}
            </ul>
            <p><strong>Timestamp:</strong> {testResult.timestamp}</p>
          </div>
        </div>
      )}

      <div className="mt-4 p-4 bg-gray-100 rounded text-sm text-gray-600">
        <h4 className="font-bold mb-2">Current Configuration:</h4>
        <p><strong>Supabase URL:</strong> {process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not set'}</p>
        <p><strong>Environment:</strong> {process.env.NODE_ENV || 'Not set'}</p>
      </div>
    </div>
  )
}
