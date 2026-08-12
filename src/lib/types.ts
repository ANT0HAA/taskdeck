export type Status = 'todo' | 'doing' | 'done'
export type Priority = 'low' | 'medium' | 'high'

/** Задача канбан-доски. Хранится как есть в IndexedDB (keyPath: id). */
export interface Task {
  id: string
  title: string
  note: string
  status: Status
  priority: Priority
  tags: string[]
  /** Срок в формате YYYY-MM-DD или null. */
  due: string | null
  /** Позиция внутри своей колонки (по возрастанию). */
  order: number
  createdAt: number
  updatedAt: number
}

export const STATUSES: ReadonlyArray<{ key: Status; title: string }> = [
  { key: 'todo', title: 'К выполнению' },
  { key: 'doing', title: 'В работе' },
  { key: 'done', title: 'Готово' },
] as const

export const PRIORITIES: ReadonlyArray<{ key: Priority; title: string; dot: string }> = [
  { key: 'high', title: 'Высокий', dot: 'bg-rose-500' },
  { key: 'medium', title: 'Средний', dot: 'bg-amber-500' },
  { key: 'low', title: 'Низкий', dot: 'bg-slate-400' },
] as const

export const STATUS_KEYS: readonly Status[] = ['todo', 'doing', 'done']

export function statusTitle(status: Status): string {
  return STATUSES.find((s) => s.key === status)?.title ?? status
}

export function priorityTitle(priority: Priority): string {
  return PRIORITIES.find((p) => p.key === priority)?.title ?? priority
}
