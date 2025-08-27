'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// ⚠️ Context Warning (Cursor File)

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
  regulatory_authority: 'EASA' | 'FAA' | 'GCAA'
  compliance_score?: number
  audit_findings?: string[]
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
  regulatory_authority: 'EASA' | 'FAA' | 'GCAA'
  next_follow_up?: string
  corrective_actions?: string[]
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
  regulatory_compliance: string
  compliance_status: 'COMPLIANT' | 'NON_COMPLIANT' | 'UNDER_REVIEW'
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
  regulatory_authority: 'EASA' | 'FAA' | 'GCAA'
  compliance_status: 'COMPLIANT' | 'NON_COMPLIANT' | 'EXPIRING_SOON' | 'EXPIRED'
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
  report_type: 'ANNUAL' | 'QUARTERLY' | 'INCIDENT' | 'FOLLOW_UP'
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED'
}

interface RegulatoryRequirement {
  id: string
  authority: 'EASA' | 'FAA' | 'GCAA'
  regulation_code: string
  title: string
  description: string
  category: 'SAFETY' | 'QUALITY' | 'TRAINING' | 'DOCUMENTATION' | 'PROCEDURES'
  effective_date: string
  compliance_deadline: string
  status: 'ACTIVE' | 'PENDING' | 'REPEALED'
  impact_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
}

