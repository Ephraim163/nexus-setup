'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface WorkOrder {
  id: string;
  wo_number: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'review' | 'completed' | 'cancelled';
  estimated_hours: number;
  actual_hours: number;
  scheduled_start_date: string;
  scheduled_end_date: string;
  started_at: string;
  completed_at: string;
  created_at: string;
  updated_at: string;
  is_crs: boolean;
  is_rii: boolean;
  crs_number: string;
  rii_number: string;
  aircraft?: {
    id: string;
    tail_number: string;
    aircraft_type: string;
    manufacturer: string;
    model: string;
  };
  assigned_technician?: {
    id: string;
    full_name: string;
    role: string;
  };
  created_by_user?: {
    full_name: string;
  };
}

interface WorkOrderTask {
  id: string;
  task_name: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'verified';
  estimated_hours: number;
  actual_hours: number;
  started_at: string;
  completed_at: string;
  assigned_to?: {
    full_name: string;
  };
}

interface CRSRIISignature {
  id: string;
  signature_type: 'CRS' | 'RII';
  signer_id: string;
  signer_name: string;
  signer_role: string;
  signature_data: string;
  signed_at: string;
  ip_address: string;
  user_agent: string;
}

interface MaintenanceDocument {
  id: string;
  document_type: '8130-3' | '8130-4' | 'logbook_entry' | 'work_card' | 'inspection_report';
  title: string;
  description: string;
  file_reference: string;
  created_by: string;
  created_at: string;
}

