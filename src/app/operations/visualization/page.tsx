// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect } from 'react';
import { createSupabaseClient } from '@/lib/supabase-client';
import { toLabel, toNumber } from '@/lib/safe'; // TR-20250827-009
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ChartConfig {
  [key: string]: string | number | boolean
}

interface ChartData {
  id: string;
  type: 'LINE' | 'BAR' | 'PIE' | 'AREA' | 'SCATTER' | 'GAUGE';
  title: string;
  dataSource: string;
  config: ChartConfig;
  refreshInterval: number;
  lastUpdated: string;
}

interface Dashboard {
  id: string;
  name: string;
  description: string;
  layout: { [key: string]: unknown }[];
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
}

interface Widget {
  id: string;
  type: 'CHART' | 'METRIC' | 'TABLE' | 'ALERT' | 'PROGRESS';
  title: string;
  data: {
    value?: number | string;
    change?: string;
    trend?: string;
    percentage?: number;
    current?: number | string;
    target?: number | string;
  };
  config: Record<string, unknown>;
  position: { x: number; y: number; width: number; height: number };
}

export default function VisualizationPage() {
  const supabase = createSupabaseClient();
  
  const [charts, setCharts] = useState<ChartData[]>([]);
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState('dashboards');
  const [showCreateChart, setShowCreateChart] = useState(false);
  const [showCreateDashboard, setShowCreateDashboard] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState<Dashboard | null>(null);
  
  useEffect(() => {
    fetchCharts();
    fetchDashboards();
    fetchWidgets();
  }, []);

  const fetchCharts = async () => {
    try {
      const chartData: ChartData[] = [
        {
          id: '1',
          type: 'LINE',
          title: 'Work Order Trends',
          dataSource: 'work_orders',
          config: { xAxis: 'date', yAxis: 'count', color: '#3B82F6' },
          refreshInterval: 300000,
          lastUpdated: new Date().toISOString()
        },
        {
          id: '2',
          type: 'BAR',
          title: 'Parts Inventory Status',
          dataSource: 'parts',
          config: { xAxis: 'category', yAxis: 'quantity', color: '#10B981' },
          refreshInterval: 600000,
          lastUpdated: new Date().toISOString()
        },
        {
          id: '3',
          type: 'PIE',
          title: 'Tool Utilization',
          dataSource: 'tools',
          config: { value: 'status', color: '#8B5CF6' },
          refreshInterval: 300000,
          lastUpdated: new Date().toISOString()
        }
      ];
      setCharts(chartData);
    } catch (err) {
      console.error('Error fetching charts:', err);
    }
  };

  const fetchDashboards = async () => {
    try {
      const dashboardData: Dashboard[] = [
        {
          id: '1',
          name: 'Operations Overview',
          description: 'Real-time operational metrics and KPIs',
          layout: [],
          isPublic: true,
          createdBy: 'System',
          createdAt: '2024-01-01T00:00:00Z'
        },
        {
          id: '2',
          name: 'Quality Dashboard',
          description: 'Quality metrics and compliance tracking',
          layout: [],
          isPublic: true,
          createdBy: 'Quality Team',
          createdAt: '2024-01-15T00:00:00Z'
        }
      ];
      setDashboards(dashboardData);
    } catch (err) {
      console.error('Error fetching dashboards:', err);
    }
  };

  const fetchWidgets = async () => {
    try {
      const widgetData: Widget[] = [
        {
          id: '1',
          type: 'METRIC',
          title: 'Active Work Orders',
          data: { value: 24, change: '+12%', trend: 'up' },
          config: { color: 'blue', size: 'large' },
          position: { x: 0, y: 0, width: 300, height: 150 }
        },
        {
          id: '2',
          type: 'PROGRESS',
          title: 'RII Compliance',
          data: { current: 88, target: 95, percentage: 92.6 },
          config: { color: 'green', showTarget: true },
          position: { x: 320, y: 0, width: 300, height: 150 }
        }
      ];
      setWidgets(widgetData);
    } catch (err) {
      console.error('Error fetching widgets:', err);
    } finally {
      setLoading(false);
    }
  };

  const getChartIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'LINE': '📈',
      'BAR': '📊',
      'PIE': '🥧',
      'AREA': '📉',
      'SCATTER': '🔍',
      'GAUGE': '⏱️'
    };
    return icons[type] || '📊';
  };

  const getWidgetIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'CHART': '📊',
      'METRIC': '🔢',
      'TABLE': '📋',
      'ALERT': '🚨',
      'PROGRESS': '📈'
    };
    return icons[type] || '📊';
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      default: return '→';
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href="/operations" label="← Back to Operations" />
        
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Advanced Visualization</h1>
              <p className="mt-2 text-gray-600">
                Interactive charts, real-time dashboards, and custom widget creation
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCreateChart(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Chart
              </button>
              <button
                onClick={() => setShowCreateDashboard(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Create Dashboard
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
              { id: 'dashboards', name: 'Dashboards' },
              { id: 'charts', name: 'Charts' },
              { id: 'widgets', name: 'Widgets' },
              { id: 'builder', name: 'Dashboard Builder' }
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

        {/* Dashboards */}
        {selectedView === 'dashboards' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Interactive Dashboards</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboards.map((dashboard) => (
                  <div key={dashboard.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{dashboard.name}</h4>
                        <p className="text-sm text-gray-500">{dashboard.description}</p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        dashboard.isPublic ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {dashboard.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Created by:</span>
                        <span className="text-gray-900">{dashboard.createdBy}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Created:</span>
                        <span className="text-gray-900">
                          {new Date(dashboard.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedDashboard(dashboard);
                          setSelectedView('builder');
                        }}
                        className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition-colors"
                      >
                        Open Dashboard
                      </button>
                      <button className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors">
                        Share
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        {selectedView === 'charts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Interactive Charts</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {charts.map((chart) => (
                  <div key={chart.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{getChartIcon(chart.type)}</span>
                        <div>
                          <h4 className="font-medium text-gray-900">{toLabel(chart.title)}</h4>
                          <p className="text-sm text-gray-500">{chart.dataSource}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Type:</span>
                        <span className="text-gray-900">{chart.type}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Refresh:</span>
                        <span className="text-gray-900">{chart.refreshInterval / 1000}s</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Updated:</span>
                        <span className="text-gray-900">
                          {new Date(chart.lastUpdated).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition-colors">
                        View Chart
                      </button>
                      <button className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors">
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Widgets */}
        {selectedView === 'widgets' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Dashboard Widgets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {widgets.map((widget) => (
                  <div key={widget.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{getWidgetIcon(widget.type)}</span>
                        <div>
                          <h4 className="font-medium text-gray-900">{toLabel(widget.title)}</h4>
                          <p className="text-sm text-gray-500">{widget.type}</p>
                        </div>
                      </div>
                    </div>
                    
                    {widget.type === 'METRIC' && (
                      <div className="space-y-2 mb-4">
                        <div className="text-2xl font-bold text-gray-900">{toLabel(widget.data.value)}</div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-sm ${getTrendColor(widget.data.trend || 'unknown')}`}>
                            {getTrendIcon(widget.data.trend || 'unknown')} {toLabel(widget.data.change)}
                          </span>
                        </div>
                      </div>
                    )}
                    
                    {widget.type === 'PROGRESS' && (
                      <div className="space-y-2 mb-4">
                        <div className="text-2xl font-bold text-gray-900">{widget.data.percentage}%</div>
                        <div className="text-sm text-gray-500">
                          {widget.data.current} of {widget.data.target} target
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${widget.data.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded hover:bg-blue-200 transition-colors">
                        Configure
                      </button>
                      <button className="px-3 py-2 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors">
                        Add to Dashboard
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Builder */}
        {selectedView === 'builder' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedDashboard ? `Dashboard: ${selectedDashboard.name}` : 'Dashboard Builder'}
                </h3>
                <button
                  onClick={() => setSelectedView('dashboards')}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                >
                  Back to Dashboards
                </button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Widget Palette */}
                <div className="lg:col-span-1">
                  <h4 className="font-medium text-gray-900 mb-3">Available Widgets</h4>
                  <div className="space-y-2">
                    {[
                      { type: 'CHART', name: 'Chart', icon: '📊' },
                      { type: 'METRIC', name: 'Metric', icon: '🔢' },
                      { type: 'TABLE', name: 'Table', icon: '📋' },
                      { type: 'ALERT', name: 'Alert', icon: '🚨' },
                      { type: 'PROGRESS', name: 'Progress', icon: '📈' }
                    ].map((widget) => (
                      <div
                        key={widget.type}
                        className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50 transition-colors"
                        draggable
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{widget.icon}</span>
                          <span className="text-sm font-medium">{widget.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <h4 className="font-medium text-gray-900 mb-3 mt-6">Chart Types</h4>
                  <div className="space-y-2">
                    {[
                      { type: 'LINE', name: 'Line Chart', icon: '📈' },
                      { type: 'BAR', name: 'Bar Chart', icon: '📊' },
                      { type: 'PIE', name: 'Pie Chart', icon: '🥧' },
                      { type: 'AREA', name: 'Area Chart', icon: '📉' },
                      { type: 'SCATTER', name: 'Scatter Plot', icon: '🔍' }
                    ].map((chart) => (
                      <div
                        key={chart.type}
                        className="p-3 border border-gray-200 rounded cursor-move hover:bg-gray-50 transition-colors"
                        draggable
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{chart.icon}</span>
                          <span className="text-sm font-medium">{chart.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Dashboard Canvas */}
                <div className="lg:col-span-3">
                  <h4 className="font-medium text-gray-900 mb-3">Dashboard Canvas</h4>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <p className="text-lg font-medium">Drag widgets here to build your dashboard</p>
                      <p className="text-sm">Start by dragging widgets from the palette to create your custom dashboard layout</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
                  Preview Dashboard
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                  Save Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
