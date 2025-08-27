export interface LowBandwidthConfig {
  dataLimit: number
  enableRealTime: boolean
  cacheExpiry: number
  enableOfflineMode: boolean
  syncInterval: number
  maxRetries: number
  retryDelay: number
}

// Minimal augmentation for Network Information API to avoid 'any'
type EffectiveConnectionType = 'slow-2g' | '2g' | '3g' | '4g' | string
declare global {
  interface Navigator {
    connection?: { effectiveType?: EffectiveConnectionType }
  }
}

export const getConfig = (): LowBandwidthConfig => {
  // Guard against SSR where navigator/window are undefined
  const hasNavigator = typeof navigator !== 'undefined'
  const connection = hasNavigator ? (navigator as Navigator & { connection?: { effectiveType?: string } }).connection : undefined
  const isLowBandwidth = process.env.NODE_ENV === 'production' &&
    !!connection && (
      connection.effectiveType === '2g' ||
      connection.effectiveType === '3g'
    )
  
  // Check if we're offline (default to online on server)
  const isOffline = hasNavigator ? !navigator.onLine : false
  
  if (isOffline) {
    return {
      dataLimit: 3,
      enableRealTime: false,
      cacheExpiry: 7200000, // 2 hours
      enableOfflineMode: true,
      syncInterval: 600000, // 10 minutes
      maxRetries: 5,
      retryDelay: 30000 // 30 seconds
    }
  }
  
  if (isLowBandwidth) {
    return {
      dataLimit: 5,
      enableRealTime: false,
      cacheExpiry: 3600000, // 1 hour
      enableOfflineMode: true,
      syncInterval: 300000, // 5 minutes
      maxRetries: 3,
      retryDelay: 15000 // 15 seconds
    }
  }
  
  // Good connection
  return {
    dataLimit: 10,
    enableRealTime: true,
    cacheExpiry: 1800000, // 30 minutes
    enableOfflineMode: true,
    syncInterval: 60000, // 1 minute
    maxRetries: 2,
    retryDelay: 5000 // 5 seconds
  }
}

// Environment-specific configurations
export const getEnvironmentConfig = () => {
  const env = process.env.NODE_ENV
  
  switch (env) {
    case 'development':
      return {
        debugMode: true,
        logLevel: 'debug',
        enableHotReload: true,
        cacheDisabled: false
      }
    case 'production':
      return {
        debugMode: false,
        logLevel: 'error',
        enableHotReload: false,
        cacheDisabled: false
      }
    default:
      return {
        debugMode: true,
        logLevel: 'info',
        enableHotReload: false,
        cacheDisabled: false
      }
  }
}

// Feature flags for progressive enhancement
export const getFeatureFlags = () => {
  const config = getConfig()
  const hasWindow = typeof window !== 'undefined'
  const hasNavigator = typeof navigator !== 'undefined'
  
  const hasBackgroundSyncSupport = (): boolean => {
    if (!hasNavigator || !hasWindow) return false
    if (!('serviceWorker' in navigator)) return false
    if (!('ServiceWorkerRegistration' in window)) return false
    const registrationCtor = (window as unknown as { ServiceWorkerRegistration?: { prototype?: object } }).ServiceWorkerRegistration
    const proto = registrationCtor?.prototype as object | undefined
    return !!(proto && 'sync' in proto)
  }
  
  return {
    enableOfflineStorage: config.enableOfflineMode && hasWindow && 'indexedDB' in window,
    enableServiceWorker: hasNavigator && 'serviceWorker' in navigator,
    enablePushNotifications: hasWindow && 'PushManager' in window,
    enableBackgroundSync: hasBackgroundSyncSupport(),
    enableWebRTC: hasWindow && 'RTCPeerConnection' in window,
    enableWebGL: hasWindow && 'WebGLRenderingContext' in window
  }
}

// Performance monitoring configuration
export const getPerformanceConfig = () => {
  return {
    enableMetrics: true,
    sampleRate: 0.1, // 10% of users
    maxMetricsAge: 86400000, // 24 hours
    criticalMetrics: ['FCP', 'LCP', 'CLS', 'FID'],
    customMetrics: ['dashboard_load_time', 'data_fetch_time', 'offline_sync_time']
  }
}

// Cache configuration
export const getCacheConfig = () => {
  const config = getConfig()
  
  return {
    maxCacheSize: 50 * 1024 * 1024, // 50MB
    maxCacheAge: config.cacheExpiry,
    cacheStrategies: {
      workOrders: 'network-first',
      aircraft: 'cache-first',
      tools: 'cache-first',
      static: 'cache-first'
    },
    cacheableRoutes: ['/dashboard', '/maintenance', '/tool-crib', '/quality-office'],
    nonCacheableRoutes: ['/auth', '/api']
  }
}
