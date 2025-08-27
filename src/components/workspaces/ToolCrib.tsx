'use client'

import { useState } from 'react'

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
  assigned_date?: string
  return_date?: string
}

interface CalibrationRecord {
  id: string
  tool_number: string
  tool_name: string
  calibration_date: string
  next_calibration_date: string
  technician: string
  certificate_number: string
  status: string
}

interface ToolLoan {
  id: string
  tool_number: string
  tool_name: string
  borrower: string
  borrower_department: string
  checkout_date: string
  expected_return: string
  actual_return?: string
  status: string
  location: string
}

export default function ToolCrib() {
  const [activeTab, setActiveTab] = useState('inventory')
  
  // Mock data for demonstration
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
      assigned_to: 'Mike Johnson',
      assigned_date: '2024-01-25'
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

  const calibrations: CalibrationRecord[] = [
    {
      id: '1',
      tool_number: 'T001',
      tool_name: 'Digital Caliper',
      calibration_date: '2024-01-15',
      next_calibration_date: '2024-07-15',
      technician: 'Calibration Lab',
      certificate_number: 'CAL-2024-001',
      status: 'calibrated'
    },
    {
      id: '2',
      tool_number: 'T002',
      tool_name: 'Torque Wrench',
      calibration_date: '2024-01-20',
      next_calibration_date: '2024-07-20',
      technician: 'Calibration Lab',
      certificate_number: 'CAL-2024-002',
      status: 'calibrated'
    }
  ]

  const loans: ToolLoan[] = [
    {
      id: '1',
      tool_number: 'T001',
      tool_name: 'Digital Caliper',
      borrower: 'Mike Johnson',
      borrower_department: 'Maintenance',
      checkout_date: '2024-01-25',
      expected_return: '2024-01-30',
      status: 'checked_out',
      location: 'Hangar 1'
    },
    {
      id: '2',
      tool_number: 'T003',
      tool_name: 'Micrometer',
      borrower: 'Sarah Chen',
      borrower_department: 'Quality',
      checkout_date: '2024-01-26',
      expected_return: '2024-01-28',
      actual_return: '2024-01-27',
      status: 'returned',
      location: 'Tool Crib'
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100'
      case 'checked_out': return 'text-orange-600 bg-orange-100'
      case 'maintenance': return 'text-red-600 bg-red-100'
      case 'calibration_due': return 'text-yellow-600 bg-yellow-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getCalibrationStatusColor = (status: string) => {
    switch (status) {
      case 'calibrated': return 'text-green-600 bg-green-100'
      case 'pending': return 'text-yellow-600 bg-yellow-100'
      case 'overdue': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getLoanStatusColor = (status: string) => {
    switch (status) {
      case 'checked_out': return 'text-orange-600 bg-orange-100'
      case 'returned': return 'text-green-600 bg-green-100'
      case 'overdue': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Tool Crib</h1>
        <p className="text-green-100">Tool Loans, Calibration Tracking & Missing Tool Procedures</p>
        <div className="mt-4 flex space-x-4 text-sm">
          <div className="bg-green-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{tools.filter(t => t.status === 'available').length}</span> Available
          </div>
          <div className="bg-green-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{tools.filter(t => t.status === 'checked_out').length}</span> Checked Out
          </div>
          <div className="bg-green-700/50 rounded-lg px-3 py-2">
            <span className="font-semibold">{tools.filter(t => t.calibration_due).length}</span> Cal Due
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {[
            { id: 'inventory', label: 'Inventory', count: tools.length },
            { id: 'calibrations', label: 'Calibrations', count: calibrations.length },
            { id: 'loans', label: 'Tool Loans', count: loans.filter(l => l.status === 'checked_out').length },
            { id: 'missing', label: 'Missing Tools', count: tools.filter(t => t.status === 'missing').length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-green-500 text-green-600'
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
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Tool Inventory</h2>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              Add Tool
            </button>
          </div>
          
          <div className="grid gap-4">
            {tools.map((tool) => (
              <div key={tool.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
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
                          <span className="font-medium">Assigned to:</span> {tool.assigned_to}
                          {tool.assigned_date && (
                            <span className="ml-4">
                              <span className="font-medium">Since:</span> {tool.assigned_date}
                            </span>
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

      {activeTab === 'calibrations' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Calibration Records</h2>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              Schedule Calibration
            </button>
          </div>
          
          <div className="grid gap-4">
            {calibrations.map((cal) => (
              <div key={cal.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-medium text-slate-900">{cal.tool_number}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCalibrationStatusColor(cal.status)}`}>
                    {cal.status}
                  </span>
                </div>
                <h3 className="font-medium text-slate-900 mb-3">{cal.tool_name}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">Calibration Date:</span> {cal.calibration_date}
                  </div>
                  <div>
                    <span className="font-medium">Next Calibration:</span> {cal.next_calibration_date}
                  </div>
                  <div>
                    <span className="font-medium">Technician:</span> {cal.technician}
                  </div>
                  <div>
                    <span className="font-medium">Certificate:</span> {cal.certificate_number}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'loans' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-900">Tool Loans</h2>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              Checkout Tool
            </button>
          </div>
          
          <div className="grid gap-4">
            {loans.map((loan) => (
              <div key={loan.id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-medium text-slate-900">{loan.tool_number}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getLoanStatusColor(loan.status)}`}>
                    {loan.status}
                  </span>
                </div>
                <h3 className="font-medium text-slate-900 mb-3">{loan.tool_name}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-slate-600">
                  <div>
                    <span className="font-medium">Borrower:</span> {loan.borrower}
                  </div>
                  <div>
                    <span className="font-medium">Department:</span> {loan.borrower_department}
                  </div>
                  <div>
                    <span className="font-medium">Checkout Date:</span> {loan.checkout_date}
                  </div>
                  <div>
                    <span className="font-medium">Expected Return:</span> {loan.expected_return}
                  </div>
                  {loan.actual_return && (
                    <div>
                      <span className="font-medium">Actual Return:</span> {loan.actual_return}
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Location:</span> {loan.location}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'missing' && (
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">Missing Tools & Procedures</h2>
          
          {/* Missing Tools Summary */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Missing Tools Report</h3>
            <div className="grid gap-4">
              {tools.filter(t => t.status === 'missing').map((tool) => (
                <div key={tool.id} className="border border-red-200 bg-red-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-red-900">{tool.tool_number} - {tool.name}</h4>
                      <p className="text-sm text-red-700">Last seen: {tool.location}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                        Report Found
                      </button>
                      <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                        Initiate Search
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {tools.filter(t => t.status === 'missing').length === 0 && (
                <p className="text-slate-500 text-center py-4">No missing tools reported</p>
              )}
            </div>
          </div>

          {/* Missing Tool Procedures */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Missing Tool Procedures</h3>
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-lg p-4">
                <h4 className="font-medium text-slate-900 mb-2">Immediate Actions (Within 1 hour)</h4>
                <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1">
                  <li>Notify Tool Crib Supervisor</li>
                  <li>Search immediate work area</li>
                  <li>Check with last known user</li>
                  <li>Review security camera footage if available</li>
                </ol>
              </div>
              
              <div className="border border-slate-200 rounded-lg p-4">
                <h4 className="font-medium text-slate-900 mb-2">Escalation (Within 4 hours)</h4>
                <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1">
                  <li>Notify Department Manager</li>
                  <li>Conduct thorough area search</li>
                  <li>Check tool loan records</li>
                  <li>Review maintenance records</li>
                </ol>
              </div>
              
              <div className="border border-slate-200 rounded-lg p-4">
                <h4 className="font-medium text-slate-900 mb-2">Critical Actions (Within 24 hours)</h4>
                <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1">
                  <li>Notify Quality Assurance</li>
                  <li>Document incident in safety system</li>
                  <li>Assess impact on aircraft safety</li>
                  <li>Implement corrective actions</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Tool Accountability Matrix */}
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Tool Accountability Matrix</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Tool Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Accountable Person</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Verification Frequency</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">Critical Safety Tools</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Tool Crib Supervisor</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Daily</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      <button className="text-blue-600 hover:text-blue-900">View Details</button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">Calibrated Tools</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Calibration Technician</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Weekly</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      <button className="text-blue-600 hover:text-blue-900">View Details</button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">General Tools</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Department Manager</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">Monthly</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      <button className="text-blue-600 hover:text-blue-900">View Details</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
