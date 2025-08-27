'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Tool {
  id: string;
  tool_number: string;
  name: string;
  description: string;
  category: string;
  location: string;
  status: 'AVAILABLE' | 'BORROWED' | 'MAINTENANCE' | 'RETIRED';
  condition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
  calibration_due_date?: string;
  last_calibration?: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  purchase_date?: string;
  cost?: number;
  assigned_work_order?: {
    id: string;
    wo_number: string;
    title: string;
  };
  borrowed_by?: {
    id: string;
    full_name: string;
    role: string;
  };
  borrowed_at?: string;
  due_date?: string;
}

interface ToolCategory {
  id: string;
  name: string;
  description: string;
}

interface User {
  id: string;
  full_name: string;
  role: string;
}

export default function ToolsPage() {
  const supabase = createSupabaseClient();
  
  const [tools, setTools] = useState<Tool[]>([]);
  const [categories, setCategories] = useState<ToolCategory[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBorrowForm, setShowBorrowForm] = useState(false);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [borrowForm, setBorrowForm] = useState({
    tool_id: '',
    user_id: '',
    work_order_id: '',
    due_date: '',
    notes: ''
  });

  const fetchTools = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('tools')
        .select(`
          *,
          assigned_work_order:work_orders!assigned_work_order(id, wo_number, title),
          borrowed_by:users!borrowed_by(id, full_name, role)
        `)
        .order('name');

      // Apply filters
      if (filterCategory !== 'all') {
        query = query.eq('category', filterCategory);
      }
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      if (searchTerm) {
        query = query.or(`
          name.ilike.%${searchTerm}%,
          tool_number.ilike.%${searchTerm}%,
          serial_number.ilike.%${searchTerm}%,
          manufacturer.ilike.%${searchTerm}%
        `);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTools(data || []);
    } catch (err) {
      console.error('Error fetching tools:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch tools');
    } finally {
      setLoading(false);
    }
  }, [filterCategory, filterStatus, searchTerm]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('tool_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, role')
        .in('role', ['technician', 'inspector', 'manager'])
        .eq('is_active', true)
        .order('full_name');

      if (error) throw error;
      setUsers(data || []);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  }, []);

  useEffect(() => {
    fetchTools();
    fetchCategories();
    fetchUsers();
  }, [fetchTools, fetchCategories, fetchUsers]);

  const borrowTool = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!borrowForm.user_id || !borrowForm.due_date) {
      setError('User and due date are required');
      return;
    }

    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const borrowData = {
        tool_id: selectedTool!.id,
        user_id: borrowForm.user_id,
        work_order_id: borrowForm.work_order_id || null,
        borrowed_at: new Date().toISOString(),
        due_date: borrowForm.due_date,
        notes: borrowForm.notes,
        borrowed_by: user.id
      };

      // Update tool status
      const { error: toolError } = await supabase
        .from('tools')
        .update({ 
          status: 'BORROWED',
          borrowed_by: borrowForm.user_id,
          borrowed_at: new Date().toISOString(),
          due_date: borrowForm.due_date
        })
        .eq('id', selectedTool!.id);

      if (toolError) throw toolError;

      // Create borrow record
      const { error: borrowError } = await supabase
        .from('tool_borrowals')
        .insert([borrowData]);

      if (borrowError) throw borrowError;

      // Reset form and refresh
      setBorrowForm({
        tool_id: '',
        user_id: '',
        work_order_id: '',
        due_date: '',
        notes: ''
      });
      setShowBorrowForm(false);
      setSelectedTool(null);
      fetchTools();
    } catch (err) {
      console.error('Error borrowing tool:', err);
      setError(err instanceof Error ? err.message : 'Failed to borrow tool');
    }
  };

  const returnTool = async (toolId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Update tool status
      const { error: toolError } = await supabase
        .from('tools')
        .update({ 
          status: 'AVAILABLE',
          borrowed_by: null,
          borrowed_at: null,
          due_date: null
        })
        .eq('id', toolId);

      if (toolError) throw toolError;

      // Update borrow record
      const { error: returnError } = await supabase
        .from('tool_borrowals')
        .update({ 
          returned_at: new Date().toISOString(),
          returned_by: user.id
        })
        .eq('tool_id', toolId)
        .is('returned_at', null);

      if (returnError) throw returnError;

      // Refresh tools
      fetchTools();
    } catch (err) {
      console.error('Error returning tool:', err);
      setError(err instanceof Error ? err.message : 'Failed to return tool');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-800';
      case 'BORROWED': return 'bg-blue-100 text-blue-800';
      case 'MAINTENANCE': return 'bg-yellow-100 text-yellow-800';
      case 'RETIRED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'EXCELLENT': return 'bg-green-100 text-green-800';
      case 'GOOD': return 'bg-blue-100 text-blue-800';
      case 'FAIR': return 'bg-yellow-100 text-yellow-800';
      case 'POOR': return 'bg-red-100 text-red-800';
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
              <h1 className="text-3xl font-bold text-gray-900">Tool Crib</h1>
              <p className="mt-2 text-gray-600">
                Manage and track all maintenance tools and equipment
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/operations/tools/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Tool
              </Link>
              <Link
                href="/operations/tools/calibration"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Calibration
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

        {/* Filters */}
        <div className="mb-6 flex space-x-4">
          <input
            type="text"
            placeholder="Search tools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 p-2 border border-gray-300 rounded-md"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="p-2 border border-gray-300 rounded-md"
          >
            <option value="all">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="BORROWED">Borrowed</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="RETIRED">Retired</option>
          </select>
          <button
            onClick={fetchTools}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <div key={tool.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Tool Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{tool.name}</h3>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(tool.status)}`}>
                    {tool.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{tool.tool_number}</p>
                <p className="text-sm text-gray-500">{tool.manufacturer} {tool.model}</p>
              </div>

              {/* Tool Details */}
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Condition:</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getConditionColor(tool.condition)}`}>
                    {tool.condition}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Location:</span>
                  <span className="text-gray-900">{tool.location}</span>
                </div>

                {tool.calibration_due_date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Calibration Due:</span>
                    <span className={`font-medium ${isOverdue(tool.calibration_due_date) ? 'text-red-600' : 'text-gray-900'}`}>
                      {formatDate(tool.calibration_due_date)}
                    </span>
                  </div>
                )}

                {tool.status === 'BORROWED' && tool.borrowed_by && (
                  <div className="bg-blue-50 p-3 rounded-md">
                    <div className="text-sm">
                      <div className="font-medium text-blue-900">Borrowed by {tool.borrowed_by.full_name}</div>
                      <div className="text-blue-700">Due: {formatDate(tool.due_date)}</div>
                      {tool.assigned_work_order && (
                        <div className="text-blue-700">WO: {tool.assigned_work_order.wo_number}</div>
                      )}
                      {isOverdue(tool.due_date) && (
                        <div className="text-red-600 font-medium">OVERDUE</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Tool Actions */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                <div className="flex space-x-2">
                  <Link
                    href={`/operations/tools/${tool.id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Details
                  </Link>
                  
                  {tool.status === 'AVAILABLE' && (
                    <button
                      onClick={() => {
                        setSelectedTool(tool);
                        setBorrowForm(prev => ({ ...prev, tool_id: tool.id }));
                        setShowBorrowForm(true);
                      }}
                      className="text-green-600 hover:text-green-800 text-sm font-medium"
                    >
                      Borrow
                    </button>
                  )}
                  
                  {tool.status === 'BORROWED' && (
                    <button
                      onClick={() => returnTool(tool.id)}
                      className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                    >
                      Return
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {tools.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tools found
            </h3>
            <p className="text-gray-500">
              {searchTerm || filterCategory !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'Add your first tool to get started.'
              }
            </p>
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Tools</div>
            <div className="text-2xl font-bold text-gray-900">{tools.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Available</div>
            <div className="text-2xl font-bold text-green-600">
              {tools.filter(t => t.status === 'AVAILABLE').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Borrowed</div>
            <div className="text-2xl font-bold text-blue-600">
              {tools.filter(t => t.status === 'BORROWED').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Overdue</div>
            <div className="text-2xl font-bold text-red-600">
              {tools.filter(t => t.status === 'BORROWED' && isOverdue(t.due_date)).length}
            </div>
          </div>
        </div>

        {/* Borrow Tool Modal */}
        {showBorrowForm && selectedTool && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Borrow Tool: {selectedTool.name}
                  </h3>
                  <button
                    onClick={() => {
                      setShowBorrowForm(false);
                      setSelectedTool(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <form onSubmit={borrowTool} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assign To *
                    </label>
                    <select
                      value={borrowForm.user_id}
                      onChange={(e) => setBorrowForm(prev => ({ ...prev, user_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select User</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.full_name} ({user.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Work Order (Optional)
                    </label>
                    <input
                      type="text"
                      value={borrowForm.work_order_id}
                      onChange={(e) => setBorrowForm(prev => ({ ...prev, work_order_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Work Order ID or leave blank"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      value={borrowForm.due_date}
                      onChange={(e) => setBorrowForm(prev => ({ ...prev, due_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={borrowForm.notes}
                      onChange={(e) => setBorrowForm(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Any special instructions or notes..."
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowBorrowForm(false);
                        setSelectedTool(null);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Borrow Tool
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
