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

interface CRS {
  id: string
  crs_number: string
  title: string
  aircraft_tail: string
  work_order_id: string
  status: string
  inspector_id: string
  inspector_name: string
  completion_date: string
  regulatory_compliance: string[]
  audit_pack_generated: boolean
  audit_pack_hash: string
}

interface AuditPack {
  id: string
  work_order_id: string
  crs_id: string
  generated_date: string
  file_hash: string
  file_size: number
  regulatory_authority: string
  compliance_status: string
  download_url: string
}

export default function QualityOffice() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedCRS, setSelectedCRS] = useState<CRS | null>(null)
  const [showAuditPackModal, setShowAuditPackModal] = useState(false)
  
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
      reported_date: '2024-01-10',
      due_date: '2024-01-25',
      compliance_impact: 'EASA Part 145.A.25',
      easa_clause: 'Part 145.A.25',
      faa_clause: '14 CFR 145.109',
      gcaa_clause: 'CAR 145.25'
    },
    {
      id: '2',
      ncr_number: 'NCR-2024-002',
      title: 'Training Record Expiry',
      severity: 'high',
      status: 'investigating',
      department: 'HR',
      reported_by: 'HR Manager',
      reported_date: '2024-01-12',
      due_date: '2024-01-30',
      compliance_impact: 'EASA Part 145.A.30',
      easa_clause: 'Part 145.A.30',
      faa_clause: '14 CFR 145.159',
      gcaa_clause: 'CAR 145.30'
    }
  ]

  const capas: CAPA[] = [
    {
      id: '1',
      capa_number: 'CAPA-2024-001',
      title: 'Implement Automated Calibration Tracking',
      type: 'Preventive',
      status: 'in_progress',
      priority: 'high',
      assigned_to: 'Tool Crib Manager',
      due_date: '2024-03-15',
      related_ncr: 'NCR-2024-001'
    },
    {
      id: '2',
      capa_number: 'CAPA-2024-002',
      title: 'Enhance Training Record Management',
      type: 'Corrective',
      status: 'planned',
      priority: 'medium',
      assigned_to: 'HR Manager',
      due_date: '2024-04-01'
    }
  ]

  const complianceMetrics: ComplianceMetric[] = [
    {
      id: '1',
      metric_name: 'Overall Compliance Score',
      current_value: 94,
      target_value: 95,
      unit: '%',
      trend: 'improving',
      last_updated: '2024-01-20',
      regulatory_requirement: 'EASA Part 145'
    },
    {
      id: '2',
      metric_name: 'Open NCRs',
      current_value: 2,
      target_value: 0,
      unit: 'count',
      trend: 'stable',
      last_updated: '2024-01-20',
      regulatory_requirement: 'ISO 9001'
    },
    {
      id: '3',
      metric_name: 'CAPA Effectiveness',
      current_value: 87,
      target_value: 90,
      unit: '%',
      trend: 'improving',
      last_updated: '2024-01-20',
      regulatory_requirement: 'EASA Part 145'
    }
  ]

  const crsItems: CRS[] = [
    {
      id: '1',
      crs_number: 'CRS-2024-001',
      title: 'Engine Oil Change and Inspection',
      aircraft_tail: 'N12345',
      work_order_id: 'WO-2024-001',
      status: 'completed',
      inspector_id: 'insp_001',
      inspector_name: 'Mike Johnson',
      completion_date: '2024-01-20',
      regulatory_compliance: ['EASA Part M.A.301', 'FAA 14 CFR 43.13'],
      audit_pack_generated: true,
      audit_pack_hash: 'sha256:abc123...'
    },
    {
      id: '2',
      crs_number: 'CRS-2024-002',
      title: 'Landing Gear Hydraulic Seal Replacement',
      aircraft_tail: 'N67890',
      work_order_id: 'WO-2024-002',
      status: 'pending',
      inspector_id: 'insp_002',
      inspector_name: 'Sarah Chen',
      completion_date: '2024-01-22',
      regulatory_compliance: ['EASA Part M.A.301', 'FAA 14 CFR 43.13'],
      audit_pack_generated: false,
      audit_pack_hash: ''
    }
  ]

  const auditPacks: AuditPack[] = [
    {
      id: '1',
      work_order_id: 'WO-2024-001',
      crs_id: 'CRS-2024-001',
      generated_date: '2024-01-20',
      file_hash: 'sha256:abc123...',
      file_size: 2048576,
      regulatory_authority: 'EASA, FAA',
      compliance_status: 'compliant',
      download_url: '/api/audit-packs/1/download'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'open': return 'text-red-600 bg-red-100'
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

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '↗️'
      case 'declining': return '↘️'
      case 'stable': return '→'
      default: return '→'
    }
  }

  const generateAuditPack = (crs: CRS) => {
    setSelectedCRS(crs)
    setShowAuditPackModal(true)
  }

  const downloadAuditPack = (auditPackId: string) => {
    // In production, this would trigger the actual PDF generation and download
    console.log(`Downloading audit pack ${auditPackId}`)
    // Simulate download
    const link = document.createElement('a')
    link.href = `/api/audit-packs/${auditPackId}/download`
    link.download = `audit-pack-${auditPackId}.pdf`
    link.click()
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Quality Office with Next Phase Features */}
      
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'audits', 'ncrs', 'capas', 'crs', 'audit-packs'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.replace('-', ' ')}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Compliance Metrics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {complianceMetrics.map((metric) => (
              <div key={metric.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.metric_name}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.current_value}{metric.unit}</p>
                  </div>
                  <div className="text-2xl">{getTrendIcon(metric.trend)}</div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Target: {metric.target_value}{metric.unit}</span>
                    <span className="text-gray-500">{metric.regulatory_requirement}</span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metric.current_value >= metric.target_value ? 'bg-green-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${Math.min((metric.current_value / metric.target_value) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button className="btn-primary">Schedule Audit</button>
              <button className="btn-secondary">Create NCR</button>
              <button className="btn-secondary">Initiate CAPA</button>
              <button className="btn-secondary">Generate Report</button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {audits.slice(0, 3).map((audit) => (
                <div key={audit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{audit.title}</p>
                    <p className="text-sm text-gray-500">Completed by {audit.auditor}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                    {audit.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Audits Tab */}
      {activeTab === 'audits' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Quality Audits</h3>
            <button className="btn-primary">Schedule New Audit</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {audits.map((audit) => (
                <li key={audit.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{audit.audit_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                            {audit.status}
                          </span>
                          <span className="text-sm text-gray-500">Score: {audit.compliance_score}%</span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{audit.title}</p>
                      <p className="text-sm text-gray-500">
                        {audit.type} • {audit.regulatory_standard} • {audit.findings_count} findings
                      </p>
                      <p className="text-sm text-gray-500">
                        Auditor: {audit.auditor} • Date: {audit.audit_date}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* NCRs Tab */}
      {activeTab === 'ncrs' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Non-Conformance Reports</h3>
            <button className="btn-primary">Create NCR</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {ncrs.map((ncr) => (
                <li key={ncr.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-red-600 truncate">{ncr.ncr_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(ncr.severity)}`}>
                            {ncr.severity}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ncr.status)}`}>
                            {ncr.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{ncr.title}</p>
                      <p className="text-sm text-gray-500">
                        Department: {ncr.department} • Reported by: {ncr.reported_by}
                      </p>
                      <p className="text-sm text-gray-500">
                        Due: {ncr.due_date} • Impact: {ncr.compliance_impact}
                      </p>
                      {ncr.easa_clause && (
                        <div className="mt-2 flex space-x-2">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            EASA: {ncr.easa_clause}
                          </span>
                          {ncr.faa_clause && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                              FAA: {ncr.faa_clause}
                            </span>
                          )}
                          {ncr.gcaa_clause && (
                            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                              GCAA: {ncr.gcaa_clause}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* CAPAs Tab */}
      {activeTab === 'capas' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Corrective & Preventive Actions</h3>
            <button className="btn-primary">Initiate CAPA</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {capas.map((capa) => (
                <li key={capa.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{capa.capa_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(capa.priority)}`}>
                            {capa.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(capa.status)}`}>
                            {capa.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{capa.title}</p>
                      <p className="text-sm text-gray-500">
                        Type: {capa.type} • Assigned to: {capa.assigned_to}
                      </p>
                      <p className="text-sm text-gray-500">
                        Due: {capa.due_date}
                        {capa.related_ncr && ` • Related to: ${capa.related_ncr}`}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* CRS Tab - Enhanced for Next Phase */}
      {activeTab === 'crs' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Certification Review Sheets (CRS)</h3>
            <button className="btn-primary">Create CRS</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {crsItems.map((crs) => (
                <li key={crs.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-green-600 truncate">{crs.crs_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(crs.status)}`}>
                            {crs.status}
                          </span>
                          {crs.audit_pack_generated && (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Audit Pack Ready
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{crs.title}</p>
                      <p className="text-sm text-gray-500">
                        Aircraft: {crs.aircraft_tail} • Work Order: {crs.work_order_id}
                      </p>
                      <p className="text-sm text-gray-500">
                        Inspector: {crs.inspector_name} • Completion: {crs.completion_date}
                      </p>
                      <div className="mt-2 flex space-x-2">
                        {crs.regulatory_compliance.map((compliance, index) => (
                          <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {compliance}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!crs.audit_pack_generated && crs.status === 'completed' && (
                        <button 
                          onClick={() => generateAuditPack(crs)}
                          className="btn-secondary text-sm"
                        >
                          Generate Audit Pack
                        </button>
                      )}
                      {crs.audit_pack_generated && (
                        <button 
                          onClick={() => downloadAuditPack(crs.id)}
                          className="btn-primary text-sm"
                        >
                          Download Audit Pack
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Audit Packs Tab - New for Next Phase */}
      {activeTab === 'audit-packs' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Immutable Audit Packs</h3>
            <button className="btn-primary">Generate New Pack</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {auditPacks.map((pack) => (
                <li key={pack.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">Audit Pack #{pack.id}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            pack.compliance_status === 'compliant' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {pack.compliance_status}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-900">
                        Work Order: {pack.work_order_id} • CRS: {pack.crs_id}
                      </p>
                      <p className="text-sm text-gray-500">
                        Generated: {pack.generated_date} • Authority: {pack.regulatory_authority}
                      </p>
                      <p className="text-sm text-gray-500">
                        Hash: {pack.file_hash} • Size: {(pack.file_size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => downloadAuditPack(pack.id)}
                        className="btn-primary text-sm"
                      >
                        Download
                      </button>
                      <button className="btn-secondary text-sm">
                        Verify Hash
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Audit Pack Generation Modal */}
      {showAuditPackModal && selectedCRS && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Generate Audit Pack</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>CRS:</strong> {selectedCRS.crs_number}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Aircraft:</strong> {selectedCRS.aircraft_tail}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Work Order:</strong> {selectedCRS.work_order_id}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Inspector:</strong> {selectedCRS.inspector_name}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowAuditPackModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // In production, this would trigger the actual audit pack generation
                    console.log('Generating audit pack for CRS:', selectedCRS.id)
                    setShowAuditPackModal(false)
                    // Simulate generation
                    alert('Audit pack generation initiated. You will be notified when ready.')
                  }}
                  className="btn-primary"
                >
                  Generate Pack
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
