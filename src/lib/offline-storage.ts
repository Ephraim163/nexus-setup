export class OfflineStorage {
  private static instance: OfflineStorage
  private db: IDBDatabase | null = null
  
  static getInstance(): OfflineStorage {
    if (!OfflineStorage.instance) {
      OfflineStorage.instance = new OfflineStorage()
    }
    return OfflineStorage.instance
  }
  
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('NexusOfflineDB', 1)
      
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        db.createObjectStore('workOrders', { keyPath: 'id' })
        db.createObjectStore('aircraft', { keyPath: 'id' })
        db.createObjectStore('tools', { keyPath: 'id' })
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true })
      }
    })
  }
  
  async storeData(storeName: string, data: any[]) {
    if (!this.db) return
    
    const transaction = this.db.transaction([storeName], 'readwrite')
    const store = transaction.objectStore(storeName)
    
    for (const item of data) {
      await store.put(item)
    }
  }
  
  async getData(storeName: string): Promise<any[]> {
    if (!this.db) return []
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  
  async clearData(storeName: string) {
    if (!this.db) return
    
    const transaction = this.db.transaction([storeName], 'readwrite')
    const store = transaction.objectStore(storeName)
    await store.clear()
  }
  
  async addToSyncQueue(action: string, data: any) {
    if (!this.db) return
    
    const syncItem = {
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0
    }
    
    const transaction = this.db.transaction(['syncQueue'], 'readwrite')
    const store = transaction.objectStore('syncQueue')
    await store.add(syncItem)
  }
  
  async getSyncQueue(): Promise<any[]> {
    return this.getData('syncQueue')
  }
  
  async removeFromSyncQueue(id: number) {
    if (!this.db) return
    
    const transaction = this.db.transaction(['syncQueue'], 'readwrite')
    const store = transaction.objectStore('syncQueue')
    await store.delete(id)
  }
  
  async updateRetryCount(id: number, retryCount: number) {
    if (!this.db) return
    
    const transaction = this.db.transaction(['syncQueue'], 'readwrite')
    const store = transaction.objectStore('syncQueue')
    const request = store.get(id)
    
    request.onsuccess = () => {
      const item = request.result
      if (item) {
        item.retryCount = retryCount
        store.put(item)
      }
    }
  }
}

// Helper function to check if IndexedDB is supported
export const isIndexedDBSupported = (): boolean => {
  return 'indexedDB' in window
}

// Helper function to get storage usage
export const getStorageUsage = async (): Promise<{ used: number, available: number }> => {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate()
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0
      }
    } catch (error) {
      console.warn('Could not get storage estimate:', error)
    }
  }
  
  return { used: 0, available: 0 }
}
