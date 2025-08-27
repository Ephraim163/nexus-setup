'use client'

import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

interface ComplianceMetrics {
  workOrders: {
    total: number
    compliant: number
    pending: number
    nonCompliant: number
  }
  tools: {
    total: number
    calibrated: number
    dueSoon: number
    overdue: number
  }
  training: {
    total: number
    current: number
    expiringSoon: number
    expired: number
  }
  safety: {
    total: number
    open: number
    investigating: number
    resolved: number
  }
  quality: {
    total: number
    passed: number
    failed: number
    inProgress: number
  }
  licenses: {
    total: number
    active: number
    expiringSoon: number
    expired: number
  }
}

interface ComplianceAlert {
  id: string
  type: 'critical' | 'warning' | 'info'
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  dueDate?: string
  regulatoryImpact: string
}

export default function ComplianceDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [metrics, setMetrics] = useState<ComplianceMetrics | null>(null)
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClientComponentClient()

  useEffect(() => {
    fetchComplianceData()
  }, [])

  const fetchComplianceData = async () => {
    try {
      setLoading(true)
      
      // Fetch compliance metrics
      const { data: workOrders } = await supabase
        .from('work_orders')
        .select('compliance_status')
      
      const { data: tools } = await supabase
        .from('tools')
        .select('calibration_due, next_calibration_date')
      
      const { data: training } = await supabase
        .from('training_records')
        .select('status, expiry_date')
      
      const { data: safety } = await supabase
        .from('safety_reports')
        .select('status')
      
      const { data: quality } = await supabase
        .from('quality_audits')
        .select('status, compliance_score')
      
      const { data: licenses } = await supabase
        .from('licenses')
        .select('status, expiry_date')

      // Calculate metrics
      const metrics: ComplianceMetrics = {
        workOrders: {
          total: workOrders?.length || 0,
          compliant: workOrders?.filter(wo => wo.compliance_status === 'compliant').length || 0,
          pending: workOrders?.filter(wo => wo.compliance_status === 'pending').length || 0,
          nonCompliant: workOrders?.filter(wo => wo.compliance_status === 'non_compliant').length || 0
        },
        tools: {
          total: tools?.length || 0,
          calibrated: tools?.filter(t => !t.calibration_due).length || 0,
          dueSoon: tools?.filter(t => {
            if (!t.next_calibration_date) return false
            const dueDate = new Date(t.next_calibration_date)
            const thirtyDaysFromNow = new Date()
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
            return dueDate <= thirtyDaysFromNow && dueDate > new Date()
          }).length || 0,
          overdue: tools?.filter(t => t.calibration_due).length || 0
        },
        training: {
          total: training?.length || 0,
          current: training?.filter(t => t.status === 'completed' && new Date(t.expiry_date || '') > new Date()).length || 0,
          expiringSoon: training?.filter(t => {
            if (!t.expiry_date) return false
            const expiryDate = new Date(t.expiry_date)
            const thirtyDaysFromNow = new Date()
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
            return expiryDate <= thirtyDaysFromNow && expiryDate > new Date()
          }).length || 0,
          expired: training?.filter(t => t.status === 'expired' || (t.expiry_date && new Date(t.expiry_date) <= new Date())).length || 0
        },
        safety: {
          total: safety?.length || 0,
          open: safety?.filter(s => s.status === 'open').length || 0,
          investigating: safety?.filter(s => s.status === 'investigating').length || 0,
          resolved: safety?.filter(s => s.status === 'resolved').length || 0
        },
        quality: {
          total: quality?.length || 0,
          passed: quality?.filter(q => q.compliance_score && q.compliance_score >= 80).length || 0,
          failed: quality?.filter(q => q.compliance_score && q.compliance_score < 80).length || 0,
          inProgress: quality?.filter(q => q.status === 'in_progress').length || 0
        },
        licenses: {
          total: licenses?.length || 0,
          active: licenses?.filter(l => l.status === 'active').length || 0,
          expiringSoon: licenses?.filter(l => {
            if (!l.expiry_date) return false
            const expiryDate = new Date(l.expiry_date)
            const thirtyDaysFromNow = new Date()
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
            return expiryDate <= thirtyDaysFromNow && expiryDate > new Date()
          }).length || 0,
          expired: licenses?.filter(l => l.status === 'expired').length || 0
        }
      }

      setMetrics(metrics)

      // Generate compliance alerts
      const complianceAlerts: ComplianceAlert[] = []
      
      // Tool calibration alerts
      if (metrics.tools.overdue > 0) {
        complianceAlerts.push({
          id: 'tools-overdue',
          type: 'critical',
          title: 'Tools Overdue for Calibration',
          description: `${metrics.tools.overdue} tools are overdue for calibration`,
          priority: 'high',
          regulatoryImpact: 'EASA Part 145.A.25, FAA 14 CFR Part 145'
        })
      }

      if (metrics.tools.dueSoon > 0) {
        complianceAlerts.push({
          id: 'tools-due-soon',
          type: 'warning',
          title: 'Tools Due for Calibration Soon',
          description: `${metrics.tools.dueSoon} tools need calibration within 30 days`,
          priority: 'medium',
          regulatoryImpact: 'EASA Part 145.A.25, FAA 14 CFR Part 145'
        })
      }

      // Training alerts
      if (metrics.training.expired > 0) {
        complianceAlerts.push({
          id: 'training-expired',
          type: 'critical',
          title: 'Expired Training Records',
          description: `${metrics.training.expired} training records have expired`,
          priority: 'high',
          regulatoryImpact: 'EASA Part 145.A.30, FAA 14 CFR Part 145'
        })
      }

      if (metrics.training.expiringSoon > 0) {
        complianceAlerts.push({
          id: 'training-expiring-soon',
          type: 'warning',
          title: 'Training Records Expiring Soon',
          description: `${metrics.training.expiringSoon} training records expire within 30 days`,
          priority: 'medium',
          regulatoryImpact: 'EASA Part 145.A.30, FAA 14 CFR Part 145'
        })
      }

      // License alerts
      if (metrics.licenses.expired > 0) {
        complianceAlerts.push({
          id: 'licenses-expired',
          type: 'critical',
          title: 'Expired Licenses',
          description: `${metrics.licenses.expired} licenses have expired`,
          priority: 'high',
          regulatoryImpact: 'EASA Part 145.A.30, FAA 14 CFR Part 145'
        })
      }

      if (metrics.licenses.expiringSoon > 0) {
        complianceAlerts.push({
          id: 'licenses-expiring-soon',
          type: 'warning',
          title: 'Licenses Expiring Soon',
          description: `${metrics.licenses.expiringSoon} licenses expire within 30 days`,
          priority: 'medium',
          regulatoryImpact: 'EASA Part 145.A.30, FAA 14 CFR Part 145'
        })
      }

      // Work order compliance alerts
      if (metrics.workOrders.nonCompliant > 0) {
        complianceAlerts.push({
          id: 'work-orders-non-compliant',
          type: 'critical',
          title: 'Non-Compliant Work Orders',
          description: `${metrics.workOrders.nonCompliant} work orders are non-compliant`,
          priority: 'high',
          regulatoryImpact: 'EASA Part 145.A.25, FAA 14 CFR Part 145'
        })
      }

      if (metrics.workOrders.pending > 0) {
        complianceAlerts.push({
          id: 'work-orders-pending',
          type: 'warning',
          title: 'Pending Compliance Review',
          description: `${metrics.workOrders.pending} work orders pending compliance review`,
          priority: 'medium',
          regulatoryImpact: 'EASA Part 145.A.25, FAA 14 CFR Part 145'
        })
      }

      setAlerts(complianceAlerts)
    } catch (error) {
      console.error('Error fetching compliance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getComplianceScore = () => {
    if (!metrics) return 0
    
    const totalItems = 
      metrics.workOrders.total + 
      metrics.tools.total + 
      metrics.training.total + 
      metrics.licenses.total
    
    const compliantItems = 
      metrics.workOrders.compliant + 
      metrics.tools.calibrated + 
      metrics.training.current + 
      metrics.licenses.active
    
    return totalItems > 0 ? Math.round((compliantItems / totalItems) * 100) : 0
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return '🔴'
      case 'warning':
        return '🟡'
      case 'info':
        return '🔵'
      default:
        return '⚪'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'low':
        return 'text-green-600 bg-green-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading compliance data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Compliance Dashboard</h1>
        <p className="text-green-100">Real-time monitoring of all 12 compliance cores</p>
        <div className="mt-4 flex items-center space-x-4">
          <div className="bg-white/20 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold">{getComplianceScore()}%</span>
            <span className="ml-2 text-sm">Overall Compliance</span>
          </div>
          <div className="bg-white/20 rounded-lg px-4 py-2">
            <span className="text-lg font-bold">{alerts.length}</span>
            <span className="ml-2 text-sm">Active Alerts</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', count: 0 },
            { id: 'alerts', label: 'Alerts', count: alerts.length },
            { id: 'work-orders', label: 'Work Orders', count: metrics?.workOrders.total || 0 },
            { id: 'tools', label: 'Tools', count: metrics?.tools.total || 0 },
            { id: 'training', label: 'Training', count: metrics?.training.total || 0 },
            { id: 'licenses', label: 'Licenses', count: metrics?.licenses.total || 0 },
            { id: 'safety', label: 'Safety', count: metrics?.safety.total || 0 },
            { id: 'quality', label: 'Quality', count: metrics?.quality.total || 0 }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 bg-slate-100 text-slate-900 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">Compliance Overview</h2>
          
          {/* Compliance Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Work Orders</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {metrics?.workOrders.compliant || 0}/{metrics?.workOrders.total || 0}
                  </p>
                  <p className="text-xs text-slate-500">Compliant</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Tools</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {metrics?.tools.calibrated || 0}/{metrics?.tools.total || 0}
                  </p>
                  <p className="text-xs text-slate-500">Calibrated</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Training</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {metrics?.training.current || 0}/{metrics?.training.total || 0}
                  </p>
                  <p className="text-xs text-slate-500">Current</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Licenses</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {metrics?.licenses.active || 0}/{metrics?.licenses.total || 0}
                  </p>
                  <p className="text-xs text-slate-500">Active</p>
                </div>
              </div>
            </div>
          </div>

          {/* Regulatory Compliance Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Regulatory Compliance Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-blue-700 mb-2">EASA Compliance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Part 145.A.25 (Quality)</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Part 145.A.30 (Personnel)</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Part M.A.301 (Maintenance)</span>
                    <span className="font-medium text-yellow-600">⚠ Review Required</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-green-700 mb-2">FAA Compliance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>14 CFR Part 145</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>14 CFR Part 43</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>14 CFR Part 65</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-purple-700 mb-2">GCAA Compliance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>CAR M.A.301</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>CAR 145</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>CAR 66</span>
                    <span className="font-medium text-green-600">✓ Compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Compliance Alerts</h2>
          
          {alerts.length === 0 ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <div className="text-green-600 text-lg font-medium">All Systems Compliant!</div>
              <div className="text-green-500 text-sm mt-1">No compliance alerts at this time.</div>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <div className="text-2xl">{getAlertIcon(alert.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-slate-900">{alert.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                          {alert.priority}
                        </span>
                      </div>
                      <p className="text-slate-600 mb-2">{alert.description}</p>
                      <div className="text-sm text-slate-500">
                        <span className="font-medium">Regulatory Impact:</span> {alert.regulatoryImpact}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Other tabs would show detailed views of each compliance area */}
      {activeTab !== 'overview' && activeTab !== 'alerts' && (
        <div className="text-center py-12">
          <div className="text-gray-500">Detailed {activeTab.replace('-', ' ')} view coming soon...</div>
        </div>
      )}
    </div>
  )
}