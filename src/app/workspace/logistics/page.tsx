import BackNavigation from '@/components/ui/BackNavigation';

export default function LogisticsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Logistics Desk</h1>
          <p className="mt-2 text-gray-600">
            Manage parts, inventory, and supply chain operations
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Parts Management */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Parts Management</h3>
            <p className="text-gray-500 text-sm mb-4">
              Track inventory, manage stock levels, and handle parts requests
            </p>
            <a 
              href="/operations/parts"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Parts →
            </a>
          </div>

          {/* Part Requests */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Part Requests</h3>
            <p className="text-gray-500 text-sm mb-4">
              Create and track new part requests
            </p>
            <a 
              href="/operations/parts/requests/new"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              New Request →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
