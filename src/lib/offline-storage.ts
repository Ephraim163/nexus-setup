export class OfflineStorage {
  private static instance: OfflineStorage
  private db: IDBDatabase | null = null
  
  static getInstance(): OfflineStorage {
    if (!OfflineStorage.instance) {
      OfflineStorage.instance = new OfflineStorage()
    }
    return OfflineStorage.instance
  }
  
  async init(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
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
  
  async storeData<T extends Record<string, unknown>>(storeName: string, data: T[]) {
    if (!this.db) return
    
    await new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      
      try {
        for (const item of data) {
          store.put(item)
        }
      } catch (err) {
        reject(err)
        return
      }
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error)
      transaction.onabort = () => reject(transaction.error)
    })
  }
  
  async getData<T = unknown>(storeName: string): Promise<T[]> {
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
    
    await new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.clear()
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
  
  async addToSyncQueue(action: string, data: Record<string, unknown>) {
    if (!this.db) return
    
    const syncItem = {
      action,
      data,
      timestamp: Date.now(),
      retryCount: 0
    }
    
    await new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction(['syncQueue'], 'readwrite')
      const store = transaction.objectStore('syncQueue')
      const request = store.add(syncItem)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
  
  async getSyncQueue<T = { id?: number, action: string, data: Record<string, unknown>, timestamp: number, retryCount: number }>(): Promise<T[]> {
    return this.getData<T>('syncQueue')
  }
  
  async removeFromSyncQueue(id: number) {
    if (!this.db) return
    
    await new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction(['syncQueue'], 'readwrite')
      const store = transaction.objectStore('syncQueue')
      const request = store.delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
  
  async updateRetryCount(id: number, retryCount: number) {
    if (!this.db) return
    
    await new Promise<void>((resolve, reject) => {
      const transaction = this.db!.transaction(['syncQueue'], 'readwrite')
      const store = transaction.objectStore('syncQueue')
      const request = store.get(id)
      
      request.onsuccess = () => {
        const item = request.result
        if (item) {
          item.retryCount = retryCount
          const putReq = store.put(item)
          putReq.onsuccess = () => resolve()
          putReq.onerror = () => reject(putReq.error)
        } else {
          resolve()
        }
      }
      request.onerror = () => reject(request.error)
    })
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
