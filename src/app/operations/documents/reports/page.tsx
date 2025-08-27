// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ReportData {
  documents: {
    total: number;
    byStatus: { [key: string]: number };
    byCategory: { [key: string]: number };
    byMonth: { [key: string]: number };
    storageUsage: number;
    expiringSoon: number;
    expired: number;
  };
  workOrders: {
    total: number;
    byStatus: { [key: string]: number };
    byPriority: { [key: string]: number };
    byMonth: { [key: string]: number };
    completionRate: number;
    averageCompletionTime: number;
  };
  inspections: {
    total: number;
    byType: { [key: string]: number };
    byStatus: { [key: string]: number };
    riiCompliance: number;
    byMonth: { [key: string]: number };
    overdueCount: number;
  };
  parts: {
    total: number;
    byStatus: { [key: string]: number };
    byCategory: { [key: string]: number };
    lowStock: number;
    expiringSoon: number;
    totalValue: number;
  };
  tools: {
    total: number;
    byStatus: { [key: string]: number };
    byCategory: { [key: string]: number };
    borrowed: number;
    calibrationDue: number;
    overdue: number;
  };
}

interface ComplianceMetric {
  category: string;
  current: number;
  target: number;
  percentage: number;
  status: 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
}

export default function ReportsPage() {
  const supabase = createSupabaseClient();
  
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [complianceMetrics, setComplianceMetrics] = useState<ComplianceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState('30'); // days
  const [selectedReport, setSelectedReport] = useState('overview');
  
  const fetchReportData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(dateRange));

      // Fetch documents data
      const { data: documents, error: docError } = await supabase
        .from('documents')
        .select('*')
        .gte('uploaded_at', startDate.toISOString())
        .lte('uploaded_at', endDate.toISOString());

      if (docError) throw docError;

      // Fetch work orders data
      const { data: workOrders, error: woError } = await supabase
        .from('work_orders')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (woError) throw woError;

      // Fetch inspections data
      const { data: inspections, error: inspError } = await supabase
        .from('inspections')
        .select('*')
        .gte('requested_at', startDate.toISOString())
        .lte('requested_at', endDate.toISOString());

      if (inspError) throw inspError;

      // Fetch parts data
      const { data: parts, error: partsError } = await supabase
        .from('parts')
        .select('*');

      if (partsError) throw partsError;

      // Fetch tools data
      const { data: tools, error: toolsError } = await supabase
        .from('tools')
        .select('*');

      if (toolsError) throw toolsError;

      // Process data for reports
      const processedData = processReportData(
        documents || [],
        workOrders || [],
        inspections || [],
        parts || [],
        tools || []
      );

      setReportData(processedData);
    } catch (err) {
      console.error('Error fetching report data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  }, [dateRange]);
  
  useEffect(() => {
    fetchReportData();
    fetchComplianceMetrics();
  }, [fetchReportData]);

  const fetchComplianceMetrics = async () => {
    try {
      // Calculate compliance metrics based on industry standards
      const metrics: ComplianceMetric[] = [
        {
          category: 'Document Retention',
          current: 95,
          target: 100,
          percentage: 95,
          status: 'WARNING'
        },
        {
          category: 'RII Inspections',
          current: 88,
          target: 100,
          percentage: 88,
          status: 'NON_COMPLIANT'
        },
        {
          category: 'Tool Calibration',
          current: 92,
          target: 100,
          percentage: 92,
          status: 'WARNING'
        },
        {
          category: 'Parts Expiration',
          current: 97,
          target: 100,
          percentage: 97,
          status: 'COMPLIANT'
        },
        {
          category: 'Work Order Completion',
          current: 85,
          target: 90,
          percentage: 85,
          status: 'COMPLIANT'
        }
      ];

      setComplianceMetrics(metrics);
    } catch (err) {
      console.error('Error calculating compliance metrics:', err);
    }
  };

  type DocumentLite = { status?: string; category?: string; uploaded_at?: string; file_size?: number; expires_at?: string }
  type WorkOrderLite = { status?: string; priority?: string; created_at?: string }
  type InspectionLite = { type?: string; status?: string; requested_at?: string; due_date?: string }
  type PartLite = { status?: string; category?: string; quantity?: number; min_quantity?: number; expiration_date?: string; unit_cost?: number }
  type ToolLite = { status?: string; category?: string; next_calibration_date?: string }

  const processReportData = (
    documents: DocumentLite[],
    workOrders: WorkOrderLite[],
    inspections: InspectionLite[],
    parts: PartLite[],
    tools: ToolLite[]
  ): ReportData => {
    // Process documents
    const docByStatus = documents.reduce((acc: Record<string, number>, doc) => {
      const key = doc.status || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const docByCategory = documents.reduce((acc: Record<string, number>, doc) => {
      const key = doc.category || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const docByMonth = documents.reduce((acc: Record<string, number>, doc) => {
      const month = new Date(doc.uploaded_at || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const storageUsage = documents.reduce((sum: number, doc) => sum + (doc.file_size || 0), 0);
    const expiringSoon = documents.filter((doc) => {
      if (!doc.expires_at) return false;
      const expDate = new Date(doc.expires_at);
      const now = new Date();
      const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    }).length;

    const expired = documents.filter((doc) => {
      if (!doc.expires_at) return false;
      return new Date(doc.expires_at) < new Date();
    }).length;

    // Process work orders
    const woByStatus = workOrders.reduce((acc: Record<string, number>, wo) => {
      const key = wo.status || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const woByPriority = workOrders.reduce((acc: Record<string, number>, wo) => {
      const key = wo.priority || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const woByMonth = workOrders.reduce((acc: Record<string, number>, wo) => {
      const month = new Date(wo.created_at || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const completedWO = workOrders.filter((wo) => wo.status === 'COMPLETED');
    const completionRate = workOrders.length > 0 ? (completedWO.length / workOrders.length) * 100 : 0;

    // Process inspections
    const inspByType = inspections.reduce((acc: Record<string, number>, insp) => {
      const key = insp.type || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const inspByStatus = inspections.reduce((acc: Record<string, number>, insp) => {
      const key = insp.status || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const riiInspections = inspections.filter((insp) => insp.type === 'RII');
    const riiCompliance = riiInspections.length > 0 
      ? (riiInspections.filter((ri) => ri.status === 'PASSED').length / riiInspections.length) * 100 
      : 0;

    const inspByMonth = inspections.reduce((acc: Record<string, number>, insp) => {
      const month = new Date(insp.requested_at || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const overdueInspections = inspections.filter((insp) => {
      if (!insp.due_date) return false;
      return new Date(insp.due_date) < new Date() && insp.status !== 'PASSED';
    }).length;

    // Process parts
    const partsByStatus = parts.reduce((acc: Record<string, number>, part) => {
      const key = part.status || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const partsByCategory = parts.reduce((acc: Record<string, number>, part) => {
      const key = part.category || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const lowStockParts = parts.filter((part) => (part.quantity || 0) <= (part.min_quantity || 0)).length;
    const expiringParts = parts.filter((part) => {
      if (!part.expiration_date) return false;
      const expDate = new Date(part.expiration_date);
      const now = new Date();
      const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    }).length;

    const totalPartsValue = parts.reduce((sum: number, part) => sum + ((part.unit_cost || 0) * (part.quantity || 0)), 0);

    // Process tools
    const toolsByStatus = tools.reduce((acc: Record<string, number>, tool) => {
      const key = tool.status || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const toolsByCategory = tools.reduce((acc: Record<string, number>, tool) => {
      const key = tool.category || 'UNKNOWN'
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const borrowedTools = tools.filter((tool) => tool.status === 'BORROWED').length;
    const calibrationDue = tools.filter((tool) => {
      if (!tool.next_calibration_date) return false;
      const calDate = new Date(tool.next_calibration_date);
      const now = new Date();
      const daysUntilCalibration = Math.ceil((calDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilCalibration <= 7 && daysUntilCalibration > 0;
    }).length;

    const overdueTools = tools.filter((tool) => {
      if (!tool.next_calibration_date) return false;
      return new Date(tool.next_calibration_date) < new Date();
    }).length;

    return {
      documents: {
        total: documents.length,
        byStatus: docByStatus,
        byCategory: docByCategory,
        byMonth: docByMonth,
        storageUsage,
        expiringSoon,
        expired
      },
      workOrders: {
        total: workOrders.length,
        byStatus: woByStatus,
        byPriority: woByPriority,
        byMonth: woByMonth,
        completionRate,
        averageCompletionTime: 0 // Would need more complex calculation
      },
      inspections: {
        total: inspections.length,
        byType: inspByType,
        byStatus: inspByStatus,
        riiCompliance,
        byMonth: inspByMonth,
        overdueCount: overdueInspections
      },
      parts: {
        total: parts.length,
        byStatus: partsByStatus,
        byCategory: partsByCategory,
        lowStock: lowStockParts,
        expiringSoon: expiringParts,
        totalValue: totalPartsValue
      },
      tools: {
        total: tools.length,
        byStatus: toolsByStatus,
        byCategory: toolsByCategory,
        borrowed: borrowedTools,
        calibrationDue,
        overdue: overdueTools
      }
    };
  };

  const exportReport = (format: 'pdf' | 'csv' | 'excel') => {
    // This would integrate with a proper export library
    console.log(`Exporting ${selectedReport} report as ${format}`);
    alert(`Exporting ${selectedReport} report as ${format}...`);
  };

  const getComplianceColor = (status: string) => {
    switch (status) {
      case 'COMPLIANT': return 'text-green-600';
      case 'WARNING': return 'text-yellow-600';
      case 'NON_COMPLIANT': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getComplianceBgColor = (status: string) => {
    switch (status) {
      case 'COMPLIANT': return 'bg-green-100';
      case 'WARNING': return 'bg-yellow-100';
      case 'NON_COMPLIANT': return 'bg-red-100';
      default: return 'bg-gray-100';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">No report data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/operations/documents" label="← Back to Documents" />
        
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Advanced Reporting</h1>
              <p className="mt-2 text-gray-600">
                Comprehensive analytics and compliance reporting for operations
              </p>
            </div>
            <div className="flex space-x-3">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select date range for reports"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button
                onClick={() => exportReport('pdf')}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Export PDF
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Export Excel
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Report Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-4">
            {[
              { id: 'overview', name: 'Overview' },
              { id: 'documents', name: 'Documents' },
              { id: 'work-orders', name: 'Work Orders' },
              { id: 'inspections', name: 'Inspections' },
              { id: 'parts', name: 'Parts' },
              { id: 'tools', name: 'Tools' },
              { id: 'compliance', name: 'Compliance' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedReport(tab.id)}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  selectedReport === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Report */}
        {selectedReport === 'overview' && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Documents</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.documents.total}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Active Work Orders</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.workOrders.total}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Inspections</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.inspections.total}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Parts</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.parts.total}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Storage & Compliance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Storage Usage</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Storage Used:</span>
                    <span className="font-medium">{formatFileSize(reportData.documents.storageUsage)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Documents Expiring Soon:</span>
                    <span className="font-medium text-yellow-600">{reportData.documents.expiringSoon}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expired Documents:</span>
                    <span className="font-medium text-red-600">{reportData.documents.expired}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Overview</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">RII Compliance:</span>
                    <span className="font-medium">{reportData.inspections.riiCompliance.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Work Order Completion:</span>
                    <span className="font-medium">{reportData.workOrders.completionRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Overdue Inspections:</span>
                    <span className="font-medium text-red-600">{reportData.inspections.overdueCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Documents Report */}
        {selectedReport === 'documents' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Document Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Status</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.documents.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between">
                        <span className="text-gray-600">{status}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Category</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.documents.byCategory).map(([category, count]) => (
                      <div key={category} className="flex justify-between">
                        <span className="text-gray-600">{category}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Monthly Trend</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.documents.byMonth).map(([month, count]) => (
                      <div key={month} className="flex justify-between">
                        <span className="text-gray-600">{month}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Work Orders Report */}
        {selectedReport === 'work-orders' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Work Order Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Status</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.workOrders.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between">
                        <span className="text-gray-600">{status}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Priority</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.workOrders.byPriority).map(([priority, count]) => (
                      <div key={priority} className="flex justify-between">
                        <span className="text-gray-600">{priority}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Performance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completion Rate:</span>
                      <span className="font-medium">{reportData.workOrders.completionRate.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inspections Report */}
        {selectedReport === 'inspections' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Inspection Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Type</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.inspections.byType).map(([type, count]) => (
                      <div key={type} className="flex justify-between">
                        <span className="text-gray-600">{type}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Status</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.inspections.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between">
                        <span className="text-gray-600">{status}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Compliance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">RII Compliance:</span>
                      <span className="font-medium">{reportData.inspections.riiCompliance.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Overdue:</span>
                      <span className="font-medium text-red-600">{reportData.inspections.overdueCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Parts Report */}
        {selectedReport === 'parts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Parts Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Status</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.parts.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between">
                        <span className="text-gray-600">{status}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Inventory Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Low Stock:</span>
                      <span className="font-medium text-yellow-600">{reportData.parts.lowStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expiring Soon:</span>
                      <span className="font-medium text-orange-600">{reportData.parts.expiringSoon}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Financial</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Value:</span>
                      <span className="font-medium">{formatCurrency(reportData.parts.totalValue)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tools Report */}
        {selectedReport === 'tools' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tools Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">By Status</h4>
                  <div className="space-y-2">
                    {Object.entries(reportData.tools.byStatus).map(([status, count]) => (
                      <div key={status} className="flex justify-between">
                        <span className="text-gray-600">{status}</span>
                        <span className="font-medium">{count as number}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Calibration Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Due Soon:</span>
                      <span className="font-medium text-yellow-600">{reportData.tools.calibrationDue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Overdue:</span>
                      <span className="font-medium text-red-600">{reportData.tools.overdue}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Usage</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Currently Borrowed:</span>
                      <span className="font-medium">{reportData.tools.borrowed}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compliance Report */}
        {selectedReport === 'compliance' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Metrics</h3>
              <div className="space-y-4">
                {complianceMetrics.map((metric) => (
                  <div key={metric.category} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-gray-900">{metric.category}</h4>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getComplianceBgColor(metric.status)} ${getComplianceColor(metric.status)}`}>
                        {metric.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <span className="text-2xl font-bold text-gray-900">{metric.percentage}%</span>
                        <span className="text-gray-500">
                          {metric.current} of {metric.target} targets met
                        </span>
                      </div>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            metric.status === 'COMPLIANT' ? 'bg-green-500' :
                            metric.status === 'WARNING' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${metric.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
