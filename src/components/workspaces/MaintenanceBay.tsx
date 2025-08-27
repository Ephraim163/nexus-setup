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
}

interface CRS {
  id: string
  crs_number: string
  title: string
  status: string
  aircraft_tail: string
  due_date: string
  compliance_impact: string
}

interface RII {
  id: string
  rii_number: string
  title: string
  status: string
  aircraft_tail: string
  inspector: string
  compliance_status: string
}

export default function MaintenanceBay() {
  const [activeTab, setActiveTab] = useState('work-orders')
  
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
      gcaa_clause: 'CAR M.A.301'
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
      compliance_status: 'compliant'
    }
  ]

  const crsItems: CRS[] = [
    {
      id: '1',
      crs_number: 'CRS-2024-001',
      title: 'Engine Oil Analysis Review',
      status: 'pending',
      aircraft_tail: 'N12345',
      due_date: '2024-02-15',
      compliance_impact: 'EASA Part M.A.301'
    }
  ]

  const riiItems: RII[] = [
    {
      id: '1',
      rii_number: 'RII-2024-001',
      title: 'Landing Gear Inspection',
      status: 'completed',
      aircraft_tail: 'N12345',
      inspector: 'Mike Johnson',
      compliance_status: 'compliant'
    }
  ]

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'review': return 'text-purple-600 bg-purple-100'
      case 'open': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Maintenance Bay</h1>
        <p className="text-blue-100">Work Orders, CRS, RII, Findings & Defect Rectification</p>
        <div className="mt-4 flex space-x-4 text-sm">
          <div className="bg-blue-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{workOrders.filter(wo => wo.status !== 'completed').length}</span> Active WOs
          </div>
          <div className="bg-blue-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{crsItems.filter(c => c.status === 'pending').length}</span> Pending CRS
          </div>
          <div className="bg-blue-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{riiItems.filter(r => r.status === 'pending').length}</span> Pending RII
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'work-orders', label: 'Work Orders', count: workOrders.length },
            { id: 'crs', label: 'CRS', count: crsItems.length },
            { id: 'rii', label: 'RII', count: riiItems.length },
            { id: 'compliance', label: 'Compliance', count: workOrders.filter(wo => wo.compliance_status !== 'compliant').length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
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
      {activeTab === 'work-orders' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Work Orders</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              New Work Order
            </button>
          </div>
          
          <div className="grid gap-4">
            {workOrders.map((wo) => (
              <div key={wo.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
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
                        <span className="font-medium">Hours:</span> {wo.estimated_hours}h
                      </div>
                      <div>
                        <span className="font-medium">Compliance:</span> {wo.compliance_status}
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

      {activeTab === 'crs' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Certification Review Sheets (CRS)</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              New CRS
            </button>
          </div>
          
          <div className="grid gap-4">
            {crsItems.map((crs) => (
              <div key={crs.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-medium text-slate-900">{crs.crs_number}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(crs.status)}`}>
                    {crs.status}
                  </span>
                </div>
                <h3 className="font-medium text-slate-900 mb-3">{crs.title}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">Aircraft:</span> {crs.aircraft_tail}
                  </div>
                  <div>
                    <span className="font-medium">Due Date:</span> {crs.due_date}
                  </div>
                  <div>
                    <span className="font-medium">Impact:</span> {crs.compliance_impact}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rii' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Required Inspection Items (RII)</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              New RII
            </button>
          </div>
          
          <div className="grid gap-4">
            {riiItems.map((rii) => (
              <div key={rii.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-medium text-slate-900">{rii.rii_number}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(rii.status)}`}>
                    {rii.status}
                  </span>
                </div>
                <h3 className="font-medium text-slate-900 mb-3">{rii.title}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">Aircraft:</span> {rii.aircraft_tail}
                  </div>
                  <div>
                    <span className="font-medium">Inspector:</span> {rii.inspector}
                  </div>
                  <div>
                    <span className="font-medium">Compliance:</span> 
                    <span className={`ml-1 px-2 py-1 rounded-full text-xs ${getComplianceColor(rii.compliance_status)}`}>
                      {rii.compliance_status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'compliance' && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">Compliance Overview</h2>
          
          {/* Compliance Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Compliant Items</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {workOrders.filter(wo => wo.compliance_status === 'compliant').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Pending Review</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {workOrders.filter(wo => wo.compliance_status === 'pending').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-red-100 rounded-lg">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-600">Non-Compliant</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {workOrders.filter(wo => wo.compliance_status === 'non_compliant').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Regulatory Clauses Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Regulatory Clauses Impact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-blue-700 mb-2">EASA Clauses</h4>
                <div className="space-y-2">
                  {Array.from(new Set(workOrders.filter(wo => wo.easa_clause).map(wo => wo.easa_clause))).map((clause, index) => (
                    <div key={index} className="text-sm bg-blue-50 p-2 rounded">
                      {clause}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-green-700 mb-2">FAA Clauses</h4>
                <div className="space-y-2">
                  {Array.from(new Set(workOrders.filter(wo => wo.faa_clause).map(wo => wo.faa_clause))).map((clause, index) => (
                    <div key={index} className="text-sm bg-green-50 p-2 rounded">
                      {clause}
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-purple-700 mb-2">GCAA Clauses</h4>
                <div className="space-y-2">
                  {Array.from(new Set(workOrders.filter(wo => wo.gcaa_clause).map(wo => wo.gcaa_clause))).map((clause, index) => (
                    <div key={index} className="text-sm bg-purple-50 p-2 rounded">
                      {clause}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
