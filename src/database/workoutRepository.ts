import {
  getAllFromStore,
  getByIdFromStore,
  putToStore,
  deleteFromStore,
  STORES
} from './database'

export interface Workout {
  id: number
  name: string
  sport: string
  date: string
  duration: number
  calories: number
  notes?: string
}

const sortByDateDesc = (items: Workout[]) =>
  [...items].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

/* ---------- Ambil semua data workout ---------- */
export const getWorkouts = async (): Promise<Workout[]> => {
  const items = await getAllFromStore<Workout>(STORES.WORKOUTS)
  return sortByDateDesc(items)
}

/* ---------- Ambil detail workout by ID ---------- */
export const getWorkoutById = async (id: number): Promise<Workout | undefined> => {
  return getByIdFromStore<Workout>(STORES.WORKOUTS, id)
}

/* ---------- Tambah workout ---------- */
export const addWorkout = async (
  name: string,
  sport: string,
  date: string,
  duration: number,
  calories: number,
  notes?: string
): Promise<Workout> => {
  const newWorkout: Workout = {
    id: Date.now(),
    name: name.trim(),
    sport: sport.trim(),
    date: date || new Date().toISOString(),
    duration: Number(duration) || 0,
    calories: Number(calories) || 0,
    notes: notes ? notes.trim() : ''
  }

  await putToStore(STORES.WORKOUTS, newWorkout)
  return newWorkout
}

/* ---------- Update workout ---------- */
export const updateWorkout = async (
  id: number,
  name: string,
  sport: string,
  date: string,
  duration: number,
  calories: number,
  notes?: string
): Promise<Workout> => {
  const existing = await getWorkoutById(id)

  const updatedWorkout: Workout = {
    id,
    name: name.trim(),
    sport: sport.trim(),
    date: date || (existing ? existing.date : new Date().toISOString()),
    duration: Number(duration) || 0,
    calories: Number(calories) || 0,
    notes: notes !== undefined ? notes.trim() : (existing?.notes || '')
  }

  await putToStore(STORES.WORKOUTS, updatedWorkout)
  return updatedWorkout
}

/* ---------- Hapus workout ---------- */
export const deleteWorkout = async (id: number): Promise<void> => {
  await deleteFromStore(STORES.WORKOUTS, id)
}
