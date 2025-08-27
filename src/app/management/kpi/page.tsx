import BackNavigation from '@/components/ui/BackNavigation';

export default async function KPIPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const params = await searchParams;
  const isExecutive = params.role === 'exec';
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {isExecutive ? 'Executive KPIs' : 'Operational KPIs'}
          </h1>
          <p className="mt-2 text-gray-600">
            {isExecutive 
              ? 'High-level performance metrics and strategic insights'
              : 'Operational performance indicators and metrics'
            }
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* KPI Cards */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Safety Metrics</h3>
            <p className="text-3xl font-bold text-green-600">98.5%</p>
            <p className="text-sm text-gray-500">Safety Performance</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quality Metrics</h3>
            <p className="text-3xl font-bold text-blue-600">99.2%</p>
            <p className="text-sm text-gray-500">Quality Performance</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Efficiency</h3>
            <p className="text-3xl font-bold text-purple-600">94.8%</p>
            <p className="text-sm text-gray-500">Operational Efficiency</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Compliance</h3>
            <p className="text-3xl font-bold text-orange-600">100%</p>
            <p className="text-sm text-gray-500">Regulatory Compliance</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isExecutive ? 'Executive Dashboard' : 'KPI Management'}
            </h3>
            <p className="text-gray-500">
              {isExecutive 
                ? 'Strategic performance overview for executive decision-making.'
                : 'Comprehensive operational metrics and performance tracking.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
