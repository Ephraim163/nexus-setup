import BackNavigation from '@/components/ui/BackNavigation';

export default function CompliancePage({ searchParams }: { searchParams: { role?: string } }) {
  const isExecutive = searchParams.role === 'exec';
  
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
              : 'Comprehensive compliance tracking and regulatory management'
            }
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Compliance Status Cards */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">EASA Compliance</h3>
            <p className="text-3xl font-bold text-green-600">100%</p>
            <p className="text-sm text-gray-500">European Aviation Safety Agency</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">FAA Compliance</h3>
            <p className="text-3xl font-bold text-green-600">100%</p>
            <p className="text-sm text-gray-500">Federal Aviation Administration</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">ICAO Standards</h3>
            <p className="text-3xl font-bold text-green-600">100%</p>
            <p className="text-sm text-gray-500">International Civil Aviation Organization</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Risk Assessment */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Risk Assessment</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Safety Risk</span>
                <span className="text-sm font-medium text-green-600">Low</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Compliance Risk</span>
                <span className="text-sm font-medium text-green-600">Low</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Operational Risk</span>
                <span className="text-sm font-medium text-yellow-600">Medium</span>
              </div>
            </div>
          </div>

          {/* Audit Status */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Audit Status</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Last Audit</span>
                <span className="text-sm font-medium text-gray-900">2024-01-15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Next Audit</span>
                <span className="text-sm font-medium text-gray-900">2024-07-15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <span className="text-sm font-medium text-green-600">Compliant</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isExecutive ? 'Executive Compliance Dashboard' : 'Compliance Management System'}
            </h3>
            <p className="text-gray-500">
              {isExecutive 
                ? 'Strategic compliance overview for executive decision-making and risk assessment.'
                : 'Comprehensive compliance tracking, audit management, and regulatory reporting.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
