// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Inspection {
  id: string;
  inspection_number: string;
  title: string;
  description: string;
  type: 'RII' | 'ROUTINE' | 'FINAL' | 'SPECIAL';
  status: 'PENDING' | 'IN_PROGRESS' | 'PASSED' | 'FAILED' | 'DEFERRED';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
  aircraft_id?: string;
  work_order_id?: string;
  assigned_inspector?: {
    id: string;
    full_name: string;
    role: string;
  };
  requested_by: {
    full_name: string;
    role: string;
  };
  requested_at: string;
  due_date?: string;
  completed_at?: string;
  findings?: string;
  corrective_actions?: string;
}

interface InspectionChecklist {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  is_active: boolean;
  total_items: number;
  created_at: string;
}

interface User {
  id: string;
  full_name: string;
  role: string;
}

export default function QualityPage() {
  const supabase = createSupabaseClient();
  
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [checklists, setChecklists] = useState<InspectionChecklist[]>([]);
  const [inspectors, setInspectors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const fetchInspections = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('inspections')
        .select(`
          *,
          assigned_inspector:users!assigned_inspector(id, full_name, role),
          requested_by:users!requested_by(full_name, role)
        `)
        .order('requested_at', { ascending: false });

      // Apply filters
      if (filterType !== 'all') {
        query = query.eq('type', filterType);
      }
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      if (searchTerm) {
        query = query.or(`
          title.ilike.%${searchTerm}%,
          description.ilike.%${searchTerm}%,
          inspection_number.ilike.%${searchTerm}%
        `);
      }

      const { data, error } = await query;

      if (error) throw error;
      setInspections(data || []);
    } catch (err) {
      console.error('Error fetching inspections:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch inspections');
    } finally {
      setLoading(false);
    }
  }, [filterType, filterStatus, searchTerm]);

  const fetchChecklists = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('inspection_checklists')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setChecklists(data || []);
    } catch (err) {
      console.error('Error fetching checklists:', err);
    }
  }, []);

  const fetchInspectors = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, role')
        .in('role', ['inspector', 'lead_inspector', 'quality_manager'])
        .eq('is_active', true)
        .order('full_name');

      if (error) throw error;
      setInspectors(data || []);
    } catch (err) {
      console.error('Error fetching inspectors:', err);
    }
  }, []);

  useEffect(() => {
    fetchInspections();
    fetchChecklists();
    fetchInspectors();
  }, [fetchInspections, fetchChecklists, fetchInspectors]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'RII': return 'bg-red-100 text-red-800';
      case 'ROUTINE': return 'bg-blue-100 text-blue-800';
      case 'FINAL': return 'bg-green-100 text-green-800';
      case 'SPECIAL': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PASSED': return 'bg-green-100 text-green-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
      case 'DEFERRED': return 'bg-yellow-100 text-yellow-800';
      case 'PENDING': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'NORMAL': return 'bg-blue-100 text-blue-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate: string | undefined) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation />
        
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quality & Inspection</h1>
              <p className="mt-2 text-gray-600">
                Manage inspection workflows, RII compliance, and quality assurance
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/operations/quality/inspections/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                New Inspection
              </Link>
              <Link
                href="/operations/quality/checklists"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Checklists
              </Link>
              <Link
                href="/operations/quality/reports"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Reports
              </Link>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Inspections</div>
            <div className="text-2xl font-bold text-gray-900">{inspections.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Pending</div>
            <div className="text-2xl font-bold text-yellow-600">
              {inspections.filter(i => i.status === 'PENDING').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">In Progress</div>
            <div className="text-2xl font-bold text-blue-600">
              {inspections.filter(i => i.status === 'IN_PROGRESS').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">RII Required</div>
            <div className="text-2xl font-bold text-red-600">
              {inspections.filter(i => i.type === 'RII').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Overdue</div>
            <div className="text-2xl font-bold text-red-600">
              {inspections.filter(i => i.due_date && isOverdue(i.due_date)).length}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex space-x-4">
          <input
            type="text"
            placeholder="Search inspections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 p-2 border border-gray-300 rounded-md"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Types</option>
            <option value="RII">RII</option>
            <option value="ROUTINE">Routine</option>
            <option value="FINAL">Final</option>
            <option value="SPECIAL">Special</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
            <option value="DEFERRED">Deferred</option>
          </select>
          <button
            onClick={fetchInspections}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>

        {/* Inspections List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Inspections</h2>
          </div>
          
          {inspections.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No inspections found
              </h3>
              <p className="text-gray-500">
                {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                  ? 'Try adjusting your filters or search terms.'
                  : 'Create your first inspection to get started.'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inspection
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Inspector
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {inspections.map((inspection) => (
                    <tr key={inspection.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {inspection.inspection_number}
                          </div>
                          <div className="text-sm text-gray-900">{inspection.title}</div>
                          <div className="text-sm text-gray-500">
                            Requested by {inspection.requested_by.full_name}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeColor(inspection.type)}`}>
                          {inspection.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(inspection.status)}`}>
                          {inspection.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(inspection.priority)}`}>
                          {inspection.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {inspection.assigned_inspector?.full_name || 'Unassigned'}
                        </div>
                        {inspection.assigned_inspector && (
                          <div className="text-xs text-gray-500">{inspection.assigned_inspector.role}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(inspection.due_date)}
                        </div>
                        {inspection.due_date && isOverdue(inspection.due_date) && (
                          <div className="text-xs text-red-600 font-medium">OVERDUE</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link
                            href={`/operations/quality/inspections/${inspection.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </Link>
                          {inspection.status === 'PENDING' && (
                            <Link
                              href={`/operations/quality/inspections/${inspection.id}/assign`}
                              className="text-green-600 hover:text-green-900"
                            >
                              Assign
                            </Link>
                          )}
                          {inspection.status === 'IN_PROGRESS' && (
                            <Link
                              href={`/operations/quality/inspections/${inspection.id}/conduct`}
                              className="text-purple-600 hover:text-purple-900"
                            >
                              Conduct
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Checklists Section */}
        <div className="mt-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Inspection Checklists</h2>
            <Link
              href="/operations/quality/checklists/new"
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Create Checklist
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {checklists.map((checklist) => (
              <div key={checklist.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{checklist.name}</h3>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      v{checklist.version}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{checklist.description}</p>
                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>{checklist.category}</span>
                    <span>{checklist.total_items} items</span>
                  </div>
                </div>
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                  <div className="flex space-x-2">
                    <Link
                      href={`/operations/quality/checklists/${checklist.id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/operations/quality/checklists/${checklist.id}/edit`}
                      className="text-green-600 hover:text-green-800 text-sm font-medium"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {checklists.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No checklists available
              </h3>
              <p className="text-gray-500">
                Create your first inspection checklist to standardize quality processes.
              </p>
            </div>
          )}
        </div>

        {/* RII Compliance Summary */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">RII Compliance Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {inspections.filter(i => i.type === 'RII' && i.status === 'PENDING').length}
              </div>
              <div className="text-sm text-gray-500">RII Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {inspections.filter(i => i.type === 'RII' && i.status === 'IN_PROGRESS').length}
              </div>
              <div className="text-sm text-gray-500">RII In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {inspections.filter(i => i.type === 'RII' && i.status === 'PASSED').length}
              </div>
              <div className="text-sm text-gray-500">RII Completed</div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">RII Compliance Rate</span>
              <span className="text-sm font-medium text-gray-700">
                {inspections.filter(i => i.type === 'RII').length > 0 
                  ? Math.round((inspections.filter(i => i.type === 'RII' && i.status === 'PASSED').length / 
                               inspections.filter(i => i.type === 'RII').length) * 100)
                  : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${inspections.filter(i => i.type === 'RII').length > 0 
                    ? (inspections.filter(i => i.type === 'RII' && i.status === 'PASSED').length / 
                       inspections.filter(i => i.type === 'RII').length) * 100
                    : 0}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
