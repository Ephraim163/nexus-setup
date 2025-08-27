// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Document {
  id: string;
  document_number: string;
  title: string;
  description: string;
  file_name: string;
  file_size: number;
  file_type: string;
  category: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'EXPIRED' | 'DRAFT';
  version: string;
  uploaded_by: {
    id: string;
    full_name: string;
    role: string;
  };
  uploaded_at: string;
  expires_at?: string;
  tags: string[];
  related_work_order?: {
    id: string;
    wo_number: string;
    title: string;
  };
  related_inspection?: {
    id: string;
    inspection_number: string;
    title: string;
  };
  related_aircraft?: {
    id: string;
    registration: string;
    type: string;
  };
}

interface DocumentCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface WorkOrder {
  id: string;
  wo_number: string;
  title: string;
  aircraft_id: string;
}

interface Inspection {
  id: string;
  inspection_number: string;
  title: string;
}

export default function DocumentsPage() {
  const supabase = createSupabaseClient();
  
  const [documents, setDocuments] = useState<Document[]>([]);
  const [categories, setCategories] = useState<DocumentCategory[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUploadForm, setShowUploadForm] = useState(false);
  
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: '',
    tags: '',
    related_work_order: '',
    related_inspection: '',
    related_aircraft: '',
    expires_at: '',
    file: null as File | null
  });

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('documents')
        .select(`
          *,
          uploaded_by:users!uploaded_by(id, full_name, role),
          related_work_order:work_orders!related_work_order(id, wo_number, title),
          related_inspection:inspections!related_inspection(id, inspection_number, title),
          related_aircraft:aircraft!related_aircraft(id, registration, type)
        `)
        .order('uploaded_at', { ascending: false });

      // Apply filters
      if (filterCategory !== 'all') {
        query = query.eq('category', filterCategory);
      }
      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }
      if (searchTerm) {
        query = query.or(`
          title.ilike.%${searchTerm}%,
          description.ilike.%${searchTerm}%,
          document_number.ilike.%${searchTerm}%,
          tags.cs.{${searchTerm}}
        `);
      }

      const { data, error } = await query;

      if (error) throw error;
      setDocuments(data || []);
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  }, [filterCategory, filterStatus, searchTerm]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('document_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  }, []);

  const fetchWorkOrders = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('work_orders')
        .select('id, wo_number, title, aircraft_id')
        .in('status', ['OPEN', 'IN_PROGRESS', 'COMPLETED'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWorkOrders(data || []);
    } catch (err) {
      console.error('Error fetching work orders:', err);
    }
  }, []);

  const fetchInspections = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('inspections')
        .select('id, inspection_number, title')
        .order('requested_at', { ascending: false });

      if (error) throw error;
      setInspections(data || []);
    } catch (err) {
      console.error('Error fetching inspections:', err);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
    fetchCategories();
    fetchWorkOrders();
    fetchInspections();
  }, [fetchDocuments, fetchCategories, fetchWorkOrders, fetchInspections]);

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!uploadForm.title.trim() || !uploadForm.file) {
      setError('Title and file are required');
      return;
    }

    try {
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Generate document number
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const documentNumber = `DOC-${year}${month}-${random}`;

      // Upload file to Supabase Storage
      const fileName = `${Date.now()}-${uploadForm.file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, uploadForm.file);

      if (uploadError) throw uploadError;

      // Create document record
      const documentData = {
        document_number: documentNumber,
        title: uploadForm.title,
        description: uploadForm.description,
        file_name: fileName,
        file_size: uploadForm.file.size,
        file_type: uploadForm.file.type,
        category: uploadForm.category,
        status: 'ACTIVE',
        version: '1.0',
        uploaded_by: user.id,
        uploaded_at: new Date().toISOString(),
        expires_at: uploadForm.expires_at || null,
        tags: uploadForm.tags ? uploadForm.tags.split(',').map(tag => tag.trim()) : [],
        related_work_order: uploadForm.related_work_order || null,
        related_inspection: uploadForm.related_inspection || null,
        org_id: user.id
      };

      const { error: insertError } = await supabase
        .from('documents')
        .insert([documentData]);

      if (insertError) throw insertError;

      // Reset form and refresh
      setUploadForm({
        title: '',
        description: '',
        category: '',
        tags: '',
        related_work_order: '',
        related_inspection: '',
        related_aircraft: '',
        expires_at: '',
        file: null
      });
      setShowUploadForm(false);
      fetchDocuments();
    } catch (err) {
      console.error('Error uploading document:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload document');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800';
      case 'ARCHIVED': return 'bg-gray-100 text-gray-800';
      case 'EXPIRED': return 'bg-red-100 text-red-800';
      case 'DRAFT': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.icon || '📄';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const isExpired = (expiresAt: string | undefined) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isExpiringSoon = (expiresAt: string | undefined) => {
    if (!expiresAt) return false;
    const expDate = new Date(expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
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
              <h1 className="text-3xl font-bold text-gray-900">Document Management</h1>
              <p className="mt-2 text-gray-600">
                Manage maintenance documentation, inspection reports, and regulatory files
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowUploadForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Upload Document
              </button>
              <Link
                href="/operations/documents/categories"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Categories
              </Link>
              <Link
                href="/operations/documents/reports"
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
            <div className="text-sm font-medium text-gray-500">Total Documents</div>
            <div className="text-2xl font-bold text-gray-900">{documents.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Active</div>
            <div className="text-2xl font-bold text-green-600">
              {documents.filter(d => d.status === 'ACTIVE').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Expiring Soon</div>
            <div className="text-2xl font-bold text-yellow-600">
              {documents.filter(d => d.expires_at && isExpiringSoon(d.expires_at)).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Expired</div>
            <div className="text-2xl font-bold text-red-600">
              {documents.filter(d => d.expires_at && isExpired(d.expires_at)).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm font-medium text-gray-500">Total Size</div>
            <div className="text-2xl font-bold text-blue-600">
              {formatFileSize(documents.reduce((sum, doc) => sum + doc.file_size, 0))}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex space-x-4">
          <input
            type="text"
            placeholder="Search documents..."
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
            <option value="ACTIVE">Active</option>
            <option value="ARCHIVED">Archived</option>
            <option value="EXPIRED">Expired</option>
            <option value="DRAFT">Draft</option>
          </select>
          <button
            onClick={fetchDocuments}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>

        {/* Documents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((document) => (
            <div key={document.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              {/* Document Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getCategoryIcon(document.category)}</span>
                    <h3 className="text-lg font-semibold text-gray-900">{document.title}</h3>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(document.status)}`}>
                    {document.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{document.document_number}</p>
                <p className="text-sm text-gray-500">{document.description}</p>
              </div>

              {/* Document Details */}
              <div className="p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">File:</span>
                  <span className="text-gray-900">{document.file_name}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Size:</span>
                  <span className="text-gray-900">{formatFileSize(document.file_size)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Version:</span>
                  <span className="text-gray-900">{document.version}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Uploaded:</span>
                  <span className="text-gray-900">{formatDate(document.uploaded_at)}</span>
                </div>

                {document.expires_at && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Expires:</span>
                    <span className={`font-medium ${
                      isExpired(document.expires_at) ? 'text-red-600' : 
                      isExpiringSoon(document.expires_at) ? 'text-yellow-600' : 'text-gray-900'
                    }`}>
                      {formatDate(document.expires_at)}
                      {isExpired(document.expires_at) && ' (EXPIRED)'}
                      {isExpiringSoon(document.expires_at) && ' (SOON)'}
                    </span>
                  </div>
                )}

                {document.related_work_order && (
                  <div className="bg-blue-50 p-3 rounded-md">
                    <div className="text-sm">
                      <div className="font-medium text-blue-900">Work Order: {document.related_work_order.wo_number}</div>
                      <div className="text-blue-700">{document.related_work_order.title}</div>
                    </div>
                  </div>
                )}

                {document.related_inspection && (
                  <div className="bg-purple-50 p-3 rounded-md">
                    <div className="text-sm">
                      <div className="font-medium text-purple-900">Inspection: {document.related_inspection.inspection_number}</div>
                      <div className="text-purple-700">{document.related_inspection.title}</div>
                    </div>
                  </div>
                )}

                {document.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {document.tags.map((tag, index) => (
                      <span key={index} className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Document Actions */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                <div className="flex space-x-2">
                  <Link
                    href={`/operations/documents/${document.id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Details
                  </Link>
                  
                  <button
                    onClick={() => {
                      // Download logic would go here
                      console.log('Downloading:', document.file_name);
                    }}
                    className="text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Download
                  </button>
                  
                  <Link
                    href={`/operations/documents/${document.id}/edit`}
                    className="text-orange-600 hover:text-orange-800 text-sm font-medium"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {documents.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No documents found
            </h3>
            <p className="text-gray-500">
              {searchTerm || filterCategory !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your filters or search terms.'
                : 'Upload your first document to get started.'
              }
            </p>
          </div>
        )}

        {/* Upload Document Modal */}
        {showUploadForm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Upload New Document
                  </h3>
                  <button
                    onClick={() => setShowUploadForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <form onSubmit={handleFileUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Document Title *
                    </label>
                    <input
                      type="text"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter document title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Document description..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={uploadForm.category}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiration Date
                      </label>
                      <input
                        type="date"
                        value={uploadForm.expires_at}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, expires_at: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Related Work Order
                      </label>
                      <select
                        value={uploadForm.related_work_order}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, related_work_order: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Work Order</option>
                        {workOrders.map((wo) => (
                          <option key={wo.id} value={wo.id}>
                            {wo.wo_number} - {wo.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Related Inspection
                      </label>
                      <select
                        value={uploadForm.related_inspection}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, related_inspection: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Inspection</option>
                        {inspections.map((insp) => (
                          <option key={insp.id} value={insp.id}>
                            {insp.inspection_number} - {insp.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={uploadForm.tags}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, tags: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., maintenance, inspection, regulatory"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      File *
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setUploadForm(prev => ({ ...prev, file: e.target.files?.[0] || null }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Supported formats: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG
                    </p>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowUploadForm(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Upload Document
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
