// ⚠️ Context Warning (Cursor File)
// GitHub Agent Status API for CloudHangar Nexus
// Compliance: Status monitoring, health checks, performance metrics
// Date: 2025-01-26
// Purpose: Provide status information about GitHub background agent

import { NextRequest, NextResponse } from 'next/server'
import { getServiceStatus, checkServicesHealth } from '@/lib/startup'

export async function GET(request: NextRequest) {
  try {
    // Get service status
    const status = await getServiceStatus()
    
    // Check overall health
    const isHealthy = await checkServicesHealth()
    
    // Get query parameters for detailed info
    const { searchParams } = new URL(request.url)
    const detailed = searchParams.get('detailed') === 'true'
    
    if (detailed) {
      return NextResponse.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        healthy: isHealthy,
        services: status,
        message: 'Detailed service status retrieved successfully'
      })
    }
    
    // Return basic status
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      healthy: isHealthy,
      github_agent: {
        running: status.githubAgent.isRunning,
        health: status.githubAgent.health,
        restart_attempts: status.githubAgent.restartAttempts
      },
      overall: status.overall.status,
      message: 'Service status retrieved successfully'
    })
    
  } catch (error) {
    console.error('Status check failed:', error)
    
    return NextResponse.json(
      { 
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        healthy: false
      },
      { status: 500 }
    )
  }
}

/**
 * Health check endpoint for load balancers
 */
export async function HEAD() {
  try {
    const isHealthy = await checkServicesHealth()
    
    if (isHealthy) {
      return new NextResponse(null, { status: 200 })
    } else {
      return new NextResponse(null, { status: 503 })
    }
    
  } catch (error) {
    return new NextResponse(null, { status: 503 })
  }
}
