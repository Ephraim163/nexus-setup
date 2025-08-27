// ⚠️ Context Warning (Cursor File)

// Real-time service for compliance monitoring
export interface RealtimeUpdate {
  type: 'metric_update' | 'alert_new' | 'alert_acknowledged' | 'compliance_change' | 'status_update'
  data: Record<string, unknown>
  timestamp: string
  org_id: string
}

export interface RealtimeConnection {
  id: string
  status: 'connecting' | 'connected' | 'disconnected' | 'reconnecting'
  lastHeartbeat: string
  reconnectAttempts: number
}

class RealtimeService {
  private connections: Map<string, RealtimeConnection> = new Map()
  private listeners: Map<string, Set<(update: RealtimeUpdate) => void>> = new Map()
  private heartbeatInterval: NodeJS.Timeout | null = null
  private reconnectInterval: NodeJS.Timeout | null = null
  private isSimulating = false

  constructor() {
    this.startHeartbeat()
  }

  // Connect to real-time updates
  connect(orgId: string): string {
    const connectionId = `conn_${orgId}_${Date.now()}`
    
    const connection: RealtimeConnection = {
      id: connectionId,
      status: 'connecting',
      lastHeartbeat: new Date().toISOString(),
      reconnectAttempts: 0
    }

    this.connections.set(connectionId, connection)

    // Simulate connection process
    setTimeout(() => {
      connection.status = 'connected'
      connection.lastHeartbeat = new Date().toISOString()
      this.emitUpdate(orgId, {
        type: 'status_update',
        data: { connectionId, status: 'connected' },
        timestamp: new Date().toISOString(),
        org_id: orgId
      })
    }, 1000)

    return connectionId
  }

  // Disconnect from real-time updates
  disconnect(connectionId: string): void {
    const connection = this.connections.get(connectionId)
    if (connection) {
      connection.status = 'disconnected'
      this.connections.delete(connectionId)
      
      // Clean up listeners
      this.listeners.forEach((listeners, orgId) => {
        listeners.forEach(listener => {
          // Remove listener if it's related to this connection
          if (listener.toString().includes(connectionId)) {
            listeners.delete(listener)
          }
        })
      })
    }
  }

  // Subscribe to real-time updates
  subscribe(orgId: string, listener: (update: RealtimeUpdate) => void): () => void {
    if (!this.listeners.has(orgId)) {
      this.listeners.set(orgId, new Set())
    }
    
    this.listeners.get(orgId)!.add(listener)

    // Return unsubscribe function
    return () => {
      const orgListeners = this.listeners.get(orgId)
      if (orgListeners) {
        orgListeners.delete(listener)
        if (orgListeners.size === 0) {
          this.listeners.delete(orgId)
        }
      }
    }
  }

  // Emit update to all listeners for an org
  private emitUpdate(orgId: string, update: RealtimeUpdate): void {
    const orgListeners = this.listeners.get(orgId)
    if (orgListeners) {
      orgListeners.forEach(listener => {
        try {
          listener(update)
        } catch (error) {
          console.error('Error in realtime listener:', error)
        }
      })
    }
  }

  // Start heartbeat monitoring
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const now = new Date().toISOString()
      
      this.connections.forEach((connection, connectionId) => {
        if (connection.status === 'connected') {
          connection.lastHeartbeat = now
          
          // Simulate occasional disconnections for testing
          if (Math.random() > 0.995) {
            connection.status = 'disconnected'
            this.emitUpdate(connectionId.split('_')[1], {
              type: 'status_update',
              data: { connectionId, status: 'disconnected' },
              timestamp: now,
              org_id: connectionId.split('_')[1]
            })
          }
        }
      })
    }, 30000) // 30 second heartbeat
  }

  // Start simulation mode for development
  startSimulation(orgId: string): void {
    if (this.isSimulating) return
    
    this.isSimulating = true
    const connectionId = this.connect(orgId)
    
    // Simulate real-time metric updates
    const metricSimulation = setInterval(() => {
      if (!this.connections.has(connectionId)) {
        clearInterval(metricSimulation)
        return
      }

      // Simulate metric updates
      this.emitUpdate(orgId, {
        type: 'metric_update',
        data: {
          metric_type: ['work_orders', 'tools', 'training', 'safety', 'quality', 'licenses'][Math.floor(Math.random() * 6)],
          current_value: Math.floor(Math.random() * 20) + 80, // 80-100%
          target_value: 90,
          status: ['compliant', 'warning', 'critical'][Math.floor(Math.random() * 3)],
          change_amount: (Math.random() - 0.5) * 2 // -1 to +1
        },
        timestamp: new Date().toISOString(),
        org_id: orgId
      })

      // Simulate occasional alerts
      if (Math.random() > 0.97) {
        this.emitUpdate(orgId, {
          type: 'alert_new',
          data: {
            alert_type: ['compliance_breach', 'deadline_approaching', 'quality_issue', 'safety_concern'][Math.floor(Math.random() * 4)],
            severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
            message: 'Simulated compliance alert for testing',
            affected_items: ['Test Component'],
            timestamp: new Date().toISOString()
          },
          timestamp: new Date().toISOString(),
          org_id: orgId
        })
      }
    }, 5000) // Update every 5 seconds

    // Simulate compliance status changes
    const complianceSimulation = setInterval(() => {
      if (!this.connections.has(connectionId)) {
        clearInterval(complianceSimulation)
        return
      }

      this.emitUpdate(orgId, {
        type: 'compliance_change',
        data: {
          overall_score: Math.floor(Math.random() * 15) + 85, // 85-100%
          trend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)],
          last_updated: new Date().toISOString()
        },
        timestamp: new Date().toISOString(),
        org_id: orgId
      })
    }, 15000) // Update every 15 seconds
  }

  // Stop simulation
  stopSimulation(): void {
    this.isSimulating = false
    this.connections.forEach((_, connectionId) => {
      this.disconnect(connectionId)
    })
  }

  // Get connection status
  getConnectionStatus(connectionId: string): RealtimeConnection | null {
    return this.connections.get(connectionId) || null
  }

  // Get all active connections for an org
  getActiveConnections(orgId: string): RealtimeConnection[] {
    return Array.from(this.connections.values()).filter(
      conn => conn.id.includes(orgId) && conn.status === 'connected'
    )
  }

  // Cleanup
  destroy(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
    }
    if (this.reconnectInterval) {
      clearInterval(this.reconnectInterval)
    }
    this.stopSimulation()
    this.connections.clear()
    this.listeners.clear()
  }
}

// Export singleton instance
export const realtimeService = new RealtimeService()

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    realtimeService.destroy()
  })
}
