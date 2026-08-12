import { useCallback, useEffect, useRef, useState } from 'react'
import { makeTask, moveTask, newId, normalizeTags, sortTasks, type NewTaskInput } from './board'
import { parseBackup } from './backup'
import { clearTasks, deleteTask, getAllTasks, putTask, putTasks } from './db'
import { seedIfEmpty } from './seed'
import type { Status, Task } from './types'

export interface TasksApi {
  tasks: Task[]
  loading: boolean
  create: (input: NewTaskInput) => Task
  update: (id: string, patch: Partial<Task>) => void
  remove: (id: string) => void
  move: (id: string, toStatus: Status, toIndex: number) => void
  importJSON: (json: string) => Promise<number>
  loadDemo: () => Promise<void>
  clearAll: () => Promise<void>
}

const now = () => Date.now()

/**
 * Держит задачи в состоянии React и синхронно пишет изменения в IndexedDB.
 * Мутации оптимистичны: UI обновляется сразу, запись в БД идёт фоном.
 */
export function useTasks(): TasksApi {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const ref = useRef<Task[]>([])

  const commit = useCallback((next: Task[]) => {
    ref.current = next
    setTasks(next)
  }, [])

  useEffect(() => {
    let alive = true
    void (async () => {
      await seedIfEmpty(now())
      const all = sortTasks(await getAllTasks())
      if (alive) {
        ref.current = all
        setTasks(all)
        setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const create = useCallback(
    (input: NewTaskInput) => {
      const task = makeTask(input, ref.current, now(), newId())
      commit([...ref.current, task])
      void putTask(task)
      return task
    },
    [commit],
  )

  const update = useCallback(
    (id: string, patch: Partial<Task>) => {
      let updated: Task | null = null
      const next = ref.current.map((t) => {
        if (t.id !== id) return t
        updated = {
          ...t,
          ...patch,
          id: t.id,
          tags: patch.tags ? normalizeTags(patch.tags) : t.tags,
          updatedAt: now(),
        }
        return updated
      })
      commit(next)
      if (updated) void putTask(updated)
    },
    [commit],
  )

  const remove = useCallback(
    (id: string) => {
      commit(ref.current.filter((t) => t.id !== id))
      void deleteTask(id)
    },
    [commit],
  )

  const move = useCallback(
    (id: string, toStatus: Status, toIndex: number) => {
      const { next, changed } = moveTask(ref.current, id, toStatus, toIndex, now())
      commit(next)
      if (changed.length) void putTasks(changed)
    },
    [commit],
  )

  const replaceAll = useCallback(
    async (list: Task[]) => {
      const sorted = sortTasks(list)
      commit(sorted)
      await clearTasks()
      await putTasks(sorted)
    },
    [commit],
  )

  const importJSON = useCallback(
    async (json: string) => {
      const parsed = parseBackup(json)
      await replaceAll(parsed)
      return parsed.length
    },
    [replaceAll],
  )

  const loadDemo = useCallback(async () => {
    await clearTasks()
    commit([])
    await seedIfEmpty(now())
    commit(sortTasks(await getAllTasks()))
  }, [commit])

  const clearAll = useCallback(async () => {
    commit([])
    await clearTasks()
  }, [commit])

  return { tasks, loading, create, update, remove, move, importJSON, loadDemo, clearAll }
}
