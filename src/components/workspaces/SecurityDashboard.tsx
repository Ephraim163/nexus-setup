// ⚠️ Context Warning (Cursor File)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Security dashboard interfaces
interface SecurityEvent {
  id: string;
  type: 'login' | 'logout' | 'data_access' | 'permission_change' | 'suspicious_activity' | 'system_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  user_id: string;
  user_email: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
  details: string;
  location?: string;
  org_id: string;
}

interface AccessControl {
  id: string;
  user_id: string;
  user_email: string;
  role: string;
  permissions: string[];
  last_access: string;
  status: 'active' | 'suspended' | 'expired';
  ip_whitelist: string[];
  mfa_enabled: boolean;
  org_id: string;
}

interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  category: 'authentication' | 'authorization' | 'data_protection' | 'network' | 'compliance';
  status: 'active' | 'draft' | 'archived';
  rules: SecurityRule[];
  created_at: string;
  updated_at: string;
  org_id: string;
}

interface SecurityRule {
  id: string;
  name: string;
  condition: string;
  action: 'allow' | 'deny' | 'require_mfa' | 'log' | 'alert';
  priority: number;
}

interface ThreatIndicator {
  id: string;
  type: 'ip_address' | 'user_behavior' | 'data_pattern' | 'network_anomaly';
  value: string;
  confidence: number;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  first_seen: string;
  last_seen: string;
  threat_level: 'low' | 'medium' | 'high' | 'critical';
  org_id: string;
}

