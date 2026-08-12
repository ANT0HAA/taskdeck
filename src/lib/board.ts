import type { Priority, Status, Task } from './types'
import { STATUS_KEYS } from './types'

/** Уникальный id: crypto.randomUUID с безопасным фолбэком. */
export function newId(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  // Фолбэк для окружений без Web Crypto (не должен срабатывать в браузере).
  return 'id-' + Math.abs(hashString(String(performance.now()) + ':' + counter++)).toString(36)
}
let counter = 0
function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return h
}

export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => a.order - b.order)
}

/** Задачи одной колонки, отсортированные по позиции. */
export function columnTasks(tasks: readonly Task[], status: Status): Task[] {
  return sortTasks(tasks.filter((t) => t.status === status))
}

export interface NewTaskInput {
  title?: string
  note?: string
  status?: Status
  priority?: Priority
  tags?: string[]
  due?: string | null
}

/** Собрать новую задачу с дефолтами; позиция — в конец своей колонки. */
export function makeTask(input: NewTaskInput, existing: readonly Task[], now: number, id: string): Task {
  const status = input.status ?? 'todo'
  const maxOrder = existing
    .filter((t) => t.status === status)
    .reduce((max, t) => Math.max(max, t.order), -1)
  return {
    id,
    title: (input.title ?? '').trim() || 'Без названия',
    note: input.note ?? '',
    status,
    priority: input.priority ?? 'medium',
    tags: normalizeTags(input.tags ?? []),
    due: input.due ?? null,
    order: maxOrder + 1,
    createdAt: now,
    updatedAt: now,
  }
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of tags) {
    const tag = raw.trim().toLowerCase()
    if (tag && !seen.has(tag)) {
      seen.add(tag)
      out.push(tag)
    }
  }
  return out
}

export interface MoveResult {
  /** Полный новый список задач. */
  next: Task[]
  /** Только изменившиеся задачи (для точечного сохранения в БД). */
  changed: Task[]
}

/**
 * Переместить задачу в колонку `toStatus` на позицию `toIndex`.
 * Перенумеровывает позиции во всех колонках и возвращает изменившиеся задачи.
 */
export function moveTask(
  tasks: readonly Task[],
  id: string,
  toStatus: Status,
  toIndex: number,
  now: number,
): MoveResult {
  const moving = tasks.find((t) => t.id === id)
  if (!moving) return { next: [...tasks], changed: [] }

  const cols: Record<Status, Task[]> = { todo: [], doing: [], done: [] }
  for (const t of sortTasks(tasks)) {
    if (t.id !== id) cols[t.status].push(t)
  }
  const dest = cols[toStatus]
  const idx = Math.max(0, Math.min(toIndex, dest.length))
  dest.splice(idx, 0, moving)

  const original = new Map(tasks.map((t) => [t.id, t]))
  const next: Task[] = []
  const changed: Task[] = []
  for (const status of STATUS_KEYS) {
    cols[status].forEach((t, i) => {
      const orig = original.get(t.id)!
      const isChanged = orig.order !== i || orig.status !== status
      const nt: Task = isChanged
        ? { ...t, status, order: i, updatedAt: t.id === id ? now : t.updatedAt }
        : t
      next.push(nt)
      if (isChanged) changed.push(nt)
    })
  }
  return { next, changed }
}