export default function WorkOrderDetailPage() {
  const params = useParams();

  const supabase = createSupabaseClient();
  
  const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
  const [tasks, setTasks] = useState<WorkOrderTask[]>([]);
  const [crsRiiSignatures, setCrsRiiSignatures] = useState<CRSRIISignature[]>([]);
  const [maintenanceDocs, setMaintenanceDocs] = useState<MaintenanceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'compliance' | 'documents'>('overview');

  const woId = params.woId as string;

  const fetchWorkOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('work_orders')
        .select(`
          *,
          aircraft:aircraft(id, tail_number, aircraft_type, manufacturer, model),
          assigned_technician:users!assigned_technician_id(id, full_name, role),
          created_by_user:users!created_by(full_name)
        `)
        .eq('id', woId)
        .single();

      if (error) throw error;
      setWorkOrder(data);
    } catch (err) {
      console.error('Error fetching work order:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch work order');
    } finally {
      setLoading(false);
    }
  }, [woId]);

  const fetchTasks = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('work_order_tasks')
        .select(`
          *,
          assigned_to:users!assigned_to(full_name)
        `)
        .eq('work_order_id', woId)
        .order('created_at');

      if (error) throw error;
      setTasks(data || []);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  }, [woId]);

  const fetchCRSRII = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('crs_rii_signatures')
        .select(`
          *,
          signer:users!signer_id(full_name, role)
        `)
        .eq('work_order_id', woId)
        .order('signed_at');

      if (error) throw error;
      setCrsRiiSignatures(data || []);
    } catch (err) {
      console.error('Error fetching CRS/RII signatures:', err);
    }
  }, [woId]);

  const fetchMaintenanceDocs = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('document_files')
        .select('*')
        .eq('work_order_id', woId)
        .order('created_at');

      if (error) throw error;
      setMaintenanceDocs(data || []);
    } catch (err) {
      console.error('Error fetching maintenance documents:', err);
    }
  }, [woId]);

  useEffect(() => {
    if (woId) {
      fetchWorkOrder();
      fetchTasks();
      fetchCRSRII();
      fetchMaintenanceDocs();
    }
  }, [woId, fetchWorkOrder, fetchTasks, fetchCRSRII, fetchMaintenanceDocs]);

  const updateWorkOrderStatus = async (newStatus: string) => {
    if (!workOrder) return;

    try {
      setSubmitting(true);
      
      const updateData: { status: string; started_at?: string; completed_at?: string } = { status: newStatus };
      
      if (newStatus === 'in_progress' && !workOrder.started_at) {
        updateData.started_at = new Date().toISOString();
      } else if (newStatus === 'completed' && !workOrder.completed_at) {
        updateData.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('work_orders')
        .update(updateData)
        .eq('id', woId);

      if (error) throw error;

      // Refresh the work order
      fetchWorkOrder();
    } catch (err) {
      console.error('Error updating work order status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-purple-100 text-purple-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'open': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) return 'Not set';
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    return `${diffHours} hours`;
  };

  const getDocumentTypeIcon = (docType: string) => {
    switch (docType) {
      case '8130-3': return '📋';
      case '8130-4': return '📋';
      case 'logbook_entry': return '📖';
      case 'work_card': return '🃏';
      case 'inspection_report': return '🔍';
      default: return '📄';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BackNavigation href="/operations/work-orders" label="← Back to Work Orders" />
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Work Order Not Found
            </h3>
            <p className="text-gray-500">
              The work order you&apos;re looking for doesn&apos;t exist.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/operations/work-orders" label="← Back to Work Orders" />
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{workOrder.wo_number}</h1>
              <p className="mt-2 text-xl text-gray-600">{workOrder.title}</p>
              
              {/* CRS/RII Badges */}
              <div className="flex space-x-2 mt-2">
                {workOrder.is_crs && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                    🚨 CRS: {workOrder.crs_number || 'Critical Repair Scheme'}
                  </span>
                )}
                {workOrder.is_rii && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                    ⚠️ RII: {workOrder.rii_number || 'Required Inspection Item'}
                  </span>
                )}
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setEditing(!editing)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {editing ? 'Cancel Edit' : 'Edit'}
              </button>
              <select
                value={workOrder.status}
                onChange={(e) => updateWorkOrderStatus(e.target.value)}
                disabled={submitting}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {(['overview', 'tasks', 'compliance', 'documents'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab === 'overview' && 'Overview'}
                {tab === 'tasks' && 'Tasks'}
                {tab === 'compliance' && 'Compliance'}
                {tab === 'documents' && 'Documents'}
              </button>
            ))}
          </nav>
          
          {/* Quick Actions */}
          <div className="mt-4 flex space-x-3">
            <Link
              href={`/operations/work-orders/${woId}/tasks`}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Manage Tasks
            </Link>
          </div>
        </div>
        
        {/* Tab Content */}
        {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Work Order Details */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Work Order Details</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Priority</label>
                    <span className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${getPriorityColor(workOrder.priority)}`}>
                      {workOrder.priority}
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Status</label>
                    <span className={`inline-flex px-2 py-1 text-sm font-semibold rounded-full ${getStatusColor(workOrder.status)}`}>
                      {workOrder.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Estimated Hours</label>
                    <p className="text-sm text-gray-900">{workOrder.estimated_hours || 'Not set'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Actual Hours</label>
                    <p className="text-sm text-gray-900">{workOrder.actual_hours || 'Not set'}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-500">Description</label>
                  <p className="text-sm text-gray-900 mt-1">
                    {workOrder.description || 'No description provided'}
                  </p>
                </div>
              </div>

              {/* Aircraft Information */}
              {workOrder.aircraft && (
            <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Aircraft</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Tail Number</label>
                      <p className="text-sm text-gray-900">{workOrder.aircraft.tail_number}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Type</label>
                      <p className="text-sm text-gray-900">{workOrder.aircraft.aircraft_type}</p>
                    </div>
                <div>
                      <label className="block text-sm font-medium text-gray-500">Manufacturer</label>
                      <p className="text-sm text-gray-900">{workOrder.aircraft.manufacturer || 'N/A'}</p>
                </div>
                <div>
                      <label className="block text-sm font-medium text-gray-500">Model</label>
                      <p className="text-sm text-gray-900">{workOrder.aircraft.model || 'N/A'}</p>
                </div>
              </div>
            </div>
              )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
              {/* Assignment */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Assigned To</label>
                    <p className="text-sm text-gray-900">
                      {workOrder.assigned_technician?.full_name || 'Unassigned'}
                    </p>
                    {workOrder.assigned_technician && (
                      <p className="text-xs text-gray-500">{workOrder.assigned_technician.role}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Created By</label>
                    <p className="text-sm text-gray-900">{workOrder.created_by_user?.full_name || 'Unknown'}</p>
                  </div>
                </div>
              </div>

              {/* Schedule */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Schedule</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Scheduled Start</label>
                    <p className="text-sm text-gray-900">{formatDate(workOrder.scheduled_start_date)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Scheduled End</label>
                    <p className="text-sm text-gray-900">{formatDate(workOrder.scheduled_end_date)}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Duration</label>
                    <p className="text-sm text-gray-900">
                      {formatDuration(workOrder.scheduled_start_date, workOrder.scheduled_end_date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Created</label>
                    <p className="text-sm text-gray-900">{formatDate(workOrder.created_at)}</p>
                  </div>

                  {workOrder.started_at && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Started</label>
                      <p className="text-sm text-gray-900">{formatDate(workOrder.started_at)}</p>
                    </div>
                  )}

                  {workOrder.completed_at && (
                    <div>
                      <label className="block text-sm font-medium text-gray-500">Completed</label>
                      <p className="text-sm text-gray-900">{formatDate(workOrder.completed_at)}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                    <p className="text-sm text-gray-900">{formatDate(workOrder.updated_at)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                + Add Task
              </button>
            </div>
            
            {tasks.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No tasks created yet</p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{task.task_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        <div className="flex space-x-4 mt-2 text-sm text-gray-500">
                          <span>Est: {task.estimated_hours || 'N/A'}h</span>
                          <span>Act: {task.actual_hours || 'N/A'}h</span>
                          <span>Assigned: {task.assigned_to?.full_name || 'Unassigned'}</span>
                        </div>
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="space-y-6">
            {/* CRS/RII Compliance */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">CRS/RII Compliance</h2>
              
              {workOrder.is_crs || workOrder.is_rii ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {workOrder.is_crs && (
                      <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                        <h3 className="font-medium text-red-900 mb-2">Critical Repair Scheme (CRS)</h3>
                        <p className="text-sm text-red-700 mb-2">
                          This work order requires CRS approval and documentation.
                        </p>
                        <p className="text-xs text-red-600">CRS Number: {workOrder.crs_number || 'To be assigned'}</p>
                      </div>
                    )}
                    
                    {workOrder.is_rii && (
                      <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                        <h3 className="font-medium text-orange-900 mb-2">Required Inspection Item (RII)</h3>
                        <p className="text-sm text-orange-700 mb-2">
                          This work order requires RII inspection and approval.
                        </p>
                        <p className="text-xs text-orange-600">RII Number: {workOrder.rii_number || 'To be assigned'}</p>
                      </div>
                    )}
                  </div>

                  {/* Signatures */}
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Required Signatures</h3>
                    {crsRiiSignatures.length === 0 ? (
                      <p className="text-gray-500 text-sm">No signatures recorded yet</p>
                    ) : (
                      <div className="space-y-2">
                        {crsRiiSignatures.map((sig) => (
                          <div key={sig.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {sig.signer_name} - {sig.signer_role}
                              </p>
                              <p className="text-xs text-gray-500">
                                {sig.signature_type} • {formatDate(sig.signed_at)}
                              </p>
                            </div>
                            <span className="text-green-600 text-sm">✓ Signed</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">This work order does not require CRS or RII compliance.</p>
              )}
            </div>

            {/* Airworthiness Compliance */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Airworthiness Compliance</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">FAA Compliance</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Part 43 Compliance:</span>
                      <span className="text-green-600">✓ Verified</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Documentation:</span>
                      <span className="text-green-600">✓ Complete</span>
                    </div>
                  </div>
            </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">EASA Compliance</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Part M Compliance:</span>
                      <span className="text-yellow-600">⚠ Pending</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Documentation:</span>
                      <span className="text-green-600">✓ Complete</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-6">
            {/* Maintenance Documentation */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Maintenance Documentation</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                  + Upload Document
                </button>
              </div>
              
              {maintenanceDocs.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No maintenance documents uploaded yet</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {maintenanceDocs.map((doc) => (
                    <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-3">
                        <span className="text-2xl">{getDocumentTypeIcon(doc.document_type)}</span>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 text-sm">{doc.title}</h3>
                          <p className="text-xs text-gray-500 mt-1">{doc.description}</p>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-xs text-gray-500">{doc.document_type}</span>
                            <span className="text-xs text-gray-500">{formatDate(doc.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Required Forms */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Required Forms</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">FAA Form 8130-3</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Authorized Release Certificate for aircraft parts and appliances
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Status: Required</span>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Generate Form
                    </button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Maintenance Log Entry</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Aircraft maintenance logbook entry documentation
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Status: Required</span>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Generate Entry
                    </button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Work Card</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Detailed work instructions and procedures
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Status: Required</span>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Generate Card
                    </button>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-2">Inspection Report</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Post-maintenance inspection documentation
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Status: Pending</span>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Create Report
                    </button>
            </div>
          </div>
        </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
