'use client'

import { useRouter } from 'next/navigation'

interface WorkspaceSelectorProps {
  userRole: string
}

export default function WorkspaceSelector({ userRole }: WorkspaceSelectorProps) {
  const router = useRouter()

  const workspaces = [
    {
      id: 'maintenance-bay',
      name: 'Maintenance Bay',
      description: 'Work Orders, CRS, RII, Findings & Defect Rectification',
      icon: '🔧',
      color: 'blue',
      route: '/workspace/maintenance-bay',
      roles: ['admin', 'manager', 'technician', 'quality', 'regulator']
    },
    {
      id: 'tool-crib',
      name: 'Tool Crib',
      description: 'Tool Loans, Calibration Tracking & Missing Tool Procedures',
      icon: '🛠️',
      color: 'green',
      route: '/workspace/tool-crib',
      roles: ['admin', 'manager', 'technician', 'quality', 'regulator']
    },
    {
      id: 'quality',
      name: 'Quality & Audits',
      description: 'Internal Audits, NCR, CAPA & Compliance Metrics',
      icon: '✅',
      color: 'purple',
      route: '/workspace/quality',
      roles: ['admin', 'manager', 'quality', 'regulator']
    },
    {
      id: 'hr',
      name: 'HR Desk',
      description: 'Staff Management, Training & Competency Tracking',
      icon: '👥',
      color: 'indigo',
      route: '/workspace/hr',
      roles: ['admin', 'manager', 'hr', 'regulator']
    },
    {
      id: 'logistics',
      name: 'Logistics Desk',
      description: 'Parts Management, Inventory & Supply Chain',
      icon: '📦',
      color: 'orange',
      route: '/workspace/logistics',
      roles: ['admin', 'manager', 'logistics', 'regulator']
    },
    {
      id: 'suppliers',
      name: 'Supplier Portal',
      description: 'Supplier Management & Work Assignment',
      icon: '🏭',
      color: 'teal',
      route: '/workspace/suppliers',
      roles: ['admin', 'manager', 'supplier', 'regulator']
    },
    {
      id: 'regulator',
      name: 'Regulator Dashboard',
      description: 'Read-Only Access for EASA/FAA/GCAA Inspectors',
      icon: '📋',
      color: 'red',
      route: '/workspace/regulator',
      roles: ['regulator']
    },
    {
      id: 'docs',
      name: 'Document Control',
      description: 'Unified Document Management & Change Control',
      icon: '📄',
      color: 'slate',
      route: '/workspace/docs',
      roles: ['admin', 'manager', 'quality', 'regulator']
    },
    {
      id: 'records',
      name: 'Records & Retention',
      description: 'Compliance Records & Retention Management',
      icon: '🗄️',
      color: 'gray',
      route: '/workspace/records',
      roles: ['admin', 'manager', 'quality', 'regulator']
    },
    {
      id: 'finance',
      name: 'Finance Desk',
      description: 'Financial Operations & Cost Tracking',
      icon: '💰',
      color: 'emerald',
      route: '/workspace/finance',
      roles: ['admin', 'manager', 'finance', 'regulator']
    },
    {
      id: 'executives',
      name: 'Executive Workspace',
      description: 'Strategic Overview & Decision Making',
      icon: '🎯',
      color: 'violet',
      route: '/workspace/executives',
      roles: ['admin', 'executive', 'regulator']
    }
  ]

  const getWorkspaceColor = (color: string) => {
    switch (color) {
      case 'blue': return 'from-blue-500 to-blue-600'
      case 'green': return 'from-green-500 to-green-600'
      case 'purple': return 'from-purple-500 to-purple-600'
      case 'red': return 'from-red-500 to-red-600'
      case 'indigo': return 'from-indigo-500 to-indigo-600'
      case 'orange': return 'from-orange-500 to-orange-600'
      case 'teal': return 'from-teal-500 to-teal-600'
      case 'slate': return 'from-slate-500 to-slate-600'
      case 'gray': return 'from-gray-500 to-gray-600'
      case 'emerald': return 'from-emerald-500 to-emerald-600'
      case 'violet': return 'from-violet-500 to-violet-600'
      default: return 'from-slate-500 to-slate-600'
    }
  }

  const handleWorkspaceSelect = (
    workspace: {
      id: string
      name: string
      description: string
      icon: string
      color: string
      route: string
      roles: string[]
    }
  ) => {
    router.push(workspace.route)
  }

  const availableWorkspaces = workspaces.filter(workspace => 
    workspace.roles.includes(userRole) || workspace.roles.includes('admin')
  )

  return (
    <div className="space-y-6">
      {/* Workspace Selection */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Select Workspace</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {availableWorkspaces.map((workspace) => (
            <button
              key={workspace.id}
              onClick={() => handleWorkspaceSelect(workspace)}
              className="p-4 rounded-lg border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200 text-left group"
            >
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-2xl">{workspace.icon}</span>
                <div className="flex-1">
                  <h3 className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                    {workspace.name}
                  </h3>
                  <p className="text-sm text-slate-500">{workspace.description}</p>
                </div>
              </div>
              <div className="mt-2 text-xs font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Click to Open →
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Access to Operations & Management */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/operations/work-orders')}
            className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 text-left"
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">📋</span>
              <div>
                <h3 className="font-medium text-slate-900">Work Orders</h3>
                <p className="text-sm text-slate-500">View and manage all work orders</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => router.push('/management/kpi')}
            className="p-4 rounded-lg border border-slate-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 text-left"
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">📊</span>
              <div>
                <h3 className="font-medium text-slate-900">KPIs & Metrics</h3>
                <p className="text-sm text-slate-500">View operational and compliance metrics</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
