import { describe, expect, it } from 'vitest'
import { parseBackup, serializeBackup } from './backup'
import type { Task } from './types'

const sample: Task[] = [
  {
    id: 'a',
    title: 'Задача A',
    note: 'заметка',
    status: 'doing',
    priority: 'high',
    tags: ['x', 'y'],
    due: '2026-09-01',
    order: 0,
    createdAt: 10,
    updatedAt: 20,
  },
]

describe('serializeBackup / parseBackup', () => {
  it('round-trip сохраняет задачи', () => {
    const json = serializeBackup(sample, 12345)
    const parsed = parseBackup(json)
    expect(parsed).toEqual(sample)
  })

  it('пишет метаданные приложения', () => {
    const json = JSON.parse(serializeBackup(sample, 12345))
    expect(json.app).toBe('taskdeck')
    expect(json.version).toBe(1)
    expect(json.exportedAt).toBe(12345)
  })

  it('битый JSON даёт понятную ошибку', () => {
    expect(() => parseBackup('{ не json')).toThrow(/JSON/)
  })

  it('чужой файл отклоняется', () => {
    expect(() => parseBackup(JSON.stringify({ app: 'other', tasks: [] }))).toThrow(/TaskDeck/)
  })

  it('коэрсит некорректные поля к безопасным значениям', () => {
    const json = JSON.stringify({
      app: 'taskdeck',
      version: 1,
      tasks: [{ id: 'z', status: 'weird', priority: 42, tags: ['A', 1, 'a'] }],
    })
    const [t] = parseBackup(json)
    expect(t.status).toBe('todo')
    expect(t.priority).toBe('medium')
    expect(t.title).toBe('Без названия')
    expect(t.tags).toEqual(['a'])
    expect(t.due).toBeNull()
  })
})
