'use client'

import { useState } from 'react'

interface RetentionRecord {
  id: string
  record_type: string
  record_id: string
  title: string
  created_date: string
  retention_period: number
  retention_unit: 'years' | 'months' | 'days'
  expiry_date: string
  status: 'active' | 'expiring_soon' | 'expired' | 'archived' | 'disposed'
  regulatory_requirement: string
  department: string
  owner: string
  archive_location?: string
  disposal_date?: string
  disposal_method?: string
  audit_trail: string[]
}

interface RetentionPolicy {
  id: string
  record_type: string
  retention_period: number
  retention_unit: 'years' | 'months' | 'days'
  regulatory_requirement: string
  disposal_method: string
  archive_location: string
  last_review_date: string
  next_review_date: string
  compliance_status: string
}

interface ArchivalJob {
  id: string
  job_type: 'scheduled' | 'manual' | 'compliance'
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  records_count: number
  processed_count: number
  failed_count: number
  started_at: string
  completed_at?: string
  initiated_by: string
  error_message?: string
}

interface ComplianceReport {
  id: string
  report_date: string
  total_records: number
  compliant_records: number
  non_compliant_records: number
  expiring_soon: number
  overdue_disposal: number
  regulatory_authority: string
  compliance_score: number
  findings: string[]
  recommendations: string[]
}

