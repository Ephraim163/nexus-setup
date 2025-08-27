// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Part {
  id: string;
  part_number: string;
  name: string;
  description: string;
  category: string;
  manufacturer: string;
  model: string;
  serial_number?: string;
  location: string;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'ON_ORDER' | 'DISCONTINUED';
  quantity_available: number;
  quantity_minimum: number;
  quantity_on_order: number;
  unit_cost: number;
  total_value: number;
  supplier?: {
    id: string;
    name: string;
    contact_person: string;
    phone: string;
    email: string;
  };
  last_restocked?: string;
  next_restock_date?: string;
  shelf_life_months?: number;
  expiration_date?: string;
  notes?: string;
}

interface PartCategory {
  id: string;
  name: string;
  description: string;
}

interface Supplier {
  id: string;
  name: string;
  contact_person: string;
  phone: string;
  email: string;
}

export default function PartsPage() {
  const supabase = createSupabaseClient();
  
  const [parts, setParts] = useState<Part[]>([]);
  const [categories, setCategories] = useState<PartCategory[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [requestForm, setRequestForm] = useState({
    part_id: '',
    work_order_id: '',
    quantity_requested: 1,
    priority: 'NORMAL' as 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT',
    notes: ''
  });

  useEffect(() => {
    fetchParts();
    fetchCategories();
    fetchSuppliers();
  }, []);

  const fetchParts = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('parts')
        .select(`
          *,
          supplier:suppliers!supplier_id(id, name, contact_person, phone, email)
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
          part_number.ilike.%${searchTerm}%,
          manufacturer.ilike.%${searchTerm}%,
          description.ilike.%${searchTerm}%
        `);
      }

      const { data, error } = await query;

      if (error) throw error;
      setParts(data || []);
    } catch (err) {
      console.error('Error fetching parts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch parts');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('part_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name');

      if (error) throw error;
      setSuppliers(data || []);
    } catch (err) {
      console.error('Error fetching suppliers:', err);
    }
  };

  const requestPart = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!requestForm.work_order_id || !requestForm.quantity_requested) {
      setError('Work order and quantity are required');
      return;
    }

    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const requestData = {
        part_id: selectedPart!.id,
        work_order_id: requestForm.work_order_id,
        quantity_requested: requestForm.quantity_requested,
        priority: requestForm.priority,
        notes: requestForm.notes,
        requested_by: user.id,
        requested_at: new Date().toISOString(),
        status: 'PENDING'
      };

      // Create part request
      const { error } = await supabase
        .from('part_requests')
        .insert([requestData]);

      if (error) throw error;

      // Reset form and refresh
      setRequestForm({
        part_id: '',
        work_order_id: '',
        quantity_requested: 1,
        priority: 'NORMAL',
        notes: ''
      });
      setShowRequestForm(false);
      setSelectedPart(null);
      fetchParts();
    } catch (err) {
      console.error('Error requesting part:', err);
      setError(err instanceof Error ? err.message : 'Failed to request part');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'IN_STOCK': return 'bg-green-100 text-green-800';
      case 'LOW_STOCK': return 'bg-yellow-100 text-yellow-800';
      case 'OUT_OF_STOCK': return 'bg-red-100 text-red-800';
      case 'ON_ORDER': return 'bg-blue-100 text-blue-800';
      case 'DISCONTINUED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-100 text-red-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'NORMAL': return 'bg-blue-100 text-blue-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const isExpiringSoon = (expirationDate: string | undefined) => {
    if (!expirationDate) return false;
    const expDate = new Date(expirationDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  };

  const isExpired = (expirationDate: string | undefined) => {
    if (!expirationDate) return false;
    return new Date(expirationDate) < new Date();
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
              <h1 className="text-3xl font-bold text-gray-900">Parts Management</h1>
              <p className="mt-2 text-gray-600">
                Manage aircraft parts inventory, requests, and supplier relationships
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                href="/operations/parts/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Part
              </Link>
              <Link
                href="/operations/parts/requests"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                View Requests
              </Link>
              <Link
                href="/operations/parts/suppliers"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Suppliers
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
            placeholder="Search parts..."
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
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="ON_ORDER">On Order</option>
            <option value="DISCONTINUED">Discontinued</option>
          </select>
          <button
            onClick={fetchParts}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>

        {/* Parts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parts.map((part) => (
            <div key={part.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Part Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{part.name}</h3>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(part.status)}`}>
                    {part.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{part.part_number}</p>
                <p className="text-sm text-gray-500">{part.manufacturer} {part.model}</p>
              </div>

              {/* Part Details */}
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Available:</span>
                  <span className={`font-medium ${
                    part.quantity_available <= part.quantity_minimum ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {part.quantity_available} units
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">On Order:</span>
                  <span className="text-gray-900">{part.quantity_on_order} units</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Unit Cost:</span>
                  <span className="text-gray-900">{formatCurrency(part.unit_cost)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Value:</span>
                  <span className="font-medium text-blue-600">{formatCurrency(part.total_value)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Location:</span>
                  <span className="text-gray-900">{part.location}</span>
                </div>

                {part.expiration_date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Expires:</span>
                    <span className={`font-medium ${
                      isExpired(part.expiration_date) ? 'text-red-600' : 
                      isExpiringSoon(part.expiration_date) ? 'text-yellow-600' : 'text-gray-900'
                    }`}>
                      {formatDate(part.expiration_date)}
                      {isExpired(part.expiration_date) && ' (EXPIRED)'}
                      {isExpiringSoon(part.expiration_date) && ' (SOON)'}
                    </span>
                  </div>
                )}

                {part.supplier && (
                  <div className="bg-blue-50 p-3 rounded-md">
                    <div className="text-sm">
                      <div className="font-medium text-blue-900">Supplier: {part.supplier.name}</div>
                      <div className="text-blue-700">{part.supplier.contact_person}</div>
                      <div className="text-blue-700">{part.supplier.phone}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Part Actions */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                <div className="flex space-x-2">
                  <Link
                    href={`/operations/parts/${part.id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Details
                  </Link>
                  
                  {part.status === 'IN_STOCK' && part.quantity_available > 0 && (
                    <button
                      onClick={() => {
                        setSelectedPart(part);
                        setRequestForm(prev => ({ ...prev, part_id: part.id }));
                        setShowRequestForm(true);
                      }}
                      className="text-green-600 hover:text-green-800 text-sm font-medium"
                    >
                      Request
                    </button>
                  )}
                  
                  {part.status === 'LOW_STOCK' && (
                    <Link
                      href={`/operations/parts/${part.id}/reorder`}
                      className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                    >
                      Reorder
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {parts.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No parts found
            </h3>
            <p className="text-gray-500">
              {searchTerm || filterCategory !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'Add your first part to get started.'
              }
            </p>
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Parts</div>
            <div className="text-2xl font-bold text-gray-900">{parts.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">In Stock</div>
            <div className="text-2xl font-bold text-green-600">
              {parts.filter(p => p.status === 'IN_STOCK').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Low Stock</div>
            <div className="text-2xl font-bold text-yellow-600">
              {parts.filter(p => p.status === 'LOW_STOCK').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Out of Stock</div>
            <div className="text-2xl font-bold text-red-600">
              {parts.filter(p => p.status === 'OUT_OF_STOCK').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Value</div>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(parts.reduce((sum, part) => sum + part.total_value, 0))}
            </div>
          </div>
        </div>

        {/* Part Request Modal */}
        {showRequestForm && selectedPart && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Request Part: {selectedPart.name}
                  </h3>
                  <button
                    onClick={() => {
                      setShowRequestForm(false);
                      setSelectedPart(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <form onSubmit={requestPart} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Work Order ID *
                    </label>
                    <input
                      type="text"
                      value={requestForm.work_order_id}
                      onChange={(e) => setRequestForm(prev => ({ ...prev, work_order_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter work order ID"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity Requested *
                    </label>
                    <input
                      type="number"
                      value={requestForm.quantity_requested}
                      onChange={(e) => setRequestForm(prev => ({ ...prev, quantity_requested: parseInt(e.target.value) }))}
                      min="1"
                      max={selectedPart.quantity_available}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Available: {selectedPart.quantity_available} units
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <select
                      value={requestForm.priority}
                      onChange={(e) => setRequestForm(prev => ({ ...prev, priority: e.target.value as 'LOW' | 'NORMAL' | 'HIGH' }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="LOW">Low</option>
                      <option value="NORMAL">Normal</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={requestForm.notes}
                      onChange={(e) => setRequestForm(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Any special instructions or notes..."
                    />
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowRequestForm(false);
                        setSelectedPart(null);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Submit Request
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
