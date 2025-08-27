import BackNavigation from '@/components/ui/BackNavigation';

export default function SkyAIPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">SkyAI Assistant</h1>
          <p className="mt-2 text-gray-600">
            AI-powered assistance for aviation compliance and maintenance operations
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main AI Interface */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">AI Chat Interface</h3>
              <div className="border rounded-lg p-4 min-h-[400px] bg-gray-50">
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🤖</div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">
                    SkyAI Assistant
                  </h4>
                  <p className="text-gray-500">
                    Ask me anything about aviation compliance, maintenance procedures, or regulatory requirements.
                  </p>
                  <div className="mt-4">
                    <input
                      type="text"
                      placeholder="Type your question here..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Features */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">AI Features</h3>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Compliance Guidance
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Maintenance Procedures
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Regulatory Updates
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Document Analysis
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Risk Assessment
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-md">
                  Check Compliance Status
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-md">
                  Review Work Order
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-md">
                  Analyze Safety Report
                </button>
                <button className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-md">
                  Regulatory Query
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
