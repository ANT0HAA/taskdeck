import type { ReactNode } from 'react'
import { PRIORITIES, STATUS_KEYS, type Status, type Task } from '../lib/types'

interface Props {
  task: Task
  index: number
  dragging: boolean
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, toStatus: Status, toIndex: number) => void
  onDragStart: (id: string) => void
  onDragEnd: () => void
  onDropCard: (index: number) => void
}

const END = Number.MAX_SAFE_INTEGER

export function TaskCard({
  task,
  index,
  dragging,
  onEdit,
  onDelete,
  onMove,
  onDragStart,
  onDragEnd,
  onDropCard,
}: Props) {
  const pos = STATUS_KEYS.indexOf(task.status)
  const prev = STATUS_KEYS[pos - 1]
  const next = STATUS_KEYS[pos + 1]
  const dot = PRIORITIES.find((p) => p.key === task.priority)?.dot ?? 'bg-slate-400'
  const overdue = isOverdue(task.due) && task.status !== 'done'

  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', task.id)
        onDragStart(task.id)
      }}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.stopPropagation()
        onDropCard(index)
      }}
      className={[
        'group rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition',
        'hover:border-slate-300 hover:shadow dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600',
        dragging ? 'opacity-40' : '',
      ].join(' ')}
    >
      <div className="flex items-start gap-2">
        <span
          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`}
          title={`Приоритет: ${task.priority}`}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="flex-1 text-left text-sm font-medium text-slate-800 hover:underline focus-visible:underline dark:text-slate-100"
        >
          {task.title}
        </button>
      </div>

      {task.note && (
        <p className="mt-1.5 line-clamp-2 pl-[18px] text-xs text-slate-500 dark:text-slate-400">
          {task.note}
        </p>
      )}

      {(task.due || task.tags.length > 0) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-[18px]">
          {task.due && (
            <span
              className={[
                'rounded-md px-1.5 py-0.5 text-[11px] font-medium',
                overdue
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
              ].join(' ')}
              title={overdue ? 'Просрочено' : 'Срок'}
            >
              {overdue ? '⚠ ' : '📅 '}
              {formatDue(task.due)}
            </span>
          )}
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2 flex items-center justify-end gap-1 pl-[18px] opacity-60 transition group-hover:opacity-100 focus-within:opacity-100">
        <IconButton
          label="В предыдущую колонку"
          disabled={!prev}
          onClick={() => prev && onMove(task.id, prev, END)}
        >
          ◀
        </IconButton>
        <IconButton
          label="В следующую колонку"
          disabled={!next}
          onClick={() => next && onMove(task.id, next, END)}
        >
          ▶
        </IconButton>
        <IconButton label="Редактировать" onClick={() => onEdit(task)}>
          ✎
        </IconButton>
        <IconButton label="Удалить" onClick={() => onDelete(task.id)} danger>
          🗑
        </IconButton>
      </div>
    </li>
  )
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
  danger,
}: {
  label: string
  children: ReactNode
  onClick: () => void
  disabled?: boolean
  danger?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        'flex h-7 w-7 items-center justify-center rounded-md text-xs transition',
        'hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-700',
        danger ? 'hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15' : 'text-slate-600 dark:text-slate-300',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function formatDue(due: string): string {
  const [y, m, d] = due.split('-')
  if (!y || !m || !d) return due
  return `${d}.${m}`
}

function isOverdue(due: string | null): boolean {
  if (!due) return false
  const today = new Date()
  const iso = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  return due < iso
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}
