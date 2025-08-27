'use client'

import { useState } from 'react'

interface Audit {
  id: string
  audit_number: string
  title: string
  type: string
  status: string
  auditor: string
  audit_date: string
  next_audit_date: string
  findings_count: number
  compliance_score: number
  regulatory_standard: string
}

interface NCR {
  id: string
  ncr_number: string
  title: string
  severity: string
  status: string
  department: string
  reported_by: string
  reported_date: string
  due_date: string
  compliance_impact: string
  easa_clause?: string
  faa_clause?: string
  gcaa_clause?: string
}

interface CAPA {
  id: string
  capa_number: string
  title: string
  type: string
  status: string
  priority: string
  assigned_to: string
  due_date: string
  effectiveness_review_date?: string
  related_ncr?: string
}

interface ComplianceMetric {
  id: string
  metric_name: string
  current_value: number
  target_value: number
  unit: string
  trend: 'improving' | 'stable' | 'declining'
  last_updated: string
  regulatory_requirement: string
}

export default function QualityOffice() {
  const [activeTab, setActiveTab] = useState('overview')
  
  // Mock data for demonstration
  const audits: Audit[] = [
    {
      id: '1',
      audit_number: 'AUD-2024-001',
      title: 'Annual EASA Part 145 Compliance Audit',
      type: 'Internal',
      status: 'completed',
      auditor: 'Sarah Chen',
      audit_date: '2024-01-15',
      next_audit_date: '2025-01-15',
      findings_count: 3,
      compliance_score: 92,
      regulatory_standard: 'EASA Part 145'
    },
    {
      id: '2',
      audit_number: 'AUD-2024-002',
      title: 'FAA Repair Station Audit',
      type: 'External',
      status: 'in_progress',
      auditor: 'FAA Inspector',
      audit_date: '2024-01-20',
      next_audit_date: '2024-07-20',
      findings_count: 1,
      compliance_score: 95,
      regulatory_standard: 'FAA Part 145'
    }
  ]

  const ncrs: NCR[] = [
    {
      id: '1',
      ncr_number: 'NCR-2024-001',
      title: 'Incomplete Tool Calibration Records',
      severity: 'medium',
      status: 'open',
      department: 'Tool Crib',
      reported_by: 'Mike Johnson',
      reported_date: '2024-01-25',
      due_date: '2024-02-15',
      compliance_impact: 'EASA Part M.A.301',
      easa_clause: 'Part M.A.301 - Maintenance records',
      faa_clause: 'Part 43.9 - Content, form, and disposition of maintenance records',
      gcaa_clause: 'CAR 145.A.45 - Maintenance records'
    },
    {
      id: '2',
      ncr_number: 'NCR-2024-002',
      title: 'Delayed Aircraft Inspection',
      severity: 'high',
      status: 'investigating',
      department: 'Maintenance',
      reported_by: 'Quality Assurance',
      reported_date: '2024-01-26',
      due_date: '2024-02-10',
      compliance_impact: 'EASA Part M.A.302',
      easa_clause: 'Part M.A.302 - Aircraft continuing airworthiness record system',
      faa_clause: 'Part 91.409 - Inspections',
      gcaa_clause: 'CAR 91.409 - Inspections'
    }
  ]

  const capas: CAPA[] = [
    {
      id: '1',
      capa_number: 'CAPA-2024-001',
      title: 'Implement Digital Tool Tracking System',
      type: 'Preventive',
      status: 'in_progress',
      priority: 'high',
      assigned_to: 'IT Department',
      due_date: '2024-03-15',
      related_ncr: 'NCR-2024-001'
    },
    {
      id: '2',
      capa_number: 'CAPA-2024-002',
      title: 'Enhance Inspection Scheduling Process',
      type: 'Corrective',
      status: 'planned',
      priority: 'medium',
      assigned_to: 'Maintenance Manager',
      due_date: '2024-04-01',
      related_ncr: 'NCR-2024-002'
    }
  ]

  const metrics: ComplianceMetric[] = [
    {
      id: '1',
      metric_name: 'On-Time Maintenance Completion',
      current_value: 94.2,
      target_value: 95.0,
      unit: '%',
      trend: 'improving',
      last_updated: '2024-01-27',
      regulatory_requirement: 'EASA Part M.A.301'
    },
    {
      id: '2',
      metric_name: 'Tool Calibration Compliance',
      current_value: 87.5,
      target_value: 95.0,
      unit: '%',
      trend: 'declining',
      last_updated: '2024-01-27',
      regulatory_requirement: 'EASA Part M.A.302'
    },
    {
      id: '3',
      metric_name: 'Audit Finding Resolution',
      current_value: 91.8,
      target_value: 90.0,
      unit: '%',
      trend: 'improving',
      last_updated: '2024-01-27',
      regulatory_requirement: 'EASA Part 145.A.45'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'planned': return 'text-yellow-600 bg-yellow-100'
      case 'open': return 'text-orange-600 bg-orange-100'
      case 'investigating': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600'
      case 'stable': return 'text-blue-600'
      case 'declining': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '↗'
      case 'stable': return '→'
      case 'declining': return '↘'
      default: return '→'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Quality Office</h1>
        <p className="text-purple-100">Internal Audits, NCR, CAPA & Compliance Metrics</p>
        <div className="mt-4 flex space-x-4 text-sm">
          <div className="bg-purple-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{audits.filter(a => a.status === 'in_progress').length}</span> Active Audits
          </div>
          <div className="bg-purple-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{ncrs.filter(n => n.status === 'open').length}</span> Open NCRs
          </div>
          <div className="bg-purple-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{capas.filter(c => c.status === 'in_progress').length}</span> Active CAPAs
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', count: metrics.length },
            { id: 'audits', label: 'Audits', count: audits.length },
            { id: 'ncrs', label: 'NCRs', count: ncrs.length },
            { id: 'capas', label: 'CAPAs', count: capas.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab.label}
              <span className="ml-2 bg-slate-100 text-slate-900 py-0.5 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">Compliance Overview</h2>
          
          {/* Compliance Metrics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {metrics.map((metric) => (
              <div key={metric.id} className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-slate-600">{metric.metric_name}</h3>
                  <span className={`text-2xl font-bold ${getTrendColor(metric.trend)}`}>
                    {getTrendIcon(metric.trend)}
                  </span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-3xl font-bold text-slate-900">{metric.current_value}</span>
                  <span className="text-sm text-slate-500">{metric.unit}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Target: {metric.target_value}{metric.unit}</span>
                  <span className={`font-medium ${getTrendColor(metric.trend)}`}>
                    {metric.trend}
                  </span>
                </div>
                <div className="mt-3 text-xs text-slate-500">
                  {metric.regulatory_requirement}
                </div>
              </div>
            ))}
          </div>

          {/* Regulatory Compliance Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Regulatory Compliance Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">EASA</div>
                <div className="text-2xl font-bold text-slate-900 mb-1">94.2%</div>
                <div className="text-sm text-slate-500">Compliant</div>
                <div className="mt-2 text-xs text-slate-400">Part 145, Part M</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">FAA</div>
                <div className="text-2xl font-bold text-slate-900 mb-1">96.8%</div>
                <div className="text-sm text-slate-500">Compliant</div>
                <div className="mt-2 text-xs text-slate-400">Part 145, Part 43</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">GCAA</div>
                <div className="text-2xl font-bold text-slate-900 mb-1">92.5%</div>
                <div className="text-sm text-slate-500">Compliant</div>
                <div className="mt-2 text-xs text-slate-400">CAR 145, CAR 91</div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Quality Activities</h3>
            <div className="space-y-4">
              {ncrs.slice(0, 3).map((ncr) => (
                <div key={ncr.id} className="flex items-center space-x-4 p-3 bg-slate-50 rounded-lg">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-700">
                      <span className="font-medium">{ncr.ncr_number}</span> - {ncr.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ncr.department} • {ncr.reported_date} • {ncr.severity} severity
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audits' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Audit Management</h2>
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Schedule Audit
            </button>
          </div>
          
          <div className="grid gap-4">
            {audits.map((audit) => (
              <div key={audit.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-slate-900">{audit.audit_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                        {audit.status}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {audit.type}
                      </span>
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{audit.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Auditor:</span> {audit.auditor}
                      </div>
                      <div>
                        <span className="font-medium">Audit Date:</span> {audit.audit_date}
                      </div>
                      <div>
                        <span className="font-medium">Next Audit:</span> {audit.next_audit_date}
                      </div>
                      <div>
                        <span className="font-medium">Standard:</span> {audit.regulatory_standard}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-sm text-slate-600">Findings</div>
                        <div className="text-2xl font-bold text-slate-900">{audit.findings_count}</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg">
                        <div className="text-sm text-slate-600">Compliance Score</div>
                        <div className="text-2xl font-bold text-slate-900">{audit.compliance_score}%</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'ncrs' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Non-Conformity Reports (NCR)</h2>
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Create NCR
            </button>
          </div>
          
          <div className="grid gap-4">
            {ncrs.map((ncr) => (
              <div key={ncr.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-slate-900">{ncr.ncr_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(ncr.severity)}`}>
                        {ncr.severity}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ncr.status)}`}>
                        {ncr.status}
                      </span>
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{ncr.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Department:</span> {ncr.department}
                      </div>
                      <div>
                        <span className="font-medium">Reported By:</span> {ncr.reported_by}
                      </div>
                      <div>
                        <span className="font-medium">Reported Date:</span> {ncr.reported_date}
                      </div>
                      <div>
                        <span className="font-medium">Due Date:</span> {ncr.due_date}
                      </div>
                    </div>
                    {(ncr.easa_clause || ncr.faa_clause || ncr.gcaa_clause) && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                        <h4 className="text-sm font-medium text-slate-700 mb-2">Regulatory Impact:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          {ncr.easa_clause && (
                            <div className="bg-blue-50 p-2 rounded">
                              <span className="font-medium text-blue-700">EASA:</span> {ncr.easa_clause}
                            </div>
                          )}
                          {ncr.faa_clause && (
                            <div className="bg-green-50 p-2 rounded">
                              <span className="font-medium text-green-700">FAA:</span> {ncr.faa_clause}
                            </div>
                          )}
                          {ncr.gcaa_clause && (
                            <div className="bg-purple-50 p-2 rounded">
                              <span className="font-medium text-purple-700">GCAA:</span> {ncr.gcaa_clause}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'capas' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Corrective & Preventive Actions (CAPA)</h2>
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Create CAPA
            </button>
          </div>
          
          <div className="grid gap-4">
            {capas.map((capa) => (
              <div key={capa.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-slate-900">{capa.capa_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(capa.status)}`}>
                        {capa.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(capa.priority)}`}>
                        {capa.priority}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {capa.type}
                      </span>
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{capa.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Assigned To:</span> {capa.assigned_to}
                      </div>
                      <div>
                        <span className="font-medium">Due Date:</span> {capa.due_date}
                      </div>
                      {capa.related_ncr && (
                        <div>
                          <span className="font-medium">Related NCR:</span> {capa.related_ncr}
                        </div>
                      )}
                    </div>
                    {capa.effectiveness_review_date && (
                      <div className="mt-3 p-3 bg-green-50 rounded-lg">
                        <div className="text-sm text-green-700">
                          <span className="font-medium">Effectiveness Review:</span> {capa.effectiveness_review_date}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
