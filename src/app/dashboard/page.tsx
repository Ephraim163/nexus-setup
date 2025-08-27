'use client'

import { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { realtimeService, RealtimeUpdate } from '@/lib/realtimeService'
import { User, WorkOrder, Aircraft, Tool, DashboardComplianceMetric } from '@/types/database'

// Lazy load heavy components only when needed
const MaintenanceBay = lazy(() => import('@/components/workspaces/MaintenanceBay'))
const ToolCrib = lazy(() => import('@/components/workspaces/ToolCrib'))
const QualityOffice = lazy(() => import('@/components/workspaces/QualityOffice'))
const RegulatorDashboard = lazy(() => import('@/components/workspaces/RegulatorDashboard'))
const ComplianceWorkflow = lazy(() => import('@/components/workspaces/ComplianceWorkflow'))
const LiveComplianceMonitor = lazy(() => import('@/components/workspaces/LiveComplianceMonitor'))
const PerformanceOptimizer = lazy(() => import('@/components/workspaces/PerformanceOptimizer'))
const AdvancedReporting = lazy(() => import('@/components/workspaces/AdvancedReporting'))
const AnalyticsDashboard = lazy(() => import('@/components/workspaces/AnalyticsDashboard'))
const SecurityDashboard = lazy(() => import('@/components/workspaces/SecurityDashboard'))
const AccessControlManager = lazy(() => import('@/components/workspaces/AccessControlManager'))
const EnhancedInventoryManager = lazy(() => import('@/components/workspaces/EnhancedInventoryManager'))
const AIComplianceAssistant = lazy(() => import('@/components/workspaces/AIComplianceAssistant'))

// Add connection quality type
type ConnectionQuality = 'good' | 'poor' | 'unknown'

export default function Dashboard() {
  const [user] = useState<User | null>(null)
  const [workOrders] = useState<WorkOrder[]>([])
  const [aircraft] = useState<Aircraft[]>([])
  const [tools] = useState<Tool[]>([])
  const [complianceMetrics, setComplianceMetrics] = useState<DashboardComplianceMetric[]>([])
  const [loading] = useState(true)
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
      connection.addEventListener('change', updateConnectionQuality)
      
      return () => {
        connection.removeEventListener('change', updateConnectionQuality)
      }
    }
  }, [])

  // Enhanced online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Connection quality monitoring
  useEffect(() => {
    const cleanup = checkConnectionQuality()
    return cleanup
  }, [checkConnectionQuality])

  // Progressive data loading based on connection quality
  useEffect(() => {
    if (connectionQuality === 'good' || connectionQuality === 'unknown') {
      // Load all data immediately for good connections
      setDataLoaded({
        workOrders: true,
        aircraft: true,
        tools: true
      })
    } else if (connectionQuality === 'poor') {
      // Progressive loading for poor connections
      const timer = setTimeout(() => {
        setDataLoaded(prev => ({ ...prev, workOrders: true }))
      }, 1000)
      
      const timer2 = setTimeout(() => {
        setDataLoaded(prev => ({ ...prev, aircraft: true }))
      }, 2000)
      
      const timer3 = setTimeout(() => {
        setDataLoaded(prev => ({ ...prev, tools: true }))
      }, 3000)
      
      return () => {
        clearTimeout(timer)
        clearTimeout(timer2)
        clearTimeout(timer3)
      }
    }
  }, [connectionQuality])

  // Initialize real-time compliance monitoring
  useEffect(() => {
    const orgId = 'demo'; // In production, get from user context
    
    // Connect to real-time service
    const connectionId = realtimeService.connect(orgId);
    
    // Subscribe to compliance updates
    const unsubscribe = realtimeService.subscribe(orgId, (update: RealtimeUpdate) => {
      if (update.type === 'metric_update') {
        setComplianceMetrics(prev => {
          const existingIndex = prev.findIndex(metric => metric.metric_type === update.data.metric_type)
          if (existingIndex !== -1) {
            const updated = [...prev]
            updated[existingIndex] = {
              ...updated[existingIndex],
              current_value: update.data.current_value as number,
              status: update.data.status as 'compliant' | 'warning' | 'critical' | 'expired',
              last_updated: new Date().toISOString()
            }
            return updated
          }
          return prev
        })
      }
    });

    // Start simulation for development
    realtimeService.startSimulation(orgId);

    return () => {
      unsubscribe();
      realtimeService.disconnect(connectionId);
    };
  }, []);

  // Enhanced error handling with retry logic
  const handleError = useCallback((error: string) => {
    setError(error)
    // Auto-retry after 5 seconds for poor connections
    if (connectionQuality === 'poor') {
      setTimeout(() => {
        setError(null)
        // Retry logic here
      }, 5000)
    }
  }, [connectionQuality])

  // Use handleError in error handling
  useEffect(() => {
    if (error) {
      console.error('Dashboard error:', error)
    }
  }, [error])

  // Enhanced loading states
  const isLoading = useMemo(() => {
    if (connectionQuality === 'poor') {
      return !dataLoaded.workOrders || !dataLoaded.aircraft || !dataLoaded.tools
    }
    return loading
  }, [loading, connectionQuality, dataLoaded])

  // Enhanced workspace selection
  const handleWorkspaceChange = useCallback((workspace: string) => {
    setSelectedWorkspace(workspace)
    // Preload workspace data based on connection quality
    if (connectionQuality === 'good') {
      // Preload immediately for good connections
    } else if (connectionQuality === 'poor') {
      // Delay loading for poor connections
      setTimeout(() => {
        // Load workspace data
      }, 1000)
    }
  }, [connectionQuality])

  // Enhanced navigation with corporate theme
  const renderWorkspace = () => {
    switch (selectedWorkspace) {
      case 'maintenance-bay':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Maintenance Bay...</div>
            </div>
          }>
            <MaintenanceBay />
          </Suspense>
        )
      case 'tool-crib':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Tool Crib...</div>
            </div>
          }>
            <ToolCrib />
          </Suspense>
        )
      case 'quality-office':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Quality Office...</div>
            </div>
          }>
            <QualityOffice />
          </Suspense>
        )
      case 'regulator-dashboard':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Regulator Dashboard...</div>
            </div>
          }>
            <RegulatorDashboard />
          </Suspense>
        )
      case 'compliance-workflow':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Compliance Workflow...</div>
            </div>
          }>
            <ComplianceWorkflow />
          </Suspense>
        )
      case 'live-monitor':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Live Compliance Monitor...</div>
            </div>
          }>
            <LiveComplianceMonitor />
          </Suspense>
        )
      case 'performance-optimizer':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Performance Optimizer...</div>
            </div>
          }>
            <PerformanceOptimizer />
          </Suspense>
        )
      case 'advanced-reporting':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Advanced Reporting...</div>
            </div>
          }>
            <AdvancedReporting />
          </Suspense>
        )
      case 'analytics-dashboard':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Analytics Dashboard...</div>
            </div>
          }>
            <AnalyticsDashboard />
          </Suspense>
        )
      case 'security-dashboard':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Security Dashboard...</div>
            </div>
          }>
            <SecurityDashboard />
          </Suspense>
        )
      case 'access-control':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Access Control Manager...</div>
            </div>
          }>
            <AccessControlManager />
          </Suspense>
        )
      case 'enhanced-inventory':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading Enhanced Inventory Manager...</div>
            </div>
          }>
            <EnhancedInventoryManager />
          </Suspense>
        )
      case 'ai-assistant':
        return (
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="text-corporate-blue text-lg">Loading AI Compliance Assistant...</div>
            </div>
          }>
            <AIComplianceAssistant />
          </Suspense>
        )
      default:
        return (
          <div className="workspace-corporate p-8">
            <div className="text-center">
              <h1 className="text-heading-1 mb-6">Welcome to CloudHangar Nexus</h1>
              <p className="text-body-large mb-8">Your Aviation Compliance Command Center</p>
              
              {/* Connection Status */}
              <div className="mb-8">
                <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
                  isOnline ? 'status-success' : 'status-error'
                }`}>
                  <div className={`w-2 h-2 rounded-full mr-2 ${isOnline ? 'bg-white' : 'bg-white'}`}></div>
                  {isOnline ? 'Online' : 'Offline'}
                </div>
                
                {connectionQuality !== 'unknown' && (
                  <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ml-4 ${
                    connectionQuality === 'good' ? 'status-success' : 'status-warning'
                  }`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${connectionQuality === 'good' ? 'bg-white' : 'bg-white'}`}></div>
                    {connectionQuality === 'good' ? 'Good Connection' : 'Poor Connection'}
                  </div>
                )}
              </div>
              
              {/* Quick Stats */}
              <div className="grid-corporate-3 mb-8">
                <div className="card-corporate p-6 text-center">
                  <div className="text-heading-2 text-corporate-blue mb-2">
                    {workOrders.length}
                  </div>
                  <div className="text-body">Active Work Orders</div>
                </div>
                
                <div className="card-corporate p-6 text-center">
                  <div className="text-heading-2 text-corporate-blue mb-2">
                    {aircraft.length}
                  </div>
                  <div className="text-body">Aircraft in Fleet</div>
                </div>
                
                <div className="card-corporate p-6 text-center">
                  <div className="text-heading-2 text-corporate-blue mb-2">
                    {tools.length}
                  </div>
                  <div className="text-body">Tools Available</div>
                </div>
              </div>

              {/* Real-Time Compliance Metrics */}
              {complianceMetrics.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-heading-3 text-corporate-blue mb-4 text-center">Live Compliance Status</h2>
                  <div className="grid-corporate-3 gap-4">
                    {complianceMetrics.slice(0, 6).map((metric) => (
                      <div key={metric.id} className="card-corporate p-4 text-center">
                        <div className="text-sm text-corporate-gray mb-2 capitalize">
                          {metric.metric_type.replace('_', ' ')}
                        </div>
                        <div className="text-heading-3 text-corporate-blue mb-2">
                          {metric.current_value}%
                        </div>
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          metric.status === 'compliant' ? 'text-green-600 bg-green-100' :
                          metric.status === 'warning' ? 'text-yellow-600 bg-yellow-100' :
                          metric.status === 'critical' ? 'text-red-600 bg-red-100' :
                          'text-gray-600 bg-gray-100'
                        }`}>
                          {metric.status}
                        </div>
                        <div className="text-xs text-corporate-gray mt-2">
                          Target: {metric.target_value}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Quick Actions */}
              <div className="grid-corporate-2 max-w-2xl mx-auto">
                <button 
                  onClick={() => handleWorkspaceChange('maintenance-bay')}
                  className="btn-corporate w-full"
                >
                  🛠️ Maintenance Bay
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('tool-crib')}
                  className="btn-corporate w-full"
                >
                  🔧 Tool Crib
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('quality-office')}
                  className="btn-corporate w-full"
                >
                  ✅ Quality Office
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('regulator-dashboard')}
                  className="btn-corporate w-full"
                >
                  🏛️ Regulator Dashboard
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('compliance-workflow')}
                  className="btn-corporate w-full"
                >
                  🔄 Compliance Workflow
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('live-monitor')}
                  className="btn-corporate w-full"
                >
                  📊 Live Compliance Monitor
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('performance-optimizer')}
                  className="btn-corporate w-full"
                >
                  ⚡ Performance Optimizer
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('advanced-reporting')}
                  className="btn-corporate w-full"
                >
                  📊 Advanced Reporting
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('analytics-dashboard')}
                  className="btn-corporate w-full"
                >
                  📈 Analytics Dashboard
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('security-dashboard')}
                  className="btn-corporate w-full"
                >
                  🛡️ Security Dashboard
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('access-control')}
                  className="btn-corporate w-full"
                >
                  🔐 Access Control Manager
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('enhanced-inventory')}
                  className="btn-corporate w-full"
                >
                  📦 Enhanced Inventory
                </button>
                <button 
                  onClick={() => handleWorkspaceChange('ai-assistant')}
                  className="btn-corporate w-full"
                >
                  🤖 AI Compliance Assistant
                </button>
              </div>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="dashboard-corporate min-h-screen">
      {/* Enhanced Header with Corporate Theme */}
      <header className="bg-white shadow-lg border-b-2 border-corporate-blue">
        <div className="container-corporate">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="logo-container w-10 h-10">
                <Image
                  src="/nexus-logo.png"
                  alt="CloudHangar Nexus Logo"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-heading-4 text-corporate-blue font-bold">CloudHangar</span>
                <span className="text-body-small text-corporate-gray font-medium">Nexus Platform</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-body text-corporate-gray">
                Welcome, {user?.full_name || 'User'}
              </div>
              <button 
                onClick={() => router.push('/auth/signout')}
                className="px-4 py-2 text-corporate-gray hover:text-corporate-blue transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Enhanced Sidebar with Corporate Theme */}
        <aside className={`bg-white shadow-lg transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}>
          <div className="p-4">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full p-2 text-corporate-gray hover:text-corporate-blue transition-colors"
            >
              {sidebarCollapsed ? '☰' : '✕'}
            </button>
          </div>
          
          <nav className="mt-4">
            <div className="px-4 mb-4">
              <h3 className={`text-heading-4 font-semibold text-corporate-gray ${sidebarCollapsed ? 'hidden' : 'block'}`}>
                Workspaces
              </h3>
            </div>
            
            <div className="space-y-2">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
                { id: 'maintenance-bay', label: 'Maintenance Bay', icon: '🛠️' },
                { id: 'tool-crib', label: 'Tool Crib', icon: '🔧' },
                { id: 'quality-office', label: 'Quality Office', icon: '✅' },
                { id: 'regulator-dashboard', label: 'Regulator Dashboard', icon: '🏛️' },
                { id: 'compliance-workflow', label: 'Compliance Workflow', icon: '🔄' },
                { id: 'live-monitor', label: 'Live Monitor', icon: '📊' },
                { id: 'performance-optimizer', label: 'Performance', icon: '⚡' },
                { id: 'advanced-reporting', label: 'Reporting', icon: '📊' },
                { id: 'analytics-dashboard', label: 'Analytics', icon: '📈' },
                { id: 'security-dashboard', label: 'Security', icon: '🛡️' },
                { id: 'access-control', label: 'Access Control', icon: '🔐' },
                { id: 'enhanced-inventory', label: 'Inventory', icon: '📦' },
                { id: 'ai-assistant', label: 'AI Assistant', icon: '🤖' }
              ].map((workspace) => (
                <button
                  key={workspace.id}
                  onClick={() => handleWorkspaceChange(workspace.id)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    selectedWorkspace === workspace.id
                      ? 'bg-corporate-blue text-white'
                      : 'text-corporate-gray hover:bg-corporate-light-gray hover:text-corporate-blue'
                  }`}
                >
                  <span className="mr-3">{workspace.icon}</span>
                  {!sidebarCollapsed && <span>{workspace.label}</span>}
                </button>
              ))}
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6">
          {error && (
            <div className="mb-6 p-4 status-error rounded-lg">
              <div className="flex items-center">
                <span className="mr-2">⚠️</span>
                <span>{error}</span>
              </div>
            </div>
          )}
          
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-corporate-blue text-heading-2 mb-4">Loading Nexus...</div>
                <div className="text-corporate-gray">Preparing your aviation compliance workspace</div>
              </div>
            </div>
          ) : (
            renderWorkspace()
          )}
        </main>
      </div>
    </div>
  )
}