export default function RegulatorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedAuthority, setSelectedAuthority] = useState<'all' | 'easa' | 'faa' | 'gcaa'>('all')
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([])
  const [audits, setAudits] = useState<Audit[]>([])
  const [tools, setTools] = useState<Tool[]>([])
  const [competenceRecords, setCompetenceRecords] = useState<CompetenceRecord[]>([])
  const [complianceReports, setComplianceReports] = useState<ComplianceReport[]>([])
  const [regulatoryRequirements, setRegulatoryRequirements] = useState<RegulatoryRequirement[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchRegulatoryData()
    generateMockData()
  }, [])

  const fetchRegulatoryData = async () => {
    try {
      setLoading(true)
      
      // Enhanced regulatory data fetching with RLS
      const { data: workOrdersData } = await supabase
        .from('work_orders')
        .select('*')
        .eq('org_id', 'demo-org')
      
      const { data: auditsData } = await supabase
        .from('audits')
        .select('*')
        .eq('org_id', 'demo-org')
      
      const { data: toolsData } = await supabase
        .from('tools')
        .select('*')
        .eq('org_id', 'demo-org')
      
      const { data: competenceData } = await supabase
        .from('competence_records')
        .select('*')
        .eq('org_id', 'demo-org')
      
      const { data: reportsData } = await supabase
        .from('compliance_reports')
        .select('*')
        .eq('org_id', 'demo-org')

      if (workOrdersData) setWorkOrders(workOrdersData)
      if (auditsData) setAudits(auditsData)
      if (toolsData) setTools(toolsData)
      if (competenceData) setCompetenceRecords(competenceData)
      if (reportsData) setComplianceReports(reportsData)
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching regulatory data:', error)
      setLoading(false)
    }
  }

  const generateMockData = () => {
    // Enhanced mock data for comprehensive regulatory dashboard
    const mockWorkOrders: WorkOrder[] = [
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
        created_at: '2024-01-25T10:00:00Z',
        regulatory_authority: 'EASA',
        compliance_score: 85,
        audit_findings: ['Missing maintenance release documentation']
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
        regulatory_authority: 'FAA',
        compliance_score: 92,
        created_at: '2024-01-26T14:00:00Z'
      },
      {
        id: '3',
        wo_number: 'WO-2024-003',
        title: 'Avionics system calibration',
        priority: 'critical',
        status: 'review',
        aircraft_tail: 'N11111',
        assigned_technician: 'Alex Rodriguez',
        estimated_hours: 12,
        compliance_status: 'non_compliant',
        regulatory_authority: 'GCAA',
        compliance_score: 65,
        audit_findings: ['Calibration certificate expired', 'Technician not qualified'],
        created_at: '2024-01-24T09:00:00Z'
      }
    ]

    const mockAudits: Audit[] = [
      {
        id: '1',
        audit_number: 'AUD-2024-001',
        title: 'Annual EASA Part 145 Compliance Audit',
        type: 'ANNUAL',
        status: 'IN_PROGRESS',
        auditor: 'EASA Inspector Smith',
        audit_date: '2024-01-20',
        findings_count: 3,
        compliance_score: 87,
        regulatory_standard: 'EASA Part 145',
        findings_summary: 'Overall compliant with minor findings in documentation',
        regulatory_authority: 'EASA',
        next_follow_up: '2024-04-20',
        corrective_actions: ['Implement digital maintenance release workflow', 'Enhance documentation training']
      },
      {
        id: '2',
        audit_number: 'AUD-2024-002',
        title: 'FAA 14 CFR Part 145 Surveillance',
        type: 'SURVEILLANCE',
        status: 'COMPLETED',
        auditor: 'FAA Inspector Johnson',
        audit_date: '2024-01-15',
        findings_count: 1,
        compliance_score: 92,
        regulatory_standard: 'FAA 14 CFR Part 145',
        findings_summary: 'Excellent compliance with minor procedural improvement needed',
        regulatory_authority: 'FAA',
        next_follow_up: '2024-07-15',
        corrective_actions: ['Standardize tool calibration procedures']
      }
    ]

    const mockTools: Tool[] = [
      {
        id: '1',
        tool_number: 'T-001',
        name: 'Digital Multimeter',
        status: 'active',
        location: 'Tool Crib A',
        category: 'Electrical',
        next_calibration_date: '2024-02-10',
        last_calibration_date: '2023-08-10',
        calibration_due: false,
        assigned_to: 'Mike Johnson',
        regulatory_compliance: 'EASA Part 145.A.25, FAA 14 CFR 43.13',
        compliance_status: 'COMPLIANT'
      },
      {
        id: '2',
        tool_number: 'T-002',
        name: 'Torque Wrench',
        status: 'active',
        location: 'Tool Crib B',
        category: 'Mechanical',
        next_calibration_date: '2024-01-30',
        last_calibration_date: '2023-07-30',
        calibration_due: true,
        assigned_to: 'Sarah Chen',
        regulatory_compliance: 'EASA Part 145.A.25, FAA 14 CFR 43.13',
        compliance_status: 'NON_COMPLIANT'
      }
    ]

    const mockCompetenceRecords: CompetenceRecord[] = [
      {
        id: '1',
        employee_id: 'EMP-001',
        employee_name: 'Mike Johnson',
        license_type: 'B1.1 Aircraft Maintenance Engineer',
        license_number: 'EASA-B1.1-2024-001',
        expiry_date: '2026-01-15',
        type_ratings: ['A320', 'B737', 'A330'],
        medical_class: 'Class 1',
        medical_expiry: '2025-06-15',
        recurrent_training_due: '2024-07-15',
        status: 'ACTIVE',
        regulatory_authority: 'EASA',
        compliance_status: 'COMPLIANT'
      },
      {
        id: '2',
        employee_id: 'EMP-002',
        employee_name: 'Sarah Chen',
        license_type: 'A&P Mechanic',
        license_number: 'FAA-A&P-2023-002',
        expiry_date: '2025-03-20',
        type_ratings: ['B737', 'B777'],
        medical_class: 'Class 2',
        medical_expiry: '2024-12-20',
        recurrent_training_due: '2024-09-20',
        status: 'ACTIVE',
        regulatory_authority: 'FAA',
        compliance_status: 'EXPIRING_SOON'
      }
    ]

    const mockComplianceReports: ComplianceReport[] = [
      {
        id: '1',
        report_date: '2024-01-26',
        regulatory_authority: 'EASA',
        compliance_score: 87,
        findings_summary: 'Annual compliance report showing overall good standing with minor areas for improvement',
        corrective_actions: ['Implement digital maintenance release workflow', 'Enhance documentation training'],
        next_review_date: '2024-04-26',
        inspector_notes: 'Organization demonstrates commitment to compliance. Minor findings are being addressed appropriately.',
        report_type: 'ANNUAL',
        status: 'APPROVED'
      },
      {
        id: '2',
        report_date: '2024-01-26',
        regulatory_authority: 'FAA',
        compliance_score: 92,
        findings_summary: 'Quarterly compliance report showing excellent regulatory adherence',
        corrective_actions: ['Standardize tool calibration procedures'],
        next_review_date: '2024-04-26',
        inspector_notes: 'Outstanding compliance record. Organization serves as a model for others in the industry.',
        report_type: 'QUARTERLY',
        status: 'APPROVED'
      }
    ]

    const mockRegulatoryRequirements: RegulatoryRequirement[] = [
      {
        id: '1',
        authority: 'EASA',
        regulation_code: 'Part M.A.301',
        title: 'Aircraft Maintenance',
        description: 'Maintenance shall be carried out in accordance with the maintenance programme',
        category: 'PROCEDURES',
        effective_date: '2020-01-01',
        compliance_deadline: '2024-12-31',
        status: 'ACTIVE',
        impact_level: 'CRITICAL'
      },
      {
        id: '2',
        authority: 'FAA',
        regulation_code: '14 CFR 43.13',
        title: 'Performance Rules (General)',
        description: 'Each person performing maintenance, alteration, or preventive maintenance on an aircraft',
        category: 'PROCEDURES',
        effective_date: '2019-01-01',
        compliance_deadline: '2024-12-31',
        status: 'ACTIVE',
        impact_level: 'HIGH'
      },
      {
        id: '3',
        authority: 'GCAA',
        regulation_code: 'CAR M.A.301',
        title: 'Aircraft Maintenance Requirements',
        description: 'Maintenance shall be carried out in accordance with approved maintenance programme',
        category: 'PROCEDURES',
        effective_date: '2021-01-01',
        compliance_deadline: '2024-12-31',
        status: 'ACTIVE',
        impact_level: 'CRITICAL'
      }
    ]

    setWorkOrders(mockWorkOrders)
    setAudits(mockAudits)
    setTools(mockTools)
    setCompetenceRecords(mockCompetenceRecords)
    setComplianceReports(mockComplianceReports)
    setRegulatoryRequirements(mockRegulatoryRequirements)
  }

  const generateRegulatoryReport = (authority: 'EASA' | 'FAA' | 'GCAA') => {
    // Implementation for generating regulatory reports
    console.log(`Generating ${authority} regulatory report...`)
    // TODO: Implement actual report generation with Supabase
  }

  const exportRegulatoryData = (dataType: string, format: 'PDF' | 'EXCEL' | 'CSV') => {
    // Implementation for exporting regulatory data
    console.log(`Exporting ${dataType} in ${format} format...`)
    // TODO: Implement actual export functionality
  }

  const getComplianceScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100'
    if (score >= 75) return 'text-yellow-600 bg-yellow-100'
    if (score >= 60) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
      case 'approved':
      case 'compliant':
        return 'text-green-600 bg-green-100'
      case 'in_progress':
      case 'pending':
      case 'under_review':
        return 'text-yellow-600 bg-yellow-100'
      case 'non_compliant':
      case 'rejected':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getImpactLevelColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'LOW': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Authority Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Regulator Dashboard</h2>
          <p className="text-gray-600">Regulatory oversight and compliance monitoring</p>
        </div>
        <div className="flex space-x-2">
          <select
            value={selectedAuthority}
            onChange={(e) => setSelectedAuthority(e.target.value as 'all' | 'easa' | 'faa' | 'gcaa')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Select regulatory authority"
          >
            <option value="all">All Authorities</option>
            <option value="easa">EASA</option>
            <option value="faa">FAA</option>
            <option value="gcaa">GCAA</option>
          </select>
          <button
            onClick={() => {
              if (selectedAuthority === 'all') {
                generateRegulatoryReport('EASA'); // Default to EASA for 'all'
              } else {
                generateRegulatoryReport(selectedAuthority.toUpperCase() as 'EASA' | 'FAA' | 'GCAA');
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'work-orders', 'audits', 'tools', 'competence', 'reports', 'requirements'].map((tab) => (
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
          {/* Compliance Score Overview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Regulatory Compliance</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-2xl font-bold ${getComplianceScoreColor(87)}`}>
                  87%
                </div>
                <p className="mt-2 text-sm text-gray-600">EASA Compliance</p>
              </div>
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-2xl font-bold ${getComplianceScoreColor(92)}`}>
                  92%
                </div>
                <p className="mt-2 text-sm text-gray-600">FAA Compliance</p>
              </div>
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-2xl font-bold ${getComplianceScoreColor(89)}`}>
                  89%
                </div>
                <p className="mt-2 text-sm text-gray-600">GCAA Compliance</p>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Work Orders</h3>
              <p className="text-3xl font-bold text-blue-600">{workOrders.length}</p>
              <p className="text-sm text-gray-500">Total Active</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Audits</h3>
              <p className="text-3xl font-bold text-green-600">{audits.length}</p>
              <p className="text-sm text-gray-500">This Year</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Tools</h3>
              <p className="text-3xl font-bold text-purple-600">{tools.length}</p>
              <p className="text-sm text-gray-500">Calibrated</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Personnel</h3>
              <p className="text-3xl font-bold text-orange-600">{competenceRecords.length}</p>
              <p className="text-sm text-gray-500">Licensed</p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Regulatory Activity</h3>
            <div className="space-y-3">
              {audits.slice(0, 3).map((audit) => (
                <div key={audit.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{audit.title}</p>
                    <p className="text-sm text-gray-500">{audit.regulatory_authority} • {audit.audit_date}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                      {audit.status.replace('_', ' ')}
                    </span>
                    <p className="text-sm text-gray-500 mt-1">{audit.compliance_score}% Compliant</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Work Orders Tab */}
      {activeTab === 'work-orders' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Work Orders</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => exportRegulatoryData('work-orders', 'EXCEL')}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Export Data
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {workOrders.map((wo) => (
              <div key={wo.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{wo.wo_number}</h4>
                    <p className="text-sm text-gray-600">{wo.title}</p>
                    <p className="text-xs text-gray-500">Aircraft: {wo.aircraft_tail} • Technician: {wo.assigned_technician}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(wo.priority)}`}>
                      {wo.priority.toUpperCase()}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {wo.regulatory_authority} • {wo.estimated_hours}h
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(wo.status)}`}>
                      {wo.status.replace('_', ' ')}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(wo.compliance_status)}`}>
                      {wo.compliance_status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-right">
                    {wo.compliance_score && (
                      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplianceScoreColor(wo.compliance_score)}`}>
                        {wo.compliance_score}% Compliant
                      </div>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Created: {new Date(wo.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {wo.audit_findings && wo.audit_findings.length > 0 && (
                  <div className="mt-3 p-3 bg-red-50 rounded">
                    <h5 className="font-medium text-red-800 mb-2">Audit Findings:</h5>
                    <ul className="text-sm text-red-700 space-y-1">
                      {wo.audit_findings.map((finding, index) => (
                        <li key={index}>• {finding}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audits Tab */}
      {activeTab === 'audits' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Regulatory Audits</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Schedule Audit
            </button>
          </div>
          <div className="space-y-3">
            {audits.map((audit) => (
              <div key={audit.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{audit.audit_number}</h4>
                    <p className="text-sm text-gray-600">{audit.title}</p>
                    <p className="text-xs text-gray-500">Auditor: {audit.auditor} • Date: {audit.audit_date}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(audit.status)}`}>
                      {audit.status.replace('_', ' ')}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {audit.regulatory_authority} • {audit.type}
                    </p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Compliance Score</span>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplianceScoreColor(audit.compliance_score)}`}>
                      {audit.compliance_score}%
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Findings</span>
                    <span className="text-sm font-medium">{audit.findings_count}</span>
                  </div>
                </div>

                {audit.findings_summary && (
                  <div className="mb-4 p-3 bg-gray-50 rounded">
                    <h5 className="font-medium text-gray-900 mb-2">Summary</h5>
                    <p className="text-sm text-gray-700">{audit.findings_summary}</p>
                  </div>
                )}

                {audit.corrective_actions && audit.corrective_actions.length > 0 && (
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Corrective Actions</h5>
                    <ul className="text-sm text-gray-700 space-y-1">
                      {audit.corrective_actions.map((action, index) => (
                        <li key={index}>• {action}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Next Follow-up: {audit.next_follow_up ? new Date(audit.next_follow_up).toLocaleDateString() : 'Not scheduled'}
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                      View Details
                    </button>
                    <button className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700">
                      Update Status
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tools Tab */}
      {activeTab === 'tools' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Tool Compliance</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Add Tool
            </button>
          </div>
          <div className="space-y-3">
            {tools.map((tool) => (
              <div key={tool.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{tool.tool_number}</h4>
                    <p className="text-sm text-gray-600">{tool.name}</p>
                    <p className="text-xs text-gray-500">Category: {tool.category} • Location: {tool.location}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(tool.status)}`}>
                      {tool.status.toUpperCase()}
                    </span>
                                         <p className="text-xs text-gray-500 mt-1">
                       {tool.regulatory_compliance}
                     </p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Last Calibration:</span>
                      <p className="font-medium">{new Date(tool.last_calibration_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Next Calibration:</span>
                      <p className="font-medium">{new Date(tool.next_calibration_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(tool.compliance_status)}`}>
                      {tool.compliance_status.replace('_', ' ')}
                    </span>
                    {tool.calibration_due && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        CALIBRATION DUE
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    Assigned: {tool.assigned_to || 'Unassigned'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Competence Tab */}
      {activeTab === 'competence' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Personnel Competence</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Add Record
            </button>
          </div>
          <div className="space-y-3">
            {competenceRecords.map((record) => (
              <div key={record.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{record.employee_name}</h4>
                    <p className="text-sm text-gray-600">{record.license_type}</p>
                    <p className="text-xs text-gray-500">ID: {record.employee_id} • License: {record.license_number}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                      {record.status.toUpperCase()}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {record.regulatory_authority}
                    </p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">License Expiry:</span>
                      <p className="font-medium">{new Date(record.expiry_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Medical Expiry:</span>
                      <p className="font-medium">{new Date(record.medical_expiry).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-gray-600">Type Ratings:</span>
                    <p className="font-medium">{record.type_ratings.join(', ')}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.compliance_status)}`}>
                      {record.compliance_status.replace('_', ' ')}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {record.medical_class}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Training Due: {new Date(record.recurrent_training_due).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Compliance Reports</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Create Report
            </button>
          </div>
          <div className="space-y-3">
            {complianceReports.map((report) => (
              <div key={report.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{report.regulatory_authority} Compliance Report</h4>
                    <p className="text-sm text-gray-600">
                      {report.report_type} • {new Date(report.report_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplianceScoreColor(report.compliance_score)}`}>
                      {report.compliance_score}% Compliant
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 mb-2">Summary</h5>
                  <p className="text-sm text-gray-700">{report.findings_summary}</p>
                </div>

                {report.corrective_actions && report.corrective_actions.length > 0 && (
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Corrective Actions</h5>
                    <ul className="text-sm text-gray-700 space-y-1">
                      {report.corrective_actions.map((action, index) => (
                        <li key={index}>• {action}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Next Review: {new Date(report.next_review_date).toLocaleDateString()}
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700">
                      Export PDF
                    </button>
                    <button className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Requirements Tab */}
      {activeTab === 'requirements' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Regulatory Requirements</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Add Requirement
            </button>
          </div>
          <div className="space-y-3">
            {regulatoryRequirements.map((requirement) => (
              <div key={requirement.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{requirement.regulation_code}</h4>
                    <p className="text-sm text-gray-600">{requirement.title}</p>
                    <p className="text-xs text-gray-500">{requirement.authority} • {requirement.category}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getImpactLevelColor(requirement.impact_level)}`}>
                      {requirement.impact_level}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(requirement.status)}`}>
                      {requirement.status.toUpperCase()}
                    </span>
                  </div>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-700">{requirement.description}</p>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    <p>Effective: {new Date(requirement.effective_date).toLocaleDateString()}</p>
                    <p>Deadline: {new Date(requirement.compliance_deadline).toLocaleDateString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700">
                      View Details
                    </button>
                    <button className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700">
                      Update Status
                    </button>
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
