'use client'

import { useState } from 'react'

interface WorkOrder {
  id: string
  wo_number: string
  title: string
  priority: string
  status: string
  aircraft_tail: string
  assigned_technician: string
  estimated_hours: number
  compliance_status: string
  easa_clause?: string
  faa_clause?: string
  gcaa_clause?: string
  created_at: string
  completed_at?: string
}

interface Audit {
  id: string
  audit_number: string
  title: string
  type: string
  status: string
  auditor: string
  audit_date: string
  findings_count: number
  compliance_score: number
  regulatory_standard: string
  findings_summary?: string
}

interface Tool {
  id: string
  tool_number: string
  name: string
  status: string
  location: string
  category: string
  next_calibration_date: string
  last_calibration_date: string
  calibration_due: boolean
  assigned_to?: string
}

interface CompetenceRecord {
  id: string
  employee_id: string
  employee_name: string
  license_type: string
  license_number: string
  expiry_date: string
  type_ratings: string[]
  medical_class: string
  medical_expiry: string
  recurrent_training_due: string
  status: string
}

interface ComplianceReport {
  id: string
  report_date: string
  regulatory_authority: string
  compliance_score: number
  findings_summary: string
  corrective_actions: string[]
  next_review_date: string
  inspector_notes?: string
}

export default function RegulatorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedAuthority, setSelectedAuthority] = useState<'all' | 'easa' | 'faa' | 'gcaa'>('all')
  
  // Mock data for demonstration
  const workOrders: WorkOrder[] = [
    {
      id: '1',
      wo_number: 'WO-2024-001',
      title: 'Replace landing gear hydraulic seals',
      priority: 'high',
      status: 'in_progress',
      aircraft_tail: 'N12345',
      assigned_technician: 'Mike Johnson',
      estimated_hours: 8,
      compliance_status: 'pending',
      easa_clause: 'Part M.A.301',
      faa_clause: '14 CFR 43.13',
      gcaa_clause: 'CAR M.A.301',
      created_at: '2024-01-25T10:00:00Z'
    },
    {
      id: '2',
      wo_number: 'WO-2024-002',
      title: 'Engine oil change and inspection',
      priority: 'medium',
      status: 'open',
      aircraft_tail: 'N67890',
      assigned_technician: 'Sarah Chen',
      estimated_hours: 4,
      compliance_status: 'compliant',
      created_at: '2024-01-26T14:30:00Z'
    }
  ]

  const tools: Tool[] = [
    {
      id: '1',
      tool_number: 'T001',
      name: 'Digital Caliper',
      status: 'available',
      location: 'Tool Crib A',
      category: 'Measurement',
      next_calibration_date: '2024-07-15',
      last_calibration_date: '2024-01-15',
      calibration_due: false
    },
    {
      id: '2',
      tool_number: 'T002',
      name: 'Torque Wrench',
      status: 'checked_out',
      location: 'Hangar 1',
      category: 'Torque',
      next_calibration_date: '2024-07-20',
      last_calibration_date: '2024-01-20',
      calibration_due: false,
      assigned_to: 'Mike Johnson'
    },
    {
      id: '3',
      tool_number: 'T003',
      name: 'Micrometer',
      status: 'available',
      location: 'Tool Crib B',
      category: 'Measurement',
      next_calibration_date: '2024-06-15',
      last_calibration_date: '2024-01-15',
      calibration_due: true
    }
  ]

  const audits: Audit[] = [
    {
      id: '1',
      audit_number: 'AUD-2024-001',
      title: 'Annual EASA Part 145 Compliance Audit',
      type: 'Internal',
      status: 'completed',
      auditor: 'Sarah Chen',
      audit_date: '2024-01-15',
      findings_count: 3,
      compliance_score: 92,
      regulatory_standard: 'EASA Part 145',
      findings_summary: 'Minor findings in tool calibration records and maintenance documentation'
    },
    {
      id: '2',
      audit_number: 'AUD-2024-002',
      title: 'FAA Repair Station Audit',
      type: 'External',
      status: 'in_progress',
      auditor: 'FAA Inspector',
      audit_date: '2024-01-20',
      findings_count: 1,
      compliance_score: 95,
      regulatory_standard: 'FAA Part 145',
      findings_summary: 'Single finding related to inspection scheduling process'
    }
  ]

  const competenceRecords: CompetenceRecord[] = [
    {
      id: '1',
      employee_id: 'EMP001',
      employee_name: 'Mike Johnson',
      license_type: 'A&P Mechanic',
      license_number: '123456789',
      expiry_date: '2025-06-15',
      type_ratings: ['Boeing 737', 'Airbus A320'],
      medical_class: 'Class 2',
      medical_expiry: '2024-12-31',
      recurrent_training_due: '2024-03-15',
      status: 'active'
    },
    {
      id: '2',
      employee_id: 'EMP002',
      employee_name: 'Sarah Chen',
      license_type: 'Inspector Authorization',
      license_number: '987654321',
      expiry_date: '2026-01-20',
      type_ratings: ['Boeing 737', 'Airbus A320', 'Boeing 777'],
      medical_class: 'Class 2',
      medical_expiry: '2025-06-30',
      recurrent_training_due: '2024-05-20',
      status: 'active'
    }
  ]

  const complianceReports: ComplianceReport[] = [
    {
      id: '1',
      report_date: '2024-01-15',
      regulatory_authority: 'EASA',
      compliance_score: 94.2,
      findings_summary: 'Overall compliance is good with minor areas for improvement',
      corrective_actions: [
        'Implement digital tool tracking system',
        'Enhance maintenance record documentation',
        'Update inspection scheduling procedures'
      ],
      next_review_date: '2024-07-15',
      inspector_notes: 'Organization demonstrates strong commitment to safety and compliance'
    },
    {
      id: '2',
      report_date: '2024-01-20',
      regulatory_authority: 'FAA',
      compliance_score: 96.8,
      findings_summary: 'Excellent compliance record with minimal findings',
      corrective_actions: [
        'Review inspection scheduling process',
        'Update training records system'
      ],
      next_review_date: '2024-07-20',
      inspector_notes: 'Outstanding safety culture and operational excellence'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'review': return 'text-purple-600 bg-purple-100'
      case 'open': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getComplianceColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'non_compliant': return 'text-red-600 bg-red-100'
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

  const getAuthorityColor = (authority: string) => {
    switch (authority) {
      case 'EASA': return 'text-blue-600 bg-blue-100'
      case 'FAA': return 'text-green-600 bg-green-100'
      case 'GCAA': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const filteredWorkOrders = workOrders.filter(wo => {
    if (selectedAuthority === 'all') return true
    if (selectedAuthority === 'easa' && wo.easa_clause) return true
    if (selectedAuthority === 'faa' && wo.faa_clause) return true
    if (selectedAuthority === 'gcaa' && wo.gcaa_clause) return true
    return false
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Regulator Dashboard</h1>
        <p className="text-red-100">Read-Only Access for EASA/FAA/GCAA Inspectors</p>
        <div className="mt-4 flex space-x-4 text-sm">
          <div className="bg-red-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{workOrders.length}</span> Work Orders
          </div>
          <div className="bg-red-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{audits.length}</span> Audits
          </div>
          <div className="bg-red-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{competenceRecords.length}</span> Personnel
          </div>
        </div>
      </div>

      {/* Authority Filter */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-slate-700">Filter by Authority:</span>
          {[
            { id: 'all', label: 'All Authorities' },
            { id: 'easa', label: 'EASA' },
            { id: 'faa', label: 'FAA' },
            { id: 'gcaa', label: 'GCAA' }
          ].map((authority) => (
            <button
              key={authority.id}
              onClick={() => setSelectedAuthority(authority.id as 'all' | 'easa' | 'faa' | 'gcaa')}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                selectedAuthority === authority.id
                  ? 'bg-red-100 text-red-700 border border-red-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {authority.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', count: complianceReports.length },
            { id: 'work-orders', label: 'Work Orders', count: filteredWorkOrders.length },
            { id: 'audits', label: 'Audits', count: audits.length },
            { id: 'tooling', label: 'Tooling', count: tools.length },
            { id: 'competence', label: 'Personnel', count: competenceRecords.length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-red-500 text-red-600'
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
          <h2 className="text-lg font-semibold text-slate-900">Regulatory Compliance Overview</h2>
          
          {/* Authority Compliance Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {complianceReports.map((report) => (
              <div key={report.id} className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="text-center">
                  <div className={`text-2xl font-bold mb-2 ${getAuthorityColor(report.regulatory_authority)}`}>
                    {report.regulatory_authority}
                  </div>
                  <div className="text-3xl font-bold text-slate-900 mb-1">{report.compliance_score}%</div>
                  <div className="text-sm text-slate-500 mb-3">Compliance Score</div>
                  <div className="text-xs text-slate-400">
                    Next Review: {report.next_review_date}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Compliance Reports */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Compliance Reports</h3>
            <div className="space-y-4">
              {complianceReports.map((report) => (
                <div key={report.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAuthorityColor(report.regulatory_authority)}`}>
                          {report.regulatory_authority}
                        </span>
                        <span className="text-sm text-slate-500">{report.report_date}</span>
                      </div>
                      <h4 className="font-medium text-slate-900 mb-2">Compliance Score: {report.compliance_score}%</h4>
                      <p className="text-sm text-slate-600 mb-3">{report.findings_summary}</p>
                      
                      <div className="mb-3">
                        <h5 className="text-sm font-medium text-slate-700 mb-2">Corrective Actions:</h5>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {report.corrective_actions.map((action, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-red-500 mr-2">•</span>
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {report.inspector_notes && (
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <h5 className="text-sm font-medium text-slate-700 mb-1">Inspector Notes:</h5>
                          <p className="text-sm text-slate-600 italic">&quot;{report.inspector_notes}&quot;</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'work-orders' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Work Orders - Regulatory View</h2>
            <div className="text-sm text-slate-500">
              Showing {filteredWorkOrders.length} of {workOrders.length} work orders
            </div>
          </div>
          
          <div className="grid gap-4">
            {filteredWorkOrders.map((wo) => (
              <div key={wo.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm font-medium text-slate-900">{wo.wo_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(wo.priority)}`}>
                        {wo.priority}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(wo.status)}`}>
                        {wo.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceColor(wo.compliance_status)}`}>
                        {wo.compliance_status}
                      </span>
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{wo.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Aircraft:</span> {wo.aircraft_tail}
                      </div>
                      <div>
                        <span className="font-medium">Technician:</span> {wo.assigned_technician}
                      </div>
                      <div>
                        <span className="font-medium">Created:</span> {new Date(wo.created_at).toLocaleDateString()}
                      </div>
                      <div>
                        <span className="font-medium">Hours:</span> {wo.estimated_hours}h
                      </div>
                    </div>
                    {(wo.easa_clause || wo.faa_clause || wo.gcaa_clause) && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                        <h4 className="text-sm font-medium text-slate-700 mb-2">Regulatory Clauses:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          {wo.easa_clause && (
                            <div className="bg-blue-50 p-2 rounded">
                              <span className="font-medium text-blue-700">EASA:</span> {wo.easa_clause}
                            </div>
                          )}
                          {wo.faa_clause && (
                            <div className="bg-green-50 p-2 rounded">
                              <span className="font-medium text-green-700">FAA:</span> {wo.faa_clause}
                            </div>
                          )}
                          {wo.gcaa_clause && (
                            <div className="bg-purple-50 p-2 rounded">
                              <span className="font-medium text-purple-700">GCAA:</span> {wo.gcaa_clause}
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

      {activeTab === 'audits' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Audit Records</h2>
          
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
                    {audit.findings_summary && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                        <h4 className="text-sm font-medium text-slate-700 mb-1">Findings Summary:</h4>
                        <p className="text-sm text-slate-600">{audit.findings_summary}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tooling' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Tooling & Calibration Status</h2>
          
          <div className="grid gap-4">
            {tools.map((tool) => (
              <div key={tool.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm font-medium text-slate-900">{tool.tool_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tool.status)}`}>
                        {tool.status}
                      </span>
                      {tool.calibration_due && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium text-red-600 bg-red-100">
                          Cal Due
                        </span>
                      )}
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{tool.name}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Category:</span> {tool.category}
                      </div>
                      <div>
                        <span className="font-medium">Location:</span> {tool.location}
                      </div>
                      <div>
                        <span className="font-medium">Next Cal:</span> {tool.next_calibration_date}
                      </div>
                      <div>
                        <span className="font-medium">Last Cal:</span> {tool.last_calibration_date}
                      </div>
                    </div>
                    {tool.assigned_to && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                        <div className="text-sm text-slate-700">
                          <span className="font-medium">Currently Assigned to:</span> {tool.assigned_to}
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

      {activeTab === 'competence' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Personnel Competence Records</h2>
          
          <div className="grid gap-4">
            {competenceRecords.map((record) => (
              <div key={record.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-slate-900">{record.employee_name}</span>
                      <span className="text-sm text-slate-500">({record.employee_id})</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                        {record.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">License Type:</span> {record.license_type}
                      </div>
                      <div>
                        <span className="font-medium">License Number:</span> {record.license_number}
                      </div>
                      <div>
                        <span className="font-medium">License Expiry:</span> {record.expiry_date}
                      </div>
                      <div>
                        <span className="font-medium">Medical Class:</span> {record.medical_class}
                      </div>
                      <div>
                        <span className="font-medium">Medical Expiry:</span> {record.medical_expiry}
                      </div>
                      <div>
                        <span className="font-medium">Training Due:</span> {record.recurrent_training_due}
                      </div>
                    </div>
                    <div className="mt-3">
                      <h4 className="text-sm font-medium text-slate-700 mb-2">Type Ratings:</h4>
                      <div className="flex flex-wrap gap-2">
                        {record.type_ratings.map((rating, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                            {rating}
                          </span>
                        ))}
                      </div>
                    </div>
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
