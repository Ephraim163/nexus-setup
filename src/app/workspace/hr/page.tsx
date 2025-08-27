import BackNavigation from '@/components/ui/BackNavigation';

export default function HRPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">HR Desk</h1>
          <p className="mt-2 text-gray-600">
            Manage staff, training, payroll, and recruitment
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* My Tasks */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">My Tasks</h3>
            <p className="text-gray-500 text-sm mb-4">
              View and manage your assigned HR tasks
            </p>
            <a 
              href="/workspace/hr/my-tasks"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Tasks →
            </a>
          </div>

          {/* Certifications & Training */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Certs & Training</h3>
            <p className="text-gray-500 text-sm mb-4">
              Track certifications and training records
            </p>
            <a 
              href="/workspace/hr/training"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Training →
            </a>
          </div>

          {/* Payroll & Leave */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Payroll & Leave</h3>
            <p className="text-gray-500 text-sm mb-4">
              Manage payroll and leave requests
            </p>
            <a 
              href="/workspace/hr/payroll"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Payroll →
            </a>
          </div>

          {/* Recruitment */}
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Recruitment</h3>
            <p className="text-gray-500 text-sm mb-4">
              Manage hiring and onboarding processes
            </p>
            <a 
              href="/workspace/hr/recruitment"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View Recruitment →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
