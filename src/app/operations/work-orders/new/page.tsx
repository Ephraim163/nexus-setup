'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Aircraft {
  id: string;
  tail_number: string;
  aircraft_type: string;
}

interface User {
  id: string;
  full_name: string;
  role: string;
}

export default function NewWorkOrderPage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [loading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  
  const [formData, setFormData] = useState({
    wo_number: '',
    aircraft_id: '',
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    assigned_technician_id: '',
    estimated_hours: '',
    scheduled_start_date: '',
    scheduled_end_date: '',
    // Aviation-specific fields
    is_crs: false,
    is_rii: false,
    crs_number: '',
    rii_number: '',
    maintenance_type: 'scheduled' as 'scheduled' | 'unscheduled' | 'inspection' | 'repair' | 'modification',
    airworthiness_directive: '',
    service_bulletin: '',
    technical_instructions: '',
    special_tools_required: false,
    special_tools_description: '',
    quality_inspection_required: false,
    quality_inspector_id: '',
    regulatory_compliance: [] as string[]
  });

  const fetchAircraft = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('aircraft')
        .select('id, tail_number, aircraft_type')
        .eq('status', 'active')
        .order('tail_number');

      if (error) throw error;
      setAircraft(data || []);
    } catch (err) {
      console.error('Error fetching aircraft:', err);
      setError('Failed to fetch aircraft list');
    }
  }, []);

  const fetchTechnicians = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, role')
        .in('role', ['technician', 'manager', 'quality'])
        .eq('is_active', true)
        .order('full_name');

      if (error) throw error;
      setTechnicians(data || []);
    } catch (err) {
      console.error('Error fetching technicians:', err);
      setError('Failed to fetch technicians list');
    }
  }, []);

  useEffect(() => {
    fetchAircraft();
    fetchTechnicians();
    generateWONumber();
  }, [fetchAircraft, fetchTechnicians]);

  const generateWONumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const woNumber = `WO-${year}${month}${day}-${random}`;
    setFormData(prev => ({ ...prev, wo_number: woNumber }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'select-multiple') {
      const selectedOptions = Array.from((e.target as HTMLSelectElement).selectedOptions, option => option.value);
      setFormData(prev => ({ ...prev, [name]: selectedOptions }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Work order title is required');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const workOrderData = {
        ...formData,
        estimated_hours: formData.estimated_hours ? parseFloat(formData.estimated_hours) : null,
        scheduled_start_date: formData.scheduled_start_date || null,
        scheduled_end_date: formData.scheduled_end_date || null,
        created_by: user.id,
        status: 'open'
      };

      const { error } = await supabase
        .from('work_orders')
        .insert([workOrderData]);

      if (error) throw error;

      // Redirect to work orders list
      router.push('/operations/work-orders');
    } catch (err) {
      console.error('Error creating work order:', err);
      setError(err instanceof Error ? err.message : 'Failed to create work order');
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/operations/work-orders" label="← Back to Work Orders" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Work Order</h1>
          <p className="mt-2 text-gray-600">
            Create a new maintenance work order with aviation compliance requirements
          </p>
        </div>
        
        {/* Global text color override */}
        <style jsx>{`
          .form-container * {
            color: #111827 !important; /* text-gray-900 */
          }
          .form-container input,
          .form-container select,
          .form-container textarea,
          .form-container option {
            color: #111827 !important;
            background-color: white !important;
          }
          .form-container label {
            color: #111827 !important;
          }
        `}</style>

        <div className="bg-white rounded-lg shadow p-6 form-container">
          <form onSubmit={handleSubmit} className="space-y-8 text-gray-900">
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
                {/* Work Order Number */}
                <div>
                  <label htmlFor="wo_number" className="block text-sm font-medium text-gray-900 mb-2">
                    Work Order Number
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="wo_number"
                      name="wo_number"
                      value={formData.wo_number}
                      onChange={handleInputChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      required
                      readOnly
                    />
                    <button
                      type="button"
                      onClick={generateWONumber}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      Generate New
                    </button>
                  </div>
                </div>

                {/* Aircraft Selection */}
                <div>
                  <label htmlFor="aircraft_id" className="block text-sm font-medium text-gray-900 mb-2">
                    Aircraft *
                  </label>
                  <select
                    id="aircraft_id"
                    name="aircraft_id"
                    value={formData.aircraft_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  >
                    <option value="" className="text-gray-900">Select Aircraft</option>
                    {aircraft.map((ac) => (
                      <option key={ac.id} value={ac.id} className="text-gray-900">
                        {ac.tail_number} - {ac.aircraft_type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Title */}
                <div className="md:col-span-2">
                  <label htmlFor="title" className="block text-sm font-medium text-gray-900 mb-2">
                    Work Order Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Brief description of the work to be performed"
                    required
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-medium text-gray-900 mb-2">
                    Detailed Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Detailed description of the maintenance work, requirements, and any special considerations"
                  />
                </div>
              </div>
            </div>

            {/* Aviation Compliance */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Aviation Compliance</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Maintenance Type */}
                <div>
                  <label htmlFor="maintenance_type" className="block text-sm font-medium text-gray-700 mb-2">
                    Maintenance Type *
                  </label>
                  <select
                    id="maintenance_type"
                    name="maintenance_type"
                    value={formData.maintenance_type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    required
                  >
                    <option value="scheduled" className="text-gray-900">Scheduled Maintenance</option>
                    <option value="unscheduled" className="text-gray-900">Unscheduled Maintenance</option>
                    <option value="inspection" className="text-gray-900">Inspection</option>
                    <option value="repair" className="text-gray-900">Repair</option>
                    <option value="modification" className="text-gray-900">Modification</option>
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  >
                    <option value="low" className="text-gray-900">Low</option>
                    <option value="medium" className="text-gray-900">Medium</option>
                    <option value="high" className="text-gray-900">High</option>
                    <option value="critical" className="text-gray-900">Critical</option>
                  </select>
                </div>

                {/* CRS/RII Options */}
                <div className="md:col-span-2">
                  <div className="flex space-x-6">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="is_crs"
                        checked={formData.is_crs}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm font-medium text-gray-700">
                        Critical Repair Scheme (CRS)
                      </span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="is_rii"
                        checked={formData.is_rii}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm font-medium text-gray-700">
                        Required Inspection Item (RII)
                      </span>
                    </label>
                  </div>
                </div>

                {/* CRS Number */}
                {formData.is_crs && (
                  <div>
                    <label htmlFor="crs_number" className="block text-sm font-medium text-gray-700 mb-2">
                      CRS Number
                    </label>
                    <input
                      type="text"
                      id="crs_number"
                      name="crs_number"
                      value={formData.crs_number}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder="CRS-YYYY-XXX"
                    />
                  </div>
                )}

                {/* RII Number */}
                {formData.is_rii && (
                  <div>
                    <label htmlFor="rii_number" className="block text-sm font-medium text-gray-700 mb-2">
                      RII Number
                    </label>
                    <input
                      type="text"
                      id="rii_number"
                      name="rii_number"
                      value={formData.rii_number}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder="RII-YYYY-XXX"
                    />
                  </div>
                )}

                {/* Airworthiness Directive */}
                <div>
                  <label htmlFor="airworthiness_directive" className="block text-sm font-medium text-gray-700 mb-2">
                    Airworthiness Directive
                  </label>
                  <input
                    type="text"
                    id="airworthiness_directive"
                    name="airworthiness_directive"
                    value={formData.airworthiness_directive}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="AD-YYYY-XX-XX"
                  />
                </div>

                {/* Service Bulletin */}
                <div>
                  <label htmlFor="service_bulletin" className="block text-sm font-medium text-gray-700 mb-2">
                    Service Bulletin
                  </label>
                  <input
                    type="text"
                    id="service_bulletin"
                    name="service_bulletin"
                    value={formData.service_bulletin}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="SB-XXX-XX"
                  />
                </div>

                {/* Technical Instructions */}
                <div className="md:col-span-2">
                  <label htmlFor="technical_instructions" className="block text-sm font-medium text-gray-700 mb-2">
                    Technical Instructions Reference
                  </label>
                  <input
                    type="text"
                    id="technical_instructions"
                    name="technical_instructions"
                    value={formData.technical_instructions}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="Reference to maintenance manual, IPC, etc."
                  />
                </div>
              </div>
            </div>

            {/* Assignment & Scheduling */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment & Scheduling</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Assigned Technician */}
                <div>
                  <label htmlFor="assigned_technician_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Assign To
                  </label>
                  <select
                    id="assigned_technician_id"
                    name="assigned_technician_id"
                    value={formData.assigned_technician_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  >
                    <option value="" className="text-gray-900">Unassigned</option>
                    {technicians.filter(t => ['technician', 'manager'].includes(t.role)).map((tech) => (
                      <option key={tech.id} value={tech.id} className="text-gray-900">
                        {tech.full_name} ({tech.role})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quality Inspector */}
                <div>
                  <label htmlFor="quality_inspector_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Quality Inspector
                  </label>
                  <select
                    id="quality_inspector_id"
                    name="quality_inspector_id"
                    value={formData.quality_inspector_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  >
                    <option value="" className="text-gray-900">Select Inspector</option>
                    {technicians.filter(t => t.role === 'quality').map((inspector) => (
                      <option key={inspector.id} value={inspector.id} className="text-gray-900">
                        {inspector.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Estimated Hours */}
                <div>
                  <label htmlFor="estimated_hours" className="block text-sm font-medium text-gray-700 mb-2">
                    Estimated Hours
                  </label>
                  <input
                    type="number"
                    id="estimated_hours"
                    name="estimated_hours"
                    value={formData.estimated_hours}
                    onChange={handleInputChange}
                    step="0.5"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    placeholder="0.0"
                  />
                </div>

                {/* Quality Inspection Required */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="quality_inspection_required"
                    name="quality_inspection_required"
                    checked={formData.quality_inspection_required}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="quality_inspection_required" className="ml-2 text-sm font-medium text-gray-700">
                    Quality Inspection Required
                  </label>
                </div>

                {/* Scheduled Start */}
                <div>
                  <label htmlFor="scheduled_start_date" className="block text-sm font-medium text-gray-700 mb-2">
                    Scheduled Start
                  </label>
                  <input
                    type="datetime-local"
                    id="scheduled_start_date"
                    name="scheduled_start_date"
                    value={formData.scheduled_start_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  />
                </div>

                {/* Scheduled End */}
                <div>
                  <label htmlFor="scheduled_end_date" className="block text-sm font-medium text-gray-700 mb-2">
                    Scheduled End
                  </label>
                  <input
                    type="datetime-local"
                    id="scheduled_end_date"
                    name="scheduled_end_date"
                    value={formData.scheduled_end_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Special Requirements */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Special Requirements</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Special Tools Required */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="special_tools_required"
                    name="special_tools_required"
                    checked={formData.special_tools_required}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="special_tools_required" className="ml-2 text-sm font-medium text-gray-700">
                    Special Tools Required
                  </label>
                </div>

                {/* Special Tools Description */}
                {formData.special_tools_required && (
                  <div className="md:col-span-2">
                    <label htmlFor="special_tools_description" className="block text-sm font-medium text-gray-700 mb-2">
                      Special Tools Description
                    </label>
                    <textarea
                      id="special_tools_description"
                      name="special_tools_description"
                      value={formData.special_tools_description}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                      placeholder="Describe any special tools, equipment, or facilities required"
                    />
                  </div>
                )}

                {/* Regulatory Compliance */}
                <div className="md:col-span-2">
                  <label htmlFor="regulatory_compliance" className="block text-sm font-medium text-gray-700 mb-2">
                    Regulatory Compliance Requirements
                  </label>
                  <select
                    id="regulatory_compliance"
                    name="regulatory_compliance"
                    multiple
                    value={formData.regulatory_compliance}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                    size={4}
                  >
                    <option value="faa_part_43" className="text-gray-900">FAA Part 43 - Maintenance</option>
                    <option value="faa_part_91" className="text-gray-900">FAA Part 91 - General Operating</option>
                    <option value="faa_part_135" className="text-gray-900">FAA Part 135 - Commuter Operations</option>
                    <option value="easa_part_m" className="text-gray-900">EASA Part M - Maintenance</option>
                    <option value="easa_part_145" className="text-gray-900">EASA Part 145 - Maintenance Organizations</option>
                    <option value="icao_annex_8" className="text-gray-900">ICAO Annex 8 - Airworthiness</option>
                    <option value="manufacturer_manual" className="text-gray-900">Manufacturer Maintenance Manual</option>
                    <option value="aircraft_manual" className="text-gray-900">Aircraft Maintenance Manual</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Hold Ctrl/Cmd to select multiple options
            </p>
          </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => router.push('/operations/work-orders')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Creating...' : 'Create Work Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
