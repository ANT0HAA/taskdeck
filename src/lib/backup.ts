import { normalizeTags } from './board'
import type { Priority, Status, Task } from './types'

export interface BackupFile {
  app: 'taskdeck'
  version: 1
  exportedAt: number
  tasks: Task[]
}

const VALID_STATUS: readonly Status[] = ['todo', 'doing', 'done']
const VALID_PRIORITY: readonly Priority[] = ['low', 'medium', 'high']

export function serializeBackup(tasks: Task[], now: number): string {
  const file: BackupFile = { app: 'taskdeck', version: 1, exportedAt: now, tasks }
  return JSON.stringify(file, null, 2)
}

/** Разобрать и провалидировать резервную копию. Бросает понятную ошибку при проблеме. */
export function parseBackup(json: string): Task[] {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('Файл не является корректным JSON')
  }
  if (!isRecord(data) || data.app !== 'taskdeck' || !Array.isArray(data.tasks)) {
    throw new Error('Не похоже на резервную копию TaskDeck')
  }
  return data.tasks.map((t, i) => validateTask(t, i))
}

function validateTask(raw: unknown, index: number): Task {
  if (!isRecord(raw)) throw new Error(`Задача #${index + 1}: ожидался объект`)
  const status = VALID_STATUS.includes(raw.status as Status) ? (raw.status as Status) : 'todo'
  const priority = VALID_PRIORITY.includes(raw.priority as Priority)
    ? (raw.priority as Priority)
    : 'medium'
  const now = typeof raw.updatedAt === 'number' ? raw.updatedAt : 0
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `imported-${index + 1}`,
    title: str(raw.title, 'Без названия'),
    note: str(raw.note, ''),
    status,
    priority,
    tags: Array.isArray(raw.tags) ? normalizeTags(raw.tags.filter((x): x is string => typeof x === 'string')) : [],
    due: typeof raw.due === 'string' ? raw.due : null,
    order: typeof raw.order === 'number' ? raw.order : index,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : now,
    updatedAt: now,
  }
}

function str(v: unknown, fallback: string): string {
  return typeof v === 'string' ? v : fallback
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}