export default function RecordsRetention() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedRecord, setSelectedRecord] = useState<RetentionRecord | null>(null)
  const [showDisposalModal, setShowDisposalModal] = useState(false)
  const [showArchiveModal, setShowArchiveModal] = useState(false)
  const [showPolicyModal, setShowPolicyModal] = useState(false)
  
  // Mock data for demonstration
  const retentionRecords: RetentionRecord[] = [
    {
      id: '1',
      record_type: 'Work Order',
      record_id: 'WO-2020-001',
      title: 'Engine Overhaul - Aircraft N12345',
      created_date: '2020-01-15',
      retention_period: 10,
      retention_unit: 'years',
      expiry_date: '2030-01-15',
      status: 'active',
      regulatory_requirement: 'EASA Part 145.A.45',
      department: 'Maintenance',
      owner: 'Mike Johnson',
      audit_trail: ['Created: 2020-01-15', 'Updated: 2020-01-20', 'Completed: 2020-01-25']
    },
    {
      id: '2',
      record_type: 'Training Record',
      record_id: 'TR-2018-001',
      title: 'Type Rating Training - Mike Johnson',
      created_date: '2018-06-15',
      retention_period: 15,
      retention_unit: 'years',
      expiry_date: '2033-06-15',
      status: 'active',
      regulatory_requirement: 'EASA Part 145.A.30',
      department: 'HR',
      owner: 'HR Manager',
      audit_trail: ['Created: 2018-06-15', 'Training completed: 2018-07-15', 'Certified: 2018-07-20']
    },
    {
      id: '3',
      record_type: 'Audit Report',
      record_id: 'AUD-2017-001',
      title: 'Annual EASA Compliance Audit 2017',
      created_date: '2017-12-15',
      retention_period: 7,
      retention_unit: 'years',
      expiry_date: '2024-12-15',
      status: 'expired',
      regulatory_requirement: 'ISO 9001',
      department: 'Quality',
      owner: 'Quality Manager',
      archive_location: 'Secure off-site facility',
      audit_trail: ['Created: 2017-12-15', 'Audit completed: 2017-12-20', 'Archived: 2024-12-16']
    },
    {
      id: '4',
      record_type: 'Tool Calibration',
      record_id: 'CAL-2015-001',
      title: 'Torque Wrench Calibration Record',
      created_date: '2015-03-15',
      retention_period: 7,
      retention_unit: 'years',
      expiry_date: '2022-03-15',
      status: 'disposed',
      regulatory_requirement: 'EASA Part 145.A.25',
      department: 'Tool Crib',
      owner: 'Tool Crib Manager',
      disposal_date: '2022-04-01',
      disposal_method: 'Secure digital deletion',
      audit_trail: ['Created: 2015-03-15', 'Calibrated: 2015-03-15', 'Expired: 2022-03-15', 'Disposed: 2022-04-01']
    }
  ]

  const retentionPolicies: RetentionPolicy[] = [
    {
      id: '1',
      record_type: 'Maintenance Records',
      retention_period: 10,
      retention_unit: 'years',
      regulatory_requirement: 'EASA Part 145.A.45',
      disposal_method: 'Secure shredding after archival period',
      archive_location: 'Secure off-site facility',
      last_review_date: '2024-01-15',
      next_review_date: '2025-01-15',
      compliance_status: 'compliant'
    },
    {
      id: '2',
      record_type: 'Training Records',
      retention_period: 15,
      retention_unit: 'years',
      regulatory_requirement: 'EASA Part 145.A.30',
      disposal_method: 'Secure digital deletion after archival period',
      archive_location: 'Encrypted cloud storage',
      last_review_date: '2024-01-15',
      next_review_date: '2025-01-15',
      compliance_status: 'compliant'
    },
    {
      id: '3',
      record_type: 'Audit Records',
      retention_period: 7,
      retention_unit: 'years',
      regulatory_requirement: 'ISO 9001',
      disposal_method: 'Secure deletion after archival period',
      archive_location: 'Compliance database',
      last_review_date: '2024-01-15',
      next_review_date: '2025-01-15',
      compliance_status: 'compliant'
    },
    {
      id: '4',
      record_type: 'Tool Calibration Records',
      retention_period: 7,
      retention_unit: 'years',
      regulatory_requirement: 'EASA Part 145.A.25',
      disposal_method: 'Secure digital deletion after archival period',
      archive_location: 'Tool management system',
      last_review_date: '2024-01-15',
      next_review_date: '2025-01-15',
      compliance_status: 'compliant'
    }
  ]

  const archivalJobs: ArchivalJob[] = [
    {
      id: '1',
      job_type: 'scheduled',
      status: 'completed',
      records_count: 150,
      processed_count: 150,
      failed_count: 0,
      started_at: '2024-01-15 02:00:00',
      completed_at: '2024-01-15 02:15:00',
      initiated_by: 'System'
    },
    {
      id: '2',
      job_type: 'compliance',
      status: 'in_progress',
      records_count: 25,
      processed_count: 15,
      failed_count: 0,
      started_at: '2024-01-20 10:00:00',
      initiated_by: 'Quality Manager'
    },
    {
      id: '3',
      job_type: 'manual',
      status: 'pending',
      records_count: 10,
      processed_count: 0,
      failed_count: 0,
      started_at: '2024-01-21 14:00:00',
      initiated_by: 'HR Manager'
    }
  ]

  const complianceReports: ComplianceReport[] = [
    {
      id: '1',
      report_date: '2024-01-20',
      total_records: 1250,
      compliant_records: 1180,
      non_compliant_records: 70,
      expiring_soon: 45,
      overdue_disposal: 25,
      regulatory_authority: 'EASA, FAA, GCAA',
      compliance_score: 94.4,
      findings: [
        '25 records overdue for disposal',
        '45 records expiring within 30 days',
        '3 retention policies due for review'
      ],
      recommendations: [
        'Schedule disposal of overdue records',
        'Review expiring records for extension',
        'Update retention policies by Q2 2024'
      ]
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'expiring_soon': return 'text-yellow-600 bg-yellow-100'
      case 'expired': return 'text-orange-600 bg-orange-100'
      case 'archived': return 'text-blue-600 bg-blue-100'
      case 'disposed': return 'text-gray-600 bg-gray-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getJobStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'failed': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getComplianceScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const calculateDaysUntilExpiry = (expiryDate: string) => {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const initiateDisposal = (record: RetentionRecord) => {
    setSelectedRecord(record)
    setShowDisposalModal(true)
  }

  const initiateArchive = (record: RetentionRecord) => {
    setSelectedRecord(record)
    setShowArchiveModal(true)
  }

  const updatePolicy = (policy: RetentionPolicy) => {
    setShowPolicyModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Records Retention with Next Phase Features */}
      
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'records', 'policies', 'archival', 'compliance', 'reports'].map((tab) => (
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
          {/* Retention Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Records</p>
                  <p className="text-2xl font-bold text-gray-900">{retentionRecords.length}</p>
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
                  <p className="text-sm font-medium text-gray-500">Active Records</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {retentionRecords.filter(r => r.status === 'active').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {retentionRecords.filter(r => r.status === 'expiring_soon').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Overdue Disposal</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {retentionRecords.filter(r => r.status === 'expired').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Overview */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Compliance Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Overall Compliance Score</h4>
                <div className="flex items-center">
                  <span className={`text-3xl font-bold ${getComplianceScoreColor(94.4)}`}>94.4%</span>
                  <span className="ml-2 text-sm text-gray-500">Compliant</span>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: '94.4%' }}
                  ></div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Regulatory Coverage</h4>
                <div className="space-y-2">
                  {['EASA Part 145', 'FAA 14 CFR 145', 'GCAA CAR 145', 'ISO 9001'].map((reg) => (
                    <div key={reg} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{reg}</span>
                      <span className="text-sm font-medium text-green-600">✓ Compliant</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button className="btn-primary">Run Retention Review</button>
              <button className="btn-secondary">Schedule Archival</button>
              <button className="btn-secondary">Generate Compliance Report</button>
              <button className="btn-secondary">Update Policies</button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Retention Activity</h3>
            <div className="space-y-3">
              {archivalJobs.slice(0, 3).map((job) => (
                <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{job.job_type} Archival Job</p>
                    <p className="text-sm text-gray-500">
                      {job.records_count} records • {job.processed_count} processed
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobStatusColor(job.status)}`}>
                      {job.status}
                    </span>
                    <span className="text-sm text-gray-500">{formatDate(job.started_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Records Tab */}
      {activeTab === 'records' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Retention Records</h3>
            <button className="btn-primary">Add New Record</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {retentionRecords.map((record) => (
                <li key={record.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{record.record_id}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                            {record.status}
                          </span>
                          {record.status === 'active' && (
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              calculateDaysUntilExpiry(record.expiry_date) <= 30 ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                            }`}>
                              {calculateDaysUntilExpiry(record.expiry_date) <= 30 ? 'Expiring Soon' : 'Active'}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-gray-900">{record.title}</p>
                      <p className="text-sm text-gray-500">
                        Type: {record.record_type} • Department: {record.department} • Owner: {record.owner}
                      </p>
                      <p className="text-sm text-gray-500">
                        Created: {formatDate(record.created_date)} • Retention: {record.retention_period} {record.retention_unit}
                      </p>
                      <p className="text-sm text-gray-500">
                        Expires: {formatDate(record.expiry_date)}
                        {record.status === 'archived' && ` • Archived: ${record.archive_location}`}
                        {record.status === 'disposed' && ` • Disposed: ${formatDate(record.disposal_date!)} via ${record.disposal_method}`}
                      </p>
                      <div className="mt-2 flex space-x-2">
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {record.regulatory_requirement}
                        </span>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Audit Trail:</p>
                        <div className="space-y-1 mt-1">
                          {record.audit_trail.map((entry, index) => (
                            <p key={index} className="text-sm text-gray-600">• {entry}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {record.status === 'active' && (
                        <>
                          <button 
                            onClick={() => initiateArchive(record)}
                            className="btn-secondary text-sm"
                          >
                            Archive
                          </button>
                          <button 
                            onClick={() => initiateDisposal(record)}
                            className="btn-secondary text-sm"
                          >
                            Dispose
                          </button>
                        </>
                      )}
                      {record.status === 'expired' && (
                        <button 
                          onClick={() => initiateDisposal(record)}
                          className="btn-primary text-sm"
                        >
                          Dispose Now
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

      {/* Policies Tab */}
      {activeTab === 'policies' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Retention Policies</h3>
            <button className="btn-primary">Create New Policy</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {retentionPolicies.map((policy) => (
                <li key={policy.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{policy.record_type}</p>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {policy.retention_period} {policy.retention_unit}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            policy.compliance_status === 'compliant' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {policy.compliance_status}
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
                        Last Review: {formatDate(policy.last_review_date)} • Next Review: {formatDate(policy.next_review_date)}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => updatePolicy(policy)}
                        className="btn-secondary text-sm"
                      >
                        Edit
                      </button>
                      <button className="btn-secondary text-sm">
                        Review
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Archival Tab */}
      {activeTab === 'archival' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Archival Jobs</h3>
            <button className="btn-primary">Schedule New Job</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {archivalJobs.map((job) => (
                <li key={job.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">Job #{job.id}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getJobStatusColor(job.status)}`}>
                            {job.status}
                          </span>
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {job.job_type}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        Records: {job.records_count} • Processed: {job.processed_count} • Failed: {job.failed_count}
                      </p>
                      <p className="text-sm text-gray-500">
                        Started: {formatDate(job.started_at)}
                        {job.completed_at && ` • Completed: ${formatDate(job.completed_at)}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        Initiated by: {job.initiated_by}
                        {job.error_message && (
                          <span className="text-red-600"> • Error: {job.error_message}</span>
                        )}
                      </p>
                      {job.status === 'in_progress' && (
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${(job.processed_count / job.records_count) * 100}%` }}
                          ></div>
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

      {/* Compliance Tab */}
      {activeTab === 'compliance' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Compliance Monitoring</h3>
            <button className="btn-primary">Generate Report</button>
          </div>
          
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {complianceReports.map((report) => (
                <li key={report.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">Report #{report.id}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceScoreColor(report.compliance_score)}`}>
                            {report.compliance_score}% Compliant
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        Date: {formatDate(report.report_date)} • Authority: {report.regulatory_authority}
                      </p>
                      <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700">Total Records</p>
                          <p className="text-lg font-bold text-gray-900">{report.total_records}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Compliant</p>
                          <p className="text-lg font-bold text-green-600">{report.compliant_records}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Non-Compliant</p>
                          <p className="text-lg font-bold text-red-600">{report.non_compliant_records}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-700">Expiring Soon</p>
                          <p className="text-lg font-bold text-yellow-600">{report.expiring_soon}</p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <p className="text-sm font-medium text-gray-700">Findings:</p>
                        <div className="space-y-1 mt-1">
                          {report.findings.map((finding, index) => (
                            <p key={index} className="text-sm text-gray-600">• {finding}</p>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Recommendations:</p>
                        <div className="space-y-1 mt-1">
                          {report.recommendations.map((rec, index) => (
                            <p key={index} className="text-sm text-gray-600">• {rec}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">Retention Reports</h3>
            <button className="btn-primary">Create Custom Report</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Standard Reports</h4>
              <div className="space-y-3">
                <button className="w-full text-left p-3 bg-gray-50 rounded hover:bg-gray-100">
                  <p className="font-medium text-gray-900">Monthly Retention Summary</p>
                  <p className="text-sm text-gray-500">Overview of all retention activities</p>
                </button>
                <button className="w-full text-left p-3 bg-gray-50 rounded hover:bg-gray-100">
                  <p className="font-medium text-gray-900">Compliance Status Report</p>
                  <p className="text-sm text-gray-500">Regulatory compliance overview</p>
                </button>
                <button className="w-full text-left p-3 bg-gray-50 rounded hover:bg-gray-100">
                  <p className="font-medium text-gray-900">Disposal Schedule</p>
                  <p className="text-sm text-gray-500">Upcoming disposal activities</p>
                </button>
                <button className="w-full text-left p-3 bg-gray-50 rounded hover:bg-gray-100">
                  <p className="font-medium text-gray-900">Policy Review Report</p>
                  <p className="text-sm text-gray-500">Retention policy status</p>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Custom Reports</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                    <option>Retention Summary</option>
                    <option>Compliance Analysis</option>
                    <option>Disposal Tracking</option>
                    <option>Policy Compliance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                    <option>Last 6 months</option>
                    <option>Last year</option>
                    <option>Custom range</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select className="w-full border border-gray-300 rounded-md px-3 py-2">
                    <option>All Departments</option>
                    <option>Maintenance</option>
                    <option>HR</option>
                    <option>Quality</option>
                    <option>Tool Crib</option>
                  </select>
                </div>
                <button className="w-full btn-primary">Generate Report</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showDisposalModal && selectedRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Initiate Disposal</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Record:</strong> {selectedRecord.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Type:</strong> {selectedRecord.record_type}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Expiry Date:</strong> {formatDate(selectedRecord.expiry_date)}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Regulatory Requirement:</strong> {selectedRecord.regulatory_requirement}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowDisposalModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Initiating disposal for record:', selectedRecord.id)
                    setShowDisposalModal(false)
                    alert('Disposal process initiated.')
                  }}
                  className="btn-primary"
                >
                  Confirm Disposal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showArchiveModal && selectedRecord && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Archive Record</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Record:</strong> {selectedRecord.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Type:</strong> {selectedRecord.record_type}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Current Status:</strong> {selectedRecord.status}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowArchiveModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Archiving record:', selectedRecord.id)
                    setShowArchiveModal(false)
                    alert('Record archival initiated.')
                  }}
                  className="btn-primary"
                >
                  Archive Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showPolicyModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Update Retention Policy</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Policy Type:</strong> Maintenance Records
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Current Retention:</strong> 10 years
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Regulatory Requirement:</strong> EASA Part 145.A.45
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowPolicyModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Updating retention policy')
                    setShowPolicyModal(false)
                    alert('Policy update initiated.')
                  }}
                  className="btn-primary"
                >
                  Update Policy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}