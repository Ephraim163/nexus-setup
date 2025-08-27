// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Analytics dashboard interfaces
interface AnalyticsMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  change: number;
  change_percentage: number;
  trend: 'up' | 'down' | 'stable';
  category: 'compliance' | 'operational' | 'financial' | 'regulatory';
  last_updated: string;
  org_id: string;
}

interface ChartData {
  id: string;
  chart_type: 'line' | 'bar' | 'pie' | 'area' | 'scatter';
  title: string;
  data: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor?: string | string[];
      borderColor?: string | string[];
    }[];
  };
  config: {
    timeRange: '7d' | '30d' | '90d' | '1y' | 'custom';
    refreshInterval: number;
    maxDataPoints: number;
  };
  org_id: string;
}

interface KPI {
  id: string;
  name: string;
  current_value: number;
  target_value: number;
  unit: string;
  status: 'on_track' | 'at_risk' | 'behind' | 'exceeded';
  trend_data: number[];
  last_updated: string;
  org_id: string;
}

interface Alert {
  id: string;
  type: 'threshold_breach' | 'trend_change' | 'anomaly' | 'milestone';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  metric_id: string;
  timestamp: string;
  acknowledged: boolean;
  org_id: string;
}

const AnalyticsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);
  const [charts, setCharts] = useState<ChartData[]>([]);
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockMetrics: AnalyticsMetric[] = [
      {
        id: '1',
        name: 'Overall Compliance Score',
        value: 87.5,
        unit: '%',
        change: 2.3,
        change_percentage: 2.7,
        trend: 'up',
        category: 'compliance',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Safety Incidents',
        value: 3,
        unit: '',
        change: -1,
        change_percentage: -25,
        trend: 'down',
        category: 'operational',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '3',
        name: 'Training Completion',
        value: 94.2,
        unit: '%',
        change: 1.8,
        change_percentage: 1.9,
        trend: 'up',
        category: 'operational',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '4',
        name: 'Regulatory Findings',
        value: 2,
        unit: '',
        change: 0,
        change_percentage: 0,
        trend: 'stable',
        category: 'regulatory',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      }
    ];

    const mockCharts: ChartData[] = [
      {
        id: '1',
        chart_type: 'line',
        title: 'Compliance Trends',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [{
            label: 'Compliance Score',
            data: [82, 84, 86, 85, 87, 88],
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)'
          }]
        },
        config: {
          timeRange: '30d',
          refreshInterval: 300000,
          maxDataPoints: 100
        },
        org_id: 'demo'
      },
      {
        id: '2',
        chart_type: 'bar',
        title: 'Performance by Department',
        data: {
          labels: ['Maintenance', 'Quality', 'Safety', 'Training', 'Licensing'],
          datasets: [{
            label: 'Score',
            data: [89, 92, 87, 94, 85],
            backgroundColor: ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EF4444']
          }]
        },
        config: {
          timeRange: '30d',
          refreshInterval: 600000,
          maxDataPoints: 50
        },
        org_id: 'demo'
      }
    ];

    const mockKPIs: KPI[] = [
      {
        id: '1',
        name: 'Safety Performance',
        current_value: 96.5,
        target_value: 95.0,
        unit: '%',
        status: 'exceeded',
        trend_data: [94, 95, 96, 96.5],
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Quality Metrics',
        current_value: 88.2,
        target_value: 90.0,
        unit: '%',
        status: 'at_risk',
        trend_data: [89, 88.5, 88.2],
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      }
    ];

    const mockAlerts: Alert[] = [
      {
        id: '1',
        type: 'threshold_breach',
        severity: 'medium',
        message: 'Quality metrics below target threshold',
        metric_id: '2',
        timestamp: new Date().toISOString(),
        acknowledged: false,
        org_id: 'demo'
      },
      {
        id: '2',
        type: 'trend_change',
        severity: 'low',
        message: 'Training completion rate improving',
        metric_id: '3',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        acknowledged: false,
        org_id: 'demo'
      }
    ];

    setMetrics(mockMetrics);
    setCharts(mockCharts);
    setKpis(mockKPIs);
    setAlerts(mockAlerts);
  }, []);

  // Fetch analytics data with RLS
  const fetchAnalyticsData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch analytics metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('analytics_metrics')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_updated', { ascending: false })
        .limit(50);

      if (metricsError) throw metricsError;

      // Fetch chart data
      const { data: chartsData, error: chartsError } = await supabase
        .from('chart_data')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('title', { ascending: true });

      if (chartsError) throw chartsError;

      // Fetch KPIs
      const { data: kpisData, error: kpisError } = await supabase
        .from('kpis')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('name', { ascending: true });

      if (kpisError) throw kpisError;

      // Fetch alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from('analytics_alerts')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .eq('acknowledged', false)
        .order('timestamp', { ascending: false })
        .limit(25);

      if (alertsError) throw alertsError;

      setMetrics(metricsData || []);
      setCharts(chartsData || []);
      setKpis(kpisData || []);
      setAlerts(alertsData || []);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase, generateMockData]);

  // Initial data fetch
  useEffect(() => {
    fetchAnalyticsData().catch(() => {
      generateMockData();
    });
  }, [fetchAnalyticsData, generateMockData]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: Math.max(0, Math.min(100, metric.value + (Math.random() - 0.5) * 0.5)),
        change: Math.max(-5, Math.min(5, metric.change + (Math.random() - 0.5) * 0.2)),
        last_updated: new Date().toISOString()
      })));

      setKpis(prev => prev.map(kpi => ({
        ...kpi,
        current_value: Math.max(0, Math.min(100, kpi.current_value + (Math.random() - 0.5) * 0.3)),
        last_updated: new Date().toISOString()
      })));
    }, 15000); // Update every 15 seconds

    return () => clearInterval(interval);
  }, []);

  // Acknowledge alert
  const acknowledgeAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('analytics_alerts')
        .update({ acknowledged: true })
        .eq('id', alertId)
        .eq('org_id', 'demo');

      if (!error) {
        setAlerts(prev => prev.filter(alert => alert.id !== alertId));
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  // Helper functions for styling
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      case 'stable': return '→';
      default: return '→';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'text-green-600 bg-green-100';
      case 'at_risk': return 'text-yellow-600 bg-yellow-100';
      case 'behind': return 'text-red-600 bg-red-100';
      case 'exceeded': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-blue-600 bg-blue-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredMetrics = selectedCategory === 'all' 
    ? metrics 
    : metrics.filter(metric => metric.category === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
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
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <div className="flex items-center space-x-4">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value as '7d' | '30d' | '90d' | '1y')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select time range"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="1y">Last Year</option>
              </select>
              
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select category"
              >
                <option value="all">All Categories</option>
                <option value="compliance">Compliance</option>
                <option value="operational">Operational</option>
                <option value="financial">Financial</option>
                <option value="regulatory">Regulatory</option>
              </select>
            </div>
          </div>
          <p className="text-gray-600">
            Comprehensive analytics and insights for data-driven compliance decisions
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {filteredMetrics.map((metric) => (
            <div key={metric.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-900">{metric.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  metric.category === 'compliance' ? 'text-blue-600 bg-blue-100' :
                  metric.category === 'operational' ? 'text-green-600 bg-green-100' :
                  metric.category === 'financial' ? 'text-purple-600 bg-purple-100' :
                  'text-orange-600 bg-orange-100'
                }`}>
                  {metric.category}
                </span>
              </div>
              
              <div className="mb-2">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {metric.value.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {metric.unit}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`text-sm ${getTrendColor(metric.trend)}`}>
                  {getTrendIcon(metric.trend)} {metric.change > 0 ? '+' : ''}{metric.change.toFixed(1)}
                </span>
                <span className="text-xs text-gray-500">
                  ({metric.change_percentage > 0 ? '+' : ''}{metric.change_percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts and KPIs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Charts */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Performance Charts</h2>
              
              <div className="space-y-6">
                {charts.map((chart) => (
                  <div key={chart.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium text-gray-900">{chart.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        chart.chart_type === 'line' ? 'text-blue-600 bg-blue-100' :
                        chart.chart_type === 'bar' ? 'text-green-600 bg-green-100' :
                        chart.chart_type === 'pie' ? 'text-purple-600 bg-purple-100' :
                        'text-gray-600 bg-gray-100'
                      }`}>
                        {chart.chart_type}
                      </span>
                    </div>
                    
                    {/* Mock chart visualization */}
                    <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
                      <div className="text-center text-gray-500">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="text-sm">Chart: {chart.title}</div>
                        <div className="text-xs">Data points: {chart.data.datasets[0].data.length}</div>
                      </div>
                    </div>
                    
                    <div className="mt-3 text-xs text-gray-500">
                      Updates every {chart.config.refreshInterval / 1000}s • Max points: {chart.config.maxDataPoints}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* KPIs */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Key Performance Indicators</h2>
              
              <div className="space-y-4">
                {kpis.map((kpi) => (
                  <div key={kpi.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{kpi.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(kpi.status)}`}>
                        {kpi.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <div className="flex items-baseline space-x-2">
                        <span className="text-2xl font-bold text-gray-900">
                          {kpi.current_value.toFixed(1)}
                        </span>
                        <span className="text-sm text-gray-500">
                          / {kpi.target_value.toFixed(1)} {kpi.unit}
                        </span>
                      </div>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          kpi.current_value >= kpi.target_value ? 'bg-green-500' :
                          kpi.current_value >= kpi.target_value * 0.8 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(100, (kpi.current_value / kpi.target_value) * 100)}%` }}
                      ></div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Last updated: {new Date(kpi.last_updated).toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Analytics Alerts</h2>
          
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active alerts</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600 capitalize">
                        {alert.type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {alert.message}
                    </p>
                    <div className="text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
                    aria-label="Acknowledge alert"
                  >
                    Acknowledge
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
