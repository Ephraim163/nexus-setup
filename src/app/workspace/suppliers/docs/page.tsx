import BackNavigation from '@/components/ui/BackNavigation';

export default function SuppliersDocsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/workspace/suppliers" label="← Back to Supplier Portal" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Documents & Uploads</h1>
          <p className="mt-2 text-gray-600">
            Manage supplier documentation and file uploads
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Document Management
            </h3>
            <p className="text-gray-500">
              This page will handle supplier document uploads, version control, and compliance tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
