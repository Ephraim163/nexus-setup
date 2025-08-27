'use client'

import { useState, useEffect, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// ⚠️ Context Warning (Cursor File)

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
  regulatoryAuthority: 'EASA' | 'FAA' | 'GCAA' | 'ALL'
  complianceClause?: string
}

interface ComplianceReport {
  id: string
  reportType: 'EASA' | 'FAA' | 'GCAA' | 'COMPREHENSIVE'
  generatedDate: string
  period: string
  complianceScore: number
  findings: ComplianceFinding[]
  recommendations: string[]
  nextReviewDate: string
  regulatoryStatus: 'COMPLIANT' | 'NON_COMPLIANT' | 'UNDER_REVIEW'
}

interface ComplianceFinding {
  id: string
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR' | 'OBSERVATION'
  category: 'SAFETY' | 'QUALITY' | 'TRAINING' | 'DOCUMENTATION' | 'PROCEDURES'
  description: string
  regulatoryReference: string
  correctiveAction: string
  dueDate: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'VERIFIED'
}

interface ComplianceWorkflow {
  id: string
  type: 'AUDIT' | 'INSPECTION' | 'REVIEW' | 'APPROVAL'
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED'
  assignedTo: string
  dueDate: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  regulatoryAuthority: 'EASA' | 'FAA' | 'GCAA'
}

