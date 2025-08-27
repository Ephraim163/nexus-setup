import BackNavigation from '@/components/ui/BackNavigation';

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Document Control</h1>
          <p className="mt-2 text-gray-600">
            Unified document management, change control, and compliance tracking
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Document Library */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Document Library</h3>
            <p className="text-gray-500 text-sm mb-4">
              Access and search all controlled documents
            </p>
            <a 
              href="/workspace/docs/library"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Library →
            </a>
          </div>

          {/* Change Control */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Change Control</h3>
            <p className="text-gray-500 text-sm mb-4">
              Manage document revisions and approvals
            </p>
            <a 
              href="/workspace/docs/change-control"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Changes →
            </a>
          </div>

          {/* Quick Docs */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quick Docs</h3>
            <p className="text-gray-500 text-sm mb-4">
              Fast document uploads and temporary storage
            </p>
            <a 
              href="/workspace/docs/quick"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Quick Upload →
            </a>
          </div>

          {/* Upload */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload</h3>
            <p className="text-gray-500 text-sm mb-4">
              Formal document upload and classification
            </p>
            <a 
              href="/workspace/docs/upload"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Upload Docs →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
