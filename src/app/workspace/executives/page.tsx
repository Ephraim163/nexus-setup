import BackNavigation from '@/components/ui/BackNavigation';

export default function ExecutivesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Executive Workspace</h1>
          <p className="mt-2 text-gray-600">
            High-level overview and strategic decision-making tools
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Executive KPIs */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Executive KPIs</h3>
            <p className="text-gray-500 text-sm mb-4">
              View high-level operational and financial metrics
            </p>
            <a 
              href="/management/kpi?role=exec"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View KPIs →
            </a>
          </div>

          {/* Compliance Overview */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Compliance Overview</h3>
            <p className="text-gray-500 text-sm mb-4">
              Strategic compliance status and risk assessment
            </p>
            <a 
              href="/management/compliance?role=exec"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Compliance →
            </a>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Executive Dashboard
            </h3>
            <p className="text-gray-500">
              This workspace provides executives with strategic insights, performance metrics, and compliance overviews.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
