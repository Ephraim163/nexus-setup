// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Aircraft {
  id: string;
  registration: string;
  type: string;
  model: string;
}

interface WorkOrder {
  id: string;
  wo_number: string;
  title: string;
  aircraft_id: string;
}

interface User {
  id: string;
  full_name: string;
  role: string;
}

export default function NewInspectionPage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [loading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [inspectors, setInspectors] = useState<User[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'ROUTINE' as 'RII' | 'ROUTINE' | 'FINAL' | 'SPECIAL',
    priority: 'NORMAL' as 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL',
    aircraft_id: '',
    work_order_id: '',
    assigned_inspector: '',
    due_date: '',
    checklist_id: '',
    regulatory_references: '',
    special_instructions: ''
  });

  const fetchAircraft = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('aircraft')
        .select('id, registration, type, model')
        .eq('is_active', true)
        .order('registration');

      if (error) throw error;
      setAircraft(data || []);
    } catch (err) {
      console.error('Error fetching aircraft:', err);
    }
  }, []);

  const fetchWorkOrders = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('work_orders')
        .select('id, wo_number, title, aircraft_id')
        .in('status', ['OPEN', 'IN_PROGRESS'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWorkOrders(data || []);
    } catch (err) {
      console.error('Error fetching work orders:', err);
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
    fetchAircraft();
    fetchWorkOrders();
    fetchInspectors();
    generateInspectionNumber();
  }, [fetchAircraft, fetchWorkOrders, fetchInspectors]);

  const generateInspectionNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    // Note: This will be set in the database, not in the form
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Auto-populate aircraft_id when work order is selected
    if (name === 'work_order_id' && value) {
      const selectedWO = workOrders.find(wo => wo.id === value);
      if (selectedWO) {
        setFormData(prev => ({ ...prev, aircraft_id: selectedWO.aircraft_id }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Inspection title is required');
      return;
    }

    if (formData.type === 'RII' && !formData.assigned_inspector) {
      setError('RII inspections must have an assigned inspector');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const inspectionData = {
        ...formData,
        requested_by: user.id,
        requested_at: new Date().toISOString(),
        status: 'PENDING',
        org_id: user.id // This should come from user context
      };

      const { error } = await supabase
        .from('inspections')
        .insert([inspectionData]);

      if (error) throw error;

      // Redirect to quality page
      router.push('/operations/quality');
    } catch (err) {
      console.error('Error creating inspection:', err);
      setError(err instanceof Error ? err.message : 'Failed to create inspection');
    } finally {
      setSubmitting(false);
    }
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/operations/quality" label="← Back to Quality" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Inspection</h1>
          <p className="mt-2 text-gray-600">
            Create a new inspection with proper categorization and compliance tracking
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Basic Information */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Title */}
                <div className="md:col-span-2">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Inspection Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Landing Gear Inspection, Engine Run-up Check"
                    required
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Detailed description of what needs to be inspected..."
                  />
                </div>

                {/* Type */}
                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                    Inspection Type *
                  </label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="ROUTINE">Routine Inspection</option>
                    <option value="RII">RII (Required Inspection Item)</option>
                    <option value="FINAL">Final Inspection</option>
                    <option value="SPECIAL">Special Inspection</option>
                  </select>
                  {formData.type === 'RII' && (
                    <p className="text-xs text-red-600 mt-1">
                      RII inspections require immediate attention and must be assigned to a qualified inspector
                    </p>
                  )}
                </div>

                {/* Priority */}
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                    Priority *
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="LOW">Low</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Aircraft & Work Order */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Aircraft & Work Order</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Aircraft */}
                <div>
                  <label htmlFor="aircraft_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Aircraft
                  </label>
                  <select
                    id="aircraft_id"
                    name="aircraft_id"
                    value={formData.aircraft_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Aircraft</option>
                    {aircraft.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {ac.registration} - {ac.type} {ac.model}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Work Order */}
                <div>
                  <label htmlFor="work_order_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Related Work Order
                  </label>
                  <select
                    id="work_order_id"
                    name="work_order_id"
                    value={formData.work_order_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Work Order</option>
                    {workOrders.map((wo) => (
                      <option key={wo.id} value={wo.id}>
                        {wo.wo_number} - {wo.title}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Selecting a work order will auto-populate the aircraft
                  </p>
                </div>
              </div>
            </div>

            {/* Assignment & Scheduling */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment & Scheduling</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Assigned Inspector */}
                <div>
                  <label htmlFor="assigned_inspector" className="block text-sm font-medium text-gray-700 mb-2">
                    Assigned Inspector
                  </label>
                  <select
                    id="assigned_inspector"
                    name="assigned_inspector"
                    value={formData.assigned_inspector}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Inspector</option>
                    {inspectors.map((inspector) => (
                      <option key={inspector.id} value={inspector.id}>
                        {inspector.full_name} ({inspector.role})
                      </option>
                    ))}
                  </select>
                  {formData.type === 'RII' && (
                    <p className="text-xs text-red-600 mt-1">
                      RII inspections require immediate assignment
                    </p>
                  )}
                </div>

                {/* Due Date */}
                <div>
                  <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    id="due_date"
                    name="due_date"
                    value={formData.due_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave blank for immediate attention
                  </p>
                </div>
              </div>
            </div>

            {/* Compliance & Instructions */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Compliance & Instructions</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Regulatory References */}
                <div>
                  <label htmlFor="regulatory_references" className="block text-sm font-medium text-gray-700 mb-2">
                    Regulatory References
                  </label>
                  <input
                    type="text"
                    id="regulatory_references"
                    name="regulatory_references"
                    value={formData.regulatory_references}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., FAR 43.15, AC 43-9C"
                  />
                </div>

                {/* Checklist */}
                <div>
                  <label htmlFor="checklist_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Inspection Checklist
                  </label>
                  <select
                    id="checklist_id"
                    name="checklist_id"
                    value={formData.checklist_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Checklist</option>
                    {/* This would be populated from inspection_checklists table */}
                    <option value="landing_gear">Landing Gear Inspection</option>
                    <option value="engine">Engine Inspection</option>
                    <option value="avionics">Avionics Check</option>
                  </select>
                </div>

                {/* Special Instructions */}
                <div className="md:col-span-2">
                  <label htmlFor="special_instructions" className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions
                  </label>
                  <textarea
                    id="special_instructions"
                    name="special_instructions"
                    value={formData.special_instructions}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Any special instructions, safety considerations, or additional requirements..."
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => router.push('/operations/quality')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Creating...' : 'Create Inspection'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
