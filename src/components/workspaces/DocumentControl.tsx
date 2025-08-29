'use client'

import { useState } from 'react'

interface Document {
  id: string
  document_number: string
  title: string
  version: string
  status: string
  document_type: string
  department: string
  owner: string
  created_date: string
  last_modified: string
  expiry_date?: string
  regulatory_requirement: string[]
  approval_status: string
  retention_period: number
  retention_unit: 'years' | 'months' | 'days'
  file_size: number
  file_hash: string
  is_controlled: boolean
}

interface DocumentVersion {
  id: string
  document_id: string
  version: string
  change_description: string
  created_by: string
  created_date: string
  approved_by?: string
  approved_date?: string
  file_hash: string
  file_size: number
}

interface ApprovalWorkflow {
  id: string
  document_id: string
  version: string
  status: string
  current_step: number
  total_steps: number
  approvers: string[]
  current_approver: string
  submitted_date: string
  due_date: string
  comments: string[]
}

interface RetentionPolicy {
  id: string
  document_type: string
  retention_period: number
  retention_unit: 'years' | 'months' | 'days'
  regulatory_requirement: string
  disposal_method: string
  archive_location: string
  last_review_date: string
}

export default function DocumentControl() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [showVersionModal, setShowVersionModal] = useState(false)
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [showRetentionModal, setShowRetentionModal] = useState(false)
  
  // Mock data for demonstration
  const documents: Document[] = [
    {
      id: '1',
      document_number: 'DOC-2024-001',
      title: 'Maintenance Procedures Manual',
      version: '3.2',
      status: 'active',
      document_type: 'Procedure',
      department: 'Maintenance',
      owner: 'Mike Johnson',
      created_date: '2024-01-15',
      last_modified: '2024-01-20',
      expiry_date: '2025-01-15',
      regulatory_requirement: ['EASA Part 145.A.25', 'FAA 14 CFR 145.109'],
      approval_status: 'approved',
      retention_period: 10,
      retention_unit: 'years',
      file_size: 5242880,
      file_hash: 'sha256:abc123...',
      is_controlled: true
    },
    {
      id: '2',
      document_number: 'DOC-2024-002',
      title: 'Tool Calibration Procedures',
      version: '2.1',
      status: 'pending_approval',
      document_type: 'Procedure',
      department: 'Tool Crib',
      owner: 'Sarah Chen',
      created_date: '2024-01-18',
      last_modified: '2024-01-22',
      regulatory_requirement: ['EASA Part 145.A.25', 'ISO 9001'],
      approval_status: 'in_review',
      retention_period: 7,
      retention_unit: 'years',
      file_size: 2097152,
      file_hash: 'sha256:def456...',
      is_controlled: true
    },
    {
      id: '3',
      document_number: 'DOC-2024-003',
      title: 'Training Records Policy',
      version: '1.0',
      status: 'draft',
      document_type: 'Policy',
      department: 'HR',
      owner: 'HR Manager',
      created_date: '2024-01-20',
      last_modified: '2024-01-20',
      regulatory_requirement: ['EASA Part 145.A.30'],
      approval_status: 'draft',
      retention_period: 15,
      retention_unit: 'years',
      file_size: 1048576,
      file_hash: 'sha256:ghi789...',
      is_controlled: false
    }
  ]

  const documentVersions: DocumentVersion[] = [
    {
      id: '1',
      document_id: '1',
      version: '3.2',
      change_description: 'Updated engine maintenance procedures per latest EASA guidance',
      created_by: 'Mike Johnson',
      created_date: '2024-01-20',
      approved_by: 'Quality Manager',
      approved_date: '2024-01-22',
      file_hash: 'sha256:abc123...',
      file_size: 5242880
    },
    {
      id: '2',
      document_id: '1',
      version: '3.1',
      change_description: 'Minor corrections to hydraulic system procedures',
      created_by: 'Mike Johnson',
      created_date: '2024-01-10',
      approved_by: 'Quality Manager',
      approved_date: '2024-01-12',
      file_hash: 'sha256:abc122...',
      file_size: 5242880
    }
  ]

  const approvalWorkflows: ApprovalWorkflow[] = [
    {
      id: '1',
      document_id: '2',
      version: '2.1',
      status: 'in_progress',
      current_step: 2,
      total_steps: 3,
      approvers: ['Department Head', 'Quality Manager', 'Operations Director'],
      current_approver: 'Quality Manager',
      submitted_date: '2024-01-22',
      due_date: '2024-01-29',
      comments: ['Document reviewed by Department Head', 'Pending Quality review']
    }
  ]

  const retentionPolicies: RetentionPolicy[] = [
    {
      id: '1',
      document_type: 'Maintenance Procedures',
      retention_period: 10,
      retention_unit: 'years',
      regulatory_requirement: 'EASA Part 145.A.45',
      disposal_method: 'Secure shredding after archival period',
      archive_location: 'Secure off-site facility',
      last_review_date: '2024-01-15'
    },
    {
      id: '2',
      document_type: 'Training Records',
      retention_period: 15,
      retention_unit: 'years',
      regulatory_requirement: 'EASA Part 145.A.30',
      disposal_method: 'Secure digital deletion after archival period',
      archive_location: 'Encrypted cloud storage',
      last_review_date: '2024-01-15'
    },
    {
      id: '3',
      document_type: 'Audit Records',
      retention_period: 7,
      retention_unit: 'years',
      regulatory_requirement: 'ISO 9001',
      disposal_method: 'Secure deletion after archival period',
      archive_location: 'Compliance database',
      last_review_date: '2024-01-15'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'pending_approval': return 'text-yellow-600 bg-yellow-100'
      case 'draft': return 'text-gray-600 bg-gray-100'
      case 'expired': return 'text-red-600 bg-red-100'
      case 'archived': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getApprovalStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100'
      case 'in_review': return 'text-yellow-600 bg-yellow-100'
      case 'rejected': return 'text-red-600 bg-red-100'
      case 'draft': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getDocumentTypeColor = (type: string) => {
    switch (type) {
      case 'Procedure': return 'text-blue-600 bg-blue-100'
      case 'Policy': return 'text-purple-600 bg-purple-100'
      case 'Manual': return 'text-green-600 bg-green-100'
      case 'Form': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const createNewVersion = (document: Document) => {
    setSelectedDocument(document)
    setShowVersionModal(true)
  }

  const initiateApproval = (document: Document) => {
    setSelectedDocument(document)
    setShowApprovalModal(true)
  }

  const manageRetention = (document: Document) => {
    setSelectedDocument(document)
    setShowRetentionModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Document Control with Next Phase Features */}
      
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'documents', 'versions', 'approvals', 'retention', 'policies'].map((tab) => (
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
          {/* Document Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Documents</p>
                  <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Documents</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.status === 'active').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Pending Approval</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.status === 'pending_approval').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {documents.filter(d => d.expiry_date && new Date(d.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button className="btn-primary">Upload Document</button>
              <button className="btn-secondary">Create New Version</button>
              <button className="btn-secondary">Initiate Approval</button>
              <button className="btn-secondary">Review Retention</button>
            </div>
          </div>

          {/* Recent Documents */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Documents</h3>
            <div className="space-y-3">
              {documents.slice(0, 3).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{doc.title}</p>
                    <p className="text-sm text-gray-500">
                      {doc.document_number} v{doc.version} • {doc.department}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                      {doc.status}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(doc.approval_status)}`}>
                      {doc.approval_status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Document Library</h3>
            <button className="btn-primary">Upload New Document</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {documents.map((doc) => (
                <li key={doc.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{doc.document_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}>
                            {doc.status}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(doc.approval_status)}`}>
                            {doc.approval_status}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDocumentTypeColor(doc.document_type)}`}>
                            {doc.document_type}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                      <p className="text-sm text-gray-500">
                        Version: {doc.version} • Department: {doc.department} • Owner: {doc.owner}
                      </p>
                      <p className="text-sm text-gray-500">
                        Created: {doc.created_date} • Modified: {doc.last_modified}
                        {doc.expiry_date && ` • Expires: ${doc.expiry_date}`}
                      </p>
                      <div className="mt-2 flex space-x-2">
                        {doc.regulatory_requirement.map((req, index) => (
                          <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {req}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Retention: {doc.retention_period} {doc.retention_unit} • Size: {formatFileSize(doc.file_size)}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => createNewVersion(doc)}
                        className="btn-secondary text-sm"
                      >
                        New Version
                      </button>
                      <button 
                        onClick={() => initiateApproval(doc)}
                        className="btn-secondary text-sm"
                      >
                        Approval
                      </button>
                      <button 
                        onClick={() => manageRetention(doc)}
                        className="btn-secondary text-sm"
                      >
                        Retention
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Versions Tab */}
      {activeTab === 'versions' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Document Versions</h3>
            <button className="btn-primary">Create New Version</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {documentVersions.map((version) => (
                <li key={version.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">
                          {documents.find(d => d.id === version.document_id)?.document_number} v{version.version}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {version.approved_by ? 'Approved' : 'Pending'}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {documents.find(d => d.id === version.document_id)?.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {version.change_description}
                      </p>
                      <p className="text-sm text-gray-500">
                        Created by: {version.created_by} • Date: {version.created_date}
                        {version.approved_by && ` • Approved by: ${version.approved_by} on ${version.approved_date}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        Hash: {version.file_hash} • Size: {formatFileSize(version.file_size)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Approvals Tab */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Approval Workflows</h3>
            <button className="btn-primary">Initiate Approval</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {approvalWorkflows.map((workflow) => (
                <li key={workflow.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">
                          {documents.find(d => d.id === workflow.document_id)?.document_number} v{workflow.version}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            workflow.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {workflow.status}
                          </span>
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Step {workflow.current_step} of {workflow.total_steps}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {documents.find(d => d.id === workflow.document_id)?.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        Current Approver: {workflow.current_approver}
                      </p>
                      <p className="text-sm text-gray-500">
                        Submitted: {workflow.submitted_date} • Due: {workflow.due_date}
                      </p>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Approvers:</p>
                        <div className="flex space-x-2 mt-1">
                          {workflow.approvers.map((approver, index) => (
                            <span key={index} className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                              index < workflow.current_step - 1 ? 'bg-green-100 text-green-800' : 
                              index === workflow.current_step - 1 ? 'bg-yellow-100 text-yellow-800' : 
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {approver}
                            </span>
                          ))}
                        </div>
                      </div>
                      {workflow.comments.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-medium text-gray-700">Comments:</p>
                          <div className="space-y-1 mt-1">
                            {workflow.comments.map((comment, index) => (
                              <p key={index} className="text-sm text-gray-600">• {comment}</p>
                            ))}
                          </div>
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

      {/* Retention Tab */}
      {activeTab === 'retention' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Records Retention</h3>
            <button className="btn-primary">Update Retention Policy</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {documents.map((doc) => (
                <li key={doc.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{doc.document_number}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            doc.expiry_date && new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
                              ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {doc.expiry_date && new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
                              ? 'Expiring Soon' : 'Active'
                            }
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{doc.title}</p>
                      <p className="text-sm text-gray-500">
                        Retention: {doc.retention_period} {doc.retention_unit}
                        {doc.expiry_date && ` • Expires: ${doc.expiry_date}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        Type: {doc.document_type} • Department: {doc.department}
                      </p>
                      <div className="mt-2 flex space-x-2">
                        {doc.regulatory_requirement.map((req, index) => (
                          <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {req}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => manageRetention(doc)}
                        className="btn-secondary text-sm"
                      >
                        Manage
                      </button>
                      <button className="btn-secondary text-sm">
                        Archive
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Policies Tab */}
      {activeTab === 'policies' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Retention Policies</h3>
            <button className="btn-primary">Create Policy</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {retentionPolicies.map((policy) => (
                <li key={policy.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{policy.document_type}</p>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {policy.retention_period} {policy.retention_unit}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        Regulatory Requirement: {policy.regulatory_requirement}
                      </p>
                      <p className="text-sm text-gray-500">
                        Disposal Method: {policy.disposal_method}
                      </p>
                      <p className="text-sm text-gray-500">
                        Archive Location: {policy.archive_location}
                      </p>
                      <p className="text-sm text-gray-500">
                        Last Review: {policy.last_review_date}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="btn-secondary text-sm">Edit</button>
                      <button className="btn-secondary text-sm">Review</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Modals */}
      {showVersionModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Version</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Document:</strong> {selectedDocument.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Current Version:</strong> {selectedDocument.version}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Document Number:</strong> {selectedDocument.document_number}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowVersionModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Creating new version for document:', selectedDocument.id)
                    setShowVersionModal(false)
                    alert('New version creation initiated.')
                  }}
                  className="btn-primary"
                >
                  Create Version
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showApprovalModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Initiate Approval Workflow</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Document:</strong> {selectedDocument.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Version:</strong> {selectedDocument.version}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Department:</strong> {selectedDocument.department}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Initiating approval for document:', selectedDocument.id)
                    setShowApprovalModal(false)
                    alert('Approval workflow initiated.')
                  }}
                  className="btn-primary"
                >
                  Start Approval
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRetentionModal && selectedDocument && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Manage Retention</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Document:</strong> {selectedDocument.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Current Retention:</strong> {selectedDocument.retention_period} {selectedDocument.retention_unit}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Expiry Date:</strong> {selectedDocument.expiry_date || 'Not set'}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowRetentionModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Managing retention for document:', selectedDocument.id)
                    setShowRetentionModal(false)
                    alert('Retention management initiated.')
                  }}
                  className="btn-primary"
                >
                  Update Retention
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}