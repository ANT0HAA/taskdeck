import { useEffect, useState } from 'react'
import { PRIORITIES, STATUSES, type Priority, type Status, type Task } from '../lib/types'
import { Modal } from './Modal'

export interface TaskFormValue {
  title: string
  note: string
  status: Status
  priority: Priority
  due: string | null
  tags: string[]
}

interface Props {
  open: boolean
  task: Task | null
  presetStatus: Status
  onClose: () => void
  onSubmit: (value: TaskFormValue) => void
}

const field =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'
const label = 'mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400'

export function TaskModal({ open, task, presetStatus, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<Status>('todo')
  const [priority, setPriority] = useState<Priority>('medium')
  const [due, setDue] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagDraft, setTagDraft] = useState('')

  useEffect(() => {
    if (!open) return
    setTitle(task?.title ?? '')
    setNote(task?.note ?? '')
    setStatus(task?.status ?? presetStatus)
    setPriority(task?.priority ?? 'medium')
    setDue(task?.due ?? '')
    setTags(task?.tags ?? [])
    setTagDraft('')
  }, [open, task, presetStatus])

  const addTag = () => {
    const value = tagDraft.trim().toLowerCase()
    if (value && !tags.includes(value)) setTags([...tags, value])
    setTagDraft('')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const finalTags = tagDraft.trim() ? [...tags, tagDraft.trim().toLowerCase()] : tags
    onSubmit({
      title: title.trim() || 'Без названия',
      note: note.trim(),
      status,
      priority,
      due: due || null,
      tags: finalTags,
    })
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="task-modal-title">
      <form onSubmit={submit}>
        <div className="mb-4 flex items-center justify-between">
          <h2 id="task-modal-title" className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            {task ? 'Редактировать задачу' : 'Новая задача'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label htmlFor="tf-title" className={label}>
              Заголовок
            </label>
            <input
              id="tf-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Что нужно сделать?"
              className={field}
            />
          </div>

          <div>
            <label htmlFor="tf-note" className={label}>
              Заметка
            </label>
            <textarea
              id="tf-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Детали, ссылки, критерии готовности…"
              className={`${field} resize-y`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tf-status" className={label}>
                Колонка
              </label>
              <select
                id="tf-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className={field}
              >
                {STATUSES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tf-priority" className={label}>
                Приоритет
              </label>
              <select
                id="tf-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={field}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="tf-due" className={label}>
              Срок
            </label>
            <input
              id="tf-due"
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className={field}
            />
          </div>

          <div>
            <label htmlFor="tf-tag" className={label}>
              Теги
            </label>
            <div className="flex gap-2">
              <input
                id="tf-tag"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault()
                    addTag()
                  }
                }}
                placeholder="дизайн, backend…"
                className={field}
              />
              <button
                type="button"
                onClick={addTag}
                className="shrink-0 rounded-lg border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Добавить
              </button>
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTags(tags.filter((t) => t !== tag))}
                    className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                    aria-label={`Убрать тег ${tag}`}
                  >
                    #{tag} ✕
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Отмена
          </button>
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            {task ? 'Сохранить' : 'Создать'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
