import { Suspense } from 'react';
import QualityOffice from '@/components/workspaces/QualityOffice';
import BackNavigation from '@/components/ui/BackNavigation';

export default function QualityPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Quality & Audits</h1>
          <p className="mt-2 text-gray-600">
            Manage quality processes, audits, and compliance activities
          </p>
        </div>
        
        <Suspense fallback={<div>Loading Quality Office...</div>}>
          <QualityOffice />
        </Suspense>
      </div>
    </div>
  );
}