export default function ComplianceDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [metrics, setMetrics] = useState<ComplianceMetrics | null>(null)
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([])
  const [reports, setReports] = useState<ComplianceReport[]>([])
  const [workflows, setWorkflows] = useState<ComplianceWorkflow[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAuthority, setSelectedAuthority] = useState<'COMPREHENSIVE' | 'EASA' | 'FAA' | 'GCAA'>('COMPREHENSIVE')
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )



  const fetchComplianceData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Enhanced compliance data fetching with RLS
      const { data: workOrders } = await supabase
        .from('work_orders')
        .select('compliance_status, regulatory_authority')
        .eq('org_id', 'demo-org') // Ensure RLS compliance
      
      const { data: tools } = await supabase
        .from('tools')
        .select('calibration_due, next_calibration_date, regulatory_compliance')
        .eq('org_id', 'demo-org')
      
      const { data: training } = await supabase
        .from('training_records')
        .select('status, expiry_date, regulatory_requirement')
        .eq('org_id', 'demo-org')
      
      const { data: safety } = await supabase
        .from('safety_reports')
        .select('status, regulatory_impact')
        .eq('org_id', 'demo-org')
      
      const { data: quality } = await supabase
        .from('quality_audits')
        .select('status, compliance_score, regulatory_standard')
        .eq('org_id', 'demo-org')
      
      const { data: licenses } = await supabase
        .from('licenses')
        .select('status, expiry_date, regulatory_authority')
        .eq('org_id', 'demo-org')

      // Calculate comprehensive metrics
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
            const now = new Date()
            const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            return daysUntilDue <= 30 && daysUntilDue > 0
          }).length || 0,
          overdue: tools?.filter(t => t.calibration_due).length || 0
        },
        training: {
          total: training?.length || 0,
          current: training?.filter(t => t.status === 'current').length || 0,
          expiringSoon: training?.filter(t => {
            if (!t.expiry_date) return false
            const expiry = new Date(t.expiry_date)
            const now = new Date()
            const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            return daysUntilExpiry <= 90 && daysUntilExpiry > 0
          }).length || 0,
          expired: training?.filter(t => t.status === 'expired').length || 0
        },
        safety: {
          total: safety?.length || 0,
          open: safety?.filter(s => s.status === 'open').length || 0,
          investigating: safety?.filter(s => s.status === 'investigating').length || 0,
          resolved: safety?.filter(s => s.status === 'resolved').length || 0
        },
        quality: {
          total: quality?.length || 0,
          passed: quality?.filter(q => q.status === 'passed').length || 0,
          failed: quality?.filter(q => q.status === 'failed').length || 0,
          inProgress: quality?.filter(q => q.status === 'in_progress').length || 0
        },
        licenses: {
          total: licenses?.length || 0,
          active: licenses?.filter(l => l.status === 'active').length || 0,
          expiringSoon: licenses?.filter(l => {
            if (!l.expiry_date) return false
            const expiry = new Date(l.expiry_date)
            const now = new Date()
            const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            return daysUntilExpiry <= 60 && daysUntilExpiry > 0
          }).length || 0,
          expired: licenses?.filter(l => l.status === 'expired').length || 0
        }
      }

      setMetrics(metrics)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching compliance data:', error)
      setLoading(false)
    }
  }, [])

  const generateMockData = useCallback(() => {
    // Generate comprehensive compliance alerts
    const mockAlerts: ComplianceAlert[] = [
      {
        id: '1',
        type: 'critical',
        title: 'EASA Part M.A.301 Compliance Violation',
        description: 'Work order WO-2024-001 missing required regulatory documentation',
        priority: 'high',
        dueDate: '2024-01-30',
        regulatoryImpact: 'EASA Part M.A.301 - Aircraft Maintenance',
        regulatoryAuthority: 'EASA',
        complianceClause: 'Part M.A.301'
      },
      {
        id: '2',
        type: 'warning',
        title: 'FAA 14 CFR 43.13 Calibration Due',
        description: 'Tool T-001 calibration expires in 15 days',
        priority: 'medium',
        dueDate: '2024-02-10',
        regulatoryImpact: 'FAA 14 CFR 43.13 - Maintenance Standards',
        regulatoryAuthority: 'FAA',
        complianceClause: '14 CFR 43.13'
      },
      {
        id: '3',
        type: 'info',
        title: 'GCAA CAR M.A.301 Training Review',
        description: 'Annual training review due for maintenance personnel',
        priority: 'low',
        dueDate: '2024-03-01',
        regulatoryImpact: 'GCAA CAR M.A.301 - Personnel Requirements',
        regulatoryAuthority: 'GCAA',
        complianceClause: 'CAR M.A.301'
      }
    ]

    // Generate compliance reports
    const mockReports: ComplianceReport[] = [
      {
        id: '1',
        reportType: 'EASA',
        generatedDate: '2024-01-26',
        period: 'Q4 2024',
        complianceScore: 87,
        findings: [
          {
            id: '1',
            severity: 'MAJOR',
            category: 'DOCUMENTATION',
            description: 'Missing maintenance release documentation for 3 work orders',
            regulatoryReference: 'EASA Part M.A.801',
            correctiveAction: 'Implement digital maintenance release workflow',
            dueDate: '2024-02-15',
            status: 'OPEN'
          }
        ],
        recommendations: [
          'Implement digital maintenance release workflow',
          'Enhance documentation training for technicians',
          'Establish compliance review checkpoints'
        ],
        nextReviewDate: '2024-04-26',
        regulatoryStatus: 'UNDER_REVIEW'
      },
      {
        id: '2',
        reportType: 'FAA',
        generatedDate: '2024-01-26',
        period: 'Q4 2024',
        complianceScore: 92,
        findings: [
          {
            id: '2',
            severity: 'MINOR',
            category: 'PROCEDURES',
            description: 'Tool calibration procedures need standardization',
            regulatoryReference: 'FAA 14 CFR 43.13',
            correctiveAction: 'Update tool calibration SOP',
            dueDate: '2024-02-28',
            status: 'IN_PROGRESS'
          }
        ],
        recommendations: [
          'Standardize tool calibration procedures',
          'Implement calibration tracking system',
          'Regular calibration audits'
        ],
        nextReviewDate: '2024-04-26',
        regulatoryStatus: 'COMPLIANT'
      }
    ]

    // Generate compliance workflows
    const mockWorkflows: ComplianceWorkflow[] = [
      {
        id: '1',
        type: 'AUDIT',
        status: 'IN_PROGRESS',
        assignedTo: 'Sarah Chen',
        dueDate: '2024-02-15',
        priority: 'HIGH',
        regulatoryAuthority: 'EASA'
      },
      {
        id: '2',
        type: 'INSPECTION',
        status: 'PENDING',
        assignedTo: 'Mike Johnson',
        dueDate: '2024-02-10',
        priority: 'MEDIUM',
        regulatoryAuthority: 'FAA'
      },
      {
        id: '3',
        type: 'REVIEW',
        status: 'PENDING',
        assignedTo: 'Quality Manager',
        dueDate: '2024-02-20',
        priority: 'LOW',
        regulatoryAuthority: 'GCAA'
      }
    ]

    setAlerts(mockAlerts)
    setReports(mockReports)
    setWorkflows(mockWorkflows)
  }, [])

  const generateComplianceReport = (authority: 'COMPREHENSIVE' | 'EASA' | 'FAA' | 'GCAA') => {
    // Implementation for generating regulatory compliance reports
    console.log(`Generating ${authority} compliance report...`)
    // TODO: Implement actual report generation with Supabase
  }

  const exportComplianceReport = (reportId: string, format: 'PDF' | 'EXCEL' | 'CSV') => {
    // Implementation for exporting compliance reports
    console.log(`Exporting report ${reportId} in ${format} format...`)
    // TODO: Implement actual export functionality
  }

  const getComplianceScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100'
    if (score >= 75) return 'text-yellow-600 bg-yellow-100'
    if (score >= 60) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'MAJOR': return 'text-orange-600 bg-orange-100'
      case 'MINOR': return 'text-yellow-600 bg-yellow-100'
      case 'OBSERVATION': return 'text-blue-600 bg-blue-100'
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
          <h2 className="text-2xl font-bold text-gray-900">Compliance Dashboard</h2>
          <p className="text-gray-600">Regulatory compliance monitoring and reporting</p>
        </div>
        <div className="flex space-x-2">
          <select
            value={selectedAuthority}
            onChange={(e) => setSelectedAuthority(e.target.value as 'COMPREHENSIVE' | 'EASA' | 'FAA' | 'GCAA')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Select regulatory authority"
          >
            <option value="COMPREHENSIVE">Comprehensive</option>
            <option value="EASA">EASA</option>
            <option value="FAA">FAA</option>
            <option value="GCAA">GCAA</option>
          </select>
          <button
            onClick={() => generateComplianceReport(selectedAuthority as 'COMPREHENSIVE' | 'EASA' | 'FAA' | 'GCAA')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Generate Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'alerts', 'reports', 'workflows'].map((tab) => (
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
            <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Compliance Score</h3>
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

          {/* Metrics Grid */}
          {metrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(metrics).map(([category, data]) => (
                <div key={category} className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 capitalize">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total</span>
                      <span className="font-medium">{data.total}</span>
                    </div>
                    {Object.entries(data).filter(([key]) => key !== 'total').map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-sm text-gray-600 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className="font-medium">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Compliance Alerts</h3>
            <span className="text-sm text-gray-500">{alerts.length} active alerts</span>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className="bg-white rounded-lg shadow p-4 border-l-4 border-l-red-500">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        alert.type === 'critical' ? 'bg-red-100 text-red-800' :
                        alert.type === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {alert.type.toUpperCase()}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        alert.priority === 'high' ? 'bg-red-100 text-red-800' :
                        alert.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {alert.priority.toUpperCase()}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {alert.regulatoryAuthority}
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-900 mb-1">{alert.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                    {alert.complianceClause && (
                      <p className="text-xs text-gray-500">Regulatory Reference: {alert.complianceClause}</p>
                    )}
                  </div>
                  <div className="text-right">
                    {alert.dueDate && (
                      <p className="text-sm text-gray-500">Due: {new Date(alert.dueDate).toLocaleDateString()}</p>
                    )}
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
            <div className="flex space-x-2">
              <button
                onClick={() => generateComplianceReport('COMPREHENSIVE')}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Generate Comprehensive
              </button>
            </div>
          </div>
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{report.reportType} Compliance Report</h4>
                    <p className="text-sm text-gray-500">
                      {report.period} • Generated {new Date(report.generatedDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplianceScoreColor(report.complianceScore)}`}>
                      {report.complianceScore}% Compliant
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Next Review: {new Date(report.nextReviewDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 mb-2">Findings</h5>
                  <div className="space-y-2">
                    {report.findings.map((finding) => (
                      <div key={finding.id} className="bg-gray-50 rounded p-3">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getSeverityColor(finding.severity)}`}>
                            {finding.severity}
                          </span>
                          <span className="text-xs text-gray-500">{finding.category}</span>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{finding.description}</p>
                        <p className="text-xs text-gray-500">Reference: {finding.regulatoryReference}</p>
                        <p className="text-xs text-gray-500">Due: {new Date(finding.dueDate).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => exportComplianceReport(report.id, 'PDF')}
                      className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      Export PDF
                    </button>
                    <button
                      onClick={() => exportComplianceReport(report.id, 'EXCEL')}
                      className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      Export Excel
                    </button>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    report.regulatoryStatus === 'COMPLIANT' ? 'bg-green-100 text-green-800' :
                    report.regulatoryStatus === 'NON_COMPLIANT' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {report.regulatoryStatus.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workflows Tab */}
      {activeTab === 'workflows' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Compliance Workflows</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Create Workflow
            </button>
          </div>
          <div className="space-y-3">
            {workflows.map((workflow) => (
              <div key={workflow.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{workflow.type} Workflow</h4>
                    <p className="text-sm text-gray-500">Assigned to: {workflow.assignedTo}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      workflow.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                      workflow.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      workflow.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {workflow.status.replace('_', ' ')}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      Due: {new Date(workflow.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      workflow.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                      workflow.priority === 'HIGH' ? 'bg-orange-100 text-orange-800' :
                      workflow.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {workflow.priority}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      {workflow.regulatoryAuthority}
                    </span>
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