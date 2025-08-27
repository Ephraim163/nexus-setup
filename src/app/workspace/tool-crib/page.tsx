import { Suspense } from 'react';
import ToolCrib from '@/components/workspaces/ToolCrib';
import BackNavigation from '@/components/ui/BackNavigation';

export default function ToolCribPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tool Crib</h1>
          <p className="mt-2 text-gray-600">
            Track tools, equipment, and calibration schedules
          </p>
        </div>
        
        <Suspense fallback={<div>Loading Tool Crib...</div>}>
          <ToolCrib />
        </Suspense>
      </div>
    </div>
  );
}
