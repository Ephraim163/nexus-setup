// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Advanced reporting interfaces
interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: 'compliance' | 'operational' | 'financial' | 'regulatory' | 'custom';
  filters: ReportFilter[];
  columns: ReportColumn[];
  schedule: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'manual';
  recipients: string[];
  last_generated: string;
  org_id: string;
}

interface ReportFilter {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';
  value: string | number | boolean | Date | string[] | undefined;
  value2?: string | number | boolean | Date | string[] | undefined;
}

interface ReportColumn {
  field: string;
  display_name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'percentage';
  sortable: boolean;
  filterable: boolean;
  width?: number;
}

interface ReportData {
  id: string;
  report_template_id: string;
  generated_at: string;
  data: Record<string, unknown>[];
  summary: ReportSummary;
  filters_applied: ReportFilter[];
  export_formats: string[];
  org_id: string;
}

interface ReportSummary {
  total_records: number;
  filtered_records: number;
  date_range: {
    start: string;
    end: string;
  };
  key_metrics: {
    [key: string]: number | string;
  };
}

interface DashboardWidget {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'gauge' | 'trend';
  title: string;
  data_source: string;
  config: Record<string, unknown>;
  position: { x: number; y: number; w: number; h: number };
  org_id: string;
}

const AdvancedReporting: React.FC = () => {
  const [reportTemplates, setReportTemplates] = useState<ReportTemplate[]>([]);
  const [generatedReports] = useState<ReportData[]>([]);
  const [dashboardWidgets, setDashboardWidgets] = useState<DashboardWidget[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [activeFilters, setActiveFilters] = useState<ReportFilter[]>([]);
  const [reportData, setReportData] = useState<Record<string, unknown>[]>([]);
  const [selectedExportFormat, setSelectedExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch reporting data with RLS
  const fetchReportingData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch report templates
      const { data: templatesData, error: templatesError } = await supabase
        .from('report_templates')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('name', { ascending: true });

      if (templatesError) throw templatesError;

      // Fetch generated reports
      const { data: reportsData, error: reportsError } = await supabase
        .from('generated_reports')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('generated_at', { ascending: false })
        .limit(50);

      if (reportsError) throw reportsError;

      // Fetch dashboard widgets
      const { data: widgetsData, error: widgetsError } = await supabase
        .from('dashboard_widgets')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('position', { ascending: true });

      if (widgetsError) throw widgetsError;

      setReportTemplates(templatesData || []);

      setDashboardWidgets(widgetsData || []);
    } catch (error) {
      console.error('Error fetching reporting data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockTemplates: ReportTemplate[] = [
      {
        id: '1',
        name: 'Compliance Overview Report',
        description: 'Comprehensive compliance status across all operational areas',
        category: 'compliance',
        filters: [
          { field: 'date_range', operator: 'between', value: '2025-01-01', value2: '2025-12-31' },
          { field: 'compliance_status', operator: 'in', value: ['compliant', 'warning', 'critical'] }
        ],
        columns: [
          { field: 'area', display_name: 'Operational Area', type: 'text', sortable: true, filterable: true },
          { field: 'compliance_score', display_name: 'Compliance Score', type: 'percentage', sortable: true, filterable: true },
          { field: 'last_audit', display_name: 'Last Audit', type: 'date', sortable: true, filterable: true },
          { field: 'next_review', display_name: 'Next Review', type: 'date', sortable: true, filterable: true }
        ],
        schedule: 'weekly',
        recipients: ['compliance@company.com', 'management@company.com'],
        last_generated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Regulatory Requirements Tracker',
        description: 'Track all regulatory requirements and compliance deadlines',
        category: 'regulatory',
        filters: [
          { field: 'authority', operator: 'in', value: ['EASA', 'FAA', 'GCAA'] },
          { field: 'deadline', operator: 'less_than', value: '2025-06-30' }
        ],
        columns: [
          { field: 'requirement', display_name: 'Requirement', type: 'text', sortable: true, filterable: true },
          { field: 'authority', display_name: 'Regulatory Authority', type: 'text', sortable: true, filterable: true },
          { field: 'deadline', display_name: 'Deadline', type: 'date', sortable: true, filterable: true },
          { field: 'status', display_name: 'Status', type: 'text', sortable: true, filterable: true }
        ],
        schedule: 'daily',
        recipients: ['regulatory@company.com'],
        last_generated: new Date(Date.now() - 86400000).toISOString(),
        org_id: 'demo'
      },
      {
        id: '3',
        name: 'Operational Performance Metrics',
        description: 'Key performance indicators for operational efficiency',
        category: 'operational',
        filters: [
          { field: 'metric_type', operator: 'in', value: ['safety', 'quality', 'efficiency'] }
        ],
        columns: [
          { field: 'metric', display_name: 'Metric', type: 'text', sortable: true, filterable: true },
          { field: 'current_value', display_name: 'Current Value', type: 'number', sortable: true, filterable: true },
          { field: 'target_value', display_name: 'Target Value', type: 'number', sortable: true, filterable: true },
          { field: 'trend', display_name: 'Trend', type: 'text', sortable: true, filterable: true }
        ],
        schedule: 'monthly',
        recipients: ['operations@company.com'],
        last_generated: new Date(Date.now() - 2592000000).toISOString(),
        org_id: 'demo'
      }
    ];

    const mockWidgets: DashboardWidget[] = [
      {
        id: '1',
        type: 'chart',
        title: 'Compliance Trends',
        data_source: 'compliance_metrics',
        config: { chartType: 'line', timeRange: '30d' },
        position: { x: 0, y: 0, w: 6, h: 4 },
        org_id: 'demo'
      },
      {
        id: '2',
        type: 'metric',
        title: 'Overall Compliance Score',
        data_source: 'compliance_overview',
        config: { format: 'percentage', color: 'green' },
        position: { x: 6, y: 0, w: 3, h: 2 },
        org_id: 'demo'
      },
      {
        id: '3',
        type: 'table',
        title: 'Recent Findings',
        data_source: 'audit_findings',
        config: { maxRows: 5, sortBy: 'severity' },
        position: { x: 0, y: 4, w: 9, h: 3 },
        org_id: 'demo'
      }
    ];

    setReportTemplates(mockTemplates);
    setDashboardWidgets(mockWidgets);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchReportingData().catch(() => {
      generateMockData();
    });
  }, [fetchReportingData, generateMockData]);

  // Generate report
  const generateReport = useCallback(async (template: ReportTemplate) => {
    setIsGenerating(true);
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockData = Array.from({ length: 25 }, (_, i) => ({
        id: `record_${i}`,
        area: ['Maintenance', 'Quality', 'Safety', 'Training', 'Licensing'][i % 5],
        compliance_score: Math.floor(Math.random() * 30) + 70,
        last_audit: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        next_review: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }));

      setReportData(mockData);
      setSelectedTemplate(template);
      setActiveFilters(template.filters);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Export report
  const exportReport = useCallback(async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create download link
      const dataStr = format === 'csv' 
        ? reportData.map(row => Object.values(row).join(',')).join('\n')
        : JSON.stringify(reportData, null, 2);
      
      const dataBlob = new Blob([dataStr], { type: 'text/plain' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedTemplate?.name || 'report'}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  }, [reportData, selectedTemplate]);

  // Add filter
  const addFilter = useCallback(() => {
    const newFilter: ReportFilter = {
      field: 'compliance_score',
      operator: 'greater_than',
      value: 80
    };
    setActiveFilters(prev => [...prev, newFilter]);
  }, []);

  // Remove filter
  const removeFilter = useCallback((index: number) => {
    setActiveFilters(prev => prev.filter((_, i) => i !== index));
  }, []);

  // Update filter
  const updateFilter = useCallback((index: number, field: keyof ReportFilter, value: string | number | boolean | Date | string[]) => {
    setActiveFilters(prev => prev.map((filter, i) => 
      i === index ? { ...filter, [field]: value } : filter
    ));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Advanced Reporting & Analytics</h1>
          <p className="text-gray-600 mt-2">
            Create, customize, and export comprehensive reports with advanced filtering and analytics
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Report Templates */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Templates</h2>
              
              <div className="space-y-3">
                {reportTemplates.map((template) => (
                  <div 
                    key={template.id} 
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedTemplate?.id === template.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{template.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        template.category === 'compliance' ? 'text-blue-600 bg-blue-100' :
                        template.category === 'regulatory' ? 'text-purple-600 bg-purple-100' :
                        template.category === 'operational' ? 'text-green-600 bg-green-100' :
                        'text-gray-600 bg-gray-100'
                      }`}>
                        {template.category}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Schedule: {template.schedule}</span>
                      <span>Last: {new Date(template.last_generated).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>

              {selectedTemplate && (
                <button
                  onClick={() => generateReport(selectedTemplate)}
                  disabled={isGenerating}
                  className="w-full mt-4 px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isGenerating ? 'Generating...' : 'Generate Report'}
                </button>
              )}
            </div>
          </div>

          {/* Report Builder & Filters */}
          <div className="lg:col-span-2">
            {selectedTemplate ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {selectedTemplate.name} - Report Builder
                  </h2>
                  <div className="flex items-center space-x-2">
                    <select
                      value={selectedExportFormat}
                      onChange={(e) => setSelectedExportFormat(e.target.value as 'pdf' | 'excel' | 'csv')}
                      className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      aria-label="Select export format"
                    >
                      <option value="pdf">PDF</option>
                      <option value="excel">Excel</option>
                      <option value="csv">CSV</option>
                    </select>
                    <button
                      onClick={() => exportReport(selectedExportFormat)}
                      disabled={reportData.length === 0}
                      className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Export
                    </button>
                  </div>
                </div>

                {/* Filters */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">Filters</h3>
                    <button
                      onClick={addFilter}
                      className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + Add Filter
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {activeFilters.map((filter, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                                 <select
                           value={filter.field}
                           onChange={(e) => updateFilter(index, 'field', e.target.value)}
                           className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           aria-label="Select filter field"
                         >
                          <option value="compliance_score">Compliance Score</option>
                          <option value="area">Operational Area</option>
                          <option value="last_audit">Last Audit</option>
                          <option value="next_review">Next Review</option>
                        </select>
                        
                                                 <select
                           value={filter.operator}
                           onChange={(e) => updateFilter(index, 'operator', e.target.value)}
                           className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                           aria-label="Select filter operator"
                         >
                          <option value="equals">Equals</option>
                          <option value="not_equals">Not Equals</option>
                          <option value="contains">Contains</option>
                          <option value="greater_than">Greater Than</option>
                          <option value="less_than">Less Than</option>
                          <option value="between">Between</option>
                          <option value="in">In</option>
                        </select>
                        
                        <input
                          type="text"
                          value={String(filter.value || '')}
                          onChange={(e) => updateFilter(index, 'value', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Value"
                        />
                        
                        {filter.operator === 'between' && (
                          <input
                            type="text"
                            value={String(filter.value2 || '')}
                            onChange={(e) => updateFilter(index, 'value2', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Value 2"
                          />
                        )}
                        
                        <button
                          onClick={() => removeFilter(index)}
                          className="px-2 py-2 text-red-600 hover:text-red-700"
                          aria-label="Remove filter"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Report Data */}
                {reportData.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">Report Data</h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            {selectedTemplate.columns.map((column) => (
                              <th key={column.field} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {column.display_name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {reportData.map((row, index) => (
                            <tr key={index}>
                              {selectedTemplate.columns.map((column) => (
                                <td key={column.field} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {String(row[column.field] || '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    
                    <div className="mt-4 text-sm text-gray-500">
                      Showing {reportData.length} records
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📊</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Report Template</h3>
                  <p className="text-gray-600">Choose a template from the left panel to start building your report</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dashboard Widgets */}
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Dashboard Widgets</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardWidgets.map((widget) => (
                <div key={widget.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{widget.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      widget.type === 'chart' ? 'text-blue-600 bg-blue-100' :
                      widget.type === 'metric' ? 'text-green-600 bg-green-100' :
                      widget.type === 'table' ? 'text-purple-600 bg-purple-100' :
                      'text-gray-600 bg-gray-100'
                    }`}>
                      {widget.type}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    Data Source: {widget.data_source}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Position: ({widget.position.x}, {widget.position.y}) Size: {widget.position.w}×{widget.position.h}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedReporting;
