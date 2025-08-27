'use client'

import { useState } from 'react'

interface QualityMetric {
  id: string
  metric_name: string
  current_value: number
  target_value: number
  unit: string
  status: 'compliant' | 'warning' | 'non_compliant'
  trend: 'up' | 'down' | 'stable'
  last_updated: string
}

interface QualityAudit {
  id: string
  audit_type: 'internal' | 'external' | 'regulatory' | 'supplier'
  aircraft_tail: string
  maintenance_bay: string
  inspector: string
  start_time: string
  end_time: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'failed'
  findings: string[]
  compliance_score: number
  next_audit_date: string
  priority: 'low' | 'medium' | 'high' | 'critical'
}

interface QualityIssue {
  id: string
  issue_type: 'documentation' | 'procedure' | 'training' | 'equipment' | 'safety'
  title: string
  description: string
  reported_by: string
  reported_date: string
  status: 'open' | 'investigating' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  assigned_to: string
  due_date: string
}

export default function QualityOffice() {
  const [activeTab, setActiveTab] = useState('overview')

  // Mock data for quality metrics
  const qualityMetrics: QualityMetric[] = [
    {
      id: '1',
      metric_name: 'Overall Quality Score',
      current_value: 96.8,
      target_value: 95.0,
      unit: '%',
      status: 'compliant',
      trend: 'up',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '2',
      metric_name: 'Documentation Accuracy',
      current_value: 98.2,
      target_value: 98.0,
      unit: '%',
      status: 'compliant',
      trend: 'stable',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '3',
      metric_name: 'Procedure Compliance',
      current_value: 94.5,
      target_value: 95.0,
      unit: '%',
      status: 'warning',
      trend: 'up',
      last_updated: '2025-01-26T10:00:00Z'
    },
    {
      id: '4',
      metric_name: 'Training Completion',
      current_value: 100.0,
      target_value: 100.0,
      unit: '%',
      status: 'compliant',
      trend: 'stable',
      last_updated: '2025-01-26T10:00:00Z'
    }
  ]

  // Mock data for quality audits
  const qualityAudits: QualityAudit[] = [
    {
      id: '1',
      audit_type: 'internal',
      aircraft_tail: 'A6-ABC',
      maintenance_bay: 'Bay 1',
      inspector: 'Mike Johnson',
      start_time: '2025-01-26T08:00:00Z',
      end_time: '2025-01-26T12:00:00Z',
      status: 'completed',
      findings: ['Minor documentation gap in work order WO-2025-001', 'Tool calibration records up to date'],
      compliance_score: 96.5,
      next_audit_date: '2025-04-26T08:00:00Z',
      priority: 'medium'
    },
    {
      id: '2',
      audit_type: 'regulatory',
      aircraft_tail: 'A6-DEF',
      maintenance_bay: 'Bay 2',
      inspector: 'Sarah Williams',
      start_time: '2025-01-25T14:00:00Z',
      end_time: '2025-01-25T16:00:00Z',
      status: 'completed',
      findings: ['All procedures followed correctly', 'Safety protocols properly implemented'],
      compliance_score: 100.0,
      next_audit_date: '2025-04-25T14:00:00Z',
      priority: 'high'
    },
    {
      id: '3',
      audit_type: 'supplier',
      aircraft_tail: 'N/A',
      maintenance_bay: 'N/A',
      inspector: 'David Chen',
      start_time: '2025-01-24T09:00:00Z',
      end_time: '2025-01-24T11:00:00Z',
      status: 'scheduled',
      findings: [],
      compliance_score: 0,
      next_audit_date: '2025-01-24T09:00:00Z',
      priority: 'low'
    }
  ]

  // Mock data for quality issues
  const qualityIssues: QualityIssue[] = [
    {
      id: '1',
      issue_type: 'documentation',
      title: 'Incomplete Work Order Documentation',
      description: 'Work order WO-2025-001 missing required photos and technician signatures',
      reported_by: 'John Smith',
      reported_date: '2025-01-26T09:00:00Z',
      status: 'investigating',
      priority: 'high',
      assigned_to: 'Quality Team',
      due_date: '2025-01-28T17:00:00Z'
    },
    {
      id: '2',
      issue_type: 'procedure',
      title: 'Tool Calibration Procedure Update Needed',
      description: 'Current tool calibration procedure does not align with latest FAA requirements',
      reported_by: 'Lisa Rodriguez',
      reported_date: '2025-01-25T14:30:00Z',
      status: 'open',
      priority: 'medium',
      assigned_to: 'Engineering Team',
      due_date: '2025-02-15T17:00:00Z'
    },
    {
      id: '3',
      issue_type: 'training',
      title: 'New Technician Training Required',
      description: 'Two new technicians need safety training before working on aircraft',
      reported_by: 'HR Department',
      reported_date: '2025-01-24T11:00:00Z',
      status: 'open',
      priority: 'medium',
      assigned_to: 'Training Coordinator',
      due_date: '2025-01-31T17:00:00Z'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'completed':
      case 'resolved':
        return 'bg-green-100 text-green-800'
      case 'warning':
      case 'investigating':
        return 'bg-yellow-100 text-yellow-800'
      case 'non_compliant':
      case 'failed':
        return 'bg-red-100 text-red-800'
      case 'scheduled':
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'open':
        return 'bg-orange-100 text-orange-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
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

  const getIssueTypeIcon = (type: string) => {
    switch (type) {
      case 'documentation':
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      case 'procedure':
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        )
      case 'training':
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        )
      case 'equipment':
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        )
      case 'safety':
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        )
      default:
        return (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quality Office</h1>
          <p className="text-gray-600">Quality assurance, audits, and compliance management</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 text-green-600">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-green-600">Quality Assured</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'audits', 'issues', 'reports'].map((tab) => (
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
          {/* Quality Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {qualityMetrics.map((metric) => (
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
            <p className="text-sm text-gray-600 mb-4">Common quality management tasks</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Schedule Audit</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Create Report</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Report Issue</span>
              </button>
              <button className="h-20 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 mb-2 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm text-gray-700">Approve Action</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audits' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quality Audits</h3>
            <p className="text-sm text-gray-600 mb-4">Recent and scheduled audit activities</p>
            <div className="space-y-4">
              {qualityAudits.map((audit) => (
                <div key={audit.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                        {audit.audit_type.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                        {audit.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(audit.priority)}`}>
                        {audit.priority} Priority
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

      {activeTab === 'issues' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quality Issues</h3>
            <p className="text-sm text-gray-600 mb-4">Open and resolved quality issues</p>
            <div className="space-y-4">
              {qualityIssues.map((issue) => (
                <div key={issue.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <div className="h-5 w-5 text-gray-600">
                          {getIssueTypeIcon(issue.issue_type)}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg text-gray-900">{issue.title}</h4>
                        <p className="text-sm text-gray-500">
                          Reported by {issue.reported_by} on {new Date(issue.reported_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                        {issue.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                        {issue.priority} Priority
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{issue.description}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm font-medium text-gray-500">Assigned To</div>
                      <div className="font-medium text-gray-900">{issue.assigned_to}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Due Date</div>
                      <div className="font-medium text-gray-900">
                        {new Date(issue.due_date).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Days Remaining</div>
                      <div className="font-medium text-gray-900">
                        {Math.ceil((new Date(issue.due_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-500">Issue Type</div>
                      <div className="font-medium capitalize text-gray-900">{issue.issue_type}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Quality Reports</h3>
            <p className="text-sm text-gray-600 mb-4">Generate and view quality reports</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Monthly Quality Report</span>
                <span className="text-xs text-gray-500">Generate monthly quality summary</span>
              </button>
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Compliance Report</span>
                <span className="text-xs text-gray-500">Regulatory compliance status</span>
              </button>
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Issue Summary</span>
                <span className="text-xs text-gray-500">Open and resolved issues</span>
              </button>
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Trend Analysis</span>
                <span className="text-xs text-gray-500">Quality metrics trends</span>
              </button>
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Training Report</span>
                <span className="text-xs text-gray-500">Staff qualification status</span>
              </button>
              <button className="h-32 flex flex-col items-center justify-center border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="h-8 w-8 mb-3 text-gray-600">
                  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Equipment Report</span>
                <span className="text-xs text-gray-500">Tool and equipment status</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
