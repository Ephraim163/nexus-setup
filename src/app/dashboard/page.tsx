'use client'

import { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react'
import { useRouter } from 'next/navigation'

// Lazy load heavy components only when needed
const MaintenanceBay = lazy(() => import('@/components/workspaces/MaintenanceBay'))
const ToolCrib = lazy(() => import('@/components/workspaces/ToolCrib'))
const QualityOffice = lazy(() => import('@/components/workspaces/QualityOffice'))
const RegulatorDashboard = lazy(() => import('@/components/workspaces/RegulatorDashboard'))

interface User {
  id: string
  email: string
  full_name: string
  role: string
  department: string
}

interface WorkOrder {
  id: string
  wo_number: string
  title: string
  description?: string
  scope?: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'open' | 'in_progress' | 'review' | 'completed' | 'cancelled'
  estimated_hours?: number
  actual_hours?: number
  aircraft_msn?: string
  tail_number?: string
  created_at: string
  updated_at: string
}

interface Aircraft {
  id: string
  tail_number: string
  aircraft_type: string
  manufacturer?: string
  model?: string
  year_manufactured?: number
  total_flight_hours?: number
  status: string
  last_inspection_date: string
  next_inspection_date: string
}

interface Tool {
  id: string
  tool_number: string
  name: string
  status: string
  location: string
  category?: string
  next_calibration_date: string
}

// Add connection quality type
type ConnectionQuality = 'good' | 'poor' | 'unknown'

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([])
  const [aircraft, setAircraft] = useState<Aircraft[]>([])
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('dashboard')
  
  // Add new state variables for progressive loading
  const [connectionQuality, setConnectionQuality] = useState<ConnectionQuality>('unknown')
  const [dataLoaded, setDataLoaded] = useState({
    workOrders: false,
    aircraft: false,
    tools: false
  })
  const [isOnline, setIsOnline] = useState(true)
  
  const router = useRouter()

  // Optimized connection quality detection
  const checkConnectionQuality = useCallback(() => {
    if ('connection' in navigator) {
      type ConnectionLike = {
        effectiveType?: string
        addEventListener: (type: string, listener: () => void) => void
        removeEventListener: (type: string, listener: () => void) => void
      }
      const connection = (navigator as unknown as { connection?: ConnectionLike }).connection
      if (!connection) return
      
      const updateConnectionQuality = () => {
        if (connection.effectiveType === '4g' || connection.effectiveType === '5g') {
          setConnectionQuality('good')
        } else if (connection.effectiveType === '2g' || connection.effectiveType === '3g') {
          setConnectionQuality('poor')
        } else {
          setConnectionQuality('unknown')
        }
      }
      
      updateConnectionQuality()
      connection.addEventListener?.('change', updateConnectionQuality)
      
      return () => connection.removeEventListener?.('change', updateConnectionQuality)
    }
  }, [])

  // Optimized online/offline detection
  const setupOnlineDetection = useCallback(() => {
    const handleOnline = () => {
      setIsOnline(true)
    }
    
    const handleOffline = () => {
      setIsOnline(false)
    }
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    // Set initial state
    setIsOnline(navigator.onLine)
    
    // Cleanup
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Memoize expensive computations
  const memoizedWorkOrders = useMemo(() => workOrders, [workOrders])
  const memoizedAircraft = useMemo(() => aircraft, [aircraft])
  const memoizedTools = useMemo(() => tools, [tools])

  // Fast mock data loading for performance testing
  const setMockData = useCallback(() => {
    const mockWorkOrders: WorkOrder[] = [
      { id: '1', wo_number: 'WO-2025-001', title: 'A320 Landing Gear Inspection', description: 'Complete landing gear inspection per AMM 32-40-00', scope: 'Complete landing gear inspection per AMM 32-40-00', priority: 'high', status: 'open', estimated_hours: undefined, actual_hours: undefined, aircraft_msn: '12345', tail_number: 'A6-ABC', created_at: '2025-01-27T10:00:00Z', updated_at: '2025-01-27T10:00:00Z' },
      { id: '2', wo_number: 'WO-2025-002', title: 'A320 Engine Oil Change', description: 'Engine oil change and filter replacement', scope: 'Engine oil change and filter replacement', priority: 'medium', status: 'in_progress', estimated_hours: undefined, actual_hours: undefined, aircraft_msn: '12345', tail_number: 'A6-ABC', created_at: '2025-01-27T10:00:00Z', updated_at: '2025-01-27T10:00:00Z' },
      { id: '3', wo_number: 'WO-2025-003', title: 'A320 Brake Inspection', description: 'Brake system inspection and maintenance', scope: 'Brake system inspection and maintenance', priority: 'high', status: 'review', estimated_hours: undefined, actual_hours: undefined, aircraft_msn: '12346', tail_number: 'A6-DEF', created_at: '2025-01-27T10:00:00Z', updated_at: '2025-01-27T10:00:00Z' },
      { id: '4', wo_number: 'WO-2025-004', title: 'A320 Avionics Check', description: 'Avionics system functional check', scope: 'Avionics system functional check', priority: 'medium', status: 'completed', estimated_hours: undefined, actual_hours: undefined, aircraft_msn: '12347', tail_number: 'A6-GHI', created_at: '2025-01-27T10:00:00Z', updated_at: '2025-01-27T10:00:00Z' },
      { id: '5', wo_number: 'WO-2024-001', title: 'Replace landing gear hydraulic seals', description: 'Replace landing gear hydraulic seals', scope: 'Replace landing gear hydraulic seals', priority: 'high', status: 'in_progress', estimated_hours: 8, actual_hours: undefined, aircraft_msn: undefined, tail_number: undefined, created_at: '2024-01-27T10:00:00Z', updated_at: '2024-01-27T10:00:00Z' },
      { id: '6', wo_number: 'WO-2024-002', title: 'Engine oil change and inspection', description: 'Engine oil change and inspection', scope: 'Engine oil change and inspection', priority: 'medium', status: 'open', estimated_hours: 4, actual_hours: undefined, aircraft_msn: undefined, tail_number: undefined, created_at: '2024-01-27T10:00:00Z', updated_at: '2024-01-27T10:00:00Z' }
    ]
    const mockAircraft: Aircraft[] = [
      { id: 'a1', tail_number: 'A6-ABC', aircraft_type: 'A320', status: 'active', last_inspection_date: '2024-12-01', next_inspection_date: '2025-03-01' },
      { id: 'a2', tail_number: 'A6-DEF', aircraft_type: 'A320', status: 'maintenance', last_inspection_date: '2024-11-15', next_inspection_date: '2025-02-15' }
    ]

    const mockTools: Tool[] = [
      { id: 't1', tool_number: 'T-1001', name: 'Torque Wrench', status: 'available', location: 'Tool Crib A', next_calibration_date: '2025-06-01' },
      { id: 't2', tool_number: 'T-1002', name: 'Borescope', status: 'checked_out', location: 'Bay 3', next_calibration_date: '2025-04-15' }
    ]

    console.log('🔍 Loading mock data:', mockWorkOrders)
    console.log('🔍 Number of work orders:', mockWorkOrders.length)
    console.log('🔍 First work order:', mockWorkOrders[0])
    
    setWorkOrders(mockWorkOrders)
    setAircraft(mockAircraft)
    setTools(mockTools)
    setLoading(false)
    setDataLoaded({ workOrders: true, aircraft: true, tools: true })
    
    console.log('🔍 State updated, workOrders count:', mockWorkOrders.length)
  }, [])

  // Simplified user management for performance
  const checkUser = useCallback(async () => {
    // Mock user for performance testing
    const mockUser = {
      id: '1',
      email: 'admin@nexus.com',
      full_name: 'System Administrator',
      role: 'admin',
      department: 'IT'
    }
    setUser(mockUser)
  }, [])

  useEffect(() => {
    // Simplified initialization - focus on core functionality
    checkConnectionQuality()
    setupOnlineDetection()
    
    // Mock data for performance testing
    setMockData()
    
    // Set mock user
    checkUser()
  }, [checkConnectionQuality, setupOnlineDetection, setMockData, checkUser])

  // Simplified retry function for performance
  const retryLoadData = useCallback(() => {
    setError(null)
    setMockData()
  }, [setMockData])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100'
      case 'high': return 'text-orange-600 bg-orange-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'in_progress': return 'text-blue-600 bg-blue-100'
      case 'review': return 'text-purple-600 bg-purple-100'
      case 'open': return 'text-orange-600 bg-orange-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getAircraftStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100'
      case 'maintenance': return 'text-orange-600 bg-orange-100'
      case 'inactive': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getToolStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100'
      case 'checked_out': return 'text-orange-600 bg-orange-100'
      case 'maintenance': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const handleSignOut = useCallback(() => {
    // Simplified sign out for performance testing
    router.push('/')
  }, [router])

  // Add connection status indicator component
  const ConnectionStatusIndicator = () => (
    <div className="flex items-center space-x-2 mb-4">
      <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium ${
        connectionQuality === 'good' ? 'bg-green-100 text-green-800' :
        connectionQuality === 'poor' ? 'bg-yellow-100 text-yellow-800' :
        'bg-gray-100 text-gray-800'
      }`}>
        <div className={`w-2 h-2 rounded-full ${
          connectionQuality === 'good' ? 'bg-green-500' :
          connectionQuality === 'poor' ? 'bg-yellow-500' :
          'bg-gray-500'
        }`}></div>
        <span>
          {connectionQuality === 'good' ? 'Good Connection' :
           connectionQuality === 'poor' ? 'Poor Connection' :
           'Unknown Connection'}
        </span>
      </div>
      
      <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium ${
        isOnline ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
      }`}>
        <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-blue-500' : 'bg-red-500'}`}></div>
        <span>{isOnline ? 'Online' : 'Offline'}</span>
      </div>
    </div>
  )

  // Add data loading progress indicator
  const DataLoadingProgress = () => (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">Data Loading Progress</span>
        <span className="text-xs text-gray-500">
          {Object.values(dataLoaded).filter(Boolean).length}/3 modules loaded
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
          style={{ 
            width: `${(Object.values(dataLoaded).filter(Boolean).length / 3) * 100}%` 
          }}
        ></div>
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span className={dataLoaded.workOrders ? 'text-green-600' : ''}>
          Work Orders
        </span>
        <span className={dataLoaded.aircraft ? 'text-green-600' : ''}>
          Aircraft
        </span>
        <span className={dataLoaded.tools ? 'text-green-600' : ''}>
          Tools
        </span>
      </div>
    </div>
  )

  // Render workspace content based on selection
  const renderWorkspaceContent = () => {
    switch (selectedWorkspace) {
      case 'maintenance':
        return (
          <Suspense fallback={<div className="text-center py-8">Loading Maintenance Bay...</div>}>
            <MaintenanceBay />
          </Suspense>
        )
      case 'tool-crib':
        return (
          <Suspense fallback={<div className="text-center py-8">Loading Tool Crib...</div>}>
            <ToolCrib />
          </Suspense>
        )
      case 'quality':
        return (
          <Suspense fallback={<div className="text-center py-8">Loading Quality Office...</div>}>
            <QualityOffice />
          </Suspense>
        )
      case 'regulator':
        return (
          <Suspense fallback={<div className="text-center py-8">Loading Regulator Dashboard...</div>}>
            <RegulatorDashboard />
          </Suspense>
        )
      default:
        return (
          <div className="space-y-6">
            {/* Connection Status */}
            <ConnectionStatusIndicator />
            
            {/* Data Loading Progress */}
            <DataLoadingProgress />
            
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error Loading Data</h3>
                      <div className="mt-2 text-sm text-red-700">
                        <p>{error}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={retryLoadData}
                    className="bg-red-100 text-red-800 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Work Orders</h3>
                    <p className="text-2xl font-bold text-blue-600">{memoizedWorkOrders.length}</p>
                    <p className="text-sm text-gray-500">Active tasks</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Aircraft</h3>
                    <p className="text-2xl font-bold text-green-600">{memoizedAircraft.length}</p>
                    <p className="text-sm text-gray-500">In fleet</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">Tools</h3>
                    <p className="text-2xl font-bold text-purple-600">{memoizedTools.length}</p>
                    <p className="text-sm text-gray-500">Available</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Work Orders */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Recent Work Orders</h3>
              </div>
                             <div className="overflow-hidden">
                 {(() => {
                   console.log('🔍 Rendering work orders, count:', memoizedWorkOrders.length)
                   console.log('🔍 Work orders data:', memoizedWorkOrders)
                   return null
                 })()}
                 {memoizedWorkOrders.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {memoizedWorkOrders.map((workOrder) => (
                      <div key={workOrder.id} className="px-6 py-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(workOrder.priority)}`}>
                              {workOrder.priority}
                            </span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(workOrder.status)}`}>
                              {workOrder.status}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">
                            {workOrder.estimated_hours ? `${workOrder.estimated_hours}h` : 'No hours'}
                          </div>
                        </div>
                        <div className="mt-2">
                          <h4 className="text-sm font-medium text-gray-900">{workOrder.title}</h4>
                          <p className="text-sm text-gray-500">
                            {workOrder.aircraft_msn || workOrder.tail_number || 'No Aircraft'} • {workOrder.estimated_hours ? `${workOrder.estimated_hours}h` : 'No hours'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-6 py-8 text-center text-gray-500">
                    No work orders found
                  </div>
                )}
              </div>
            </div>
          </div>
        )
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left side - Logo and Profile Photo */}
            <div className="flex items-center space-x-4">
              {/* Nexus Logo */}
              <div className="w-10 h-10 flex items-center justify-center">
                <img src="/nexus-logo.png" alt="Nexus Logo" className="w-full h-full object-contain" />
              </div>
              
              {/* Profile Photo */}
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                {/* Replace this div with your own photo */}
                {/* <img src="/your-photo.jpg" alt="Profile" className="w-full h-full object-cover" /> */}
                <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>

            {/* Center - Empty space for balance */}
            <div className="flex-1"></div>

            {/* Right side - User Info and Actions */}
            <div className="flex items-center space-x-4">
              {user && (
                <div className="flex items-center space-x-3">
                  <div className="text-sm text-gray-700">
                    <span className="font-medium">{user.full_name}</span>
                    <span className="text-gray-500 ml-2">({user.role})</span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`bg-white shadow-sm border-r border-gray-200 transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}>
          <div className="p-4">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          
          <nav className="px-4 pb-4">
            <div className="space-y-2">
              <h3 className={`text-xs font-semibold text-gray-500 uppercase tracking-wider transition-opacity duration-200 ${
                sidebarCollapsed ? 'opacity-0' : 'opacity-100'
              }`}>
                Workspaces
              </h3>
              
                             <ul className="space-y-1">
                 <li>
                   <button
                     onClick={() => router.push('/workspace/maintenance-bay')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Maintenance Bay" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Maintenance Bay
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/tool-crib')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Tool Crib" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Tool Crib
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/quality-office')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Quality Office" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Quality Office
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/regulator-dashboard')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Regulator Dashboard" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Regulator Dashboard
                     </span>
                   </button>
                 </li>
                 
                 {/* Additional Workspaces from Sitemap */}
                 <li>
                   <button
                     onClick={() => router.push('/workspace/hr')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "HR Desk" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       HR Desk
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/logistics')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Logistics Desk" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Logistics Desk
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/suppliers')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Supplier Portal" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Supplier Portal
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/finance')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Finance Desk" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Finance Desk
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/executives')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Executive Workspace" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Executive Workspace
                     </span>
                   </button>
                 </li>
               </ul>
            </div>

                         <div className="mt-8 space-y-2">
               <h3 className={`text-xs font-semibold text-gray-500 uppercase tracking-wider transition-opacity duration-200 ${
                 sidebarCollapsed ? 'opacity-0' : 'opacity-100'
               }`}>
                 Operations
               </h3>
               
               <ul className="space-y-1">
                 {/* MRO System - Work Orders */}
                 <li>
                   <button
                     onClick={() => router.push('/operations/work-orders')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Work Orders" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Work Orders
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/work-orders/new')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "New Work Order" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       New Work Order
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/tools')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Tools" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Tools
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/parts')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Parts" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Parts
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/flight-ops')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Flight Operations" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Flight Operations
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/ground-ops')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Ground Operations" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Ground Operations
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/operations/supply-chain')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Supply Chain" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Supply Chain
                     </span>
                   </button>
                 </li>
               </ul>
             </div>

                         <div className="mt-8 space-y-2">
               <h3 className={`text-xs font-semibold text-gray-500 uppercase tracking-wider transition-opacity duration-200 ${
                 sidebarCollapsed ? 'opacity-0' : 'opacity-100'
               }`}>
                 Management
               </h3>
               
               <ul className="space-y-1">
                 <li>
                   <button
                     onClick={() => router.push('/management/compliance')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Compliance" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Compliance
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/management/kpi')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Operational KPIs" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Operational KPIs
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/management/finance')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Finance" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Finance
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/management/hr')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "HR" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       HR
                     </span>
                   </button>
                 </li>
               </ul>
             </div>

            <div className="mt-8 space-y-2">
              <h3 className={`text-xs font-semibold text-gray-500 uppercase tracking-wider transition-opacity duration-200 ${
                sidebarCollapsed ? 'opacity-0' : 'opacity-100'
              }`}>
                Global Tools
              </h3>
              
                             <ul className="space-y-1">
                 <li>
                   <button
                     onClick={() => router.push('/ai')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "AI Assistant" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       AI Assistant
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/docs')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Documentation" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Documentation
                     </span>
                   </button>
                 </li>
                 
                 <li>
                   <button
                     onClick={() => router.push('/workspace/records')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Records" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Records
                     </span>
                   </button>
                 </li>
                 
                 {/* Admin Section */}
                 <li>
                   <button
                     onClick={() => router.push('/admin')}
                     className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
                     title={sidebarCollapsed ? "Admin Console" : ""}
                   >
                     <svg className={`h-5 w-5 ${sidebarCollapsed ? 'mx-auto' : 'mr-3'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                     </svg>
                     <span className={`transition-opacity duration-200 ${sidebarCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                       Admin Console
                     </span>
                   </button>
                 </li>
               </ul>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          {renderWorkspaceContent()}
        </main>
      </div>
    </div>
  )
}
