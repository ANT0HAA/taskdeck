import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Task } from './types'

interface TaskDeckDB extends DBSchema {
  tasks: {
    key: string
    value: Task
    indexes: { 'by-status': string; 'by-updated': number }
  }
}

const DB_NAME = 'taskdeck'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<TaskDeckDB>> | null = null

export function getDB(): Promise<IDBPDatabase<TaskDeckDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TaskDeckDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('tasks', { keyPath: 'id' })
        store.createIndex('by-status', 'status')
        store.createIndex('by-updated', 'updatedAt')
      },
    })
  }
  return dbPromise
}

/** Сбросить кэш соединения (нужно тестам между кейсами). */
export function resetDBCache(): void {
  dbPromise = null
}

export async function getAllTasks(): Promise<Task[]> {
  return (await getDB()).getAll('tasks')
}

export async function putTask(task: Task): Promise<void> {
  await (await getDB()).put('tasks', task)
}

export async function putTasks(tasks: Task[]): Promise<void> {
  if (tasks.length === 0) return
  const db = await getDB()
  const tx = db.transaction('tasks', 'readwrite')
  await Promise.all([...tasks.map((t) => tx.store.put(t)), tx.done])
}

export async function deleteTask(id: string): Promise<void> {
  await (await getDB()).delete('tasks', id)
}

export async function clearTasks(): Promise<void> {
  await (await getDB()).clear('tasks')
}

export async function countTasks(): Promise<number> {
  return (await getDB()).count('tasks')
}
