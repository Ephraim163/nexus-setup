// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ToolCategory {
  id: string;
  name: string;
  description: string;
}

export default function NewToolPage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [loading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<ToolCategory[]>([]);
  
  const [formData, setFormData] = useState({
    tool_number: '',
    name: '',
    description: '',
    category: '',
    location: '',
    condition: 'EXCELLENT' as 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR',
    manufacturer: '',
    model: '',
    serial_number: '',
    purchase_date: '',
    cost: '',
    calibration_required: false,
    calibration_interval_months: '',
    last_calibration: '',
    next_calibration: '',
    notes: ''
  });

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
      setError('Failed to fetch tool categories');
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    generateToolNumber();
  }, [fetchCategories]);

  const generateToolNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const toolNumber = `T-${year}${month}-${random}`;
    setFormData(prev => ({ ...prev, tool_number: toolNumber }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Auto-calculate next calibration date
    if (name === 'last_calibration' && formData.calibration_interval_months) {
      const lastCal = new Date(value);
      const nextCal = new Date(lastCal);
      nextCal.setMonth(nextCal.getMonth() + parseInt(formData.calibration_interval_months));
      setFormData(prev => ({ ...prev, next_calibration: nextCal.toISOString().split('T')[0] }));
    }

    if (name === 'calibration_interval_months' && formData.last_calibration) {
      const lastCal = new Date(formData.last_calibration);
      const nextCal = new Date(lastCal);
      nextCal.setMonth(nextCal.getMonth() + parseInt(value));
      setFormData(prev => ({ ...prev, next_calibration: nextCal.toISOString().split('T')[0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Tool name is required');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const toolData = {
        ...formData,
        cost: formData.cost ? parseFloat(formData.cost) : null,
        calibration_interval_months: formData.calibration_interval_months ? parseInt(formData.calibration_interval_months) : null,
        status: 'AVAILABLE',
        created_by: user.id,
        org_id: user.id // This should come from user context
      };

      const { error } = await supabase
        .from('tools')
        .insert([toolData]);

      if (error) throw error;

      // Redirect to tools list
      router.push('/operations/tools');
    } catch (err) {
      console.error('Error creating tool:', err);
      setError(err instanceof Error ? err.message : 'Failed to create tool');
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
        <BackNavigation href="/operations/tools" label="← Back to Tool Crib" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Tool</h1>
          <p className="mt-2 text-gray-600">
            Add a new tool to the inventory with complete specifications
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
                {/* Tool Number */}
                <div>
                  <label htmlFor="tool_number" className="block text-sm font-medium text-gray-700 mb-2">
                    Tool Number
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="tool_number"
                      name="tool_number"
                      value={formData.tool_number}
                      onChange={handleInputChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      readOnly
                    />
                    <button
                      type="button"
                      onClick={generateToolNumber}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                    >
                      Generate New
                    </button>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Tool Name */}
                <div className="md:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Tool Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={'e.g., Digital Torque Wrench 3/8" Drive'}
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
                    placeholder="Detailed description of the tool, specifications, and intended use..."
                  />
                </div>
              </div>
            </div>

            {/* Manufacturer & Model */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Manufacturer & Model</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Manufacturer */}
                <div>
                  <label htmlFor="manufacturer" className="block text-sm font-medium text-gray-700 mb-2">
                    Manufacturer *
                  </label>
                  <input
                    type="text"
                    id="manufacturer"
                    name="manufacturer"
                    value={formData.manufacturer}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Snap-on, Fluke, Mitutoyo"
                    required
                  />
                </div>

                {/* Model */}
                <div>
                  <label htmlFor="model" className="block text-sm font-medium text-gray-700 mb-2">
                    Model *
                  </label>
                  <input
                    type="text"
                    id="model"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., QD3R100, 87V, 500-196-30"
                    required
                  />
                </div>

                {/* Serial Number */}
                <div>
                  <label htmlFor="serial_number" className="block text-sm font-medium text-gray-700 mb-2">
                    Serial Number *
                  </label>
                  <input
                    type="text"
                    id="serial_number"
                    name="serial_number"
                    value={formData.serial_number}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Unique serial number"
                    required
                  />
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                    Storage Location *
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Tool Crib A, Cabinet 3, Drawer 2"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Condition & Purchase */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Condition & Purchase</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Condition */}
                <div>
                  <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-2">
                    Current Condition *
                  </label>
                  <select
                    id="condition"
                    name="condition"
                    value={formData.condition}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="EXCELLENT">Excellent - Like new</option>
                    <option value="GOOD">Good - Minor wear</option>
                    <option value="FAIR">Fair - Some wear, functional</option>
                    <option value="POOR">Poor - Significant wear, needs attention</option>
                  </select>
                </div>

                {/* Purchase Date */}
                <div>
                  <label htmlFor="purchase_date" className="block text-sm font-medium text-gray-700 mb-2">
                    Purchase Date
                  </label>
                  <input
                    type="date"
                    id="purchase_date"
                    name="purchase_date"
                    value={formData.purchase_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Cost */}
                <div>
                  <label htmlFor="cost" className="block text-sm font-medium text-gray-700 mb-2">
                    Purchase Cost
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="cost"
                      name="cost"
                      value={formData.cost}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Calibration */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Calibration & Maintenance</h2>
              
              <div className="space-y-4">
                {/* Calibration Required */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="calibration_required"
                    name="calibration_required"
                    checked={formData.calibration_required}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="calibration_required" className="ml-2 text-sm font-medium text-gray-700">
                    This tool requires periodic calibration
                  </label>
                </div>

                {formData.calibration_required && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Calibration Interval */}
                    <div>
                      <label htmlFor="calibration_interval_months" className="block text-sm font-medium text-gray-700 mb-2">
                        Calibration Interval (months)
                      </label>
                      <input
                        type="number"
                        id="calibration_interval_months"
                        name="calibration_interval_months"
                        value={formData.calibration_interval_months}
                        onChange={handleInputChange}
                        min="1"
                        max="120"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="12"
                      />
                    </div>

                    {/* Last Calibration */}
                    <div>
                      <label htmlFor="last_calibration" className="block text-sm font-medium text-gray-700 mb-2">
                        Last Calibration Date
                      </label>
                      <input
                        type="date"
                        id="last_calibration"
                        name="last_calibration"
                        value={formData.last_calibration}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Next Calibration */}
                    <div>
                      <label htmlFor="next_calibration" className="block text-sm font-medium text-gray-700 mb-2">
                        Next Calibration Due
                      </label>
                      <input
                        type="date"
                        id="next_calibration"
                        name="next_calibration"
                        value={formData.next_calibration}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any special instructions, maintenance notes, or additional information..."
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6">
              <button
                type="button"
                onClick={() => router.push('/operations/tools')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Creating...' : 'Create Tool'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
