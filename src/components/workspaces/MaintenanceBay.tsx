'use client'

import { useState } from 'react'

interface WorkOrder {
  id: string
  wo_number: string
  title: string
  priority: string
  status: string
  aircraft_tail: string
  aircraft_msn: string
  assigned_technician: string
  estimated_hours: number
  compliance_status: string
  easa_clause?: string
  faa_clause?: string
  gcaa_clause?: string
  revision: number
  parent_wo_id?: string
  is_corrective: boolean
  defect_description?: string
  engineer_id: string
  engineer_name: string
  created_date: string
  due_date: string
  completed_date?: string
  purchase_order_id?: string
  references: string[]
  task_cards: TaskCard[]
  print_events: PrintEvent[]
  notifications: Notification[]
}

interface TaskCard {
  id: string
  task_number: string
  title: string
  description: string
  status: string
  assigned_technician_id: string
  assigned_technician_name: string
  estimated_hours: number
  actual_hours?: number
  started_at?: string
  completed_at?: string
  defect_found?: boolean
  defect_description?: string
  inspector_required: boolean
  rii_required: boolean
  references: string[]
  tools_required: string[]
  parts_required: string[]
}

interface CorrectiveWorkOrder {
  id: string
  cwo_number: string
  parent_wo_id: string
  title: string
  defect_description: string
  status: string
  priority: string
  assigned_technician: string
  engineer_id: string
  engineer_name: string
  inspector_id: string
  inspector_name: string
  created_date: string
  due_date: string
  completed_date?: string
  task_cards: TaskCard[]
  evidence_photos: string[]
  rii_signature_required: boolean
  rii_signatures: RIISignature[]
}

interface RIISignature {
  id: string
  inspector_id: string
  inspector_name: string
  signature_date: string
  signature_hash: string
  comments: string
}

interface PrintEvent {
  id: string
  document_type: 'job_card' | 'nrc' | 'task_sheet'
  printed_by: string
  printed_at: string
  qr_code: string
  barcode: string
  document_hash: string
  print_count: number
}

interface Notification {
  id: string
  type: 'wo_created' | 'task_complete' | 'inspection_required' | 'defect_found' | 'crs_pending' | 'crs_issued'
  recipient_role: string
  recipient_id: string
  message: string
  created_at: string
  read_at?: string
  action_required: boolean
  action_url: string
}

interface AircraftDashboard {
  aircraft_msn: string
  aircraft_tail: string
  aircraft_type: string
  open_work_orders: number
  closed_work_orders: number
  corrective_work_orders: number
  pending_inspections: number
  crs_status: string
  last_maintenance: string
  next_maintenance: string
  compliance_score: number
}

interface CRS {
  id: string
  crs_number: string
  title: string
  status: string
  aircraft_tail: string
  aircraft_msn: string
  work_order_id: string
  due_date: string
  compliance_impact: string
  inspector_id: string
  inspector_name: string
  issued_date?: string
  revision_history: string[]
}

interface RII {
  id: string
  rii_number: string
  title: string
  status: string
  aircraft_tail: string
  aircraft_msn: string
  work_order_id: string
  inspector_id: string
  inspector_name: string
  compliance_status: string
  inspection_date?: string
  findings: string[]
  evidence_photos: string[]
  dual_signature_required: boolean
  signatures: RIISignature[]
}

