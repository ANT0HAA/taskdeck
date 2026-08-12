import { describe, expect, it } from 'vitest'
import { columnTasks, makeTask, moveTask, normalizeTags, sortTasks } from './board'
import type { Status, Task } from './types'

function task(id: string, status: Status, order: number): Task {
  return {
    id,
    title: id,
    note: '',
    status,
    priority: 'medium',
    tags: [],
    due: null,
    order,
    createdAt: 0,
    updatedAt: 0,
  }
}

describe('makeTask', () => {
  it('заполняет дефолты и ставит задачу в конец колонки', () => {
    const existing = [task('a', 'todo', 0), task('b', 'todo', 1)]
    const t = makeTask({ title: '  Купить кофе  ' }, existing, 1000, 'x')
    expect(t.title).toBe('Купить кофе')
    expect(t.status).toBe('todo')
    expect(t.priority).toBe('medium')
    expect(t.order).toBe(2)
    expect(t.createdAt).toBe(1000)
  })

  it('пустой заголовок превращается в «Без названия»', () => {
    const t = makeTask({ title: '   ' }, [], 0, 'x')
    expect(t.title).toBe('Без названия')
  })

  it('нумерует позицию отдельно для каждой колонки', () => {
    const existing = [task('a', 'done', 0), task('b', 'done', 1)]
    const t = makeTask({ status: 'todo' }, existing, 0, 'x')
    expect(t.order).toBe(0)
  })
})

describe('normalizeTags', () => {
  it('обрезает, приводит к нижнему регистру и убирает дубли и пустые', () => {
    expect(normalizeTags(['  Дизайн ', 'дизайн', 'BACKEND', ''])).toEqual(['дизайн', 'backend'])
  })
})

describe('sortTasks / columnTasks', () => {
  it('сортирует по order и фильтрует по статусу', () => {
    const tasks = [task('b', 'todo', 1), task('a', 'todo', 0), task('c', 'doing', 0)]
    expect(sortTasks(tasks).map((t) => t.id)).toEqual(['a', 'c', 'b'])
    expect(columnTasks(tasks, 'todo').map((t) => t.id)).toEqual(['a', 'b'])
  })
})

describe('moveTask', () => {
  it('переносит задачу в другую колонку и перенумеровывает позиции', () => {
    const tasks = [task('a', 'todo', 0), task('b', 'todo', 1), task('c', 'doing', 0)]
    const { next, changed } = moveTask(tasks, 'b', 'doing', 0, 999)

    const byId = new Map(next.map((t) => [t.id, t]))
    expect(byId.get('b')!.status).toBe('doing')
    expect(byId.get('b')!.order).toBe(0)
    expect(byId.get('b')!.updatedAt).toBe(999)
    expect(byId.get('c')!.order).toBe(1)
    expect(byId.get('a')!.order).toBe(0)
    // a не менялась → не попадает в changed
    expect(changed.map((t) => t.id).sort()).toEqual(['b', 'c'])
  })

  it('меняет порядок внутри одной колонки', () => {
    const tasks = [task('a', 'todo', 0), task('b', 'todo', 1), task('c', 'todo', 2)]
    const { next } = moveTask(tasks, 'c', 'todo', 0, 1)
    expect(columnTasks(next, 'todo').map((t) => t.id)).toEqual(['c', 'a', 'b'])
  })

  it('клампит индекс за пределами колонки в конец', () => {
    const tasks = [task('a', 'todo', 0), task('c', 'doing', 0)]
    const { next } = moveTask(tasks, 'a', 'doing', Number.MAX_SAFE_INTEGER, 1)
    expect(columnTasks(next, 'doing').map((t) => t.id)).toEqual(['c', 'a'])
  })

  it('возвращает исходный список для неизвестного id', () => {
    const tasks = [task('a', 'todo', 0)]
    const { next, changed } = moveTask(tasks, 'nope', 'done', 0, 1)
    expect(next).toHaveLength(1)
    expect(changed).toHaveLength(0)
  })
})
