import { beforeEach, describe, expect, it } from 'vitest'
import { clearTasks, countTasks, deleteTask, getAllTasks, putTask, putTasks, resetDBCache } from './db'
import { seedIfEmpty } from './seed'
import type { Status, Task } from './types'

function task(id: string, status: Status = 'todo'): Task {
  return {
    id,
    title: id,
    note: '',
    status,
    priority: 'medium',
    tags: [],
    due: null,
    order: 0,
    createdAt: 0,
    updatedAt: 0,
  }
}

beforeEach(async () => {
  resetDBCache()
  await clearTasks()
})

describe('слой IndexedDB', () => {
  it('put/getAll/count', async () => {
    await putTask(task('a'))
    await putTask(task('b'))
    expect(await countTasks()).toBe(2)
    expect((await getAllTasks()).map((t) => t.id).sort()).toEqual(['a', 'b'])
  })

  it('putTasks пишет пачкой, deleteTask удаляет', async () => {
    await putTasks([task('a'), task('b'), task('c')])
    expect(await countTasks()).toBe(3)
    await deleteTask('b')
    expect((await getAllTasks()).map((t) => t.id).sort()).toEqual(['a', 'c'])
  })

  it('clearTasks очищает хранилище', async () => {
    await putTasks([task('a'), task('b')])
    await clearTasks()
    expect(await countTasks()).toBe(0)
  })

  it('put обновляет существующую задачу по id', async () => {
    await putTask(task('a'))
    await putTask({ ...task('a'), title: 'новое' })
    const all = await getAllTasks()
    expect(all).toHaveLength(1)
    expect(all[0].title).toBe('новое')
  })
})

describe('seedIfEmpty', () => {
  it('засевает демо только в пустую БД', async () => {
    expect(await seedIfEmpty(1000)).toBe(true)
    const count = await countTasks()
    expect(count).toBeGreaterThan(0)
    // повторный вызов ничего не делает
    expect(await seedIfEmpty(2000)).toBe(false)
    expect(await countTasks()).toBe(count)
  })
})