export default function MaintenanceBay() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedAircraft, setSelectedAircraft] = useState<string>('all')
  const [userRole, setUserRole] = useState<string>('technician')
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [showDefectModal, setShowDefectModal] = useState(false)
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null)
  
  // Mock data for demonstration
  const aircraftDashboards: AircraftDashboard[] = [
    {
      aircraft_msn: 'MSN001',
      aircraft_tail: 'N12345',
      aircraft_type: 'Boeing 737-800',
      open_work_orders: 3,
      closed_work_orders: 15,
      corrective_work_orders: 1,
      pending_inspections: 2,
      crs_status: 'pending',
      last_maintenance: '2024-01-15',
      next_maintenance: '2024-02-15',
      compliance_score: 94
    },
    {
      aircraft_msn: 'MSN002',
      aircraft_tail: 'N67890',
      aircraft_type: 'Airbus A320',
      open_work_orders: 1,
      closed_work_orders: 12,
      corrective_work_orders: 0,
      pending_inspections: 1,
      crs_status: 'issued',
      last_maintenance: '2024-01-20',
      next_maintenance: '2024-02-20',
      compliance_score: 98
    }
  ]

  const workOrders: WorkOrder[] = [
    {
      id: '1',
      wo_number: 'WO-2024-001',
      title: 'Replace landing gear hydraulic seals',
      priority: 'high',
      status: 'in_progress',
      aircraft_tail: 'N12345',
      aircraft_msn: 'MSN001',
      assigned_technician: 'Mike Johnson',
      estimated_hours: 8,
      compliance_status: 'pending',
      easa_clause: 'Part M.A.301',
      faa_clause: '14 CFR 43.13',
      gcaa_clause: 'CAR M.A.301',
      revision: 0,
      is_corrective: false,
      engineer_id: 'eng_001',
      engineer_name: 'Sarah Chen',
      created_date: '2024-01-15',
      due_date: '2024-01-25',
      purchase_order_id: 'PO-2024-001',
      references: ['AMM 32-10-00', 'IPC 32-10-01'],
      task_cards: [
        {
          id: 'tc_001',
          task_number: 'TC-001',
          title: 'Remove landing gear access panels',
          description: 'Remove panels to access hydraulic system',
          status: 'completed',
          assigned_technician_id: 'tech_001',
          assigned_technician_name: 'Mike Johnson',
          estimated_hours: 2,
          actual_hours: 2,
          started_at: '2024-01-20 08:00:00',
          completed_at: '2024-01-20 10:00:00',
          defect_found: false,
          inspector_required: true,
          rii_required: false,
          references: ['AMM 32-10-00'],
          tools_required: ['Socket Set', 'Torque Wrench'],
          parts_required: ['Gaskets', 'Seals']
        }
      ],
      print_events: [],
      notifications: []
    },
    {
      id: '2',
      wo_number: 'WO-2024-002',
      title: 'Engine oil change and inspection',
      priority: 'medium',
      status: 'open',
      aircraft_tail: 'N67890',
      aircraft_msn: 'MSN002',
      assigned_technician: 'Sarah Chen',
      estimated_hours: 4,
      compliance_status: 'compliant',
      revision: 0,
      is_corrective: false,
      engineer_id: 'eng_002',
      engineer_name: 'Mike Johnson',
      created_date: '2024-01-18',
      due_date: '2024-01-28',
      references: ['AMM 71-00-00'],
      task_cards: [],
      print_events: [],
      notifications: []
    }
  ]

  const correctiveWorkOrders: CorrectiveWorkOrder[] = [
    {
      id: '1',
      cwo_number: 'CWO-2024-001',
      parent_wo_id: '1',
      title: 'Landing gear hydraulic leak found',
      defect_description: 'Hydraulic fluid leak detected during landing gear operation test',
      status: 'in_progress',
      priority: 'high',
      assigned_technician: 'Mike Johnson',
      engineer_id: 'eng_001',
      engineer_name: 'Sarah Chen',
      inspector_id: 'insp_001',
      inspector_name: 'John Smith',
      created_date: '2024-01-20',
      due_date: '2024-01-22',
      task_cards: [
        {
          id: 'tc_cwo_001',
          task_number: 'TC-CWO-001',
          title: 'Replace hydraulic line fitting',
          description: 'Replace leaking fitting with new part',
          status: 'in_progress',
          assigned_technician_id: 'tech_001',
          assigned_technician_name: 'Mike Johnson',
          estimated_hours: 3,
          started_at: '2024-01-21 08:00:00',
          defect_found: false,
          inspector_required: true,
          rii_required: true,
          references: ['AMM 32-10-00', 'IPC 32-10-01'],
          tools_required: ['Flare Tool', 'Torque Wrench'],
          parts_required: ['Hydraulic Fitting', 'O-rings']
        }
      ],
      evidence_photos: ['photo_001.jpg', 'photo_002.jpg'],
      rii_signature_required: true,
      rii_signatures: []
    }
  ]

  const crsItems: CRS[] = [
    {
      id: '1',
      crs_number: 'CRS-2024-001',
      title: 'Engine Oil Analysis Review',
      status: 'pending',
      aircraft_tail: 'N12345',
      aircraft_msn: 'MSN001',
      work_order_id: '1',
      due_date: '2024-02-15',
      compliance_impact: 'EASA Part M.A.301',
      inspector_id: 'insp_001',
      inspector_name: 'John Smith',
      revision_history: ['Initial review', 'Oil analysis completed']
    }
  ]

  const riiItems: RII[] = [
    {
      id: '1',
      rii_number: 'RII-2024-001',
      title: 'Landing Gear Inspection',
      status: 'completed',
      aircraft_tail: 'N12345',
      aircraft_msn: 'MSN001',
      work_order_id: '1',
      inspector_id: 'insp_001',
      inspector_name: 'John Smith',
      compliance_status: 'compliant',
      inspection_date: '2024-01-20',
      findings: ['Hydraulic system operational', 'No leaks detected'],
      evidence_photos: ['inspection_001.jpg'],
      dual_signature_required: false,
      signatures: [
        {
          id: 'sig_001',
          inspector_id: 'insp_001',
          inspector_name: 'John Smith',
          signature_date: '2024-01-20 15:30:00',
          signature_hash: 'sha256:abc123...',
          comments: 'Inspection completed successfully'
        }
      ]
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

  const canPrintDocuments = (role: string) => {
    return role === 'engineer'
  }

  const handlePrintJobCard = (workOrder: WorkOrder) => {
    if (!canPrintDocuments(userRole)) {
      alert('Only Engineers can print Job Cards and NRCs')
      return
    }
    setSelectedWorkOrder(workOrder)
    setShowPrintModal(true)
  }

  const handleDefectFound = (taskCard: TaskCard, workOrder: WorkOrder) => {
    setSelectedWorkOrder(workOrder)
    setShowDefectModal(true)
  }

  const getRoleBasedFilters = () => {
    switch (userRole) {
      case 'technician':
        return workOrders.filter(wo => wo.assigned_technician === 'Mike Johnson')
      case 'inspector':
        return workOrders.filter(wo => wo.task_cards.some(tc => tc.inspector_required))
      case 'engineer':
        return workOrders.filter(wo => wo.engineer_id === 'eng_001')
      case 'qa':
        return workOrders.filter(wo => wo.status === 'review')
      default:
        return workOrders
    }
  }

  const filteredWorkOrders = getRoleBasedFilters()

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
            <span className="font-semibold">{correctiveWorkOrders.length}</span> Corrective WOs
          </div>
          <div className="bg-blue-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{crsItems.filter(c => c.status === 'pending').length}</span> Pending CRS
          </div>
          <div className="bg-blue-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{riiItems.filter(r => r.status === 'pending').length}</span> Pending RII
          </div>
        </div>
        
        {/* Role Selector */}
        <div className="mt-4">
          <label className="text-sm text-blue-100 mr-2">Role:</label>
          <select 
            value={userRole} 
            onChange={(e) => setUserRole(e.target.value)}
            className="bg-blue-700 text-white border border-blue-500 rounded px-2 py-1 text-sm"
          >
            <option value="planner">Planner</option>
            <option value="engineer">Engineer</option>
            <option value="technician">Technician</option>
            <option value="inspector">Inspector</option>
            <option value="qa">QA/CRS</option>
            <option value="vendor">Vendor</option>
            <option value="auditor">Auditor</option>
          </select>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'dashboard', label: 'Universal Dashboard', count: aircraftDashboards.length },
            { id: 'work-orders', label: 'Work Orders', count: filteredWorkOrders.length },
            { id: 'corrective-wo', label: 'Corrective WOs', count: correctiveWorkOrders.length },
            { id: 'crs', label: 'CRS', count: crsItems.length },
            { id: 'rii', label: 'RII', count: riiItems.length },
            { id: 'notifications', label: 'Notifications', count: 0 },
            { id: 'print-management', label: 'Print Management', count: 0 }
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
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">Universal Aircraft Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {aircraftDashboards.map((dashboard) => (
              <div key={dashboard.aircraft_msn} className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">{dashboard.aircraft_type}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    dashboard.compliance_score >= 90 ? 'bg-green-100 text-green-800' :
                    dashboard.compliance_score >= 80 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {dashboard.compliance_score}% Compliant
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm text-slate-600 mb-4">
                  <div>
                    <span className="font-medium">MSN:</span> {dashboard.aircraft_msn}
                  </div>
                  <div>
                    <span className="font-medium">Tail:</span> {dashboard.aircraft_tail}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-blue-50 p-3 rounded">
                    <div className="font-medium text-blue-900">{dashboard.open_work_orders}</div>
                    <div className="text-xs text-blue-600">Open WOs</div>
                  </div>
                  <div className="bg-green-50 p-3 rounded">
                    <div className="font-medium text-green-900">{dashboard.closed_work_orders}</div>
                    <div className="text-xs text-green-600">Closed WOs</div>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded">
                    <div className="font-medium text-yellow-900">{dashboard.corrective_work_orders}</div>
                    <div className="text-xs text-yellow-600">Corrective WOs</div>
                  </div>
                  <div className="bg-purple-50 p-3 rounded">
                    <div className="font-medium text-purple-900">{dashboard.pending_inspections}</div>
                    <div className="text-xs text-purple-600">Pending Inspections</div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Last Maintenance: {dashboard.last_maintenance}</span>
                    <span className="text-slate-600">Next: {dashboard.next_maintenance}</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-sm font-medium text-slate-700">CRS Status: </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      dashboard.crs_status === 'issued' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {dashboard.crs_status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'work-orders' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Work Orders</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Create Work Order
            </button>
          </div>
          
          <div className="grid gap-4">
            {filteredWorkOrders.map((wo) => (
              <div key={wo.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-slate-900">{wo.wo_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(wo.priority)}`}>
                        {wo.priority}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(wo.status)}`}>
                        {wo.status}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        Rev {wo.revision}
                      </span>
                      {wo.is_corrective && (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          CWO
                        </span>
                      )}
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{wo.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Aircraft:</span> {wo.aircraft_tail} (MSN: {wo.aircraft_msn})
                      </div>
                      <div>
                        <span className="font-medium">Technician:</span> {wo.assigned_technician}
                      </div>
                      <div>
                        <span className="font-medium">Engineer:</span> {wo.engineer_name}
                      </div>
                      <div>
                        <span className="font-medium">Due:</span> {wo.due_date}
                      </div>
                    </div>
                    
                    {wo.purchase_order_id && (
                      <div className="mt-2 text-sm text-slate-600">
                        <span className="font-medium">PO:</span> {wo.purchase_order_id}
                      </div>
                    )}
                    
                    {wo.references.length > 0 && (
                      <div className="mt-2">
                        <span className="text-sm font-medium text-slate-700">References: </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {wo.references.map((ref, index) => (
                            <span key={index} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
                              {ref}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {wo.task_cards.length > 0 && (
                      <div className="mt-3">
                        <h4 className="text-sm font-medium text-slate-700 mb-2">Task Cards:</h4>
                        <div className="space-y-2">
                          {wo.task_cards.map((task) => (
                            <div key={task.id} className="bg-slate-50 p-3 rounded">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-medium text-slate-900">{task.title}</p>
                                  <p className="text-xs text-slate-600">{task.description}</p>
                                  <div className="flex items-center space-x-4 mt-1 text-xs text-slate-500">
                                    <span>Status: {task.status}</span>
                                    <span>Est: {task.estimated_hours}h</span>
                                    {task.actual_hours && <span>Actual: {task.actual_hours}h</span>}
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  {task.defect_found && (
                                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                                      Defect Found
                                    </span>
                                  )}
                                  {task.inspector_required && (
                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                      Inspection Required
                                    </span>
                                  )}
                                  {task.rii_required && (
                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                                      RII Required
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              {task.tools_required.length > 0 && (
                                <div className="mt-2">
                                  <span className="text-xs font-medium text-slate-600">Tools: </span>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {task.tools_required.map((tool, index) => (
                                      <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs">
                                        {tool}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              {task.parts_required.length > 0 && (
                                <div className="mt-2">
                                  <span className="text-xs font-medium text-slate-600">Parts: </span>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {task.parts_required.map((part, index) => (
                                      <span key={index} className="px-2 py-1 bg-green-50 text-green-700 rounded text-xs">
                                        {part}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                  <div className="flex space-x-2">
                    {canPrintDocuments(userRole) && (
                      <button 
                        onClick={() => handlePrintJobCard(wo)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Print Job Card
                      </button>
                    )}
                    {wo.status === 'in_progress' && (
                      <button 
                        onClick={() => handleDefectFound(wo.task_cards[0], wo)}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                      >
                        Report Defect
                      </button>
                    )}
                  </div>
                  <div className="text-sm text-slate-500">
                    Created: {wo.created_date}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'corrective-wo' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Corrective Work Orders (NRCs)</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              Create CWO
            </button>
          </div>
          
          <div className="grid gap-4">
            {correctiveWorkOrders.map((cwo) => (
              <div key={cwo.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-lg font-medium text-red-900">{cwo.cwo_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(cwo.priority)}`}>
                        {cwo.priority}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(cwo.status)}`}>
                        {cwo.status}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        NRC
                      </span>
                    </div>
                    <h3 className="font-medium text-slate-900 mb-2">{cwo.title}</h3>
                    <p className="text-sm text-slate-600 mb-3">{cwo.defect_description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600">
                      <div>
                        <span className="font-medium">Parent WO:</span> {cwo.parent_wo_id}
                      </div>
                      <div>
                        <span className="font-medium">Technician:</span> {cwo.assigned_technician}
                      </div>
                      <div>
                        <span className="font-medium">Engineer:</span> {cwo.engineer_name}
                      </div>
                      <div>
                        <span className="font-medium">Inspector:</span> {cwo.inspector_name}
                      </div>
                    </div>
                    
                    {cwo.evidence_photos.length > 0 && (
                      <div className="mt-3">
                        <span className="text-sm font-medium text-slate-700">Evidence Photos: </span>
                        <div className="flex space-x-2 mt-1">
                          {cwo.evidence_photos.map((photo, index) => (
                            <div key={index} className="w-16 h-16 bg-slate-200 rounded flex items-center justify-center">
                              <span className="text-xs text-slate-500">Photo {index + 1}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {cwo.task_cards.length > 0 && (
                      <div className="mt-3">
                        <h4 className="text-sm font-medium text-slate-700 mb-2">Corrective Tasks:</h4>
                        <div className="space-y-2">
                          {cwo.task_cards.map((task) => (
                            <div key={task.id} className="bg-red-50 p-3 rounded border border-red-200">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-medium text-slate-900">{task.title}</p>
                                  <p className="text-xs text-slate-600">{task.description}</p>
                                  <div className="flex items-center space-x-4 mt-1 text-xs text-slate-500">
                                    <span>Status: {task.status}</span>
                                    <span>Est: {task.estimated_hours}h</span>
                                  </div>
                                </div>
                                <div className="flex space-x-2">
                                  {task.inspector_required && (
                                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                      Inspection Required
                                    </span>
                                  )}
                                  {task.rii_required && (
                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                                      RII Required
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                  <div className="flex space-x-2">
                    {canPrintDocuments(userRole) && (
                      <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                        Print NRC
                      </button>
                    )}
                    <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
                      Update Status
                    </button>
                  </div>
                  <div className="text-sm text-slate-500">
                    Created: {cwo.created_date} • Due: {cwo.due_date}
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
                    <span className="font-medium">Inspector:</span> {rii.inspector_name}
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

      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Notifications</h2>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              New Notification
            </button>
          </div>
          
          <div className="grid gap-4">
            {/* Mock notifications */}
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-900">WO-2024-001</span>
                <span className="text-xs text-slate-500">1 hour ago</span>
              </div>
              <p className="text-sm text-slate-600">Task TC-001 completed by Mike Johnson. Inspection required.</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-900">CWO-2024-001</span>
                <span className="text-xs text-slate-500">2 hours ago</span>
              </div>
              <p className="text-sm text-slate-600">Corrective task TC-CWO-001 completed. Defect found.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'print-management' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Print Management</h2>
            <div className="text-sm text-slate-600">
              Role: <span className="font-medium">{userRole}</span>
              {canPrintDocuments(userRole) && (
                <span className="ml-2 text-green-600">✓ Can Print Documents</span>
              )}
            </div>
          </div>
          
          {!canPrintDocuments(userRole) ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <h3 className="text-lg font-medium text-yellow-800 mb-2">Print Access Restricted</h3>
              <p className="text-yellow-700">
                Only Engineers have authority to print Job Cards and NRCs. 
                This ensures proper document control and compliance with regulatory requirements.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-slate-900 mb-4">Print Authority</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                  <div>
                    <p className="font-medium text-blue-900">Job Cards</p>
                    <p className="text-sm text-blue-600">Print work order task cards for technicians</p>
                  </div>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    Print Job Card
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-red-50 rounded">
                  <div>
                    <p className="font-medium text-red-900">Non-Routine Cards (NRCs)</p>
                    <p className="text-sm text-red-600">Print corrective work order cards for defects</p>
                  </div>
                  <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
                    Print NRC
                  </button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                  <div>
                    <p className="font-medium text-green-900">Task Sheets</p>
                    <p className="text-sm text-green-600">Print individual task assignments</p>
                  </div>
                  <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Print Task Sheet
                  </button>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-slate-50 rounded">
                <h4 className="font-medium text-slate-900 mb-2">Print Requirements</h4>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• All printouts include QR codes linking to digital records</li>
                  <li>• Print events are logged with Engineer ID and timestamp</li>
                  <li>• Documents must be reconciled with digital records</li>
                  <li>• Print authority is restricted to Engineers only</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showPrintModal && selectedWorkOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Print Job Card</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Work Order:</strong> {selectedWorkOrder.wo_number}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Aircraft:</strong> {selectedWorkOrder.aircraft_tail}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Title:</strong> {selectedWorkOrder.title}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Engineer:</strong> {selectedWorkOrder.engineer_name}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Printing job card for WO:', selectedWorkOrder.wo_number)
                    setShowPrintModal(false)
                    alert('Job card printed successfully. QR code and barcode included.')
                  }}
                  className="btn-primary"
                >
                  Print Job Card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDefectModal && selectedWorkOrder && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Report Defect</h3>
              <div className="text-left mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Work Order:</strong> {selectedWorkOrder.wo_number}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Aircraft:</strong> {selectedWorkOrder.aircraft_tail}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Task:</strong> {selectedWorkOrder.task_cards[0]?.title}
                </p>
              </div>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowDefectModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Defect reported for WO:', selectedWorkOrder.wo_number)
                    setShowDefectModal(false)
                    alert('Defect reported. Inspector will be notified for evaluation.')
                  }}
                  className="btn-primary"
                >
                  Report Defect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
