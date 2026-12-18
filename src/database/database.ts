/**
 * SportBuddy IndexedDB Database Service
 * 
 * Menggantikan plugin native SQLite yang bermasalah pada build Android.
 * Menggunakan IndexedDB standar yang didukung 100% pada Browser dan Android WebView (Capacitor).
 * Dilengkapi fitur auto-migration dari localStorage serta fallback jika IndexedDB diblokir.
 */

const DB_NAME = 'SportBuddyDB'
const DB_VERSION = 1

export const STORES = {
  WORKOUTS: 'workouts',
  JADWAL: 'jadwal',
  PROGRESS: 'progress'
} as const

type StoreName = typeof STORES[keyof typeof STORES]

let dbInstance: IDBDatabase | null = null
let initPromise: Promise<IDBDatabase | null> | null = null

const isIndexedDBAvailable = (): boolean => {
  return typeof window !== 'undefined' && 'indexedDB' in window && window.indexedDB !== null
}

const getLocalStorageKey = (store: StoreName): string => {
  switch (store) {
    case STORES.WORKOUTS:
      return 'sportbuddy_workouts'
    case STORES.JADWAL:
      return 'sportbuddy_jadwal'
    case STORES.PROGRESS:
      return 'sportbuddy_progress'
    default:
      return `sportbuddy_${store}`
  }
}

/**
 * Fallback helpers menggunakan localStorage jika IndexedDB tidak tersedia
 */
const fallbackGetAll = <T>(store: StoreName): T[] => {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(store))
    return raw ? (JSON.parse(raw) as T[]) : []
  } catch (e) {
    console.warn(`[Fallback] Gagal membaca localStorage untuk ${store}:`, e)
    return []
  }
}

const fallbackSaveAll = <T>(store: StoreName, items: T[]): void => {
  try {
    localStorage.setItem(getLocalStorageKey(store), JSON.stringify(items))
  } catch (e) {
    console.warn(`[Fallback] Gagal menyimpan ke localStorage untuk ${store}:`, e)
  }
}

/**
 * Migrasi data lama dari localStorage ke IndexedDB saat pertama kali dibuka
 */
const migrateFromLocalStorage = async (db: IDBDatabase) => {
  for (const store of Object.values(STORES)) {
    try {
      const raw = localStorage.getItem(getLocalStorageKey(store))
      if (!raw) continue

      const items = JSON.parse(raw)
      if (Array.isArray(items) && items.length > 0) {
        const tx = db.transaction(store, 'readwrite')
        const os = tx.objectStore(store)
        const countRequest = os.count()

        await new Promise<void>((resolve) => {
          countRequest.onsuccess = () => {
            if (countRequest.result === 0) {
              for (const item of items) {
                if (item && typeof item === 'object') {
                  os.put(item)
                }
              }
              console.log(`[IndexedDB] Berhasil memigrasi ${items.length} data ke store ${store}`)
            }
            resolve()
          }
          countRequest.onerror = () => resolve()
        })
      }
    } catch (e) {
      console.warn(`[IndexedDB] Gagal memigrasi data store ${store}:`, e)
    }
  }
}

/**
 * Inisialisasi Database IndexedDB
 */
export const initDatabase = async (): Promise<IDBDatabase | null> => {
  if (dbInstance) {
    return dbInstance
  }

  if (initPromise) {
    return initPromise
  }

  if (!isIndexedDBAvailable()) {
    console.warn('⚠️ IndexedDB tidak didukung pada platform ini. Menggunakan localStorage fallback.')
    return null
  }

  initPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(STORES.WORKOUTS)) {
          db.createObjectStore(STORES.WORKOUTS, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(STORES.JADWAL)) {
          db.createObjectStore(STORES.JADWAL, { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains(STORES.PROGRESS)) {
          db.createObjectStore(STORES.PROGRESS, { keyPath: 'id' })
        }
        console.log('✅ IndexedDB Object Stores berhasil disiapkan')
      }

      request.onsuccess = async (event) => {
        dbInstance = (event.target as IDBOpenDBRequest).result
        console.log('✅ IndexedDB SportBuddy siap digunakan')
        await migrateFromLocalStorage(dbInstance)
        resolve(dbInstance)
      }

      request.onerror = (event) => {
        console.error('❌ Gagal membuka IndexedDB:', (event.target as IDBOpenDBRequest).error)
        resolve(null)
      }
    } catch (error) {
      console.error('❌ Error inisialisasi IndexedDB:', error)
      resolve(null)
    } finally {
      initPromise = null
    }
  })

  return initPromise
}

