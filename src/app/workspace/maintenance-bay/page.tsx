import { Suspense } from 'react';
import MaintenanceBay from '@/components/workspaces/MaintenanceBay';
import BackNavigation from '@/components/ui/BackNavigation';

export default function MaintenanceBayPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Maintenance Bay</h1>
          <p className="mt-2 text-gray-600">
            Manage work orders, tasks, and maintenance activities
          </p>
        </div>
        
        <Suspense fallback={<div>Loading Maintenance Bay...</div>}>
          <MaintenanceBay />
        </Suspense>
      </div>
    </div>
  );
}
