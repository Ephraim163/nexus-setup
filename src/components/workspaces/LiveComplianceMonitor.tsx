// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import { realtimeService, RealtimeUpdate } from '@/lib/realtimeService';
import { LiveComplianceMetric, LiveAlert, ComplianceTrend } from '@/types/database';

const LiveComplianceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<LiveComplianceMetric[]>([]);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [trends, setTrends] = useState<ComplianceTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');
  const [realtimeConnectionId, setRealtimeConnectionId] = useState<string>('');

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch live compliance data with RLS
  const fetchLiveComplianceData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('compliance_metrics')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_updated', { ascending: false })
        .limit(50);

      if (metricsError) throw metricsError;

      // Fetch alerts
      const { data: alertsData, error: alertsError } = await supabase
        .from('compliance_alerts')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .eq('acknowledged', false)
        .order('timestamp', { ascending: false })
        .limit(25);

      if (alertsError) throw alertsError;

      // Fetch trends (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const { data: trendsData, error: trendsError } = await supabase
        .from('compliance_trends')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .gte('date', thirtyDaysAgo.toISOString().split('T')[0])
        .order('date', { ascending: true });

      if (trendsError) throw trendsError;

      setMetrics(metricsData || []);
      setAlerts(alertsData || []);
      setTrends(trendsData || []);
      setLastUpdate(new Date().toLocaleTimeString());
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Error fetching live compliance data:', error);
      setConnectionStatus('disconnected');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockMetrics: LiveComplianceMetric[] = [
      {
        id: '1',
        metric_type: 'work_orders',
        current_value: 87,
        target_value: 90,
        status: 'warning',
        last_updated: new Date().toISOString(),
        trend: 'improving',
        org_id: 'demo'
      },
      {
        id: '2',
        metric_type: 'tools',
        current_value: 92,
        target_value: 95,
        status: 'compliant',
        last_updated: new Date().toISOString(),
        trend: 'stable',
        org_id: 'demo'
      },
      {
        id: '3',
        metric_type: 'training',
        current_value: 78,
        target_value: 85,
        status: 'critical',
        last_updated: new Date().toISOString(),
        trend: 'declining',
        org_id: 'demo'
      },
      {
        id: '4',
        metric_type: 'safety',
        current_value: 95,
        target_value: 90,
        status: 'compliant',
        last_updated: new Date().toISOString(),
        trend: 'improving',
        org_id: 'demo'
      },
      {
        id: '5',
        metric_type: 'quality',
        current_value: 89,
        target_value: 88,
        status: 'compliant',
        last_updated: new Date().toISOString(),
        trend: 'stable',
        org_id: 'demo'
      },
      {
        id: '6',
        metric_type: 'licenses',
        current_value: 82,
        target_value: 90,
        status: 'warning',
        last_updated: new Date().toISOString(),
        trend: 'declining',
        org_id: 'demo'
      }
    ];

    const mockAlerts: LiveAlert[] = [
      {
        id: '1',
        alert_type: 'deadline_approaching',
        severity: 'high',
        message: 'Training certifications expiring in 7 days',
        affected_items: ['Pilot License #12345', 'Maintenance Cert #67890'],
        timestamp: new Date().toISOString(),
        acknowledged: false,
        org_id: 'demo'
      },
      {
        id: '2',
        alert_type: 'quality_issue',
        severity: 'medium',
        message: 'Quality score dropped below target threshold',
        affected_items: ['Work Order #WO-2025-001', 'Quality Metrics'],
        timestamp: new Date(Date.now() - 300000).toISOString(),
        acknowledged: false,
        org_id: 'demo'
      },
      {
        id: '3',
        alert_type: 'safety_concern',
        severity: 'critical',
        message: 'Safety inspection overdue for Aircraft A320-001',
        affected_items: ['Aircraft A320-001', 'Safety Checklist'],
        timestamp: new Date(Date.now() - 600000).toISOString(),
        acknowledged: false,
        org_id: 'demo'
      }
    ];

    const mockTrends: ComplianceTrend[] = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return {
        id: `trend-${i}`,
        date: date.toISOString().split('T')[0],
        overall_score: 85 + Math.random() * 15,
        work_orders_score: 80 + Math.random() * 20,
        tools_score: 85 + Math.random() * 15,
        training_score: 90 + Math.random() * 10,
        safety_score: 88 + Math.random() * 12,
        quality_score: 87 + Math.random() * 13,
        licenses_score: 92 + Math.random() * 8,
        trend_direction: 'stable' as const,
        last_updated: date.toISOString(),
        org_id: 'demo'
      };
    });

    setMetrics(mockMetrics);
    setAlerts(mockAlerts);
    setTrends(mockTrends);
    setLastUpdate(new Date().toLocaleTimeString());
    setConnectionStatus('connected');
    setLoading(false);
  }, []);

  // Real-time updates are now handled by the realtimeService

  // Initialize real-time connection
  useEffect(() => {
    const orgId = 'demo'; // In production, get from user context
    const connectionId = realtimeService.connect(orgId);
    setRealtimeConnectionId(connectionId);

    // Subscribe to real-time updates
    const unsubscribe = realtimeService.subscribe(orgId, (update: RealtimeUpdate) => {
      handleRealtimeUpdate(update);
    });

    // Start simulation for development
    realtimeService.startSimulation(orgId);

    return () => {
      unsubscribe();
      realtimeService.disconnect(connectionId);
    };
  }, []);

  // Handle real-time updates
  const handleRealtimeUpdate = useCallback((update: RealtimeUpdate) => {
    switch (update.type) {
      case 'metric_update':
        setMetrics(prev => prev.map(metric =>
          metric.metric_type === update.data.metric_type
            ? {
                ...metric,
                current_value: update.data.current_value as number,
                status: update.data.status as 'compliant' | 'warning' | 'critical' | 'expired',
                last_updated: new Date().toISOString()
              }
            : metric
        ));
        break;
      
      case 'alert_new':
        const newAlert: LiveAlert = {
          id: Date.now().toString(),
          alert_type: update.data.alert_type as 'compliance_breach' | 'deadline_approaching' | 'quality_issue' | 'safety_concern',
          severity: update.data.severity as 'low' | 'medium' | 'high' | 'critical',
          message: update.data.message as string,
          affected_items: update.data.affected_items as string[],
          timestamp: update.data.timestamp as string,
          acknowledged: false,
          org_id: update.data.org_id as string || 'demo'
        };
        setAlerts(prev => [newAlert, ...prev.slice(0, 24)]);
        break;
      
      case 'status_update':
        if (update.data.status === 'connected') {
          setConnectionStatus('connected');
        } else if (update.data.status === 'disconnected') {
          setConnectionStatus('disconnected');
        }
        break;
      
      case 'compliance_change':
        // Update overall compliance trend
        setTrends(prev => {
          const newTrend: ComplianceTrend = {
            id: Date.now().toString(),
            date: new Date().toISOString().split('T')[0],
            overall_score: update.data.overall_score as number,
            work_orders_score: Math.round((update.data.overall_score as number) + (Math.random() - 0.5) * 5),
            tools_score: Math.round((update.data.overall_score as number) + 2 + (Math.random() - 0.5) * 3),
            training_score: Math.round((update.data.overall_score as number) - 5 + (Math.random() - 0.5) * 4),
            safety_score: Math.round((update.data.overall_score as number) + 5 + (Math.random() - 0.5) * 2),
            quality_score: Math.round((update.data.overall_score as number) + 1 + (Math.random() - 0.5) * 3),
            licenses_score: Math.round((update.data.overall_score as number) + 3 + (Math.random() - 0.5) * 2),
            trend_direction: 'stable',
            last_updated: new Date().toISOString(),
            org_id: update.data.org_id as string || 'demo'
          };
          return [...prev.slice(-29), newTrend]; // Keep last 30 days
        });
        break;
    }
    
    setLastUpdate(new Date().toLocaleTimeString());
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchLiveComplianceData().catch(() => {
      // Fallback to mock data if real data fails
      generateMockData();
    });
  }, [fetchLiveComplianceData, generateMockData]);

  // Acknowledge alert
  const acknowledgeAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('compliance_alerts')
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
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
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

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '↗️';
      case 'declining': return '↘️';
      case 'stable': return '→';
      default: return '→';
    }
  };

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
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Live Compliance Monitor</h1>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium ${
                connectionStatus === 'connected' ? 'text-green-600 bg-green-100' :
                connectionStatus === 'connecting' ? 'text-yellow-600 bg-yellow-100' :
                'text-red-600 bg-red-100'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-500' :
                  connectionStatus === 'connecting' ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}></div>
                {connectionStatus === 'connected' ? 'Live' : 
                 connectionStatus === 'connecting' ? 'Connecting' : 'Disconnected'}
              </div>
              <div className="text-sm text-gray-500">
                Last update: {lastUpdate}
              </div>
            </div>
          </div>
          <p className="text-gray-600">
            Real-time monitoring of compliance metrics, alerts, and trends across all operational areas
          </p>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric) => (
            <div key={metric.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 capitalize">
                  {metric.metric_type.replace('_', ' ')}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                  {metric.status}
                </span>
              </div>
              
              <div className="mb-4">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {metric.current_value}%
                  </span>
                  <span className="text-sm text-gray-500">
                    / {metric.target_value}%
                  </span>
                </div>
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {getTrendIcon(metric.trend)} {metric.trend}
                  </span>
                  <span className="text-xs text-gray-400">
                    Updated {new Date(metric.last_updated).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    metric.current_value >= metric.target_value ? 'bg-green-500' :
                    metric.current_value >= metric.target_value * 0.8 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (metric.current_value / metric.target_value) * 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Live Alerts */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Live Alerts</h2>
            <span className="text-sm text-gray-500">
              {alerts.length} active alerts
            </span>
          </div>
          
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active alerts</p>
            ) : (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border-l-4 border-red-500">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600 capitalize">
                        {alert.alert_type.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {alert.message}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{new Date(alert.timestamp).toLocaleString()}</span>
                      <span>Affects: {alert.affected_items.join(', ')}</span>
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

        {/* Compliance Trends Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Compliance Trends (30 Days)</h2>
          
          <div className="overflow-x-auto">
            <div className="min-w-full">
              <div className="grid grid-cols-31 gap-1 mb-4">
                {trends.map((trend, index) => (
                  <div key={trend.date} className="text-center">
                    <div className="text-xs text-gray-500 mb-1">
                      {new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div 
                      className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                      style={{ 
                        height: `${trend.overall_score}px`,
                        maxHeight: '100px'
                      }}
                      title={`Overall: ${trend.overall_score}%`}
                    ></div>
                  </div>
                ))}
              </div>
              
              <div className="text-center text-sm text-gray-600">
                Overall compliance score trend over the last 30 days
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveComplianceMonitor;
