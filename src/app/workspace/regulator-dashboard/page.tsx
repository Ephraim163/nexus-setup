'use client'

import { useState } from 'react'

interface ComplianceMetric {
  id: string
  metric_name: string
  current_value: number
  target_value: number
  unit: string
  status: 'compliant' | 'warning' | 'non_compliant'
  trend: 'up' | 'down' | 'stable'
  last_updated: string
}

interface AuditRecord {
  id: string
  audit_type: 'scheduled' | 'surprise' | 'follow_up'
  aircraft_tail: string
  maintenance_bay: string
  inspector: string
  start_time: string
  end_time: string
  status: 'in_progress' | 'completed' | 'failed'
  findings: string[]
  compliance_score: number
  next_audit_date: string
}

interface RegulatoryUpdate {
  id: string
  authority: 'FAA' | 'EASA' | 'ICAO' | 'Local'
  regulation: string
  description: string
  effective_date: string
  compliance_deadline: string
  impact_level: 'low' | 'medium' | 'high' | 'critical'
  status: 'pending' | 'implemented' | 'overdue'
}

export default function RegulatorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')

  // Mock data for compliance metrics
  const complianceMetrics: ComplianceMetric[] = [
    {
      id: '1',
      metric_name: 'Overall Compliance Score',
      current_value: 94.2,
      target_value: 95.0,
      unit: '%',
      status: 'warning',
      trend: 'up',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '2',
      metric_name: 'Documentation Completeness',
      current_value: 98.5,
      target_value: 100.0,
      unit: '%',
      status: 'compliant',
      trend: 'stable',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '3',
      metric_name: 'Tool Calibration Compliance',
      current_value: 100.0,
      target_value: 100.0,
      unit: '%',
      status: 'compliant',
      trend: 'stable',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '4',
      metric_name: 'Staff Qualification Rate',
      current_value: 92.1,
      target_value: 95.0,
      unit: '%',
      status: 'warning',
      trend: 'up',
      last_updated: '2025-01-26T10:00:00Z'
    }
  ]

  // Mock data for audit records
  const auditRecords: AuditRecord[] = [
    {
      id: '1',
      audit_type: 'scheduled',
      aircraft_tail: 'A6-ABC',
      maintenance_bay: 'Bay 1',
      inspector: 'John Smith',
      start_time: '2025-01-26T08:00:00Z',
      end_time: '2025-01-26T12:00:00Z',
      status: 'completed',
      findings: ['Minor documentation gap in work order WO-2025-001', 'Tool calibration records up to date'],
      compliance_score: 96.5,
      next_audit_date: '2025-01-26T08:00:00Z'
    },
    {
      id: '2',
      audit_type: 'surprise',
      aircraft_tail: 'A6-DEF',
      maintenance_bay: 'Bay 2',
      inspector: 'Sarah Johnson',
      start_time: '2025-01-25T14:00:00Z',
      end_time: '2025-01-25T16:00:00Z',
      status: 'completed',
      findings: ['All procedures followed correctly', 'Safety protocols properly implemented'],
      compliance_score: 100.0,
      next_audit_date: '2025-01-25T14:00:00Z'
    }
  ]

  // Mock data for regulatory updates
  const regulatoryUpdates: RegulatoryUpdate[] = [
    {
      id: '1',
      authority: 'FAA',
      regulation: 'AC 120-16F',
      description: 'Updated guidance on aircraft maintenance documentation requirements',
      effective_date: '2025-02-01',
      compliance_deadline: '2025-05-01',
      impact_level: 'medium',
      status: 'pending'
    },
    {
      id: '2',
      authority: 'EASA',
      regulation: 'AMC 145.A.25',
      description: 'New requirements for tool calibration and verification',
      effective_date: '2025-03-15',
      compliance_deadline: '2025-06-15',
      impact_level: 'high',
      status: 'pending'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'warning':
        return 'bg-yellow-100 text-yellow-800'
      case 'non_compliant':
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical':
        return 'bg-red-100 text-red-800'
      case 'high':
        return 'bg-orange-100 text-orange-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Regulator Dashboard</h1>
          <p className="text-gray-600">Real-time compliance monitoring and regulatory oversight</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 text-blue-600">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-blue-600">FAA/EASA Compliant</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'compliance', 'audits', 'regulations'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Compliance Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {complianceMetrics.map((metric) => (
              <div key={metric.id} className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-900">
                    {metric.metric_name}
                  </h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                    {metric.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{metric.current_value}{metric.unit}</div>
                <p className="text-xs text-gray-500 mt-1">
                  Target: {metric.target_value}{metric.unit}
                </p>
                <div className="flex items-center mt-3">
                  <div className={`h-4 w-4 mr-2 ${
                    metric.trend === 'up' ? 'text-green-600' : 
                    metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <span className="text-xs text-gray-500">
                    {metric.trend === 'up' ? 'Improving' : 
                     metric.trend === 'down' ? 'Declining' : 'Stable'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quick Actions</h3>
            <p className="text-sm text-gray-600 mb-4">Common regulatory tasks and reports</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Generate Report</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Issue Notice</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Approve Action</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Schedule Audit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'compliance' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Compliance Details</h3>
            <p className="text-sm text-gray-600 mb-4">Detailed breakdown of compliance metrics by category</p>
            <div className="space-y-4">
              {complianceMetrics.map((metric) => (
                <div key={metric.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <div className="h-5 w-5 text-blue-600">
                        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{metric.metric_name}</h4>
                      <p className="text-sm text-gray-500">
                        Last updated: {new Date(metric.last_updated).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">{metric.current_value}{metric.unit}</div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                      {metric.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audits' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Audit Records</h3>
            <p className="text-sm text-gray-600 mb-4">Recent and scheduled audit activities</p>
            <div className="space-y-4">
              {auditRecords.map((audit) => (
                <div key={audit.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                        {audit.audit_type.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                        {audit.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-gray-900">{audit.compliance_score}%</div>
                      <div className="text-sm text-gray-500">Compliance Score</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <div className="text-sm font-medium text-gray-500">Aircraft</div>
                      <div className="font-medium text-gray-900">{audit.aircraft_tail}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Maintenance Bay</div>
                      <div className="font-medium text-gray-900">{audit.maintenance_bay}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Inspector</div>
                      <div className="font-medium text-gray-900">{audit.inspector}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Next Audit</div>
                      <div className="font-medium text-gray-900">
                        {new Date(audit.next_audit_date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {audit.findings.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-gray-500 mb-2">Findings:</div>
                      <ul className="list-disc list-inside space-y-1">
                        {audit.findings.map((finding, index) => (
                          <li key={index} className="text-sm text-gray-700">{finding}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'regulations' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Regulatory Updates</h3>
            <p className="text-sm text-gray-600 mb-4">Latest regulatory changes and compliance deadlines</p>
            <div className="space-y-4">
              {regulatoryUpdates.map((update) => (
                <div key={update.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {update.authority}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getImpactColor(update.impact_level)}`}>
                        {update.impact_level} Impact
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(update.status)}`}>
                        {update.status}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">Effective Date</div>
                      <div className="font-medium text-gray-900">{update.effective_date}</div>
                    </div>
                  </div>
                  
                  <h4 className="font-semibold text-lg text-gray-900 mb-2">{update.regulation}</h4>
                  <p className="text-gray-700 mb-3">{update.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-medium text-gray-500">Compliance Deadline</div>
                      <div className="font-medium text-gray-900">{update.compliance_deadline}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Days Remaining</div>
                      <div className="font-medium text-gray-900">
                        {Math.ceil((new Date(update.compliance_deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
