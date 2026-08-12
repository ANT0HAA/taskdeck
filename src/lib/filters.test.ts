import { describe, expect, it } from 'vitest'
import { allTags, EMPTY_FILTER, filterTasks, isFilterActive } from './filters'
import type { Task } from './types'

function task(partial: Partial<Task>): Task {
  return {
    id: partial.id ?? 'id',
    title: partial.title ?? '',
    note: partial.note ?? '',
    status: partial.status ?? 'todo',
    priority: partial.priority ?? 'medium',
    tags: partial.tags ?? [],
    due: partial.due ?? null,
    order: partial.order ?? 0,
    createdAt: 0,
    updatedAt: 0,
  }
}

const tasks: Task[] = [
  task({ id: '1', title: 'Свёрстать лендинг', tags: ['дизайн'], priority: 'high' }),
  task({ id: '2', title: 'Тесты API', note: 'backend работа', tags: ['backend', 'тесты'], priority: 'high' }),
  task({ id: '3', title: 'Пресс-кит', tags: ['маркетинг'], priority: 'low' }),
]

describe('filterTasks', () => {
  it('ищет по заголовку, заметке и тегам', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTER, query: 'backend' }).map((t) => t.id)).toEqual(['2'])
    expect(filterTasks(tasks, { ...EMPTY_FILTER, query: 'лендинг' }).map((t) => t.id)).toEqual(['1'])
  })

  it('фильтрует по приоритету', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTER, priority: 'high' }).map((t) => t.id)).toEqual(['1', '2'])
  })

  it('по тегам работает как И', () => {
    expect(filterTasks(tasks, { ...EMPTY_FILTER, tags: ['backend', 'тесты'] }).map((t) => t.id)).toEqual(['2'])
    expect(filterTasks(tasks, { ...EMPTY_FILTER, tags: ['backend', 'дизайн'] })).toHaveLength(0)
  })

  it('пустой фильтр возвращает всё', () => {
    expect(filterTasks(tasks, EMPTY_FILTER)).toHaveLength(3)
  })
})

describe('allTags', () => {
  it('возвращает уникальные теги по алфавиту', () => {
    expect(allTags(tasks)).toEqual(['backend', 'дизайн', 'маркетинг', 'тесты'])
  })
})

describe('isFilterActive', () => {
  it('различает активный и пустой фильтр', () => {
    expect(isFilterActive(EMPTY_FILTER)).toBe(false)
    expect(isFilterActive({ ...EMPTY_FILTER, query: 'x' })).toBe(true)
    expect(isFilterActive({ ...EMPTY_FILTER, tags: ['a'] })).toBe(true)
    expect(isFilterActive({ ...EMPTY_FILTER, priority: 'low' })).toBe(true)
  })
})
