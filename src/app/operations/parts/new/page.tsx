// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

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

export default function NewPartPage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [loading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<PartCategory[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  
  const [formData, setFormData] = useState({
    name: '',
    part_number: '',
    description: '',
    category: '',
    manufacturer: '',
    model: '',
    serial_number: '',
    location: '',
    quantity_available: 0,
    quantity_minimum: 0,
    quantity_on_order: 0,
    unit_cost: '',
    supplier_id: '',
    shelf_life_months: '',
    expiration_date: '',
    notes: ''
  });

  const fetchCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('part_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to fetch part categories');
    }
  }, []);

  const fetchSuppliers = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name');

      if (error) throw error;
      setSuppliers(data || []);
    } catch (err) {
      console.error('Error fetching suppliers:', err);
      setError('Failed to fetch suppliers');
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchSuppliers();
    generatePartNumber();
  }, [fetchCategories, fetchSuppliers]);

  const generatePartNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const partNumber = `P-${year}${month}-${random}`;
    setFormData(prev => ({ ...prev, part_number: partNumber }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Auto-calculate expiration date if shelf life is set
    if (name === 'shelf_life_months' && value) {
      const months = parseInt(value);
      if (months > 0) {
        const expDate = new Date();
        expDate.setMonth(expDate.getMonth() + months);
        setFormData(prev => ({ 
          ...prev, 
          expiration_date: expDate.toISOString().split('T')[0] 
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Part name is required');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const partData = {
        ...formData,
        unit_cost: formData.unit_cost ? parseFloat(formData.unit_cost) : 0,
        quantity_minimum: parseInt(formData.quantity_minimum.toString()),
        quantity_available: parseInt(formData.quantity_available.toString()),
        quantity_on_order: parseInt(formData.quantity_on_order.toString()),
        shelf_life_months: formData.shelf_life_months ? parseInt(formData.shelf_life_months) : null,
        total_value: (formData.unit_cost ? parseFloat(formData.unit_cost) : 0) * parseInt(formData.quantity_available.toString()),
        status: formData.quantity_available > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
        created_by: user.id,
        org_id: user.id // This should come from user context
      };

      const { error } = await supabase
        .from('parts')
        .insert([partData]);

      if (error) throw error;

      // Redirect to parts list
      router.push('/operations/parts');
    } catch (err) {
      console.error('Error creating part:', err);
      setError(err instanceof Error ? err.message : 'Failed to create part');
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
        <BackNavigation href="/operations/parts" label="← Back to Parts" />
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Part</h1>
          <p className="mt-2 text-gray-600">
            Add a new part to the inventory with complete specifications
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
                {/* Part Number */}
                <div>
                  <label htmlFor="part_number" className="block text-sm font-medium text-gray-700 mb-2">
                    Part Number
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      id="part_number"
                      name="part_number"
                      value={formData.part_number}
                      onChange={handleInputChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                      readOnly
                    />
                    <button
                      type="button"
                      onClick={generatePartNumber}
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

                {/* Part Name */}
                <div className="md:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Part Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Landing Gear Hydraulic Seal, Engine Oil Filter"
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
                    placeholder="Detailed description of the part, specifications, and intended use..."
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
                    placeholder="e.g., Boeing, Airbus, GE Aviation"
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
                    placeholder="e.g., 737, A320, CFM56"
                    required
                  />
                </div>

                {/* Serial Number */}
                <div>
                  <label htmlFor="serial_number" className="block text-sm font-medium text-gray-700 mb-2">
                    Serial Number
                  </label>
                  <input
                    type="text"
                    id="serial_number"
                    name="serial_number"
                    value={formData.serial_number}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Unique serial number (if applicable)"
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
                    placeholder="e.g., Warehouse A, Shelf 12, Bin 3"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Inventory & Cost */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Inventory & Cost</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Quantity Available */}
                <div>
                  <label htmlFor="quantity_available" className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity Available *
                  </label>
                  <input
                    type="number"
                    id="quantity_available"
                    name="quantity_available"
                    value={formData.quantity_available}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Minimum Quantity */}
                <div>
                  <label htmlFor="quantity_minimum" className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Quantity *
                  </label>
                  <input
                    type="number"
                    id="quantity_minimum"
                    name="quantity_minimum"
                    value={formData.quantity_minimum}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Quantity On Order */}
                <div>
                  <label htmlFor="quantity_on_order" className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity On Order
                  </label>
                  <input
                    type="number"
                    id="quantity_on_order"
                    name="quantity_on_order"
                    value={formData.quantity_on_order}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Unit Cost */}
                <div>
                  <label htmlFor="unit_cost" className="block text-sm font-medium text-gray-700 mb-2">
                    Unit Cost *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="unit_cost"
                      name="unit_cost"
                      value={formData.unit_cost}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                {/* Supplier */}
                <div>
                  <label htmlFor="supplier_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Supplier
                  </label>
                  <select
                    id="supplier_id"
                    name="supplier_id"
                    value={formData.supplier_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name} - {supplier.contact_person}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Shelf Life & Expiration */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Shelf Life & Expiration</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Shelf Life */}
                <div>
                  <label htmlFor="shelf_life_months" className="block text-sm font-medium text-gray-700 mb-2">
                    Shelf Life (months)
                  </label>
                  <input
                    type="number"
                    id="shelf_life_months"
                    name="shelf_life_months"
                    value={formData.shelf_life_months}
                    onChange={handleInputChange}
                    min="1"
                    max="120"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 24 months"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Leave blank if no expiration
                  </p>
                </div>

                {/* Expiration Date */}
                <div>
                  <label htmlFor="expiration_date" className="block text-sm font-medium text-gray-700 mb-2">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    id="expiration_date"
                    name="expiration_date"
                    value={formData.expiration_date}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Auto-calculated from shelf life or set manually
                  </p>
                </div>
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
                onClick={() => router.push('/operations/parts')}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Creating...' : 'Create Part'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
