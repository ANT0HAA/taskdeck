import type { Priority, Task } from './types'

export interface FilterState {
  query: string
  tags: string[]
  priority: Priority | 'all'
}

export const EMPTY_FILTER: FilterState = { query: '', tags: [], priority: 'all' }

/** Все теги в задачах, по алфавиту. */
export function allTags(tasks: readonly Task[]): string[] {
  const set = new Set<string>()
  for (const t of tasks) for (const tag of t.tags) set.add(tag)
  // Плоская сортировка по код-юнитам — детерминирована в любом окружении/локали.
  return [...set].sort()
}

/** Отфильтровать задачи по поиску, тегам (И) и приоритету. */
export function filterTasks(tasks: readonly Task[], f: FilterState): Task[] {
  const q = f.query.trim().toLowerCase()
  return tasks.filter((t) => {
    if (f.priority !== 'all' && t.priority !== f.priority) return false
    if (f.tags.length && !f.tags.every((tag) => t.tags.includes(tag))) return false
    if (q) {
      const haystack = `${t.title} ${t.note} ${t.tags.join(' ')}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function isFilterActive(f: FilterState): boolean {
  return f.query.trim() !== '' || f.tags.length > 0 || f.priority !== 'all'
}
