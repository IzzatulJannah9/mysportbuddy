import {
  getAllFromStore,
  getByIdFromStore,
  putToStore,
  deleteFromStore,
  STORES
} from './database'

export interface Progress {
  id: number
  nama: string
  tanggal: string // YYYY-MM-DD
  jarak: number
  durasi: number
  kalori: number
  catatan: string
}

export const getProgressList = async (): Promise<Progress[]> => {
  const items = await getAllFromStore<Progress>(STORES.PROGRESS)
  // Terbaru di atas
  return [...items].sort((a, b) => b.tanggal.localeCompare(a.tanggal))
}

export const getProgressById = async (id: number): Promise<Progress | undefined> => {
  return getByIdFromStore<Progress>(STORES.PROGRESS, id)
}

export const addProgress = async (data: Omit<Progress, 'id'>): Promise<Progress> => {
  const newItem: Progress = {
    ...data,
    id: Date.now()
  }
  await putToStore(STORES.PROGRESS, newItem)
  return newItem
}

export const updateProgress = async (id: number, data: Omit<Progress, 'id'>): Promise<Progress> => {
  const updatedItem: Progress = {
    ...data,
    id
  }
  await putToStore(STORES.PROGRESS, updatedItem)
  return updatedItem
}

export const deleteProgress = async (id: number): Promise<void> => {
  await deleteFromStore(STORES.PROGRESS, id)
}
