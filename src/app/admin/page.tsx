import BackNavigation from '@/components/ui/BackNavigation';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Console</h1>
          <p className="mt-2 text-gray-600">
            System-level administration and configuration
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Tenants */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Tenants</h3>
            <p className="text-gray-500 text-sm mb-4">
              Manage multi-tenant organizations and settings
            </p>
            <a 
              href="/admin/tenants"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Manage Tenants →
            </a>
          </div>

          {/* Users */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Users</h3>
            <p className="text-gray-500 text-sm mb-4">
              User management and access control
            </p>
            <a 
              href="/admin/users"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Manage Users →
            </a>
          </div>

          {/* Roles */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Roles</h3>
            <p className="text-gray-500 text-sm mb-4">
              Role-based access control and permissions
            </p>
            <a 
              href="/admin/roles"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Manage Roles →
            </a>
          </div>

          {/* Integrations */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Integrations</h3>
            <p className="text-gray-500 text-sm mb-4">
              Third-party integrations and API management
            </p>
            <a 
              href="/admin/integrations"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Manage Integrations →
            </a>
          </div>

          {/* Audit Logs */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Audit Logs</h3>
            <p className="text-gray-500 text-sm mb-4">
              System audit trail and activity logging
            </p>
            <a 
              href="/admin/audit-logs"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Logs →
            </a>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">System Status</h3>
            <p className="text-gray-500 text-sm mb-4">
              Monitor system health and performance
            </p>
            <div className="text-green-600 font-medium">All Systems Operational</div>
          </div>
        </div>
      </div>
    </div>
  );
}
