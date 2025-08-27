import BackNavigation from '@/components/ui/BackNavigation';

export default function SuppliersPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Supplier Portal</h1>
          <p className="mt-2 text-gray-600">
            Manage supplier relationships, assigned work, and documentation
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Assigned Work */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Assigned Work</h3>
            <p className="text-gray-500 text-sm mb-4">
              View and manage work assigned to your organization
            </p>
            <a 
              href="/workspace/suppliers/assigned"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Work →
            </a>
          </div>

          {/* Documents & Uploads */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Docs & Uploads</h3>
            <p className="text-gray-500 text-sm mb-4">
              Manage documentation and file uploads
            </p>
            <a 
              href="/workspace/suppliers/docs"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Docs →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
