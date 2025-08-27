import { Suspense } from 'react';
import ComplianceDashboard from '@/components/workspaces/ComplianceDashboard';
import BackNavigation from '@/components/ui/BackNavigation';

export default async function CompliancePage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const params = await searchParams;
  const isExecutive = params.role === 'exec';
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {isExecutive ? 'Executive Compliance Overview' : 'Compliance Management'}
          </h1>
          <p className="mt-2 text-gray-600">
            {isExecutive 
              ? 'Strategic compliance status and risk assessment for executives'
              : 'Comprehensive compliance tracking and regulatory management across all 12 compliance cores'
            }
          </p>
        </div>
        
        <Suspense fallback={<div>Loading Compliance Dashboard...</div>}>
          <ComplianceDashboard />
        </Suspense>
      </div>
    </div>
  );
}
