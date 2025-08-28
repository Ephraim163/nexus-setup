import EmptyState from "@/components/EmptyState";
import { getConnection } from "@/lib/connection";

export default async function DashboardPage() {
  const connection = await getConnection();
  
  if (!connection) {
    return <EmptyState title="No data connection" subtitle="Check Supabase env keys." />;
  }
  
  const { client } = connection; // use behind guards / optional chaining
  
  // For now, return a simple dashboard since this is just Step 1
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          CloudHangar Nexus Dashboard
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Connection Status</h3>
            <p className="text-green-600 font-medium">Connected to Supabase</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Environment</h3>
            <p className="text-gray-600">Development Mode</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Next Steps</h3>
            <p className="text-gray-600">Ready for Step 2: RLS Unifier</p>
          </div>
        </div>
      </div>
    </div>
  );
}
