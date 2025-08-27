'use client'

import { useState, useEffect, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

// ⚠️ Context Warning (Cursor File)

interface ComplianceWorkflow {
  id: string
  type: 'AUDIT' | 'INSPECTION' | 'REVIEW' | 'APPROVAL' | 'CORRECTIVE_ACTION'
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED' | 'COMPLETED'
  title: string
  description: string
  assignedTo: string
  assignedBy: string
  dueDate: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  regulatoryAuthority: 'EASA' | 'FAA' | 'GCAA'
  complianceClause: string
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  attachments: string[]
  comments: WorkflowComment[]
  auditTrail: AuditTrailEntry[]
  createdAt: string
  updatedAt: string
}

interface WorkflowComment {
  id: string
  author: string
  content: string
  timestamp: string
  type: 'COMMENT' | 'APPROVAL' | 'REJECTION' | 'INSTRUCTION'
}

interface AuditTrailEntry {
  id: string
  action: string
  performedBy: string
  timestamp: string
  details: string
  previousValue?: string
  newValue?: string
}

interface ComplianceCheck {
  id: string
  workflowId: string
  checkType: 'AUTOMATED' | 'MANUAL' | 'REVIEW'
  status: 'PASSED' | 'FAILED' | 'PENDING' | 'IN_PROGRESS'
  description: string
  regulatoryReference: string
  findings: string[]
  correctiveActions: string[]
  dueDate: string
  assignedTo: string
}

interface ComplianceTemplate {
  id: string
  name: string
  description: string
  regulatoryAuthority: 'EASA' | 'FAA' | 'GCAA'
  category: 'SAFETY' | 'QUALITY' | 'TRAINING' | 'DOCUMENTATION' | 'PROCEDURES'
  checks: ComplianceCheck[]
  estimatedDuration: number
  riskAssessment: string
}

export default function ComplianceWorkflow() {
  const [activeTab, setActiveTab] = useState('workflows')
  const [workflows, setWorkflows] = useState<ComplianceWorkflow[]>([])
  const [templates, setTemplates] = useState<ComplianceTemplate[]>([])
  const [selectedWorkflow, setSelectedWorkflow] = useState<ComplianceWorkflow | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedAuthority, setSelectedAuthority] = useState<'ALL' | 'EASA' | 'FAA' | 'GCAA'>('ALL')
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const fetchWorkflowData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Enhanced workflow data fetching with RLS
      const { data: workflowsData } = await supabase
        .from('compliance_workflows')
        .select('*')
        .eq('org_id', 'demo-org')
      
      const { data: templatesData } = await supabase
        .from('compliance_templates')
        .select('*')
        .eq('org_id', 'demo-org')

      if (workflowsData) setWorkflows(workflowsData)
      if (templatesData) setTemplates(templatesData)
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching workflow data:', error)
      setLoading(false)
    }
  }, [])

  const generateMockData = useCallback(() => {
    // Generate comprehensive compliance workflows
    const mockWorkflows: ComplianceWorkflow[] = [
      {
        id: '1',
        type: 'AUDIT',
        status: 'IN_PROGRESS',
        title: 'Annual EASA Part 145 Compliance Audit',
        description: 'Comprehensive audit of maintenance organization compliance with EASA Part 145 requirements',
        assignedTo: 'Sarah Chen',
        assignedBy: 'Quality Manager',
        dueDate: '2024-02-15',
        priority: 'HIGH',
        regulatoryAuthority: 'EASA',
        complianceClause: 'Part 145.A.25, Part 145.A.30, Part 145.A.35',
        riskLevel: 'HIGH',
        attachments: ['audit_checklist.pdf', 'previous_findings.pdf'],
        comments: [
          {
            id: '1',
            author: 'Quality Manager',
            content: 'Audit initiated. Please review all maintenance procedures and documentation.',
            timestamp: '2024-01-26T09:00:00Z',
            type: 'INSTRUCTION'
          },
          {
            id: '2',
            author: 'Sarah Chen',
            content: 'Initial review completed. Found 3 areas requiring attention.',
            timestamp: '2024-01-26T14:00:00Z',
            type: 'COMMENT'
          }
        ],
        auditTrail: [
          {
            id: '1',
            action: 'WORKFLOW_CREATED',
            performedBy: 'Quality Manager',
            timestamp: '2024-01-26T09:00:00Z',
            details: 'Annual compliance audit workflow created'
          },
          {
            id: '2',
            action: 'ASSIGNED_TO',
            performedBy: 'Quality Manager',
            timestamp: '2024-01-26T09:00:00Z',
            details: 'Assigned to Sarah Chen',
            previousValue: 'Unassigned',
            newValue: 'Sarah Chen'
          },
          {
            id: '3',
            action: 'STATUS_CHANGED',
            performedBy: 'Sarah Chen',
            timestamp: '2024-01-26T14:00:00Z',
            details: 'Status changed to IN_PROGRESS',
            previousValue: 'PENDING',
            newValue: 'IN_PROGRESS'
          }
        ],
        createdAt: '2024-01-26T09:00:00Z',
        updatedAt: '2024-01-26T14:00:00Z'
      },
      {
        id: '2',
        type: 'INSPECTION',
        status: 'PENDING',
        title: 'Tool Calibration Compliance Review',
        description: 'Review of all tool calibration records and compliance with regulatory requirements',
        assignedTo: 'Mike Johnson',
        assignedBy: 'Tool Crib Manager',
        dueDate: '2024-02-10',
        priority: 'MEDIUM',
        regulatoryAuthority: 'FAA',
        complianceClause: '14 CFR 43.13, 14 CFR Part 145',
        riskLevel: 'MEDIUM',
        attachments: ['calibration_records.xlsx', 'regulatory_requirements.pdf'],
        comments: [
          {
            id: '3',
            author: 'Tool Crib Manager',
            content: 'Please review all calibration records and identify any overdue items.',
            timestamp: '2024-01-26T10:00:00Z',
            type: 'INSTRUCTION'
          }
        ],
        auditTrail: [
          {
            id: '4',
            action: 'WORKFLOW_CREATED',
            performedBy: 'Tool Crib Manager',
            timestamp: '2024-01-26T10:00:00Z',
            details: 'Tool calibration review workflow created'
          },
          {
            id: '5',
            action: 'ASSIGNED_TO',
            performedBy: 'Tool Crib Manager',
            timestamp: '2024-01-26T10:00:00Z',
            details: 'Assigned to Mike Johnson',
            previousValue: 'Unassigned',
            newValue: 'Mike Johnson'
          }
        ],
        createdAt: '2024-01-26T10:00:00Z',
        updatedAt: '2024-01-26T10:00:00Z'
      },
      {
        id: '3',
        type: 'REVIEW',
        status: 'PENDING',
        title: 'Personnel Training Compliance Assessment',
        description: 'Assessment of personnel training records and compliance with regulatory requirements',
        assignedTo: 'HR Manager',
        assignedBy: 'Quality Manager',
        dueDate: '2024-02-20',
        priority: 'LOW',
        regulatoryAuthority: 'GCAA',
        complianceClause: 'CAR M.A.301, CAR 145.A.30',
        riskLevel: 'LOW',
        attachments: ['training_records.pdf', 'regulatory_standards.pdf'],
        comments: [
          {
            id: '4',
            author: 'Quality Manager',
            content: 'Annual training compliance review required.',
            timestamp: '2024-01-26T11:00:00Z',
            type: 'INSTRUCTION'
          }
        ],
        auditTrail: [
          {
            id: '6',
            action: 'WORKFLOW_CREATED',
            performedBy: 'Quality Manager',
            timestamp: '2024-01-26T11:00:00Z',
            details: 'Personnel training review workflow created'
          },
          {
            id: '7',
            action: 'ASSIGNED_TO',
            performedBy: 'Quality Manager',
            timestamp: '2024-01-26T11:00:00Z',
            details: 'Assigned to HR Manager',
            previousValue: 'Unassigned',
            newValue: 'HR Manager'
          }
        ],
        createdAt: '2024-01-26T11:00:00Z',
        updatedAt: '2024-01-26T11:00:00Z'
      }
    ]

    // Generate compliance templates
    const mockTemplates: ComplianceTemplate[] = [
      {
        id: '1',
        name: 'EASA Part 145 Annual Audit',
        description: 'Comprehensive annual audit template for EASA Part 145 maintenance organizations',
        regulatoryAuthority: 'EASA',
        category: 'QUALITY',
        checks: [
          {
            id: '1',
            workflowId: '1',
            checkType: 'AUTOMATED',
            status: 'PASSED',
            description: 'Documentation completeness check',
            regulatoryReference: 'Part 145.A.25',
            findings: [],
            correctiveActions: [],
            dueDate: '2024-02-15',
            assignedTo: 'Sarah Chen'
          },
          {
            id: '2',
            workflowId: '1',
            checkType: 'MANUAL',
            status: 'IN_PROGRESS',
            description: 'Personnel qualification verification',
            regulatoryReference: 'Part 145.A.30',
            findings: ['2 personnel records need updating'],
            correctiveActions: ['Update personnel records', 'Schedule qualification review'],
            dueDate: '2024-02-15',
            assignedTo: 'Sarah Chen'
          }
        ],
        estimatedDuration: 40,
        riskAssessment: 'High risk due to regulatory compliance requirements'
      },
      {
        id: '2',
        name: 'FAA Tool Calibration Review',
        description: 'Tool calibration compliance review template for FAA requirements',
        regulatoryAuthority: 'FAA',
        category: 'PROCEDURES',
        checks: [
          {
            id: '3',
            workflowId: '2',
            checkType: 'AUTOMATED',
            status: 'PENDING',
            description: 'Calibration due date check',
            regulatoryReference: '14 CFR 43.13',
            findings: [],
            correctiveActions: [],
            dueDate: '2024-02-10',
            assignedTo: 'Mike Johnson'
          }
        ],
        estimatedDuration: 16,
        riskAssessment: 'Medium risk - procedural compliance required'
      }
    ]

    setWorkflows(mockWorkflows)
    setTemplates(mockTemplates)
  }, [])

  useEffect(() => {
    fetchWorkflowData()
    generateMockData()
  }, [fetchWorkflowData, generateMockData])

  const createWorkflow = (template: ComplianceTemplate) => {
    // Implementation for creating new workflow from template
    console.log(`Creating workflow from template: ${template.name}`)
    // TODO: Implement actual workflow creation with Supabase
  }

  const updateWorkflowStatus = (workflowId: string, newStatus: ComplianceWorkflow['status']) => {
    // Implementation for updating workflow status
    console.log(`Updating workflow ${workflowId} status to ${newStatus}`)
    // TODO: Implement actual status update with Supabase
  }

  const addComment = (workflowId: string, comment: Omit<WorkflowComment, 'id' | 'timestamp'>) => {
    // Implementation for adding comments to workflow
    console.log(`Adding comment to workflow ${workflowId}: ${comment.content}`)
    // TODO: Implement actual comment addition with Supabase
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'APPROVED':
        return 'text-green-600 bg-green-100'
      case 'IN_PROGRESS':
        return 'text-blue-600 bg-blue-100'
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-100'
      case 'REJECTED':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'LOW': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'LOW': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'AUDIT': return 'text-purple-600 bg-purple-100'
      case 'INSPECTION': return 'text-blue-600 bg-blue-100'
      case 'REVIEW': return 'text-green-600 bg-green-100'
      case 'APPROVAL': return 'text-orange-600 bg-orange-100'
      case 'CORRECTIVE_ACTION': return 'text-red-600 bg-red-100'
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Compliance Workflow Engine</h2>
          <p className="text-gray-600">Automated compliance management and regulatory workflows</p>
        </div>
        <div className="flex space-x-2">
          <select
            value={selectedAuthority}
            onChange={(e) => setSelectedAuthority(e.target.value as 'ALL' | 'EASA' | 'FAA' | 'GCAA')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Select regulatory authority"
          >
            <option value="ALL">All Authorities</option>
            <option value="EASA">EASA</option>
            <option value="FAA">FAA</option>
            <option value="GCAA">GCAA</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            Create Workflow
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['workflows', 'templates', 'analytics'].map((tab) => (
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

      {/* Workflows Tab */}
      {activeTab === 'workflows' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Active Workflows</h3>
            <span className="text-sm text-gray-500">{workflows.length} active workflows</span>
          </div>
          <div className="space-y-3">
            {workflows.map((workflow) => (
              <div key={workflow.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(workflow.type)}`}>
                        {workflow.type}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(workflow.status)}`}>
                        {workflow.status.replace('_', ' ')}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(workflow.priority)}`}>
                        {workflow.priority}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskLevelColor(workflow.riskLevel)}`}>
                        {workflow.riskLevel}
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-900 mb-1">{workflow.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{workflow.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Assigned to: {workflow.assignedTo}</span>
                      <span>Due: {new Date(workflow.dueDate).toLocaleDateString()}</span>
                      <span>Authority: {workflow.regulatoryAuthority}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      Created: {new Date(workflow.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Updated: {new Date(workflow.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 mb-2">Regulatory References</h5>
                  <p className="text-sm text-gray-700">{workflow.complianceClause}</p>
                </div>

                {workflow.attachments.length > 0 && (
                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Attachments</h5>
                    <div className="flex space-x-2">
                      {workflow.attachments.map((attachment, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          📎 {attachment}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedWorkflow(workflow)}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => updateWorkflowStatus(workflow.id, 'IN_PROGRESS')}
                      className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      Update Status
                    </button>
                  </div>
                  <div className="text-xs text-gray-500">
                    {workflow.comments.length} comments • {workflow.auditTrail.length} audit entries
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Compliance Templates</h3>
            <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Create Template
            </button>
          </div>
          <div className="space-y-3">
            {templates.map((template) => (
              <div key={template.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{template.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                    <div className="flex items-center space-x-2 text-xs">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800`}>
                        {template.regulatoryAuthority}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800`}>
                        {template.category}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Est. Duration: {template.estimatedDuration}h</p>
                    <p className="text-xs text-gray-500">{template.checks.length} compliance checks</p>
                  </div>
                </div>

                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 mb-2">Risk Assessment</h5>
                  <p className="text-sm text-gray-700">{template.riskAssessment}</p>
                </div>

                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 mb-2">Compliance Checks</h5>
                  <div className="space-y-2">
                    {template.checks.map((check) => (
                      <div key={check.id} className="bg-gray-50 rounded p-3">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            check.status === 'PASSED' ? 'bg-green-100 text-green-800' :
                            check.status === 'FAILED' ? 'bg-red-100 text-red-800' :
                            check.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {check.status}
                          </span>
                          <span className="text-xs text-gray-500">{check.checkType}</span>
                        </div>
                        <p className="text-sm text-gray-700 mb-1">{check.description}</p>
                        <p className="text-xs text-gray-500">Reference: {check.regulatoryReference}</p>
                        <p className="text-xs text-gray-500">Due: {new Date(check.dueDate).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Assigned to: {template.checks[0]?.assignedTo || 'Unassigned'}
                  </div>
                  <button
                    onClick={() => createWorkflow(template)}
                    className="px-3 py-1 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Use Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <h3 className="text-lg font-medium text-gray-900">Workflow Analytics</h3>
          
          {/* Workflow Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Workflow Status Distribution</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['PENDING', 'IN_PROGRESS', 'COMPLETED', 'APPROVED'].map((status) => {
                const count = workflows.filter(w => w.status === status).length
                return (
                  <div key={status} className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full text-xl font-bold ${getStatusColor(status)}`}>
                      {count}
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{status.replace('_', ' ')}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Authority Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Workflows by Regulatory Authority</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['EASA', 'FAA', 'GCAA'].map((authority) => {
                const count = workflows.filter(w => w.regulatoryAuthority === authority).length
                return (
                  <div key={authority} className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full text-xl font-bold bg-blue-100 text-blue-600">
                      {count}
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{authority}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Workflows by Priority</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((priority) => {
                const count = workflows.filter(w => w.priority === priority).length
                return (
                  <div key={priority} className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full text-xl font-bold ${getPriorityColor(priority)}`}>
                      {count}
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{priority}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Workflow Detail Modal */}
      {selectedWorkflow && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Workflow Details</h3>
                <button
                  onClick={() => setSelectedWorkflow(null)}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Close workflow details"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900">{selectedWorkflow.title}</h4>
                  <p className="text-sm text-gray-600">{selectedWorkflow.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Status:</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedWorkflow.status)}`}>
                      {selectedWorkflow.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Priority:</span>
                    <span className={`ml-2 inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getPriorityColor(selectedWorkflow.priority)}`}>
                      {selectedWorkflow.priority}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Assigned to:</span>
                    <span className="ml-2 text-gray-600">{selectedWorkflow.assignedTo}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Due date:</span>
                    <span className="ml-2 text-gray-600">{new Date(selectedWorkflow.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Comments</h5>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {selectedWorkflow.comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 rounded p-2">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-gray-700">{comment.author}</span>
                          <span className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{comment.content}</p>
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium mt-1 ${
                          comment.type === 'APPROVAL' ? 'bg-green-100 text-green-800' :
                          comment.type === 'REJECTION' ? 'bg-red-100 text-red-800' :
                          comment.type === 'INSTRUCTION' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {comment.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Audit Trail</h5>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {selectedWorkflow.auditTrail.map((entry) => (
                      <div key={entry.id} className="bg-gray-50 rounded p-2">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-gray-700">{entry.action}</span>
                          <span className="text-xs text-gray-500">{new Date(entry.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{entry.details}</p>
                        <p className="text-xs text-gray-500 mt-1">By: {entry.performedBy}</p>
                        {entry.previousValue && entry.newValue && (
                          <p className="text-xs text-gray-500 mt-1">
                            Changed from &quot;{entry.previousValue}&quot; to &quot;{entry.newValue}&quot;
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => setSelectedWorkflow(null)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => updateWorkflowStatus(selectedWorkflow.id, 'IN_PROGRESS')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
