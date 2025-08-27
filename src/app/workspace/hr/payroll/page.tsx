import BackNavigation from '@/components/ui/BackNavigation';

export default function HRPayrollPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/workspace/hr" label="← Back to HR Desk" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Payroll & Leave</h1>
          <p className="mt-2 text-gray-600">
            Manage payroll processing and leave requests
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Payroll Management
            </h3>
            <p className="text-gray-500">
              This page will handle payroll processing, leave management, and time tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
