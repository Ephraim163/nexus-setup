// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect } from 'react';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  isCustom: boolean;
  createdBy: string;
  createdAt: string;
  lastModified: string;
  schedule?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
    time: string;
    recipients: string[];
    isActive: boolean;
  };
}

interface CustomMetric {
  id: string;
  name: string;
  description: string;
  formula: string;
  dataSource: string;
  category: string;
  unit: string;
  isActive: boolean;
}

interface DataSource {
  id: string;
  name: string;
  table: string;
  description: string;
  fields: { name: string; type: string; description: string }[];
}

export default function ReportBuilderPage() {
  const supabase = createSupabaseClient();
  
  const [reportTemplates, setReportTemplates] = useState<ReportTemplate[]>([]);
  const [customMetrics, setCustomMetrics] = useState<CustomMetric[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState('templates');
  const [showCreateTemplate, setShowCreateTemplate] = useState(false);
  const [showCreateMetric, setShowCreateMetric] = useState(false);
  
  useEffect(() => {
    fetchReportTemplates();
    fetchCustomMetrics();
    fetchDataSources();
  }, []);

  const fetchReportTemplates = async () => {
    try {
      const templates: ReportTemplate[] = [
        {
          id: '1',
          name: 'Monthly Operations Summary',
          description: 'Comprehensive monthly overview of all operational metrics',
          category: 'Operations',
          isCustom: false,
          createdBy: 'System',
          createdAt: '2024-01-01T00:00:00Z',
          lastModified: '2024-01-15T00:00:00Z',
          schedule: {
            frequency: 'MONTHLY',
            time: '09:00',
            recipients: ['management@company.com'],
            isActive: true
          }
        },
        {
          id: '2',
          name: 'Quality Compliance Report',
          description: 'RII compliance and quality metrics tracking',
          category: 'Quality',
          isCustom: false,
          createdBy: 'System',
          createdAt: '2024-01-01T00:00:00Z',
          lastModified: '2024-01-10T00:00:00Z',
          schedule: {
            frequency: 'WEEKLY',
            time: '08:00',
            recipients: ['quality@company.com', 'compliance@company.com'],
            isActive: true
          }
        }
      ];

      setReportTemplates(templates);
    } catch (err) {
      console.error('Error fetching report templates:', err);
      setError('Failed to fetch report templates');
    }
  };

  const fetchCustomMetrics = async () => {
    try {
      const metrics: CustomMetric[] = [
        {
          id: '1',
          name: 'Work Order Efficiency Index',
          description: 'Combined metric of completion rate and time efficiency',
          formula: '(completion_rate * 0.6) + (time_efficiency * 0.4)',
          dataSource: 'work_orders',
          category: 'Performance',
          unit: 'Index (0-100)',
          isActive: true
        },
        {
          id: '2',
          name: 'Cost per Aircraft Hour',
          description: 'Total operational cost divided by aircraft flight hours',
          formula: 'total_cost / aircraft_hours',
          dataSource: 'operations',
          category: 'Financial',
          unit: 'USD/Hour',
          isActive: true
        }
      ];

      setCustomMetrics(metrics);
    } catch (err) {
      console.error('Error fetching custom metrics:', err);
      setError('Failed to fetch custom metrics');
    }
  };

  const fetchDataSources = async () => {
    try {
      const sources: DataSource[] = [
        {
          id: '1',
          name: 'Work Orders',
          table: 'work_orders',
          description: 'All work order data including status, priority, and completion',
          fields: [
            { name: 'id', type: 'uuid', description: 'Unique identifier' },
            { name: 'wo_number', type: 'text', description: 'Work order number' },
            { name: 'title', type: 'text', description: 'Work order title' },
            { name: 'status', type: 'enum', description: 'Current status' },
            { name: 'priority', type: 'enum', description: 'Priority level' }
          ]
        },
        {
          id: '2',
          name: 'Inspections',
          table: 'inspections',
          description: 'Quality inspection data and compliance metrics',
          fields: [
            { name: 'id', type: 'uuid', description: 'Unique identifier' },
            { name: 'inspection_number', type: 'text', description: 'Inspection number' },
            { name: 'type', type: 'enum', description: 'Inspection type' },
            { name: 'status', type: 'enum', description: 'Current status' }
          ]
        }
      ];

      setDataSources(sources);
    } catch (err) {
      console.error('Error fetching data sources:', err);
      setError('Failed to fetch data sources');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Operations': 'bg-blue-100 text-blue-800',
      'Quality': 'bg-green-100 text-green-800',
      'Inventory': 'bg-purple-100 text-purple-800',
      'Financial': 'bg-yellow-100 text-yellow-800',
      'Performance': 'bg-indigo-100 text-indigo-800',
      'Custom': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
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
        <BackNavigation href="/operations/reports" label="← Back to Reports" />
        
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Custom Report Builder</h1>
              <p className="mt-2 text-gray-600">
                Create custom reports, metrics, and automated report scheduling
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCreateTemplate(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Template
              </button>
              <button
                onClick={() => setShowCreateMetric(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Create Metric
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

        {/* Navigation */}
        <div className="mb-6">
          <nav className="flex space-x-4">
            {[
              { id: 'templates', name: 'Report Templates' },
              { id: 'metrics', name: 'Custom Metrics' },
              { id: 'sources', name: 'Data Sources' },
              { id: 'builder', name: 'Report Builder' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedView(tab.id)}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  selectedView === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Report Templates */}
        {selectedView === 'templates' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Templates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reportTemplates.map((template) => (
                  <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{template.name}</h4>
                        <p className="text-sm text-gray-500">{template.description}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(template.category)}`}>
                        {template.category}
                      </span>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Created by:</span>
                        <span className="text-gray-900">{template.createdBy}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Last modified:</span>
                        <span className="text-gray-900">
                          {new Date(template.lastModified).toLocaleDateString()}
                        </span>
                      </div>
                      {template.schedule && (
                        <div className="flex items-center space-x-2 text-sm">
                          <span className="text-gray-500">Schedule:</span>
                          <span className="text-gray-900">
                            📅 {template.schedule.frequency}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition-colors">
                        {template.isCustom ? 'Edit' : 'View'}
                      </button>
                      <button className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors">
                        Schedule
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Custom Metrics */}
        {selectedView === 'metrics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Custom Metrics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customMetrics.map((metric) => (
                  <div key={metric.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{metric.name}</h4>
                        <p className="text-sm text-gray-500">{metric.description}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(metric.category)}`}>
                        {metric.category}
                      </span>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="text-sm">
                        <span className="text-gray-500">Formula:</span>
                        <div className="mt-1 p-2 bg-gray-50 rounded text-xs font-mono text-gray-800">
                          {metric.formula}
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Data Source:</span>
                        <span className="text-gray-900">{metric.dataSource}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Unit:</span>
                        <span className="text-gray-900">{metric.unit}</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition-colors">
                        Edit
                      </button>
                      <button className="px-3 py-2 bg-red-100 text-red-700 text-sm rounded hover:bg-red-200 transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Data Sources */}
        {selectedView === 'sources' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Data Sources</h3>
              <div className="space-y-4">
                {dataSources.map((source) => (
                  <div key={source.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{source.name}</h4>
                        <p className="text-sm text-gray-500">{source.description}</p>
                      </div>
                      <span className="text-sm text-gray-500">Table: {source.table}</span>
                    </div>
                    
                    <div className="space-y-2">
                      <h5 className="text-sm font-medium text-gray-700">Available Fields:</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {source.fields.map((field) => (
                          <div key={field.name} className="text-sm p-2 bg-gray-50 rounded">
                            <div className="font-medium text-gray-900">{field.name}</div>
                            <div className="text-gray-500 text-xs">{field.type}</div>
                            <div className="text-gray-600 text-xs">{field.description}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Report Builder */}
        {selectedView === 'builder' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Builder</h3>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Component Palette */}
                <div className="lg:col-span-1">
                  <h4 className="font-medium text-gray-900 mb-3">Components</h4>
                  <div className="space-y-2">
                    {[
                      { type: 'CHART', name: 'Chart', icon: '📊' },
                      { type: 'TABLE', name: 'Table', icon: '📋' },
                      { type: 'METRIC', name: 'Metric', icon: '🔢' },
                      { type: 'TEXT', name: 'Text', icon: '📝' },
                      { type: 'IMAGE', name: 'Image', icon: '🖼️' }
                    ].map((component) => (
                      <div
                        key={component.type}
                        className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50 transition-colors"
                        draggable
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{component.icon}</span>
                          <span className="text-sm font-medium">{component.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Report Canvas */}
                <div className="lg:col-span-3">
                  <h4 className="font-medium text-gray-900 mb-3">Report Canvas</h4>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-lg font-medium">Drag components here to build your report</p>
                      <p className="text-sm">Start by dragging components from the palette to create your custom report layout</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
                  Preview Report
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  Save Template
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