export const ensureDatabaseReady = async (): Promise<IDBDatabase | null> => {
  if (dbInstance) {
    return dbInstance
  }
  return initDatabase()
}

/**
 * Generic CRUD operations
 */
export const getAllFromStore = async <T extends { id: number }>(store: StoreName): Promise<T[]> => {
  const db = await ensureDatabaseReady()
  if (!db) {
    return fallbackGetAll<T>(store)
  }

  return new Promise<T[]>((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly')
      const os = tx.objectStore(store)
      const request = os.getAll()

      request.onsuccess = () => {
        const result = (request.result || []) as T[]
        // Update snapshot di localStorage sebagai backup
        fallbackSaveAll(store, result)
        resolve(result)
      }

      request.onerror = () => {
        console.warn(`IndexedDB getAll error pada ${store}, menggunakan fallback`, request.error)
        resolve(fallbackGetAll<T>(store))
      }
    } catch (e) {
      console.warn(`IndexedDB getAll exception pada ${store}, menggunakan fallback`, e)
      resolve(fallbackGetAll<T>(store))
    }
  })
}

export const getByIdFromStore = async <T extends { id: number }>(
  store: StoreName,
  id: number
): Promise<T | undefined> => {
  const db = await ensureDatabaseReady()
  if (!db) {
    return fallbackGetAll<T>(store).find((item) => item.id === id)
  }

  return new Promise<T | undefined>((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly')
      const os = tx.objectStore(store)
      const request = os.get(id)

      request.onsuccess = () => {
        resolve(request.result as T | undefined)
      }

      request.onerror = () => {
        resolve(fallbackGetAll<T>(store).find((item) => item.id === id))
      }
    } catch {
      resolve(fallbackGetAll<T>(store).find((item) => item.id === id))
    }
  })
}

export const putToStore = async <T extends { id: number }>(store: StoreName, item: T): Promise<T> => {
  const db = await ensureDatabaseReady()

  // Update fallback localStorage
  const localItems = fallbackGetAll<T>(store)
  const existingIdx = localItems.findIndex((it) => it.id === item.id)
  if (existingIdx !== -1) {
    localItems[existingIdx] = item
  } else {
    localItems.unshift(item)
  }
  fallbackSaveAll(store, localItems)

  if (!db) {
    return item
  }

  return new Promise<T>((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite')
      const os = tx.objectStore(store)
      const request = os.put(item)

      request.onsuccess = () => resolve(item)
      request.onerror = () => {
        console.error(`Gagal menyimpan ke IndexedDB ${store}:`, request.error)
        // Tetap resolve karena sudah tersimpan di localStorage fallback
        resolve(item)
      }
    } catch (e) {
      console.warn(`Exception saat put ke ${store}:`, e)
      resolve(item)
    }
  })
}

export const deleteFromStore = async (store: StoreName, id: number): Promise<void> => {
  const db = await ensureDatabaseReady()

  // Update fallback localStorage
  const localItems = fallbackGetAll<{ id: number }>(store)
  fallbackSaveAll(
    store,
    localItems.filter((item) => item.id !== id)
  )

  if (!db) {
    return
  }

  return new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite')
      const os = tx.objectStore(store)
      const request = os.delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () => {
        console.error(`Gagal menghapus dari IndexedDB ${store}:`, request.error)
        resolve()
      }
    } catch {
      resolve()
    }
  })
}
