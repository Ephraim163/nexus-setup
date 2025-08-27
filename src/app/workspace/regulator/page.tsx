import { Suspense } from 'react';
import RegulatorDashboard from '@/components/workspaces/RegulatorDashboard';
import BackNavigation from '@/components/ui/BackNavigation';

export default function RegulatorPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Regulator Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Live compliance monitoring and audit access for regulatory authorities
          </p>
        </div>
        
        <div className="mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Compliance KPIs
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    View comprehensive compliance metrics and KPIs in the{' '}
                    <a href="/management/compliance" className="font-medium underline hover:text-blue-600">
                      Management Compliance section
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <Suspense fallback={<div>Loading Regulator Dashboard...</div>}>
          <RegulatorDashboard />
        </Suspense>
      </div>
    </div>
  );
}