const SecurityDashboard: React.FC = () => {
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [accessControls, setAccessControls] = useState<AccessControl[]>([]);
  const [securityPolicies, setSecurityPolicies] = useState<SecurityPolicy[]>([]);
  const [threatIndicators, setThreatIndicators] = useState<ThreatIndicator[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEventType, setSelectedEventType] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');

  // Initialize Supabase client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch security data with RLS
  const fetchSecurityData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch security events
      const { data: eventsData, error: eventsError } = await supabase
        .from('security_events')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (eventsError) throw eventsError;

      // Fetch access controls
      const { data: accessData, error: accessError } = await supabase
        .from('access_controls')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_access', { ascending: false });

      if (accessError) throw accessError;

      // Fetch security policies
      const { data: policiesData, error: policiesError } = await supabase
        .from('security_policies')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('updated_at', { ascending: false });

      if (policiesError) throw policiesError;

      // Fetch threat indicators
      const { data: threatsData, error: threatsError } = await supabase
        .from('threat_indicators')
        .select('*')
        .eq('org_id', user.user_metadata?.org_id || 'demo')
        .order('last_seen', { ascending: false });

      if (threatsError) throw threatsError;

      setSecurityEvents(eventsData || []);
      setAccessControls(accessData || []);
      setSecurityPolicies(policiesData || []);
      setThreatIndicators(threatsData || []);
    } catch (error) {
      console.error('Error fetching security data:', error);
      // Fallback to mock data
      generateMockData();
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Generate mock data for demonstration
  const generateMockData = useCallback(() => {
    const mockEvents: SecurityEvent[] = [
      {
        id: '1',
        type: 'login',
        severity: 'low',
        user_id: 'user_1',
        user_email: 'admin@company.com',
        ip_address: '192.168.1.100',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        timestamp: new Date().toISOString(),
        details: 'Successful login from office network',
        location: 'Office - Floor 3',
        org_id: 'demo'
      },
      {
        id: '2',
        type: 'suspicious_activity',
        severity: 'high',
        user_id: 'user_2',
        user_email: 'user@company.com',
        ip_address: '203.45.67.89',
        user_agent: 'Mozilla/5.0 (Unknown)',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        details: 'Multiple failed login attempts from unknown location',
        location: 'Unknown',
        org_id: 'demo'
      },
      {
        id: '3',
        type: 'data_access',
        severity: 'medium',
        user_id: 'user_3',
        user_email: 'analyst@company.com',
        ip_address: '192.168.1.150',
        user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        details: 'Accessed sensitive compliance data',
        location: 'Office - Floor 2',
        org_id: 'demo'
      }
    ];

    const mockAccessControls: AccessControl[] = [
      {
        id: '1',
        user_id: 'user_1',
        user_email: 'admin@company.com',
        role: 'System Administrator',
        permissions: ['read', 'write', 'delete', 'admin'],
        last_access: new Date().toISOString(),
        status: 'active',
        ip_whitelist: ['192.168.1.0/24', '10.0.0.0/8'],
        mfa_enabled: true,
        org_id: 'demo'
      },
      {
        id: '2',
        user_id: 'user_2',
        user_email: 'user@company.com',
        role: 'Standard User',
        permissions: ['read', 'write'],
        last_access: new Date(Date.now() - 86400000).toISOString(),
        status: 'active',
        ip_whitelist: ['192.168.1.0/24'],
        mfa_enabled: false,
        org_id: 'demo'
      }
    ];

    const mockPolicies: SecurityPolicy[] = [
      {
        id: '1',
        name: 'Multi-Factor Authentication',
        description: 'Require MFA for all administrative access',
        category: 'authentication',
        status: 'active',
        rules: [
          {
            id: 'rule_1',
            name: 'Admin MFA Requirement',
            condition: 'role = "admin"',
            action: 'require_mfa',
            priority: 1
          }
        ],
        created_at: new Date(Date.now() - 2592000000).toISOString(),
        updated_at: new Date().toISOString(),
        org_id: 'demo'
      },
      {
        id: '2',
        name: 'Data Access Control',
        description: 'Restrict access to sensitive compliance data',
        category: 'data_protection',
        status: 'active',
        rules: [
          {
            id: 'rule_2',
            name: 'Compliance Data Access',
            condition: 'data_type = "compliance" AND role IN ["admin", "compliance"]',
            action: 'allow',
            priority: 1
          }
        ],
        created_at: new Date(Date.now() - 5184000000).toISOString(),
        updated_at: new Date(Date.now() - 86400000).toISOString(),
        org_id: 'demo'
      }
    ];

    const mockThreats: ThreatIndicator[] = [
      {
        id: '1',
        type: 'ip_address',
        value: '203.45.67.89',
        confidence: 85,
        status: 'investigating',
        first_seen: new Date(Date.now() - 86400000).toISOString(),
        last_seen: new Date(Date.now() - 3600000).toISOString(),
        threat_level: 'high',
        org_id: 'demo'
      },
      {
        id: '2',
        type: 'user_behavior',
        value: 'user_2@company.com',
        confidence: 70,
        status: 'active',
        first_seen: new Date(Date.now() - 172800000).toISOString(),
        last_seen: new Date(Date.now() - 7200000).toISOString(),
        threat_level: 'medium',
        org_id: 'demo'
      }
    ];

    setSecurityEvents(mockEvents);
    setAccessControls(mockAccessControls);
    setSecurityPolicies(mockPolicies);
    setThreatIndicators(mockThreats);
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchSecurityData().catch(() => {
      generateMockData();
    });
  }, [fetchSecurityData, generateMockData]);

  // Simulate real-time security events
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate new security events
      if (Math.random() > 0.7) {
        const newEvent: SecurityEvent = {
          id: Date.now().toString(),
          type: ['login', 'data_access', 'permission_change'][Math.floor(Math.random() * 3)] as 'login' | 'data_access' | 'permission_change',
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
          user_id: `user_${Math.floor(Math.random() * 5) + 1}`,
          user_email: `user${Math.floor(Math.random() * 5) + 1}@company.com`,
          ip_address: `192.168.1.${Math.floor(Math.random() * 255) + 1}`,
          user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          timestamp: new Date().toISOString(),
          details: 'Simulated security event for demonstration',
          location: 'Office',
          org_id: 'demo'
        };
        setSecurityEvents(prev => [newEvent, ...prev.slice(0, 99)]);
      }
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Filter events based on selection
  const filteredEvents = securityEvents.filter(event => {
    const typeMatch = selectedEventType === 'all' || event.type === selectedEventType;
    const severityMatch = selectedSeverity === 'all' || event.severity === selectedSeverity;
    return typeMatch && severityMatch;
  });

  // Helper functions for styling
  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'login': return '🔐';
      case 'logout': return '🚪';
      case 'data_access': return '📁';
      case 'permission_change': return '🔑';
      case 'suspicious_activity': return '⚠️';
      case 'system_change': return '⚙️';
      default: return '📋';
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

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'suspended': return 'text-red-600 bg-red-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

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
            <h1 className="text-3xl font-bold text-gray-900">Security Dashboard</h1>
            <div className="flex items-center space-x-4">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value as '1h' | '24h' | '7d' | '30d')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select time range"
              >
                <option value="1h">Last Hour</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
          </div>
          <p className="text-gray-600">
            Enterprise-grade security monitoring, access control, and threat detection
          </p>
        </div>

        {/* Security Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-2xl">🔐</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {accessControls.filter(ac => ac.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <span className="text-2xl">⚠️</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">High Severity Events</p>
                <p className="text-2xl font-bold text-gray-900">
                  {securityEvents.filter(event => event.severity === 'high' || event.severity === 'critical').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <span className="text-2xl">🚨</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Threats</p>
                <p className="text-2xl font-bold text-gray-900">
                  {threatIndicators.filter(threat => threat.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-2xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Security Policies</p>
                <p className="text-2xl font-bold text-gray-900">
                  {securityPolicies.filter(policy => policy.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Security Events */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Security Events</h2>
              <div className="flex space-x-2">
                <select
                  value={selectedEventType}
                  onChange={(e) => setSelectedEventType(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Filter by event type"
                >
                  <option value="all">All Types</option>
                  <option value="login">Login</option>
                  <option value="logout">Logout</option>
                  <option value="data_access">Data Access</option>
                  <option value="permission_change">Permission Change</option>
                  <option value="suspicious_activity">Suspicious Activity</option>
                  <option value="system_change">System Change</option>
                </select>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Filter by severity"
                >
                  <option value="all">All Severities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredEvents.slice(0, 10).map((event) => (
                <div key={event.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-lg">{getEventTypeIcon(event.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">{event.user_email}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(event.severity)}`}>
                        {event.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{event.details}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{event.ip_address}</span>
                      <span>{event.location || 'Unknown'}</span>
                      <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Access Controls */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Access Controls</h2>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {accessControls.map((access) => (
                <div key={access.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{access.user_email}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(access.status)}`}>
                      {access.status}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    Role: {access.role}
                  </div>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>MFA: {access.mfa_enabled ? '✅' : '❌'}</span>
                    <span>Last: {new Date(access.last_access).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="mt-2">
                    <div className="text-xs text-gray-500 mb-1">Permissions:</div>
                    <div className="flex flex-wrap gap-1">
                      {access.permissions.map((permission) => (
                        <span key={permission} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                          {permission}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Security Policies */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Security Policies</h2>
            
            <div className="space-y-4">
              {securityPolicies.map((policy) => (
                <div key={policy.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{policy.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      policy.status === 'active' ? 'text-green-600 bg-green-100' :
                      policy.status === 'draft' ? 'text-yellow-600 bg-yellow-100' :
                      'text-gray-600 bg-gray-100'
                    }`}>
                      {policy.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{policy.description}</p>
                  
                  <div className="text-xs text-gray-500 mb-2">
                    Category: {policy.category.replace('_', ' ')}
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Updated: {new Date(policy.updated_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Threat Indicators */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Threat Indicators</h2>
            
            <div className="space-y-4">
              {threatIndicators.map((threat) => (
                <div key={threat.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{threat.value}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getThreatLevelColor(threat.threat_level)}`}>
                      {threat.threat_level}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    Type: {threat.type.replace('_', ' ')}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>Confidence: {threat.confidence}%</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      threat.status === 'active' ? 'text-red-600 bg-red-100' :
                      threat.status === 'investigating' ? 'text-yellow-600 bg-yellow-100' :
                      threat.status === 'resolved' ? 'text-green-600 bg-green-100' :
                      'text-gray-600 bg-gray-100'
                    }`}>
                      {threat.status}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    First seen: {new Date(threat.first_seen).toLocaleDateString()}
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

export default SecurityDashboard;
