// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Performance optimization interfaces
interface PerformanceMetric {
  id: string;
  metric_name: string;
  current_value: number;
  target_value: number;
  unit: string;
  status: 'optimal' | 'good' | 'warning' | 'critical';
  trend: 'improving' | 'stable' | 'declining';
  last_updated: string;
  org_id: string;
}

interface BundleAnalysis {
  id: string;
  bundle_name: string;
  size: number;
  size_gzipped: number;
  dependencies: number;
  performance_score: number;
  optimization_opportunities: string[];
  last_analyzed: string;
  org_id: string;
}

interface OptimizationRecommendation {
  id: string;
  category: 'bundle' | 'database' | 'api' | 'ui' | 'caching';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact_score: number;
  effort_required: 'low' | 'medium' | 'high';
  estimated_savings: string;
  implemented: boolean;
  org_id: string;
}

const PerformanceOptimizer: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [bundles, setBundles] = useState<BundleAnalysis[]>([]);
  const [recommendations, setRecommendations] = useState<OptimizationRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lastUpdate, setLastUpdate] = useState<string>('');

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch performance data with RLS
  const fetchPerformanceData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch performance metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('performance_metrics')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_updated', { ascending: false })
        .limit(50);

      if (metricsError) throw metricsError;

      // Fetch bundle analysis
      const { data: bundlesData, error: bundlesError } = await supabase
        .from('bundle_analysis')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_analyzed', { ascending: false })
        .limit(20);

      if (bundlesError) throw bundlesError;

      // Fetch optimization recommendations
      const { data: recommendationsData, error: recommendationsError } = await supabase
        .from('optimization_recommendations')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .eq('implemented', false)
        .order('priority', { ascending: false })
        .limit(25);

      if (recommendationsError) throw recommendationsError;

      setMetrics(metricsData || []);
      setBundles(bundlesData || []);
      setRecommendations(recommendationsData || []);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (error) {
      console.error('Error fetching performance data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockMetrics: PerformanceMetric[] = [
      {
        id: '1',
        metric_name: 'First Contentful Paint',
        current_value: 1.2,
        target_value: 1.5,
        unit: 's',
        status: 'optimal',
        trend: 'improving',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        metric_name: 'Largest Contentful Paint',
        current_value: 2.8,
        target_value: 2.5,
        unit: 's',
        status: 'warning',
        trend: 'declining',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '3',
        metric_name: 'Cumulative Layout Shift',
        current_value: 0.08,
        target_value: 0.1,
        unit: '',
        status: 'good',
        trend: 'stable',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '4',
        metric_name: 'Time to Interactive',
        current_value: 3.2,
        target_value: 3.8,
        unit: 's',
        status: 'optimal',
        trend: 'improving',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '5',
        metric_name: 'Total Blocking Time',
        current_value: 150,
        target_value: 200,
        unit: 'ms',
        status: 'optimal',
        trend: 'stable',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '6',
        metric_name: 'Bundle Size',
        current_value: 245,
        target_value: 300,
        unit: 'KB',
        status: 'good',
        trend: 'improving',
        last_updated: new Date().toISOString(),
        org_id: 'demo'
      }
    ];

    const mockBundles: BundleAnalysis[] = [
      {
        id: '1',
        bundle_name: 'main.js',
        size: 245,
        size_gzipped: 89,
        dependencies: 45,
        performance_score: 92,
        optimization_opportunities: ['Tree shaking unused components', 'Code splitting by route'],
        last_analyzed: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        bundle_name: 'vendor.js',
        size: 180,
        size_gzipped: 65,
        dependencies: 32,
        performance_score: 88,
        optimization_opportunities: ['Replace heavy libraries', 'Dynamic imports'],
        last_analyzed: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '3',
        bundle_name: 'compliance.js',
        size: 95,
        size_gzipped: 34,
        dependencies: 18,
        performance_score: 95,
        optimization_opportunities: ['Lazy load non-critical features'],
        last_analyzed: new Date().toISOString(),
        org_id: 'demo'
      }
    ];

    const mockRecommendations: OptimizationRecommendation[] = [
      {
        id: '1',
        category: 'bundle',
        priority: 'high',
        title: 'Implement Route-based Code Splitting',
        description: 'Split the main bundle by routes to reduce initial load time',
        impact_score: 8.5,
        effort_required: 'medium',
        estimated_savings: '45KB initial load',
        implemented: false,
        org_id: 'demo'
      },
      {
        id: '2',
        category: 'database',
        priority: 'medium',
        title: 'Add Database Query Indexing',
        description: 'Optimize frequently used queries with proper indexing',
        impact_score: 7.2,
        effort_required: 'low',
        estimated_savings: '200ms query time',
        implemented: false,
        org_id: 'demo'
      },
      {
        id: '3',
        category: 'caching',
        priority: 'high',
        title: 'Implement Redis Caching Layer',
        description: 'Add Redis caching for frequently accessed compliance data',
        impact_score: 8.8,
        effort_required: 'high',
        estimated_savings: '500ms response time',
        implemented: false,
        org_id: 'demo'
      },
      {
        id: '4',
        category: 'ui',
        priority: 'low',
        title: 'Optimize Image Loading',
        description: 'Implement lazy loading and WebP format for images',
        impact_score: 5.5,
        effort_required: 'low',
        estimated_savings: '100KB bandwidth',
        implemented: false,
        org_id: 'demo'
      }
    ];

    setMetrics(mockMetrics);
    setBundles(mockBundles);
    setRecommendations(mockRecommendations);
    setLastUpdate(new Date().toLocaleTimeString());
    setLoading(false);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchPerformanceData().catch(() => {
      generateMockData();
    });
  }, [fetchPerformanceData, generateMockData]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        current_value: Math.max(0, metric.current_value + (Math.random() - 0.5) * 0.1),
        last_updated: new Date().toISOString(),
        status: Math.random() > 0.95 ? 
          (['optimal', 'good', 'warning', 'critical'][Math.floor(Math.random() * 4)] as 'optimal' | 'good' | 'warning' | 'critical') : 
          metric.status
      })));

      setLastUpdate(new Date().toLocaleTimeString());
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, []);

  // Mark recommendation as implemented
  const markAsImplemented = async (recommendationId: string) => {
    try {
      const { error } = await supabase
        .from('optimization_recommendations')
        .update({ implemented: true })
        .eq('id', recommendationId)
        .eq('org_id', 'demo');

      if (!error) {
        setRecommendations(prev => prev.filter(rec => rec.id !== recommendationId));
      }
    } catch (error) {
      console.error('Error marking recommendation as implemented:', error);
    }
  };

  // Helper functions for styling
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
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

  const filteredRecommendations = selectedCategory === 'all' 
    ? recommendations 
    : recommendations.filter(rec => rec.category === selectedCategory);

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
            <h1 className="text-3xl font-bold text-gray-900">Performance Optimizer</h1>
            <div className="text-sm text-gray-500">
              Last update: {lastUpdate}
            </div>
          </div>
          <p className="text-gray-600">
            Monitor and optimize performance metrics, bundle analysis, and optimization recommendations
          </p>
        </div>

        {/* Performance Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric) => (
            <div key={metric.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {metric.metric_name}
                </h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                  {metric.status}
                </span>
              </div>
              
              <div className="mb-4">
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {metric.current_value.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {metric.unit}
                  </span>
                </div>
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {getTrendIcon(metric.trend)} {metric.trend}
                  </span>
                  <span className="text-xs text-gray-400">
                    Target: {metric.target_value}{metric.unit}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    metric.current_value <= metric.target_value ? 'bg-green-500' :
                    metric.current_value <= metric.target_value * 1.2 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (metric.current_value / metric.target_value) * 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        {/* Bundle Analysis */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Bundle Analysis</h2>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bundle
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gzipped
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dependencies
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Opportunities
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bundles.map((bundle) => (
                  <tr key={bundle.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {bundle.bundle_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bundle.size} KB
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bundle.size_gzipped} KB
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {bundle.dependencies}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        bundle.performance_score >= 90 ? 'text-green-600 bg-green-100' :
                        bundle.performance_score >= 80 ? 'text-yellow-600 bg-yellow-100' :
                        'text-red-600 bg-red-100'
                      }`}>
                        {bundle.performance_score}/100
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <ul className="list-disc list-inside space-y-1">
                        {bundle.optimization_opportunities.map((opportunity, index) => (
                          <li key={index} className="text-xs">{opportunity}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Optimization Recommendations */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Optimization Recommendations</h2>
            <div className="flex space-x-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>
                <option value="bundle">Bundle</option>
                <option value="database">Database</option>
                <option value="api">API</option>
                <option value="ui">UI</option>
                <option value="caching">Caching</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-4">
            {filteredRecommendations.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No recommendations found for this category</p>
            ) : (
              filteredRecommendations.map((recommendation) => (
                <div key={recommendation.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(recommendation.priority)}`}>
                          {recommendation.priority.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEffortColor(recommendation.effort_required)}`}>
                          {recommendation.effort_required.toUpperCase()} EFFORT
                        </span>
                        <span className="text-sm text-gray-600 capitalize">
                          {recommendation.category}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {recommendation.title}
                      </h3>
                      
                      <p className="text-gray-600 mb-3">
                        {recommendation.description}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Impact Score: {recommendation.impact_score}/10</span>
                        <span>Estimated Savings: {recommendation.estimated_savings}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => markAsImplemented(recommendation.id)}
                      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors"
                      aria-label="Mark as implemented"
                    >
                      Implement
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceOptimizer;
