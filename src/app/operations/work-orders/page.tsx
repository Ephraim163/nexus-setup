'use client';

import { useState, useEffect, useCallback } from 'react';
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
  estimated_hours?: number; // Made optional
  actual_hours?: number; // Made optional
  scheduled_start_date?: string; // Made optional
  scheduled_end_date?: string; // Made optional
  created_at: string;
  aircraft_msn?: string;
  tail_number?: string;
}

export default function WorkOrdersPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10; // Load only 10 records initially

  // Create Supabase client lazily after env validation
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [isSupabaseReady, setIsSupabaseReady] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState<ReturnType<typeof createSupabaseClient> | null>(null);

  useEffect(() => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      const isValidUrl = typeof url === 'string' && url.startsWith('http') && url.includes('.supabase.co');
      const isLikelyJwt = typeof key === 'string' && key.split('.').length >= 2;
      if (!isValidUrl || !isLikelyJwt) {
        setSupabaseError('Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
        setIsSupabaseReady(false);
        return;
      }
      const client = createSupabaseClient();
      setSupabaseClient(client);
      setIsSupabaseReady(true);
    } catch (err) {
      setSupabaseError(err instanceof Error ? err.message : 'Failed to initialize Supabase');
      setIsSupabaseReady(false);
    }
  }, []);

  const fetchWorkOrders = useCallback(async (isLoadMore = false) => {
    try {
      if (!isLoadMore) {
        setLoading(true);
        setError(null);
        setPage(1); // Reset page for new search/filter
      }
      setIsSearching(true);

      // First, let's try a simple count to see if we can access the table
      if (!isSupabaseReady || !supabaseClient) {
        setError(supabaseError || 'Supabase not ready');
        setLoading(false);
        setIsSearching(false);
        return;
      }

      const { count, error: countError } = await supabaseClient
        .from('work_orders')
        .select('*', { count: 'exact', head: true });

      if (countError) {
        console.error('Count query error:', countError);
        setError(`Cannot access work_orders table: ${countError.message}`);
        setWorkOrders([]);
        setLoading(false);
        setIsSearching(false);
        return;
      }

      let query = supabaseClient
        .from('work_orders')
        .select('*') // Simplified to select all existing fields
        .order('created_at', { ascending: false })
        .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1); // Pagination

      // Apply status filter
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      // Apply search filter
      if (searchTerm) {
        query = query.or(`
          title.ilike.%${searchTerm}%,
          wo_number.ilike.%${searchTerm}%,
          aircraft_msn.ilike.%${searchTerm}%,
          tail_number.ilike.%${searchTerm}%
        `);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Supabase query error:', error);
        console.error('Error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });

        if (error.code === '42P01') {
          setError('Work Orders table not found. The database setup script has been run successfully. Please refresh the page to try again.');
        } else if (error.code === '42501') {
          setError('Permission denied. Check RLS policies.');
        } else if (error.code === 'PGRST116') {
          setError('RLS policy violation. Check if you have access to this data.');
        } else {
          setError(`Database error: ${error.message || 'Unknown error'} (Code: ${error.code || 'none'})`);
        }
        setWorkOrders([]);
        return;
      }

      const transformedData = data || [];

      if (isLoadMore) {
        setWorkOrders(prev => [...prev, ...transformedData]);
      } else {
        setWorkOrders(transformedData);
      }

      setHasMore(transformedData.length === PAGE_SIZE);
    } catch (err) {
      console.error('Error fetching work orders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch work orders');
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  }, [filterStatus, page, searchTerm, isSupabaseReady, supabaseClient, supabaseError]);

  useEffect(() => {
    fetchWorkOrders();
  }, [fetchWorkOrders]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) { // Only trigger search if there's a term
        fetchWorkOrders();
      }
    }, 500); // 500ms delay for search

    return () => clearTimeout(timer);
  }, [searchTerm, filterStatus, fetchWorkOrders]);

  const updateWorkOrderStatus = async (id: string, newStatus: string) => {
    try {
      if (!isSupabaseReady || !supabaseClient) {
        setError('Supabase not ready');
        return;
      }
      const { error } = await supabaseClient
        .from('work_orders')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      // Refresh the list
      fetchWorkOrders();
    } catch (err) {
      console.error('Error updating work order status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update status');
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

  const formatDate = (dateString: string | undefined) => { // Updated to handle undefined
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isSupabaseReady && supabaseError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white border rounded-lg p-6 max-w-lg w-full text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Supabase not configured</h2>
          <p className="text-gray-600 mb-4">{supabaseError}</p>
          <p className="text-gray-600">Update your <code>.env.local</code> and restart the dev server.</p>
        </div>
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
              <h1 className="text-3xl font-bold text-gray-900">Work Orders</h1>
              <p className="mt-2 text-gray-600">
                View and manage all maintenance work orders
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/operations/work-orders/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer z-10 relative"
                onClick={(e) => {
                  console.log('Create Work Order button clicked');
                  try {
                    console.log('Attempting to navigate to new work order page...');
                  } catch (error) {
                    console.error('Navigation error:', error);
                  }
                }}
              >
                Create Work Order
              </Link>
            </div>
          </div>
          
          {error && (
            <div className="mt-4 p-4 bg-red-100 text-red-800 rounded-md">
              <p className="font-medium">Error:</p>
              <p>{error}</p>
            </div>
          )}

          <div className="mt-6 flex space-x-4">
            <input
              type="text"
              placeholder="Search by WO#, Title, MSN, Tail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 p-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="p-2 border border-gray-300 rounded-md text-gray-900 bg-white"
            >
              <option value="all" className="text-gray-900">All Statuses</option>
              <option value="open" className="text-gray-900">Open</option>
              <option value="in_progress" className="text-gray-900">In Progress</option>
              <option value="review" className="text-gray-900">Review</option>
              <option value="completed" className="text-gray-900">Completed</option>
              <option value="cancelled" className="text-gray-900">Cancelled</option>
            </select>
            <button
              onClick={() => fetchWorkOrders()}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Work Orders List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {workOrders.length === 0 && !loading && !error ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No work orders found
              </h3>
              <p className="text-gray-500">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your filters or search terms.'
                  : 'Create your first work order to get started.'
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Work Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aircraft
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned To
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hours
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {workOrders.map((workOrder) => (
                    <tr key={workOrder.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {workOrder.wo_number}
                          </div>
                          <div className="text-sm text-gray-500">
                            {workOrder.title}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {workOrder.tail_number || workOrder.aircraft_msn || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {workOrder.aircraft_msn ? `MSN: ${workOrder.aircraft_msn}` : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(workOrder.priority)}`}>
                          {workOrder.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(workOrder.status)}`}>
                          {workOrder.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        Unassigned
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>
                          <div>Est: {workOrder.estimated_hours || 'N/A'}</div>
                          <div>Act: {workOrder.actual_hours || 'N/A'}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(workOrder.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link
                            href={`/operations/work-orders/${workOrder.id}`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </Link>
                          {workOrder.status === 'open' && (
                            <select
                              value={workOrder.status}
                              onChange={(e) => updateWorkOrderStatus(workOrder.id, e.target.value)}
                              className="text-sm border border-gray-300 rounded px-2 py-1"
                            >
                              <option value="open">Open</option>
                              <option value="in_progress">In Progress</option>
                              <option value="review">Review</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Load More Button */}
          {hasMore && (
            <div className="px-6 py-4 bg-gray-50 text-center">
              <button
                onClick={() => {
                  setPage(prev => prev + 1);
                  fetchWorkOrders(true);
                }}
                disabled={isSearching}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSearching ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Work Orders</div>
            <div className="text-2xl font-bold text-gray-900">{workOrders.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Open</div>
            <div className="text-2xl font-bold text-blue-600">
              {workOrders.filter(wo => wo.status === 'open').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">In Progress</div>
            <div className="text-2xl font-bold text-orange-600">
              {workOrders.filter(wo => wo.status === 'in_progress').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Completed</div>
            <div className="text-2xl font-bold text-green-600">
              {workOrders.filter(wo => wo.status === 'completed').length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}