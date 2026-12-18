import {
  getAllFromStore,
  getByIdFromStore,
  putToStore,
  deleteFromStore,
  STORES
} from './database'

export interface Jadwal {
  id: number
  nama: string
  jenis: string
  tanggal: string // format YYYY-MM-DD
  waktu: string // format HH:mm
  durasi: number
}

const defaultJadwal: Jadwal[] = [
  {
    id: 1,
    nama: 'Lari Pagi',
    jenis: 'Kardio',
    tanggal: '2026-09-25',
    waktu: '07:00',
    durasi: 30
  },
  {
    id: 2,
    nama: 'Push Up',
    jenis: 'Kekuatan',
    tanggal: '2026-09-26',
    waktu: '16:00',
    durasi: 20
  }
]

let initializedDefault = false

export const getJadwalList = async (): Promise<Jadwal[]> => {
  let items = await getAllFromStore<Jadwal>(STORES.JADWAL)

  // Jika baru pertama kali buka dan kosong, buat starter default
  if (items.length === 0 && !initializedDefault) {
    initializedDefault = true
    for (const d of defaultJadwal) {
      await putToStore(STORES.JADWAL, d)
    }
    items = await getAllFromStore<Jadwal>(STORES.JADWAL)
  }

  return [...items].sort((a, b) =>
    `${a.tanggal} ${a.waktu}`.localeCompare(`${b.tanggal} ${b.waktu}`)
  )
}

export const getJadwalBerikutnya = async (): Promise<Jadwal | null> => {
  const now = Date.now()
  const list = await getJadwalList()

  const upcoming = list
    .filter((item) => {
      const waktuJadwal = new Date(`${item.tanggal}T${item.waktu}`).getTime()
      return Number.isFinite(waktuJadwal) && waktuJadwal >= now
    })
    .sort(
      (a, b) =>
        new Date(`${a.tanggal}T${a.waktu}`).getTime() -
        new Date(`${b.tanggal}T${b.waktu}`).getTime()
    )

  return upcoming[0] ?? list[0] ?? null
}

export const getJadwalById = async (id: number): Promise<Jadwal | undefined> => {
  return getByIdFromStore<Jadwal>(STORES.JADWAL, id)
}

export const addJadwal = async (data: Omit<Jadwal, 'id'>): Promise<Jadwal> => {
  const newItem: Jadwal = {
    ...data,
    id: Date.now()
  }
  await putToStore(STORES.JADWAL, newItem)
  return newItem
}

export const updateJadwal = async (id: number, data: Omit<Jadwal, 'id'>): Promise<Jadwal> => {
  const updatedItem: Jadwal = {
    ...data,
    id
  }
  await putToStore(STORES.JADWAL, updatedItem)
  return updatedItem
}

export const deleteJadwal = async (id: number): Promise<void> => {
  await deleteFromStore(STORES.JADWAL, id)
}
